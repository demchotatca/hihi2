/* Vẽ theo dữ liệu và thuật toán giao diện JAR, dùng cùng tiến trình game hiện có. */
(function(){
'use strict';
const previousFix=window.__shopFix;
const restartSource=`function jarRestartWorld(id){
 if(typeof B!=='undefined'&&B&&!B.over)return false;
 const d=sd(),old=W;
 if(old){if(Number.isFinite(old.px))d.wx=old.px;if(Number.isFinite(old.py))d.wy=old.py;if(old.raf)cancelAnimationFrame(old.raf);old.dlgOpen=false}
 window.__gpause=false;W=null;AR=null;enterWorld(false,id||d.area);return true;
}\n`;
window.__shopFix=function(source){
 let code=previousFix?previousFix(source):source;
 const anchor='window.__gx={sd:()=>sd(),';
 if(code.includes(anchor))code=code.replace(anchor,restartSource+`window.__gx={
 resumeWorld:()=>jarRestartWorld(sd().area),
 worldBack:()=>jarRestartWorld(sd().area),
 worldGo:id=>{const a=DB.areas.find(x=>x.id===id);if(!a)return false;if(!unlocked(sd(),a)){toastMsg('Cần đạt cấp '+edgeReq(a));return false}return jarRestartWorld(id)},
 sd:()=>sd(),`);
 return code;
};

/* WOFF được dựng từ từng pixel của _blackfont và bảng ký tự trong JAR.
   Dữ liệu font mã hoá nằm trong item_edits; khoá vẫn do phiên được duyệt cấp. */
let nativeFaces=[],fontHash='',fontPending=null;
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
window.__applyJarFont=async function(data){
 if(!data||data.format!=='SQFONT1'||!data.ciphertext)return false;
 if(fontHash===data.sha256)return true;if(fontPending)return fontPending;
 fontPending=(async()=>{
  const cache=await caches.open('sq-key'),entry=await cache.match('k');if(!entry)throw Error('Chưa có khoá font');
  const blob=bytes(data.ciphertext);if(String.fromCharCode(...blob.subarray(0,4))!=='SQE1')throw Error('Sai định dạng font');
  const key=await crypto.subtle.importKey('raw',bytes(await entry.text()),'AES-GCM',false,['decrypt']);
  const font=await crypto.subtle.decrypt({name:'AES-GCM',iv:blob.subarray(4,16)},key,blob.subarray(16));
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',font)),v=>v.toString(16).padStart(2,'0')).join('');
  if(digest!==data.sha256)throw Error('Font không toàn vẹn');
  const faces=await Promise.all(['JAR12','SQPX'].map(async name=>{const f=new FontFace(name,font,{weight:'400',style:'normal'});await f.load();return f}));
  nativeFaces.forEach(f=>document.fonts.delete(f));nativeFaces=faces;faces.forEach(f=>document.fonts.add(f));fontHash=data.sha256;
  document.documentElement.classList.add('jar-native-font');return true;
 })().finally(()=>{fontPending=null});
 return fontPending;
};

// Bảng màu nguyên gốc của các lớp vẽ thanh chỉ số trong JAR (14/8 pixel).
const COLORS={
 hp:[7930113,12386818,13894146,16583949,16583949,12911106,12911106,10289666,10289666,9372162,9372162,9372162,9372162,9372162],
 xp:[227841,375554,381954,719882,719882,377602,377602,3710992,236033,236033,231937,231937,231937,231937],
 gd:[14067456,15579392,15579392,16765211,16765211,14593280,14593280,12095488,12095488,12095488,11109376,11109376,11109376,11109376],
 hudhp:[7930113,12386818,13894146,16583949,12911106,10289666,9372162],
 hudxp:[2193665,3456258,3855362,5111053,3589378,2858242,2592514]
};
const hex=n=>'#'+n.toString(16).padStart(6,'0');
window.__jarDrawMeter=function(ctx,width,height,fraction,type,hud){
 const palette=COLORS[(hud?'hud':'')+type]||COLORS[type]||COLORS.hp;
 ctx.clearRect(0,0,width,height);ctx.imageSmoothingEnabled=false;
 // a_268: nền trống; a_269: viền không có góc và từng dòng màu, không nội suy.
 ctx.fillStyle=hud?'#1c1c1c':'#fcfbda';ctx.fillRect(1,1,width-2,height-2);
 ctx.fillStyle=hex(palette[0]);ctx.fillRect(1,0,width-2,1);ctx.fillRect(1,height-1,width-2,1);ctx.fillRect(0,1,1,height-2);ctx.fillRect(width-1,1,1,height-2);
 const fill=Math.max(0,Math.min(width-2,Math.floor((width-2)*fraction)));
 if(fill>0)for(let y=1;y<height-1;y++){ctx.fillStyle=hex(palette[Math.min(y,palette.length-1)]);ctx.fillRect(1,y,fill,1)}
};
function paintMeters(){
 for(const meter of document.querySelectorAll('#sq12-ui .pbar,#sq12-gauge .tk,#sq12-vs .hp,#sq12-vs .tk')){
  const fill=Array.from(meter.children).find(e=>e.tagName==='I');if(!fill)continue;
  const hud=!!meter.closest('#sq12-gauge'),type=meter.classList.contains('xp')||meter.classList.contains('t2')?'xp':meter.classList.contains('gd')?'gd':'hp';
  let fraction=parseFloat(fill.style.width)/100;if(!Number.isFinite(fraction))continue;
  const h=hud?8:14,rect=meter.getBoundingClientRect(),w=Math.max(4,Math.round(rect.width*h/Math.max(1,rect.height)));
  let canvas=meter.querySelector(':scope>.jar-meter');if(!canvas){canvas=document.createElement('canvas');canvas.className='jar-meter';canvas.setAttribute('aria-hidden','true');meter.prepend(canvas);meter.classList.add('jar-pixel-meter')}
  const sig=[w,h,type,hud,fraction].join(':');if(canvas.__sig===sig)continue;canvas.__sig=sig;
  if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
  window.__jarDrawMeter(canvas.getContext('2d'),w,h,fraction,type,hud);
 }
}

/* Chỉ một hàng menu được chọn. Cuộn không kích hoạt nhầm submenu. */
function menuSetup(menu){
 if(menu.__jarNative)return;menu.__jarNative=true;
 const rows=Array.from(menu.children).filter(r=>r.tagName==='DIV'&&!r.classList.contains('hd'));
 const select=row=>{for(const r of rows){r.classList.toggle('jar-selected',r===row);r.classList.remove('on')}};
 let start=null,dragged=false,blockUntil=0;
 rows.forEach(row=>{
  row.classList.remove('jar-selected');row.tabIndex=0;
  const originalClick=row.onclick;row.onclick=function(e){if(dragged||Date.now()<blockUntil){e.preventDefault();e.stopImmediatePropagation();return}select(row);if(originalClick)return originalClick.call(this,e)};
  const label=row.querySelector('span');if(label)for(const n of label.childNodes)if(n.nodeType===3){
   let t=n.textContent.replace(/^[^\p{L}\p{N}]+/u,'');
   if(/^Đang dùng ảnh/.test(t))t=/MỚI/.test(t)?'Ảnh: Mới / Đổi':'Ảnh: Cũ / Đổi';
   else if(t==='Về menu game')t='Chọn game';n.textContent=t;break;
  }
 });
 select(rows[0]);
 menu.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY];dragged=false},{passive:true});
 menu.addEventListener('pointermove',e=>{if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)dragged=true},{passive:true});
 menu.addEventListener('pointerup',()=>{if(dragged)blockUntil=Date.now()+350;start=null},{passive:true});
 menu.addEventListener('pointercancel',()=>{if(dragged)blockUntil=Date.now()+350;start=null},{passive:true});
 menu.addEventListener('click',e=>{if(dragged||Date.now()<blockUntil){e.preventDefault();e.stopImmediatePropagation();return}const r=e.target.closest('#sq12-sm>div');if(rows.includes(r))select(r)},true);
 menu.addEventListener('focusin',e=>{const r=e.target.closest('#sq12-sm>div');if(rows.includes(r))select(r)});
 menu.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||dragged)return;const r=e.target.closest('#sq12-sm>div');if(rows.includes(r))select(r)});
}

