/* Chiêu 510100/510000: vị trí hiệu ứng và vùng phá dùng cùng dữ liệu mục tiêu. */
(function(){
'use strict';
let atlas,pending;
const crops={510100:[[1394,560,606,120]],510000:[[34,560,714,51],[752,560,594,105]]};
async function load(){if(atlas)return atlas;if(pending)return pending;pending=(async()=>{
 const cfg=window.__authCfg(),token=await window.__authFresh(),path='anh/anh12sq1/gop/10_chieu_thuc_2.png',cache=window.__sqImageCache;let owner=window.__authUser&&window.__authUser();try{owner=JSON.parse(localStorage.getItem('g3d.auth.v1')).id||owner}catch(e){}
 const decode=async blob=>{const im=new Image(),url=URL.createObjectURL(blob);try{im.src=url;await im.decode();return im}finally{URL.revokeObjectURL(url)}};
 let blob=cache&&await cache.get(owner,path,'2026-12-15');if(blob)try{atlas=await decode(blob);return atlas}catch(e){}
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),90000);try{const r=await fetch(cfg.url+'/storage/v1/object/authenticated/game/'+path,{headers:{apikey:cfg.key,Authorization:'Bearer '+token},signal:controller.signal});if(!r.ok)throw Error('Ảnh chiêu: '+r.status);blob=await r.blob();atlas=await decode(blob);if(cache)await cache.put(owner,path,'2026-12-15',blob);return atlas}finally{clearTimeout(timer)}
 })().finally(()=>pending=null);return pending}
