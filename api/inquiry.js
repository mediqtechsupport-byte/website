'use strict';

const crypto = require('node:crypto');

// ============================================================================
// MEDIQ Pharma — Hardened Vercel Serverless Contact Inquiry Proxy (/api/inquiry)
// ============================================================================
// Protections:
//   - Strict POST + JSON Content-Type + X-MEDIQ-Requested-With CSRF check
//   - Strict Origin / Referer allowlist validation
//   - Payload size guard (<= 16 KB)
//   - Invisible honeypot trap (website_url) + minimum fill-time bot check
//   - Sliding-window per-IP (5 / 10 min) & per-email (3 / 15 min) rate limiting
//   - Canonical Cloudflare Turnstile Siteverify when TURNSTILE_SECRET is set
//   - Strict field validation, sanitization, and control-character stripping
//   - Keeps Google Apps Script Web App URL & proxy secret strictly server-side
// ============================================================================

const MAX_BODY_BYTES = 16 * 1024;
const IP_WINDOW_MS = 10 * 60 * 1000;
const IP_MAX_REQUESTS = 5;
const EMAIL_WINDOW_MS = 15 * 60 * 1000;
const EMAIL_MAX_REQUESTS = 3;
const MIN_FORM_FILL_MS = 1500;
const MAX_TRACKED_KEYS = 2000;
const TURNSTILE_EXPECTED_ACTION = 'contact_inquiry';

const EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
const PHONE_RE = /^[0-9+\-\s().]{0,40}$/;

const ipBuckets = new Map();
const emailBuckets = new Map();

function setSecurityHeaders(res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

function sendJson(res, status, payload, extraHeaders) {
  setSecurityHeaders(res);
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      res.setHeader(k, v);
    }
  }
  res.statusCode = status;
  res.end(JSON.stringify(payload));
}

