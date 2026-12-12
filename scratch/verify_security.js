'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { execFileSync } = require('node:child_process');

const inquiryHandler = require('../api/inquiry');
const securityConfigHandler = require('../api/security-config');

function mockRes() {
  const headers = {};
  let body = '';
  const res = {
    statusCode: 200,
    setHeader(k, v) { headers[k.toLowerCase()] = String(v); },
    getHeader(k) { return headers[k.toLowerCase()]; },
    end(chunk) { if (chunk) body += String(chunk); },
    json() { return JSON.parse(body || '{}'); },
    headers,
  };
  return res;
}

function mockReq({ method = 'POST', headers = {}, body = null } = {}) {
  const normalized = {};
  for (const [k, v] of Object.entries(headers)) normalized[k.toLowerCase()] = v;
  return {
    method,
    headers: normalized,
    body,
    socket: { remoteAddress: '203.0.113.10' },
  };
}

async function runApiTests() {
  const savedEnv = { ...process.env };
  const resetEnv = () => {
    for (const k of ['MEDIQ_MAILER_URL', 'MEDIQ_PUBLIC_PROXY_SECRET', 'ALLOWED_ORIGINS', 'TURNSTILE_SECRET', 'TURNSTILE_SITEKEY', 'TURNSTILE_HOSTNAMES', 'VERCEL_ENV']) {
      delete process.env[k];
    }
    inquiryHandler._resetRateLimitsForTests();
  };

  const validHeaders = {
    host: 'mediqvision.com',
    origin: 'https://mediqvision.com',
    'content-type': 'application/json',
    'x-mediq-requested-with': 'fetch',
    'x-real-ip': '198.51.100.7',
  };
  const validPayload = {
    contact_name: 'Dr. Maria Santos',
    organization: 'St. Luke Eye Center',
    email_address: 'maria.santos@clinic.ph',
    mobile_viber: '+63 945 123 4567',
    product: 'RayOne Galaxy',
    inquiry_topic: 'IOL portfolio',
    message: 'Requesting product specs and pricing.',
    consent: true,
    website_url: '',
    form_started_at: Date.now() - 5000,
  };

  try {
    // 1. Reject GET on /api/inquiry -> 405
    resetEnv();
    let res = mockRes();
    await inquiryHandler(mockReq({ method: 'GET' }), res);
    assert.equal(res.statusCode, 405, 'GET must return 405');
    assert.equal(res.getHeader('allow'), 'POST');

    // 2. Reject wrong Content-Type -> 415
    resetEnv();
    res = mockRes();
    await inquiryHandler(mockReq({ headers: { ...validHeaders, 'content-type': 'text/plain' }, body: validPayload }), res);
    assert.equal(res.statusCode, 415, 'Non-JSON content type must return 415');

    // 3. Reject missing CSRF custom header -> 403
    resetEnv();
    res = mockRes();
    const noCsrf = { ...validHeaders };
    delete noCsrf['x-mediq-requested-with'];
    await inquiryHandler(mockReq({ headers: noCsrf, body: validPayload }), res);
    assert.equal(res.statusCode, 403, 'Missing CSRF header must return 403');

    // 4. Reject foreign Origin -> 403
    resetEnv();
    res = mockRes();
    await inquiryHandler(mockReq({ headers: { ...validHeaders, origin: 'https://evil-phish.example' }, body: validPayload }), res);
    assert.equal(res.statusCode, 403, 'Foreign origin must return 403');

    // 5. Silent honeypot catch -> 200 without calling upstream fetch
    resetEnv();
    process.env.MEDIQ_MAILER_URL = 'https://script.google.com/macros/s/fake/exec';
    let upstreamCalled = false;
    res = mockRes();
    await inquiryHandler(
      mockReq({ headers: validHeaders, body: { ...validPayload, website_url: 'http://spam.bot' } }),
      res,
      { fetch: async () => { upstreamCalled = true; return { ok: true, json: async () => ({ ok: true }) }; } }
    );
    assert.equal(res.statusCode, 200, 'Honeypot returns silent 200');
    assert.equal(upstreamCalled, false, 'Honeypot MUST NOT dispatch upstream email');

    // 6. Reject instant bot submit (<1500ms) -> 400
    resetEnv();
    res = mockRes();
    await inquiryHandler(
      mockReq({ headers: validHeaders, body: { ...validPayload, form_started_at: Date.now() - 200 } }),
      res
    );
    assert.equal(res.statusCode, 400, 'Too-fast submit must return 400');

    // 7. Reject invalid email -> 400
    resetEnv();
    res = mockRes();
    await inquiryHandler(
      mockReq({ headers: validHeaders, body: { ...validPayload, email_address: 'not-an-email' } }),
      res
    );
    assert.equal(res.statusCode, 400, 'Invalid email must return 400');

    // 8. Reject missing privacy consent -> 400
    resetEnv();
    res = mockRes();
    await inquiryHandler(
      mockReq({ headers: validHeaders, body: { ...validPayload, consent: false } }),
      res
    );
    assert.equal(res.statusCode, 400, 'Missing consent must return 400');

    // 9. Turnstile fail-closed when TURNSTILE_SECRET is set
    resetEnv();
    process.env.TURNSTILE_SECRET = 'test-turnstile-secret-1234567890';
    process.env.TURNSTILE_HOSTNAMES = 'mediqvision.com';
    process.env.MEDIQ_MAILER_URL = 'https://script.google.com/macros/s/fake/exec';
    res = mockRes();
    await inquiryHandler(mockReq({ headers: validHeaders, body: validPayload }), res);
    assert.equal(res.statusCode, 403, 'Missing Turnstile token must fail closed with 403');
    assert.equal(res.json().code, 'TURNSTILE_REQUIRED');

    // 10. Turnstile passes + forwards sanitized payload + proxy_secret to Apps Script
    resetEnv();
    process.env.TURNSTILE_SECRET = 'test-turnstile-secret-1234567890';
    process.env.TURNSTILE_HOSTNAMES = 'mediqvision.com';
    process.env.MEDIQ_MAILER_URL = 'https://script.google.com/macros/s/fake-new/exec';
    process.env.MEDIQ_PUBLIC_PROXY_SECRET = 'super-secret-proxy-token-32chars';
    const capturedCalls = [];
    res = mockRes();
    await inquiryHandler(
      mockReq({ headers: validHeaders, body: { ...validPayload, turnstile_token: 'valid-token-xyz' } }),
      res,
      {
        fetch: async (url, opts) => {
          capturedCalls.push({ url, opts });
          if (url.includes('turnstile/v0/siteverify')) {
            return {
              ok: true,
              json: async () => ({ success: true, action: 'contact_inquiry', hostname: 'mediqvision.com' }),
            };
          }
          return {
            ok: true,
            json: async () => ({ ok: true, reference: 'MQ-654321' }),
          };
        },
      }
    );
    assert.equal(res.statusCode, 200, 'Valid Turnstile + mailer must return 200');
    assert.equal(res.json().ok, true);
    assert.equal(res.json().reference, 'MQ-654321');
    assert.equal(capturedCalls.length, 2, 'Must call Siteverify then Apps Script');
    const forwardedBody = JSON.parse(capturedCalls[1].opts.body);
    assert.equal(forwardedBody.type, 'contact_inquiry');
    assert.equal(forwardedBody.proxy_secret, 'super-secret-proxy-token-32chars');
    assert.equal(forwardedBody.email_address, 'maria.santos@clinic.ph');

    // 11. Turnstile hostname mismatch rejected -> 403
    resetEnv();
    process.env.TURNSTILE_SECRET = 'test-turnstile-secret-1234567890';
    process.env.TURNSTILE_HOSTNAMES = 'mediqvision.com';
    process.env.MEDIQ_MAILER_URL = 'https://script.google.com/macros/s/fake/exec';
    res = mockRes();
    await inquiryHandler(
      mockReq({ headers: validHeaders, body: { ...validPayload, turnstile_token: 'wrong-host-token' } }),
      res,
      {
        fetch: async () => ({
          ok: true,
          json: async () => ({ success: true, action: 'contact_inquiry', hostname: 'attacker.example' }),
        }),
      }
    );
    assert.equal(res.statusCode, 403, 'Turnstile hostname mismatch must be rejected with 403');

    // 12. Per-IP rate limit triggers 429 on 6th request within 10 minutes
    resetEnv();
    process.env.MEDIQ_MAILER_URL = 'https://script.google.com/macros/s/fake/exec';
    for (let i = 0; i < 5; i++) {
      res = mockRes();
      await inquiryHandler(
        mockReq({
          headers: { ...validHeaders, 'x-real-ip': '198.51.100.99' },
          body: { ...validPayload, email_address: `doc${i}@clinic.ph` },
        }),
        res,
        { fetch: async () => ({ ok: true, json: async () => ({ ok: true, reference: `MQ-10000${i}` }) }) }
      );
      assert.equal(res.statusCode, 200, `Request #${i + 1} should succeed`);
    }
    res = mockRes();
    await inquiryHandler(
      mockReq({
        headers: { ...validHeaders, 'x-real-ip': '198.51.100.99' },
        body: { ...validPayload, email_address: 'doc99@clinic.ph' },
      }),
      res,
      { fetch: async () => ({ ok: true, json: async () => ({ ok: true }) }) }
    );
    assert.equal(res.statusCode, 429, '6th request from same IP must return 429');
    assert.ok(Number(res.getHeader('retry-after')) >= 1, '429 must include Retry-After');

    // 13. /api/security-config exposes ONLY public sitekey, NEVER secret
    resetEnv();
    process.env.TURNSTILE_SITEKEY = '0x4AAAAAA_PUBLIC_KEY';
    process.env.TURNSTILE_SECRET = '0x4AAAAAA_TOP_SECRET';
    res = mockRes();
    securityConfigHandler(mockReq({ method: 'GET' }), res);
    assert.equal(res.statusCode, 200);
    const cfg = res.json();
    assert.equal(cfg.turnstileEnabled, true);
    assert.equal(cfg.turnstileSiteKey, '0x4AAAAAA_PUBLIC_KEY');
    assert.equal(JSON.stringify(cfg).includes('TOP_SECRET'), false, 'MUST NEVER leak secret');

    console.log('[PASS] All 13 /api/inquiry & /api/security-config security unit tests passed!');
  } finally {
    process.env = savedEnv;
  }
}

