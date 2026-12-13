import assert from 'node:assert/strict';

const root = (process.env.TEST_ORIGIN ?? 'http://127.0.0.1:5193').replace(/\/$/, '');
const response = await fetch(root + '/simulator');
assert.equal(response.status, 200);
const html = await response.text();
const form = html.match(/<form[^>]*class="sim-form"[^>]*>[\s\S]*?<\/form>/)?.[0];
assert.ok(form, 'The browser simulator renders a form');
assert.doesNotMatch(form, /\b(?:name|action)="[^"]+"/, 'Native submission must not include scenario values');
assert.match(form, /<fieldset disabled/);

const legacy = await fetch(root + '/simulator?run=de4f2dcf-f968-4e31-bd6d-28a46cf7a765');
assert.equal(legacy.status, 200);
const retired = await legacy.text();
assert.match(retired, /Older shared links are no longer available/);
assert.match(retired, /<meta name="robots" content="[^"]*noindex/);
assert.doesNotMatch(retired, /id="results"/);
console.log('Simulator renders without a submission endpoint and legacy links do not expose results.');
