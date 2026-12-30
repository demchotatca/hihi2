/* Anh Hùng Và Quái Vật — game thủ thành ngang, chạy trong cùng trang với 12 Sứ Quân.
   Dùng chung tài khoản (lưu ở G.data.hv), ảnh nhân vật/trang bị/quái lấy từ 12 Sứ Quân qua window.__gx. */
(function(){
'use strict';
const W=960,H=540,BX=118,BY=112,CW=88,CH=82,COLS=9;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const GX=()=>window.__gx;
const now=()=>performance.now();
function rng(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const fmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const GEM=n=>'<i class="gem"></i>'+n;
const XU=n=>'<i class="xu"></i>'+fmt(n)+' xu';

/* ===================== DỮ LIỆU ANH HÙNG (cây theo PvZ gốc, số liệu ở hvdata.js) ===================== */
const {RB,HPM,SPM,DMM,WATERR,MR,EAT,RCNT,RLIST,HX,ROLEN,ROLES,MODS,ZD,PL}=window.HVDATA;
const KN={archer:'Bắn đạn',gold:'Sản xuất',bomb:'Nổ',wall:'Chặn đường',mine:'Mai phục',ice:'Làm chậm',chomp:'Nuốt quái',multi:'Bắn nhiều',fume:'Phun khói',freeze:'Đóng băng',pad:'Nền nước',squash:'Đè bẹp',kelp:'Quấn nước',jala:'Thiêu hàng',hypno:'Thôi miên',star:'Bắn 4 hướng',cat:'Bắn tự dẫn',gmag:'Hút xu',cob:'Pháo',spike:'Gai đất',torch:'Đuốc lửa',blover:'Thổi bay',pumpkin:'Giáp bí',magnet:'Nam châm',lob:'Ném cầu',coffee:'Đánh thức',garlic:'Đổi hàng',umbrella:'Che chắn'};
const COLK={archer:'#ffe08a',gold:'#ffd54a',bomb:'#ff5a4a',wall:'#b8c4d8',mine:'#9a7aff',ice:'#7fd3ff',multi:'#c8ff7a',lob:'#9ae07a'};
const TIERN=['Ngày','Đêm','Hồ bơi','Sương mù','Mái nhà'];
const HEROES=[];
PL.forEach((p,i)=>{const area=p.ex?4:Math.min(4,Math.floor((p.av-1)/10));
 HEROES.push(Object.assign({},p,{a:i,t:area,i,arch:{k:p.k,ic:p.ic,role:KN[p.k]||p.k,desc:p.d,col:COLK[p.k]||'#fff'},name:p.n,req:p.ex?0:Math.max(0,p.av-1),price:p.ex?p.price:Math.max(50,Math.round((50+p.cost*4)/10)*10),start:p.id==='peashooter'}))});
const HERO={};HEROES.forEach(h=>HERO[h.id]=h);
const HSORT=HEROES.slice(),hno=h=>String(h.i+1).padStart(2,'0');
HEROES.forEach(h=>h.orig=h.name);
const OLDID={archer0:'peashooter',gold0:'sunflower',bomb0:'cherrybomb',wall0:'wallnut',mine0:'potatomine',ice0:'snowpea',multi0:'repeater',fire0:'torchwood',healer0:'marigold',bolt0:'cabbagepult'};

/* ===================== CỐT TRUYỆN & MÀN CHƠI ===================== */
const CHAP=[
 {n:'Đồng Cỏ Hoa Lư',sky:['#7cc8f0','#e8f6d8'],ln:['#6fb04a','#7cc058'],bg:1,
  intro:[['Thầy Đồ','{n}, quái vật đang tràn về kinh thành Hoa Lư. Một mình con không cản nổi.'],['Thầy Đồ','Hãy dùng lệnh bài này triệu tập các anh hùng. Họ sẽ đứng thành hàng giữ đồng cỏ.'],['{n}','Con sẽ bảo vệ nơi này đến cùng!'],['Thầy Đồ','Nhớ nhặt ngọc vàng rơi từ trời để triệu tập thêm anh hùng. Chạm vào thẻ rồi chạm ô đất để đặt.']],
  outro:[['Thầy Đồ','Đồng cỏ đã yên, con làm tốt lắm.'],['Thầy Đồ','Nhưng tiếng gầm vẫn vọng ra từ khu rừng sâu phía Đông. Quái vật còn nhiều lắm.']]},
 {n:'Rừng Sâu',sky:['#4a7a5a','#b8d8a0'],ln:['#3f7a3a','#4a8a44'],bg:2,
  intro:[['{n}','Rừng này tối quá, cây cối cũng biết đi sao?'],['Thầy Đồ','Quái vật rừng sâu mạnh hơn, lại đông hơn. Hãy mời thêm pháp sư băng và lửa.'],['Thầy Đồ','Dùng nhiều loại anh hùng phối hợp, đừng chỉ dựa vào một kiểu.']],
  outro:[['{n}','Rừng đã sáng lại rồi.'],['Thầy Đồ','Phía trước là sông Hồng, nơi bọn thủy quái đang đục thuyền dân làng.']]},
 {n:'Sông Hồng',sky:['#e8c890','#fff0c8'],ln:['#d8b878','#e4c78a'],bg:3,
  intro:[['Dân làng','Anh hùng ơi, quái vật từ dưới sông kéo lên từng đợt không dứt!'],['{n}','Mọi người cứ yên tâm, đã có chúng tôi.'],['Thầy Đồ','Đợt cuối bao giờ cũng đông nhất. Hãy giữ sẵn bom và thuốc hồi.']],
  outro:[['Dân làng','Cảm ơn anh hùng đã cứu làng!'],['Thầy Đồ','Hắn đã bị đẩy lùi nhưng kẻ cầm đầu đang ẩn trên đỉnh núi tuyết phía Bắc.']]},
 {n:'Núi Tuyết',sky:['#9ab8e0','#f0f8ff'],ln:['#dcecf8','#c8dcf0'],bg:4,
  intro:[['{n}','Lạnh quá, mà quái vật ở đây còn dày đặc hơn.'],['Thầy Đồ','Chúng đang tiến thẳng về kinh thành. Còn hai chặng nữa là tới hang ổ của Quỷ Vương.'],['Thầy Đồ','Nâng cấp anh hùng ở cửa hàng, bậc huyền thoại sẽ làm nên chuyện.']],
  outro:[['Thầy Đồ','Con đã vượt núi tuyết. Đền Quỷ Vương ở ngay phía trước.'],['{n}','Con sẵn sàng rồi.']]},
 {n:'Đền Quỷ Vương',sky:['#4a2050','#c05068'],ln:['#5a3a5a','#6a4668'],bg:4,
  intro:[['Quỷ Vương','Lũ người phàm kia, dám bước vào đền của ta ư?'],['{n}','Quái vật của ngươi sẽ không qua nổi hàng ngũ anh hùng của chúng ta!'],['Thầy Đồ','Đây là trận cuối cùng. Chúc con thắng lợi.']],
  outro:[['Quỷ Vương','Không thể... ta lại bại dưới tay lũ phàm nhân...'],['Thầy Đồ','Hoa Lư bình yên rồi, {n}. Con đã làm nên một huyền thoại.'],['{n}','Cảm ơn các anh hùng. Chúng ta cùng giữ gìn bình yên này.']]}];
const BOSSIMG=[2,4,6,8,11],BOSSN=['Chúa Đồng Cỏ','Chúa Rừng Sâu','Thủy Yêu Vương','Chúa Núi Tuyết','Quỷ Vương'];

/* ===================== LƯU DỮ LIỆU ===================== */
function S(){const d=window.G.data;let s=d.hv;if(!s)s=d.hv={};
 const def={v:1,name:'',coins:0,best:0,owned:{},lv:{},deck:[],slots:5,items:{bomb:0,freeze:0,potion:0,rake:0},up:{gold:0},stars:{},test:false,seen:{},story:{},star:{},souls:{},names:{},skin:{},mskin:{},hskin:{}};
 for(const k in def)if(s[k]==null)s[k]=def[k];
 if(s.items.rake==null)s.items.rake=0;
 if(!s.mig2){for(const o in OLDID){const n=OLDID[o];for(const k of ['owned','lv','star','souls','skin','names','hskin']){if(s[k]&&s[k][o]!=null){if(s[k][n]==null)s[k][n]=s[k][o];delete s[k][o]}}if(s.names&&s.names['h:'+o]!=null){if(s.names['h:'+n]==null)s.names['h:'+n]=s.names['h:'+o];delete s.names['h:'+o]}}s.deck=(s.deck||[]).map(x=>OLDID[x]||x);for(const k of ['owned','lv','star','souls','skin','names','hskin'])if(s[k])for(const id in s[k])if(!HERO[id])delete s[k][id];s.deck=s.deck.filter((x,i,a)=>HERO[x]&&a.indexOf(x)===i);s.mig2=1}
 for(const h of HEROES)if(h.start&&!s.owned[h.id])s.owned[h.id]=1;
 if(!s.deck.length)s.deck=HEROES.filter(h=>h.start).map(h=>h.id);
 if(!s.name){try{const x=GX().sd();s.name=String(x&&(x.name||x.nick)||'').slice(0,16)}catch(e){}if(!s.name)s.name='Anh Hùng'}
 return s}
function save(){try{window.G.api.changed&&window.G.api.changed()}catch(e){}try{window.__authSave&&window.__authSave()}catch(e){}}
const can=k=>window.__isAdmin===true||!!(window.__hvPerm&&window.__hvPerm[k]===true);
const test=()=>S().test===true&&can('unlock');
const owned=id=>{const h=HERO[id];return test()||!!S().owned[id]||!!(h&&!h.ex&&h.av<=S().best+1)};
const tierN=h=>h.ex?'Đặc biệt':TIERN[h.t];
const hlv=id=>S().lv[id]||1;
const slots=()=>test()?10:S().slots;
const lvOpen=n=>test()||n<=S().best+1;
const pname=()=>S().name;
const star=id=>clamp(S().star[id]||1,1,5),souls=id=>S().souls[id]||0,starMul=id=>1+.3*(star(id)-1);
const STARUP=[10,20,50,100,150],SOULBUY=5;
const stars=n=>'★'.repeat(n);
const mstar=(n,boss)=>boss?5:clamp(Math.ceil(n/10),1,5);

/* ===================== TÊN TUỲ CHỈNH (lưu máy + server) ===================== */
const SRV={},BOSSO=BOSSN.slice();
function applyNames(){let nm={};try{nm=S().names||{}}catch(e){}
 HEROES.forEach(h=>h.name=nm['h:'+h.id]||SRV['h:'+h.id]||h.orig);
 MON.forEach(m=>m.name=nm['m:'+m.id]||SRV['m:'+m.id]||m.orig);
 BOSSN.forEach((_,i)=>BOSSN[i]=nm['b:'+i]||SRV['b:'+i]||BOSSO[i])}
async function loadNames(){try{const c=window.__authCfg(),k=await window.__authFresh();const r=await fetch(c.url+'/rest/v1/hv_names?select=key,name',{headers:{apikey:c.key,Authorization:'Bearer '+k}});if(!r.ok)return;
 for(const x of await r.json())SRV[x.key]=x.name;applyNames()}catch(e){}}
async function saveNameSrv(key,name){try{const c=window.__authCfg(),k=await window.__authFresh();const r=await fetch(c.url+'/rest/v1/hv_names?on_conflict=key',{method:'POST',headers:{apikey:c.key,Authorization:'Bearer '+k,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({key,name})});return r.ok}catch(e){return false}}
function setName(key,name){S().names[key]=name;applyNames();save();return saveNameSrv(key,name)}

/* ===================== QUÁI ===================== */
let MON=[];
function monList(){if(MON.length)return MON;const gx=GX(),M=gx.MAN().mons,db=gx.DB();
 MON=(db.monsters||[]).filter(m=>M[m[0]]).map((m,i)=>({id:m[0],name:m[1],el:m[2],tier:m[3],role:['normal','fast','tank','normal','jumper','normal','tank','fast'][i%8]}));
 MON.sort((a,b)=>a.tier-b.tier||(a.id<b.id?-1:1));
 const N=MON.length;MON.forEach((m,i)=>{m.sprite=m.name;m.no=i+1;m.role=RLIST[Math.min(RLIST.length-1,Math.floor(i*RLIST.length/N))];m.orig=RB[m.role]+' – '+m.sprite;m.name=m.orig});applyNames();return MON}
const zd=m=>ZD[m.role]||ZD.normal;
const monHp=(m,n)=>zd(m).hp;
const monArm=(m,n)=>zd(m).arm||0;
const monSpd=(m,n)=>zd(m).spd;
const monDmg=(m,n)=>zd(m).dmg;

function poolK(n,N){return Math.min(N-1,1+Math.floor((n-1)*(N-2)/46))}
function levelPlan(n){
 const r=rng(n*7919+13),list=monList();
 const avail=list.filter(m=>MR[m.role].u<=n&&!['imp','backup'].includes(m.role)&&!(n>40&&WATERR.includes(m.role))),newMon=n===1?list[0]:(list.find(m=>MR[m.role].u===n)||null);
 const byRole=k=>list.filter(m=>m.role===k);
 const rows=n===1?[2]:n<=3?[1,2,3]:[0,1,2,3,4];
 const mod=n>=8&&n%5===3?MODS[Math.floor(n/5)%4]:null;
 const waves=Math.min(10,4+Math.floor(n/7)),budget=(12+n*2.6+n*n*.035)*(mod&&mod.id==='swarm'?1.5:1);
 const wv=[];let sw=0;for(let i=0;i<waves;i++){const v=(1+.3*i)*(i===waves-1?1.5:1);wv.push(v);sw+=v}
 let rs=[],ri=0;const nextRow=()=>{if(ri>=rs.length){rs=rows.slice().sort(()=>r()-.5);ri=0}return rs[ri++]};
 const rowOf=m=>WATERR.includes(m.role)?[1,3][Math.floor(r()*2)]:nextRow();
 const recent=n-4,ev=[];let t=n<4?30:24,lastT=0;const L=Math.max(28,40-Math.floor(n/5));
 const common=avail.filter(m=>m.role!=='yeti'&&m.role!=='giant'&&m.role!=='bungee'&&m.role!=='flag');
 for(let w=0;w<waves;w++){
  let rem=budget*wv[w]/sw;const picks=[];
  if(w===waves-1&&n>=3&&byRole('flag').length)picks.push(byRole('flag')[0]);
  if(w===waves-1&&n%10===5&&n>=15)picks.push(byRole('giant')[0]);
  if(w===Math.floor(waves/2)&&n>=36&&n%3===0)picks.push(byRole('yeti')[0]);
  if(w===1&&newMon&&n>1)picks.push(newMon);
  if(n>=32&&byRole('bungee').length&&(w===1||(n>=45&&w===3)))picks.push(byRole('bungee')[0]);
  if(n>=20&&w>=1&&w<waves-1&&w%2===1&&byRole('flag').length)picks.push(byRole('flag')[0]);
  for(const m of picks)rem-=MR[m.role].th;
  let guard=0;while(rem>.4&&guard++<80){const c=common.filter(m=>MR[m.role].th<=rem+1.2);const src=c.length?c:[common[0]];
   const wt=src.map(m=>MR[m.role].u>=recent?2:1),tot=wt.reduce((a,b)=>a+b,0);let x=r()*tot,k=0;while(k<src.length-1&&(x-=wt[k])>0)k++;
   picks.push(src[k]);rem-=MR[src[k].role].th}
  for(let i=picks.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[picks[i],picks[j]]=[picks[j],picks[i]]}
  if(w===waves-1&&picks.length>1){const fi=picks.findIndex(m=>m.role==='flag');if(fi>0){const f=picks.splice(fi,1)[0];picks.unshift(f)}}
  const k=picks.length,sp=w===waves-1?Math.max(1.25,L*.55/k):Math.max(1.5,L*.75/k);
  picks.forEach((m,j)=>{const tt=t+j*sp+(r()-.5)*.5;ev.push({t:tt,m,row:rowOf(m),wave:w});lastT=Math.max(lastT,tt)});
  t=Math.max(t+L,lastT+5)}
 ev.sort((a,b)=>a.t-b.t);
 let boss=null;if(n%10===0){const bi=n/10-1;boss={t:lastT+7,img:BOSSIMG[bi],name:BOSSN[bi],row:2}}
 return{n,mod,rows,water:n>=21&&n<=40?[1,3]:[],waves,ev,boss,ch:Math.floor((n-1)/10),pool:avail,newMon,end:lastT+9,
  gold0:50+25*(S().up.gold||0),name:CHAP[Math.floor((n-1)/10)].n+' '+((n-1)%10+1)+(mod?' · '+mod.n:'')}}

/* ===================== TẢI ẢNH & VẼ ===================== */
let looks=null;
function buildLooks(){if(looks)return;const it=GX().items(),by=s=>it.filter(i=>i.slot===s&&i.ic).sort((a,b)=>a.lv-b.lv||a.g-b.g);
 looks={cloth:by('cloth'),hat:by('hat'),weapon:by('weapon'),wing:by('wing')}}
function pick(l,p){if(!l.length)return null;return l[clamp(Math.round(p*(l.length-1)),0,l.length-1)].id}
function look(def){if(def.look)return def.look;const sk=window.G&&G.data&&G.data.hv&&G.data.hv.skin&&G.data.hv.skin[def.id];if(sk&&sk.eq)return def.look={gender:sk.gender||'m',eq:Object.assign({},sk.eq)};buildLooks();const t=def.t/4,a=def.a;
 const eq={cloth:pick(looks.cloth,t*.82+(a/9)*.18),weapon:pick(looks.weapon,t*.82+(((a*3)%10)/9)*.18),hat:pick(looks.hat,t*.82+(((a*7)%10)/9)*.18),wing:def.t>=3?pick(looks.wing,(def.t-3)*.5+(a/9)*.5):null};
 if(def.t===0&&a===0)eq.hat=null;
 return def.look={gender:a%2?'f':'m',eq}}
function layerKeys(lk){const k=['body_'+lk.gender,lk.eq.cloth,'h'+(lk.gender==='m'?501:503),lk.eq.hat,lk.eq.weapon].filter(Boolean).map(x=>'hoalu/l_'+x);const w=lk.eq.wing&&GX().ITEM()[lk.eq.wing];if(w)k.push('offline/'+w.g+'00');return k}
/* ảnh tuỳ chỉnh (đặt từ thư viện 👾): dải 2 hàng × 4 khung, hàng 0 đứng, hàng 1 đánh */
const CUS={};
function cus(kind,id){const s=(S()[kind==='m'?'mskin':'hskin']||{})[id];if(!s)return null;const k=kind+id;let c=CUS[k];
 if(!c||c.u!==s.u){c=CUS[k]={u:s.u,im:new Image(),ok:false};c.im.onload=()=>{c.ok=true};c.im.src=s.u}return c.ok?{im:c.im,s}:null}
function cusLoad(){const all=[];for(const [kk,m] of [['m',S().mskin],['h',S().hskin]])for(const id in (m||{})){cus(kk,id);const c=CUS[kk+id];if(c&&!c.ok)all.push(new Promise(r=>{c.im.onload=()=>{c.ok=true;r()};c.im.onerror=r}))}return Promise.race([Promise.all(all),new Promise(r=>setTimeout(r,6000))])}
const SH={},FW=320,FH=250,AY=190,DS=1.2;
/* Ghép các lớp (thân, áo, tóc, mũ, vũ khí, cánh) thành 1 ảnh duy nhất cho mỗi anh hùng */
function sheet(def){const gx=GX();let s=SH[def.id];if(s&&s.done)return s.c;
 if(!s)s=SH[def.id]={c:document.createElement('canvas'),n:0,done:false};
 const lk=look(def),keys=layerKeys(lk),ready=keys.every(k=>gx.img(k));
 if(!ready&&++s.n<2400)return null;
 const c=s.c;c.width=FW*4;c.height=FH*2;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 for(let r=0;r<2;r++)for(let f=0;f<(r?4:2);f++){gx.dollL(g,{gender:lk.gender},lk.eq,r?2:0,f,f*FW+FW/2,r*FH+AY,1,f*.4,false,DS)}
 s.done=ready||s.n>=2400;return c}
function heroFrames(def,x,y,sc,atk,t,g){if(window.ST&&ST.ok()&&ST.ALLY[def.id]){if(ST.drawAlly(g,def.id,x,y,ST.ALLY[def.id].h*sc/1.3,atk,t))return true}const cu=cus('h',def.id);
 if(cu){const q=cu.s,k=sc*101/q.fh,f=atk?Math.min(q.n-1,Math.floor(atk*14)%q.n):Math.floor(t*5)%q.n;g.save();g.translate(Math.round(x),Math.round(y));g.scale(q.flip?-k:k,k);g.drawImage(cu.im,f*q.fw,(atk?1:0)*q.fh,q.fw,q.fh,-q.fw/2,-q.fh,q.fw,q.fh);g.restore();return true}
 const c=sheet(def);if(!c)return false;
 const r=atk?1:0,f=atk?Math.min(3,Math.floor(atk*14)%4):Math.floor(t*2.5)%2;
 g.drawImage(c,f*FW,r*FH,FW,FH,Math.round(x-FW*sc/2),Math.round(y-AY*sc),FW*sc,FH*sc);return true}
let TMPC=null;
function drawMon(g,id,x,y,sc,t,atk,tint){if(!tint)return drawMon0(g,id,x,y,sc,t,atk,null);
 if(!TMPC){TMPC=document.createElement('canvas');TMPC.width=640;TMPC.height=560}const tg=TMPC.getContext('2d');tg.setTransform(1,0,0,1,0,0);tg.globalCompositeOperation='source-over';tg.globalAlpha=1;tg.clearRect(0,0,640,560);tg.imageSmoothingEnabled=false;
 if(!drawMon0(tg,id,320,550,sc,t,atk,null))return false;
 tg.globalCompositeOperation='source-atop';tg.globalAlpha=tint.a;tg.fillStyle=tint.c;tg.fillRect(0,0,640,560);tg.globalAlpha=1;tg.globalCompositeOperation='source-over';
 g.drawImage(TMPC,Math.round(x)-320,Math.round(y)-550);return true}
function roleOf(id){monList();const m=MON.find(x=>x.id===id);return m?m:{role:'normal',no:0}}
function drawMon0(g,id,x,y,sc,t,atk,tint){if(window.ST&&ST.ok()){const q=roleOf(id),r=ST.drawMon(g,q.role,q.no,x,y,sc,t,atk);if(r)return true}const gx=GX(),m=gx.MAN().mons[id],cu=cus('m',id);
 if(cu&&m){const q=cu.s,k=m.ch*sc/q.fh,f=Math.floor(t*(atk?9:6))%q.n;g.save();g.translate(Math.round(x),Math.round(y));g.scale(q.flip?-k:k,k);g.drawImage(cu.im,f*q.fw,(atk?1:0)*q.fh,q.fw,q.fh,-q.fw/2,-q.fh,q.fw,q.fh);
  if(tint){g.globalCompositeOperation='source-atop';g.globalAlpha=tint.a;g.fillStyle=tint.c;g.fillRect(-q.fw/2,-q.fh,q.fw,q.fh)}g.restore();return true}
 const im=gx.img('hoalu/m_'+id);if(!m||!im)return false;
 const row=atk&&m.n[1]?1:0,n=m.n[row]||1,f=Math.floor(t*(atk?9:6))%n;
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(sc,sc);g.drawImage(im,f*m.cw,row*m.ch,m.cw,m.ch,-m.cw/2,-m.ch,m.cw,m.ch);
 if(tint){g.globalCompositeOperation='source-atop';g.globalAlpha=tint.a;g.fillStyle=tint.c;g.fillRect(-m.cw/2,-m.ch,m.cw,m.ch)}g.restore();return true}
function drawBoss(g,i,x,y,sc,t,atk){if(window.ST&&ST.ok()){const r=ST.drawBoss(g,BOSSIMG.indexOf(i)<0?0:BOSSIMG.indexOf(i),x,y,sc,t,atk);if(r)return true}const gx=GX(),im=gx.img('hoalu/c_b'+i),M=gx.MAN();if(!im)return false;
 const row=atk?2:0,f=atk?Math.floor(t*8)%4:Math.floor(t*2.5)%2;
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(sc,sc);g.drawImage(im,f*M.cw,row*M.ch,M.cw,M.ch,-M.ax,-M.ay,M.cw,M.ch);g.restore();return true}
const monSc=(id)=>{const m=GX().MAN().mons[id];return m?clamp(100/Math.max(m.ch,m.cw*.75),1,3.2):1};
function live(w,h,draw,anim){const c=el('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;let n=0;
 const go=()=>{if(!c.isConnected&&n>5)return;n++;g.clearRect(0,0,w,h);let ok=false;try{ok=draw(g,now()/1000)}catch(e){}if(anim||!ok)setTimeout(go,anim?110:220)};go();return c}
const heroCv=(def,w,h,anim,sc)=>live(w,h,(g,t)=>heroFrames(def,w/2,h-6,sc||h*.97/100,0,t,g),anim);
const monCv=(id,w,h,anim)=>live(w,h,(g,t)=>{if(window.ST&&ST.ok()){const q=roleOf(id),f=ST.monInfo(q.role,q.no);return drawMon(g,id,w/2,h-3,Math.min(h*.9/f.h,w*.9/Math.max(f.fw,30)),t,0)}return drawMon(g,id,w/2,h-3,Math.min(w,h)/Math.max(GX().MAN().mons[id].cw,GX().MAN().mons[id].ch)*.92,t,0)},anim);
const bossCv=(i,w,h,anim)=>live(w,h,(g,t)=>drawBoss(g,i,w/2,h-4,h/84*.95,t,0),anim);

/* ===================== GIAO DIỆN CHUNG ===================== */
const CSS=`#hv{position:fixed;inset:0;z-index:2147481000;background:#05070d;overflow:hidden;font-family:system-ui,Roboto,sans-serif;color:#fff;user-select:none;-webkit-user-select:none;touch-action:none}
#hv-st{position:absolute;left:0;top:0;width:960px;height:540px;transform-origin:0 0;overflow:hidden;background:#0d1426}
#hv canvas#hv-cv{position:absolute;left:0;top:0;width:960px;height:540px;image-rendering:pixelated}
#hv-ui{position:absolute;inset:0}
#hv .bg{position:absolute;inset:0;background:linear-gradient(160deg,#12204a,#1d2f6b 55%,#27204f)}
#hv .t{position:absolute;left:0;right:0;top:8px;text-align:center;font-size:30px;font-weight:800;text-shadow:0 2px 0 #0008}
#hv .b{border:0;border-radius:12px;padding:10px 18px;font-size:19px;font-weight:700;color:#fff;background:linear-gradient(#4f86e0,#3560b0);box-shadow:0 3px 0 #1d3a73;cursor:pointer}
#hv .b.g{background:linear-gradient(#e6a93a,#c27f16);box-shadow:0 3px 0 #7a4c08}#hv .b.r{background:linear-gradient(#e0584f,#b03028);box-shadow:0 3px 0 #6e1a14}#hv .b.k{background:linear-gradient(#5b6a8c,#3f4b69);box-shadow:0 3px 0 #252d44}#hv .b.d{opacity:.45;filter:grayscale(.6)}
#hv .b.s{padding:6px 12px;font-size:15px;border-radius:9px}
#hv .pn{position:absolute;background:rgba(10,16,40,.86);border:2px solid #4a63b0;border-radius:14px;padding:10px;box-sizing:border-box}
#hv .row{display:flex;gap:10px;align-items:center}
#hv .cd{position:relative;width:96px;height:118px;border-radius:12px;background:linear-gradient(#2c3c78,#1a2550);border:2px solid #5b78d0;text-align:center;box-sizing:border-box;overflow:hidden;cursor:pointer}
#hv .cd.on{border-color:#ffd54a;box-shadow:0 0 0 2px #ffd54a88}#hv .cd.pk{filter:brightness(.68);transition:filter .12s,transform .12s}#hv .cd.pk.on{filter:brightness(1.22) drop-shadow(0 0 8px #ffe08a);transform:translateY(-2px)}#hv .cd.lk{filter:grayscale(1) brightness(.55)}#hv .cd.o{border-color:#6aff9a}
#hv .cd .nm{position:absolute;left:0;right:0;bottom:16px;font-size:11px;line-height:12px;padding:0 3px}
#hv .cd .pr{position:absolute;left:0;right:0;bottom:0;font-size:13px;font-weight:800;color:#ffd54a;background:#0006;height:16px;line-height:16px}
#hv .cd canvas{position:absolute;left:0;top:2px;width:100%;height:80px}
#hv .lv{position:absolute;left:3px;top:3px;font-size:12px;background:#0008;border-radius:6px;padding:0 4px}
#hv .sc{overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch}
#hv .sc::-webkit-scrollbar{width:6px}#hv .sc::-webkit-scrollbar-thumb{background:#4a63b0;border-radius:3px}
#hv .hint{position:absolute;color:#cfd8ff;font-size:14px}
#hv,#hv *{-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}#hv *:focus,#hv canvas:focus{outline:none!important}#hv .tab{transition:transform .08s,filter .08s}#hv .tab:active{transform:scale(.92);filter:brightness(1.3)}#hv .chA:active>span{transform:scale(.88);filter:brightness(1.4)}#hv .chA>span{transition:transform .08s,filter .08s}#hv .ov{position:absolute;inset:0;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center}
#hv .dlg{position:relative;width:760px;background:#101a3c;border:2px solid #2a1a5a;border-radius:6px;padding:16px;box-sizing:border-box;font-size:20px;line-height:1.4}
#hv input.tx{width:100%;box-sizing:border-box;font-size:22px;padding:10px 12px;border-radius:10px;border:2px solid #5b78d0;background:#0b1230;color:#fff;outline:none;user-select:text;-webkit-user-select:text;touch-action:auto}
#hv .top{position:absolute;left:0;right:0;top:0;height:100px;background:linear-gradient(#0b1230ee,#0b123000);pointer-events:none}
#hv .gl{pointer-events:none;position:absolute;left:8px;top:6px;width:104px;height:90px;background:linear-gradient(#3a2a10,#251a08);border:2px solid #e6b43a;border-radius:12px;text-align:center;font-size:30px;font-weight:800;color:#ffd54a;box-sizing:border-box;padding-top:4px;line-height:1.15}
#hv .gl small{display:block;font-size:12px;color:#fff8;font-weight:400}
#hv .sb{position:absolute;top:10px;width:54px;height:54px;border-radius:14px;background:linear-gradient(#3f4b69,#252d44);border:2px solid #7e8fc0;font-size:24px;text-align:center;line-height:48px;cursor:pointer;box-sizing:border-box}
#hv .sb.on{border-color:#ffd54a;background:#6a5a20}#hv .sb i{position:absolute;right:2px;bottom:0;font-size:12px;font-style:normal;background:#000a;border-radius:6px;padding:0 4px;line-height:15px}
#hv .bcard{position:absolute;top:6px;width:74px;height:96px;border-radius:10px;background:linear-gradient(#2c3c78,#1a2550);border:2px solid #5b78d0;box-sizing:border-box;overflow:hidden;cursor:pointer}
#hv .bcard{transition:transform .12s,filter .12s,opacity .15s}#hv .bcard.on{border-color:#ffe27a;transform:translateY(6px);filter:brightness(1.3);box-shadow:0 0 16px 3px #ffe08acc,inset 0 0 14px #ffe08a99}#hv .bcard.cool{opacity:.55}#hv .bcard canvas{position:absolute;left:0;top:0;width:100%;height:72px}
#hv .bcard b{position:absolute;left:0;right:0;bottom:0;height:18px;line-height:18px;text-align:center;font-size:14px;color:#ffd54a;background:#0007}
#hv .bcard{z-index:1}#hv .bcard.on{z-index:6}#hv .bcard.sh{animation:hvsh .35s}#hv .gl.warn{border-color:#ff4a3a;color:#ff7a6a;animation:hvsh .35s}@keyframes hvsh{0%,100%{transform:translateX(0)}20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
#hv .bcard .stz{position:absolute;left:2px;top:1px;font-size:15px;color:#ffd54a;text-shadow:0 1px 2px #000}#hv .stz{color:#ffd54a;text-shadow:0 1px 2px #000;letter-spacing:-1px}
#hv .bcard .cdm{position:absolute;left:0;right:0;bottom:0;background:#000a;transition:none}
#hv .bcard.nm b{color:#ff8a8a}
#hv .gem{display:inline-block;width:.85em;height:1em;vertical-align:-.12em;margin-right:.18em;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 24'%3E%3Cpolygon points='10,0 20,8 16,24 4,24 0,8' fill='%23c98a00'/%3E%3Cpolygon points='10,2 18,8.5 14.8,22 5.2,22 2,8.5' fill='%23ffd54a'/%3E%3Cpolygon points='10,2 18,8.5 10,10' fill='%23fff3a8'/%3E%3Cpolygon points='2,8.5 10,10 5.2,22' fill='%23ffe27a'/%3E%3Cpolygon points='18,8.5 10,10 14.8,22' fill='%23e0a018'/%3E%3Cpolygon points='10,10 5.2,22 14.8,22' fill='%23f2bd2e'/%3E%3C/svg%3E") center/contain no-repeat}
#hv .xu{display:inline-block;width:.95em;height:.95em;vertical-align:-.12em;margin-right:.2em;border-radius:50%;box-sizing:border-box;border:2px solid #6a7396;background:radial-gradient(circle at 35% 30%,#fff,#dfe3f0 40%,#9aa3c0);box-shadow:inset 0 0 0 2px #f4f6ff,inset 0 0 0 3px #aab2cc}
#hv .ld{position:absolute;inset:0;background:#05070df0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;z-index:50;font-size:24px}#hv .ld .lb{width:420px;height:16px;border-radius:9px;border:2px solid #5b78d0;overflow:hidden;background:#0b1230}#hv .ld .lb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#4fd0ff,#8a6bff);transition:width .15s}
#hv .tab{padding:8px 16px;border-radius:10px 10px 0 0;background:#1a2550;color:#9fb0e8;font-size:17px;font-weight:700;cursor:pointer}#hv .tab.on{background:#3a5ab0;color:#fff}
#hv .tag{display:inline-block;background:#0008;border-radius:8px;padding:1px 8px;font-size:13px;margin:2px 2px 0 0}`;

let root,st,cv,ui,fld,cx,rot=false,K=1,TX=0,TY=0,onExit=null,loopOn=false,G_=null;
let lastSig=null;function sig(v,on){const k=v+'/'+!!on;if(lastSig===k)return;lastSig=k;try{window.top.postMessage({channel:'Game3DHV',rot:v,on:!!on},'*')}catch(e){}}
function layout(){if(!root)return;const vw=innerWidth,vh=innerHeight;rot=vh>vw*1.02;sig(rot,true);
 if(!rot){K=Math.min(vw/W,vh/H);TX=(vw-W*K)/2;TY=(vh-H*K)/2;st.style.transform='translate('+TX+'px,'+TY+'px) scale('+K+')'}
 else{K=Math.min(vh/W,vw/H);TX=(vw-H*K)/2;TY=(vh+W*K)/2;st.style.transform='translate('+TX+'px,'+TY+'px) rotate(-90deg) scale('+K+')'}}
function toSt(e){const px=e.clientX,py=e.clientY;return rot?{x:(TY-py)/K,y:(px-TX)/K}:{x:(px-TX)/K,y:(py-TY)/K}}
function mount(){if(root)return;
 const sty=el('style');sty.textContent=CSS;document.head.appendChild(sty);
 root=el('div');root.id='hv';st=el('div');st.id='hv-st';cv=el('canvas');cv.id='hv-cv';cv.width=W;cv.height=H;cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;
 ui=el('div');ui.id='hv-ui';ui.addEventListener('click',e=>{const o=e.target;if(o&&o.classList&&o.classList.contains('ov')&&!o._nb){e.stopPropagation();(o._close||(()=>o.remove()))()}});st.append(cv,ui);root.append(st);document.body.append(root);root.hidden=true;
 addEventListener('resize',layout);addEventListener('orientationchange',()=>setTimeout(layout,200));
 const stop=e=>{if(e.target.tagName!=='INPUT')e.preventDefault()};root.addEventListener('touchmove',stop,{passive:false});
 /* cuộn bảng bằng ngón tay (tính cả khi màn hình xoay) */
 let ds=null,dragged=false;
 root.addEventListener('pointerdown',e=>{const sc=e.target.closest&&e.target.closest('.sc');dragged=false;if(!sc)return;ds={sc,y:toSt(e).y,top:sc.scrollTop,id:e.pointerId}},true);
 root.addEventListener('pointermove',e=>{if(!ds||e.pointerId!==ds.id)return;const dy=toSt(e).y-ds.y;if(Math.abs(dy)>8)dragged=true;if(dragged)ds.sc.scrollTop=ds.top-dy},true);
 const up=()=>{ds=null};root.addEventListener('pointerup',up,true);root.addEventListener('pointercancel',up,true);
 root.addEventListener('click',e=>{if(dragged){e.stopPropagation();e.preventDefault();dragged=false}},true);
 new MutationObserver(()=>root.querySelectorAll('.dlg:not([data-fr])').forEach(fr)).observe(root,{childList:true,subtree:true})}
/* khung viền như bảng của 12 Sứ Quân: 4 góc ảnh corner/2 + viền tím/xanh */
function fr(p){p.dataset.fr=1;const e=el('i');e.style.cssText='position:absolute;left:3px;right:3px;top:3px;bottom:3px;pointer-events:none;z-index:2;border-radius:3px;box-shadow:inset 0 0 0 1px #8432ff,inset 0 0 0 2px #84d6ff';p.append(e);
 const pos=['left:-1px;top:-1px','right:-1px;top:-1px;transform:scaleX(-1)','left:-1px;bottom:-1px;transform:scaleY(-1)','right:-1px;bottom:-1px;transform:scale(-1,-1)'];
 for(let i=0;i<4;i++){const c=el('canvas');c.width=9;c.height=12;c.style.cssText='position:absolute;width:19px;height:25px;image-rendering:pixelated;pointer-events:none;z-index:3;'+pos[i];p.append(c);
  const paint=()=>{try{const im=GX().img('corner/2');if(im&&im.width){const g=c.getContext('2d');g.clearRect(0,0,9,12);g.drawImage(im,0,0);return 1}}catch(x){}};
  if(!paint()){const t=setInterval(()=>{if(paint()||!c.isConnected)clearInterval(t)},200)}}}
function clearUi(){ui.innerHTML='';cv.style.display='none'}
function bgScreen(){clearUi();ui.append(el('div','bg'))}
function msgBox(html,btns){const o=el('div','ov'),d=el('div','dlg',html);const r=el('div','row');r.style.cssText='margin-top:14px;justify-content:flex-end';
 const cb0=(btns||[])[0];if(cb0&&cb0[2]==='k')o._close=()=>{o.remove();cb0[1]&&cb0[1]()};for(const b of btns||[['Đóng',null]]){const x=el('button','b '+(b[2]||''),b[0]);x.onclick=()=>{o.remove();b[1]&&b[1]()};r.append(x)}if(!btns||btns.length)d.append(r);o.append(d);ui.append(o);return o}
function askName(cb){const o=el('div','ov'),d=el('div','dlg','<div style="margin-bottom:10px">Đặt tên anh hùng của bạn</div>');const i=el('input','tx');i.maxLength=16;i.value=pname();d.append(i);
 const r=el('div','row');r.style.cssText='margin-top:14px;justify-content:flex-end';const a=el('button','b k','Hủy'),b=el('button','b g','Lưu');
 a.onclick=()=>o.remove();b.onclick=()=>{const v=i.value.replace(/[<>]/g,'').trim().slice(0,16);if(v){S().name=v;save()}o.remove();cb&&cb()};r.append(a,b);d.append(r);o.append(d);ui.append(o);setTimeout(()=>{try{i.focus();i.select()}catch(e){}},50)}
const coinsTag=()=>'<i class="xu"></i>'+fmt(test()?999999:S().coins)+' xu';
function avatar(w,h,anim,tap){const st={d:0};
 const c=live(w,h,(g,t)=>{let eq=null,gen='m';try{const x=GX(),d=x.sd(),cc=d.chars&&d.chars[d.gender+':'+d.elem];if(cc){eq=cc.eq;gen=d.gender||'m'}}catch(e){}
  if(!eq)return false;const sc=Math.min(w/96,h/84)*.95;let rot=0,gray=false,al=1,sx=0;
  if(st.d){const a=(now()-st.d)/1000;
   if(a<.45){gray=Math.floor(a*14)%2===0;sx=Math.sin(a*60)*3}
   else if(a<1.1){gray=true;rot=-Math.min(1,(a-.45)/.5)*1.5708}
   else if(a<1.9){gray=true;rot=-1.5708;al=1-Math.max(0,(a-1.5)/.4)}
   else if(a<2.5){al=Math.floor(a*12)%2?.35:1}
   else st.d=0}
  g.save();g.globalAlpha=al;if(gray)g.filter='grayscale(1) brightness(.8)';g.translate(w/2+sx+(rot?-18:0),h-6);g.rotate(rot);
  GX().dollL(g,{gender:gen},eq,0,Math.floor(t*2.5)%2,0,0,1,t,false,sc);g.restore();return true},anim);
 if(tap){c.style.cursor='pointer';c.onclick=()=>{if(!st.d)st.d=now()}}return c}

/* ===================== MÀN HÌNH: MENU CHÍNH ===================== */
function mainMenu(){bgScreen();stopLoop();
 const t=el('div','t','⚔️ Anh Hùng Và Quái Vật');ui.append(t);
 const p=el('div','pn');p.style.cssText='left:30px;top:70px;width:340px;height:128px';
 const av=avatar(124,112,true,true);av.style.cssText='position:absolute;left:8px;top:8px;width:124px;height:112px';p.append(av);
 const nm=el('div',null,'<div style="font-size:24px;font-weight:800;word-break:break-all">'+esc(pname())+'</div><div style="color:#ffd54a;font-size:20px;margin-top:4px">'+coinsTag()+'</div>');nm.style.cssText='position:absolute;left:142px;top:12px;right:10px';p.append(nm);
 const rn=el('button','b s k','✏️ Đổi tên');rn.style.cssText='position:absolute;left:142px;bottom:10px';rn.onclick=()=>askName(mainMenu);p.append(rn);const vr=el('div',null,'v'+VER);vr.style.cssText='position:absolute;right:10px;bottom:6px;font-size:14px;color:#8fa0d8;font-weight:700;pointer-events:none';p.append(vr);ui.append(p);
 const tg=!can('unlock')?el('div'):el('button','b '+(test()?'r':'g'),test()?'🔒 Tắt mở khoá (về như cũ)':'🔓 Mở khoá tất cả');tg.style.cssText='position:absolute;left:30px;top:212px;width:340px;font-size:21px;padding:10px';tg.onclick=()=>{S().test=!S().test;save();mainMenu()};ui.append(tg);

 const mk=(txt,y,cls,fn)=>{const b=el('button','b '+cls,txt);b.style.cssText='position:absolute;left:430px;top:'+y+'px;width:480px;font-size:26px;padding:14px';b.onclick=fn;ui.append(b)};
 mk('▶  Chơi (bản đồ màn)',70,'g',levelMap);mk('🛒  Cửa hàng',152,'',shop);if(can('lib')){mk('📖  Thư viện anh hùng & quái',234,'',library);mk('⚙️  Cài đặt',316,'k',settings)}else mk('⚙️  Cài đặt',234,'k',settings);
 const bk=el('button','b k','⬅ Về chọn game');bk.style.cssText='position:absolute;left:30px;bottom:24px';bk.onclick=exitHv;ui.append(bk);
 const hint=el('div','hint','Tiến trình tự lưu riêng trên thiết bị.');hint.style.cssText+=';left:30px;bottom:80px;width:330px;'+(test()?'display:none':'');ui.append(hint)}
const VER='1.10';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ===================== CÀI ĐẶT / TEST ===================== */
function settings(){bgScreen();ui.append(el('div','t','⚙️ Cài đặt'));
 const p=el('div','pn');p.style.cssText='left:80px;top:80px;width:800px;height:330px;font-size:20px;line-height:1.5';
 p.innerHTML='<div><b>Tên anh hùng:</b> '+esc(pname())+'</div>';
 const rn=el('button','b s','✏️ Đổi tên');rn.style.margin='6px 0 16px';rn.onclick=()=>askName(settings);p.append(rn);
 const ab=el('button','b s k','🖼 Bộ ảnh: '+(window.__art2on&&window.__art2on()?'2 (mới)':'1 (cũ)')+' — chạm để đổi');ab.style.cssText='position:absolute;right:20px;bottom:16px';ab.onclick=()=>window.__art2toggle&&window.__art2toggle();p.append(ab);ui.append(p);
 const bk=el('button','b k','⬅ Quay lại');bk.style.cssText='position:absolute;left:30px;bottom:24px';bk.onclick=mainMenu;ui.append(bk)}

/* ===================== BẢN ĐỒ MÀN ===================== */
let curChap=0;
function levelMap(){bgScreen();stopLoop();ui.append(el('div','t','Chọn màn chơi'));
 const s=S();if(!curChap&&!test())curChap=Math.min(4,Math.floor(s.best/10));
 const tabs=el('div','row');tabs.style.cssText='position:absolute;left:30px;top:56px';
 CHAP.forEach((c,i)=>{const open=test()||i*10<=s.best;const x=el('div','tab'+(i===curChap?' on':''),(open?'':'🔒 ')+'Chương '+(i+1));x.onclick=()=>{x.style.transform='scale(.9)';x.style.filter='brightness(1.4)';setTimeout(()=>{curChap=i;levelMap()},120)};tabs.append(x)});ui.append(tabs);
 const C=CHAP[curChap];const p=el('div','pn');p.style.cssText='left:30px;top:96px;width:900px;height:340px';
 p.append(el('div',null,'<div style="font-size:24px;font-weight:800">'+C.n+'</div>'));
 for(const d of [-1,1]){const dis=d<0?curChap<=0:curChap>=CHAP.length-1;const ar=el('div',null,'<span style="display:block;width:72px;height:50px;line-height:50px;border-radius:12px;background:#3a5ab0;text-align:center;font-size:30px;font-weight:800">'+(d<0?'◀':'▶')+'</span>');
  ar.className='chA';ar.style.cssText='position:absolute;top:-6px;right:'+(d<0?'90px':'6px')+';padding:6px 8px 12px;cursor:pointer;'+(dis?'opacity:.3':'');
  ar.onclick=()=>{if(dis)return;const sp=ar.firstChild;sp.style.transform='scale(.85)';sp.style.filter='brightness(1.5)';setTimeout(()=>{curChap+=d;levelMap()},130)};p.append(ar)}
 const gr=el('div');gr.style.cssText='display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-top:12px';
 for(let k=1;k<=10;k++){const n=curChap*10+k,ok=lvOpen(n),stars=s.stars[n]||0;
  const b=el('button','b '+(n%10===0?'r':ok?'':'k d'),(n%10===0?'👹 ':'')+'Màn '+n+'<div style="font-size:15px;margin-top:2px">'+(ok?'★'.repeat(stars)+'☆'.repeat(3-stars):'🔒')+'</div>');
  b.style.cssText+=';height:74px;font-size:22px';b.onclick=()=>{if(ok)pre(n);else toast('Cần qua màn '+(n-1)+' trước')};gr.append(b)}
 p.append(gr);ui.append(p);
 const sb=el('button','b','📜 Xem cốt truyện chương này');sb.style.cssText='position:absolute;right:30px;bottom:24px';sb.onclick=()=>story(curChap,'intro',levelMap);ui.append(sb);
 const bk=el('button','b k','⬅ Menu');bk.style.cssText='position:absolute;left:30px;bottom:24px';bk.onclick=mainMenu;ui.append(bk)}
function toast(t){const d=el('div','pn',t);d.style.cssText='left:50%;top:450px;transform:translateX(-50%);font-size:18px;white-space:nowrap;z-index:9';ui.append(d);setTimeout(()=>d.remove(),1800)}

/* ===================== CỐT TRUYỆN ===================== */
function story(ci,which,done){const lines=CHAP[ci][which];let i=0;const o=el('div','ov');o._nb=1;o.style.background='rgba(0,0,0,.78)';ui.append(o);
 const show=()=>{o.innerHTML='';if(i>=lines.length){o.remove();done&&done();return}
  const [who,tx]=lines[i],d=el('div','dlg');d.style.cssText+=';position:absolute;left:100px;bottom:50px;width:760px;min-height:150px';
  const me=who==='{n}';const nm=me?pname():who;d.innerHTML='<div style="color:#ffd54a;font-weight:800;margin-bottom:6px">'+esc(nm)+'</div>'+esc(tx.split('{n}').join(pname()))+'<div style="text-align:right;color:#9fb0e8;font-size:14px;margin-top:8px">Chạm để tiếp tục ▶</div>';
  const pic=el('div');pic.style.cssText='position:absolute;left:120px;top:60px;width:200px;height:230px';
  if(me)pic.append(avatar(200,230,true));else if(who==='Quỷ Vương')pic.append(bossCv(11,200,230,true));else{const h=HERO.sunflower;pic.append(heroCv(HERO[who==='Dân làng'?'sunflower':'marigold'],200,230,true,1.9))}
  o.append(pic,d);o.onclick=()=>{i++;show()}};show()}

/* ===================== CHUẨN BỊ TRẬN ===================== */
let curLv=1,deckSel=[];
function pre(n){curLv=n;bgScreen();const P=levelPlan(n),C=CHAP[P.ch];
 const first=!S().story['i'+P.ch]&&n%10===1;
 if(first&&!test()){S().story['i'+P.ch]=1;save();story(P.ch,'intro',()=>pre(n));return}
 ui.append(el('div','t','Màn '+n+' — '+P.name));
 const pn=el('div','pn');pn.style.cssText='left:20px;top:56px;width:920px;height:112px';
 pn.innerHTML='<div style="font-size:17px;font-weight:700;color:#cfd8ff">Quái sẽ gặp (sao của địch hiện dưới từng con):</div>';
 const mr=el('div','row');mr.style.cssText='margin-top:4px;gap:10px;align-items:flex-end';const seen={};P.ev.forEach(e=>seen[e.m.id]=e.m);
 const wrap=(c,lab,col)=>{const w=el('div');w.style.cssText='position:relative;width:'+c.width+'px;height:'+c.height+'px';c.style.display='block';w.append(c);const t=el('div','stz',lab);t.style.cssText='position:absolute;left:0;right:0;bottom:-2px;text-align:center;font-size:14px;'+(col?'color:'+col:'');w.append(t);return w};
 Object.values(seen).sort((a,b)=>a.no-b.no).slice(0,9).forEach(m=>{const c=monCv(m.id,86,80,false);S().seen[m.id]=1;mr.append(wrap(c,P.newMon&&P.newMon.id===m.id?'MỚI! '+stars(mstar(n)):stars(mstar(n)),P.newMon&&P.newMon.id===m.id?'#ff8a6a':''))});if(P.boss){const c=bossCv(P.boss.img,86,72,false);mr.append(wrap(c,'TRÙM '+stars(5),'#ff6a5a'))}pn.append(mr);ui.append(pn);
 const s=S();deckSel=s.deck.filter(id=>owned(id)).slice(0,slots());
 const lbl=el('div','hint');lbl.style.cssText+=';left:24px;top:176px;font-size:20px;color:#fff';ui.append(lbl);
 const box=el('div','sc');box.style.cssText='position:absolute;left:20px;top:208px;width:920px;height:250px;display:grid;grid-template-columns:repeat(6,1fr);gap:10px;align-content:start';ui.append(box);
 const upd=()=>{lbl.innerHTML='Chọn anh hùng ra trận: <b style="color:#ffd54a">'+deckSel.length+'/'+slots()+'</b>';box.querySelectorAll('.cd').forEach(c=>c.classList.toggle('on',deckSel.includes(c.dataset.id)))};
 HSORT.filter(h=>owned(h.id)).forEach(h=>{const c=el('div','cd pk');c.dataset.id=h.id;c.style.cssText+=';width:100%;height:158px';const cvv=heroCv(h,150,116,false);cvv.style.cssText='position:absolute;left:0;top:2px;width:100%;height:116px';c.append(cvv,el('div','lv','<span class="stz">'+stars(star(h.id))+'</span>'),el('div','nm',h.name),el('div','pr',GEM(h.cost)));c.querySelector('.nm').style.cssText+=';bottom:22px;font-size:13px;line-height:14px';c.querySelector('.pr').style.cssText+=';height:22px;line-height:22px;font-size:16px';
  let lpT=0,lpX=0,lpY=0;c.addEventListener('pointerdown',e=>{c._lp=0;lpX=e.clientX;lpY=e.clientY;clearTimeout(lpT);lpT=setTimeout(()=>{c._lp=1;libDetail(0,h)},450)});
  c.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-lpX,e.clientY-lpY)>10)clearTimeout(lpT)});for(const ev of ['pointerup','pointercancel','pointerleave'])c.addEventListener(ev,()=>clearTimeout(lpT));
  c.onclick=()=>{if(c._lp){c._lp=0;return}const i=deckSel.indexOf(h.id);if(i>=0)deckSel.splice(i,1);else if(deckSel.length<slots())deckSel.push(h.id);else toast('Hết ô. Mua thêm ô ở Cửa hàng');upd()};box.append(c)});upd();
 const go=el('button','b g','⚔ Bắt đầu');go.style.cssText='position:absolute;right:30px;bottom:14px;font-size:26px;padding:12px 30px';
 go.onclick=()=>{if(!deckSel.length)return toast('Chọn ít nhất 1 anh hùng');S().deck=deckSel.slice();save();startBattle(n,deckSel.slice())};ui.append(go);
 const bk=el('button','b k','⬅ Chọn màn');bk.style.cssText='position:absolute;left:30px;bottom:14px';bk.onclick=levelMap;ui.append(bk)}

/* ===================== CỬA HÀNG ===================== */
let shopTab=0;
function shop(){bgScreen();stopLoop();ui.append(el('div','t','🛒 Cửa hàng'));
 const co=el('div','pn',coinsTag());co.style.cssText='right:20px;top:10px;font-size:22px;color:#ffd54a;padding:6px 14px';ui.append(co);
 const tabs=el('div','row');tabs.style.cssText='position:absolute;left:30px;top:56px';
 ['Anh hùng','Nâng cấp','Vật phẩm'].forEach((n,i)=>{const x=el('div','tab'+(i===shopTab?' on':''),n);x.onclick=()=>{shopTab=i;shop()};tabs.append(x)});ui.append(tabs);
 const box=el('div','pn sc');box.style.cssText='left:30px;top:96px;width:900px;height:360px;display:grid;grid-template-columns:repeat(7,1fr);gap:8px;align-content:start';ui.append(box);
 const s=S(),pay=(c)=>{if(test()){toast('Đang bật test: không mua được');return false}if(s.coins<c){toast('Không đủ xu');return false}s.coins-=c;return true};
 if(shopTab===0){HSORT.forEach(h=>{const has=owned(h.id),can=test()||s.best>=h.req;const c=el('div','cd'+(has?' o':can?'':' lk'));c.style.cssText+=';width:100%;height:132px';
   c.append(heroCv(h,96,80,false),el('div','lv','No.'+hno(h)),el('div','nm',h.name),el('div','pr',has?'<span class="stz">'+stars(star(h.id))+'</span> · '+souls(h.id)+' hồn':can?XU(h.price):'🔒 Màn '+h.req));
   c.onclick=()=>{if(has)return heroPanel(h);if(!can)return toast('Qua màn '+h.req+' để mở');msgBox('<b>'+h.name+'</b> ('+h.arch.role+')<br>Giá: '+XU(h.price)+'<br><span style="font-size:16px;color:#bcd">Mua lần đầu: nhận ngay ★1.</span>',[['Hủy',null,'k'],['Mua',()=>{if(pay(h.price)){s.owned[h.id]=1;s.star[h.id]=1;save();shop()}},'g']])};box.append(c)})}
 else if(shopTab===1){const mine=HEROES.filter(h=>owned(h.id));if(!mine.length)box.append(el('div',null,'Chưa có anh hùng nào.'));
  mine.forEach(h=>{const L=hlv(h.id),c=el('div','cd'+(L>=5?' o':''));c.style.cssText+=';width:100%;height:132px';const cost=Math.round(h.price*.5*L)+50;
   c.append(heroCv(h,96,80,false),el('div','lv','Cấp '+L),el('div','nm',h.name),el('div','pr',L>=5?'Tối đa':'⬆ '+XU(cost)));
   c.onclick=()=>{if(L>=5)return toast('Đã đạt cấp tối đa');msgBox('<b>'+h.name+'</b> lên cấp '+(L+1)+'<br>Máu và sát thương +25%.<br>Giá: '+XU(cost),[['Hủy',null,'k'],['Nâng',()=>{if(pay(cost)){s.lv[h.id]=L+1;save();shop()}},'g']])};box.append(c)})}
 else{box.style.gridTemplateColumns='repeat(2,1fr)';
  const SLP=[300,600,1000,1600,2500],GLP=[200,400,700,1100,1600];
  const it=(ic,n,d,price,fn,cnt)=>{const c=el('div','pn');c.style.cssText='position:relative;height:100px;font-size:17px;cursor:pointer';c.innerHTML='<div style="font-size:30px;position:absolute;left:10px;top:12px">'+ic+'</div><div style="margin-left:56px"><b>'+n+'</b>'+(cnt!=null?' <span class="tag">Có: '+cnt+'</span>':'')+'<div style="font-size:14px;color:#bcd">'+d+'</div><div style="color:#ffd54a;margin-top:4px">'+(price>0?XU(price):'Tối đa')+'</div></div>';c.onclick=()=>{if(price>0)fn()};box.append(c)};
  it('🃏','Mở thêm ô anh hùng','Ô hiện có: '+s.slots+' / 10',s.slots>=10?0:SLP[s.slots-5],()=>{const p=SLP[s.slots-5];if(pay(p)){s.slots++;save();shop()}});
  it('💰','Ngọc khởi đầu +25','Cấp '+(s.up.gold||0)+' / 5',(s.up.gold||0)>=5?0:GLP[s.up.gold||0],()=>{const p=GLP[s.up.gold||0];if(pay(p)){s.up.gold=(s.up.gold||0)+1;save();shop()}});
  it('💣','Bom khẩn cấp','Nổ toàn sân, gây sát thương lớn lên mọi quái',150,()=>{if(pay(150)){s.items.bomb++;save();shop()}},s.items.bomb);
  it('🧊','Đóng băng','Đóng băng mọi quái 6 giây',120,()=>{if(pay(120)){s.items.freeze++;save();shop()}},s.items.freeze);
  it('🏑','Gậy bẫy','Cắm xuống 1 ô: quái đầu tiên giẫm vào bị hạ ngay (trùm mất 20% máu)',90,()=>{if(pay(90)){s.items.rake++;save();shop()}},s.items.rake);
  it('🧪','Thuốc hồi','Hồi đầy máu mọi anh hùng',100,()=>{if(pay(100)){s.items.potion++;save();shop()}},s.items.potion)}
 const bk=el('button','b k','⬅ Menu');bk.style.cssText='position:absolute;left:30px;bottom:20px';bk.onclick=mainMenu;ui.append(bk)}
function heroPanel(h){const s=S(),st=star(h.id),so=souls(h.id),need=STARUP[st];
 const btns=[['Mua thêm +'+SOULBUY+' hồn ('+h.price+' xu)',()=>{if(test())return toast('Đang bật mở khoá: không mua được');if(s.coins<h.price)return toast('Không đủ xu');s.coins-=h.price;s.souls[h.id]=souls(h.id)+SOULBUY;save();shop();toast('+'+SOULBUY+' hồn')}]];
 if(st<5)btns.push(['Lên ★'+(st+1)+' ('+need+' hồn)',()=>{if(so<need)return toast('Thiếu hồn: '+so+'/'+need);s.souls[h.id]=so-need;s.star[h.id]=st+1;save();shop();toast('Lên '+stars(st+1))},'g']);
 const o=msgBox('',btns);const d=o.querySelector('.dlg');d.insertAdjacentHTML('afterbegin',heroText(h)+'<div style="margin-top:8px;font-size:17px">💠 Hồn: <b>'+so+'</b>'+(st<5?' / '+need+' để lên ★'+(st+1):' — đã tối đa ★5')+'<br><span style="color:#bcd;font-size:14px">Mỗi sao: +30% máu & sát thương. Mua lại anh hùng đã có: +'+SOULBUY+' hồn.</span></div>');d.style.width='640px';d.querySelectorAll('.b').forEach(b=>b.style.fontSize='16px')}
function heroInfo(h){const o=msgBox('',[]);const d=o.querySelector('.dlg');d.insertAdjacentHTML('afterbegin',heroText(h));}
const HXL=h=>{const x=HX[h.arch.k];return x?'Tấn công: '+x.at+' · Hiệu ứng: '+x.ef+'<br>Mục tiêu: '+x.tg+(x.pv?' · Tốc độ đạn: '+x.pv:'')+'<br>':''};
function heroText(h){const L=hlv(h.id),m=(1+.25*(L-1))*starMul(h.id);let s='<div style="font-size:24px;font-weight:800">'+h.arch.ic+' '+h.name+' <span class="tag">'+tierN(h)+'</span> <span class="stz" style="font-size:34px;letter-spacing:0;display:block;line-height:1">'+stars(star(h.id))+'<span style="color:#fff3;font-size:30px">'+'★'.repeat(5-star(h.id))+'</span></span></div><div style="color:#bcd;font-size:17px">'+h.arch.role+' — '+h.arch.desc+'</div><div style="margin-top:6px;font-size:17px">Giá thẻ: '+GEM(h.cost)+' · Hồi thẻ: '+h.cd+'s · Máu: '+Math.round(h.hp*m)+'<br>'+HXL(h);
 if(h.dmg)s+='Sát thương: '+Math.round(h.dmg*m)+(h.rate?' / '+h.rate+'s':'')+' ';if(h.amt)s+='Đào: '+GEM('+'+Math.round(h.amt*m))+' / '+h.every+'s ';if(h.heal)s+='Hồi: '+Math.round(h.heal*m)+' / '+h.pulse+'s ';if(h.shots)s+='Số phát: '+h.shots+(h.lanes>1?' (3 hàng)':'')+' ';if(h.slow)s+='Làm chậm '+Math.round((1-h.slow)*100)+'% '+h.slowT+'s ';if(h.thorns)s+='Phản đòn '+h.thorns+'/s ';if(h.targets)s+='Số mục tiêu: '+h.targets+' ';return s+'</div>'}

/* ===================== THƯ VIỆN ===================== */
let libTab=0,renameOn=false;
function library(){if(!can('lib'))return mainMenu();bgScreen();stopLoop();ui.append(el('div','t','📖 Thư viện'));
 const tabs=el('div','row');tabs.style.cssText='position:absolute;left:30px;top:56px';
 ['Anh hùng ('+HEROES.length+')','Quái vật ('+(monList().length+BOSSN.length)+')'].forEach((n,i)=>{const x=el('div','tab'+(i===libTab?' on':''),n);x.onclick=()=>{libTab=i;library()};tabs.append(x)});ui.append(tabs);
 if(can('edit')){const tk=el('label',null,'<input type="checkbox" style="width:22px;height:22px;vertical-align:-5px"'+(renameOn?' checked':'')+'> ✏️ Đổi tên');tk.style.cssText='position:absolute;right:30px;top:60px;font-size:20px;font-weight:700;cursor:pointer';tk.querySelector('input').onchange=e=>{renameOn=e.target.checked};ui.append(tk);}else renameOn=false;
 if(libTab===0&&can('lib')){const sk=el('button','b s','👕 Đổi dạng bằng đồ 12 Sứ Quân');sk.style.cssText='position:absolute;right:170px;top:56px';sk.onclick=skinPicker;ui.append(sk)}
 const box=el('div','pn sc');box.style.cssText='left:30px;top:96px;width:900px;height:360px;display:grid;grid-template-columns:repeat(7,1fr);gap:8px;align-content:start';ui.append(box);
 if(libTab===0){HSORT.forEach(h=>{const has=owned(h.id);const c=el('div','cd'+(has?' o':' lk'));c.style.cssText+=';width:100%;height:118px';
   c.append(heroCv(h,96,80,false),el('div','lv','No.'+hno(h)),el('div','nm',has?h.name:'???'),el('div','pr',has?'<span class="stz">'+stars(star(h.id))+'</span> '+tierN(h):'Chưa có'));c.onclick=()=>libDetail(0,h);box.append(c)})}
 else{monList().forEach(m=>{const has=test()||S().seen[m.id];const c=el('div','cd'+(has?' o':' lk'));c.style.cssText+=';width:100%;height:118px';
   c.append(monCv(m.id,96,80,false),el('div','lv','No.'+String(m.no).padStart(2,'0')),el('div','nm',has?m.name:'???'),el('div','pr',has?ROLES[m.role]+' · C'+m.tier:'Chưa gặp'));c.onclick=()=>libDetail(1,m);box.append(c)});
  BOSSN.forEach((n,i)=>{const has=test()||S().best>=(i+1)*10;const c=el('div','cd'+(has?' o':' lk'));c.style.cssText+=';width:100%;height:118px';
   c.append(bossCv(BOSSIMG[i],96,80,false),el('div','lv','Trùm '+(i+1)),el('div','nm',has?n:'???'),el('div','pr',has?'Trùm':'Chưa gặp'));c.onclick=()=>libDetail(2,{i,n});box.append(c)})}
 const bk=el('button','b k','⬅ Menu');bk.style.cssText='position:absolute;left:30px;bottom:20px';bk.onclick=mainMenu;ui.append(bk)}
function skinPicker(){if(!can('lib'))return;const o=el('div','ov'),d=el('div','dlg');d.style.cssText+=';width:860px';
 let cur=null;try{const x=GX().sd(),cc=x.chars&&x.chars[x.gender+':'+x.elem];if(cc)cur={gender:x.gender||'m',eq:cc.eq}}catch(e){}
 d.innerHTML='<div style="font-weight:800">👕 Chọn anh hùng sẽ mặc bộ đồ 12 Sứ Quân hiện tại của bạn</div><div style="font-size:15px;color:#bcd;margin-bottom:6px">Mặc đồ ở 12 Sứ Quân trước, rồi vào đây chọn. Chạm vào anh hùng nào thì anh hùng đó đổi dạng.</div>';
 const bx=el('div','sc');bx.style.cssText='height:300px;display:grid;grid-template-columns:repeat(7,1fr);gap:8px;align-content:start';
 HSORT.forEach(h=>{const c=el('div','cd'+(S().skin[h.id]?' o':''));c.style.cssText+=';width:100%;height:112px';c.append(heroCv(h,96,76,false),el('div','nm',h.name),el('div','pr',S().skin[h.id]?'Đang đổi dạng':'No.'+hno(h)));
  c.onclick=()=>{if(!cur||!cur.eq)return toast('Chưa có trang phục 12 Sứ Quân');const e={};for(const k of ['cloth','hat','weapon','wing'])if(cur.eq[k])e[k]=cur.eq[k];S().skin[h.id]={gender:cur.gender,eq:e};delete h.look;delete SH[h.id];try{GX().preload(layerKeys(look(h)))}catch(x){}save();o.remove();library();toast('Đã đổi dạng '+h.name)};bx.append(c)});
 d.append(bx);const r=el('div','row');r.style.cssText='margin-top:10px;justify-content:space-between';
 const rs=el('button','b k','↩ Trả hết về dạng gốc'),cl=null;
 rs.onclick=()=>msgBox('Trả tất cả anh hùng về dạng gốc?',[['Hủy',null,'k'],['Trả hết',()=>{S().skin={};HEROES.forEach(h=>{delete h.look;delete SH[h.id]});save();o.remove();library()},'r']]);r.append(rs);d.append(r);o.append(d);ui.append(o)}
function libDetail(kind,x){const o=el('div','ov'),d=el('div','dlg');d.style.cssText+=';width:700px;display:flex;gap:16px;align-items:center';
 let cvv,txt,key,cur;
 if(kind===0){if(!owned(x.id))return toast('Chưa có anh hùng này');cvv=heroCv(x,240,220,true,1.9);txt=heroText(x);key='h:'+x.id;cur=x.name}
 else if(kind===1){const m=x;cvv=monCv(m.id,240,220,true);const E=GX().EL()[m.el];txt='<div style="font-size:24px;font-weight:800">'+m.name+' <span class="tag">'+(E?E.n:'')+'</span> <span class="stz">'+stars(mstar(1))+'+</span></div><div style="color:#bcd;font-size:17px">Loại: '+ROLES[m.role]+'</div><div style="font-size:17px;margin-top:6px">Máu (màn 1): '+monHp(m,1)+'<br>Giáp: '+(monArm(m,1)||'không')+'<br>Tốc độ: '+(monSpd(m,1)*100|0)+'<br>Sát thương/giây: '+Math.round(monDmg(m,1))+'<br>Tốc độ ăn: 1 lần / '+(EAT[m.role]||1)+'s'+'<br>Đặc biệt: '+ROLEN[m.role]+'<br>Xuất hiện từ màn '+MR[m.role].u+'</div>';key='m:'+m.id;cur=m.name}
 else{cvv=bossCv(BOSSIMG[x.i],240,220,true);txt='<div style="font-size:24px;font-weight:800">👹 '+x.n+'</div><div style="color:#bcd;font-size:17px">Trùm cuối chương '+(x.i+1)+' (màn '+(x.i+1)*10+').<br>Máu cực dày, đánh rất đau, tới gần là quét sạch anh hùng.</div>';key='b:'+x.i;cur=x.n}
 const t=el('div',null,txt);t.style.flex='1';d.append(cvv,t);let inp=null;
 if(renameOn){inp=el('input','tx');inp.maxLength=24;inp.value=cur;inp.style.marginTop='10px';t.append(inp)}
 if(kind===1&&(S().mskin||{})[x.id]){const rb=el('button','b s k','↩ Ảnh gốc');rb.style.marginTop='8px';rb.onclick=()=>{skinApi('m',x.id,null);o.remove();library()};t.append(rb)}
 if(kind===0&&(S().hskin||{})[x.id]){const rb=el('button','b s k','↩ Ảnh gốc (đã đặt từ thư viện 👾)');rb.style.marginTop='8px';rb.onclick=()=>{skinApi('h',x.id,null);o.remove();library()};t.append(rb)}
 if(kind===0&&S().skin[x.id]){const rb=el('button','b s k','↩ Dạng gốc');rb.style.marginTop='8px';rb.onclick=()=>{delete S().skin[x.id];delete x.look;delete SH[x.id];save();o.remove();library()};t.append(rb)}
 o._close=()=>{const v=inp?inp.value.replace(/[<>]/g,'').trim().slice(0,24):'';
  if(inp&&v&&v!==cur){o.remove();msgBox('Lưu tên mới <b>'+esc(v)+'</b> lên server (mọi người cùng thấy)?<br><span style="font-size:16px;color:#bcd">Không lưu: giữ tên cũ <b>'+esc(cur)+'</b>.</span>',[['Không lưu',()=>library(),'k'],['Lưu',async()=>{const ok=await setName(key,v);library();toast(ok?'Đã lưu server':'Đã lưu máy (server chưa nhận)')},'g']])}
  else o.remove()};
 o.append(d);ui.append(o)}

/* ===================== TRẬN ĐÁNH ===================== */
let B=null,raf=0,lastT=0;
const rowY=r=>BY+r*CH,cellX=c=>BX+c*CW;
const ccost=h=>test()?0:h.cost;
async function startBattle(n,deck){
 clearUi();const ld=el('div','ov','<div class="dlg" style="width:400px;text-align:center">Đang chuẩn bị trận...</div>');ld._nb=1;ui.append(ld);
 const P=levelPlan(n),gx=GX();
 const keys=['hoalu/ground'];for(const id of deck)keys.push(...layerKeys(look(HERO[id])));
 for(const e of P.ev)keys.push('hoalu/m_'+e.m.id);if(P.boss)keys.push('hoalu/c_b'+P.boss.img);
 try{await Promise.race([gx.preload([...new Set(keys)]),new Promise(r=>setTimeout(r,12000))])}catch(e){}
 ui.innerHTML='';cv.style.display='block';
 B={n,P,deck,t:0,gold:P.gold0,H:[],M:[],pr:[],fx:[],dr:[],tx:[],cdT:{},sel:-1,shovel:false,guard:P.rows.reduce((o,r)=>(o[r]=true,o),{}),evi:0,bossDone:!P.boss,skyT:6,speed:1,paused:false,over:false,lost:0,guardUsed:0,kills:0,freezeT:0,sticks:[],rakeSel:false,winFx:null,progV:0,banner:null,bannerT:0,bg:null,pos:0};
 for(const id of deck)B.cdT[id]=0;
 loadTile();buildBattleUi();layout();lastT=now();if(!loopOn){loopOn=true;raf=requestAnimationFrame(loop)}
if(P.mod)hint('Màn đặc biệt: '+P.mod.n+' – '+P.mod.d);else if(P.newMon&&n>1)hint('Quái mới: '+P.newMon.name+' ('+ROLEN[P.newMon.role]+')');
 if(n===1&&!test())hint('Chạm ngọc vàng rơi để nhặt. Chọn thẻ rồi chạm ô đất để đặt anh hùng.');}
function stopLoop(){loopOn=false;cancelAnimationFrame(raf);B=null}
let TILE=null,TILEP=0;function loadTile(){if(TILE||TILEP||!window.__art2raw)return;TILEP=1;window.__art2raw('offline/10001').then(im=>{TILE=im;if(B)B.bg=null}).catch(()=>{TILEP=0})}
let hintT=0;function hint(t){if(!B)return;B.banner={t,c:'#fff'};B.bannerT=now()+4500}
function buildBattleUi(){
 B.cv2=el('canvas');B.cv2.width=W;B.cv2.height=H;B.cv2.style.cssText='position:absolute;left:0;top:0;width:960px;height:540px;pointer-events:none;z-index:4;image-rendering:pixelated';B.gb=B.cv2.getContext('2d');
 fld=el('div');fld.style.cssText='position:absolute;left:0;top:0;width:960px;height:540px';fld.onpointerdown=fieldTap;ui.append(fld);
 const top=el('div','top');ui.append(top);
 const gl=el('div','gl','<i class="gem" style="font-size:36px;margin:0"></i><br><span id="hv-g">0</span>');ui.append(gl);B.gEl=gl.querySelector('#hv-g');
 B.cards=[];B.deck.forEach((id,i)=>{const h=HERO[id],c=el('div','bcard');c.style.left=(118+i*80)+'px';c.append(heroCv(h,74,72,false),el('b',null,GEM(ccost(h))),el('div','stz','★'+star(h.id)));const cm=el('div','cdm');cm.style.height='0%';c.append(cm);
  c.onclick=e=>{e.stopPropagation();selCard(i)};ui.append(c);B.cards.push({el:c,cm,h,b:c.querySelector('b')})});
 let y0=106;
 const sb=(ic,fn,cnt)=>{const b=el('div','sb',ic);b.style.left='8px';b.style.top=y0+'px';y0+=58;if(cnt!=null)b.append(el('i',null,String(cnt)));b.onclick=e=>{e.stopPropagation();fn(b)};ui.append(b);return b};
 B.btnPause=sb('⏸',()=>pauseMenu());B.btnSp=sb('▶',b=>{B.speed=B.speed===1?2:1;b.classList.toggle('on',B.speed===2);b.textContent=B.speed===2?'▶▶':'▶'});
 B.btnSh=sb('📯',b=>{B.shovel=!B.shovel;B.sel=-1;B.rakeSel=false;refreshSel()});
 const it=S().items;
 B.btnB=sb('💣',()=>useItem('bomb'),test()?'∞':it.bomb);B.btnF=sb('🧊',()=>useItem('freeze'),test()?'∞':it.freeze);B.btnP=sb('🧪',()=>useItem('potion'),test()?'∞':it.potion);
 if(window.ST&&ST.ok()){B.btnSh.textContent='';const ic=ST.icon('shop/a3',34,36);ic.style.cssText='image-rendering:pixelated;pointer-events:none';B.btnSh.append(ic)}B.btnR=sb('🏑',()=>{if(!B||B.over)return;if(!test()&&!S().items.rake){flashMsg('Hết gậy bẫy. Mua ở Cửa hàng');return}B.rakeSel=!B.rakeSel;B.sel=-1;B.shovel=false;refreshSel()},test()?'∞':(it.rake|0));
 ui.append(B.cv2)}
function refreshSel(){B.cards.forEach((c,i)=>c.el.classList.toggle('on',i===B.sel));B.btnSh.classList.toggle('on',B.shovel);B.btnR.classList.toggle('on',!!B.rakeSel)}
function selCard(i){if(!B||B.over)return;const c=B.cards[i];if(B.cdT[c.h.id]>0||B.gold<ccost(c.h)){B.sel=-1;refreshSel();const lack=B.cdT[c.h.id]<=0;flashMsg(lack?'Chưa đủ ngọc vàng':'Thẻ đang hồi');c.el.classList.remove('sh');void c.el.offsetWidth;c.el.classList.add('sh');if(lack){const gl=ui.querySelector('.gl');if(gl){gl.classList.remove('warn');void gl.offsetWidth;gl.classList.add('warn');setTimeout(()=>gl.classList.remove('warn'),400)}}return}B.sel=B.sel===i?-1:i;B.shovel=false;B.rakeSel=false;refreshSel()}
function flashMsg(t){if(!B)return;B.banner={t,c:'#ffb4b4'};B.bannerT=now()+1200}
function useItem(k){if(!B||B.over)return;const s=S();if(!test()&&!s.items[k]){flashMsg('Hết vật phẩm. Mua ở Cửa hàng');return}
 if(k==='bomb'){const dmg=400+B.n*40;for(const m of B.M)if(!m.dead&&m.x<BX+COLS*CW+30){hurt(m,dmg)}fxBoom(W/2,H/2,420,'#ff7a2a');shake(.6)}
 else if(k==='freeze'){B.freezeT=6;flashMsg('Đóng băng 6 giây!')}
 else{for(const h of B.H){h.hp=h.max;h.showT=now();fxText(h.x,h.y-50,'+hồi','#7aff9a')}}
 if(!test()){s.items[k]--;save();updItemCounts()}}
function updItemCounts(){const it=S().items;[[B.btnB,'bomb'],[B.btnF,'freeze'],[B.btnP,'potion'],[B.btnR,'rake']].forEach(([b,k])=>{const i=b.querySelector('i');if(i)i.textContent=test()?'∞':it[k]})}

/* ---- tạo / thao tác thực thể ---- */
function hstat(def){const L=hlv(def.id),m=(1+.25*(L-1))*starMul(def.id);return{hp:Math.round(def.hp*m),dmg:def.dmg?Math.round(def.dmg*m):0,amt:def.amt?Math.round(def.amt*m):0,heal:def.heal?Math.round(def.heal*m):0}}
const isDay=()=>![1,3].includes(B.P.ch);
function whyNot(h,r,c){const k=h.arch.k,cell=B.H.filter(x=>x.r===r&&x.c===c),water=B.P.water.includes(r);
 if(k==='pumpkin')return cell.some(x=>!x.sh&&x.def.arch.k!=='spike')?'':'Cần đặt lên cây';
 if(k==='coffee')return cell.some(x=>x.def.sl&&!x.awake)?'':'Đặt lên nấm đang ngủ';
 if(k==='pad')return !water?'Lá sen chỉ đặt trên nước':cell.length?'Ô đã có cây':'';
 if(k==='cat')return water&&cell.length===1&&cell[0].def.arch.k==='pad'?'':'Đặt trên lá sen';
 if(water){if(h.aq)return cell.length?'Ô đã có cây':'';return cell.length===1&&cell[0].def.arch.k==='pad'?'':cell.length?'Ô đã có cây':'Cần đặt lá sen trước'}
 if(h.aq)return 'Chỉ đặt được dưới nước';
 return cell.length?'Ô đã có cây':''}
function place(card,r,c){const h=card.h,why=whyNot(h,r,c);if(why){flashMsg(why);return false}const water=B.P.water.includes(r),k=h.arch.k;
 const pay=()=>{B.gold-=ccost(h);B.cdT[h.id]=h.cd;B.sel=-1;refreshSel()};
 if(k==='pumpkin'){const t=B.H.filter(x=>x.r===r&&x.c===c&&!x.sh&&x.def.arch.k!=='spike').sort((a,b)=>(a.def.arch.k==='pad')-(b.def.arch.k==='pad'))[0];t.sh=hstat(h).hp;t.shMax=t.sh;pay();fxText(t.x,t.y-60,'Vỏ bí!','#ffb04a');return true}
 if(k==='coffee'){const t=B.H.find(x=>x.r===r&&x.c===c&&x.def.sl&&!x.awake);t.awake=true;pay();fxText(t.x,t.y-60,'Tỉnh rồi!','#ffe08a');return true}
 const s=hstat(h),o={def:h,r,c,x:cellX(c)+CW/2,y:rowY(r)+CH-10,hp:s.hp,max:s.hp,dmg:s.dmg,amt:s.amt,heal:s.heal,water,t:0,atk:0,showT:now(),pop:now(),haste:1,q:0,fuse:['bomb','jala','freeze','blover'].includes(k)?.8:0,armed:false,shots:0,sq:0,age:0};
 B.H.push(o);pay();if(ccost(h))fxText(o.x,o.y-60,'-'+h.cost,'#ffd54a');return true}
function removeHero(h){const i=B.H.indexOf(h);if(i>=0)B.H.splice(i,1)}
function spawnMon(m,row,boss,x0){
 const x=x0||(BX+COLS*CW+20);
 if(boss){const hp=Math.round((2400+B.n*220)*(1+B.n*.02));B.M.push({boss:boss,id:null,img:boss.img,r:row,x:x+20,y:rowY(row)+CH-8,hp,max:hp,spd:.06,dmg:150+B.n*3,sc:1.8,hh:84*1.8,fw:44,slow:0,slowT:0,show:now(),atk:0,dead:0,jump:false,flash:0,role:'boss',name:boss.name});return}
 const MD=(B.P.mod||{}).id,hp=Math.round(monHp(m,B.n)*(MD==='swarm'?.7:1)),mi=GX().MAN().mons[m.id],stc=window.ST&&ST.ok()?ST.monInfo(m.role,m.no):null,rs=stc?1:m.role==='giant'?1.35:m.role==='imp'?.6:1,sc0=stc?1:monSc(m.id);
 const o={hh:stc?stc.h:mi.ch*sc0*rs,fw:stc?clamp(stc.fw*.3,14,46):clamp(mi.cw*sc0*rs*.25,14,46),id:m.id,def:m,r:row,x,y:rowY(row)+CH-8,hp,max:hp,spd:monSpd(m,B.n)*(MD==='rush'?1.3:1),dmg:monDmg(m,B.n),sc:sc0*rs,slow:0,slowT:0,showT:0,atk:0,dead:0,jump:m.role==='pole'||m.role==='pogo'||m.role==='dolphin',pogo:m.role==='pogo',crush:m.role==='vehicle'||m.role==='sled',dir:-1,after:zd(m).after||0,flash:0,role:m.role,name:m.name,ph:Math.random()*5};
 o.arm=Math.round(monArm(m,B.n)*(MD==='armor'?1.5:1));o.armMax=o.arm;if(m.role==='balloon')o.fly=o.arm>0;
 if(m.role==='jackbox')o.fuse=6+Math.random()*8;if(m.role==='dancer')o.sumT=6;if(m.role==='digger'){o.under=true;o.dig=1}if(m.role==='snorkel')o.under=true;if(m.role==='catapult')o.shotT=1.5;
 if(m.role==='bungee'){const hs=B.H.filter(q=>q.def.arch.k!=='pad'&&!B.H.some(u=>u.def.arch.k==='umbrella'&&Math.abs(u.c-q.c)<=1&&Math.abs(u.r-q.r)<=1));if(!hs.length){return}const h=hs[Math.floor(Math.random()*hs.length)];o.r=h.r;o.x=h.x;o.y=rowY(h.r)+CH-8;o.bt=4;o.tgtH=h}
 B.M.push(o)}
function subMon(role,m){const b=monList().find(x=>x.role==='normal')||m;return Object.assign({},b,{role,name:ZD[role]?ZD[role].n:b.name})}
function hurt(m,d,slow){if(m.dead)return;m.showT=now();if(m.arm>0){const a=Math.min(m.arm,d);m.arm-=a;d-=a;if(m.arm<=0){m.armBroke=1;fxText(m.x,m.y-m.hh-24,m.role==='balloon'?'Bóng vỡ!':'Rơi giáp!','#cfd8e8');if(m.role==='balloon')m.fly=false;if(m.after&&m.role!=='pole'&&m.role!=='dolphin')m.spd=m.after}}m.hp-=d;m.flash=.12;if(slow){m.slow=Math.max(m.slow,slow.t);m.slowK=slow.k}
 if(d>=1)fxText(m.x+(Math.random()*16-8),m.y-70*m.sc,String(Math.round(d)),d>200?'#ff7a2a':'#fff');
 if(m.hp<=0){m.dead=.5;B.kills++;if(m.role==='sled')for(let q=0;q<3;q++)spawnMon(subMon('normal',m),m.r,null,m.x+q*14-14);{const th=m.boss?9:((MR[m.role]||{}).th||1);if(Math.random()<(m.boss?1:Math.min(.55,.1+th*.045)))drop(m.x,m.y-20,m.boss?100:Math.round((10+th*5+Math.floor(B.n/4)*3)/5)*5)}if(m.boss)fxBoom(m.x,m.y-40,200,'#ffd54a')}}
function bossSkill(m,dt){const id=Math.round(B.n/10)-1;if(m.charge>0)m.charge-=dt;m.sk=(m.sk===undefined?6:m.sk)-dt;if(m.sk>0)return;
 const lst=monList(),sum=(role,k)=>{const ms=lst.filter(x=>x.role===role);for(let i=0;i<k;i++){const rr=B.P.rows.filter(r=>!B.P.water.includes(r));spawnMon(ms[i%ms.length],rr[Math.floor(Math.random()*rr.length)],null,m.x+10)}};
 const say=t=>fxText(m.x,m.y-m.hh-30,t,'#ff9a6a');
 if(id===0){m.sk=11;sum('normal',2);say('Triệu hồi!')}
 else if(id===1){m.sk=10;m.charge=2;say('Lao tới!')}
 else if(id===2){m.sk=8;m.hp=Math.min(m.max,m.hp+m.max*.06);say('Hút nước hồi máu!')}
 else if(id===3){m.sk=9;const hs=B.H.filter(h=>Math.abs(h.r-m.r)<=1).sort((a,b)=>b.x-a.x).slice(0,3);for(const h of hs){h.stun=3;fxBoom(h.x,h.y-30,40,'#9fd8ff')}if(hs.length)say('Đóng băng!')}
 else{m.sk=7;m.step=(m.step||0)+1;const q=m.step%3;if(q===1){sum('cone',3);say('Triệu hồi!')}else if(q===2){m.charge=2;say('Lao tới!')}else{const hs=B.H.slice().sort(()=>Math.random()-.5).slice(0,3);for(const h of hs){fxBoom(h.x,h.y-30,56,'#ff6a3a');hurtHero(h,220+B.n*2)}if(hs.length)say('Hỏa cầu!')}}}
function hurtHero(h,d){h.hit=.12;if(h.sh>0){const a=Math.min(h.sh,d);h.sh-=a;d-=a}h.hp-=d;if(h.hp<=0){const pad=h.def.arch.k==='pad';removeHero(h);B.lost++;fxBoom(h.x,h.y-30,50,'#aaa');if(pad)for(const o of B.H.filter(q=>q.r===h.r&&q.c===h.c)){removeHero(o);B.lost++}}}
function drop(x,y,amt,fall,coin){B.dr.push({x,y:fall?-20:y,ty:y,amt,life:9,vy:fall?60:0,s:0,coin})}
function fxText(x,y,t,c){B.tx.push({x,y,t,c,l:.9})}
function fxBoom(x,y,r,c){B.fx.push({k:'boom',x,y,r,c,l:.4,m:.4})}
function shake(s){B.shk=s}

/* ---- đặt hero / nhặt vàng / hiện thanh ---- */
function fieldTap(e){if(!B||B.over||B.paused)return;const p=toSt(e);const x=p.x,y=p.y;
 for(const d of B.dr){if(Math.hypot(d.x-x,d.y-y)<68){if(d.coin){if(!test()){S().coins+=d.amt;save()}fxText(d.x,d.y-16,'+'+d.amt+' xu','#ffe08a')}else{B.gold+=d.amt;fxText(d.x,d.y-16,'+'+d.amt,'#ffd54a')}d.dead=1;return}}
 B.dr=B.dr.filter(d=>!d.dead);
 const c=Math.floor((x-BX)/CW),r=Math.floor((y-BY)/CH);
 const hit=B.H.filter(h=>Math.abs(h.x-x)<CW/2&&Math.abs(h.y-CH/2-y)<CH/2+6).sort((a,b)=>(a.def.arch.k==='pad')-(b.def.arch.k==='pad'))[0];
 const mons=B.M.filter(m=>!m.dead&&Math.abs(m.x-x)<Math.max(44,m.fw*1.6)&&Math.abs(m.y-m.hh/2-y)<m.hh/2+14);
 if(c>=0&&c<COLS&&B.P.rows.includes(r)){
  if(B.rakeSel){if(hit||B.sticks.some(q=>q.r===r&&q.c===c))return;B.sticks.push({r,c,x:cellX(c)+CW/2,y:rowY(r)+CH-12,t:now()});if(!test()){S().items.rake--;save();updItemCounts()}B.rakeSel=false;refreshSel();fxText(cellX(c)+CW/2,rowY(r)+20,'Cắm gậy!','#ffd54a');return}
  if(B.shovel){if(hit){removeHero(hit);fxBoom(hit.x,hit.y-30,40,'#ccc');B.shovel=false;refreshSel()}return}
  if(B.sel>=0){const card=B.cards[B.sel];if(hit&&whyNot(card.h,r,c)){hit.showT=now();return}if(B.gold>=ccost(card.h)&&B.cdT[card.h.id]<=0)place(card,r,c);else{flashMsg('Chưa đủ ngọc vàng')}return}}
 if(hit)hit.showT=now();mons.forEach(m=>m.showT=now())}

/* ---- vòng lặp ---- */
function loop(){if(!loopOn)return;raf=requestAnimationFrame(loop);
 const t=now();let dt=Math.min(.05,(t-lastT)/1000);lastT=t;if(!B)return;
 if(!B.paused&&!B.over){dt*=B.speed;update(dt)}
 draw(t/1000)}
function update(dt){B.t+=dt;const P=B.P;
 /* thẻ hồi */
 for(const id in B.cdT)if(B.cdT[id]>0)B.cdT[id]=Math.max(0,B.cdT[id]-dt);
 B.cards.forEach(c=>{const cd=B.cdT[c.h.id],lack=B.gold<ccost(c.h);c.cm.style.height=cd>0?(cd/c.h.cd*100)+'%':'0%';c.el.classList.toggle('nm',lack);c.el.classList.toggle('cool',cd>0)});
 B.gEl.textContent=Math.floor(B.gold);
 /* vàng rơi từ trời */
 B.skyT-=dt;if(B.skyT<=0){B.skyT=(isDay()?8+Math.random()*4:18+Math.random()*6)*((B.P.mod||{}).id==='rich'?.5:1);drop(BX+60+Math.random()*(COLS*CW-120),BY+40+Math.random()*(CH*P.rows.length),25,true)}
 for(const d of B.dr){d.life-=dt;if(d.y<d.ty)d.y=Math.min(d.ty,d.y+d.vy*dt)}B.dr=B.dr.filter(d=>d.life>0&&!d.dead);
 /* sinh quái */
 while(B.evi<P.ev.length&&P.ev[B.evi].t<=B.t){const e=P.ev[B.evi++];spawnMon(e.m,e.row);if(e.wave===P.waves-1&&!B.bigShown){B.bigShown=1;B.banner={t:'⚠ Đợt quái cuối cùng!',c:'#ff8a8a'};B.bannerT=now()+3000}}
 if(P.boss&&!B.bossDone&&B.t>=P.boss.t){B.bossDone=true;spawnMon(null,P.boss.row,P.boss);B.banner={t:'👹 '+P.boss.name+' xuất hiện!',c:'#ff5a4a'};B.bannerT=now()+3500;shake(.8)}
 B.freezeT=Math.max(0,B.freezeT-dt);
 /* hero */
 for(const h of B.H)heroTick(h,dt);
 for(const h of B.H)h.haste=1;
 /* đạn */
 for(const p of B.pr){p.x+=p.v*dt;p.life-=dt;p.tr.push({x:p.x,y:p.y});if(p.tr.length>12)p.tr.shift();if(p.lob)p.y=p.y0-34*Math.abs(Math.sin(p.x/80));
  if(!p.lob&&(p.k==='pea'||p.k==='ice')&&!p.torch){const tw=B.H.find(h=>h.def.arch.k==='torch'&&h.r===p.r&&Math.abs(h.x-p.x)<18);if(tw){p.torch=1;p.dmg*=2;p.k='fire';p.col='#ff7a2a';p.slow=0}}
  const m=B.M.find(m=>!m.dead&&!m.under&&m.r===p.r&&(!m.fly||p.air)&&m.role!=='bungee'&&!m.hyp&&Math.abs(m.x-p.x)<26);
  if(m){p.hit=1;if(p.rad){for(const q of B.M)if(!q.dead&&Math.abs(q.r-p.r)<=1&&Math.hypot(q.x-m.x,(q.r-p.r)*CH)<p.rad*CW)hurt(q,q===m?p.dmg:p.dmg*.6);fxBoom(m.x,m.y-30,p.rad*CW*.8,p.col)}
   else{hurt(m,p.dmg,p.slow?{t:p.slowT,k:p.slow}:null);if(p.torch&&!p.lob)for(const q of B.M)if(q!==m&&!q.dead&&q.r===p.r&&Math.abs(q.x-m.x)<CW*.6)hurt(q,p.dmg*.5);
    if(p.sp){for(const q of B.M)if(q!==m&&!q.dead&&Math.abs(q.r-p.r)<=1&&Math.abs(q.x-m.x)<CW*1.1){hurt(q,p.sp,p.slow?{t:p.slowT,k:p.slow}:null)}fxBoom(m.x,m.y-30,CW*.9,p.col)}
    if(p.butter&&Math.random()<.25&&!m.boss){m.butter=3;fxText(m.x,m.y-m.hh-20,'Dính bơ!','#ffe45a')}}}
  if(p.x>W+40||p.x<BX-80)p.hit=1}
 B.pr=B.pr.filter(p=>!p.hit&&p.life>0);
 /* quái */
 for(const m of B.M){if(m.dead){m.dead-=dt;continue}
  m.flash=Math.max(0,m.flash-dt);if(m.slow>0)m.slow-=dt;
  if(m.hyp){if(m.x>BX+COLS*CW+30){m.dead=.01;m.hp=0;continue}const o=B.M.find(q=>!q.dead&&!q.hyp&&!q.under&&q.r===m.r&&Math.abs(q.x-m.x)<46&&q.role!=='bungee');m.hT=(m.hT||0)-dt;if(o){if(m.hT<=0){m.hT=.5;hurt(o,m.dmg*.5);hurt(m,Math.min(o.dmg,300)*.5)}}else m.x+=m.spd*Math.max(.6,1)*CW*dt;continue}
  if(m.boss)bossSkill(m,dt);
  if(m.role==='yeti'){m.yt=(m.yt||0)+dt;if(m.yt>14&&!m.flee){m.flee=1;fxText(m.x,m.y-m.hh-20,'Chạy trốn!','#cfefff')}if(m.flee){m.x+=m.spd*2.2*CW*dt;if(m.x>BX+COLS*CW+60){m.dead=.01;m.hp=0}continue}}
  if(m.role==='bungee'){m.bt-=dt;if(m.bt<=0){if(m.tgtH&&B.H.includes(m.tgtH)){fxText(m.tgtH.x,m.tgtH.y-60,'Bị bắt!','#ff8a8a');removeHero(m.tgtH);B.lost++}m.dead=.3;m.hp=0}continue}
  if(m.role==='jackbox'){m.fuse-=dt;if(m.fuse<=0){const c0=Math.floor((m.x-BX)/CW);for(const h of B.H.slice())if(Math.abs(h.r-m.r)<=1&&Math.abs(h.c-c0)<=1)hurtHero(h,1e9);fxBoom(m.x,m.y-30,CW*1.6,'#ffb02a');shake(.4);m.dead=.3;m.hp=0;continue}}
  if(m.role==='dancer'){m.sumT-=dt;if(m.sumT<=0){const al=B.M.filter(q=>!q.dead&&q.role==='backup').length;m.sumT=al<2?7:3;if(al<2){let ns=0;for(const [dr,dx] of [[-1,0],[1,0],[0,-CW*.9],[0,CW*.9]]){const rr=m.r+dr;if(B.P.rows.includes(rr)&&!B.P.water.includes(rr)&&!(dr===0&&B.P.water.includes(m.r))){spawnMon(subMon('backup',m),rr,null,m.x+dx+10);ns++}}fxText(m.x,m.y-m.hh-20,'Gọi đồng bọn!','#ff9ad8')}}}
  if(m.role==='giant'&&!m.thrown&&m.hp<m.max*.5){m.thrown=1;spawnMon(subMon('imp',m),m.r,null,m.x-CW*2.5);fxText(m.x,m.y-m.hh-20,'Ném quái tí hon!','#ffd54a')}
  if(m.butter>0)m.butter-=dt;const k=(B.freezeT>0||m.butter>0)?0:(m.slow>0?m.slowK:1);
  const dr=m.dir||-1;const front=dr<0?m.x-m.fw:m.x+m.fw;const col=Math.floor((front-BX)/CW);
  let tgt=null;if(col>=0&&col<COLS&&!m.fly&&!(m.role==='digger'&&m.under)){const hs=B.H.filter(h=>h.r===m.r&&h.c===col&&h.def.arch.k!=='spike'&&(h.def.arch.k!=='mine'||!h.armed));hs.sort((a,b)=>(a.def.arch.k==='pad')-(b.def.arch.k==='pad'));const hh=hs[0];if(hh&&(dr<0?front<cellX(col)+CW-18:front>cellX(col)+18))tgt=hh}
  if(m.role==='snorkel')m.under=!tgt;
  if(m.role==='digger'&&m.under&&m.x<BX+1.1*CW){m.under=false;m.dir=1;m.x=BX+CW*.9;fxText(m.x,m.y-60,'Trồi lên sau lưng!','#c8a070')}
  if(m.dir===1&&m.x>BX+COLS*CW+30){m.dead=.01;m.hp=0;continue}
  if(m.role==='catapult'){let ch=null;for(const h of B.H)if(h.r===m.r&&h.x<m.x&&m.x-h.x<5.2*CW&&(!ch||h.x>ch.x))ch=h;
   if(ch){m.atk=Math.max(m.atk,.1);m.shotT-=dt*(k||0);if(m.shotT<=0){m.shotT=2.6;hurtHero(ch,150+B.n*3);fxBoom(ch.x,ch.y-30,46,'#b0804a');fxText(ch.x,ch.y-70,'Đá!','#fff')}if(m.air)m.air-=dt;continue}}
  /* địa lôi nổ */
  const mine=B.H.find(h=>h.def.arch.k==='mine'&&h.armed&&h.r===m.r&&Math.abs(h.x-m.x)<34);
  if(mine)explode(mine,mine.dmg,mine.def.rad,'#9a7aff');
  if(!m.fly&&!m.under){const sp=B.H.find(h=>h.def.arch.k==='spike'&&h.r===m.r&&Math.abs(h.x-m.x)<CW*.45);if(sp){if(m.crush){hurt(m,1e9);fxBoom(m.x,m.y-30,50,'#ddd');sp.pops=(sp.pops||0)+1;if(sp.pops>=(sp.def.id==='spikerock'?3:1)){removeHero(sp)}continue}else if(!sp.lastHit||B.t-sp.lastHit>=sp.def.rate){sp.lastHit=B.t;hurt(m,sp.dmg);sp.atk=.2}}}
  if(m.role==='paper'&&!m.rage&&m.armBroke){m.rage=1;fxText(m.x,m.y-m.hh-20,'Giận dữ!','#ff6a4a')}
  if(tgt&&m.crush){hurtHero(tgt,1e9);fxBoom(tgt.x,tgt.y-30,50,'#9fd8ff');shake(.2);m.x-=m.spd*k*CW*dt}
  else if(tgt&&m.role==='ladder'&&tgt.def.arch.k==='wall'&&!m.air){m.x-=CW*.95;m.air=.4;fxText(m.x,m.y-m.hh-20,'Bắc thang!','#fff')}
  else if(tgt&&m.jump&&!m.air&&!tgt.def.tall){m.jump=false;if(m.role==='pole'||m.role==='dolphin'||m.role==='ladder')m.spd=m.after||m.spd;m.x-=CW*.95;m.air=.4;fxText(m.x,m.y-m.hh-20,'Nhảy!','#fff')}
  else if(tgt&&tgt.def.arch.k==='hypno'&&!(tgt.def.sl&&isDay()&&!tgt.awake)&&!m.boss&&m.role!=='giant'){m.hyp=1;m.dir=1;m.crush=false;removeHero(tgt);fxText(m.x,m.y-m.hh-20,'Bị thôi miên!','#e08aff')}
  else if(tgt){m.atk+=dt;m.eT=(m.eT||0)+(k===0?0:dt);const bi=(EAT[m.role]||1)*(m.rage?.6:1);if(m.eT>=bi){m.eT-=bi;hurtHero(tgt,m.dmg*bi);if(tgt.def.arch.k==='garlic'&&B.H.includes(tgt)&&!m.boss&&m.role!=='giant'){const opts=[m.r-1,m.r+1].filter(rr=>B.P.rows.includes(rr)&&(WATERR.includes(m.role)?B.P.water.includes(rr):!B.P.water.includes(rr)));if(opts.length){m.r=opts[Math.floor(Math.random()*opts.length)];m.y=rowY(m.r)+CH-8;fxText(m.x,m.y-m.hh-20,'Hôi quá!','#d8ffb0')}}}}
  else{m.atk=0;if(m.boss&&m.hp<m.max*.5)m.rage=1;m.x+=dr*m.spd*(m.rage&&m.boss?1.4:1)*(m.charge>0?3:1)*k*CW*dt}
  if(m.air){m.air-=dt}
  if(m.pogo&&!m.jump&&!m.air){m.pj=(m.pj||0)+dt;if(m.pj>.9){m.jump=true;m.pj=0}}
  if(m.dir!==1&&m.x<BX-6){if(B.guard[m.r]){B.guard[m.r]=false;B.guardUsed++;B.fx.push({k:'guard',r:m.r,x:BX-34,l:2.4,m:2.4});shake(.3)}else if(!B.fx.some(f=>f.k==='guard'&&f.r===m.r))lose()}}
 B.M=B.M.filter(m=>m.dead!==undefined?(m.dead===0||m.dead>0):true);
 for(const g of B.fx.filter(f=>f.k==='guard')){const x0=g.x;g.x+=dt*560;for(const q of B.M)if(q.r===g.r&&!q.dead&&q.x>x0-50&&q.x<g.x+50){q.dead=.5;q.hp=0;B.kills++;fxBoom(q.x,q.y-30,46,'#e8e0c0');if(q.boss)drop(q.x,q.y-20,100)}}
 for(const st of B.sticks){const m=B.M.find(m=>!m.dead&&m.r===st.r&&Math.abs(m.x-st.x)<34);if(m){st.used=1;if(m.boss)hurt(m,m.max*.2);else hurt(m,99999);fxBoom(st.x,st.y-20,50,'#c89a50');fxText(st.x,st.y-60,'Bụp!','#ffd54a');shake(.2)}}
 B.sticks=B.sticks.filter(q=>!q.used);
 for(const f of B.fx)f.l-=dt;B.fx=B.fx.filter(f=>f.l>0);
 for(const tx of B.tx){tx.l-=dt;tx.y-=26*dt}B.tx=B.tx.filter(x=>x.l>0);
 if(B.shk)B.shk=Math.max(0,B.shk-dt);
 /* thắng */
 if(B.evi>=P.ev.length&&B.bossDone&&!B.M.some(m=>!m.dead||m.dead>0)&&!B.over)win()}
function explode(h,dmg,rad,col){const cx0=h.x;
 for(const m of B.M)if(!m.dead&&Math.abs(m.r-h.r)<=Math.ceil(rad)&&Math.abs(m.x-cx0)<=(rad+.5)*CW)hurt(m,dmg);
 fxBoom(h.x,h.y-30,(rad+.6)*CW,col);shake(.35);removeHero(h)}
const METAL=['bucket','door','football','ladder','pogo','jackbox','digger'];
function heroTick(h,dt){const d=h.def,A=d.arch.k;if(h.stun>0){h.stun-=dt;return}if(h.atk>0)h.atk-=dt;if(h.hit>0)h.hit-=dt;
 if(d.sl&&isDay()&&!h.awake){h.zz=true;return}h.zz=false;h.t+=dt*h.haste;h.age=(h.age||0)+dt;
 const R0=BX+COLS*CW+30,rg=(d.range||99)*CW+CW*.5;
 const seen=(r,back)=>B.M.some(m=>!m.dead&&!m.under&&m.r===r&&m.role!=='bungee'&&(!m.fly||d.air)&&(back?m.x<h.x-6:(m.x>h.x-10&&m.x<R0&&m.x-h.x<=rg)));
 const fireAt=(r,dmg,col,extra,dirn)=>{const v=((HX[A]||{}).pv||420)*(dirn||1);B.pr.push(Object.assign({r,x:h.x+20*(dirn||1),y:rowY(r)+CH-44,y0:rowY(r)+CH-44,v,dmg,col,life:d.range?(rg/Math.abs(v)+.2):4,tr:[],air:d.air},extra||{}))};
 const hitRow=(r,dm,x0,x1,sl)=>{for(const m of B.M)if(!m.dead&&!m.under&&m.r===r&&m.role!=='bungee'&&m.x>x0&&m.x<x1)hurt(m,dm,sl)};
 if(A==='gold'){if(d.grow&&!h.big&&h.age>d.grow){h.big=1;h.amt=Math.round(h.amt*25/15);fxText(h.x,h.y-60,'Lớn lên!','#ffe08a')}
  if(h.t>=d.every){h.t=0;h.atk=.3;drop(h.x+(Math.random()*30-15),h.y-30,h.amt,false,d.coin)}}
 else if(A==='archer'||A==='ice'){
  if(d.hide){const near=B.M.some(m=>!m.dead&&m.r===h.r&&m.x>h.x&&m.x-h.x<d.hide*CW);h.hid=near;if(near)return}
  const fr=seen(h.r),bk=d.back&&seen(h.r,true);
  if((fr||bk)&&h.t>=d.rate){h.t=0;h.atk=.35;const ex=d.slow?{slow:d.slow,slowT:d.slowT,k:'ice'}:{k:'pea'};const col=d.slow?'#7fd3ff':'#8be04a';
   if(fr)fireAt(h.r,h.dmg,col,ex);if(bk){fireAt(h.r,h.dmg,col,Object.assign({},ex),-1);fireAt(h.r,h.dmg,col,Object.assign({x:h.x-34},ex),-1)}}}
 else if(A==='multi'){const rows=d.lanes>1?[h.r-1,h.r,h.r+1].filter(r=>B.P.rows.includes(r)):[h.r];
  const any=rows.some(r=>seen(r));
  if(h.shots>0){h.sq-=dt;if(h.sq<=0){h.shots--;h.sq=.14;h.atk=.2;rows.forEach(r=>fireAt(r,h.dmg,'#8be04a',{k:'pea'}))}}
  else if(any&&h.t>=d.rate){h.t=0;h.shots=d.shots;h.sq=0}}
 else if(A==='fume'){const rows=d.wide?[h.r-1,h.r,h.r+1].filter(r=>B.P.rows.includes(r)):[h.r];
  if(rows.some(r=>seen(r))&&h.t>=d.rate){h.t=0;h.atk=.4;rows.forEach(r=>hitRow(r,h.dmg,h.x-(d.wide?CW*1.4:10),h.x+rg));fxBoom(h.x+(d.wide?0:rg/2),h.y-30,d.wide?CW*1.3:rg/2,'#c9a6ff')}}
 else if(A==='lob'){let best=null;for(const m of B.M)if(!m.dead&&!m.under&&!m.fly&&m.r===h.r&&m.x>h.x-10&&m.x<R0&&m.role!=='bungee'&&(!best||m.x<best.x))best=m;
  if(best&&h.t>=d.rate){h.t=0;h.atk=.45;fireAt(h.r,h.dmg,d.splash?(d.slow?'#bfe8d0':'#5ab04a'):d.butter?'#ffe45a':'#8bd04a',{k:'lob',lob:1,v:300,sp:d.splash?Math.round(d.splash*(h.dmg/d.dmg)):0,slow:d.slow,slowT:d.slowT,butter:d.butter,life:5})}}
 else if(A==='chomp'){if(h.chewT>0){h.chewT-=dt;h.atk=0;return}
  const m=B.M.find(m=>!m.dead&&!m.under&&!m.fly&&m.r===h.r&&!m.boss&&m.role!=='giant'&&m.role!=='bungee'&&m.x>h.x-CW*.3&&m.x<h.x+CW*1.3);
  if(m){hurt(m,1e9);h.atk=.5;h.chewT=d.chew;fxText(h.x,h.y-70,'Ngoạm!','#ff9ad8')}}
 else if(A==='bomb'){h.fuse-=dt;h.atk=.2;if(h.fuse<=0)explode(h,h.dmg,d.rad,d.rad>2?'#8a3aff':'#ff5a4a')}
 else if(A==='jala'){h.fuse-=dt;h.atk=.2;if(h.fuse<=0){hitRow(h.r,h.dmg,-999,9999);for(let c=0;c<COLS;c++)fxBoom(cellX(c)+CW/2,h.y-30,50,'#ff6a1a');shake(.3);removeHero(h)}}
 else if(A==='freeze'){h.fuse-=dt;h.atk=.2;if(h.fuse<=0){B.freezeT=Math.max(B.freezeT,d.freeze);for(const m of B.M)if(!m.dead&&m.x<R0)hurt(m,h.dmg);fxBoom(h.x,h.y-30,W,'#9fe0ff');shake(.2);removeHero(h)}}
 else if(A==='mine'){if(!h.armed&&h.t>=d.arm){h.armed=true;h.t=0;fxText(h.x,h.y-50,'Sẵn sàng!','#c8b8ff')}}
 else if(A==='squash'){if(h.sqT>0){h.sqT-=dt;h.jmp=Math.sin((1-h.sqT/.45)*3.14)*60;if(h.sqT<=0){h.jmp=0;hitRow(h.r,h.dmg,h.x-CW*.7,h.x+CW*.7);fxBoom(h.x,h.y-20,CW*.8,'#c8e870');shake(.25);removeHero(h)}return}
  const m=B.M.filter(m=>!m.dead&&!m.under&&!m.fly&&m.r===h.r&&m.role!=='bungee'&&m.x>h.x-CW*.4&&m.x<h.x+CW*1.4).sort((a,b)=>a.x-b.x)[0];
  if(m){h.sqT=.45;h.x=Math.max(h.x,Math.min(m.x,h.x+CW))}}
 else if(A==='kelp'){const m=B.M.find(m=>!m.dead&&m.r===h.r&&!m.boss&&m.role!=='giant'&&!m.fly&&Math.abs(m.x-h.x)<CW*.95);if(m){hurt(m,1e9);fxText(m.x,m.y-60,'Kéo xuống!','#6ad0ff');fxBoom(m.x,m.y-10,50,'#4aa0e0');removeHero(h)}}
 else if(A==='blover'){h.fuse-=dt;h.atk=.3;if(h.fuse<=0){let n=0;for(const m of B.M)if(!m.dead&&m.role==='balloon'){hurt(m,1e9);n++}fxText(h.x,h.y-60,n?'Thổi bay!':'Hù!','#b8ffb0');fxBoom(h.x,h.y-30,W,'#d8ffe0');removeHero(h)}}
 else if(A==='star'){const any=[h.r-1,h.r,h.r+1].some(r=>seen(r)||seen(r,true));if(any&&h.t>=d.rate){h.t=0;h.atk=.35;const mk=(r,dn)=>B.P.rows.includes(r)&&fireAt(r,h.dmg,'#ffe45a',{k:'pea'},dn);mk(h.r,1);mk(h.r-1,1);mk(h.r+1,1);mk(h.r,-1)}}
 else if(A==='cat'){let best=null;for(const m of B.M)if(!m.dead&&!m.under&&!m.hyp&&m.role!=='bungee'&&m.x>h.x&&m.x<R0&&(!best||m.x<best.x))best=m;if(best&&h.t>=d.rate){h.t=0;h.atk=.35;fireAt(best.r,h.dmg,'#d8a0ff',{k:'pea',air:1})}}
 else if(A==='gmag'){if(h.t>=d.every){const g=B.dr.filter(x=>!x.vy&&!x.dead);if(g.length){h.t=0;h.atk=.4;for(const x of g){if(x.coin){if(!test()){S().coins+=x.amt;save()}}else B.gold+=x.amt;x.dead=1;fxText(x.x,x.y-16,'+'+x.amt,x.coin?'#ffe08a':'#ffd54a')}}}}
 else if(A==='cob'){if(h.t>=d.every){const al=B.M.filter(m=>!m.dead&&!m.hyp&&m.x<R0&&m.role!=='bungee').sort((a,b)=>b.hp+b.arm-a.hp-a.arm);const m=al[0];if(m){h.t=0;h.atk=.6;for(const q of B.M)if(!q.dead&&Math.abs(q.r-m.r)<=1&&Math.abs(q.x-m.x)<d.rad*CW)hurt(q,h.dmg);fxBoom(m.x,m.y-30,d.rad*CW,'#ffd54a');shake(.3);fxText(h.x,h.y-70,'Bùm!','#ffd54a')}}}
 else if(A==='magnet'){if(h.t>=d.every){const m=B.M.filter(m=>!m.dead&&METAL.includes(m.role)&&(m.arm>0||m.role==='pogo'||m.role==='jackbox')&&Math.abs(m.x-h.x)<5.5*CW&&Math.abs(m.r-h.r)<=2).sort((a,b)=>Math.abs(a.x-h.x)-Math.abs(b.x-h.x))[0];
   if(m){h.t=0;h.atk=.4;if(m.arm>0){m.arm=0;m.armBroke=1;if(m.after&&m.role!=='pole')m.spd=m.after}if(m.role==='pogo'){m.pogo=false;m.jump=false}if(m.role==='jackbox')m.fuse=1e9;fxText(m.x,m.y-m.hh-24,'Hút sắt!','#cfd8ff');B.fx.push({k:'bolt',x:m.x,y:m.y-20,l:.3,m:.3})}}}}

/* ---- thua / thắng ---- */
function lose(){if(B.over)return;B.over='lose';overlay(false)}
function win(){if(B.over)return;B.over='win';
 const n=B.n,s=S();let stars=B.guardUsed===0?(B.lost<=3?3:2):1;
 const left=Object.keys(B.guard).filter(r=>B.guard[r]).map(Number),bonus=test()?0:left.length*40;
 let coins=20+n*6+stars*10,first=n>s.best;
 if(!first)coins=Math.round(coins*.5);
 coins+=bonus;
 if(!test()){s.coins+=coins;if(first)s.best=Math.max(s.best,n);s.stars[n]=Math.max(s.stars[n]||0,stars);save()}else coins=0;
 if(bonus)B.winFx={t0:now(),it:left.map((r,i)=>({r,d:.3+i*.3})),bonus,got:0,pulse:0};
 overlay(true,coins,stars,first,bonus,bonus?900+left.length*300+1900:900)}
function overlay(ok,coins,stars,first,bonus,delay){setTimeout(()=>{
 const n=B.n,o=el('div','ov'),d=el('div','dlg');o._nb=1;d.style.cssText+=';width:560px;text-align:center';
 d.innerHTML=ok?'<div style="font-size:34px;font-weight:800;color:#ffd54a">🏆 Chiến thắng!</div><div style="font-size:30px;margin:8px 0">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div><div>'+(test()?'Chế độ test: không nhận xu':'Thưởng: '+XU(coins)+(first?'':' (đánh lại)')+(bonus?'<div style="font-size:16px;color:#bcd">gồm +'+bonus+' xu từ xe cỏ còn lại</div>':''))+'</div>':'<div style="font-size:34px;font-weight:800;color:#ff8a8a">💀 Quái vật đã tràn vào!</div><div style="margin:8px 0">Thử đổi đội hình hoặc nâng cấp anh hùng nhé.</div>';
 const r=el('div','row');r.style.cssText='justify-content:center;margin-top:14px;flex-wrap:wrap';
 const mk=(t,c,f)=>{const b=el('button','b '+c,t);b.onclick=()=>{o.remove();f()};r.append(b)};
 mk('Chọn màn','k',()=>{const w=B;stopLoop();levelMap()});
 if(ok){if(n<50)mk('Màn tiếp ▶','g',()=>{stopLoop();const nx=n+1;if(lvOpen(nx))pre(nx);else levelMap()});
  else mk('Kết thúc 🎉','g',()=>{stopLoop();story(4,'outro',mainMenu)})}
 else mk('Chơi lại','g',()=>{o.remove();ui.append(o);msgBox('Chơi lại màn '+n+'?',[['Không',null,'k'],['Chơi lại',()=>{const dk=B.deck;stopLoop();startBattle(n,dk)},'g']])});
 d.append(r);o.append(d);ui.append(o);
 if(ok&&n%10===0&&n<50&&!test()&&!S().story['o'+(n/10-1)]){S().story['o'+(n/10-1)]=1;save();const ci=n/10-1;o.remove();story(ci,'outro',()=>{ui.append(o)})}},delay||900)}
function pauseMenu(){if(!B||B.over)return;B.paused=true;const o=el('div','ov'),d=el('div','dlg');o._close=()=>{o.remove();B.paused=false};d.style.width='420px';d.style.textAlign='center';d.innerHTML='<div style="font-size:28px;font-weight:800;margin-bottom:10px">Tạm dừng</div>';
 const r=el('div');r.style.cssText='display:flex;flex-direction:column;gap:10px';
 const mk=(t,c,f)=>{const b=el('button','b '+c,t);b.onclick=()=>{o.remove();f()};r.append(b)};
 mk('▶ Tiếp tục','g',()=>{B.paused=false});mk('↻ Chơi lại màn này','',()=>msgBox('Chơi lại màn này từ đầu?<br><span style="font-size:16px;color:#bcd">Trận đang chơi sẽ mất.</span>',[['Không',()=>{B.paused=false},'k'],['Chơi lại',()=>{const dk=B.deck,n=B.n;stopLoop();startBattle(n,dk)},'g']]));mk('Thoát ra chọn màn','k',()=>msgBox('Thoát ra chọn màn?<br><span style="font-size:16px;color:#bcd">Trận đang chơi sẽ mất.</span>',[['Không',()=>{B.paused=false},'k'],['Thoát',()=>{stopLoop();levelMap()},'r']]));
 d.append(r);o.append(d);ui.append(o)}

/* ===================== VẼ TRẬN ===================== */
function bgCacheST(){const C=B.P.ch,T=ST.TILES[C%ST.TILES.length],c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 g.fillStyle='#3a4a2a';g.fillRect(0,0,W,H);ST.drawSky(g,T.sky,W,BY+6,T.flip);
 for(let ro=0;ro<5;ro++)for(let co=0;co<COLS;co++){const on=B.P.rows.includes(ro),wt=on&&B.P.water.includes(ro),x=BX+co*CW,y=BY+ro*CH;
  if(wt){ST.water(g,x,y,CW,CH);g.fillStyle='#ffffff18';g.fillRect(x+10,y+8+(co%2)*4,18,3);continue}
  ST.drawTile(g,T.t[(ro+co)%T.t.length],x,y,CW,CH);
  if(!on){g.fillStyle='#00000066';g.fillRect(x,y,CW,CH)}else{g.fillStyle=(ro+co)%2?'#00000026':'#ffffff10';g.fillRect(x,y,CW,CH);g.strokeStyle='#00000018';g.lineWidth=1;g.strokeRect(x+.5,y+.5,CW-1,CH-1)}}
 {const r=ST.IDX[T.d];if(r)ST.drawSky(g,T.d,W,H-(BY+CH*5)+2,T.flip,BY+CH*5-2)}
 const night=C===1||C===3;
 if(night){g.fillStyle='#0a1650';g.globalAlpha=.42;g.fillRect(0,0,W,H);g.globalAlpha=1}
 if(T.tint){g.fillStyle=T.tint;g.globalAlpha=.2;g.fillRect(0,0,W,H);g.globalAlpha=1}
 g.fillStyle='#00000040';g.fillRect(0,BY,BX,CH*5);g.fillStyle='#8a6a40';g.fillRect(BX-8,BY,8,CH*5);
 g.fillStyle='#0002';g.fillRect(BX+COLS*CW,BY,W-BX-COLS*CW,CH*5);
 return B.bg=c}
function bgCache(){if(B.bg)return B.bg;if(window.ST&&ST.ok())return bgCacheST();const C=CHAP[B.P.ch],c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 const night=B.P.ch===1||B.P.ch===3;const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,night?'#070b24':C.sky[0]);gr.addColorStop(1,night?'#26346a':C.sky[1]);g.fillStyle=gr;g.fillRect(0,0,W,H);
 if(night){const q=rng(B.P.ch*13+1);g.fillStyle='#fff';for(let i=0;i<70;i++){g.globalAlpha=.4+q()*.6;g.fillRect(q()*W,q()*(BY-6),q()<.2?3:2,q()<.2?3:2)}g.globalAlpha=1;g.fillStyle='#f4ecc0';g.beginPath();g.arc(W-110,52,26,0,7);g.fill();g.fillStyle='#26346a';g.beginPath();g.arc(W-98,46,23,0,7);g.fill()}
 const r=rng(B.P.ch*77+5);g.fillStyle='#ffffff55';for(let i=0;i<7;i++){const x=r()*W,y=20+r()*90;g.beginPath();g.ellipse(x,y,50+r()*40,14+r()*8,0,0,7);g.fill()}
 g.fillStyle='#0003';for(let i=0;i<6;i++){const x=i*190+r()*40,h2=60+r()*70;g.beginPath();g.moveTo(x-110,BY);g.lineTo(x,BY-h2);g.lineTo(x+110,BY);g.fill()}
 g.fillStyle=C.ln[0];g.fillRect(0,BY-4,W,H-BY+4);
 g.imageSmoothingEnabled=false;
 for(let ro=0;ro<5;ro++)for(let co=0;co<COLS;co++){const on=B.P.rows.includes(ro),wt=on&&B.P.water.includes(ro),x=BX+co*CW,y=BY+ro*CH,lt=(ro+co)%2===0;
  if(!on){g.fillStyle='#00000055';g.fillRect(x,y,CW,CH);continue}
  if(wt){g.fillStyle=lt?'#3a92e4':'#2f80d2';g.fillRect(x,y,CW,CH);g.strokeStyle=lt?'#ffffff55':'#ffffff3a';g.lineWidth=2;
   for(let k=0;k<3;k++){const yy=y+14+k*26+(co%2)*6;g.beginPath();for(let xx=0;xx<=CW;xx+=4){const q=yy+Math.sin((xx+co*31+k*17)/9)*3;xx?g.lineTo(x+xx,q):g.moveTo(x,q)}g.stroke()}
   g.fillStyle='#ffffff22';g.fillRect(x+10,y+8,18,3);g.fillRect(x+CW-34,y+CH-20,22,3)}
  else{g.fillStyle=C.ln[(ro+co)%2];g.fillRect(x,y,CW,CH);
   if(TILE){g.save();g.beginPath();g.rect(x,y,CW,CH);g.clip();g.globalAlpha=.5;for(let yy=0;yy<CH;yy+=64)for(let xx=0;xx<CW;xx+=64)g.drawImage(TILE,32,276,32,32,x+xx,y+yy,64,64);g.restore()}
   g.fillStyle=lt?'#ffffff14':'#00000024';g.fillRect(x,y,CW,CH)}
  g.strokeStyle='#00000030';g.lineWidth=1;g.strokeRect(x+.5,y+.5,CW-1,CH-1);g.fillStyle='#0001';g.fillRect(x,y+CH-4,CW,4)}
 if(night){g.fillStyle='#0a1650';g.globalAlpha=.42;g.fillRect(0,BY-4,W,H-BY+4);g.globalAlpha=1}
 g.fillStyle='#00000040';g.fillRect(0,BY,BX,CH*5);g.fillStyle='#8a6a40';g.fillRect(BX-8,BY,8,CH*5);
 g.fillStyle='#0002';g.fillRect(BX+COLS*CW,BY,W-BX-COLS*CW,CH*5);
 return B.bg=c}
