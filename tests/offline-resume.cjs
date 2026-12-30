const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const code=fs.readFileSync('offline-sw.js','utf8'),origin='https://example.test/hihi2/';
const url=x=>typeof x==='string'?new URL(x,origin).href:(x.href||x.url);
const canon=(x,ignore)=>{const u=new URL(url(x));if(ignore)u.search='';return u.href};
class Cache {constructor(){this.data=new Map()}
 async put(k,r){this.data.set(url(k),r.clone())}
 async match(k,o={}){for(const [u,r]of this.data)if(canon(u,o.ignoreSearch)===canon(k,o.ignoreSearch))return r.clone()}
 async delete(k,o={}){for(const u of this.data.keys())if(canon(u,o.ignoreSearch)===canon(k,o.ignoreSearch)){this.data.delete(u);return true}return false}
 async keys(k,o={}){return [...this.data.keys()].filter(u=>!k||canon(u,o.ignoreSearch)===canon(k,o.ignoreSearch)).map(u=>new Request(u))}
}
function cacheStore(){const maps=new Map();return {maps,async keys(){return [...maps.keys()]},async open(n){if(!maps.has(n))maps.set(n,new Cache());return maps.get(n)},async delete(n){return maps.delete(n)}}}
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function source(){return {version:1,files:new Map(),reads:[],crash:0,bad:null,manifest(){return '#phienban '+this.version+'\n'+[...this.files].map(([p,s])=>`${hash(s)} ${Buffer.byteLength(s)} ${p}\n`).join('')}}}
function boot(caches,net){const events={};const ctx={URL,Request,Response,Headers,crypto:crypto.webcrypto,console,caches,self:{location:{href:origin+'offline-sw.js'},registration:{scope:origin},addEventListener(k,fn){events[k]=fn}},fetch:async input=>{const u=new URL(url(input)),p=decodeURIComponent(u.pathname.slice('/hihi2/'.length));if(p==='manifest.txt')return new Response(net.manifest());net.reads.push(p);if(net.crash===net.reads.length)throw Error('simulated exit after 26');if(!net.files.has(p))return new Response('',{status:404});return new Response(net.bad===p?'corrupted':net.files.get(p),{headers:{'Content-Type':p.endsWith('.html')?'text/html':'text/plain'}})}};vm.createContext(ctx);vm.runInContext(code,ctx);return {run:s=>vm.runInContext(s,ctx),ctx,events};}
(async()=>{const caches=cacheStore(),net=source();net.version=2;net.files.set('index.html','index-v2');for(let i=1;i<100;i++)net.files.set(`file${String(i).padStart(3,'0')}.txt`,'data-'+i);let worker=boot(caches,net);net.crash=27;
 await assert.rejects(worker.run('download(()=>{})'),/simulated exit/);let state=await worker.run('offlineStatus()');assert.equal(state.done,26);assert.equal(state.pending,true);assert.equal(state.complete,false);
 worker=boot(caches,net);net.crash=0;net.reads=[];await worker.run('download(()=>{})');assert.equal(net.reads.length,74);assert.equal(net.reads[0],'file026.txt');assert.equal((await worker.run('offlineStatus()')).ready,true);await worker.run('applyUpdate()');assert.equal((await worker.run('offlineStatus()')).complete,true);
 net.reads=[];await worker.run('download(()=>{})');assert.equal(net.reads.length,0);await worker.run('applyUpdate()');
 net.version=3;net.files.set('file030.txt','changed');net.reads=[];await worker.run('download(()=>{})');assert.deepEqual(net.reads,['file030.txt']);await worker.run('applyUpdate()');
 const removed=hash(net.files.get('file005.txt'));net.version=4;net.files.delete('file005.txt');net.reads=[];await worker.run('download(()=>{})');await worker.run('applyUpdate()');assert.equal(net.reads.length,0);assert.equal(await(await caches.open('hoc-choi-files-v1')).match(origin+'_offline/blob/'+removed),undefined);
 net.version=5;net.files.set('file010.txt','new-future');net.bad='file010.txt';await assert.rejects(worker.run('download(()=>{})'),/File tải chưa đúng/);assert.equal((await worker.run("readMeta('active')")).version,4);assert.equal((await worker.run('offlineStatus()')).done,98);
 net.bad=null;net.reads=[];worker=boot(caches,net);await worker.run('download(()=>{})');assert.deepEqual(net.reads,['file010.txt']);await worker.run('applyUpdate()');
 net.version=6;const moved=net.files.get('file006.txt');net.files.delete('file006.txt');net.files.set('renamed.txt',moved);net.reads=[];await worker.run('download(()=>{})');assert.equal(net.reads.length,0);await worker.run('applyUpdate()');
 const other=await caches.open('unrelated-user-cache');await other.put(origin+'private',new Response('keep'));net.version=7;net.files.delete('file007.txt');await worker.run('download(()=>{})');await worker.run('applyUpdate()');assert.equal(await(await other.match(origin+'private')).text(),'keep');
 // Import the old complete cache without re-downloading its files.
 const oldCaches=cacheStore(),old=await oldCaches.open('hoc-choi-full-legacy'),legacy=source();legacy.files.set('index.html','legacy');legacy.files.set('legacy.txt','saved');for(const [p,body]of legacy.files)await old.put(origin+p,new Response(body));await old.put(origin+'manifest.txt',new Response(legacy.manifest()));await old.put(origin+'_complete',new Response('1'));const migrated=boot(oldCaches,legacy);await migrated.run('download(()=>{})');assert.equal(legacy.reads.length,0);await migrated.run('applyUpdate()');assert.equal(oldCaches.maps.has('hoc-choi-full-legacy'),false);
 await assert.rejects(worker.run("Promise.resolve().then(()=>parseManifest('#phienban 9\\n'+ 'a'.repeat(64)+' 1 ../app1.json\\n'))"),/Đường dẫn/);
 console.log('PASS Web content: 26/100 -> 27; no-op; changed-only; deletion; bad-file retry; rename reuse; legacy reuse; isolated cleanup');
})().catch(e=>{console.error(e);process.exit(1)});
