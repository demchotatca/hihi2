/* Bảng 12jar dùng chung cho học chiêu, chọn chiêu trong trận và thông tin đồ. */
(function(){
'use strict';
const oldFix=window.__shopFix;
function jarSkillPanel(box,ei,selected,battle){
 const d=sd(),cc=ch(d),list=skillsOf(ei);if(!list.length)return;
 box.classList.add('jar-skills');
 const header=el('div',null,'jar-skill-header'),label=el('span',battle?'Tuyệt Chiêu':'Điểm Kỹ Năng'),points=el('span',null,'sbox');
 header.append(label,points);box.append(header);
 const tree=el('div',null,'jar-skill-tree'),art=el('canvas',null,'jar-tree-art');art.width=164;art.height=200;tree.append(art);
 const treeImage=new Image(),paint=()=>{if(!tree.isConnected||!treeImage.complete||!treeImage.naturalWidth)return;const g=art.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,164,200);g.drawImage(treeImage,0,0,82,200);g.save();g.translate(164,0);g.scale(-1,1);g.drawImage(treeImage,0,0,82,200);g.restore()};
 treeImage.onload=paint;if(window.__jarTreeUrl)treeImage.src=window.__jarTreeUrl;
 const positions=[[81.5,16.5],[81.5,106.5],[81.5,157.5],[16,82],[16,133],[16,184],[147,82],[147,133],[147,184]],buttons=[];
 const details=el('div',null,'jar-skill-details'),name=el('div',null,'jar-skill-name'),level=el('div',null,'jar-skill-level'),desc=el('div',null,'jar-skill-description'),requirement=el('div',null,'jar-skill-requirement');
 details.append(name,level,desc,requirement);
 const actions=el('div',null,'jar-skill-actions'),action=btn(battle?'Dùng':'Học',()=>{});actions.append(action);
 let idx=Math.max(0,Math.min(list.length-1,selected||0));
 const update=()=>{
  const s=list[idx],lv=skLv(cc,s),parent=s.par?SKBY[s.par]:null,pr=parent?skLv(cc,parent):1,free=skFree(d,cc),open=d.level>=s.lv&&pr>=1;
  points.textContent=battle?((B&&B.me?B.me.mp:0)+' nội lực'):String(free);
  buttons.forEach((b,i)=>{b.classList.toggle('sel',i===idx);b.setAttribute('aria-pressed',String(i===idx));const learned=skLv(cc,list[i]);b.classList.toggle('off',learned<1);b.querySelector('small').textContent=learned>0?String(learned):''});
  name.textContent=s.n;level.textContent=(lv>0?'Cấp '+lv+'/'+CFG.skillMax:'Chưa học')+' · '+s.cost+' nội lực';desc.textContent=s.d||'';
  requirement.textContent=!battle&&!open?'Yêu cầu cấp: '+s.lv+(pr<1?' · Học '+parent.n+' trước':''):'';
  action.textContent=battle?'Dùng':lv>0?'Nâng cấp':'Học';
  action.disabled=battle?!(B&&B.turn==='me'&&!B.busy&&!B.over&&lv>0&&B.me.mp>=s.cost):(!open||free<1||lv>=CFG.skillMax||(d.toolSk&&(cc.sk[s.id]!=null?cc.sk[s.id]:(s.root?1:0))<1));
 };
 list.forEach((s,i)=>{const b=btn('',()=>{idx=i;update()},'jar-skill-node'),p=positions[i];if(!p)return;b.style.left=p[0]/164*100+'%';b.style.top=p[1]/200*100+'%';b.setAttribute('aria-label',s.n);
  const icon=window.__skIco&&window.__skIco(ei,s.idx==null?i:s.idx,1);if(icon)icon.style.backgroundPosition=((s.idx==null?i:s.idx)/8*100)+'% '+(ei/3*100)+'%';b.append(icon||elIcon(ei,1),el('small',''));tree.append(b);buttons.push(b)});
 action.onclick=()=>{update();if(action.disabled)return;const s=list[idx];if(battle){document.getElementById('sq12-skp').remove();skill(s.id)}else{const lv=skLv(cc,s);cc.sk[s.id]=lv+1;save();update()}};
 if(battle)actions.append(btn('Đóng',()=>{const ov=document.getElementById('sq12-skp');if(ov)ov.remove()}));
 box.append(tree,details,actions);update();requestAnimationFrame(paint);
 if(battle){const timer=setInterval(()=>{if(!box.isConnected){clearInterval(timer);return}update()},200)}
}
function skillScreen(ei,idx){const d=sd(),box=panel({onLeft:()=>charMenu()});jarSkillPanel(box,ei==null?d.elem:ei,idx,false)}
function bSkillPanel(){
 if(!B)return;const old=document.getElementById('sq12-skp');if(old)old.remove();
 const c=ch(sd()),list=skillsOf(B.elem);if(!list.length)return;
 const ov=el('div');ov.id='sq12-skp';ov.className='jar-battle-skills';const box=el('div',null,'kp');ov.append(box);ui.append(ov);
 const icons=el('div',null,'jar-battle-icons'),divider=el('div',null,'jar-divider'),name=el('div',null,'jar-battle-name'),mana=el('div',null,'jar-battle-mana'),desc=el('div',null,'jar-battle-description'),bar=el('div',null,'jar-battle-bar');
 const use=btn('Dùng',()=>{},'jar-action'),close=btn('Đóng',()=>ov.remove(),'jar-action');bar.append(use,close);box.append(icons,divider,name,mana,desc,bar);
 let idx=Math.max(0,list.findIndex(s=>skLv(c,s)>0));const buttons=[];
 const update=()=>{const s=list[idx],lv=skLv(c,s),cost=typeof skillCost==='function'?skillCost(s):s.cost,mine=B&&B.turn==='me'&&!B.busy&&!B.over,ok=mine&&lv>0&&B.me.mp>=cost;use.disabled=!ok;buttons.forEach((b,i)=>{b.classList.toggle('sel',i===idx);b.classList.toggle('off',!mine||skLv(c,list[i])<1||B.me.mp<(typeof skillCost==='function'?skillCost(list[i]):list[i].cost));b.setAttribute('aria-pressed',String(i===idx))});name.textContent=s.n;mana.textContent='Mana: '+cost+(lv<1?' · Chưa học':'');const text=s.d||(typeof skDesc==='function'?skDesc(s,Math.max(1,lv)):'');desc.replaceChildren();String(text).split(/(\d+(?:[.,]\d+)?%?)/).forEach((part,i)=>desc.append(i%2?el('b',part):document.createTextNode(part)));};
 list.forEach((s,i)=>{const button=btn('',()=>{idx=i;update()},'jar-battle-icon');button.setAttribute('aria-label',s.n);const icon=window.__skIco&&window.__skIco(B.elem,s.idx==null?i:s.idx,1);if(icon)icon.style.backgroundPosition=((s.idx==null?i:s.idx)/8*100)+'% '+(B.elem/3*100)+'%';button.append(icon||elIcon(B.elem,1));icons.append(button);buttons.push(button)});
 use.onclick=()=>{update();if(use.disabled)return;const id=list[idx].id;ov.remove();skill(id)};update();
 const timer=setInterval(()=>{if(!ov.isConnected){clearInterval(timer);return}update()},200);
 ov.onclick=e=>{if(e.target===ov)ov.remove()};
}
window.__shopFix=function(source){
 let code=oldFix?oldFix(source):source;
 const swap=(start,end,replacement)=>{const a=code.indexOf(start),b=code.indexOf(end,a+start.length);if(a<0||b<0)throw Error('Không tìm thấy bảng 12SQ: '+start);code=code.slice(0,a)+replacement+'\n'+code.slice(b)};
 swap('function skillScreen(ei,idx){','function charMenu(){',jarSkillPanel.toString()+'\n'+skillScreen.toString());
 swap('function bSkillPanel(){','function hintDraw(',bSkillPanel.toString());
 code=code.replace('window.__gx={','window.__gx={stats:()=>{const d=sd(),c=ch(d),p=pstat(d),x=exs(d);return {atk:p.atk,def:p.def,acc:30+c.st.agi,dodge:Math.min(50,p.dodge+x.dodge),hp:maxHp(d),crit:Math.min(75,8+c.st.agi*.3+x.crit)}},portrait:()=>dollCanvas(sd(),80,84,1),');
 return code;
};

/* Trang bị và cửa hàng cùng dùng icon ở giữa, tên, đường phân cách, thông số. */
function itemLayout(box){
 if(box.dataset.jarItem)return;const head=box.querySelector(':scope>.hd,:scope>.row');if(!head||!head.querySelector('b'))return;
 box.dataset.jarItem='1';box.classList.add('jar-item-info');head.classList.add('jar-item-head');
 const icon=head.firstElementChild;if(icon&&icon.tagName!=='B'){const slot=document.createElement('div');slot.className='jar-item-icon';icon.before(slot);slot.append(icon)}
 const ds=box.querySelector(':scope>.ds,:scope>pre');if(ds){
  const text=ds.textContent;ds.textContent='';ds.classList.add('jar-item-lines');
  for(const textLine of window.__jarCompactItemText(text).split('\n').filter(Boolean)){const row=document.createElement('div');row.className='jar-item-line';row.textContent=textLine;if(/\+\d|ATK|DEF|HP|chí mạng|xuyên giáp|hút máu/i.test(textLine))row.classList.add('bonus');if(/^Giá|Cần |Yêu cầu/i.test(textLine))row.classList.add('requirement');ds.append(row)}
 }
 const old=box.querySelector(':scope>.jar-divider');if(!old){const divider=document.createElement('div');divider.className='jar-divider';head.after(divider)}
}
let queued=false;
new MutationObserver(records=>{if(!records.some(r=>r.addedNodes.length))return;if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;document.querySelectorAll('#sq12-idlg>.bx,#g-dl>div:not(:has(.g-form))').forEach(itemLayout)})}).observe(document.documentElement,{childList:true,subtree:true});
})();

