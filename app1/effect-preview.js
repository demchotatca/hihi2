/* Xem toàn bộ hiệu ứng trên trận thử; bụi cờ chỉ là hiệu ứng hình ảnh. */
(function(){
'use strict';
function installEffectPreview(){
 window.__effectPreviewStart=function(){
  const id=Object.keys(MONS)[0];if(!id)throw Error('Chưa nạp quái');
  window.__battleTestStart(0,id,10,'jar');
  const entries=[];
  SK_ALL.filter(s=>s.el<3).forEach(s=>entries.push({name:'12jar · '+s.n,s:JSON.parse(JSON.stringify(s)),first:false}));
  window.__firstSkillRows.forEach((row,e)=>row.forEach((a,i)=>entries.push({name:'12sq · '+a[0],s:Object.assign({el:e,idx:i,n:a[0],t:a[3],p:a[2]},a[5]),first:true})));
  const bar=el('div');bar.id='effect-preview-bar';const select=el('select');select.setAttribute('aria-label','Hiệu ứng kỹ năng');
  entries.forEach((e,i)=>{const op=el('option',(i+1)+'/'+entries.length+' · '+e.name);op.value=i;select.append(op)});
  let index=0,auto=false,last=0;
  const show=()=>{if(!B||!B.test||!bar.isConnected)return;const e=entries[index];if(window.__customSkillEffects!==false&&!e.first&&e.s.el===2&&e.s.idx===6&&window.__ice400600&&!window.__ice400600.ready()){const board=B,selected=index;say('Đang tải chiêu 400600…');window.__ice400600.load().then(()=>{if(B===board&&index===selected&&bar.isConnected)show()}).catch(err=>{if(B===board&&bar.isConnected)say(err.message)});return}B.fx=[];B.anim={who:'me',t:now_()};B.elem=e.s.el;B.me.mp=100;select.value=String(index);(e.first?firstSkillFx:fxSkill)(e.s,'me');say('Xem hiệu ứng · '+e.name);draw()};
  const step=n=>{index=(index+n+entries.length)%entries.length;show()};
  select.onchange=()=>{index=Number(select.value);show()};
  const play=btn('Tự chạy',()=>{auto=!auto;last=now_();play.textContent=auto?'Dừng':'Tự chạy';play.setAttribute('aria-pressed',String(auto))});
  const close=()=>{auto=false;bar.remove();if(B)B.fx=[]};
  bar.append(select,btn('Trước',()=>step(-1)),btn('Xem lại',show),btn('Tiếp',()=>step(1)),play,btn('Đóng',close));ui.append(bar);show();
  const timer=setInterval(()=>{if(!bar.isConnected||!B||!B.test){clearInterval(timer);return}const current=entries[index],gap=window.__customSkillEffects!==false&&!current.first&&current.s.el===2?(current.s.idx===7?4800:current.s.idx===8?3000:2400):2400;if(auto&&now_()-last>=gap){last=now_();step(1)}},100);
 };
}
function chessDust(cells){
 if(!B||Math.random()>=.25)return;
 const colors=['#d4eeff','#ff89bb','#80e7ee','#b8ff85','#ead1ff','#ffdd74','#e5a5ff','#ffb0a0','#ffb24c'];
 let count=0;for(const cell of cells){if(count>=64)break;const type=B.g[cell],x=OX+cell%SIZE*CELL+CELL/2,y=OY+(cell/SIZE|0)*CELL+CELL/2;
  for(let k=0;k<4&&count<64;k++,count++)B.fx.push({k:'dust',x,y,vx:(Math.random()-.5)*24,vy:-8-Math.random()*18,color:colors[type]||'#eee',size:1+Math.floor(Math.random()*2),t0:now_()+k*12,dur:450+Math.random()*150});
 }
}
const previous=window.__shopFix;
window.__shopFix=function(source){
 let code=previous?previous(source):source;
 const anchor='function fight(mon,boss){';if(!code.includes(anchor))throw Error('Thiếu điểm nối trình xem hiệu ứng');
 code=code.replace(anchor,installEffectPreview.toString()+'\ninstallEffectPreview();\n'+chessDust.toString()+'\n'+anchor);
 const match='for(let f=1;f<7;f++){B.flash={cells,f};draw();await wait(CFG.delay/3);';
 if(!code.includes(match))throw Error('Thiếu điểm nối bụi ghép cờ');
 code=code.replace(match,'chessDust(cells);'+match);
 const paint='const p=Math.min(1,p0);';
 if(!code.includes(paint))throw Error('Thiếu bộ vẽ hiệu ứng');
 code=code.replace(paint,paint+"if(f.k==='dust'){cx.save();cx.globalAlpha=Math.max(0,1-p);cx.fillStyle=f.color;cx.fillRect(Math.round(f.x+f.vx*p),Math.round(f.y+f.vy*p+14*p*p),f.size,f.size);cx.restore();continue}");
 return code;
};
let queued=false;
new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;const panel=document.getElementById('g-pt');if(!panel||panel.querySelector('[data-effect-preview]'))return;const b=document.createElement('button');b.dataset.effectPreview='1';b.textContent='Tất cả hiệu ứng';b.style.cssText='padding:8px;color:#fff;background:#365d9c;border:1px solid #7ba5da';b.onclick=()=>{try{window.__effectPreviewStart();panel.remove()}catch(e){alert(e.message)}};panel.firstElementChild.append(b)})}).observe(document.documentElement,{childList:true,subtree:true});
})();

