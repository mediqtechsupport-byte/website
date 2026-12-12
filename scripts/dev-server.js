'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.argv[2] || process.env.PORT || 8000);
const HOST = '0.0.0.0';

// Load optional gitignored .env.local so /api/inquiry can be tested locally identically to Vercel
let lastEnvMtime = 0;
function loadLocalEnv() {
  const envPath = path.join(ROOT, '.env.local');
  if (!fs.existsSync(envPath)) return;
  try {
    const mtime = fs.statSync(envPath).mtimeMs;
    if (mtime === lastEnvMtime) return;
    lastEnvMtime = mtime;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq <= 0) continue;
      const key = line.slice(0, eq).trim();
      let val = line.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (key) {
        process.env[key] = val;
      }
    }
  } catch (_) {}
}
loadLocalEnv();

const NON_ASIA_CONTINENTS = /^(AF|AN|EU|NA|OC|SA)$/;
const CRAWLER_UA_RE = /([Gg]ooglebot|Google-InspectionTool|GoogleOther|AdsBot-Google|APIs-Google|Mediapartners-Google|[Bb]ingbot|msnbot|Slurp|DuckDuckBot|Baiduspider|YandexBot|Applebot|OAI-SearchBot|ChatGPT-User|GPTBot|PerplexityBot|Perplexity-User|ClaudeBot|Claude-SearchBot|Claude-User|anthropic-ai|Amazonbot|Meta-ExternalAgent|facebookexternalhit|Facebot|LinkedInBot|Twitterbot|WhatsApp|Viber|Slackbot|TelegramBot)/;
const LOCAL_REGION_MAP = {
  US: 'NA', USA: 'NA', CA: 'NA', MX: 'NA', NA: 'NA',
  UK: 'EU', GB: 'EU', EU: 'EU', FR: 'EU', DE: 'EU',
  AU: 'OC', NZ: 'OC', OC: 'OC',
  BR: 'SA', SA: 'SA', ZA: 'AF', AF: 'AF', AN: 'AN',
  PH: 'AS', SG: 'AS', MY: 'AS', JP: 'AS', KR: 'AS', IN: 'AS', AS: 'AS', ASIA: 'AS',
};

const inquiryHandler = require(path.join(ROOT, 'api', 'inquiry.js'));
const securityConfigHandler = require(path.join(ROOT, 'api', 'security-config.js'));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

function isCacheableStaticAsset(urlPath, ext) {
  if (ext === '.woff2' || ext === '.woff') return true;
  return (
    urlPath.startsWith('/assets/video/') ||
    urlPath.startsWith('/assets/img/') ||
    urlPath.startsWith('/assets/models/')
  );
}

function getCacheControl(urlPath, ext) {
  if (isCacheableStaticAsset(urlPath, ext)) {
    return 'public, max-age=86400';
  }
  if (ext === '.html' || ext === '.js' || ext === '.css' || ext === '.json') {
    return 'no-cache';
  }
  return 'no-cache';
}

const server = http.createServer((req, res) => {
  const method = (req.method || 'GET').toUpperCase();

  let pathname = '/';
  try {
    pathname = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch (_) {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }

  // Mount Vercel Serverless API routes locally so forms & security config work on 127.0.0.1
  if (pathname === '/api/inquiry') {
    loadLocalEnv();
    Promise.resolve(inquiryHandler(req, res)).catch(() => {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, error: 'Local API handler error' }));
      }
    });
    return;
  }
  if (pathname === '/api/security-config') {
    loadLocalEnv();
    securityConfigHandler(req, res);
    return;
  }

  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    res.end();
    return;
  }

  if (pathname === '/' || pathname === '/index.html') {
    let continent = String(req.headers['x-vercel-ip-continent'] || '').trim().toUpperCase();
    if (!continent && req.url && req.url.includes('?')) {
      try {
        const qs = new URL(req.url, 'http://127.0.0.1').searchParams;
        const testRegion = String(qs.get('test_region') || '').trim().toUpperCase();
        if (testRegion) {
          continent = LOCAL_REGION_MAP[testRegion] || testRegion;
        }
      } catch (_) {}
    }
    const ua = String(req.headers['user-agent'] || '');
    if (NON_ASIA_CONTINENTS.test(continent) && !CRAWLER_UA_RE.test(ua)) {
      res.writeHead(307, {
        Location: '/rayone-emv',
        'Cache-Control': 'no-store, max-age=0',
      });
      res.end();
      return;
    }
  }

  if (pathname === '/') pathname = '/index.html';
  else if (pathname === '/iol-products') pathname = '/iol-products.html';
  else if (pathname === '/intraocular-lens-guide') pathname = '/intraocular-lens-guide.html';
  else if (pathname === '/rayone-galaxy') pathname = '/rayone-galaxy.html';
  else if (pathname === '/rayone-emv') pathname = '/rayone-emv.html';
  else if (pathname === '/privacy') pathname = '/privacy.html';
  else if (pathname === '/terms') pathname = '/terms.html';

  const relPath = pathname.replace(/^\/+/, '');
  let filePath = path.resolve(ROOT, relPath);
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  let stat;
  try {
    stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
      stat = fs.statSync(filePath);
    }
  } catch (_) {
    const notFoundPath = path.join(ROOT, '404.html');
    if (fs.existsSync(notFoundPath)) {
      const notFoundHtml = fs.readFileSync(notFoundPath);
      res.writeHead(404, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Content-Length': notFoundHtml.length,
      });
      res.end(method === 'HEAD' ? undefined : notFoundHtml);
    } else {
      res.writeHead(404);
      res.end('Not Found');
    }
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
  const lastModified = stat.mtime.toUTCString();
  const cacheControl = getCacheControl(pathname, ext);

  const baseHeaders = {
    'Content-Type': mime,
    'Accept-Ranges': 'bytes',
    'Cache-Control': cacheControl,
    'ETag': etag,
    'Last-Modified': lastModified,
    'Access-Control-Allow-Origin': '*',
  };

  if (req.headers['if-none-match'] === etag && !req.headers.range) {
    res.writeHead(304, baseHeaders);
    res.end();
    return;
  }

  const rangeHeader = req.headers.range;
  if (rangeHeader && /^bytes=/i.test(rangeHeader)) {
    const m = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
    if (!m || (!m[1] && !m[2])) {
      res.writeHead(416, { ...baseHeaders, 'Content-Range': `bytes */${stat.size}` });
      res.end();
      return;
    }

    let start = m[1] ? parseInt(m[1], 10) : Math.max(0, stat.size - parseInt(m[2], 10));
    let end = m[1] && m[2] ? parseInt(m[2], 10) : stat.size - 1;
    if (isNaN(start) || isNaN(end) || start > end || start >= stat.size) {
      res.writeHead(416, { ...baseHeaders, 'Content-Range': `bytes */${stat.size}` });
      res.end();
      return;
    }
    end = Math.min(end, stat.size - 1);

    const chunkLen = end - start + 1;
    res.writeHead(206, {
      ...baseHeaders,
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Content-Length': chunkLen,
    });
    if (method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    ...baseHeaders,
    'Content-Length': stat.size,
  });
  if (method === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`MEDIQ caching dev server listening at http://127.0.0.1:${PORT}/`);
});