function bar(g,x,y,w,v,col,a){g.globalAlpha=a;g.fillStyle='#000c';g.fillRect(x-1,y-1,w+2,10);g.fillStyle=col;g.fillRect(x,y,w*clamp(v,0,1),8);g.globalAlpha=1}
/* thanh máu + thanh sát thương trên đầu: hiện khi chạm / bị đánh / đang đánh rồi mờ dần */
function bars(g0,e,x,y,hp,max,dmg,dmax,t,arm,armMax){const g=B.gb||g0;const a0=(t*1000-0)||0;const age=now()-(e.showT||0);if(age>2600||!e.showT)return;const a=age<1800?1:1-(age-1800)/800;
 const w=68;if(armMax>0&&arm>0)bar(g,x-w/2,y-11,w,arm/armMax,'#9fb4c8',a);bar(g,x-w/2,y,w,hp/max,hp/max>.5?'#4cd964':hp/max>.25?'#ffcc00':'#ff3b30',a);
 g.globalAlpha=a;g.fillStyle='#fff';g.font='bold 13px system-ui';g.textAlign='center';g.strokeStyle='#000';g.lineWidth=3;const tt=Math.max(0,Math.ceil(hp));g.strokeText(tt,x,y-4);g.fillText(tt,x,y-4);g.globalAlpha=1;g.textAlign='left'}
