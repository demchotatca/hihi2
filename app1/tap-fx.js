/* Chạm nhẹ: sáng ô đang chạm. Kéo ngón ra ngoài thì huỷ, không mở bảng.
   Cũng hiện lỗi JS (nếu có) ở đáy màn hình để chụp gửi lại khi màn hình đen. */
(function(){
'use strict';
const ROW='#sq12-sm>div:not(.hd)';
const SEL='#sq12-bar button,#sq12-skp .tk,#sq12-skp button,#sq12-ui button,#sq12-ui .cell,#sq12-idlg button,#sq12-dlg button,#sq12-ui [role=button]';
let cur=null,sx=0,sy=0,t=0;
function off(){if(cur){const e=cur;cur=null;clearTimeout(t);t=setTimeout(()=>e.classList.remove('tap-on'),90)}}
document.addEventListener('pointerdown',e=>{
 const row=e.target.closest&&e.target.closest(ROW);
 if(row){for(const r of row.parentNode.children){r.classList.remove('jar-selected','on')}row.classList.add('jar-selected');return}
 const el=e.target.closest&&e.target.closest(SEL);if(!el||el.matches(':disabled,[aria-disabled=true]'))return;
 if(cur&&cur!==el)cur.classList.remove('tap-on');
 clearTimeout(t);cur=el;sx=e.clientX;sy=e.clientY;el.classList.add('tap-on');
},true);
document.addEventListener('pointermove',e=>{if(cur&&Math.hypot(e.clientX-sx,e.clientY-sy)>10){cur.classList.remove('tap-on');cur=null}},true);
['pointerup','pointercancel'].forEach(k=>document.addEventListener(k,off,true));
document.addEventListener('contextmenu',e=>{if(cur)e.preventDefault()},true);

let box=null,lines=[];
function show(m){if(/zaloJSV2/.test(String(m)))return;
 try{
  lines.push(String(m).slice(0,240));if(lines.length>3)lines.shift();
  if(!box){box=document.createElement('div');box.id='sq-err';box.onclick=()=>{box.remove();box=null;lines=[]};(document.body||document.documentElement).appendChild(box)}
  box.textContent=lines.join('\n')+'\n(chạm để ẩn)';
 }catch(e){}
}
window.__errShow=show;
addEventListener('error',e=>show((e.message||'lỗi')+' @'+String(e.filename||'').split('/').pop()+':'+(e.lineno||'')));
addEventListener('unhandledrejection',e=>show('promise: '+((e.reason&&e.reason.message)||e.reason)));
})();
