import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
// Build the real application with optional modules disabled, then restore manifests even on failure.
import {readFile,writeFile,rm,mkdtemp,rename} from 'node:fs/promises';
import {execFileSync,spawn} from 'node:child_process';
const remove = process.argv.includes('--remove');
const scratch = remove ? await mkdtemp(join(tmpdir(), 'finality-features-')) : null;
const moved = [];
const names=['risk','settlement','policy','comparator'];const backups=new Map();let server;
try {
 for(const name of names){
 if (scratch) { await rename(`features/${name}`, join(scratch,name)); moved.push(name); continue; }
 const file=`features/${name}/manifest.json`;const source=await readFile(file,'utf8');backups.set(file,source);await writeFile(file,JSON.stringify({...JSON.parse(source),enabled:false},null,2)+'\n');}
 await rm('.next', {recursive:true,force:true});
 execFileSync('npm',['run','build'],{stdio:'inherit',env:{...process.env,INDEXABLE:'true',SITE_URL:'https://finalityledger.example'}});
 server=spawn('node',['scripts/start.mjs','--port','5194'],{stdio:'inherit',env:{...process.env,INDEXABLE:'true',SITE_URL:'https://finalityledger.example'}});
 let ready=false;for(let i=0;i<50;i++){try{ready=(await fetch('http://127.0.0.1:5194')).ok;if(ready)break;}catch{}await new Promise(r=>setTimeout(r,200));}if(!ready)throw new Error('Test server did not start');
 execFileSync('node',['scripts/verify-http.mjs'],{stdio:'inherit',env:{...process.env,TEST_ORIGIN:'http://127.0.0.1:5194',FEATURES_OFF:'true',PUBLIC_TEST:'true'}});
 const html = await (await fetch('http://127.0.0.1:5194')).text();
 assert.ok(!html.includes('Project preview controls'));
 assert.ok(!(await readFile('generated/request-guards.ts','utf8')).includes('features/comparator'));
 console.log(`All optional modules ${remove ? 'removed' : 'disabled'}: core pages remain operational, comparator routes and guard absent.`);
}finally{
 server?.kill('SIGTERM');
 for(const [file,source] of backups)await writeFile(file,source);
 for(const name of moved)await rename(join(scratch,name), `features/${name}`);
 if(scratch)await rm(scratch,{recursive:true,force:true});
 execFileSync('node',['scripts/registry.mjs'],{stdio:'inherit'});
}
