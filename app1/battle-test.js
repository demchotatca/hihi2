/* Player test chạy trên bản sao dữ liệu; dùng hệ chiến đấu và sprite thật. */
(function(){
'use strict';
function decorateTest(){
 const panel=document.getElementById('g-pt');if(!panel||panel.querySelector('[data-battle-test]'))return;
 const bar=panel.firstElementChild,b=document.createElement('button');b.dataset.battleTest='1';b.textContent='⚔ Thử chiêu';b.style.cssText='padding:8px;color:white;background:#365d9c;border:1px solid #7ba5da';bar.append(b);
 b.onclick=()=>{
  const body=bar.nextElementSibling,g=window.__gx;body.textContent='';
  let mode='first';
  const tabs=document.createElement('div'),title=document.createElement('h3');title.textContent='12jar (mới) · Mana vô hạn';body.append(tabs,title);
  const jarTab=document.createElement('button'),firstTab=document.createElement('button');jarTab.textContent='12jar (mới)';firstTab.textContent='12sq — 36 chiêu';tabs.append(jarTab,firstTab);
  const choose=value=>{mode=value;title.textContent=(mode==='first'?'12sq — 36 chiêu':'12jar (mới)')+' · Mana vô hạn';jarTab.setAttribute('aria-pressed',String(mode==='jar'));firstTab.setAttribute('aria-pressed',String(mode==='first'));fillElements()};
  jarTab.onclick=()=>choose('jar');firstTab.onclick=()=>choose('first');
  const es=document.createElement('select'),ms=document.createElement('select'),lv=document.createElement('input');lv.type='number';lv.min='1';lv.max='500';lv.value='10';lv.setAttribute('aria-label','Cấp quái');
  function fillElements(){es.textContent='';g.EL().slice(0,mode==='first'?4:3).forEach((e,i)=>{const op=document.createElement('option');op.textContent=e.n+' · 9 chiêu';op.value=i;es.append(op)})}choose('first');
  Object.entries(g.mons()).forEach(([id,m])=>{const op=document.createElement('option');op.textContent=m.n;op.value=id;ms.append(op)});
  for(const x of [es,ms,lv]){x.style.cssText='display:block;width:100%;padding:10px;margin:10px 0;box-sizing:border-box';body.append(x)}
  const go=document.createElement('button');go.textContent='Vào trận thử';go.style.cssText='padding:12px;width:100%';go.onclick=()=>{try{window.__battleTestStart(+es.value,ms.value,+lv.value,mode);panel.remove()}catch(e){alert(e.message)}};body.append(go);
 };
}
let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;decorateTest()})}).observe(document.documentElement,{childList:true,subtree:true});
function installTest(){
 let testData=null,testChoice=null,normalSkills=null,curMode='jar',quick=false;
 function setSkills(mode){
  curMode=mode==='first'?'first':'jar';window.__customSkillEffects=curMode==='jar'?false:undefined;
  if(!normalSkills){normalSkills=JSON.parse(JSON.stringify(SK_ALL));window.__jarRows=[0,1,2,3].map(e=>normalSkills.filter(k=>k.el===e).sort((a,b)=>a.idx-b.idx))}
  const rows=mode==='first'?window.__firstSkillRows:null;
  SK_ALL.forEach((skill,index)=>{
   let next=normalSkills[index];
   if(rows){const a=rows[skill.el][skill.idx];next=Object.assign({id:skill.id,el:skill.el,idx:skill.idx,par:skill.par,n:a[0],cost:a[1],p:a[2],t:a[3],lv:a[4]},a[5])}
   for(const key of Object.keys(skill))delete skill[key];Object.assign(skill,JSON.parse(JSON.stringify(next)));
  });
 }
 window.__battleTestMode=()=>curMode;window.__skillSet=()=>curMode;window.__setSkillSet=m=>setSkills(m);
 window.__applySkillMode=()=>{if(testData)return false;setSkills(window.__skillMode==='sq'?'first':'jar');return true};
 window.__quickTest=()=>{const d=sd();quick=true;try{window.__battleTestStart(d.elem>3?0:d.elem||0,'9038',10,'first')}catch(e){quick=false;throw e}};window.__applySkillMode();
 window.__battleTestStart=function(ei,id,level,mode){window.__jarFx&&window.__jarFx.load().catch(()=>{});
  mode=mode==='first'?'first':'jar';
  const mon=MONS[id];if(!mon)throw Error('Không tìm thấy quái');
  if(B&&B.busy&&!B.over)throw Error('Đợi đòn đánh kết thúc');
  setSkills(mode);
  const original=testData||sd();testData=JSON.parse(JSON.stringify(original));
  testData.elem=ei;testData.fullMp=false;const cc=ch(testData);
  SK_ALL.forEach(s=>{cc.sk[s.id]=CFG.skillMax});testData.hp=maxHp(testData);
  testChoice=[ei,id,level,mode];fight({m:mon,lv:Math.max(1,Math.min(500,Number(level)||1)),alive:true,playerTest:quick},null);
  B.test=true;B.me.hp=B.me.max;B.me.mp=100;B.tl=9999;
  const bar=document.getElementById('sq12-bar');
  if(bar){bar.firstElementChild.onclick=()=>bSkillPanel();bar.lastElementChild.onclick=closeTest}
  if(bar&&window.__isAdmin===true)bar.firstElementChild.onclick=()=>bMenu();
  say('Trận thử · Mana vô hạn · Mở đủ 9 chiêu');refresh();
 };
 function closeTest(){testData=null;testChoice=null;window.__applySkillMode();const q=quick;quick=false;enterWorld(false);if(!q&&window.__ptest)window.__ptest()}
 window.__battleTestData=()=>testData;
 window.__battleTestEnd=function(win){
  B.over=true;B.busy=true;B.sel=-1;B.dead={who:win?'foe':'me',t0:now_()};
  say(win?'Đã hạ quái thử!':'Kết thúc trận thử');B.ub.textContent='';
  B.ub.append(btn('Đánh lại',()=>window.__battleTestStart(...testChoice)),btn('Chọn quái / hệ',closeTest));refresh();
 };
}
function classicSkillFx(s,who){
 if(window.__skillSet&&window.__skillSet()==='first')return firstSkillFx(s,who);
 if(s.el>2)return originalSkillFx(s,who);
 const me=who==='me',sx=me?56:188,tx=me?188:56,y=278,i=s.idx,e=s.el;
 const sprite=(name,w,h,cols,frames,x,Y,scale,dur,delay)=>fxS(name,w,h,cols,frames,x,Y,scale,dur,{delay:delay||0});
 const hit=(delay,big)=>fxHitAt(e,tx,y,!!big,delay);
 const aura=()=>{if(e===0)sprite('fire_aura_effect',32,32,3,6,sx,y,2.2,850);else if(e===1)sprite('lightning_body_effect',96,96,4,12,sx,y-12,.9,700);else sprite('barrier',68,67,3,3,sx,y,1.1,850)};
 if(e===0){
  if(i===2){sprite('jar/firerageext',50,43,1,1,sx,y,1.3,850);return}
  if(i===1){aura();return}
  if(i===3){sprite('jar/kfx_hellfire',44,59,7,7,tx,y,1.4,850);hit(180);return}
  if(i===0){sprite('jar/kfx_fireball',61,49,9,9,tx,y-12,1.2,600);return}
  fxProj(0,sx,tx);hit(500,i>=4);
  if(i===5)sprite('hiddendragonred',107,78,1,1,tx,y-12,1.2,900,350);
  if(i===8)for(let k=0;k<7;k++)sprite('phoenixfeather',20,20,6,6,tx-30+k*10,y-40,1.8,700,250+k*75);
 }else if(e===1){
  if(i===1||i===2){aura();return}
  const count=i===5?5:i===8?9:i===7?3:1;
  for(let k=0;k<count;k++)sprite('lightning_body_effect',96,96,4,12,tx+(k%3-1)*12,y-18,.85,300,k*90);
  hit(180,i>=4);
 }else{
  if(i===1){fxHeal(who);sprite('snowflake_effect',24,24,3,6,sx,y,2,650);return}
  if(i===2){sprite('jar/ice',54,52,4,4,tx,y,1.3,1000);hit(250);return}
  if(i===3){for(let k=0;k<4;k++)sprite('ice_aura_effect',32,32,3,6,tx-18+k*12,y,1.8,600,k*100);return}
  if(i===5)sprite('hiddendragonblue',107,78,1,1,tx,y-12,1.2,900,250);
  if(i===8)for(let k=0;k<5;k++)sprite('snowflake_effect',24,24,3,6,tx-24+k*12,y-35,2,650,k*110);
  else{fxProj(2,sx,tx);hit(500,i>=4)}
 }
 if(s.heal)fxHeal(who);
}
const previous=window.__shopFix;
window.__shopFix=function(source){
 const marker='const PAR=[null,0,1,0,3,4,0,6,7];';
 if(!source.includes(marker))throw Error('Không tìm thấy cấu hình 36 chiêu bản đầu');
 const fxStart=source.indexOf('function fxSkill(s,who){'),fxEnd=source.indexOf('async function smash(',fxStart);
 if(fxStart<0||fxEnd<0)throw Error('Thiếu hiệu ứng 36 chiêu bản đầu');
 const firstFx=source.slice(fxStart,fxEnd).replace('function fxSkill(', 'function firstSkillFx(');
 const captured=source.replace(marker,'window.__firstSkillRows=JSON.parse(JSON.stringify(SKD));'+marker);
 let code=previous?previous(captured):captured;
 function replace(a,b){if(!code.includes(a))throw Error('Thiếu điểm nối trận thử: '+a);code=code.replace(a,b)}
 replace('function sd(){','function sd(){const test=window.__battleTestData&&window.__battleTestData();if(test)return test;');
 replace('function fight(mon,boss){',installTest.toString()+'\ninstallTest();\nfunction fight(mon,boss){');
 replace('function endTurn(extra){','function endTurn(extra){if(B&&B.test){if(B.dot){hurt(B.foe,B.dot.per);if(--B.dot.turns<=0)B.dot=null}if(B.foe.hp<=0)return finish(true);if(B.me.hp<=0)return finish(false);B.turn="me";B.left=1;B.busy=false;B.me.mp=100;B.tl=9999;B.sel=-1;say("Trận thử · Dùng chiêu tiếp");refresh();return}');
 replace('function finish(win){','function finish(win){if(B&&B.test)return window.__battleTestEnd(win);');
 replace("if(!s||m.mp<s.cost)return;m.mp-=s.cost;","if(!s||(!B.test&&m.mp<s.cost))return;if(B.test)m.mp=100;else m.mp-=s.cost;");
 const start=code.indexOf('function fxSkill(s,who){'),end=code.indexOf('async function smash(',start);
 if(start<0||end<0)throw Error('Thiếu hiệu ứng chiêu');
 const old=code.slice(start,end).replace('function fxSkill(', 'function originalSkillFx(');
 code=code.slice(0,start)+firstFx+'\n'+old+'\n'+classicSkillFx.toString().replace('function classicSkillFx(', 'function fxSkill(')+'\n'+code.slice(end);
 return code;
};
})();
