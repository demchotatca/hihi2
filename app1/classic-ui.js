/* Khung 12jar dùng lại ảnh trong kho riêng; không nhúng ảnh hay khoá vào web. */
(function(){
'use strict';
const oldFix=window.__shopFix;
window.__jarWorldFix=function(code){
 // Tên, biểu tượng nhiệm vụ, thứ tự vẽ và vùng tương tác cùng mốc chân NPC.
 code=code.replace(/for\s*\(\s*const\s+n\s+of\s+AR\.npcs(?:\s*\|\|\s*\[\])?\s*\)\s*\{/g,
  '$&const GY=n.y==null?400:n.y;');
 code=code.replace(/\bn\.x\s*,\s*GY\b/g,'n.x,(n.y==null?GY:n.y)');
 code=code.replace(/Math\.abs\(W\.py\s*-\s*GY\)/g,
  'Math.abs(W.py-(window.__mapFoot?window.__mapFoot(AR,W.px,GY).y:GY))');
 if(/function newMon\(i,s\)\{/.test(code))code=code.replace('function newMon(i,s){',
  'function newMon(i,s){const m=jarNewMon(i,s);if(m&&AR.customFloor){m.y=s[3];for(const k of ["gy","floorY","baseY"])if(k in m)m[k]=s[3]}return m}function jarNewMon(i,s){');
 // Các bản game dùng mốc 400 cho boss: dùng điểm chân đã tính khi dựng map.
 code=code.replace(/AR\.boss\.x\s*,\s*GY\b/g,'AR.boss.x,(AR.boss.y==null?GY:AR.boss.y)');
 return code;
};
window.__shopFix=function(code){return window.__jarWorldFix(oldFix?oldFix(code):code)};

/* Đồ hoạ lấy qua img()/preload() của game: ảnh vẫn ở kho riêng. */
let artRequested=false,artReady=false,artTries=0;
function loadFrames(){
 const g=window.__gx;if(!g||!g.img)return;
 if(!artRequested&&g.preload){artRequested=true;Promise.resolve(g.preload(['corner/cornerskb','dialog/corner','skicon','hiddendragon'])).catch(()=>{})}
 const strip=g.img('corner/cornerskb'),dialog=g.img('dialog/corner'),icons=g.img('skicon');
 const css=document.documentElement.style;
 const dragon=g.img('hiddendragon');if(dragon&&dragon.width){const c=document.createElement('canvas');c.width=dragon.width;c.height=dragon.height;c.getContext('2d').drawImage(dragon,0,0);css.setProperty('--jar-dragon','url("'+c.toDataURL()+'")')}
 if(strip&&strip.width){
  const c=document.createElement('canvas');c.width=strip.width*2;c.height=strip.height;const x=c.getContext('2d');
  x.imageSmoothingEnabled=false;x.drawImage(strip,0,0);x.save();x.translate(c.width,0);x.scale(-1,1);x.drawImage(strip,0,0);x.restore();
  css.setProperty('--jar-strip','url("'+c.toDataURL()+'")');
 }
 if(dialog&&dialog.width){
  const w=dialog.width,h=dialog.height,c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  for(let i=0;i<4;i++){x.save();x.translate(i%2?c.width:0,i>1?c.height:0);x.scale(i%2?-1:1,i>1?-1:1);x.drawImage(dialog,0,0);x.restore()}
  css.setProperty('--jar-dialog','url("'+c.toDataURL()+'")');
 }
 if(icons&&icons.width){
  for(const [name,left,width] of [['menu',0,14],['open',14,15],['check',29,14],['close',43,15]]){
   const c=document.createElement('canvas');c.width=width;c.height=16;c.getContext('2d').drawImage(icons,left,0,width,16,0,0,width,16);
   css.setProperty('--jar-icon-'+name,'url("'+c.toDataURL()+'")');
  }
 }
 artReady=!!(strip&&strip.width&&dialog&&dialog.width&&icons&&icons.width&&dragon&&dragon.width);
 applyBarIcons();
}
const artTimer=setInterval(()=>{if(artReady||++artTries>60){clearInterval(artTimer);return}try{loadFrames()}catch(e){}},400);
function applyBarIcons(){
 if(!document.documentElement.style.getPropertyValue('--jar-icon-menu'))return;
 const root=document.getElementById('sq12-ui'),menu=document.getElementById('sq12-sm');if(!root)return;
 Array.from(root.querySelectorAll('#sq12-bar button')).forEach((b,i)=>{
  if(b.querySelector('span[style*="background"]'))b.dataset.jarIcon=i===0?(menu?'check':'menu'):(menu?'close':'open');
 });
}

/* Giữ nguyên ảnh, tên khu, vị trí và callback chọn khu của bản đồ hiện có. */
window.__jarMapSetup=function(box){
 if(box.__jarMapQueued)return;box.__jarMapQueued=true;
 requestAnimationFrame(()=>{
  box.__jarMapQueued=false;if(!box.isConnected)return;
  let parent=box.parentElement;if(!parent)return;
  const root=box.closest('#sq12-ui');if(root)root.classList.add('jar-map-view');
  if(parent===root||parent===document.body){const scroll=document.createElement('div');parent.insertBefore(scroll,box);scroll.append(box);parent=scroll}
  if(root)for(const child of root.children)if(child!==parent&&child.style.pointerEvents==='none'&&child.querySelector('.cn'))child.classList.add('jar-map-frame');
  parent.classList.add('jar-map-scroll');
  const layout=()=>{
   const w=parent.clientWidth||innerWidth,h=parent.clientHeight||innerHeight-30;
   const scale=Math.max(1,Math.min(w/240,h/320));
   box.style.setProperty('--jar-map-size',Math.round(480*scale)+'px');
   box.style.setProperty('--jar-map-font',Math.max(13,Math.round(12*scale))+'px');
  };
  layout();
  if(!box.__jarMapResize&&typeof ResizeObserver!=='undefined'){box.__jarMapResize=new ResizeObserver(()=>{if(box.isConnected)layout();else box.__jarMapResize.disconnect()});box.__jarMapResize.observe(parent)}
  const current=Array.from(box.querySelectorAll('[data-area]')).find(b=>b.dataset.area===box.dataset.current);
  if(current){const x=parseFloat(current.style.left)/100*box.offsetWidth,y=parseFloat(current.style.top)/100*box.offsetHeight;
   parent.scrollLeft=Math.max(0,x-parent.clientWidth/2);parent.scrollTop=Math.max(0,y-parent.clientHeight*.55)}
 });
};

// Chỉ đánh dấu DOM để bố trí lại; giữ nguyên dữ liệu và callback cộng điểm/học chiêu.
function decorate(){
 const root=document.getElementById('sq12-ui');if(root){
  for(const box of root.querySelectorAll('.sqp-in')){
   const hasStats=!!box.querySelector('.sgrid');box.classList.toggle('jar-info',hasStats);
   for(const grid of box.querySelectorAll('.sgrid'))grid.setAttribute('aria-label','Chỉ số nhân vật');
  }
 }
 const menu=document.getElementById('sq12-sm');if(menu){
  menu.setAttribute('aria-label','Menu game');
  for(const row of menu.children){
   if(row.tagName!=='DIV'||row.classList.contains('hd'))continue;
   const label=row.querySelector('span');if(label)for(const node of label.childNodes)if(node.nodeType===3){const clean=node.textContent.replace(/^[^\p{L}\p{N}]+/u,'');if(clean!==node.textContent)node.textContent=clean;break}
   row.setAttribute('tabindex','0');row.setAttribute('role','button');
   if(!row.dataset.jarKey){row.dataset.jarKey='1';row.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();row.click()}})}
  }

 }
 applyBarIcons();
 if(!artReady)try{loadFrames()}catch(e){}
}
let scheduled=false;
new MutationObserver(records=>{
 if(!records.some(r=>r.addedNodes.length||r.removedNodes.length))return;
 if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;decorate()});
}).observe(document.documentElement,{childList:true,subtree:true});
addEventListener('DOMContentLoaded',decorate);
})();
