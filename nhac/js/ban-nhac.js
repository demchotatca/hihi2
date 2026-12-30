/* Khắc bản nhạc từ danh sách nốt: khuông Sol/Fa, chùm ba, nối, móc, dấu hoá, dấu lặng, TAB guitar. */
import {spell,PPQ,beatOf,layDay,chordName,TUNE,DROPD} from './ly-thuyet.js';
const STD=[[576,0,1],[384,0,0],[288,1,1],[192,1,0],[144,2,1],[96,2,0],[72,3,1],[48,3,0],[36,4,1],[24,4,0],[18,5,1],[12,5,0],[6,6,0]]; // độ dài, bậc (0 tròn,1 trắng,2 đen,3 móc...), chấm
const BA=[[128,1],[64,2],[32,3],[16,4],[8,5]];
export function chia(d){const o=[];d=Math.round(d);let k=0;while(d>=5&&k++<8){if(d%6){const b=BA.find(x=>x[0]<=d+1);if(b){o.push({len:b[0],bac:b[1],cham:0,ba:1});d-=b[0];continue}}const s=STD.find(x=>x[0]<=d+1);if(!s)break;o.push({len:s[0],bac:s[1],cham:s[2],ba:0});d-=s[0]}return o.length?o:[{len:6,bac:6,cham:0,ba:0}]}
/* làm tròn theo từng phách: lưới đôi (6) hoặc lưới ba (8) */
function luoi(ns){const g=new Map();for(const n of ns){const k=Math.floor((n.t+2)/PPQ);let a=g.get(k);if(!a)g.set(k,a=[0,0]);const e=m=>{const r=n.t%m;return Math.min(r,m-r)};a[0]+=e(6);a[1]+=e(8)}
  return t=>{const a=g.get(Math.floor((t+2)/PPQ)),m=a&&a[1]<a[0]?8:6;return Math.round(t/m)*m}}
const pos=(p,f,m)=>{const s=spell(p,f,m);return {y:s.oct*7+s.step,acc:s.acc,step:s.step}};
const KHOA={sol:{g:'\uE050',top:38,at:3,dau:[0,0]},sol8:{g:'\uE052',top:31,at:3},fa:{g:'\uE062',top:26,at:1}};
const THANG=[3,0,4,1,5,2,6],TH_Y={sol:[38,35,39,36,33,37,34],fa:[24,21,25,22,19,23,20]},GI_Y={sol:[34,37,33,36,32,35,31],fa:[20,23,19,22,18,21,17]};

export function dayCuaRanh(tr){ // nốt -> [dây(0=dây 6), ngăn]
  const m=new Map(),ns=tr.notes;let lo=99;for(const n of ns)if(n.p<lo)lo=n.p;const tune=lo<40&&lo>=38?DROPD:TUNE;let prev=1;
  for(let i=0;i<ns.length;){let j=i;while(j<ns.length&&ns[j].t-ns[i].t<=5)j++;const g=ns.slice(i,j),a=layDay([...new Set(g.map(n=>n.p))].slice(0,7),tune,prev);let mn=99;for(const n of g){const x=a.get(n.p);if(x){m.set(n,x);if(x[1])mn=Math.min(mn,x[1])}}if(mn<99)prev=mn;i=j}
  m.tune=tune;return m}

