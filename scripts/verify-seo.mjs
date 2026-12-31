import assert from 'node:assert/strict';
const origin = process.env.TEST_ORIGIN ?? 'http://127.0.0.1:5194/atlas';
const canonicalRoot = process.env.EXPECTED_PUBLIC_URL ?? 'https://atlas.example/atlas';
const robots = await fetch(origin + '/robots.txt');
assert.equal(robots.status, 200);
assert.match(robots.headers.get('content-type'), /^text\/plain/);
assert.deepEqual((await robots.text()).trim().split(/\r?\n/), [
  'User-Agent: *',
  'Allow: /',
  'Disallow: ' + new URL(canonicalRoot + '/api/').pathname,
  'Content-Signal: ai-train=yes, search=yes, ai-input=yes',
  'Sitemap: ' + canonicalRoot + '/sitemap.xml',
]);
const home = await fetch(origin);
assert.ok(home.headers.get('link')?.includes('<' + new URL(canonicalRoot + '/llms.txt').pathname + '>; rel="describedby"'));
const filter = (await home.text()).match(/<form\b[^>]*toolname="filter_finality_atlas"[^>]*>/)?.[0];
assert.ok(filter?.includes('tooldescription="'));
assert.doesNotMatch(filter, /\btoolautosubmit\b/i);
const guide = await fetch(origin, { headers: { Accept: 'text/markdown' } });
assert.match(guide.headers.get('content-type'), /^text\/markdown/);
assert.match(guide.headers.get('vary'), /\bAccept\b/i);
assert.equal(await guide.text(), await (await fetch(origin + '/llms.txt')).text());
const response = await fetch(origin + '/sitemap.xml');
assert.equal(response.status, 200);
const urls = [...(await response.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(x => x[1]);
assert.ok(urls.length > 0);
for (const url of urls) {
  assert.ok(url === canonicalRoot || url.startsWith(canonicalRoot + '/'));
  const r = await fetch(origin + url.slice(canonicalRoot.length));
  assert.equal(r.status, 200, url);
  const html = await r.text();
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical, url);
  assert.equal(new URL(canonical).href, new URL(url).href);
  assert.ok(!/<meta name="robots" content="[^"]*noindex/.test(html), url);
  assert.ok(html.includes(canonicalRoot + '/social.png'), url);
  assert.ok(html.includes(canonicalRoot + '/icon.svg'), url);
}
assert.match(await (await fetch(origin + '/simulator?run=archived')).text(), /noindex/);
for (const asset of ['/social.png', '/icon.svg']) assert.equal((await fetch(origin + asset)).status, 200);
for (const path of ['/chains/missing-chain', '/routes/bitcoin/missing-profile', '/compare/bitcoin-vs-missing']) {
  const r = await fetch(origin + path); assert.equal(r.status, 404, path);
  assert.match(await r.text(), /noindex/);
}
console.log(`${urls.length} public pages: canonical, indexable HTML, social image/favicon verified; legacy scenarios noindex and missing records 404.`);
