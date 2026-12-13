import assert from 'node:assert/strict';
import pg from 'pg';
try { process.loadEnvFile('.env'); } catch {}
const origin=process.env.TEST_ORIGIN??'http://localhost:5193';
const db=new pg.Client({connectionString:process.env.DATABASE_URL});await db.connect();
try {
 const chains=(await db.query('SELECT slug FROM chains ORDER BY id')).rows;
 const profiles=(await db.query('SELECT c.slug AS chain,p.slug FROM settlement_profiles p JOIN chains c ON c.id=p.chain_id ORDER BY p.id')).rows;
 const urls=['/','/simulator','/methodology',...chains.map(c=>`/chains/${c.slug}`),...profiles.map(p=>`/routes/${p.chain}/${p.slug}`)];
 if(process.env.FEATURES_OFF!=='true')for(let i=0;i<chains.length;i++)for(let j=i+1;j<chains.length;j++)urls.push(`/compare/${chains[i].slug}-vs-${chains[j].slug}`);
 const titles=new Set();
 for(const path of urls){const r=await fetch(origin+path);assert.equal(r.status,200,path);const html=await r.text();assert.equal((html.match(/<h1(?:\s|>)/g)??[]).length,1,path);assert.match(html,/rel="canonical"/,path);assert.match(html,/name="description"/,path);const title=html.match(/<title>(.*?)<\/title>/)?.[1];assert.ok(title&&!titles.has(title),path);titles.add(title);if(path.startsWith('/routes/'))assert.ok(html.includes('TechArticle')&&html.includes('BreadcrumbList'));if(path==='/simulator' && process.env.PUBLIC_TEST==='true')assert.doesNotMatch(html,/<meta name="robots" content="[^"]*noindex/);}
 const sitemap=await (await fetch(origin+'/sitemap.xml')).text();
 if(process.env.PUBLIC_TEST==='true'){assert.ok(sitemap.includes('/chains/bitcoin'));assert.ok(sitemap.includes('/simulator'));assert.equal(sitemap.includes('/compare/'),process.env.FEATURES_OFF!=='true');}else assert.ok(!sitemap.includes('<url>'));
 if(process.env.FEATURES_OFF==='true'){assert.equal((await fetch(origin+'/compare/bitcoin-vs-ethereum')).status,404);const home=await (await fetch(origin)).text();assert.ok(!home.includes('SIDE BY SIDE'));}
 console.log(`${urls.length} HTML routes verified: metadata, unique titles, one H1, JSON-LD, indexing and feature availability.`);
}finally{await db.end();}