function cleanSingleLine(val, maxLen) {
  const s = String(val == null ? '' : val)
    .replace(/[\r\n\u0000-\u001F\u007F]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return maxLen && s.length > maxLen ? s.slice(0, maxLen) : s;
}

function cleanMultiLine(val, maxLen) {
  const s = String(val == null ? '' : val)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();
  return maxLen && s.length > maxLen ? s.slice(0, maxLen) : s;
}

function getHeader(req, name) {
  const raw = req && req.headers ? req.headers[name.toLowerCase()] : '';
  return Array.isArray(raw) ? String(raw[0] || '') : String(raw || '');
}

function getClientIp(req) {
  // On Vercel, x-vercel-forwarded-for and x-real-ip are injected at the Edge
  const vercelFwd = getHeader(req, 'x-vercel-forwarded-for');
  if (vercelFwd) return vercelFwd.split(',')[0].trim();
  const realIp = getHeader(req, 'x-real-ip');
  if (realIp) return realIp.trim();
  const xff = getHeader(req, 'x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return (req && req.socket && req.socket.remoteAddress) || 'unknown';
}

function normalizeHost(rawHost) {
  return String(rawHost || '').trim().toLowerCase().replace(/:\d+$/, '');
}

function extractOriginHost(urlStr) {
  try {
    return new URL(urlStr).hostname.toLowerCase();
  } catch (_) {
    return '';
  }
}

function isOriginAllowed(req) {
  const origin = getHeader(req, 'origin').trim();
  const referer = getHeader(req, 'referer').trim();
  const source = origin || referer;
  if (!source) return false;

  let parsed;
  try {
    parsed = new URL(source);
  } catch (_) {
    return false;
  }

  const reqHostHeader = normalizeHost(getHeader(req, 'x-forwarded-host') || getHeader(req, 'host'));
  const sourceHost = parsed.hostname.toLowerCase();

  // Always allow exact same-origin deployment host over HTTPS (or localhost in non-prod)
  const isProd = process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production';
  const isLocalHost = sourceHost === 'localhost' || sourceHost === '127.0.0.1';
  if (isProd && parsed.protocol !== 'https:') {
    return false;
  }
  if (!isProd && isLocalHost) {
    return true;
  }
  if (reqHostHeader && sourceHost === reqHostHeader) {
    return true;
  }

  // Check explicitly configured ALLOWED_ORIGINS (comma-separated URLs or hostnames)
  const configured = String(process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  for (const entry of configured) {
    if (entry.startsWith('http://') || entry.startsWith('https://')) {
      if (parsed.origin.toLowerCase() === entry.replace(/\/+$/, '')) return true;
    } else if (sourceHost === entry) {
      return true;
    }
  }

  return false;
}

function pruneBucket(map, now, windowMs) {
  if (map.size < MAX_TRACKED_KEYS) return;
  for (const [k, stamps] of map.entries()) {
    const recent = stamps.filter((t) => now - t < windowMs);
    if (recent.length === 0) map.delete(k);
    else map.set(k, recent);
  }
}

function consumeRateLimit(map, key, maxRequests, windowMs, now) {
  pruneBucket(map, now, windowMs);
  const stamps = (map.get(key) || []).filter((t) => now - t < windowMs);
  if (stamps.length >= maxRequests) {
    const oldest = stamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    map.set(key, stamps);
    return { allowed: false, retryAfterSec };
  }
  stamps.push(now);
  map.set(key, stamps);
  return { allowed: true, retryAfterSec: 0 };
}

function readRawJsonBody(req) {
  return new Promise((resolve, reject) => {
    if (req.body !== undefined && req.body !== null) {
      if (typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
        const serialized = JSON.stringify(req.body);
        if (Buffer.byteLength(serialized, 'utf8') > MAX_BODY_BYTES) {
          const err = new Error('PAYLOAD_TOO_LARGE');
          err.statusCode = 413;
          return reject(err);
        }
        return resolve(req.body);
      }
      const str = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : String(req.body);
      if (Buffer.byteLength(str, 'utf8') > MAX_BODY_BYTES) {
        const err = new Error('PAYLOAD_TOO_LARGE');
        err.statusCode = 413;
        return reject(err);
      }
      try {
        return resolve(JSON.parse(str));
      } catch (_) {
        const err = new Error('INVALID_JSON');
        err.statusCode = 400;
        return reject(err);
      }
    }

    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += buf.length;
      if (total > MAX_BODY_BYTES) {
        const err = new Error('PAYLOAD_TOO_LARGE');
        err.statusCode = 413;
        req.destroy();
        reject(err);
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      const str = Buffer.concat(chunks).toString('utf8').trim();
      if (!str) {
        const err = new Error('EMPTY_BODY');
        err.statusCode = 400;
        return reject(err);
      }
      try {
        resolve(JSON.parse(str));
      } catch (_) {
        const err = new Error('INVALID_JSON');
        err.statusCode = 400;
        reject(err);
      }
    });
    req.on('error', () => {
      const err = new Error('READ_ERROR');
      err.statusCode = 400;
      reject(err);
    });
  });
}

async function verifyTurnstileToken({ token, remoteIp, requestHost, fetchImpl }) {
  const secret = String(process.env.TURNSTILE_SECRET || '').trim();
  if (!secret) {
    return { skipped: true, ok: true };
  }

  if (!token || typeof token !== 'string' || token.length > 2048) {
    return { skipped: false, ok: false, reason: 'missing_token' };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);
  try {
    const body = new URLSearchParams({
      secret,
      response: token,
      idempotency_key: crypto.randomUUID(),
    });
    if (remoteIp && remoteIp !== 'unknown') {
      body.set('remoteip', remoteIp);
    }

    const res = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      signal: controller.signal,
    });
    if (!res.ok) {
      return { skipped: false, ok: false, reason: 'siteverify_http_error' };
    }
    const outcome = await res.json();
    if (!outcome || outcome.success !== true) {
      return { skipped: false, ok: false, reason: 'siteverify_failed' };
    }

    // Verify expected action to prevent token replay across forms
    if (outcome.action && outcome.action !== TURNSTILE_EXPECTED_ACTION) {
      return { skipped: false, ok: false, reason: 'action_mismatch' };
    }

    // Verify expected hostname (never allow localhost in production)
    const outcomeHost = String(outcome.hostname || '').trim().toLowerCase();
    const isProd = process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production';
    const configuredHosts = String(process.env.TURNSTILE_HOSTNAMES || '')
      .split(',')
      .map((h) => normalizeHost(h))
      .filter((h) => h && !(isProd && (h === 'localhost' || h === '127.0.0.1')));

    const allowedHosts = configuredHosts.length > 0
      ? configuredHosts
      : (requestHost && !(isProd && (requestHost === 'localhost' || requestHost === '127.0.0.1')) ? [requestHost] : []);

    if (allowedHosts.length > 0 && !allowedHosts.includes(outcomeHost)) {
      return { skipped: false, ok: false, reason: 'hostname_mismatch' };
    }

    return { skipped: false, ok: true };
  } catch (_) {
    return { skipped: false, ok: false, reason: 'siteverify_exception' };
  } finally {
    clearTimeout(timeoutId);
  }
}

