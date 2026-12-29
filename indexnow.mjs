// Tells IndexNow (Bing and other search engines) about pages on the live site.
// Usage: node indexnow.mjs [page.html ...]   With no pages, it sends the whole live sitemap.
import fs from 'node:fs';

const cfg = JSON.parse(fs.readFileSync(new URL('site.config.json', import.meta.url), 'utf8'));
const base = cfg.url.replace(/\/$/, '');
const pages = process.argv.slice(2);

const load = async file => {
  const res = await fetch(`${base}/${file}`);
  if (!res.ok) throw Error(`${base}/${file} answered ${res.status}. Deploy the site first.`);
  return res.text();
};

if ((await load(`${cfg.indexNowKey}.txt`)).trim() !== cfg.indexNowKey) throw Error('The key file on the live site does not match site.config.json.');
const urlList = pages.length
  ? pages.map(p => `${base}/${p}`)
  : [...(await load('sitemap.xml')).matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(base).host, key: cfg.indexNowKey, urlList }),
});
console.log(`Sent ${urlList.length} addresses. IndexNow answered ${res.status}.`);
if (!res.ok) { console.error(await res.text()); process.exitCode = 1; }