function frameSettings(id,part){let columns=6,rows=1;try{const k='kh:g'+id+':'+part,c=JSON.parse(localStorage.getItem('sq12.library.frames')||'{}'),r=JSON.parse(localStorage.getItem('sq12.library.framesD')||'{}');if(Number.isInteger(+c[k])&&+c[k]>0)columns=+c[k];if(Number.isInteger(+r[k])&&+r[k]>1){rows=+r[k];columns=1}}catch(e){}return {columns,rows}}
function paint(g,fx,time){if(!atlas)return;const progress=Math.max(0,Math.min(.9999,(time-fx.t0)/fx.dur)),crop=crops[fx.id][fx.part],settings=frameSettings(fx.id,fx.part),frame=Math.floor(progress*settings.columns*settings.rows),col=frame%settings.columns,row=Math.floor(frame/settings.columns);
 const left=Math.floor(col*crop[2]/settings.columns),right=Math.floor((col+1)*crop[2]/settings.columns),top=Math.floor(row*crop[3]/settings.rows),bottom=Math.floor((row+1)*crop[3]/settings.rows);
 const actor=fx.actor&&window.__battleAnchors?window.__battleAnchors(fx.actor):null,target=actor||fx.target;
 let w=fx.width||42,h=fx.height||60,x=target.x,y=target.y;
 if(!actor)y-=window.__battleBoardOffset?window.__battleBoardOffset():0;
 if(fx.fall)y-=100*(1-progress)*(1-progress);
 g.save();g.imageSmoothingEnabled=false;g.drawImage(atlas,crop[0]+left,crop[1]+top,right-left,bottom-top,Math.round(x-w/2),Math.round(y-h/2),w,h);g.restore();
}
function chooseCells(size,count,random=Math.random,rows=size){const pool=Array.from({length:size*rows},(_,i)=>i),out=[];while(pool.length&&out.length<count)out.push(pool.splice(Math.floor(random()*pool.length),1)[0]);return out}
function rectangles(size,random=Math.random,rows=size){const pool=[];for(let y=0;y<=rows-3;y++)for(let x=0;x<=size-2;x++)pool.push({x,y});const out=[],used=new Set();while(pool.length&&out.length<3){const p=pool.splice(Math.floor(random()*pool.length),1)[0],cells=[];for(let dy=0;dy<3;dy++)for(let dx=0;dx<2;dx++)cells.push((p.y+dy)*size+p.x+dx);if(cells.some(c=>used.has(c)))continue;cells.forEach(c=>used.add(c));out.push({...p,cells})}return out}
window.__waveSkills={ready:()=>!!atlas,load,paint,chooseCells,rectangles,frameSettings};
const oldConfig=window.__skNew;window.__skNew=function(rows){if(oldConfig)oldConfig(rows);if(window.__customSkillEffects===false)return;rows[2][8][5].d='Hai đợt rơi phá tổng cộng 24 ô ngẫu nhiên (12 + 12). Cờ lấp đầy giữa các đợt.';rows[2][7][5].d='Đánh trúng địch rồi tạo 2 đợt, mỗi đợt 3 cơn trên bàn cờ. Mỗi cơn phá vùng rộng 2, cao 3 ô.'};
function waveSkillId(s){if(window.__customSkillEffects===false)return 0;return s&&s.el===2&&!(window.__battleTestMode&&window.__battleTestMode()==='first')?(s.idx===8?510100:s.idx===7?510000:0):0}
function attackAdvance(who,origin,time){const other=who==='me'?'foe':'me',target=B.targets&&B.targets[other],targetX=target&&Number.isFinite(target.baseX)?target.baseX:other==='me'?46:198,delta=targetX-origin,direction=Math.sign(delta)||1,reach=Math.max(0,Math.abs(delta)-20)*direction,p=Math.max(0,Math.min(1,(time-B.anim.t)/480));
 const progress=p<.3?1-Math.pow(1-p/.3,2):p<.65?1:Math.pow((1-p)/.35,2);return reach*progress;
}
function battleAnchor(who){return B&&B.targets&&B.targets[who]||{x:who==='me'?46:198,y:282,foot:who==='me'?310:308}}
function waveVisual(id,part,target,width,height,fall,actor){B.fx.push({k:'wave-sprite',id,part,target,width,height,fall,actor,t0:now_(),dur:900})}
async function clearWave(cells,board,stamp){
 for(const c of cells)if(B.g[c]!==null)effect(KT(B.g[c]),1,B.me,B.foe);
 B.flash={cells:new Set(cells),f:2};draw();await wait(90);if(B!==board||token!==stamp)return false;
 B.flash=null;for(const c of cells)B.g[c]=null;const drop=collapse(B.g),duration=fallAnim(drop);refresh();await wait(duration+60);if(B!==board||token!==stamp)return false;
 const extra=await resolve();return B===board&&token===stamp&&extra!==null?extra:false;
}
async function castWaveSkill(kind){if(!B||B.busy||B.over||B.turn!=='me')return;const d=sd(),c=ch(d),raw=SKBY[kind];if(!raw||skLv(c,raw)<1||(!B.test&&B.me.mp<raw.cost))return;
 const board=B,stamp=token,id=waveSkillId(raw);B.busy=true;B.hint=null;B.sel=-1;
 try{await window.__waveSkills.load();if(B!==board||token!==stamp)return;
 const s=window.__jarSkillForCast?window.__jarSkillForCast(raw,skLv(c,raw)):raw,ps=pstat(d),lv=Math.max(1,skLv(c,s)),em=elemMul(s.el,B.F.elem),damage=s.jarDamage!=null?s.jarDamage*em:(s.p+d.level*(s.t===1?2:3)+ps.atk*.6)*(1+.25*(lv-1))*ps.sdmg*em;
 if(!B.test)B.me.mp-=s.cost;B.anim={who:'me',t:now_()};say(s.n+'!');let extra=0;
 if(id===510100){const picks=window.__waveSkills.chooseCells(SIZE,24,Math.random,Math.ceil(B.g.length/SIZE)),groups=[picks.slice(0,12),picks.slice(12,24)];
  for(let n=0;n<groups.length;n++){const cells=groups[n];for(const cell of cells)waveVisual(id,0,{x:OX+cell%SIZE*CELL+CELL/2,y:OY+(cell/SIZE|0)*CELL+CELL/2},CELL*1.2,CELL*1.4,true);refresh();await wait(900);if(B!==board||token!==stamp)return;
   if(n===0)hurt(B.foe,damage);const gained=await clearWave(cells,board,stamp);if(gained===false)return;extra+=gained;
  }
 }else{
  waveVisual(id,0,null,60,60,false,'foe');refresh();await wait(900);if(B!==board||token!==stamp)return;hurt(B.foe,damage);
  waveVisual(id,1,null,60,84,false,'foe');refresh();await wait(900);if(B!==board||token!==stamp)return;
  for(let wave=0;wave<2;wave++){
   const regions=window.__waveSkills.rectangles(SIZE,Math.random,Math.ceil(B.g.length/SIZE)),cells=[];for(const region of regions){const target={x:OX+(region.x+1)*CELL,y:OY+(region.y+1.5)*CELL};waveVisual(id,1,target,CELL*2,CELL*3,false);cells.push(...region.cells)}refresh();await wait(900);if(B!==board||token!==stamp)return;
   const gained=await clearWave(cells,board,stamp);if(gained===false)return;extra+=gained;
  }
 }
 save();endTurn(extra);
 }catch(e){if(B===board&&token===stamp){B.busy=false;B.flash=null;say(e.message||'Chưa tải được chiêu');refresh()}}
}
function previewWave(s,who){const board=B,id=waveSkillId(s);if(!window.__waveSkills.ready()){window.__waveSkills.load().then(()=>{if(B===board)previewWave(s,who)}).catch(e=>{if(B===board)say(e.message)});return}
 const actor=who==='me'?'foe':'me';
 if(id===510100){const cells=window.__waveSkills.chooseCells(SIZE,24,Math.random,Math.ceil(B.g.length/SIZE));cells.forEach((cell,i)=>{waveVisual(id,0,{x:OX+cell%SIZE*CELL+CELL/2,y:OY+(cell/SIZE|0)*CELL+CELL/2},CELL*1.2,CELL*1.4,true);B.fx[B.fx.length-1].t0+=(i<12?0:1)*1600})}
 else{waveVisual(id,0,null,60,60,false,actor);waveVisual(id,1,null,60,84,false,actor);B.fx[B.fx.length-1].t0+=900;for(let wave=0;wave<2;wave++)for(const r of window.__waveSkills.rectangles(SIZE,Math.random,Math.ceil(B.g.length/SIZE))){waveVisual(id,1,{x:OX+(r.x+1)*CELL,y:OY+(r.y+1.5)*CELL},CELL*2,CELL*3,false);B.fx[B.fx.length-1].t0+=1800+wave*1600}}
}
function installWaveTests(){window.__battleBoardOffset=()=>typeof DY==='number'?DY:0;window.__battleAnchors=who=>battleAnchor(who);window.__testWave=async function(id){if(window.__isAdmin!==true)throw Error('Chỉ chủ game dùng trận thử');await window.__waveSkills.load();if(B&&!B.test&&!B.over)throw Error('Kết thúc trận hiện tại trước');window.__battleTestStart(2,Object.keys(MONS)[0],30,'jar');if(!B||!B.test)throw Error('Chưa mở được trận thử');const s=skillsOf(2).find(s=>s.idx===(id===510100?8:7));skill(s.id)}}
const previous=window.__shopFix;window.__shopFix=function(source){let code=previous?previous(source):source;const replace=(a,b)=>{if(!code.includes(a))throw Error('Thiếu điểm nối đợt chiêu: '+a);code=code.replace(a,b)};
 replace('function skill(kind){',waveSkillId.toString()+'\n'+attackAdvance.toString()+'\n'+battleAnchor.toString()+'\n'+waveVisual.toString()+'\n'+clearWave.toString()+'\n'+castWaveSkill.toString()+'\n'+installWaveTests.toString()+'\ninstallWaveTests();\nfunction skill(kind){if(waveSkillId(SKBY[kind])){castWaveSkill(kind);return}');
 replace('function fxSkill(s,who){',previewWave.toString()+'\nfunction fxSkill(s,who){if(waveSkillId(s)){previewWave(s,who);return}');
 replace('const p=Math.min(1,p0);',"const p=Math.min(1,p0);if(f.k==='wave-sprite'){window.__waveSkills.paint(cx,f,t);continue}");
 replace("lg=a?Math.sin(Math.min(1,(t-B.anim.t)/480)*Math.PI)*(who==='me'?70:-70):0", "lg=a?attackAdvance(who,x,t):0");
 replace("const art=who==='me'?{k:'me'}:B.F.art;cx.save();", "const art=who==='me'?{k:'me'}:B.F.art;const foot=who==='me'?310:308,height=art.k==='me'?MAN.ay*.85:art.k==='doll'?MAN.ay*.72:Math.min(52,(MAN.mons[art.g]||{ch:40}).ch*1.35);B.targets=B.targets||{};B.targets[who]={baseX:x,x:x+j+lg,y:foot-height/2,foot};cx.save();");
 replace("function fxS(name,fw,fh,cols,frames,x,y,s,dur,o){", "function fxS(name,fw,fh,cols,frames,x,y,s,dur,o){if(y>=235&&(x===188||x===56)){const p=battleAnchor(x===188?'foe':'me');x=p.x;y+=p.y-278;}");
 return code;
};
let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;const panel=document.getElementById('g-pt');if(window.__customSkillEffects===false)return;if(!panel)return;for(const id of [510100,510000]){const key='data-test-'+id;if(panel.querySelector('['+key+']'))continue;const b=document.createElement('button');b.setAttribute(key,'1');b.textContent='Thử chiêu '+id;b.onclick=async()=>{b.disabled=true;try{await window.__testWave(id);panel.remove()}catch(e){alert(e.message)}finally{b.disabled=false}};panel.firstElementChild.append(b)}})}).observe(document.documentElement,{childList:true,subtree:true});
})();