function generateReferenceId() {
  const num = crypto.randomInt(100000, 999999);
  return `MQ-${num}`;
}

async function handleInquiry(req, res, deps) {
  const fetchImpl = (deps && deps.fetch) || globalThis.fetch;
  const now = (deps && deps.now) ? deps.now() : Date.now();
  const method = String(req.method || 'GET').toUpperCase();

  if (method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' }, { Allow: 'POST' });
  }

  // Enforce JSON + custom header CSRF protection
  const contentType = getHeader(req, 'content-type').toLowerCase();
  if (!contentType.includes('application/json')) {
    return sendJson(res, 415, { ok: false, error: 'Unsupported content type' });
  }
  const reqWith = getHeader(req, 'x-mediq-requested-with').toLowerCase();
  if (reqWith !== 'fetch') {
    return sendJson(res, 403, { ok: false, error: 'Invalid request header' });
  }

  // Validate Origin / Referer
  if (!isOriginAllowed(req)) {
    return sendJson(res, 403, { ok: false, error: 'Origin not allowed' });
  }

  // Rate limit by client IP before parsing upstream or triggering Turnstile
  const clientIp = getClientIp(req);
  const ipRate = consumeRateLimit(ipBuckets, clientIp, IP_MAX_REQUESTS, IP_WINDOW_MS, now);
  if (!ipRate.allowed) {
    return sendJson(
      res,
      429,
      { ok: false, error: 'Too many requests. Please wait a few minutes before submitting again.' },
      { 'Retry-After': String(ipRate.retryAfterSec) }
    );
  }

  // Parse and size-check JSON body
  let body;
  try {
    body = await readRawJsonBody(req);
  } catch (err) {
    const code = err && err.statusCode ? err.statusCode : 400;
    const msg = code === 413 ? 'Submission is too large' : 'Invalid JSON request';
    return sendJson(res, code, { ok: false, error: msg });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return sendJson(res, 400, { ok: false, error: 'Invalid request payload' });
  }

  // Silent honeypot trap: bots that fill hidden website_url get a plausible 200 without sending mail
  const honeypot = String(body.website_url || '').trim();
  if (honeypot.length > 0) {
    return sendJson(res, 200, { ok: true, reference: 'MQ-000000' });
  }

  // Minimum human form interaction time check
  const startedAt = Number(body.form_started_at || 0);
  if (Number.isFinite(startedAt) && startedAt > 0) {
    const elapsed = now - startedAt;
    if (elapsed >= 0 && elapsed < MIN_FORM_FILL_MS) {
      return sendJson(res, 400, { ok: false, error: 'Please review your details briefly before submitting.' });
    }
  }

  // Validate & sanitize inquiry fields
  const contactName = cleanSingleLine(body.contact_name, 120);
  const organization = cleanSingleLine(body.organization, 160);
  const emailAddress = cleanSingleLine(body.email_address, 160).toLowerCase();
  const mobileViber = cleanSingleLine(body.mobile_viber, 40);
  const product = cleanSingleLine(body.product, 120);
  const inquiryTopic = cleanSingleLine(body.inquiry_topic || 'General Institutional Inquiry', 160);
  const message = cleanMultiLine(body.message || '', 2500);
  const consent = body.consent === true;

  if (!contactName || contactName.length < 2) {
    return sendJson(res, 400, { ok: false, error: 'Please provide your full name.' });
  }
  if (!organization || organization.length < 2) {
    return sendJson(res, 400, { ok: false, error: 'Please provide your hospital, clinic, or organization.' });
  }
  if (!EMAIL_RE.test(emailAddress)) {
    return sendJson(res, 400, { ok: false, error: 'Please enter a valid email address.' });
  }
  if (mobileViber && !PHONE_RE.test(mobileViber)) {
    return sendJson(res, 400, { ok: false, error: 'Please enter a valid phone or Viber number.' });
  }
  if (!consent) {
    return sendJson(res, 400, { ok: false, error: 'Please confirm the Philippine Data Privacy Act consent checkbox.' });
  }

  // Secondary per-email rate limit
  const emailRate = consumeRateLimit(emailBuckets, emailAddress, EMAIL_MAX_REQUESTS, EMAIL_WINDOW_MS, now);
  if (!emailRate.allowed) {
    return sendJson(
      res,
      429,
      { ok: false, error: 'Recent inquiry already received for this email. Please wait before sending another.' },
      { 'Retry-After': String(emailRate.retryAfterSec) }
    );
  }

  // Verify Cloudflare Turnstile token if TURNSTILE_SECRET is configured on Vercel
  const requestHost = normalizeHost(getHeader(req, 'x-forwarded-host') || getHeader(req, 'host'))
    || extractOriginHost(getHeader(req, 'origin'));
  const turnstileResult = await verifyTurnstileToken({
    token: body.turnstile_token,
    remoteIp: clientIp,
    requestHost,
    fetchImpl,
  });
  if (!turnstileResult.ok) {
    return sendJson(res, 403, {
      ok: false,
      error: 'Security verification failed. Please retry the verification check.',
      code: 'TURNSTILE_REQUIRED',
    });
  }

  // Dispatch server-side to hardened Google Apps Script mailer (URL never exposed to browser)
  const mailerUrl = String(process.env.MEDIQ_MAILER_URL || '').trim();
  const proxySecret = String(process.env.MEDIQ_PUBLIC_PROXY_SECRET || '').trim();
  if (!mailerUrl) {
    return sendJson(res, 503, {
      ok: false,
      error: 'Inquiry dispatch service is not configured yet. Please reach us directly via email or Viber.',
    });
  }

  const reference = generateReferenceId();
  const submittedAt = new Date(now).toLocaleString('en-PH', {
    timeZone: 'Asia/Manila',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const formattedMessage =
    (mobileViber ? `Mobile / Viber: ${mobileViber}\n` : '') +
    (product ? `Product / Lens: ${product}\n\n` : '') +
    (message || '(No additional message provided)');

  const upstreamPayload = {
    type: 'contact_inquiry',
    proxy_secret: proxySecret,
    contact_name: contactName,
    organization,
    email_address: emailAddress,
    inquiry_topic: inquiryTopic,
    reference,
    submitted_at: submittedAt,
    message: formattedMessage,
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);
  try {
    const upstreamRes = await fetchImpl(mailerUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(upstreamPayload),
      signal: controller.signal,
    });

    let upstreamData = null;
    try {
      upstreamData = await upstreamRes.json();
    } catch (_) {
      upstreamData = null;
    }

    if (!upstreamRes.ok || (upstreamData && upstreamData.ok === false)) {
      return sendJson(res, 502, {
        ok: false,
        error: 'Unable to deliver your inquiry right now. Please try again or contact our desk directly.',
      });
    }

    return sendJson(res, 200, {
      ok: true,
      reference: (upstreamData && upstreamData.reference) || reference,
      submitted_at: submittedAt,
    });
  } catch (_) {
    return sendJson(res, 504, {
      ok: false,
      error: 'Inquiry service timed out. Please try again or reach us via email or Viber.',
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

module.exports = handleInquiry;
module.exports._resetRateLimitsForTests = function () {
  ipBuckets.clear();
  emailBuckets.clear();
};
