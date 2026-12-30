/* Viền a_45, phân cách a_92 và sprite nguyên bản trong 12jar. */
(function(){
'use strict';
window.__jarDividerPaint=function(g,w){function line(x,y,X,Y){const dx=Math.abs(X-x),sx=x<X?1:-1,dy=-Math.abs(Y-y),sy=y<Y?1:-1;let e=dx+dy;for(;;){g.fillRect(x,y,1,1);if(x===X&&y===Y)break;const q=2*e;if(q>=dy){e+=dy;x+=sx}if(q<=dx){e+=dx;y+=sy}}}g.fillStyle='#adb1b0';line(((0+Math.trunc((w/2)))-1),6,((0+Math.trunc((w/2)))-1),(6-4));line(((0+Math.trunc((w/2)))+1),6,((0+Math.trunc((w/2)))+1),(6-4));line(((0+Math.trunc((w/2)))-1),(6-4),((0+Math.trunc((w/2)))-4),(6-4));line(((0+Math.trunc((w/2)))+1),(6-4),((0+Math.trunc((w/2)))+4),(6-4));line(((0+Math.trunc((w/2)))-4),(6-4),((0+Math.trunc((w/2)))-4),(6-2));line(((0+Math.trunc((w/2)))+4),(6-4),((0+Math.trunc((w/2)))+4),(6-2));line(((0+Math.trunc((w/2)))-4),(6-2),((0+Math.trunc((w/2)))-3),(6-2));line(((0+Math.trunc((w/2)))+4),(6-2),((0+Math.trunc((w/2)))+3),(6-2));line(((0+Math.trunc((w/2)))-1),6,(0+17),6);line(((0+Math.trunc((w/2)))+1),6,((0+w)-18),6);g.fillStyle='#bababa';line((0+16),6,(0+14),6);line(((0+w)-17),6,((0+w)-15),6);g.fillStyle='#c6c4c2';line((0+13),6,(0+11),6);line(((0+w)-14),6,((0+w)-12),6);g.fillStyle='#d1d2d2';line((0+10),6,(0+9),6);line(((0+w)-11),6,((0+w)-10),6);g.fillStyle='#cfcccb';line((0+8),6,(0+8),6);line(((0+w)-9),6,((0+w)-9),6);g.fillStyle='#dfdfdf';line((0+7),6,(0+7),6);line(((0+w)-8),6,((0+w)-8),6);g.fillStyle='#d0dadc';line((0+6),6,(0+5),6);line(((0+w)-7),6,((0+w)-6),6);g.fillStyle='#dfdfdf';line((0+4),6,(0+2),6);line(((0+w)-5),6,((0+w)-3),6);g.fillStyle='#e9e9e9';line((0+1),6,0,6);line(((0+w)-2),6,((0+w)-1),6);};

window.__jarCompactItemText=function(text,keepTitle){
 return String(text||'').split('\n').map((line,i)=>{
  line=line.replace(/\s*\([^)]*\)/g,'').trim();if(i===0&&keepTitle)return line;
  if(/^(?:Yêu cầu cấp|Độ bền|Cần |Giá|Còn |HP|DEF|ATK|Nhảy|Chí mạng|Xuyên giáp|Né |Phản|Hút máu|[+-]\s*\d)/i.test(line))return line;
  const heal=line.match(/hồi\s*(\d+)\s*(máu|mana|nội lực)/i);if(heal)return (heal[2]==='máu'?'HP':'Nội lực')+' +'+heal[1];
  return '';
 }).filter(Boolean).join('\n');
};
const fix=window.__shopFix;
window.__shopFix=function(code){code=fix?fix(code):code;return code.replace('function itDesc(i){','function itDesc(i){return window.__jarCompactItemText(jarOriginalItemDesc(i),true)}function jarOriginalItemDesc(i){')};
let loaded=null,images={},pending=false;
function load(){const data=window.__jarUi218;if(!data||loaded===data)return;loaded=data;for(const key of ['corner','spark','focus'])if(data[key]){const im=new Image();im.onload=schedule;im.src='data:image/png;base64,'+data[key];images[key]=im}const root=document.documentElement.style;for(const key of ['spark','focus'])if(data[key])root.setProperty('--jar-'+key,'url("data:image/png;base64,'+data[key]+'")')}
function frame(panel){
 panel.classList.add('jar-original-panel');panel.dataset.fr='1';if(getComputedStyle(panel).position==='static')panel.style.position='relative';
 for(const child of panel.children)if(child.classList.contains('sqfr-i')||child.classList.contains('cn')||(child.tagName==='CANVAS'&&child.style.pointerEvents==='none'&&!child.classList.contains('jar-original-frame'))||(child.tagName==='I'&&child.style.pointerEvents==='none'))child.style.setProperty('display','none','important');
 let cv=panel.querySelector(':scope>.jar-original-frame');if(!cv){cv=document.createElement('canvas');cv.className='jar-original-frame';cv.setAttribute('aria-hidden','true');panel.append(cv);if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(()=>{if(!panel.isConnected){ro.disconnect();return}drawFrame(panel,cv)});ro.observe(panel)}}drawFrame(panel,cv);
}
function drawFrame(panel,cv){
 const rect=panel.getBoundingClientRect(),scale=Math.max(1,Math.min(2,innerWidth/240)),w=Math.max(20,Math.round(rect.width/scale)),h=Math.max(26,Math.round(rect.height/scale));
 const corner=images.corner;if(!corner||!corner.complete||!corner.naturalWidth)return;
 const sig=w+':'+h;if(cv.dataset.size===sig)return;cv.dataset.size=sig;cv.width=w;cv.height=h;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
 const color=n=>'#'+n.toString(16).padStart(6,'0'),rectLine=(x,y,W,H)=>{g.fillRect(x,y,W+1,1);g.fillRect(x,y+H,W+1,1);g.fillRect(x,y,1,H+1);g.fillRect(x+W,y,1,H+1)};
 g.fillStyle=color(51967);rectLine(1,1,w-3,h-3);g.fillStyle=color(9975807);rectLine(2,3,w-5,h-7);g.fillStyle=color(8972031);g.fillRect(2,2,w-4,1);g.fillRect(2,h-3,w-4,1);g.fillStyle=color(9975807);g.fillRect(4,0,w-8,1);g.fillRect(4,h-1,w-8,1);g.fillRect(0,4,1,h-8);g.fillRect(w-1,4,1,h-8);
 for(let i=0;i<4;i++){g.save();g.translate(i%2?w:0,i>1?h:0);g.scale(i%2?-1:1,i>1?-1:1);g.drawImage(corner,0,0);g.restore()}
}
function divider(node){
 node.classList.add('jar-original-divider');let cv=node.querySelector(':scope>canvas');if(!cv){node.textContent='';cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');node.append(cv)}
 const w=Math.max(24,Math.round(node.getBoundingClientRect().width/1.5));if(cv.width===w&&cv.height===8)return;cv.width=w;cv.height=8;window.__jarDividerPaint(cv.getContext('2d'),w);
}
function scan(){load();
 for(const node of document.querySelectorAll('#sq12-ui .sqp-in,#sq12-skp .kp,#sq12-idlg>.bx,#g-dl>div,#sq12-sm,#sq12-dlg,#sq12-dlgx,#sq12-res,#sq12-ui .pn,#jar-shop .js-win,#jar-shop .js-menu'))frame(node);
 for(const node of document.querySelectorAll('#sq12-ui .hr,.jar-divider,#g-ov .jar-divider'))divider(node);
 const root=document.getElementById('sq12-ui');if(root)for(const child of root.children)if(child.style.pointerEvents==='none'&&child.querySelector('.cn'))child.style.setProperty('display','none','important');
}
function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;scan()})}
new MutationObserver(records=>{if(records.some(r=>r.addedNodes.length))schedule()}).observe(document.documentElement,{childList:true,subtree:true});
addEventListener('resize',schedule);const timer=setInterval(()=>{if(window.__jarUi218){load();schedule();clearInterval(timer)}},200);schedule();
})();
