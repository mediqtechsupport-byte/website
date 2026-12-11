'use strict';

/**
 * MEDIQ IndexNow Instant Indexing Submitter (Bing, ChatGPT Search, DuckDuckGo, Yandex)
 *
 * Run right after your live domain (e.g. mediqvision.com) deploys on Vercel:
 *   node scripts/submit-indexnow.js mediqvision.com
 *
 * Requires the public verification key file to be live at:
 *   https://<host>/9f4c2a8e7b1d4056a3c9e8f12b7d4e6a.txt
 */

const INDEXNOW_KEY = '9f4c2a8e7b1d4056a3c9e8f12b7d4e6a';
const host = (process.argv[2] || 'mediqvision.com').replace(/^https?:\/\//i, '').replace(/\/.*$/, '').trim();

const urlList = [
  `https://${host}/`,
  `https://${host}/iol-products`,
  `https://${host}/rayone-emv`,
  `https://${host}/intraocular-lens-guide`,
  `https://${host}/llms.txt`,
  `https://${host}/privacy.html`,
  `https://${host}/terms.html`,
];

async function submit() {
  const payload = {
    host,
    key: INDEXNOW_KEY,
    keyLocation: `https://${host}/${INDEXNOW_KEY}.txt`,
    urlList,
  };

  console.log(`Submitting ${urlList.length} MEDIQ URLs to IndexNow for host: ${host}`);
  const resp = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  const text = await resp.text().catch(() => '');
  console.log(`IndexNow response: HTTP ${resp.status} ${resp.statusText}`);
  if (text) console.log(text);
  if (resp.status !== 200 && resp.status !== 202) {
    process.exitCode = 1;
  }
}

submit().catch((err) => {
  console.error('IndexNow submission failed:', err.message);
  process.exitCode = 1;
});