let mapState=null;
function closeMapActions(){if(mapState){mapState.actions.remove();mapState=null}}
window.__jarMapClose=closeMapActions;
window.__jarMapSetup=function(box){
 if(box.__jarNativeQueued)return;box.__jarNativeQueued=true;
 requestAnimationFrame(()=>{
  box.__jarNativeQueued=false;if(!box.isConnected)return;
  if(mapState&&mapState.box===box)return;closeMapActions();
  const root=box.closest('#sq12-ui');if(root)root.classList.add('jar-map-view');
  let scroll=box.parentElement;if(!scroll)return;
  if(scroll===root||scroll===document.body){const wrapper=document.createElement('div');scroll.insertBefore(wrapper,box);wrapper.append(box);scroll=wrapper}
  if(root)for(const child of root.children)if(child!==scroll&&child.style.pointerEvents==='none'&&child.querySelector('.cn'))child.classList.add('jar-map-frame');
  scroll.classList.add('jar-map-scroll');
  const layout=()=>{const w=scroll.clientWidth||innerWidth,h=(root&&root.clientHeight||innerHeight)-96,scale=Math.max(1,Math.min(w/240,h/320));box.style.setProperty('--jar-map-size',Math.round(480*scale)+'px');box.style.setProperty('--jar-map-font',Math.max(13,Math.round(12*scale))+'px')};layout();
  if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(()=>{if(box.isConnected)layout();else ro.disconnect()});ro.observe(scroll)}
  const actions=document.createElement('div');actions.id='jar-map-actions';
  const panel=document.createElement('div');panel.className='jar-map-selection';panel.hidden=true;
  const title=document.createElement('b'),level=document.createElement('span');panel.append(title,level);
  const buttons=document.createElement('div');buttons.className='jar-map-buttons';
  const move=document.createElement('button'),back=document.createElement('button');move.textContent='Di chuyển';back.textContent='Về game';move.hidden=true;buttons.append(move,back);actions.append(panel,buttons);document.body.append(actions);
  const cursor=document.createElement('canvas');cursor.className='jar-map-cursor';cursor.width=11;cursor.height=8;cursor.hidden=true;box.append(cursor);
  const state=mapState={box,scroll,actions,selected:null};
  const clear=()=>{state.selected=null;panel.hidden=true;move.hidden=true;cursor.hidden=true;if(root)root.style.setProperty('--jar-map-controls','40px');for(const b of box.querySelectorAll('.jar-map-name'))b.removeAttribute('data-selected')};
  clear();
  let touch=null,moved=false,blocked=0;
  scroll.addEventListener('pointerdown',e=>{touch=[e.clientX,e.clientY];moved=false},{passive:true});
  scroll.addEventListener('pointermove',e=>{if(touch&&Math.hypot(e.clientX-touch[0],e.clientY-touch[1])>6)moved=true},{passive:true});
  scroll.addEventListener('pointerup',()=>{if(moved)blocked=Date.now()+300;touch=null},{passive:true});
  scroll.addEventListener('click',e=>{if(moved||Date.now()<blocked){e.preventDefault();e.stopImmediatePropagation();return}if(!e.target.closest('.jar-map-name'))clear()},true);
  for(const b of box.querySelectorAll('.jar-map-name')){
   b.__jarOriginalClick=b.onclick;
   b.onclick=e=>{
    e.preventDefault();e.stopPropagation();clear();state.selected=b;b.dataset.selected='1';panel.hidden=false;move.hidden=false;
    title.textContent=b.title.split(' — ')[0]||b.textContent;level.textContent=b.dataset.locked==='1'?'Cần cấp '+(b.dataset.level||'?'):'';move.disabled=b.dataset.locked==='1';if(root)root.style.setProperty('--jar-map-controls','88px');
    cursor.style.left=b.style.left;cursor.style.top=b.style.top;cursor.hidden=false;
    const paint=()=>{if(state.selected!==b)return;const g=window.__gx,im=g&&g.img&&g.img('m/focusname');if(im){const c=cursor.getContext('2d');c.clearRect(0,0,11,8);c.drawImage(im,0,0);return true}return false};
    try{const g=window.__gx;if(!paint()&&g&&g.preload)Promise.resolve(g.preload(['m/focusname'])).then(paint).catch(()=>{})}catch(err){}
   };
  }
  move.onclick=e=>{const b=state.selected;if(!b||move.disabled)return;const g=window.__gx;const ok=g&&g.worldGo?g.worldGo(b.dataset.area):(b.__jarOriginalClick&&b.__jarOriginalClick.call(b,e));if(ok!==false)closeMapActions()};
  back.onclick=()=>{const g=window.__gx;closeMapActions();if(g&&g.worldBack)g.worldBack();else if(window.__go)window.__go(g&&g.sd?g.sd().area:undefined)};
  const current=Array.from(box.querySelectorAll('[data-area]')).find(b=>b.dataset.area===box.dataset.current);
  if(current){scroll.scrollLeft=Math.max(0,parseFloat(current.style.left)/100*box.offsetWidth-scroll.clientWidth/2);scroll.scrollTop=Math.max(0,parseFloat(current.style.top)/100*box.offsetHeight-scroll.clientHeight*.5)}
 });
};

