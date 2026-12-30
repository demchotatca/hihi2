// Giao dien map moi cho 12 khu + Hoa Lu, Hang So, Tuyet Son. Chi chua toa do o gach, khong chua anh.
(function(){
const TH={"a0":{"s":"10001","bg":["10016","10003"],"top":[6,0],"fill":[7,2],"plat":[[7,0],[8,0],[9,0]],"lad":[0,1],"b":[[[5,8,9,9]],[[0,10,6,11]]],"o":["10005","10012","10010","10014"]},"a1":{"s":"10015","bg":[null,"10041"],"top":[6,0],"fill":[6,2],"plat":[[8,0],[9,0],[9,0]],"lad":[1,1],"b":[[[4,9,7,9]],[[3,10,7,11]]],"o":["10007","10023","10009","10006"]},"a2":{"s":"10018","bg":["10004","10020"],"top":[1,0],"fill":[3,1],"plat":[[0,0],[1,0],[2,0]],"lad":[5,0],"b":[[[3,9,6,9]],[[2,8,5,8]],[[2,6,4,7]]],"o":["10010","10008","10006","10014"]},"a3":{"s":"10024","bg":["10021","10002"],"top":[1,0],"fill":[0,2],"plat":[[0,0],[1,0],[2,0]],"lad":[3,0],"b":[[[0,4,2,4],[3,4,5,4]],[[2,5,3,5]]],"o":["10012","10011","10014","10005"]},"a4":{"s":"10025","bg":["10019","10022"],"top":[1,0],"fill":[0,2],"plat":[[0,0],[1,0],[2,0]],"lad":[3,0],"b":[[[1,7,3,7],[5,7,7,7]],[[2,8,3,8]]],"o":["10005","10012","10009","10013"]},"a5":{"s":"10028","bg":["10004","10039"],"top":[1,0],"fill":[1,1],"plat":[[0,0],[1,0],[2,0]],"lad":[1,3],"b":[[[2,9,5,9]],[[0,12,3,12]],[[4,11,7,11]]],"o":["10010","10007","10008","10006"]},"a6":{"s":"10029","bg":["10027","10031"],"top":[1,0],"fill":[6,0],"plat":[[0,0],[1,0],[2,0]],"lad":[5,0],"b":[],"o":["10011","10012","10006","10008"]},"a7":{"s":"10030","bg":[null,"10044"],"top":[1,0],"fill":[6,0],"plat":[[3,0],[4,0],[5,0]],"lad":null,"b":[[[1,2,5,3]],[[3,1,6,1]]],"o":["100341","10011","100341","10011"]},"a8":{"s":"10033","bg":[null,"10000"],"top":[1,0],"fill":[2,2],"plat":[[0,0],[1,0],[2,0]],"lad":[4,6],"b":[[[0,8,3,9],[1,7,2,7]],[[4,7,7,9]],[[5,10,7,10]],[[0,4,3,4]]],"o":["10011","10012","10023","10005"]},"a9":{"s":"10034","bg":["10040","10041"],"top":[1,0],"fill":[1,1],"plat":[[0,0],[1,0],[2,0]],"lad":[3,0],"b":[[[0,8,4,10]],[[5,8,5,10]],[[6,8,9,10]],[[8,2,10,3]],[[3,7,5,7]]],"o":["10010","10006","10009","10007"]},"a10":{"s":"10035","bg":["10042","10026"],"top":[1,0],"fill":[3,1],"plat":[[0,0],[1,0],[2,0]],"lad":[5,0],"b":[[[3,9,6,9]],[[2,8,5,8]]],"o":["10011","10012","10006","10014"]},"a11":{"s":"10036","bg":["10032","10017"],"top":[1,0],"fill":[1,1],"plat":[[0,0],[1,0],[2,0]],"lad":[1,3],"b":[[[0,10,4,12]],[[0,8,3,8]]],"o":["10007","10009","10008","10023"]},"hoalu":{"s":"10034","bg":["10016","10003"],"top":[1,0],"fill":[1,1],"plat":[[0,0],[1,0],[2,0]],"lad":[3,0],"b":[[[0,8,4,10]],[[5,8,5,10]],[[6,8,9,10]],[[8,2,10,3]],[[3,7,5,7]]],"o":["10010","10006","10009","10007"]},"hangso":{"s":"10030","bg":[null,"10044"],"top":[1,0],"fill":[6,0],"plat":[[3,0],[4,0],[5,0]],"lad":null,"b":[[[1,2,5,3]],[[3,1,6,1]]],"o":["100341","10011","100341","10011"]},"tuyet":{"s":"10036","bg":["10032","10039"],"top":[1,0],"fill":[1,1],"plat":[[0,0],[1,0],[2,0]],"lad":[1,3],"b":[[[0,10,4,12]],[[0,8,3,8]]],"o":["10007","10009","10008","10023"]}};
const DIR='anh/anh12sq1/diahinh/',IM={};
window.__TH=TH;
const EXTRA=[10001,10015,10018,10024,10025,10028,10029,10030,10033,10034,10035,10036,10005,10006,10007,10008,10009,10010,10011,10012,10013,10014,10023,100341,10000,10002,10003,10004,10016,10017,10019,10020,10021,10022,10026,10027,10031,10032,10037,10038,10039,10040,10041,10042,10043,10044,10050].map(String);
const all=new Set(EXTRA);for(const t of Object.values(TH)){all.add(t.s);t.bg.forEach(b=>b&&all.add(b));t.o.forEach(o=>all.add(o))}
window.__themeFiles=[...all,'10001'].map(n=>DIR+n+'.png').filter((v,i,a)=>a.indexOf(v)===i);
// Ký sẵn cả ảnh khung gốc, kể cả khi danh sách files.json cũ chưa liệt kê.
window.__themeFiles.push(...['corner/cornerskb','dialog/corner','skicon','m/focusname','hiddendragon'].map(n=>'anh/anh12sq1/'+n+'.png'));
function get(n){let i=IM[n];if(!i){i=IM[n]=new Image();i.onerror=()=>setTimeout(()=>{delete IM[n]},4000);i.src=DIR+n+'.png'}return i.complete&&i.naturalWidth?i:null}
/* map do chu tu sua trong map.html: luoi o 32px, goc tren o the gioi y=8 */
const Y0=8,snapY=y=>y>=400?y:16+32*Math.round((y-16)/32);
window.__snapY=snapY;window.__MAPS={};
try{const cc=localStorage.getItem('g3d.maps.cache');if(cc&&!Object.keys(window.__MAPS).length)window.__MAPS=JSON.parse(cc)}catch(e){}
window.__loadMaps=async function(){for(let n=0;n<4;n++){try{const c=window.__authCfg(),k=await window.__authFresh();const r=await fetch(c.url+'/rest/v1/maps?select=data&order=updated_at.asc',{headers:{apikey:c.key,Authorization:'Bearer '+k}});if(r.ok){const m={};for(const x of await r.json())if(x.data&&x.data.area)m[x.data.area]=x.data;window.__MAPS=m;try{localStorage.setItem('g3d.maps.cache',JSON.stringify(m))}catch(e){}return true}}catch(e){}await new Promise(z=>setTimeout(z,1500*(n+1)))}
 if(!window.__mapsRetry){window.__mapsRetry=setInterval(async()=>{if(await window.__loadMaps())clearInterval(window.__mapsRetry),window.__mapsRetry=0},15000)}return false};
try{new BroadcastChannel('sq-maps').onmessage=()=>window.__loadMaps()}catch(e){}
setInterval(()=>{if(window.__isAdmin===true)window.__loadMaps()},20000);
/* Toạ độ chân dùng chung cho hình, tên và tương tác. Không sửa dữ liệu map. */
window.__mapFoot=function(o,x,y=400){
 if(!o||!o.customFloor)return {x,y};
 const candidates=(o.plats||[]).map(p=>({x:Math.max(p[0],Math.min(p[1],x)),y:p[2]}));
 for(const s of o.slopes||[]){const sx=Math.max(s[0],Math.min(s[2],x));candidates.push({x:sx,y:s[1]+(s[3]-s[1])*(sx-s[0])/(s[2]-s[0])})}
 candidates.sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x)||Math.abs(a.y-y)-Math.abs(b.y-y));
 return candidates[0]||{x,y};
};
window.__placeMapNpcs=function(o){if(o&&o.customFloor)for(const n of o.npcs||[]){const p=window.__mapFoot(o,n.x,n.y==null?400:n.y);n.x=p.x;n.y=p.y}return o};
window.__mapFix=function(o){
 const mm=window.__MAPS[o.id];if(!mm)return o;
 const SH=(mm.sh||0)*32;
 if(mm.sh!=null)o.tall=SH;
 o.slopes=(mm.dg||[]).map(q=>q[2]<0?[q[0]*32,q[1]*32+8-SH,q[0]*32+32,q[1]*32+40-SH]:[q[0]*32,q[1]*32+40-SH,q[0]*32+32,q[1]*32+8-SH]);
 if(!Array.isArray(mm.pl))return o; // Các map cũ vẫn dùng vật lý mặc định.
 const seg=(cells,key,val)=>{const groups={};for(const q of cells||[])(groups[q[key]]||(groups[q[key]]=[])).push(q[val]);const out=[];
  for(const k in groups){const v=[...new Set(groups[k])].sort((a,b)=>a-b);let first=v[0],last=first;for(let i=1;i<=v.length;i++){if(v[i]===last+1){last=v[i];continue}out.push([+k,first,last]);first=last=v[i]}}return out};
 o.customFloor=true;
 o.plats=seg(mm.pl,1,0).map(([r,a,b])=>[a*32+8,(b+1)*32-8,r*32+16-SH]);
 o.ladders=seg(mm.ld,0,1).map(([c,a,b])=>({x:c*32+16,y1:a*32+16-SH,y2:(b+1)*32+16-SH}));
 const old=o.spawns||[],ids=[...new Set(old.map(s=>s[0]))],extended=mm.w*32>o.w;
 o.w=Math.max(o.w,mm.w*32);o.floorY=Math.max(400,...o.plats.map(p=>p[2]));
 let seeds=old;
 if(extended&&ids.length){seeds=[];let i=0;for(let x=420;x<o.w-420;x+=330)seeds.push([ids[i++%ids.length],x,x+170,400]);
  for(const p of o.plats)if(p[2]<400&&p[1]-p[0]>=150)seeds.push([ids[i++%ids.length],p[0]+10,p[1]-10,p[2]])}
 // Mặt đất mặc định vẫn là một bề mặt hợp lệ khi map không đánh dấu ô nền.
 // Chia khoảng ở các bậc có độ cao khác nhau; phần chưa đánh dấu dùng floorY.
 const base=o.floorY,ground=o.plats.filter(p=>p[2]>=400),out=[],seen=new Set();
 const add=(id,left,right,y)=>{left=Math.max(18,left);right=Math.min(o.w-18,right);if(right-left<24)return;
  const key=[id,left,right,y].join(':');if(!seen.has(key)){seen.add(key);out.push([id,left,right,y])}};
 for(const seed of seeds){const [id,x1,x2,y]=seed;
  if(y>=400){
   const cuts=[x1,x2,...ground.flatMap(p=>[Math.max(x1,p[0]+10),Math.min(x2,p[1]-10)])].filter(x=>x>=x1&&x<=x2).sort((a,b)=>a-b);
   for(let i=1;i<cuts.length;i++){const left=cuts[i-1],right=cuts[i];if(right-left<24)continue;
    const mid=(left+right)/2,under=ground.filter(p=>mid>=p[0]+10&&mid<=p[1]-10).sort((a,b)=>a[2]-b[2]);add(id,left,right,under.length?under[0][2]:base)}
  }else{
   const foot=window.__mapFoot(o,(x1+x2)/2,y),platform=o.plats.find(p=>p[2]===foot.y&&foot.x>=p[0]&&foot.x<=p[1]);
   if(platform){let left=Math.max(x1,platform[0]+10),right=Math.min(x2,platform[1]-10);
    if(right-left<24){left=Math.max(platform[0]+10,foot.x-70);right=Math.min(platform[1]-10,foot.x+70)}add(id,left,right,platform[2])}
   else add(id,x1,x2,base);
  }
 }
 o.spawns=out;
 if(o.boss){if(extended)o.boss.x=o.w-150;const foot=window.__mapFoot(o,o.boss.x,400);o.boss.x=foot.x;o.boss.y=foot.y}
 return window.__placeMapNpcs(o);
};
function custom(cx,m,camX,camY,vw,vh){const need=new Set();for(const l of m.l)for(const k of l)if(k)need.add(k.split(':')[0]);let ok=true;for(const n of need)if(!get(n))ok=false;if(!ok)return false;
 cx.save();cx.imageSmoothingEnabled=false;[m.bg1,m.bg2,m.bg3].forEach((b,k)=>{const im=b&&get(b);if(!im)return;const par=[.15,.3,.45][k],w=im.width;for(let x=-((camX*par)%w);x<vw;x+=w){cx.drawImage(im,Math.round(x),424-camY-im.height);if(k===0&&m.sh)for(let y=424-camY-im.height*2;y>-im.height;y-=im.height)cx.drawImage(im,Math.round(x),y)}});cx.restore();
 cx.translate(-camX,-camY);cx.save();cx.imageSmoothingEnabled=false;
 const SH=(m.sh||0)*32,YT=Y0-SH,c0=Math.max(0,Math.floor(camX/32)),c1=Math.min(m.w-1,Math.ceil((camX+vw)/32));
 const layer=l=>{for(let r=0;r<m.h;r++)for(let c=c0;c<=c1;c++){const k=m.l[l][r*m.w+c];if(!k)continue;const p=k.split(':'),im=get(p[0]),cols=Math.floor(im.width/32),i=+p[1];cx.drawImage(im,(i%cols)*32,Math.floor(i/cols)*32,32,32,c*32,YT+r*32,32,32)}};
 for(const o of m.obj)if(o.b){const im=get(o.i);if(im)cx.drawImage(im,o.x*32,YT+(o.y+1)*32-im.height)}
 layer(0);for(const o of m.obj){if(o.b)continue;const im=get(o.i);if(im)cx.drawImage(im,o.x*32,YT+(o.y+1)*32-im.height)}for(let l=1;l<m.l.length;l++)layer(l);
 cx.restore();return true}
