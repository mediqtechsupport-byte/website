'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'dist-cf');
const MAX_CF_FILE_BYTES = 24 * 1024 * 1024; // Safety margin below Cloudflare Pages' 25 MiB cap

// Public surface area strictly limited to production website pages, favicons, SEO & legal files.
// Internal previews (vision-hero.html, mediq-inquiry-email-*.html, splash.html) are excluded.
const ROOT_PUBLIC_FILES = [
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
  'googlef3f554b969fba3f8.html',
  'site.webmanifest',
  'favicon.svg',
  'favicon.ico',
  'apple-touch-icon.png',
];

const WELL_KNOWN_FILES = [
  '.well-known/security.txt',
];

const SKIP_DIRS = new Set([
  'email', // Server-side Google Apps Script mailer & templates are NEVER copied into public web root
]);

function copyDirClean(srcDir, dstDir, stats) {
  fs.mkdirSync(dstDir, { recursive: true });
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      if (srcDir === path.join(ROOT, 'assets') && SKIP_DIRS.has(entry.name)) {
        continue;
      }
      copyDirClean(srcPath, dstPath, stats);
      continue;
    }
    if (!entry.isFile()) continue;
    const size = fs.statSync(srcPath).size;
    if (size >= MAX_CF_FILE_BYTES) {
      stats.skippedLarge.push({ file: path.relative(ROOT, srcPath), mb: +(size / 1048576).toFixed(2) });
      continue;
    }
    fs.copyFileSync(srcPath, dstPath);
    stats.count += 1;
    stats.bytes += size;
    if (size > stats.maxBytes) {
      stats.maxBytes = size;
      stats.maxFile = path.relative(ROOT, srcPath);
    }
  }
}

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const stats = { count: 0, bytes: 0, maxBytes: 0, maxFile: '', skippedLarge: [] };

for (const name of ROOT_PUBLIC_FILES) {
  const src = path.join(ROOT, name);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(OUT_DIR, name));
    stats.count += 1;
    stats.bytes += fs.statSync(src).size;
  }
}

for (const rel of WELL_KNOWN_FILES) {
  const src = path.join(ROOT, rel);
  if (fs.existsSync(src)) {
    const dst = path.join(OUT_DIR, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
    stats.count += 1;
    stats.bytes += fs.statSync(src).size;
  }
}

copyDirClean(path.join(ROOT, 'assets'), path.join(OUT_DIR, 'assets'), stats);

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://va.vercel-scripts.com https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://www.google-analytics.com",
  "media-src 'self' blob:",
  "connect-src 'self' blob: data: https://raw.githubusercontent.com https://challenges.cloudflare.com https://vitals.vercel-insights.com https://www.google-analytics.com https://region1.google-analytics.com",
  "frame-src https://challenges.cloudflare.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "upgrade-insecure-requests",
].join('; ');

// Mirror full security headers into _headers for parity across static hosts (Vercel uses vercel.json)
const cfHeaders = [
  '/*',
  '  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload',
  '  X-Content-Type-Options: nosniff',
  '  X-Frame-Options: DENY',
  '  Referrer-Policy: strict-origin-when-cross-origin',
  '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  '  X-XSS-Protection: 0',
  '  Cross-Origin-Opener-Policy: same-origin',
  '  Cross-Origin-Resource-Policy: same-site',
  `  Content-Security-Policy: ${CSP}`,
  '',
  '/assets/video/*',
  '  Cache-Control: public, max-age=31536000, immutable',
  '',
  '/assets/img/*',
  '  Cache-Control: public, max-age=31536000, immutable',
  '',
  '/assets/models/*',
  '  Cache-Control: public, max-age=31536000, immutable',
  '',
  '/assets/js/*',
  '  Cache-Control: public, max-age=31536000, immutable',
  '',
  '/assets/css/*',
  '  Cache-Control: public, max-age=31536000, immutable',
  '',
  '/index.html',
  '  Cache-Control: public, max-age=0, must-revalidate',
  '',
  '/',
  '  Cache-Control: public, max-age=0, must-revalidate',
  '',
].join('\n');
fs.writeFileSync(path.join(OUT_DIR, '_headers'), cfHeaders, 'utf8');

console.log(`Static production build ready in dist-cf/: ${stats.count} files, ${(stats.bytes / 1048576).toFixed(2)} MB`);
console.log(`Largest output file: ${stats.maxFile} (${(stats.maxBytes / 1048576).toFixed(2)} MB)`);
if (stats.skippedLarge.length) {
  console.log('Skipped >=24MB files:', JSON.stringify(stats.skippedLarge));
}
