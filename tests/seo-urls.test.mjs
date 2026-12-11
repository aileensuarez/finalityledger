import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
const urls = new URL('../core/urls.ts', import.meta.url).href;
function evaluate(base, origin) {
  return JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `const u=await import(${JSON.stringify(urls)});console.log(JSON.stringify(['/','/chains/bitcoin','/social.png','/sitemap.xml','/simulator?run=example#results'].map(u.absoluteUrl)));`], { env: { ...process.env, NEXT_PUBLIC_BASE_PATH: base, SITE_URL: origin }, encoding: 'utf8' }));
}
test('mounted public URLs stay under the project prefix', () => {
  assert.deepEqual(evaluate('/atlas', 'https://atlas.example'), [
    'https://atlas.example/atlas',
    'https://atlas.example/atlas/chains/bitcoin',
    'https://atlas.example/atlas/social.png',
    'https://atlas.example/atlas/sitemap.xml',
    'https://atlas.example/atlas/simulator?run=example#results'
  ]);
});
test('standalone local URLs keep working', () => {
  assert.equal(evaluate('', 'http://localhost:5193')[1], 'http://localhost:5193/chains/bitcoin');
});
