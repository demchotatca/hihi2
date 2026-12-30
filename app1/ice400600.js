/* 400600: sprite gốc Phần 1 rơi/chạm, Phần 2 vỡ; test và trận dùng chung. */
(function(){
'use strict';
const atlasPath='anh/anh12sq1/gop/10_chieu_thuc_1.png';
let atlas=null,pending=null;
const parts=[[3006,1080,55,61],[3065,1080,449,138]];
function rows(part){try{const r=JSON.parse(localStorage.getItem('sq12.library.framesD')||'{}'),n=Number(r['kh:g400600:'+part]);if(Number.isInteger(n)&&n>1)return n}catch(e){}return 1}
function count(part){if(rows(part)>1)return 1;try{const values=JSON.parse(localStorage.getItem('sq12.library.frames')||'{}'),n=Number(values['kh:g400600:'+part]);if(Number.isInteger(n)&&n>=1&&n<=256)return n}catch(e){}return part===0?1:3}
async function load(){if(atlas)return atlas;if(pending)return pending;
 pending=(async()=>{const cfg=window.__authCfg(),token=await window.__authFresh();let owner=window.__authUser&&window.__authUser();try{owner=JSON.parse(localStorage.getItem('g3d.auth.v1')).id||owner}catch(e){}
  const cache=window.__sqImageCache;let blob=cache&&await cache.get(owner,atlasPath,'2026-12-15');
  async function decode(data){const im=new Image(),url=URL.createObjectURL(data);try{im.src=url;await im.decode();return im}finally{URL.revokeObjectURL(url)}}
  if(blob)try{atlas=await decode(blob);return atlas}catch(e){}
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),90000);
  try{const r=await fetch(cfg.url+'/storage/v1/object/authenticated/game/'+atlasPath,{headers:{apikey:cfg.key,Authorization:'Bearer '+token},signal:controller.signal});if(!r.ok)throw Error('Ảnh chiêu 400600: '+r.status);blob=await r.blob();atlas=await decode(blob);if(cache)await cache.put(owner,atlasPath,'2026-12-15',blob);return atlas}finally{clearTimeout(timer)}
 })().finally(()=>{pending=null});return pending;
}
function phase(age){return age<650?'fall':age<800?'hit':age<1550?'break':'done'}
function paint(g,fx,time){if(!atlas)return;const age=time-fx.t0,stage=phase(age);if(age<0||stage==='done')return;
 let part=stage==='break'?1:0,p=stage==='fall'?age/650:stage==='hit'?(age-650)/150:(age-800)/750;
 const a=parts[part],columns=count(part),vertical=rows(part),frames=columns*vertical,frame=Math.min(frames-1,Math.floor(p*frames)),left=Math.floor(frame%columns*a[2]/columns),right=Math.floor((frame%columns+1)*a[2]/columns),top=Math.floor(Math.floor(frame/columns)*a[3]/vertical),bottom=Math.floor((Math.floor(frame/columns)+1)*a[3]/vertical),w=right-left,h=bottom-top;
 const target=window.__battleAnchors&&window.__battleAnchors(fx.who||'foe'),hitX=target?target.x:fx.x;let y=target?target.y:fx.y,scale=stage==='break'?.8:1.1;
 if(stage==='fall')y=(target?target.y:fx.y)-210*(1-p*p);
 if(stage==='hit')scale*=1-.08*Math.sin(p*Math.PI);
 g.save();g.imageSmoothingEnabled=false;
 g.drawImage(atlas,a[0]+left,a[1]+top,w,h,Math.round(hitX-w*scale/2),Math.round(y-h*scale/2),w*scale,h*scale);g.restore();
}
window.__ice400600={load,paint,phase,count,ready:()=>!!atlas};
function isIce400600(s){if(window.__customSkillEffects===false)return false;return !!s&&s.el===2&&s.idx===6&&!(window.__battleTestMode&&window.__battleTestMode()==='first')}
function addIce400600(who){B.fx.push({k:'ice400600',who:who==='me'?'foe':'me',x:who==='me'?198:46,y:282,t0:now_(),dur:1550})}
function installIceTest(){window.__test400600=async function(){
 if(window.__isAdmin!==true)throw Error('Chỉ chủ game dùng trận thử');
 if(B&&!B.test&&!B.over)throw Error('Kết thúc trận hiện tại trước');
 await window.__ice400600.load();if(B&&!B.test&&!B.over)throw Error('Kết thúc trận hiện tại trước');const id=Object.keys(MONS)[0];window.__battleTestStart(2,id,10,'jar');
 if(!B||!B.test)throw Error('Chưa mở được trận thử. Kiểm tra vũ khí đang mặc.');
 const s=skillsOf(2).find(s=>s.idx===6);if(!s)throw Error('Chưa có Tuyết Sơn Áp Đỉnh');skill(s.id);
};}
const previous=window.__shopFix;
window.__shopFix=function(source){let code=previous?previous(source):source;
 const replace=(from,to)=>{if(!code.includes(from))throw Error('Thiếu điểm nối 400600: '+from);code=code.replace(from,to)};
 replace('function fxSkill(s,who){',isIce400600.toString()+'\n'+addIce400600.toString()+'\nfunction fxSkill(s,who){if(isIce400600(s)&&window.__ice400600.ready()){addIce400600(who);return}');
 replace('function skill(kind){',installIceTest.toString()+'\ninstallIceTest();\nfunction skill(kind){if(B&&!B.busy&&!B.over&&B.turn===\'me\'&&isIce400600(SKBY[kind])&&!window.__ice400600.ready()){const board=B,stamp=token;window.__ice400600.load().then(()=>{if(B===board&&token===stamp)skill(kind)}).catch(e=>{if(B===board&&token===stamp)say(e.message||\'Chưa tải được chiêu 400600\')});return}');
 replace('dl=s.p?(s.t>=2?380:140):200','dl=isIce400600(s)?650:s.p?(s.t>=2?380:140):200');
 replace('const p=Math.min(1,p0);',"const p=Math.min(1,p0);if(f.k==='ice400600'){window.__ice400600.paint(cx,f,t);continue}");
 return code;
};
let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;const panel=document.getElementById('g-pt');if(window.__customSkillEffects===false)return;if(!panel||panel.querySelector('[data-test-400600],[data-test400600]'))return;
 const button=document.createElement('button');button.setAttribute('data-test-400600','1');button.textContent='Thử chiêu 400600';button.onclick=async()=>{button.disabled=true;button.textContent='Đang tải chiêu…';try{await window.__test400600();panel.remove()}catch(e){alert(e.message)}finally{button.disabled=false;button.textContent='Thử chiêu 400600'}};panel.firstElementChild.append(button);
})}).observe(document.documentElement,{childList:true,subtree:true});
})();
