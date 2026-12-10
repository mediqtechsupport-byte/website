'use strict';

// Public, non-secret client security & analytics configuration for Vercel deployments.
// Returns ONLY public identifiers (Turnstile sitekey, optional GA4 measurement ID)
// so forms & consent-gated analytics activate automatically without exposing secrets.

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
  const gaMeasurementId = String(process.env.GA_MEASUREMENT_ID || '').trim();
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
  res.statusCode = 200;
  if (method === 'HEAD') {
    res.end();
    return;
  }
  res.end(JSON.stringify({
    turnstileEnabled: siteKey.length > 0 && String(process.env.TURNSTILE_SECRET || '').trim().length > 0,
    turnstileSiteKey: siteKey,
    gaMeasurementId: /^G-[A-Z0-9]{6,16}$/i.test(gaMeasurementId) ? gaMeasurementId : '',
  }));
};
