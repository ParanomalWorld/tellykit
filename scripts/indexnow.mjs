// Tells Bing, Yandex and other IndexNow search engines that pages changed.
// Run after a deploy:  npm run indexnow
// (Google does not use IndexNow; it reads the sitemap in Search Console.)
const HOST = 'zutpat.com';
const KEY = '200a5f47d709810e940128fe8338f8be';

const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
console.log(`IndexNow: sent ${urls.length} URLs, status ${r.status} ${r.status === 200 || r.status === 202 ? '(accepted)' : await r.text()}`);
