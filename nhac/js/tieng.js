/* Tiếng đàn: dùng mẫu thu thật trong ../am-thanh, cắt khoảng lặng đầu file để bấm là kêu ngay. */
const GOC=new URL('../../am-thanh/',import.meta.url);
const KHO={piano:{id:'piano',giay:16,tha:.35,to:1.5},guitar:{id:'guitar-acoustic',giay:8,tha:.22,to:.62}};
/* Phòng: [độ dài vang (giây), trễ trước tiếng dội, độ tối] */
export const PHONG={tat:null,nho:[.7,.008,.5],hoi:[1.9,.022,.35],tho:[3.6,.035,.22]};
export const AM0={phong:'nho',muc:.3,luc:true,rong:true,nguoi:true};
function tiengPhong(c,[dai,tre,toi]){const r=c.sampleRate,n=Math.ceil((dai+tre)*r),b=c.createBuffer(2,n,r),d0=Math.floor(tre*r);for(let k=0;k<2;k++){const d=b.getChannelData(k);let y=0;for(let i=d0;i<n;i++){const u=(i-d0)/(n-d0),a=Math.max(.04,toi*2*(1-u));y+=a*((Math.random()*2-1)-y);d[i]=y*Math.pow(10,-3*u)*Math.min(1,(i-d0)/(r*.004))}}return b}
export class Tieng{
  constructor(){this.ctx=null;this.buf=new Map();this.voices=new Set();this.max=56;this.cat=null;this.am={...AM0}}
  /* nối đường tiếng: vào -> khô + phòng -> nén -> loa */
  mach(c,dich){const vao=c.createGain(),k=c.createDynamicsCompressor();vao.gain.value=.8;k.threshold.value=-14;k.knee.value=18;k.ratio.value=5;k.attack.value=.004;k.release.value=.18;vao.connect(k);k.connect(dich);return {vao,k}}
  gioPhong(c,m){m.cv?.disconnect();m.uot?.disconnect();if(m.cv)try{m.vao.disconnect(m.cv)}catch{}m.cv=m.uot=null;const P=PHONG[this.am.phong];if(!P||!this.am.muc)return;m.cv=c.createConvolver();m.cv.buffer=tiengPhong(c,P);m.uot=c.createGain();m.uot.gain.value=this.am.muc*1.6;m.vao.connect(m.cv);m.cv.connect(m.uot);m.uot.connect(m.k)}
  datAm(o){const cu=this.am;this.am={...cu,...o};if(!this.ctx)return;if(this.am.phong!==cu.phong||!this.m.uot||!this.am.muc)this.gioPhong(this.ctx,this.m);else this.m.uot.gain.value=this.am.muc*1.6}
  /* một tiếng đàn: lực nhẹ thì hạ bồi âm, lực mạnh thì nâng (tới 2,2 lần tần số gốc trở lên), nốt trầm nghiêng trái, nốt cao nghiêng phải */
  giong(c,ra,inst,p,s,b,vel,vol){const K=KHO[inst],src=c.createBufferSource(),g=c.createGain(),x=vel/127;src.buffer=b;src.playbackRate.value=2**((p-s.midi)/12);let to=Math.pow(x,1.4)*K.to*vol*(inst==='piano'?1+Math.max(0,p-72)*.018:1),q=src;
    if(this.am.luc){const f=c.createBiquadFilter(),f0=440*2**((p-69)/12);f.type='highshelf';f.frequency.value=Math.min(9000,Math.max(260,f0*2.2));f.gain.value=Math.max(-16,Math.min(7,(x-.63)*30));q.connect(f);q=f}
    q.connect(g);if(this.am.rong&&c.createStereoPanner){const n=c.createStereoPanner();n.pan.value=Math.max(-.55,Math.min(.55,(p-(inst==='piano'?62:55))/(inst==='piano'?70:90)));to*=1.41;g.connect(n);n.connect(ra);g.cuoi=n}else{g.connect(ra);g.cuoi=g}return {src,g,to}}
  async mo(){if(!this.cat){const r=await fetch(new URL('samples.json',GOC));if(!r.ok)throw Error('Không đọc được danh sách tiếng đàn');const c=await r.json();this.cat={};for(const k in KHO)this.cat[k]=Object.values(c.instruments[KHO[k].id].samples).sort((a,b)=>a.midi-b.midi)}return this.cat}
  bat(){ // phải gọi trong lúc người dùng chạm
    if(!this.ctx){const A=window.AudioContext||window.webkitAudioContext;const c=this.ctx=new A({latencyHint:'interactive'});
      this.m=this.mach(c,c.destination);this.vao=this.m.vao;this.gioPhong(c,this.m);
      this.phach=c.createGain();this.phach.gain.value=.5;this.phach.connect(c.destination)}
    if(this.ctx.state!=='running')this.ctx.resume();return this.ctx}
  get now(){return this.ctx?this.ctx.currentTime:0}
  gan(inst,p){const a=this.cat?.[inst];if(!a)return null;let b=a[0];for(const s of a)if(Math.abs(s.midi-p)<Math.abs(b.midi-p))b=s;return b}
  nap(inst,s){const k=inst+s.midi;let e=this.buf.get(k);if(e)return e.cho;e={b:null};e.cho=(async()=>{try{const r=await fetch(new URL(s.file,GOC));if(!r.ok)throw Error('Thiếu mẫu '+s.note);
      const raw=await r.arrayBuffer(),O=window.OfflineAudioContext||window.webkitOfflineAudioContext,oc=new O(1,1,32000),a=await new Promise((ok,no)=>{const q=oc.decodeAudioData(raw,ok,no);q?.then?.(ok,no)});
      const ch=[];for(let i=0;i<a.numberOfChannels;i++)ch.push(a.getChannelData(i));let pk=0;const L=a.length,x0=ch[0];for(let i=0;i<Math.min(L,a.sampleRate);i++)pk=Math.max(pk,Math.abs(x0[i]));
      let st=0;while(st<L&&Math.abs(x0[st])<pk*.03)st++;st=Math.max(0,st-60);const n=Math.min(L-st,KHO[inst].giay*a.sampleRate|0),o=oc.createBuffer(1,n,a.sampleRate),d=o.getChannelData(0),g=1/ch.length,f=a.sampleRate*1.2|0;
      for(let i=0;i<n;i++){let v=0;for(const c of ch)v+=c[st+i];d[i]=v*g*(i>n-f?(n-i)/f:1)*(i<40?i/40:1)}e.b=o;return o}catch(err){this.buf.delete(k);throw err}})();this.buf.set(k,e);return e.cho}
  /* Nạp mẫu cho danh sách [nhạc cụ, cao độ], tối đa 3 file một lúc. */
  async san(list,bao){await this.mo();const m=new Map();for(const [i,p] of list){const s=this.gan(i,p);if(!this.buf.get(i+s.midi)?.b)m.set(i+s.midi,[i,s])}const q=[...m.values()],T=q.length;let xong=0,loi=null;if(!T)return;bao?.(0,T);
    const ch=async()=>{while(q.length){const [i,s]=q.shift();try{await this.nap(i,s)}catch(e){loi=e}bao?.(++xong,T)}};await Promise.all([ch(),ch(),ch()]);if(loi)throw loi}
  choi(inst,p,when,dur,vel=80,vol=1){ // dur=null: giữ tới khi gọi tha()
    const c=this.ctx;if(!c)return null;const s=this.gan(inst,p);if(!s)return null;const e=this.buf.get(inst+s.midi);if(!e?.b){this.nap(inst,s).catch(()=>{});return null}
    const K=KHO[inst],t=Math.max(when||0,c.currentTime),{src,g,to}=this.giong(c,this.vao,inst,p,s,e.b,vel,vol);g.gain.setValueAtTime(to,t);src.start(t);
    const v={p,inst,t,src,g,het:Infinity,tha:(at)=>{const x=Math.max(at??c.currentTime,c.currentTime,t+.02);if(x>=v.het)return;v.het=x;g.gain.cancelScheduledValues(x);g.gain.setValueAtTime(to,x);g.gain.setTargetAtTime(0,x,K.tha/3);try{src.stop(x+K.tha*1.6)}catch{}}};
    if(dur!=null)v.tha(t+dur);this.voices.add(v);src.onended=()=>{this.voices.delete(v);g.cuoi.disconnect()};
    if(this.voices.size>this.max){const o=this.voices.values().next().value;this.voices.delete(o);o.tha()}return v}
  im(){for(const v of this.voices){v.het=Infinity;const c=this.ctx,x=c.currentTime;try{v.g.gain.cancelScheduledValues(x);v.g.gain.setTargetAtTime(0,x,.02);v.src.stop(x+.12)}catch{}}this.voices.clear()}
  tach(when,manh){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.value=manh?1760:1175;g.gain.setValueAtTime(manh?.5:.3,when);g.gain.exponentialRampToValueAtTime(.001,when+.045);o.connect(g);g.connect(this.phach);o.start(when);o.stop(when+.06);o.onended=()=>g.disconnect()}
  /* Dựng WAV: chạy lại các nốt trong bộ dựng offline. ev=[{inst,p,t,d,v,vol}] tính bằng giây */
  async wav(ev,dai,bao){const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,duoi=PHONG[this.am.phong]?.[0]||0,c=new O(2,Math.ceil((dai+1+duoi)*44100),44100),m=this.mach(c,c.destination);this.gioPhong(c,m);
    for(const e of ev){const s=this.gan(e.inst,e.p),b=this.buf.get(e.inst+s.midi)?.b;if(!b)continue;const K=KHO[e.inst],{src,g,to}=this.giong(c,m.vao,e.inst,e.p,s,b,e.v,e.vol);g.gain.setValueAtTime(to,e.t);g.gain.setTargetAtTime(0,e.t+e.d,K.tha/3);src.start(e.t);src.stop(e.t+e.d+K.tha*1.6)}
    bao?.();const R=await c.startRendering(),A=[R.getChannelData(0),R.getChannelData(1)],n=R.length,o=new DataView(new ArrayBuffer(44+n*4)),w=(p,s)=>[...s].forEach((x,i)=>o.setUint8(p+i,x.charCodeAt(0)));w(0,'RIFF');o.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');o.setUint32(16,16,true);o.setUint16(20,1,true);o.setUint16(22,2,true);o.setUint32(24,44100,true);o.setUint32(28,176400,true);o.setUint16(32,4,true);o.setUint16(34,16,true);w(36,'data');o.setUint32(40,n*4,true);
    for(let i=0;i<n;i++)for(let k=0;k<2;k++)o.setInt16(44+i*4+k*2,Math.max(-1,Math.min(1,A[k][i]))*32767,true);return new Blob([o],{type:'audio/wav'})}
}
