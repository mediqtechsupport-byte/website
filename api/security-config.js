'use strict';

// Public, non-secret client security configuration for Vercel deployments.
// Returns ONLY the public Cloudflare Turnstile sitekey (when configured in Vercel env vars)
// so #quote-form auto-enables Turnstile without ever exposing secrets or backend URLs.

module.exports = function handler(req, res) {
  const method = String(req.method || 'GET').toUpperCase();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');

  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
    return;
  }

  const siteKey = String(process.env.TURNSTILE_SITEKEY || '').trim();
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
  res.statusCode = 200;
  if (method === 'HEAD') {
    res.end();
    return;
  }
  res.end(JSON.stringify({
    turnstileEnabled: siteKey.length > 0 && String(process.env.TURNSTILE_SECRET || '').trim().length > 0,
    turnstileSiteKey: siteKey,
  }));
};
