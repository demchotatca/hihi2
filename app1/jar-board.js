/* Trạng thái bàn cờ dùng sprite JAR: chạm, chọn, quái đi và một mũi tên gợi ý. */
(function(){
'use strict';
const previous=window.__shopFix;
function jarBoardFrame(i,t,touch){
 if(!Number.isInteger(i)||i<0||i>=B.g.length)return;
 const im=img(touch?'focusmovechess1':'zoomfocus');if(!im)return;
 const fw=touch?29:42,fh=touch?29:42,frames=Math.max(1,Math.floor(im.width/fw)),frame=touch?0:Math.floor(t/160)%frames;
 const size=touch?CELL+1:CELL+2,x=OX+i%SIZE*CELL+(CELL-size)/2,y=OY+(i/SIZE|0)*CELL+(CELL-size)/2;
 cx.drawImage(im,frame*fw,0,fw,fh,Math.round(x),Math.round(y),size,size);
}
function jarBoardArrow(i,t,dx,dy){
 const im=img('arrowfocus1');if(!im)return;
 const x=OX+i%SIZE*CELL+CELL/2,y=OY+(i/SIZE|0)*CELL+CELL/2,bob=Math.floor(t/170)%2*2;
 cx.save();cx.translate(Math.round(x+dx*(CELL/2+3+bob)),Math.round(y+dy*(CELL/2+3+bob)));
 // Sprite gốc hướng lên: xoay mũi tên về tâm ô được chọn.
 cx.rotate(Math.atan2(-dy,-dx)+Math.PI/2);cx.drawImage(im,0,0,10,7,-5,-3,10,7);cx.restore();
}
function selOverlay(t){
 if(B.press>=0){jarBoardFrame(B.press,t,true);return}
 if(B.sel<0)return;
 for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]])jarBoardArrow(B.sel,t,dx,dy);
}
function hintDraw(t){
 const pair=B.hint;if(!pair||pair.length!==2||B.sel>=0||B.press>=0)return;
 const [a,b]=pair;if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=B.g.length||b>=B.g.length||!adjacent(a,b)||B.g[a]==null||B.g[b]==null||KT(B.g[a])===KT(B.g[b])){B.hint=null;return}
 swap(B.g,a,b);let valid;try{valid=runs(B.g).some(r=>r.cells.includes(a)||r.cells.includes(b))}finally{swap(B.g,a,b)}
 if(!valid){B.hint=null;return}
 // Chỉ một mũi tên chỉ từ quân a sang ô b. Không vẽ khung.
 const im=img('arrowfocus2')||img('arrowfocus1');if(!im)return;
 const dx=b%SIZE-a%SIZE,dy=(b/SIZE|0)-(a/SIZE|0),bob=Math.floor(t/170)%2*2;
 const x=OX+a%SIZE*CELL+CELL/2-dx*(7+bob),y=OY+(a/SIZE|0)*CELL+CELL/2-dy*(7+bob);
 cx.save();cx.translate(Math.round(x),Math.round(y));cx.rotate(Math.atan2(dy,dx)+Math.PI/2);cx.drawImage(im,0,0,10,7,-5,-3,10,7);cx.restore();
}
function bind(){let from=-1,px=0,py=0;
 const cell=e=>{const r=cv.getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)*cv.width/r.width-OX)/CELL),y=Math.floor(((e.clientY-r.top)*cv.height/r.height-OY)/CELL);return x>=0&&x<SIZE&&y>=0&&y<Math.ceil(B.g.length/SIZE)?y*SIZE+x:-1};
 const ready=()=>B&&!B.busy&&!B.over&&B.turn==='me';
 const clear=()=>{from=-1;if(B){B.press=-1;draw()}};
 cv.onpointerdown=e=>{if(!ready())return;from=cell(e);px=e.clientX;py=e.clientY;B.press=from;B.hint=null;cv.setPointerCapture?.(e.pointerId);draw()};
 cv.onpointermove=e=>{if(!ready()||from<0)return;B.press=cell(e)===from?from:-1;draw()};
 cv.onpointerup=e=>{const i=from,pressed=B&&B.press;clear();if(!ready()||i<0)return;const dx=e.clientX-px,dy=e.clientY-py;
  if(Math.hypot(dx,dy)>18){const x=i%SIZE,y=i/SIZE|0,hor=Math.abs(dx)>Math.abs(dy),nx=x+(hor?Math.sign(dx):0),ny=y+(hor?0:Math.sign(dy));if(cell(e)>=0&&nx>=0&&nx<SIZE&&ny>=0&&ny<Math.ceil(B.g.length/SIZE))play(i,ny*SIZE+nx);return}
  if(pressed!==i||cell(e)!==i)return;
  if(B.sel>=0&&adjacent(B.sel,i)){play(B.sel,i);return}B.sel=B.sel===i?-1:i;B.selT=now_();draw()};
 cv.onpointercancel=clear;cv.onlostpointercapture=clear;
}
window.__shopFix=function(source){
 let code=previous?previous(source):source;
 code=code.replace('Gợi ý: thử đổi 2 ô đang sáng','Gợi ý: đổi quân theo mũi tên');
 function replace(start,end,body){const a=code.indexOf(start),b=code.indexOf(end,a+start.length);if(a<0||b<0)throw Error('Thiếu điểm nối bàn cờ JAR: '+start);code=code.slice(0,a)+body+'\n'+code.slice(b)}
 replace('function selOverlay(t){','function status(){',jarBoardFrame.toString()+'\n'+jarBoardArrow.toString()+'\n'+selOverlay.toString());
 const hintStart=code.indexOf('function hintDraw(t){'),hintEnd=code.indexOf('\nfunction ',hintStart+1);if(hintStart<0||hintEnd<0)throw Error('Thiếu điểm nối gợi ý');code=code.slice(0,hintStart)+hintDraw.toString()+code.slice(hintEnd);
 replace('function bind(){','function resultPanel(',bind.toString());
 const render="if(B.sel>=0&&!B.busy&&!B.hint)selOverlay(t);";
 if(!code.includes(render))throw Error('Thiếu bộ vẽ chọn cờ');
 code=code.replace(render,"if((B.sel>=0||B.press>=0)&&!B.busy&&!B.over)selOverlay(t);if(B.foePick&&B.turn==='foe'&&!B.over)for(const i of B.foePick)jarBoardFrame(i,t,false);");
 const play='async function play(a,b){';if(!code.includes(play))throw Error('Thiếu lượt đi quái');
 code=code.replace(play,play+"if(B.turn==='foe'){const board=B,stamp=token;B.hint=null;B.press=-1;B.sel=-1;B.foePick=[a];draw();await wait(180);if(token!==stamp||B!==board||B.over)return;B.foePick=[a,b];draw();await wait(220);if(token!==stamp||B!==board||B.over)return;B.foePick=null;}");
 return code;
};
})();

