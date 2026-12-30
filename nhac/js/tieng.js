/* Tiếng đàn: dùng mẫu thu thật trong ../am-thanh, cắt khoảng lặng đầu file để bấm là kêu ngay. */
const GOC=new URL('../../am-thanh/',import.meta.url);
const KHO={piano:{id:'piano',giay:8,tha:.35,to:1.5},guitar:{id:'guitar-acoustic',giay:5,tha:.22,to:.62}};
export class Tieng{
  constructor(){this.ctx=null;this.buf=new Map();this.voices=new Set();this.max=56;this.cat=null}
  async mo(){if(!this.cat){const r=await fetch(new URL('samples.json',GOC));if(!r.ok)throw Error('Không đọc được danh sách tiếng đàn');const c=await r.json();this.cat={};for(const k in KHO)this.cat[k]=Object.values(c.instruments[KHO[k].id].samples).sort((a,b)=>a.midi-b.midi)}return this.cat}
  bat(){ // phải gọi trong lúc người dùng chạm
    if(!this.ctx){const A=window.AudioContext||window.webkitAudioContext;const c=this.ctx=new A({latencyHint:'interactive'});
      this.ra=c.createGain();this.ra.gain.value=.8;const k=c.createDynamicsCompressor();k.threshold.value=-14;k.knee.value=18;k.ratio.value=5;k.attack.value=.004;k.release.value=.18;this.ra.connect(k);k.connect(c.destination);
      this.phach=c.createGain();this.phach.gain.value=.5;this.phach.connect(c.destination)}
    if(this.ctx.state!=='running')this.ctx.resume();return this.ctx}
  get now(){return this.ctx?this.ctx.currentTime:0}
  gan(inst,p){const a=this.cat?.[inst];if(!a)return null;let b=a[0];for(const s of a)if(Math.abs(s.midi-p)<Math.abs(b.midi-p))b=s;return b}
  nap(inst,s){const k=inst+s.midi;let e=this.buf.get(k);if(e)return e.cho;e={b:null};e.cho=(async()=>{try{const r=await fetch(new URL(s.file,GOC));if(!r.ok)throw Error('Thiếu mẫu '+s.note);
      const raw=await r.arrayBuffer(),O=window.OfflineAudioContext||window.webkitOfflineAudioContext,oc=new O(1,1,44100),a=await new Promise((ok,no)=>{const q=oc.decodeAudioData(raw,ok,no);q?.then?.(ok,no)});
      const ch=[];for(let i=0;i<a.numberOfChannels;i++)ch.push(a.getChannelData(i));let pk=0;const L=a.length,x0=ch[0];for(let i=0;i<Math.min(L,44100);i++)pk=Math.max(pk,Math.abs(x0[i]));
      let st=0;while(st<L&&Math.abs(x0[st])<pk*.03)st++;st=Math.max(0,st-60);const n=Math.min(L-st,KHO[inst].giay*a.sampleRate|0),o=oc.createBuffer(1,n,a.sampleRate),d=o.getChannelData(0),g=1/ch.length,f=a.sampleRate*.5|0;
      for(let i=0;i<n;i++){let v=0;for(const c of ch)v+=c[st+i];d[i]=v*g*(i>n-f?(n-i)/f:1)*(i<40?i/40:1)}e.b=o;return o}catch(err){this.buf.delete(k);throw err}})();this.buf.set(k,e);return e.cho}
  /* Nạp mẫu cho danh sách [nhạc cụ, cao độ], tối đa 3 file một lúc. */
  async san(list,bao){await this.mo();const m=new Map();for(const [i,p] of list){const s=this.gan(i,p);if(!this.buf.get(i+s.midi)?.b)m.set(i+s.midi,[i,s])}const q=[...m.values()],T=q.length;let xong=0,loi=null;if(!T)return;bao?.(0,T);
    const ch=async()=>{while(q.length){const [i,s]=q.shift();try{await this.nap(i,s)}catch(e){loi=e}bao?.(++xong,T)}};await Promise.all([ch(),ch(),ch()]);if(loi)throw loi}
  choi(inst,p,when,dur,vel=80,vol=1){ // dur=null: giữ tới khi gọi tha()
    const c=this.ctx;if(!c)return null;const s=this.gan(inst,p);if(!s)return null;const e=this.buf.get(inst+s.midi);if(!e?.b){this.nap(inst,s).catch(()=>{});return null}
    const K=KHO[inst],src=c.createBufferSource(),g=c.createGain(),t=Math.max(when||0,c.currentTime),to=Math.pow(vel/127,1.4)*K.to*vol*(inst==='piano'?1+Math.max(0,p-72)*.018:1);
    src.buffer=e.b;src.playbackRate.value=2**((p-s.midi)/12);g.gain.setValueAtTime(to,t);src.connect(g);g.connect(this.ra);src.start(t);
    const v={p,inst,t,src,g,het:Infinity,tha:(at)=>{const x=Math.max(at??c.currentTime,c.currentTime,t+.02);if(x>=v.het)return;v.het=x;g.gain.cancelScheduledValues(x);g.gain.setValueAtTime(to,x);g.gain.setTargetAtTime(0,x,K.tha/3);try{src.stop(x+K.tha*1.6)}catch{}}};
    if(dur!=null)v.tha(t+dur);this.voices.add(v);src.onended=()=>{this.voices.delete(v);g.disconnect()};
    if(this.voices.size>this.max){const o=this.voices.values().next().value;this.voices.delete(o);o.tha()}return v}
  im(){for(const v of this.voices){v.het=Infinity;const c=this.ctx,x=c.currentTime;try{v.g.gain.cancelScheduledValues(x);v.g.gain.setTargetAtTime(0,x,.02);v.src.stop(x+.12)}catch{}}this.voices.clear()}
  tach(when,manh){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.value=manh?1760:1175;g.gain.setValueAtTime(manh?.5:.3,when);g.gain.exponentialRampToValueAtTime(.001,when+.045);o.connect(g);g.connect(this.phach);o.start(when);o.stop(when+.06);o.onended=()=>g.disconnect()}
  /* Dựng WAV: chạy lại các nốt trong bộ dựng offline. ev=[{inst,p,t,d,v,vol}] tính bằng giây */
  async wav(ev,dai,bao){const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,c=new O(1,Math.ceil((dai+1.5)*44100),44100),m=c.createGain();m.gain.value=.7;const k=c.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=5;m.connect(k);k.connect(c.destination);
    for(const e of ev){const s=this.gan(e.inst,e.p),b=this.buf.get(e.inst+s.midi)?.b;if(!b)continue;const K=KHO[e.inst],q=c.createBufferSource(),g=c.createGain();q.buffer=b;q.playbackRate.value=2**((e.p-s.midi)/12);g.gain.setValueAtTime(Math.pow(e.v/127,1.4)*K.to*e.vol,e.t);g.gain.setTargetAtTime(0,e.t+e.d,K.tha/3);q.connect(g);g.connect(m);q.start(e.t);q.stop(e.t+e.d+K.tha*1.6)}
    bao?.();const a=(await c.startRendering()).getChannelData(0),o=new DataView(new ArrayBuffer(44+a.length*2)),w=(p,s)=>[...s].forEach((x,i)=>o.setUint8(p+i,x.charCodeAt(0)));w(0,'RIFF');o.setUint32(4,36+a.length*2,true);w(8,'WAVEfmt ');o.setUint32(16,16,true);o.setUint16(20,1,true);o.setUint16(22,1,true);o.setUint32(24,44100,true);o.setUint32(28,88200,true);o.setUint16(32,2,true);o.setUint16(34,16,true);w(36,'data');o.setUint32(40,a.length*2,true);
    for(let i=0;i<a.length;i++)o.setInt16(44+i*2,Math.max(-1,Math.min(1,a[i]))*32767,true);return new Blob([o],{type:'audio/wav'})}
}