function drawGem(g,x,y,r,t){const w=r*.8,pulse=.55+.45*Math.sin(t*6+x);
 g.save();g.translate(x,y);g.shadowColor='#ffe27a';g.shadowBlur=14*pulse;
 const P=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0]*w,q[1]*r):g.moveTo(q[0]*w,q[1]*r));g.closePath();g.fill()};
 P([[0,-1],[1,-.3],[.75,1],[-.75,1],[-1,-.3]],'#b87800');g.shadowBlur=0;
 P([[0,-.88],[.88,-.28],[.66,.88],[-.66,.88],[-.88,-.28]],'#ffd54a');
 P([[0,-.88],[.88,-.28],[0,-.1]],'#fff3a8');P([[-.88,-.28],[0,-.1],[-.66,.88]],'#ffe27a');P([[.88,-.28],[0,-.1],[.66,.88]],'#e0a018');P([[0,-.1],[-.66,.88],[.66,.88]],'#f2bd2e');
 g.restore()}
function rr(g,x,y,w,h,r){g.beginPath();r=Math.min(r,w/2,h/2);g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function drawCoin(g,x,y,r,sx){g.save();g.translate(x,y);g.scale(sx==null?1:sx,1);const gr=g.createRadialGradient(-r*.3,-r*.3,1,0,0,r);gr.addColorStop(0,'#fff');gr.addColorStop(.45,'#dfe3f0');gr.addColorStop(1,'#8f99b8');g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.strokeStyle='#5a6384';g.lineWidth=2.5;g.stroke();g.strokeStyle='#aab2cc';g.lineWidth=1.5;g.beginPath();g.arc(0,0,r*.7,0,7);g.stroke();g.restore()}
function drawBag(g,x,y,k){const sc=1+k*.25;g.save();g.translate(x,y);g.scale(sc,sc);g.fillStyle='#0003';g.beginPath();g.ellipse(0,26,24,6,0,0,7);g.fill();
 g.fillStyle='#8a5a28';g.beginPath();g.moveTo(-8,-20);g.quadraticCurveTo(-30,0,-24,22);g.quadraticCurveTo(0,32,24,22);g.quadraticCurveTo(30,0,8,-20);g.closePath();g.fill();g.fillStyle='#a8743a';g.beginPath();g.ellipse(-8,4,8,14,.3,0,7);g.fill();
 g.fillStyle='#c93a2a';g.fillRect(-12,-22,24,6);g.fillStyle='#8a5a28';g.beginPath();g.moveTo(-12,-22);g.lineTo(-18,-34);g.lineTo(-6,-26);g.lineTo(0,-36);g.lineTo(6,-26);g.lineTo(18,-34);g.lineTo(12,-22);g.closePath();g.fill();
 drawCoin(g,0,4,11,1);g.restore()}
function drawWinFx(g,t){const F=B.winFx,tt=(now()-F.t0)/1000,bx=W-64,by=58,pk=F.pulse?Math.max(0,1-(now()-F.pulse)/250):0;
 drawBag(g,bx,by,pk);
 for(const it of F.it){const a=tt-it.d,x0=BX-34,y0=rowY(it.r)+CH-8;
  if(a<0){drawMower(g,x0,y0,t,false);continue}
  if(a<.45){const k=a/.45;g.save();g.translate(x0,y0);g.scale(1-k*.85,1-k*.85);g.translate(-x0,-y0);drawMower(g,x0,y0,t,false);g.restore();g.globalAlpha=k;drawCoin(g,x0,y0-18,6+k*12,1);g.globalAlpha=1;if(k>.7){g.fillStyle='#ffffffaa';g.beginPath();g.arc(x0,y0-18,26*(k-.7)/.3,0,7);g.fill()}}
  else if(a<1.45){const k=(a-.45)/1,e=k*k*(3-2*k),sx0=x0,sy0=y0-18;const x=sx0+(bx-sx0)*e,y=sy0+(by-sy0)*e-Math.sin(k*3.1416)*90;
   g.globalAlpha=.35;drawCoin(g,sx0+(bx-sx0)*Math.max(0,e-.08),sy0+(by-sy0)*Math.max(0,e-.08)-Math.sin(Math.max(0,k-.08)*3.1416)*90,14,1);g.globalAlpha=1;drawCoin(g,x,y,18,Math.cos(a*16))}
  else if(!it.done){it.done=1;F.got+=40;F.pulse=now();fxText(bx,by+44,'+40 xu','#e8ecff')}}
 g.fillStyle='#fff';g.font='bold 18px system-ui';g.textAlign='center';g.strokeStyle='#000';g.lineWidth=4;g.strokeText('+'+F.got+' xu',bx,by+66);g.fillText('+'+F.got+' xu',bx,by+66);g.textAlign='left'}
function drawStick(g,x,y,t){g.save();g.translate(x,y);g.fillStyle='#0004';g.beginPath();g.ellipse(0,2,26,5,0,0,7);g.fill();g.rotate(-.08);g.fillStyle='#8a5a28';g.fillRect(-26,-8,50,6);g.fillStyle='#b07a3a';g.fillRect(-26,-8,50,2);g.fillStyle='#caa070';for(let i=0;i<4;i++)g.fillRect(14+i*0-0,-8,0,0);g.fillStyle='#d8dde8';for(let i=0;i<4;i++){g.fillRect(14+i*4,-18+(i%2)*2,3,12)}g.fillStyle='#9aa2b8';g.fillRect(12,-9,18,4);g.restore()}
function drawBoat(g,x,y,t,run){const bob=Math.sin(t*(run?18:3))*(run?2:1.5);g.save();g.translate(x,y-8+bob);
 g.fillStyle='#ffffff55';g.beginPath();g.ellipse(0,6,36,7,0,0,7);g.fill();
 g.fillStyle='#7a4a1c';g.beginPath();g.moveTo(-34,-14);g.lineTo(34,-14);g.lineTo(24,8);g.lineTo(-24,8);g.closePath();g.fill();
 g.fillStyle='#a8692c';g.fillRect(-30,-14,60,5);g.fillStyle='#5a3410';g.fillRect(-26,-2,52,3);
 g.fillStyle='#ffd54a';g.fillRect(-4,-24,8,10);g.fillStyle='#e8eaf0';g.beginPath();g.moveTo(34,-14);g.lineTo(48,-16);g.lineTo(34,-6);g.fill();
 g.fillStyle='#d9342b';g.fillRect(-10,-40,3,26);g.beginPath();g.moveTo(-7,-40);g.lineTo(14,-33);g.lineTo(-7,-26);g.fill();g.restore()}
function drawRiver(g,t){for(const r of B.P.water){const y0=rowY(r)+CH/2,x0=BX-8,x1=BX+COLS*CW+8,hh=CH*.36;
  const cy=x=>y0+Math.sin(x/85+t*.7)*14+Math.sin(x/37-t*1.1)*4,hw=x=>hh+Math.sin(x/61+t*.5)*7;
  g.save();g.beginPath();g.rect(BX,rowY(r),COLS*CW,CH);g.clip();
  const path=()=>{g.beginPath();for(let x=x0;x<=x1;x+=6)x===x0?g.moveTo(x,cy(x)-hw(x)):g.lineTo(x,cy(x)-hw(x));for(let x=x1;x>=x0;x-=6)g.lineTo(x,cy(x)+hw(x));g.closePath()};
  path();g.fillStyle='#e8d49a';g.lineWidth=14;g.strokeStyle='#e8d49a';g.stroke();
  path();const gr=g.createLinearGradient(0,y0-hh,0,y0+hh);gr.addColorStop(0,'#58b0f0');gr.addColorStop(1,'#2a78cc');g.fillStyle=gr;g.fill();g.lineWidth=3;g.strokeStyle='#ffffff90';g.stroke();
  g.strokeStyle='#ffffff66';g.lineWidth=2;for(let k=-1;k<=1;k++){g.beginPath();for(let x=x0;x<=x1;x+=6){const q=cy(x)+k*hh*.45+Math.sin(x/14+t*3+k*2)*2;x===x0?g.moveTo(x,q):g.lineTo(x,q)}g.stroke()}
  g.restore()}}
function drawMower(g,x,y,t,run,boat){if(boat)return drawBoat(g,x,y,t,run);const bob=run?Math.sin(t*50)*1.5:0;g.save();g.translate(x,y+bob);
 g.fillStyle='#0004';g.beginPath();g.ellipse(0,0,30,6,0,0,7);g.fill();
 g.fillStyle='#8a8f99';g.fillRect(-30,-30,6,3);g.fillRect(-27,-48,3,20);
 g.fillStyle='#d9342b';g.fillRect(-22,-34,46,22);g.fillStyle='#ef5a50';g.fillRect(-22,-34,46,6);g.fillStyle='#7a1a14';g.fillRect(-22,-16,46,4);
 g.fillStyle='#ffd54a';g.fillRect(14,-30,8,8);
 g.fillStyle='#b9bdc8';g.fillRect(24,-26,10,16);g.fillStyle='#e8eaf0';for(let i=0;i<3;i++)g.fillRect(24,-26+i*6+(run?Math.floor(t*30)%2*2:0),10,3);
 for(const wx of [-12,14]){g.fillStyle='#222';g.beginPath();g.arc(wx,-8,9,0,7);g.fill();g.fillStyle='#aaa';g.beginPath();g.arc(wx,-8,4,0,7);g.fill();g.strokeStyle='#eee';g.lineWidth=2;const a=run?t*30:0;g.beginPath();g.moveTo(wx,-8);g.lineTo(wx+Math.cos(a)*4,-8+Math.sin(a)*4);g.stroke()}
 g.restore()}
function draw(t){const g=cx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
 if(B.shk){g.translate((Math.random()-.5)*8*B.shk,(Math.random()-.5)*8*B.shk)}
 g.drawImage(bgCache(),0,0);
 /* ô được chọn */
 if(B.sel>=0||B.shovel||B.rakeSel){g.fillStyle='#ffffff22';B.P.rows.forEach(r=>{for(let c=0;c<COLS;c++){if(!B.H.some(h=>h.r===r&&h.c===c)||B.shovel)g.fillRect(cellX(c)+2,rowY(r)+2,CW-4,CH-4)}})}
 /* lính canh cuối hàng */
 for(const q of B.sticks)drawStick(g,q.x,q.y,t);
 if(!B.winFx)for(const r of B.P.rows)if(B.guard[r])drawMower(g,BX-34,rowY(r)+CH-8,t,false,B.P.water.includes(r));
 for(const f of B.fx)if(f.k==='guard')drawMower(g,f.x,rowY(f.r)+CH-8,t,true,B.P.water.includes(f.r))
 /* thực thể theo hàng */
 const ents=[];for(const h of B.H)ents.push({y:h.y+h.c*.01+(h.def.arch.k==='pad'?-1:h.def.arch.k==='spike'?-.5:0),h});for(const m of B.M)ents.push({y:m.y+.5,m});ents.sort((a,b)=>a.y-b.y);
 for(const e of ents){if(e.h)drawHero(g,e.h,t);else drawMonster(g,e.m,t)}
 /* đạn */
 for(const p of B.pr)drawProj(g,p,t);
 /* hiệu ứng */
 for(const f of B.fx){if(f.k==='boom'){const k=1-f.l/f.m;g.globalAlpha=1-k;g.fillStyle=f.c;g.beginPath();g.arc(f.x,f.y,f.r*(.3+k*.7),0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();g.globalAlpha=1}
  else if(f.k==='bolt'){g.strokeStyle='#e8e0ff';g.lineWidth=4;g.globalAlpha=f.l/f.m;g.beginPath();let y=0,x=f.x+Math.random()*10-5;g.moveTo(x,0);while(y<f.y){y+=26;x=f.x+(Math.random()-.5)*26;g.lineTo(x,y)}g.stroke();g.globalAlpha=1}}
 /* vàng rơi */
 for(const d of B.dr){const b=Math.sin(t*5+d.x)*2,al=d.life<2?d.life/2:1;g.globalAlpha=al;drawGem(g,d.x,d.y+b,26,t);g.fillStyle='#fff';g.font='bold 15px system-ui';g.textAlign='center';g.strokeStyle='#5a3a00';g.lineWidth=3;g.strokeText(d.amt,d.x,d.y+b+30);g.fillText(d.amt,d.x,d.y+b+30);g.textAlign='left';g.globalAlpha=1}
 B.gb.setTransform(1,0,0,1,0,0);B.gb.clearRect(0,0,W,H);
 /* thanh máu / dame */
 for(const h of B.H)bars(g,h,h.x,h.y-134,h.hp,h.max,h.dmg||h.amt||h.heal,Math.max(h.dmg||0,h.amt||0,h.heal||0,1)*1.0,t);
 for(const m of B.M)if(!m.dead)bars(g,m,m.x,m.y-m.hh-12+(m.air?-Math.sin((1-m.air/.4)*3.14)*40:0),m.hp,m.max,m.dmg,m.dmg*1.2,t,m.arm,m.armMax);
 for(const x of B.tx){g.globalAlpha=Math.min(1,x.l*2);g.fillStyle=x.c;g.font='bold 15px system-ui';g.textAlign='center';g.strokeStyle='#000';g.lineWidth=3;g.strokeText(x.t,x.x,x.y);g.fillText(x.t,x.x,x.y);g.textAlign='left';g.globalAlpha=1}
 /* tiến độ đợt quái: chạy theo số quái đã xuất hiện, không chạy theo thời gian */
 {const P=B.P,tot=P.ev.length+(P.boss?1:0),sp=B.evi+(P.boss&&B.bossDone?1:0);B.progV+=(sp/tot-B.progV)*.1;
  const pw=380,ph=14,px=W/2-pw/2+50,py=H-26;
  g.fillStyle='#fff';g.font='bold 14px system-ui';g.textBaseline='middle';g.strokeStyle='#000';g.lineWidth=3;g.textAlign='right';g.strokeText('Màn '+B.n,px-14,py+ph/2);g.fillText('Màn '+B.n,px-14,py+ph/2);
  const stb=window.ST&&ST.ok();
  if(stb){ST.bar(g,px,py,pw,ph+4,Math.max(.02,B.progV),B.progV>.8,t)}else{
  rr(g,px-4,py-4,pw+8,ph+8,11);g.fillStyle='#0b1230dd';g.fill();g.strokeStyle='#5b78d0';g.lineWidth=2;g.stroke();
  if(B.progV>.004){const fw=Math.max(ph,pw*B.progV);const gr=g.createLinearGradient(px,0,px+pw,0);gr.addColorStop(0,'#4fd0ff');gr.addColorStop(.7,'#8a6bff');gr.addColorStop(1,'#ff6a6a');rr(g,px,py,fw,ph,7);g.fillStyle=gr;g.fill();g.fillStyle='#ffffff40';rr(g,px+2,py+2,Math.max(0,fw-4),4,2);g.fill()}
  }
  for(let w=1;w<P.waves;w++){const ix=P.ev.findIndex(e=>e.wave===w);if(ix<0)continue;const fx=px+pw*ix/tot,last=w===P.waves-1;g.strokeStyle=last?'#ff6a5a':'#fff';g.lineWidth=2;g.beginPath();g.moveTo(fx,py+ph+3);g.lineTo(fx,py-12);g.stroke();g.fillStyle=last?'#ff3b30':'#ffd54a';g.beginPath();g.moveTo(fx,py-12);g.lineTo(fx+11,py-8);g.lineTo(fx,py-4);g.fill()}
  g.font='20px system-ui';g.textAlign='left';g.fillStyle='#fff';if(!stb)g.fillText(P.boss?'👹':'☠',px+pw+10,py+ph/2);
  g.font='bold 12px system-ui';g.textAlign='center';g.strokeText(sp+'/'+tot,px+pw/2,py+ph/2+1);g.fillText(sp+'/'+tot,px+pw/2,py+ph/2+1);g.textAlign='left';g.textBaseline='alphabetic'}
 if(B.winFx)drawWinFx(g,t);
 if(B.banner&&now()<B.bannerT){const a=Math.min(1,(B.bannerT-now())/400);g.globalAlpha=a;g.fillStyle='#000a';g.fillRect(0,H/2-34,W,56);g.fillStyle=B.banner.c;g.font='bold 28px system-ui';g.textAlign='center';g.fillText(B.banner.t,W/2,H/2+4);g.textAlign='left';g.globalAlpha=1}}
function drawProj(g,p,t){g.save();
 if(p.k==='arrow'){g.translate(p.x,p.y);g.shadowColor=p.col;g.shadowBlur=16;
  const gr=g.createLinearGradient(-52,0,0,0);gr.addColorStop(0,p.col+'00');gr.addColorStop(1,'#fffbe0');g.fillStyle=gr;g.fillRect(-52,-3,52,6);
  g.shadowBlur=10;g.fillStyle='#fff';g.beginPath();g.moveTo(20,0);g.lineTo(2,-10);g.lineTo(5,0);g.lineTo(2,10);g.closePath();g.fill();
  g.fillStyle=p.col;g.beginPath();g.arc(-4,0,5,0,7);g.fill()}
 else if(p.k==='ice'){const tr=p.tr;for(let i=0;i<tr.length;i++){const a=i/tr.length;g.globalAlpha=a*.5;g.fillStyle='#bfeaff';g.beginPath();g.arc(tr[i].x-6,tr[i].y+Math.sin(i*2+t*20)*4,2+a*6,0,7);g.fill()}
  g.globalAlpha=1;g.translate(p.x,p.y);g.shadowColor='#7fd3ff';g.shadowBlur=22;g.rotate(t*5);
  g.strokeStyle='#e8f8ff';g.lineWidth=3;g.lineCap='round';for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-19);g.moveTo(0,-12);g.lineTo(-5,-17);g.moveTo(0,-12);g.lineTo(5,-17);g.stroke()}
  const gr=g.createRadialGradient(0,0,0,0,0,10);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#5ab8ff');g.fillStyle=gr;g.beginPath();g.arc(0,0,9,0,7);g.fill()}
 else if(p.k==='fire'){const tr=p.tr;for(let i=0;i<tr.length;i++){const a=i/tr.length;g.globalAlpha=a*.7;g.fillStyle=a>.6?'#ffb02a':'#ff4a1a';g.beginPath();g.arc(tr[i].x-8,tr[i].y+Math.sin(i*3+t*25)*5,3+a*11,0,7);g.fill()}
  g.globalAlpha=1;g.translate(p.x,p.y);g.shadowColor='#ff7a2a';g.shadowBlur=26;const fl=1+Math.sin(t*40)*.08;
  const gr=g.createRadialGradient(0,0,0,0,0,22*fl);gr.addColorStop(0,'#fffbd0');gr.addColorStop(.35,'#ffc23a');gr.addColorStop(.75,'#ff5a1a');gr.addColorStop(1,'#ff3a0000');g.fillStyle=gr;g.beginPath();g.arc(0,0,22*fl,0,7);g.fill();
  g.fillStyle='#ff8a2a';for(let i=0;i<3;i++){const a=t*14+i*2.1;g.beginPath();g.moveTo(-6,Math.sin(a)*8-3);g.lineTo(-30-Math.sin(a*1.7)*8,Math.sin(a)*10);g.lineTo(-6,Math.sin(a)*8+5);g.fill()}}
 else if(p.k==='lob'){g.shadowColor=p.col;g.shadowBlur=12;g.fillStyle=p.col;g.beginPath();g.arc(p.x,p.y,p.sp?17:12,0,7);g.fill();g.fillStyle='#ffffff55';g.beginPath();g.arc(p.x-4,p.y-4,5,0,7);g.fill();g.fillStyle='#0004';g.beginPath();g.ellipse(p.x,p.y0+40,10,4,0,0,7);g.fill()}
 else{const tr=p.tr;for(let i=0;i<tr.length;i++){g.globalAlpha=i/tr.length*.4;g.fillStyle=p.col;g.beginPath();g.arc(tr[i].x,tr[i].y,6,0,7);g.fill()}g.globalAlpha=1;g.shadowColor=p.col;g.shadowBlur=14;g.fillStyle=p.col;g.beginPath();g.arc(p.x,p.y,10,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(p.x,p.y,4,0,7);g.fill()}
 g.restore()}
function whaleId(){const w=MON.find(m=>m.sprite==='Thủy quái');return w?w.id:'9039'}
function drawHero(g,h,t){const d=h.def,k=d.arch.k;
 if(k==='pad'){const bob=Math.sin(t*2+h.c)*2;g.save();g.translate(h.x,h.y+2+bob);g.fillStyle='#1f7a3a';g.beginPath();g.ellipse(0,0,40,15,0,0,7);g.fill();g.fillStyle='#3fb05a';g.beginPath();g.ellipse(0,-2,36,12,0,0,7);g.fill();g.fillStyle='#1a5a2a';g.beginPath();g.moveTo(0,-2);g.lineTo(38,-8);g.lineTo(36,2);g.closePath();g.fill();g.restore();return}
 const oy=(h.water?-8:0)-(h.jmp||0);let sc=1;const pa=(now()-h.pop)/250;if(pa<1)sc=.6+.4*pa+Math.sin(pa*3.14)*.15;
 if(h.hit>0){g.save();g.globalAlpha=.7}
 g.save();g.translate(h.x,h.y+oy);g.scale(sc,sc);
 const ga=(now()-h.pop)/1000;if(ga<1){g.shadowColor='#fff2a0';g.shadowBlur=30*(1-ga)}
 if(h.zz)g.globalAlpha=.55;
 if(k==='mine'&&h.armed===false){g.globalAlpha=.6;heroFrames(d,0,0,.9,0,t,g)}
 else if(h.hid)heroFrames(d,0,0,.8,0,t,g)
 else if(k==='spike'){g.globalAlpha=.9;heroFrames(d,0,0,.7,h.atk>0?h.atk:0,t,g)}
 else if(k==='bomb'){const f=1+Math.sin(t*20)*.06*(1-h.fuse);heroFrames(d,0,0,1.3*f,0,t,g)}
 else heroFrames(d,0,0,1.3,h.atk>0?h.atk:0,t,g);
 g.restore();if(h.hit>0)g.restore();
 if(h.sh>0){g.strokeStyle='#ff9a2a';g.lineWidth=4;g.globalAlpha=.4+.5*h.sh/h.shMax;g.beginPath();g.ellipse(h.x,h.y+oy-44,34,50,0,0,7);g.stroke();g.globalAlpha=1}
 if(h.zz){g.fillStyle='#fff';g.font='bold 22px system-ui';g.textAlign='center';g.fillText('Z',h.x+22,h.y-86+Math.sin(t*3)*3);g.font='bold 15px system-ui';g.fillText('z',h.x+36,h.y-100+Math.sin(t*3+1)*3)}
 if(k==='bomb'){g.fillStyle='#ff5a4a';g.beginPath();g.arc(h.x,h.y-100,7+Math.sin(t*30)*2,0,7);g.fill()}}
function drawMonster(g,m,t){if(m.dead){g.save();g.globalAlpha=Math.max(0,m.dead/.5);g.translate(m.x,m.y);g.scale(1,Math.max(.2,m.dead/.5));g.translate(-m.x,-m.y)}
 const atk=m.atk>0;let ok;const air=(m.air?-Math.sin((1-m.air/.4)*3.14)*40:0)-(m.fly?46+Math.sin(t*3+m.ph)*5:0);if(m.under){g.save();g.globalAlpha=.35}
 const frozen=B.freezeT>0||(m.slow>0&&m.slowK<1);
 if(m.dir===1){g.save();g.translate(m.x,0);g.scale(-1,1);g.translate(-m.x,0);m._fl=1}
 if(m.boss)ok=drawBoss(g,m.img,m.x,m.y+air,m.sc,t+m.x*.001,atk);else ok=drawMon(g,m.id,m.x,m.y+air,m.sc,t+m.ph,atk,m.flash>0?{c:'#fff',a:.7}:frozen?{c:'#7fd3ff',a:.45}:null);
 if(!ok){g.fillStyle='#a33';g.fillRect(m.x-14,m.y-40,28,40)}
  if(m._fl){g.restore();m._fl=0}
 if(m.under)g.restore();
 if(m.dead)g.restore()}

/* ===================== MỞ / THOÁT ===================== */
function ensureReady(){return !!(window.__gx&&window.__gx.img&&window.__gx.dollL&&window.__gx.MAN)}
async function loadAssets(){const gx=GX();let keys=[];const stP=window.ST?Promise.race([ST.load(),new Promise(r=>setTimeout(r,15000))]):null;
 try{for(const h of HEROES)if(owned(h.id))keys.push(...layerKeys(look(h)));for(const m of monList())keys.push('hoalu/m_'+m.id);for(let i=0;i<12;i++)keys.push('hoalu/c_b'+i);keys.push('corner/2')}catch(e){}
 keys=[...new Set(keys)];if(!keys.length){if(stP)await stP;return}
 const ov=el('div','ld','<div>Đang tải game…</div><div class="lb"><i></i></div><div class="pc" style="font-size:16px;color:#9fb0e8"></div>');ui.append(ov);
 const bar=ov.querySelector('i'),pc=ov.querySelector('.pc'),t0=now();
 await new Promise(res=>{const tick=()=>{let ok=0;for(const k of keys){try{if(gx.img(k))ok++}catch(e){}}
  bar.style.width=(ok/keys.length*100)+'%';pc.textContent=ok+' / '+keys.length;
  if(ok>=keys.length||now()-t0>30000){res()}else setTimeout(tick,160)};tick()});
 ov.remove();if(stP)await stP}
async function open(back){
 if(!ensureReady()){alert('Game chưa tải xong, thử lại sau vài giây.');return}
 mount();onExit=back||null;root.hidden=false;layout();S();
 try{const r=document.documentElement;if(r.requestFullscreen&&!document.fullscreenElement)await r.requestFullscreen().catch(()=>{});if(screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape').catch(()=>{})}catch(e){}
 setTimeout(layout,300);
 try{monList()}catch(e){}
 loadNames();
 await loadAssets();await cusLoad();
 if(!S().story.name){S().story.name=1;save();bgScreen();askName(mainMenu)}else mainMenu()}
function exitHv(){sig(false,false);stopLoop();try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}
 if(root)root.hidden=true;const f=onExit;onExit=null;save();f&&f()}
function skinApi(kind,id,spec,name){const s=S(),m=kind==='m'?(s.mskin=s.mskin||{}):(s.hskin=s.hskin||{});if(spec)m[id]=spec;else delete m[id];
 {const key=(kind==='m'?'m:':'h:')+id;if(spec&&name){s.names[key]=String(name).slice(0,24);saveNameSrv(key,s.names[key])}else if(!spec){delete s.names[key];const o=kind==='m'?(MON.find(x=>x.id===id)||{}).orig:(HERO[id]||{}).orig;if(o)saveNameSrv(key,o)}applyNames()}
delete CUS[kind+id];if(kind==='h'){const h=HERO[id];if(h){delete SH[id]}}cus(kind,id);save()}
window.HV={list:kind=>kind==='m'?monList().map(m=>({id:m.id,name:m.name})):HSORT.map(h=>({id:h.id,name:h.name+' ★'+star(h.id)})),
 thumb:(kind,id,w,h)=>kind==='m'?monCv(id,w,h,false):heroCv(HERO[id],w,h,false),skin:(kind,id)=>!!((S()[kind==='m'?'mskin':'hskin']||{})[id]),setSkin:skinApi,
 open,exit:exitHv,startBattle:(n,d)=>startBattle(n,d),HEROES,levelPlan,spawn:(m,r,b,x0)=>spawnMon(m,r,b,x0),place:(id,r,c)=>place({h:HERO[id]},r,c),allMon:()=>monList(),state:()=>B,S,test:()=>test()};
})();