export class BanNhac{
  constructor(){this.sys=[];this.H=0}
  /* bars: từ Nhip.bars; S: khoảng cách hai dòng kẻ (px) */
  dan(song,bars,W,S,{ranh=null,hopam=null,dayOf}={}){
    this.S=S;this.W=W;this.song=song;this.bars=bars;const T=song.tracks.map((t,i)=>({t,i})).filter(x=>ranh==null||x.i===ranh),st=[];
    for(const {t,i} of T){if(t.inst==='guitar')st.push({i,ns:t.notes,gt:1,day:dayOf(t)});else{st.push({i,ns:t.notes.filter(n=>!n.h),h:0,br:1});st.push({i,ns:t.notes.filter(n=>n.h),h:1})}}
    this.st=st;const nb=bars.length,kAt=t=>{let k=song.key[0];for(const x of song.key)if(x[0]<=t+2)k=x;return k};
    const cells=st.map(()=>Array.from({length:nb},()=>[]));let bi=0;
    st.forEach((s,si)=>{const main=s.ns.filter(n=>n.d>9),q=luoi(main);bi=0;
      for(const n of s.ns){const le=n.d<=9;let a=le?n.t:q(n.t),e=Math.max(a+6,q(n.t+n.d));while(bi<nb-1&&bars[bi].t+bars[bi].len<=a)bi++;while(bi>0&&bars[bi].t>a)bi--;
        if(le){cells[si][bi].push({n,a:a-bars[bi].t,le:1});continue}
        for(let k=bi;k<nb&&bars[k].t<e-3;k++){const b=bars[k],x=Math.max(0,a-b.t),y=Math.min(b.len,e-b.t);if(y-x<3)continue;cells[si][k].push({n,a:x,e:y,tl:k>bi,tr:e>b.t+b.len+3})}}});
    // từng ô: chia bè, tính bề ngang
    const B=bars.map((b,k)=>{const key=kAt(b.t),bt=beatOf(b.n,b.d),ev=st.map((s,si)=>this.be(cells[si][k],b,key,s)),on=new Set([0]);let acc=new Set();
      ev.forEach(E=>E.forEach(e=>{on.add(e.a);if(e.ns?.some(z=>z.acc!=null))acc.add(e.a);if(e.grace)acc.add(e.a)}));const as=[...on].sort((x,y)=>x-y),w=as.map((a,i)=>{const d=(as[i+1]??b.len)-a;return S*(1.5+1.05*Math.log2(Math.max(6,d)/6))+(acc.has(a)?S*.9:0)});
      return {b,k,key,bt,ev,as,w,acc,min:Math.max(S*7,w.reduce((x,y)=>x+y,0)+S*1.6)}});
    // xếp dòng
    this.sys=[];let i=0,y=S*1.5;const mg=S*1.2;let ps=null;
    while(i<nb){const k0=B[i].key,head=S*(4.2+Math.abs(k0[1])*1.0+(i===0||this.doi(bars,i)?2.4:0));let w=mg*2+head,j=i;while(j<nb&&(j===i||w+B[j].min*.68<=W)){if(j>i&&(B[j].key[0]!==k0[0]))break;w+=B[j].min*.68;j++}
      const sy={i,j,head,key:k0,sig:i===0||this.doi(bars,i),bars:[]},free=W-mg*2-head,sum=B.slice(i,j).reduce((a,x)=>a+x.min,0),k=(j===nb&&sum<free*.6)?1.25:free/sum;let x=mg+head;
      for(let q=i;q<j;q++){const c=B[q],bw=c.min*k,pad=S*1.1*Math.min(1,k),sw=c.w.reduce((a,b)=>a+b,0),kk=(bw-pad-S*.5*Math.min(1,k))/sw;let u=x+pad;const xs=c.as.map((a,n)=>{const X=u+(c.acc.has(a)?S*.9*Math.min(1,kk):0);u+=c.w[n]*kk;return X});sy.bars.push({...c,x,w:bw,xs});x+=bw}
      sy.x2=x;sy.x1=mg;
      // khoá và độ cao từng khuông
      let yy=y+(hopam?S*2.2:0);sy.st=st.map((s,si)=>{const ys=[];for(const c of sy.bars)for(const e of c.ev[si])if(e.ns)for(const z of e.ns)ys.push(z.y);ys.sort((a,b)=>a-b);const md=ys.length?ys[ys.length>>1]:null;
        const kh=s.gt?'sol8':md==null?(s.h?'fa':'sol'):s.h?(md>30?'sol':'fa'):(md<26?'fa':'sol');const top=KHOA[kh].top,up=ys.length?Math.max(0,(ys[ys.length-1]-top)/2):0,dn=ys.length?Math.max(0,(top-8-ys[0])/2):0;
        yy+=S*(2.6+up+(si&&!s.h?1.4:0));const o={kh,top,y:yy};yy+=S*(4+dn+2.6);if(s.gt){o.tab=yy;yy+=S*1.35*5+S*1.6}return o});
      sy.y=y;sy.h=yy-y+S*.8;y+=sy.h;this.sys.push(sy);i=j}
    this.H=y+S*2;this.ha=hopam;return this}
  doi(bars,i){return i>0&&(bars[i].n!==bars[i-1].n||bars[i].d!==bars[i-1].d)&&bars[i-1].no!==0}
  be(L,b,key,s){ // -> danh sách sự kiện {a,len,bac,cham,ba,ns,dir,v,tie}
    const gr=L.filter(x=>x.le),M=L.filter(x=>!x.le).sort((x,y)=>x.a-y.a||x.n.p-y.n.p),dai=b.len,out=[],on=[...new Set(M.map(x=>x.a))];
    const nx=a=>{for(const o of on)if(o>a)return o;return dai};const v1=[],v2=[];for(const x of M){const g=nx(x.a)-x.a,d=x.e-x.a;(d>g+3&&d>g*1.4&&nx(x.a)<dai?v2:v1).push(x)}
    let A=v1,Z=v2;if(!A.length){A=v2;Z=[]}
    const gom=V=>{const m=new Map();for(const x of V)(m.get(x.a)||m.set(x.a,[]).get(x.a)).push(x);return [...m].sort((x,y)=>x[0]-y[0])};
    const tb=V=>V.reduce((q,x)=>q+x.n.p,0)/V.length,hai=Z.length>0,up=hai?tb(Z)<tb(A):null,seen={};
    const mk=(V,vi,dir)=>{const G=gom(V);let cur=0;G.forEach(([a,xs],i)=>{const g=(G[i+1]?.[0]??dai)-a;let d=Math.max(...xs.map(x=>x.e))-a,st=false;const od=d;if(d>g)d=g;else if(d<g&&g<=96&&g<=d*2+3){if(d<=g*.62)st=true;d=g}else if(d<g&&d>g*.7)d=g;else if(a%48===0&&d===24&&(g-48)%48===0&&g>48){d=48;st=true}
        if(vi===0&&a>cur+4&&!(hai&&Z.some(z=>z.a<=cur+3&&z.e>=a-3)))for(let r of chia(a-cur)){out.push({a:cur,...r,rest:1,v:vi,hai,up:dir});cur+=r.len}
        const ps=chia(d);let q=a;ps.forEach((c,pi)=>{const ns=xs.map(x=>({n:x.n,...pos(x.n.p,key[1],key[2]),tl:pi>0||x.tl,tr:pi<ps.length-1||(x.tr&&od>=g-3)})).sort((x,y)=>x.y-y.y);out.push({a:q,...c,ns,v:vi,dir,sta:st&&ps.length===1&&c.bac>1,hai});q+=c.len});cur=a+d});
      if(vi===0&&cur<dai-4&&!(hai&&Z.some(z=>z.a<=cur+3&&z.e>=dai-3))){if(cur===0)out.push({a:0,rest:1,cao:1,len:dai,bac:0,v:0});else for(const r of chia(dai-cur)){out.push({a:cur,...r,rest:1,v:0,hai,up:dir});cur+=r.len}}};
    if(!M.length)out.push({a:0,rest:1,cao:1,len:dai,bac:0,v:0});else{mk(A,0,up);if(Z.length)mk(Z,1,!up)}
    for(const x of gr)out.push({a:x.a,grace:1,ns:[{n:x.n,...pos(x.n.p,key[1],key[2])}],v:0});
    // dấu hoá trong ô
    const sig=y=>{const st=((y%7)+7)%7,f=key[1];return f>0?(THANG.slice(0,f).includes(st)?1:0):(THANG.slice(7+f).includes(st)?-1:0)};
    out.sort((x,y)=>x.a-y.a||x.v-y.v);for(const e of out)if(e.ns)for(const z of e.ns){const c=seen[z.y]??sig(z.y);const al=z.acc;z.acc=null;if(al!==c&&!z.tl)z.acc=al;seen[z.y]=al}
    return out}
  xAt(t){ // -> {sy,x}
    let lo=0,hi=this.sys.length-1;while(lo<hi){const m=lo+hi+1>>1;if(this.bars[this.sys[m].i].t<=t)lo=m;else hi=m-1}const sy=this.sys[lo];if(!sy)return null;let c=sy.bars[0];for(const q of sy.bars)if(q.b.t<=t+.01)c=q;
    const r=Math.max(0,t-c.b.t);let i=0;while(i<c.as.length-1&&c.as[i+1]<=r)i++;const a=c.as[i],e=c.as[i+1]??c.b.len,x=c.xs[i],x2=i+1<c.xs.length?c.xs[i+1]:c.x+c.w;return {sy,x:x+(x2-x)*Math.min(1,(r-a)/Math.max(1,e-a)),bar:c}}
  tAt(x,y){const sy=this.sys.find(s=>y<s.y+s.h)||this.sys[this.sys.length-1];if(!sy)return 0;let c=sy.bars[0];for(const q of sy.bars)if(q.x<=x)c=q;let bi=0,bd=1e9;c.xs.forEach((X,i)=>{if(Math.abs(X-x)<bd){bd=Math.abs(X-x);bi=i}});return c.b.t+c.as[bi]}
  ve(g,y0,vh,mau){this.dau=[];const S=this.S;g.lineCap='butt';for(const sy of this.sys)if(sy.y+sy.h>y0&&sy.y<y0+vh){g.save();g.translate(0,-y0);this.veDong(g,sy,mau,y0);g.restore()}}
  ky(g,c,x,y,k=1){g.font=this.S*4*k+'px KyHieuNhac';g.fillText(c,x,y)}
  veDong(g,sy,C,y0){
    const S=this.S,ink=C.ink,L=C.line;g.fillStyle=ink;g.strokeStyle=L;g.textAlign='left';g.textBaseline='alphabetic';const lw=Math.max(.8,S*.1);
    sy.st.forEach((o,si)=>{const s=this.st[si];g.strokeStyle=L;g.lineWidth=lw;g.beginPath();for(let i=0;i<5;i++){g.moveTo(sy.x1,o.y+i*S);g.lineTo(sy.x2,o.y+i*S)}if(o.tab)for(let i=0;i<6;i++){g.moveTo(sy.x1,o.tab+i*S*1.35);g.lineTo(sy.x2,o.tab+i*S*1.35)}g.stroke();
      const K=KHOA[o.kh];this.ky(g,K.g,sy.x1+S*.5,o.y+K.at*S);if(o.tab){g.save();g.font='700 '+S*1.7+'px BVP,sans-serif';g.textAlign='center';['T','A','B'].forEach((c,i)=>g.fillText(c,sy.x1+S*1.5,o.tab+S*(2+i*1.95)));g.restore()}
      let x=sy.x1+S*3.7;const f=sy.key[1],oy=o.kh==='sol8'?-7:0,Y=o.kh==='fa'?[TH_Y.fa,GI_Y.fa]:[TH_Y.sol,GI_Y.sol];for(let i=0;i<Math.abs(f);i++){this.ky(g,f>0?'\uE262':'\uE260',x,o.y+(o.top-(Y[f>0?0:1][i]+oy))*S/2);x+=S}
      if(sy.sig){const b=sy.bars.find(c=>c.b.no)||sy.bars[0];x+=S*.5;[[b.b.n,1],[b.b.d,3]].forEach(([n,r])=>{const w=[...String(n)].map(d=>String.fromCharCode(0xE080+ +d)).join('');this.ky(g,w,x-(String(n).length-1)*S*.5,o.y+r*S)})}
      void s});
    // vạch nhịp
    g.strokeStyle=ink;g.lineWidth=S*.14;const nhom=[];sy.st.forEach((o,si)=>{const s=this.st[si];if(s.h===1)nhom[nhom.length-1][1]=o.y+4*S;else nhom.push([o.y,o.tab?o.tab+S*6.75:o.y+4*S])});
    const last=sy.j===this.bars.length;for(const [a,b] of nhom){g.beginPath();g.moveTo(sy.x1,a);g.lineTo(sy.x1,b);for(const c of sy.bars){g.moveTo(c.x+c.w,a);g.lineTo(c.x+c.w,b)}g.stroke();if(last)g.fillRect(sy.x2-S*.1,a,S*.5,b-a)}
    if(nhom.length>1){g.beginPath();g.moveTo(sy.x1,nhom[0][0]);g.lineTo(sy.x1,nhom[nhom.length-1][1]);g.stroke()}
    g.save();g.fillStyle=C.mo;g.font=`600 ${S*1.35}px BVP,sans-serif`;if(sy.bars[0].b.no)g.fillText(sy.bars[0].b.no,sy.x1,sy.st[0].y-S*(sy.st[0].kh==='fa'?1:2));
    if(this.ha){g.fillStyle=C.ha;g.font=`700 ${S*1.75}px BVP,sans-serif`;let pe=-9;const ba=sy.bars[0].b.t,be=sy.bars[sy.bars.length-1].b,ee=be.t+be.len;for(const h of this.ha)if(h.t>=ba&&h.t<ee){const p=this.xAt(h.t),t=chordName(h,sy.key[1],sy.key[2]);const X=Math.max(p.x-S*.3,pe+S*.7);if(X-p.x>S*3)continue;g.fillText(t,X,sy.y+S*1.7);pe=X+g.measureText(t).width}}g.restore();
    for(const c of sy.bars)sy.st.forEach((o,si)=>this.veO(g,sy,c,o,si,C,y0))}
  veO(g,sy,c,o,si,C,y0){
    const S=this.S,s=this.st[si],E=c.ev[si],X=a=>{const i=c.as.indexOf(a);return c.xs[i<0?0:i]},Y=y=>o.y+(o.top-y)*S/2,hw=S*1.18,mid=o.top-4;g.fillStyle=g.strokeStyle=C.ink;
    const nets=[];
    for(const e of E){const x=X(e.a);
      if(e.rest){const r=['\uE4E3','\uE4E4','\uE4E5','\uE4E6','\uE4E7','\uE4E8','\uE4E9'][e.bac],sh=e.hai?(e.up?-S*2:S*2):0;if(e.cao)this.ky(g,'\uE4E3',c.x+c.w/2-S*.5,o.y+S);else{this.ky(g,r,x,o.y+(e.bac===0?S:2*S)+sh);if(e.cham)this.ky(g,'\uE1E7',x+S*1.4,o.y+S*1.5+sh)}continue}
      if(e.grace){const z=e.ns[0],y=Y(z.y),xx=x-S*.5;this.gach(g,z.y,o,xx,S*.8,Y);this.ky(g,'\uE0A4',xx,y,.62);if(z.acc!=null)this.dauhoa(g,z.acc,xx-S*.75,y,.62);g.lineWidth=S*.09;g.beginPath();g.moveTo(xx+S*.7,y);g.lineTo(xx+S*.7,y-S*2.3);g.moveTo(xx+S*.1,y-S*1);g.lineTo(xx+S*1.4,y-S*2);g.stroke();this.dau.push([z.n,xx,y-0,'\uE0A4',.62]);continue}
      const ns=e.ns,lo=ns[0].y,hi=ns[ns.length-1].y,up=e.dir??((lo+hi)/2<mid);e.up2=up;e.x=x;const head=e.bac===0?'\uE0A2':e.bac===1?'\uE0A3':'\uE0A4',w=e.bac===0?S*1.69:hw;e.w=w;
      let py=null,fl=false;const od=up?ns:[...ns].reverse();let na=0,lastAcc=-99;
      for(const z of od){fl=py!=null&&Math.abs(z.y-py)<2?!fl:false;if(py!=null&&z.y===py)fl=true;py=z.y;z.x=x+(fl?(up?w*.94:-w*.94):0);const y=Y(z.y);this.gach(g,z.y,o,z.x,w,Y);this.ky(g,head,z.x,y);this.dau.push([z.n,z.x,y,head,1]);if(e.cham)this.ky(g,'\uE1E7',x+w+S*(up&&ns.length>1&&ns.some((q,i)=>i&&q.y-ns[i-1].y<2)?1.4:.35),y-(z.y%2===o.top%2?S*.5:0))}
      for(const z of [...ns].reverse())if(z.acc!=null){na=lastAcc-z.y<6&&lastAcc!==-99?na+1:0;lastAcc=z.y;this.dauhoa(g,z.acc,Math.min(...ns.map(q=>q.x))-S*(1.05+na*.95),Y(z.y))}
      if(e.sta)this.ky(g,'\uE4A2',x+S*.42,up?Y(lo)+S*1.1:Y(hi)-S*.85);
      for(const z of ns)if(z.tr)this.noi(g,z.x+w*.8,this.keTiep(c,e,z,X),Y(z.y),!up,S);else if(0)break;
      if(e.bac>=1)nets.push(e)}
    // gộp móc
    let i=0;const bt=c.bt;while(i<nets.length){const e=nets[i];if(e.bac<3){this.duoi(g,e,Y,S,null);i++;continue}
      let j=i+1;const cung=[e];let end=e.a+e.len;for(;j<nets.length;j++){const q=nets[j];if(q.v!==e.v)continue;if(q.bac<3||Math.floor(q.a/bt)!==Math.floor(e.a/bt)||Math.abs(q.a-end)>4)break;cung.push(q);end=q.a+q.len}
      for(const q of cung)nets.splice(nets.indexOf(q),1);if(cung.length===1)this.duoi(g,e,Y,S,null);else this.moc(g,cung,Y,S,mid);i=0;while(i<nets.length&&nets[i].bac<3&&nets[i].ve)i++}
    if(o.tab){const m=s.day;g.font=`700 ${S*1.55}px BVP,sans-serif`;g.textAlign='center';g.textBaseline='middle';for(const e of E)if(e.ns)for(const z of e.ns){if(z.tl)continue;const d=m.get(z.n);if(!d)continue;const y=o.tab+(5-d[0])*S*1.35,x=X(e.a)+(e.grace?-S*.3:S*.6),t=String(d[1]);g.fillStyle=C.paper;const w=g.measureText(t).width;g.fillRect(x-w/2-1,y-S*.65,w+2,S*1.3);g.fillStyle=C.ink;g.fillText(t,x,y+S*.06);this.dau.push([z.n,x,y+S*.06,t,'tab'])}g.textAlign='left';g.textBaseline='alphabetic'}}
  gach(g,y,o,x,w,Y){const S=this.S;g.lineWidth=S*.13;g.beginPath();for(let q=o.top+2;q<=y;q+=2){g.moveTo(x-S*.35,Y(q));g.lineTo(x+w+S*.35,Y(q))}for(let q=o.top-10;q>=y;q-=2){g.moveTo(x-S*.35,Y(q));g.lineTo(x+w+S*.35,Y(q))}g.stroke()}
  dauhoa(g,a,x,y,k=1){this.ky(g,{'-2':'\uE264','-1':'\uE260',0:'\uE261',1:'\uE262',2:'\uE263'}[a]||'\uE261',x,y,k)}
  keTiep(c,e,z,X){const t=e.a+e.len;const i=c.as.indexOf(t);return t<c.b.len-3&&i>=0?c.xs[i]:c.x+c.w}
  noi(g,x1,x2,y,tren,S){const d=tren?-1:1,h=S*Math.min(1,.35+(x2-x1)/S*.06);x2=Math.max(x2,x1+S);y+=d*S*.55;g.beginPath();g.moveTo(x1,y);g.quadraticCurveTo((x1+x2)/2,y+d*h*1.7,x2,y);g.quadraticCurveTo((x1+x2)/2,y+d*(h*1.7-S*.28),x1,y);g.fill()}
  net(e,Y,S){const ns=e.ns,u=e.up2,x=u?e.x+e.w-S*.06:e.x+S*.06,a=Y(ns[u?0:ns.length-1].y),b=Y(ns[u?ns.length-1:0].y);return {x,a,b}}
  duoi(g,e,Y,S){e.ve=1;const u=e.up2,{x,a,b}=this.net(e,Y,S),y=b+(u?-1:1)*S*(3.4+Math.max(0,e.bac-4)*.6);g.lineWidth=S*.12;g.beginPath();g.moveTo(x,a+(u?-1:1)*S*.15);g.lineTo(x,y);g.stroke();if(e.bac>=3){const f=(e.bac-3)*2+(u?0:1);this.ky(g,String.fromCharCode(0xE240+f),x-S*.06,y)}}
  moc(g,E,Y,S,mid){let s=0,n=0;for(const e of E)for(const z of e.ns){s+=z.y;n++}const u=E[0].dir??(s/n<mid),d=u?-1:1,dep=Math.max(...E.map(e=>e.bac))-2;for(const e of E){e.up2=u;e.ve=1}const N=E.map(e=>this.net(e,Y,S)),f=N[0],l=N[N.length-1];
    let k=(l.b-f.b)/Math.max(1,l.x-f.x);const mx=S*1.1/Math.max(1,l.x-f.x);k=Math.max(-mx,Math.min(mx,k*.6));const L=S*(2.7+dep*.55);let y0=f.b+d*L;N.forEach(p=>{const y=y0+k*(p.x-f.x),c=(y-(p.b+d*L*.92))*d;if(c<0)y0-=c*d});const Yb=x=>y0+k*(x-f.x);
    g.lineWidth=S*.12;g.beginPath();N.forEach(p=>{g.moveTo(p.x,p.a+d*S*.15);g.lineTo(p.x,Yb(p.x))});g.stroke();
    const th=S*.5,bar=(x1,x2,lv)=>{const o=-d*lv*S*.75;g.beginPath();g.moveTo(x1-S*.06,Yb(x1)+o);g.lineTo(x2+S*.06,Yb(x2)+o);g.lineTo(x2+S*.06,Yb(x2)+o-d*th);g.lineTo(x1-S*.06,Yb(x1)+o-d*th);g.fill()};
    for(let lv=0;lv<dep;lv++){let i=0;while(i<E.length){if(E[i].bac-3<lv){i++;continue}let j=i;while(j+1<E.length&&E[j+1].bac-3>=lv)j++;if(j>i)bar(N[i].x,N[j].x,lv);else{const w=S*1.05;i>0?bar(N[i].x-w,N[i].x,lv):bar(N[i].x,N[i].x+w,lv)}i=j+1}}
    if(E.every(e=>e.ba)){const m=(f.x+l.x)/2,num=E.length%6===0&&E[0].bac>3?E.length:3;if(E.length>=2){g.save();g.font=`italic 700 ${S*1.35}px BVP,serif`;g.textAlign='center';g.fillText(num,m,Yb(m)+(u?-S*.45:S*1.5));g.restore()}}}
}
