/* Máy phát: xếp lịch nốt trước 0,16 giây, có lặp đoạn, đổi tốc độ, gõ phách. */
import {Nhip,PPQ,beatOf} from './ly-thuyet.js';
export class MayChoi{
  constructor(tieng){this.a=tieng;this.pos=0;this.chay=false;this.toc=1;this.lap=null;this.go=false;this.ev=[];this.onStop=()=>{}}
  datBai(song){this.song=song;this.cap()}
  /* gọi mỗi khi nốt/âm lượng đổi */
  cap(){const s=this.song;this.nhip=new Nhip(s);const solo=s.tracks.some(t=>t.solo),o=[];let end=0;
    s.tracks.forEach((t,i)=>{for(const n of t.notes)if(n.t+n.d>end)end=n.t+n.d;if(t.mute||(solo&&!t.solo))return;for(const n of t.notes)o.push({t:n.t,d:this.vang(n,t),p:n.p,v:n.v,inst:t.inst,vol:t.vol,h:n.h,k:i})});
    o.sort((a,b)=>a.t-b.t);this.ev=o;this.end=end;this.bars=this.nhip.bars(Math.max(end,PPQ*16));if(this.chay)this.i=this.tim(this.xep)}
  vang(n,t){const p=this.song.pedal;if(!p||t.inst!=='piano')return n.d;const q=n.t-(this.song.pick||0),e=(Math.floor(q/p)+1)*p+(this.song.pick||0);return Math.max(n.d,e-n.t)}
  tim(t){let a=0,b=this.ev.length;while(a<b){const m=a+b>>1;if(this.ev[m].t<t)a=m+1;else b=m}return a}
  o(t){let a=0,b=this.bars.length-1;while(a<b){const m=a+b+1>>1;if(this.bars[m].t<=t)a=m;else b=m-1}return a}
  luc(t){const s=this.segs[this.segs.length-1];return s.at+(this.nhip.sec(t)-this.nhip.sec(s.t))/this.toc}
  vitri(){if(!this.chay)return this.pos;const n=this.a.now;let s=this.segs[0];for(const x of this.segs)if(x.at<=n)s=x;if(n<s.at)return s.t-(s.at-n)*this.toc*this.song.tempo[0][1]*PPQ/60*(this.dem?1:0);return this.nhip.tick(this.nhip.sec(s.t)+(n-s.at)*this.toc)}
  phat({dem=0,thu=false}={}){const c=this.a.bat();this.thu=thu;if(!thu&&this.pos>=this.end-1)this.pos=this.lap?this.lap[0]:0;if(this.lap&&(this.pos<this.lap[0]||this.pos>=this.lap[1]))this.pos=this.lap[0];
    let at=c.currentTime+.08;const b=this.bars[this.o(this.pos)],bt=beatOf(b.n,b.d),ds=(this.nhip.sec(this.pos+bt)-this.nhip.sec(this.pos))/this.toc;this.dem=dem>0;if(dem){const n=Math.round(PPQ*4*b.n/b.d/bt)*dem;for(let i=0;i<n;i++)this.a.tach(at+i*ds,i===0);at+=n*ds}
    this.batDau=at;this.segs=[{at,t:this.pos}];this.xep=this.pos;this.i=this.tim(this.pos);this.chay=true;this.tick();this.h=setInterval(()=>this.tick(),25)}
  tick(){const c=this.a.ctx,lim=c.currentTime+.16;let vong=0;
    while(vong++<8){const he=this.lap?this.lap[1]:this.thu?Infinity:this.end;let stop=false;
      while(this.i<this.ev.length){const e=this.ev[this.i];if(e.t>=he)break;const at=this.luc(e.t);if(at>lim){stop=true;break}
        const d=(this.nhip.sec(e.t+e.d)-this.nhip.sec(e.t))/this.toc;const ng=this.a.am.nguoi,le=ng?(Math.random()+Math.random()-1)*.009:0,v=ng?Math.max(8,Math.min(127,e.v*(1+(Math.random()+Math.random()-1)*.09))):e.v;this.a.choi(e.inst,e.p,at+le,Math.max(.05,d*.98),v,e.vol);this.i++}
      if(this.go)this.goPhach(Math.min(he,1e12),lim);else this.xep=Math.max(this.xep,this.tickAt(lim));
      if(he===Infinity)break;const te=this.luc(he);if(te>lim)break;
      if(this.lap){this.segs.push({at:te,t:this.lap[0]});if(this.segs.length>4)this.segs.shift();this.i=this.tim(this.lap[0]);this.xep=this.lap[0]}
      else{if(c.currentTime>te+.05){this.dung();this.pos=0;this.onStop(true)}break}}}
  tickAt(at){const s=this.segs[this.segs.length-1];return this.nhip.tick(this.nhip.sec(s.t)+(at-s.at)*this.toc)}
  goPhach(he,lim){const to=Math.min(he,this.tickAt(lim));for(let k=this.o(Math.max(0,this.xep));;k++){let b=this.bars[k];if(!b){const l=this.bars[this.bars.length-1],n=k-this.bars.length+1;b={...l,t:l.t+l.len*n}}if(b.t>=to)break;const bt=beatOf(b.n,b.d);for(let q=b.t;q<b.t+b.len-1;q+=bt)if(q>=this.xep&&q<to)this.a.tach(this.luc(q),q===b.t)}this.xep=Math.max(this.xep,to)}
  dung(){if(!this.chay)return;this.pos=Math.max(0,this.vitri());this.chay=false;clearInterval(this.h);this.a.im()}
  toi(t){const c=this.chay,th=this.thu;if(c)this.dung();this.pos=Math.max(0,t);if(c)this.phat({thu:th})}
  datToc(x){const c=this.chay;if(c)this.dung();this.toc=x;if(c)this.phat()}
}
