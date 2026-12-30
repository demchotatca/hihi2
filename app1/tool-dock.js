/* Nút 🧰 tự kéo được (không cần nút kéo riêng); cụm icon web, vị trí được giữ riêng trên máy. */
(function(){
'use strict';
const key='sq12.tool-dock.position';let position=null;try{position=JSON.parse(localStorage.getItem(key)||'null')}catch(e){}
function place(dock,x,y){const width=Math.min(dock.offsetWidth||44,innerWidth),height=dock.offsetHeight||44;position={x:Math.max(0,Math.min(innerWidth-width,x)),y:Math.max(0,Math.min(innerHeight-height,y))};dock.style.left=position.x+'px';dock.style.top=position.y+'px';dock.dataset.freePosition='1'}
function setup(){const dock=document.getElementById('g-tools');if(!dock)return;
 dock.style.maxWidth='calc(100vw - 8px)';dock.style.flexWrap='wrap';if(position&&(dock.offsetWidth||dock.dataset.freePosition!=='1'))place(dock,position.x,position.y);
 const old=dock.querySelector('[data-dock-drag]');if(old)old.remove();
 const tg=document.getElementById('g-tg');if(!tg||tg.dataset.drag)return;tg.dataset.drag='1';tg.style.touchAction='none';
 let drag=null,moved=false;
 tg.addEventListener('pointerdown',e=>{const r=dock.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};moved=false;tg.setPointerCapture&&tg.setPointerCapture(e.pointerId)});
 tg.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.hypot(dx,dy)<8)return;moved=true;place(dock,drag.left+dx,drag.top+dy);e.preventDefault()});
 const end=e=>{if(!drag||e.pointerId!==drag.id)return;drag=null;if(moved&&position)try{localStorage.setItem(key,JSON.stringify(position))}catch(_){}};
 tg.addEventListener('pointerup',end);tg.addEventListener('pointercancel',end);
 tg.addEventListener('click',e=>{if(moved){moved=false;e.stopImmediatePropagation();e.preventDefault()}},true);
 tg.addEventListener('dblclick',()=>{position=null;try{localStorage.removeItem(key)}catch(_){}delete dock.dataset.freePosition;dock.style.left='4px';dock.style.top='96px'});
}
let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;setup()})}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});addEventListener('resize',()=>{const d=document.getElementById('g-tools');if(d&&position)place(d,position.x,position.y)});setup();
})();
