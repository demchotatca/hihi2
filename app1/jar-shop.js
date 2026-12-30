/* Cửa hàng 12jar: kích thước, màu và thao tác theo màn cửa hàng gốc (lưới 240 điểm ngang).
   Dữ liệu, giá, túi đồ lấy từ shop.js qua api. Không chứa ảnh; ảnh lấy từ kho riêng khi có. */
(function(){
'use strict';
const oldFix=window.__shopFix;
window.__shopFix=function(source){
 const code=oldFix?oldFix(source):source;
 // Bản sao nhân vật để mặc thử: không đụng tới đồ thật và không lưu.
 return code.replace('window.__gx={',`window.__gx={shopLook:list=>{
  const d=JSON.parse(JSON.stringify(sd())),c=ch(d),own=d.eqG&&d.eqG[d.gender];
  for(const it of list){c.eq[it.slot]=it.id;if(own)own[it.slot]=it.id}
  const p=pstat(d),x=exs(d);
  return {portrait:dollCanvas(d,80,84,1),stats:{atk:p.atk,def:p.def,acc:30+c.st.agi,dodge:Math.min(50,p.dodge+x.dodge),hp:maxHp(d),crit:Math.min(75,8+c.st.agi*.3+x.crit)}}},`);
};

const el=(t,cls,txt)=>{const e=document.createElement(t);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const dots=(n,s)=>String(Math.max(0,Math.round(n||0))).replace(/\B(?=(\d{3})+$)/g,s||'.');
const NAMES=[['hat','Mũ, tóc'],['cloth','Quần áo'],['weapon','Vũ khí'],['wing','Cánh'],['ring','Nhẫn'],['pet','Thú cưng'],['potion','Thuốc'],['use','Vật dụng'],['card','Thẻ'],['badge','Huy hiệu'],['other','Khác']];
const STAT=[['atk',' sức tấn công'],['def',' phòng thủ'],['hp',' sinh lực'],['crit','% chí mạng'],['dodge','% né tránh'],['pierce','% đánh xuyên giáp'],['reflect','% phản sát thương'],['ls','% hút máu'],['jump','% nhảy']];
const WEAR=['hat','cloth','weapon','wing','ring'],PAGE=20;
let api=null,root=null,ui={},layers=[],openCats=new Set(),shown={},picked=null,cart={},base=null;

const unit=()=>parseFloat(getComputedStyle(root).getPropertyValue('--upx'))||1.5;
const setUnit=()=>{if(root){const u=Math.min(innerWidth/240,2.4);root.style.setProperty('--u',u+'px');root.style.setProperty('--upx',u)}};
const gx=()=>window.__gx,player=()=>gx().sd(),ken=()=>player().ken||0;
const items=()=>api.entries().filter(x=>x.shop);
const canTry=x=>!!x.it&&WEAR.includes(x.slot)&&!(x.it.gender&&x.it.gender!==player().gender);
const cartList=()=>Object.values(cart).filter(Boolean);

/* ---- khung trên: chân dung và sáu chỉ số; mặc thử thì tăng xanh, giảm đỏ ---- */
function look(list){
 const g=gx();
 if(g.shopLook)try{return g.shopLook(list.map(x=>x.it))}catch(e){}
 return {portrait:g.portrait?g.portrait():null,stats:g.stats?g.stats():{}};
}
function drawHead(){
 if(!base)base=look([]).stats;
 const now=look(cartList());ui.face.textContent='';if(now.portrait)ui.face.append(now.portrait);
 for(const [k,node] of Object.entries(ui.stat)){const v=now.stats[k],b=base[k];node.textContent=Number.isFinite(v)?Math.round(v)+(k==='crit'?'%':''):'0';node.className=v>b?'up':v<b?'down':''}
}

/* ---- danh sách xổ theo loại ---- */
function row(x){
 const b=el('button','js-row');b.type='button';b.dataset.id=x.id;
 const pic=el('span','js-pic');pic.append(api.icon(x,Math.round(32*unit())));
 const name=el('span','js-name'+(x.it&&WEAR.includes(x.slot)?' gear':''),x.n),price=el('span','js-price',x.view?'Chưa bán':'Giá: '+dots(x.price,',')+' Ken');
 b.append(pic,name,price);mark(b,x);
 b.onclick=()=>{picked=x.id;for(const r of ui.list.querySelectorAll('.focus'))r.classList.remove('focus');b.classList.add('focus');rowMenu(x,b)};
 return b;
}
function mark(b,x){b.classList.toggle('focus',picked===x.id);b.classList.toggle('try',!!cart[x.slot]&&cart[x.slot].id===x.id)}
function drawList(){
 const all=items(),top=ui.list.scrollTop;ui.list.textContent='';
 // Loại và thứ tự như jar; món chủ tự thêm ngoài danh mục jar xếp theo loại ở cuối.
 const js=api.stock&&api.stock(),groups=(js?js.cats:[]).map((c,i)=>['jar'+i,c.n,all.filter(x=>x.jcat===i).sort((a,b)=>a.jat-b.jat)]);
 for(const [k,n] of NAMES)groups.push([k,n,all.filter(x=>x.jcat==null&&x.cat===k)]);
 for(const [k,n,list] of groups){
  if(!list.length)continue;
  const on=openCats.has(k),count=on?Math.min(list.length,shown[k]||PAGE):0;
  const h=el('button','js-cat'+(on?' open':'')+(picked==='cat:'+k?' focus':''));h.type='button';h.setAttribute('aria-expanded',String(on));
  h.append(el('i'),el('span',null,n+' ('+(on&&count<list.length?count+'/':'')+list.length+')'));
  h.onclick=()=>{picked='cat:'+k;on?openCats.delete(k):openCats.add(k);drawList()};
  ui.list.append(h);
  for(const x of list.slice(0,count))ui.list.append(row(x));
  if(on&&count<list.length){const more=el('button','js-more','Xem thêm...');more.type='button';more.onclick=()=>{shown[k]=count+PAGE;drawList()};ui.list.append(more)}
 }
 if(!ui.list.children.length)ui.list.append(el('p','js-empty','Chưa có món nào trong cửa hàng.'));
 ui.list.scrollTop=top;
}
function marks(){const all=items();for(const r of ui.list.querySelectorAll('.js-row')){const x=all.find(i=>i.id===r.dataset.id);if(x)mark(r,x)}}
function drawKen(){ui.ken.textContent=dots(ken())+'Ken'}

/* ---- các lớp nổi và hai nút dưới đáy ---- */
function bar(){
 const top=layers[layers.length-1],set=(b,def)=>{b.textContent='';b.className='';b.hidden=!def;b.onclick=null;if(!def)return;b.setAttribute('aria-label',def[0]);
  if(def[2]&&document.documentElement.style.getPropertyValue('--jar-icon-'+def[2])){b.className='ic';b.style.setProperty('--ic','var(--jar-icon-'+def[2]+')')}else b.textContent=def[0];b.onclick=def[1]};
 set(ui.left,top?top.left:['Menu',mainMenu,'menu']);set(ui.right,top?top.right:['Đóng',leave,'close']);
}
function layer(box,left,right,opt){
 const veil=el('div','js-veil');veil.append(box);const l={veil,left,right:right||['Đóng',()=>drop(l)]};
 veil.onclick=e=>{if(e.target===veil&&!(opt&&opt.stay))drop(l)};
 ui.stage.append(veil);layers.push(l);bar();return l;
}
function drop(l){const i=layers.indexOf(l);if(i<0)return;l.veil.remove();layers.splice(i,1);bar()}
function win(cls){return el('div','js-win'+(cls?' '+cls:''))}

/* bảng chọn trượt vào từ bên phải, ngang món vừa chạm */
function menu(list,anchor){
 const box=el('div','js-menu');let l,sel=0;const rows=list.map(([t,fn],i)=>{const b=el('button',i?'':'on',t);b.type='button';b.onclick=()=>{drop(l);fn()};box.append(b);return b});
 l=layer(box,['Chọn',()=>rows[sel].click(),'check'],['Trở về',()=>drop(l),'close']);
 const st=ui.stage.getBoundingClientRect(),h=box.offsetHeight,y=anchor?anchor.getBoundingClientRect().top-st.top:st.height-h;
 box.style.top=Math.max(0,Math.min(y,st.height-h))+'px';if(!anchor)box.classList.add('low');
}
function rowMenu(x,b){
 const list=[];
 if(canTry(x)){const on=cart[x.slot]&&cart[x.slot].id===x.id;list.push([on?'Cởi ra':'Mặc thử',()=>{if(on)delete cart[x.slot];else cart[x.slot]=x;tryLoad(x);drawHead();marks()}])}
 list.push(['Mua',()=>x.view?say('Món này chưa có công dụng trong game nên chưa bán.'):x.slot==='potion'?quantity(x):ask('Bạn muốn mua món đồ này không?','Có','Không',()=>pay([x]))],['C.Tiết',()=>detail(x)]);
 menu(list,b);
}
// Nhẫn không có lớp hình mặc lên người: không tải, kẻo game báo thiếu ảnh.
function tryLoad(x){const g=gx();if(!g.preload||!x.it||!['hat','cloth','weapon','wing'].includes(x.slot))return;Promise.resolve(g.preload(x.slot==='wing'?['offline/'+x.it.g+'00']:['hoalu/l_'+x.id])).then(()=>{if(root)drawHead()}).catch(()=>{})}
function mainMenu(){menu([['Giỏ hàng',()=>cartList().length?basket():say('Giỏ hàng đang trống. Chạm món đồ rồi chọn Mặc thử.')],['Đóng',leave]])}

/* ---- hộp thông tin ---- */
function line(text,cls){return el('div','js-line'+(cls?' '+cls:''),text)}
function itemLines(x){
 const it=x.it,d=player(),out=[line('Yêu cầu cấp: '+it.lv,d.level<it.lv&&!d.toolWear?'red':'')];
 for(const [k,n] of STAT){const v=it[k];if(v)out.push(line((v>0?'+ ':'- ')+Math.abs(v)+n,'blue'))}
 if(x.desc)out.push(line(x.desc,'red'));
 if(it.gender&&it.gender!==d.gender)out.push(line(it.gender==='m'?'Đồ dành cho NAM':'Đồ dành cho NỮ','red'));
 return out;
}
function detail(x){
 if(x.it&&WEAR.includes(x.slot)){
  const w=win('js-info'),pic=el('div','js-big');pic.append(api.icon(x,Math.round(32*unit())));
  w.append(pic,el('div','js-title gear',x.n),el('div','jar-divider'),...itemLines(x));layer(w,null);return;
 }
 const w=win('js-use'),a=el('div','js-sub js-one'),pic=el('div','js-slot'),b=el('div','js-sub');pic.append(api.icon(x,Math.round(30*unit())));
 a.append(pic,el('b',null,x.n));b.textContent=useText(x);w.append(el('b','js-head','Chi Tiết'),a,b);layer(w,null);
}
function useText(x){
 if(x.desc)return x.desc;
 if(x.slot==='pet')return 'Mua về vào chuồng ở cấp 1.';
 const p=window.__pots&&window.__pots(player())[x.id];
 return p?'Hồi '+(p.hp?p.hp+' máu':p.mp+' mana')+' trong trận, mỗi trận dùng 1 lần. Mỗi lần mua được 10 bình.':'';
}

/* ---- hỏi, báo, chọn số lượng, giỏ hàng ---- */
function ask(text,yes,no,fn,other){
 const w=win('js-ask'),f=el('div','js-yn'),a=el('button',null,yes),b=el('button',null,no);let l;a.type=b.type='button';
 a.onclick=()=>{drop(l);fn()};b.onclick=()=>{drop(l);if(other)other()};f.append(a,b);w.append(el('b',null,'Chú ý'),el('p',null,text),f);l=layer(w,null,[no,()=>b.click()],{stay:1});
}
function say(text){const w=win('js-ask'),f=el('div','js-yn'),b=el('button',null,'Đóng');b.type='button';let l;b.onclick=()=>drop(l);f.append(b);w.append(el('b',null,'Chú ý'),el('p',null,text),f);l=layer(w,null)}
function quantity(x){
 const w=win('js-qty'),top=el('div','js-one'),pic=el('div','js-slot'),r=el('div','js-count'),box=el('output',null,'1'),up=el('button','up'),dn=el('button','dn'),sum=el('span');let n=1,l;
 const max=()=>Math.max(1,Math.min(50,x.price>0?Math.floor(ken()/x.price):50));
 up.type=dn.type='button';up.setAttribute('aria-label','Tăng');dn.setAttribute('aria-label','Giảm');
 const draw=()=>{box.textContent=n;up.disabled=n>=max();dn.disabled=n<=1;sum.textContent=' x '+dots(x.price)+' = '+dots(x.price*n)+' Ken'};
 up.onclick=()=>{n=Math.min(max(),n+1);draw()};dn.onclick=()=>{n=Math.max(1,n-1);draw()};
 pic.append(api.icon(x,Math.round(30*unit())));top.append(pic,el('b',null,x.n));const st=el('span','js-step');st.append(up,dn);r.append(el('b',null,'Số lượng:'),box,st,sum);
 w.append(top,r,el('div','js-have','Ken của bạn: '+dots(ken())+' Ken'));if(x.slot==='potion')w.append(el('div','js-note','Mỗi số lượng là 10 bình.'));draw();
 l=layer(w,ken()>=x.price?['Mua',()=>{drop(l);pay([x],n)}]:null,['Hủy',()=>drop(l)]);
}
function basket(leaving){
 const list=cartList(),w=win('js-info js-cart'),pics=el('div','js-pics'),body=el('div'),total=list.reduce((s,x)=>s+x.price,0);let at=0,l;
 const draw=()=>{[...pics.children].forEach((p,i)=>p.classList.toggle('on',i===at));body.textContent='';body.append(el('div','js-title mid',list[at].n),el('div','jar-divider'),...itemLines(list[at]))};
 list.forEach((x,i)=>{const b=el('button');b.type='button';b.setAttribute('aria-label',x.n);b.append(api.icon(x,Math.round(32*unit())));b.onclick=()=>{at=i;draw()};pics.append(b)});
 w.append(pics,body,el('div','jar-divider'),el('b','js-total','Tổng tiền: '+dots(total)+' Ken'));draw();
 l=layer(w,['Mua',()=>{drop(l);pay(list,1,leaving)}],['Đóng',()=>{drop(l);if(leaving)close()}],{stay:leaving});
}
function pay(list,n,leaving){
 n=n||1;const d=player(),have=list.filter(x=>x.slot!=='potion'&&api.owned(x)),buy=list.filter(x=>!have.includes(x)),total=buy.reduce((s,x)=>s+x.price*n,0);
 if(!buy.length)return say('Bạn đã có món đồ này rồi.');
 if((d.ken||0)<total)return say('Vượt quá số tiền bạn đang có. Vui lòng thử lại!!!');
 let paid=0,err='';const done=[];
 for(const x of buy){for(let i=0;i<n;i++){err=api.give(x);if(err)break;d.ken-=x.price;paid+=x.price;if(!done.includes(x))done.push(x)}if(err)break}
 gx().saveNow();for(const x of done)if(cart[x.slot]&&cart[x.slot].id===x.id)delete cart[x.slot];
 drawHead();marks();drawKen();
 if(leaving&&!err)return close();
 say(paid?'Bạn vừa mua thành công! '+done.map(x=>x.n+(n>1?' x'+n:'')).join(', ')+(err?'. '+err:''):err);
}
function leave(){
 if(cartList().length)return ask('Bạn đã chọn một số món đồ. Bạn có muốn mua không?','Có','Không',()=>basket(true),close);
 close();
}
function close(){if(!root)return;root.remove();root=null;layers=[];cart={};base=null;clearInterval(ui.clock);removeEventListener('resize',setUnit);if(api)api.closed()}

window.__jarShop={
 get open(){return !!root},
 refresh(){if(!root||layers.length)return;drawList();drawKen()},
 close,
 show(a){
  if(root)close();api=a;layers=[];cart={};base=null;picked=null;openCats=new Set();shown={};
  root=el('div');root.id='jar-shop';document.body.append(root);setUnit();addEventListener('resize',setUnit);
  const head=el('div','js-stats'),grid=el('div','js-grid');ui={face:el('div','js-face'),stat:{},list:el('div','js-list'),ken:el('div','js-ken'),stage:el('div','js-stage'),left:el('button'),right:el('button')};
  for(const [k,n] of [['atk','Công'],['def','P.Thủ'],['acc','C.Xác'],['dodge','N.Tránh'],['hp','S.Lực'],['crit','C.Mạng']]){ui.stat[k]=el('b');grid.append(el('span',null,n),ui.stat[k])}
  head.append(ui.face,grid);const bottom=el('div','js-bar'),clock=el('span');const tick=()=>{const t=new Date();clock.textContent=String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0')};tick();
  ui.left.type=ui.right.type='button';bottom.append(ui.left,clock,ui.right);ui.stage.append(head,el('div','jar-divider'),ui.list,ui.ken);root.append(ui.stage,bottom);
  ui.clock=setInterval(tick,10000);drawHead();drawList();drawKen();bar();
 }
};
})();
