// Exercise the real Next.js action protocol, with and without hydration, under any mount path.
// Writes two anonymous numerical scenarios; use an isolated test database or deliberate smoke test.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
// Use the installed React encoder, rather than duplicating its multipart protocol.
const { encodeReply } = createRequire(import.meta.url)('next/dist/compiled/react-server-dom-turbopack/cjs/react-server-dom-turbopack-client.browser.production.js');
const root=(process.env.TEST_ORIGIN??'http://127.0.0.1:5193').replace(/\/$/,'');
const publicRoot=(process.env.EXPECTED_PUBLIC_URL??root).replace(/\/$/,'');
const origin=new URL(publicRoot).origin;
const headers={Origin:origin};
const decode=s=>s.replace(/&quot;/g,'"').replace(/&#x27;/g,"'").replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const response=await fetch(root+'/simulator');assert.equal(response.status,200);
const html=await response.text();
const hidden=[...html.matchAll(/<input\b[^>]*type="hidden"[^>]*>/g)].map(([tag])=>({name:decode(tag.match(/name="([^"]*)"/)?.[1]??''),value:decode(tag.match(/value="([^"]*)"/)?.[1]??'')}));
const action=hidden.find(x=>/\$ACTION_\d+:0/.test(x.name));assert.ok(action,'Server action reference present');
const id=JSON.parse(action.value).id;
const profile=html.match(/<select[^>]*name="profileId"[^>]*>[\s\S]*?<option[^>]*value="([^"]+)"/)?.[1];assert.ok(profile);
const values={profileId:profile,confirmations:'6',attackerShare:'0.1',valueUsd:'2500',useCase:'payment'};
for(const hydrated of [false,true]){
 let body=new FormData();
 if(hydrated){for(const [k,v]of Object.entries(values))body.set(k,v);body=await encodeReply([{status:'idle'},body]);}
 else {for(const item of hidden)body.set(item.name,item.value);for(const [k,v]of Object.entries(values))body.set(k,v);}
 const r=await fetch(root+'/simulator',{method:'POST',headers:{...headers,...(hydrated?{'Next-Action':id,Accept:'text/x-component'}:{})},body,redirect:'manual'});
 assert.equal(r.status,hydrated?200:303,'Action submission status');
 const destination=hydrated?r.headers.get('x-action-redirect')?.split(';')[0]:r.headers.get('location');assert.ok(destination, (await r.text()).slice(0,1200));
 const url=new URL(destination,publicRoot);
 assert.equal(url.origin,new URL(publicRoot).origin);
 assert.equal(url.pathname,new URL(publicRoot+'/simulator').pathname,'Mount path must appear exactly once');
 assert.match(url.searchParams.get('run')??'',/^[a-f0-9-]{36}$/);
 const saved=await fetch(root+'/simulator'+url.search);assert.equal(saved.status,200);
 const result=await saved.text();assert.match(result,/id="results"/);assert.match(result,/noindex/);
 console.log(`${hydrated?'Hydrated':'Plain HTML'} action: saved scenario, correct redirect and index-protected results.`);
}