/* qua cau (zap) doi 3 khung hong-cam-xanh nhu ban goc; bi danh va can giu nhu cu */
window.__spiritFix=function(code){for(const [a,b] of [["const mv=!a&&!still,f=sp.wk[", "const mv=!a&&!still,cyc=mode!=='bite'&&mode!=='hurt',f=cyc?Math.floor(T/.15)%3:sp.wk["], ["c.rotate(rot);c.scale(sx,sy);", "c.rotate(rot);if(cyc){sx=1;sy=1}c.scale(sx,sy);"], ["phase,'walk',true)", "phase,'hurt',true)"]])code=code.split(a).join(b);return code};
window.__theme=function(cx,AR,camX,camY,vw,vh){
 const cm=window.__MAPS[AR.id];if(cm)return custom(cx,cm,camX,camY,vw,vh);
 const t=TH[AR.id];if(!t)return false;const GY=400,WHT=460;
 const sh=get(t.s),wood=get('10001');if(!sh||!wood)return false;
 const tile=(im,c,x,y,w,h)=>cx.drawImage(im,c[0]*32,c[1]*32,w||32,h||32,Math.round(x),Math.round(y),w||32,h||32);
 cx.save();cx.imageSmoothingEnabled=false;
 t.bg.forEach((b,k)=>{const im=b&&get(b);if(im){const par=k?.3:.15,w=im.width;for(let x=-((camX*par)%w);x<vw;x+=w)cx.drawImage(im,Math.round(x),GY+24-camY-im.height)}if(k===0&&!t.bg.includes('10020')){const fi=get('10020');if(fi){cx.save();cx.globalAlpha=.5;const fw=fi.width;for(let x=-((camX*.22)%fw);x<vw;x+=fw)cx.drawImage(fi,Math.round(x),GY+24-camY-fi.height);cx.restore()}}});
 cx.restore();cx.translate(-camX,-camY);
 cx.save();cx.imageSmoothingEnabled=false;
 // nha, cay, do trang tri
 let k=0,free=-1e9;
 for(const d of AR.decor){const x=d[1];if(x<free)continue;
  if(k%2===0&&t.b.length){const parts=t.b[(k/2)%t.b.length],base=parts[0],wd=(base[2]-base[0]+1)*32;let bottom=GY;
   for(const p of parts){const w=(p[2]-p[0]+1)*32,h=(p[3]-p[1]+1)*32;bottom-=h;if(x+wd>camX&&x-wd<camX+vw)cx.drawImage(sh,p[0]*32,p[1]*32,w,h,Math.round(x-w/2),bottom,w,h)}free=x+wd/2+40}
  else{const im=get(t.o[((k-1)/2|0)%t.o.length]);if(im&&x+im.width>camX&&x-im.width<camX+vw)cx.drawImage(im,Math.round(x-im.width/2),GY-im.height+2);free=x+60}
  k++}
 // mat dat
 for(let x=Math.floor(camX/32)*32;x<camX+vw+32;x+=32){tile(sh,t.top,x,GY-8);for(let y=GY+24;y<WHT+32;y+=32)tile(sh,t.fill,x,y)}
 // thang
 const ls=t.lad?sh:wood,lc=t.lad||[0,1];
 for(const l of AR.ladders){for(let y=l.y1-8;y<l.y2;y+=32)tile(ls,lc,l.x-16,y,32,Math.min(32,l.y2-y))}
 // buc dung
 for(const p of AR.plats){const x1=p[0]-8,x2=p[1]+8,y=p[2]-8;
  for(let x=x1+32;x<x2-32;x+=32)tile(sh,t.plat[1],x,y,Math.min(32,x2-32-x));
  tile(sh,t.plat[0],x1,y);tile(sh,t.plat[2],x2-32,y)}
 cx.restore();return true};
})();

window.__VER='12SQ v2.61 · 3 nút chiêu (Tuyệt Chiêu, Chiêu 12jar, Tuyệt chiêu 2), kéo nút 🧰 trực tiếp';try{addEventListener('DOMContentLoaded',()=>{const d=document.createElement('div');d.id='sq-ver';d.textContent=window.__VER;const ed=/map\.html/.test(location.pathname);d.style.cssText=(ed?'position:fixed;right:8px;top:2px;':'position:fixed;left:8px;bottom:78px;')+'z-index:99999;font:10px/1 sans-serif;color:rgba(255,255,255,.6);text-shadow:0 0 2px #000;pointer-events:none';document.body.appendChild(d)})}catch(e){}