let queued=false,infoArmed=false,restarting=false;
function decorate(){
 const root=document.getElementById('sq12-ui');if(!root)return;
 const info=!!root.querySelector('.sqp-in .sgrid');
 if(info)infoArmed=true;
 if(infoArmed&&!info&&root.classList.contains('world')&&!root.querySelector('#sq12-sm')&&!restarting){
  infoArmed=false;restarting=true;requestAnimationFrame(()=>{try{const g=window.__gx;if(g&&g.resumeWorld)g.resumeWorld()}catch(e){console.error('Không khôi phục được cảnh game',e)}finally{restarting=false}});
 }
 if(mapState&&!root.contains(mapState.box))closeMapActions();
 const menu=document.getElementById('sq12-sm');if(menu)menuSetup(menu);
 root.style.setProperty('--bh','24px');paintMeters();
}
const observer=new MutationObserver(records=>{
 if(!records.some(r=>r.type==='childList'||r.target.id==='sq12-ui'))return;
 if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;decorate()});
});
observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
setInterval(()=>{
 paintMeters();
 if(nativeFaces.length)for(const face of document.fonts)if((face.family==='SQPX'||face.family==='JAR12')&&!nativeFaces.includes(face))document.fonts.delete(face);
},200);
addEventListener('DOMContentLoaded',decorate);
})();