function runStaticHygieneChecks() {
  const ROOT = path.resolve(__dirname, '..');

  // 1. Validate vercel.json
  const vercelCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  assert.equal(vercelCfg.outputDirectory, 'dist-cf');
  const rootHeaderRule = vercelCfg.headers.find((h) => h.source === '/(.*)');
  assert.ok(rootHeaderRule, 'vercel.json must define /(.*) headers');
  const headerNames = new Set(rootHeaderRule.headers.map((h) => h.key.toLowerCase()));
  for (const reqHdr of [
    'strict-transport-security',
    'x-content-type-options',
    'x-frame-options',
    'referrer-policy',
    'permissions-policy',
    'content-security-policy',
  ]) {
    assert.ok(headerNames.has(reqHdr), `vercel.json missing ${reqHdr}`);
  }

  // 1b. Validate Asia-only geo-redirect rules in vercel.json (without inline (?i) flags)
  assert.ok(Array.isArray(vercelCfg.redirects), 'vercel.json must define redirects array');
  for (const expectedSource of ['/', '/index.html']) {
    const rule = vercelCfg.redirects.find((r) => r.source === expectedSource);
    assert.ok(rule, `vercel.json missing geo-redirect rule for ${expectedSource}`);
    assert.equal(rule.destination, '/rayone-emv', `${expectedSource} must redirect to /rayone-emv`);
    assert.equal(rule.permanent, false, `${expectedSource} redirect must be temporary (307)`);

    const continentCond = Array.isArray(rule.has)
      ? rule.has.find((c) => c.type === 'header' && c.key === 'x-vercel-ip-continent')
      : null;
    assert.ok(continentCond && typeof continentCond.value === 'string', `${expectedSource} missing x-vercel-ip-continent matcher`);
    assert.equal(continentCond.value.includes('(?i)'), false, 'vercel.json regex must not contain (?i)');
    const continentRe = new RegExp(`^(?:${continentCond.value})$`);

    const uaCond = Array.isArray(rule.missing)
      ? rule.missing.find((c) => c.type === 'header' && c.key === 'user-agent')
      : null;
    assert.ok(uaCond && typeof uaCond.value === 'string', `${expectedSource} missing user-agent crawler exclusion`);
    assert.equal(uaCond.value.includes('(?i)'), false, 'vercel.json regex must not contain (?i)');
    const uaRe = new RegExp(`^(?:${uaCond.value})$`);

    const shouldRedirect = (continentHeader, uaHeader) => {
      const hasMatch = typeof continentHeader === 'string' && continentRe.test(continentHeader);
      const crawlerMatch = typeof uaHeader === 'string' && uaRe.test(uaHeader);
      return hasMatch && !crawlerMatch;
    };

    const chromeUa = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';
    for (const code of ['NA', 'EU', 'OC', 'AF', 'SA', 'AN']) {
      assert.equal(shouldRedirect(code, chromeUa), true, `${expectedSource} must redirect human in ${code}`);
    }
    assert.equal(shouldRedirect('AS', chromeUa), false, `${expectedSource} must allow human in AS`);
    assert.equal(shouldRedirect(undefined, chromeUa), false, `${expectedSource} must pass when continent header absent`);
    for (const botUa of [
      'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
      'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot',
      'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot',
      'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ClaudeBot/1.0; +claudebot@anthropic.com',
      'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
    ]) {
      assert.equal(shouldRedirect('NA', botUa), false, `${expectedSource} must allow crawler: ${botUa}`);
    }
  }

  // 2. Ensure client JS & HTML NEVER contain exposed Apps Script URL or FormSubmit endpoint
  const mainJs = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'main.js'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.equal(mainJs.includes('script.google.com/macros'), false, 'main.js must NOT contain hardcoded Apps Script URL');
  assert.equal(mainJs.includes('formsubmit.co'), false, 'main.js must NOT contain formsubmit.co');
  assert.equal(indexHtml.includes('formsubmit.co'), false, 'index.html must NOT contain formsubmit.co');

  // 3. Ensure dist-cf excludes internal files and includes all pre-launch public files
  const distDir = path.join(ROOT, 'dist-cf');
  for (const requiredFile of [
    'index.html',
    'iol-products.html',
    'intraocular-lens-guide.html',
    'rayone-galaxy.html',
    'rayone-emv.html',
    'privacy.html',
    'terms.html',
    '404.html',
    'robots.txt',
    'sitemap.xml',
    'llms.txt',
    'llms-full.txt',
    '9f4c2a8e7b1d4056a3c9e8f12b7d4e6a.txt',
    'site.webmanifest',
    'favicon.svg',
    'favicon.ico',
    'apple-touch-icon.png',
    '_headers',
    path.join('.well-known', 'security.txt'),
    path.join('assets', 'img', 'og-mediq-preview.jpg'),
    path.join('assets', 'img', 'icon-512.png'),
    path.join('assets', 'js', 'site-launch.js'),
  ]) {
    assert.ok(fs.existsSync(path.join(distDir, requiredFile)), `dist-cf/${requiredFile} missing`);
  }
  for (const forbidden of [
    'vision-hero.html',
    'mediq-inquiry-email-template.html',
    'mediq-inquiry-email-preview.html',
    'splash.html',
    'assets/email',
  ]) {
    assert.equal(fs.existsSync(path.join(distDir, forbidden)), false, `dist-cf MUST NOT contain ${forbidden}`);
  }

  // 4. Validate JSON-LD structured data blocks across all SEO pages
  for (const htmlFile of ['index.html', 'iol-products.html', 'intraocular-lens-guide.html', 'rayone-galaxy.html', 'rayone-emv.html']) {
    const rawHtml = fs.readFileSync(path.join(ROOT, htmlFile), 'utf8');
    const chunks = rawHtml.split('application/ld+json');
    assert.ok(chunks.length >= 2, `${htmlFile} missing JSON-LD structured data`);
    for (let i = 1; i < chunks.length; i += 1) {
      const jsonText = chunks[i].split('>').slice(1).join('>').split('</script>')[0];
      assert.doesNotThrow(() => JSON.parse(jsonText), `${htmlFile} JSON-LD #${i} must be valid JSON`);
    }
  }

  // 5. Enforce 5-Rule Philippine Market Competitor-Safety & Accuracy Guardrails
  const auditedFiles = [
    'index.html',
    'iol-products.html',
    'intraocular-lens-guide.html',
    'rayone-galaxy.html',
    'rayone-emv.html',
    'llms.txt',
    'llms-full.txt',
    path.join('assets', 'js', 'main.js'),
    path.join('assets', 'js', 'galaxy-delivery-3d.js'),
    path.join('assets', 'js', 'products-active-theory.js'),
    path.join('assets', 'js', 'site-search.js'),
    path.join('assets', 'js', 'vision-simulator.js'),
  ];
  const competitorRe = /\b(Alcon|AcrySof|Clareon|PanOptix|Vivity|Tecnis|Eyhance|PureSee|Zeiss|AT LISA|AT LARA|enVista|Vivinex|FineVision)\b/i;
  const bannedStrings = [
    'Zero Halos',
    'Glasses-Free Sharp Reading',
    'True spectacle independence',
    'FDA &bull; CE CERTIFIED',
    'RAO800G',
    'CE 0088',
    'STERILE EO',
  ];
  for (const rel of auditedFiles) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(competitorRe.test(content), false, `${rel} must NOT name competitor brands`);
    for (const banned of bannedStrings) {
      assert.equal(content.includes(banned), false, `${rel} must NOT contain banned phrase/code: ${banned}`);
    }
  }
  for (const noRaynerFile of ['iol-products.html', 'intraocular-lens-guide.html', 'rayone-galaxy.html', 'rayone-emv.html', 'llms.txt', 'llms-full.txt']) {
    const content = fs.readFileSync(path.join(ROOT, noRaynerFile), 'utf8');
    assert.equal(/\brayner\b/i.test(content), false, `${noRaynerFile} must contain ZERO "Rayner" mentions`);
  }

  console.log('[PASS] All static hygiene, secret-leak, JSON-LD, 5-rule market compliance, and dist-cf surface-area checks passed!');
}

(async () => {
  await runApiTests();
  runStaticHygieneChecks();
})();
