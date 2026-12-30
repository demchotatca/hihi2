/* Hiệu ứng tuyệt chiêu của 12jar (chạy lại đúng code jar, chỉ lưu toạ độ khung, không chứa ảnh).
   Ảnh lấy từ kho kín (gop/10_chieu_thuc_*.png). Dùng trong menu "Tuyệt chiêu 2 → Chiêu 12jar". */
(function(){
'use strict';
const VER='2.60';
const ELJ=[1000,2000,4000];            /* hệ web 0 Hỏa, 1 Lôi, 2 Thủy ↔ id jar */
const GROUPS=[['Hỏa',0],['Lôi',1],['Băng',2]];
let DATA=null,loading=null,sheets={};
const api=window.__jarFx={on:false,cur:null};
function jarId(s){if(!s||s.el==null||s.el>2||s.idx==null)return null;return ELJ[s.el]+s.idx}
async function fresh(file){const cfg=window.__authCfg(),token=await window.__authFresh();const r=await fetch(cfg.url+'/storage/v1/object/authenticated/game/anh/anh12sq1/gop/'+file,{headers:{apikey:cfg.key,Authorization:'Bearer '+token}});if(!r.ok)throw Error('Tải ảnh lỗi '+r.status);const b=await r.blob(),url=URL.createObjectURL(b),im=new Image();try{im.src=url;await im.decode();return im}finally{URL.revokeObjectURL(url)}}
function load(){if(loading)return loading;loading=(async()=>{
 const r=await fetch('du-lieu/jar-fx.json?v='+VER);if(!r.ok)throw Error('Không tải được jar-fx');DATA=await r.json();
 const files=[...new Set(Object.values(DATA.img).map(v=>v[0]))];
 for(const f of files){sheets[f]=f.startsWith('jarfx_')?await fresh(f).catch(()=>window.__skillStudio.imageFor(f)):await window.__skillStudio.imageFor(f)}
 return DATA})().catch(e=>{loading=null;throw e});return loading}
api.load=load;
api.has=id=>!!(DATA&&DATA.fx[id]);
api.hasId=id=>{return !DATA||!!DATA.fx[id]};   /* chưa tải xong thì cứ coi như có */
function shiftFor(e){
 const cells=e.cells||[];let dc=0,dr=0;const m=e.sh||'';
 if(m){
  let minC=7,maxC=0,minR=7,maxR=0;
  if(cells.length){for(const c of cells){minC=Math.min(minC,c[0]);maxC=Math.max(maxC,c[0]);minR=Math.min(minR,c[1]);maxR=Math.max(maxR,c[1])}}
  else{minC=maxC=0;minR=maxR=3}
  if(m.includes('c'))dc=-minC+Math.floor(Math.random()*(7-maxC+minC+1));
  if(m.includes('r'))dr=-minR+Math.floor(Math.random()*(7-maxR+minR+1));
 }
 return [dc,dr]}
/* tick trúng đòn của 1 đường bay = tick đầu tiên đổi hình (đạn → nổ); không đổi thì lấy giữa đường */
function hitTick(tr){let i0=0;const id=f=>f.map(r=>r[0]).join();const a=id(tr.d[0]);for(let i=1;i<tr.d.length;i++)if(id(tr.d[i])!==a){i0=i;break}return tr.s+(i0||Math.floor(tr.d.length/2))}
/* thời điểm trúng đòn (ms) để trừ máu / phá ô */
api.dl=function(s,def){if(!DATA)return def;const e=DATA.fx[jarId(s)];if(!e)return def;if(api.cur&&api.cur.id===jarId(s)){if(api.cur.cells&&api.cur.hit)return Math.max(def,Math.round(api.cur.hit*DATA.tickMs)-((s.t>=2?650:350)+400));if(api.cur.tot)return Math.max(def,Math.round(api.cur.tot*DATA.tickMs*.5))}if(!api.on)return def;return Math.max(def,Math.round(e.n*DATA.tickMs*.5))};
const NCELL={1000:10,1001:9,1006:9,1007:12,2007:12,4000:10,4006:9,4007:12,4008:20};
/* chọn n ô rải đều khắp bàn cờ: ngẫu nhiên, ưu tiên ô cách xa nhau */
function spread(n){const all=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++)all.push([x,y]);
 for(let i=all.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[all[i],all[j]]=[all[j],all[i]]}
 const out=[];for(const gap of [3,2,1,0]){for(const c of all){if(out.length>=n)break;if(out.includes(c))continue;if(out.every(o=>Math.max(Math.abs(o[0]-c[0]),Math.abs(o[1]-c[1]))>gap))out.push(c)}}
 return out}
api.cast=function(s,who){
 const auto=window.__skillSet&&window.__skillSet()==='jar';if(!api.on&&!auto)return false;api.on=false;
 const id=jarId(s),e=DATA&&DATA.fx[id];if(!e||who!=='me'||!B_()||!sheetsReady())return false;
 const g=geo();api.cur={id,cells:null,tot:e.n};
 if(e.pc){
  const t1=e.tr.filter(t=>t.k===1),n=NCELL[id]||t1.length,cs=spread(n),set=new Set(),inst=[];
  let tot=e.n;
  cs.forEach((c,j)=>{const tr=t1[j%t1.length],so=j<t1.length?0:2+Math.floor(Math.random()*10);
   inst.push({tr,so,dc:c[0]-tr.c[0],dr:c[1]-tr.c[1]});set.add((c[1]+g.top)*g.size+c[0]);tot=Math.max(tot,tr.s+so+tr.d.length)});
  api.cur.cells=set;api.cur.tot=tot;api.cur.hit=inst.reduce((m,q)=>Math.max(m,hitTick(q.tr)+q.so),0);
  B_().fx.push({k:'jar',id,t0:window.__jarNow(),dur:tot*DATA.tickMs,dc:0,dr:0,inst});
  return true}
 const sh=shiftFor(e);
 if(e.cells&&e.cells.length&&e.sh!==undefined){
  const set=new Set();for(const c of e.cells){const x=c[0]+sh[0],y=c[1]+sh[1];if(x>=0&&x<8&&y>=0&&y<8)set.add((y+g.top)*g.size+x)}
  if(e.sh==='r'){set.clear();const row=sh[1]+g.top;for(let x=0;x<8;x++)set.add(row*g.size+x)}
  api.cur.cells=set;api.cur.hit=e.tr.reduce((m,t)=>Math.max(m,hitTick(t)),0)}
 B_().fx.push({k:'jar',id,t0:window.__jarNow(),dur:e.n*DATA.tickMs,dc:sh[0],dr:sh[1]});
 return true};
api.take=function(){const c=api.cur;api.cur=null;if(c&&c.cells){api.q=Date.now()+2500;return c.cells}return null};
api.eatQ=function(){const r=api.q&&api.q>Date.now();api.q=0;return !!r};
function geo(){const g=window.__jarGeo?window.__jarGeo():{size:8,rows:8,dy:0,cell:28};return {size:g.size,top:Math.round((g.dy||0)/g.cell)}}
function sheetsReady(){return DATA&&Object.values(DATA.img).every(v=>sheets[v[0]])}
function B_(){return window.__jarB&&window.__jarB()}
function drawTr(cx,tr,i,ox,oy,mir){for(const a of tr.d[i]){const im=DATA.img[a[0]];if(!im)continue;const sh=sheets[im[0]];if(!sh)continue;
   const w=a[3],h=a[4],anc=a[8];let X=a[6]+ox,Y=a[7]+oy;
   if(anc&1)X-=w>>1;else if(anc&8)X-=w;
   if(anc&2)Y-=h>>1;else if(anc&32)Y-=h;
   if(a[5]===2){cx.save();cx.translate(X+w,Y);cx.scale(-1,1);cx.drawImage(sh,im[1]+a[1],im[2]+a[2],w,h,0,0,w,h);cx.restore()}
   else cx.drawImage(sh,im[1]+a[1],im[2]+a[2],w,h,X,Y,w,h)}}
api.draw=function(cx,f,t){
 const e=DATA&&DATA.fx[f.id];if(!e)return;const tick=Math.floor((t-f.t0)/DATA.tickMs);if(tick<0)return;
 cx.save();cx.imageSmoothingEnabled=false;
 for(const tr of e.tr){if(f.inst&&tr.k===1)continue;const i=tick-tr.s;if(i<0||i>=tr.d.length)continue;
  const ox=tr.k===1?f.dc*28:0,oy=(tr.k===1||tr.k===2)?f.dr*28:0;drawTr(cx,tr,i,ox,oy)}
 if(f.inst)for(const q of f.inst){const i=tick-q.tr.s-q.so;if(i<0||i>=q.tr.d.length)continue;drawTr(cx,q.tr,i,q.dc*28,q.dr*28)}
 cx.restore()};
/* menu thử chiêu: mode 'jar' = 27 chiêu 12jar · 'first' = 36 chiêu 12sq. Dựng trong phạm vi code game (xem patch bên dưới) */
api.menu=function(h,mode){
 mode=mode==='first'?'first':'jar';
 const {softMenu,ui,skill,back,say,SKBY}=h;
 const groups=mode==='first'?[['Hỏa',0],['Lôi',1],['Thủy',2],['Quang',3]]:GROUPS;
 const title=mode==='first'?'Tuyệt chiêu 12sq · 36 chiêu':'Chiêu 12jar · 27 chiêu';
 const rows=window.__firstSkillRows;
 const top=groups.map(([name,el])=>({t:'Hệ '+name+' (9)',sub:1,fn:()=>group(el)}));
 top.push({t:'← Quay lại',fn:back});
 function cast(id){softMenu(ui,null);const go=()=>{window.__setSkillSet(mode);if(window.__battleTestMode){}api.on=mode==='jar';try{skill(id)}finally{api.on=false}};if(mode==='jar')load().then(go).catch(e=>say('Chưa tải được hiệu ứng jar: '+e.message));else go()}
 function group(el){
  const items=[];
  for(let i=0;i<9;i++){const id=el+''+(i+1);
   if(mode==='first'){const a=rows[el][i];items.push({t:a[0]+' ('+a[1]+')',fn:()=>cast(id)})}
   else{const jid=ELJ[el]+i,has=DATA&&DATA.fx[jid],a=window.__jarRows?window.__jarRows[el][i]:null;items.push({t:(has?'':'◌ ')+(a?a.n:('Chiêu '+(i+1)))+(a?' ('+a.cost+')':''),fn:()=>cast(id)})}}
  items.push({t:'← Quay lại',fn:()=>api.menu(h,mode)});
  softMenu(ui,items,title+' · Hệ '+groups.find(g=>g[1]===el)[0])}
 softMenu(ui,top,title);
 if(mode==='jar')load().catch(()=>{})};
/* patch vào mã game */
const old=window.__shopFix;
window.__shopFix=function(source){let code=old?old(source):source;
 const rep=(a,b)=>{if(!code.includes(a))throw Error('Thiếu điểm nối jar-fx: '+a);code=code.replace(a,b)};
 rep('function fxSkill(s,who){','window.__jarB=()=>B;window.__jarNow=now_;window.__jarGeo=()=>({size:SIZE,rows:ROWS,dy:DY,cell:CELL});\nfunction fxSkill(s,who){if(window.__jarFx.cast(s,who))return;');
 rep('},dl)}\nfunction finish(win){','},window.__jarFx.dl(s,dl))}\nfunction finish(win){');
 rep('let ex2=0,chg=false;','{const jc=window.__jarFx.take();if(jc){cells.clear();jc.forEach(i=>cells.add(i))}}\n  let ex2=0,chg=false;');
 rep('async function smash(cells,kind,imp){const t=token,me=B.me;let wt=300;','async function smash(cells,kind,imp){const t=token,me=B.me;let wt=300;const jq=window.__jarFx.eatQ();if(jq){kind="x";imp=[]}');
 rep('await wait(wt);if(t!==token||!B)return null;\n for(const c of cells)if(B.g[c]!==null)effect','await wait(jq?80:wt);if(t!==token||!B)return null;\n for(const c of cells)if(B.g[c]!==null)effect');
 rep("if(f.k==='m'){if(p0>=1)continue;const px=","if(f.k==='jar'){window.__jarFx.draw(cx,f,t);continue}if(f.k==='m'){if(p0>=1)continue;const px=");
 return code};
})();
