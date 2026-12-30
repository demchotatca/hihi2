/* Lý thuyết nhạc thuần: tên nốt, hợp âm, thế bấm guitar, đệm, phân tích. Không đụng DOM hay âm thanh. */
export const PPQ=96;
const mod=(a,n)=>((a%n)+n)%n;
const BUOC=[3,0,4,1,5,2,6],CHU='CDEFGAB',NAT=[0,2,4,5,7,9,11];
const DAU={'-2':'bb','-1':'b',0:'',1:'#',2:'##'};
/* Viết đúng tên nốt theo hoá biểu (số quãng 5) và trưởng/thứ. */
export function spell(midi,fifths=0,minor=0){
  const pc=mod(midi,12),lo=fifths-(minor?2:4);let l=mod(pc*7,12);l=lo+mod(l-lo,12);
  const i=l+1,step=BUOC[mod(i,7)],acc=Math.floor(i/7);
  return {step,acc,oct:Math.round((midi-acc-NAT[step])/12)-1};
}
export const pcName=(pc,f=0,m=0)=>{const s=spell(60+mod(pc,12),f,m);return CHU[s.step]+(DAU[s.acc]??'')};
export const noteName=(midi,f=0,m=0)=>{const s=spell(midi,f,m);return CHU[s.step]+(DAU[s.acc]??'')+s.oct};
export const pretty=s=>s.replace(/##/g,'𝄪').replace(/#/g,'♯').replace(/([A-G])bb/g,'$1♭♭').replace(/([A-G])b/g,'$1♭').replace(/b(?=5|9|13)/g,'♭');
export const tonic=(f,m)=>mod(f*7+(m?9:0),12);
export function fifthsOf(tonicPc,minor){const f=mod((tonicPc-(minor?9:0))*7,12);return f>6?f-12:f}
export const keyName=(f,m)=>pretty(pcName(tonic(f,m),f,m))+(m?' thứ':' trưởng');
export const scalePcs=(f,m)=>{const t=tonic(f,m);return (m?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]).map(x=>mod(t+x,12))};

/* id, ký hiệu, tên tiếng Việt, quãng, nhóm */
export const TYPES=[
['maj','','trưởng',[0,4,7],'Ba nốt'],['m','m','thứ',[0,3,7],'Ba nốt'],['dim','dim','giảm',[0,3,6],'Ba nốt'],['aug','aug','tăng',[0,4,8],'Ba nốt'],
['5','5','quãng năm',[0,7],'Ba nốt'],['sus2','sus2','treo 2',[0,2,7],'Ba nốt'],['sus4','sus4','treo 4',[0,5,7],'Ba nốt'],
['7','7','bảy át',[0,4,7,10],'Bảy'],['maj7','maj7','bảy trưởng',[0,4,7,11],'Bảy'],['m7','m7','thứ bảy',[0,3,7,10],'Bảy'],['mM7','m(maj7)','thứ, bảy trưởng',[0,3,7,11],'Bảy'],
['m7b5','m7b5','nửa giảm',[0,3,6,10],'Bảy'],['dim7','dim7','giảm bảy',[0,3,6,9],'Bảy'],['7sus4','7sus4','bảy treo 4',[0,5,7,10],'Bảy'],['7b5','7b5','bảy giáng 5',[0,4,6,10],'Bảy'],['aug7','7#5','bảy thăng 5',[0,4,8,10],'Bảy'],['maj7#5','maj7#5','bảy trưởng thăng 5',[0,4,8,11],'Bảy'],
['6','6','sáu',[0,4,7,9],'Thêm nốt'],['m6','m6','thứ sáu',[0,3,7,9],'Thêm nốt'],['69','6/9','sáu chín',[0,4,7,9,14],'Thêm nốt'],['add9','add9','thêm 9',[0,4,7,14],'Thêm nốt'],['madd9','m(add9)','thứ thêm 9',[0,3,7,14],'Thêm nốt'],['add11','add11','thêm 11',[0,4,7,17],'Thêm nốt'],
['9','9','chín',[0,4,7,10,14],'Mở rộng'],['maj9','maj9','chín trưởng',[0,4,7,11,14],'Mở rộng'],['m9','m9','thứ chín',[0,3,7,10,14],'Mở rộng'],['9sus4','9sus4','chín treo 4',[0,5,7,10,14],'Mở rộng'],['7b9','7b9','bảy giáng 9',[0,4,7,10,13],'Mở rộng'],['7#9','7#9','bảy thăng 9',[0,4,7,10,15],'Mở rộng'],
['11','11','mười một',[0,4,7,10,14,17],'Mở rộng'],['m11','m11','thứ mười một',[0,3,7,10,14,17],'Mở rộng'],['maj7#11','maj7#11','bảy trưởng thăng 11',[0,4,7,11,18],'Mở rộng'],['7#11','7#11','bảy thăng 11',[0,4,7,10,18],'Mở rộng'],
['13','13','mười ba',[0,4,7,10,14,21],'Mở rộng'],['maj13','maj13','mười ba trưởng',[0,4,7,11,14,21],'Mở rộng'],['m13','m13','thứ mười ba',[0,3,7,10,14,21],'Mở rộng']
].map(([id,sym,vi,iv,nhom])=>({id,sym,vi,iv,nhom}));
export const TYPE=Object.fromEntries(TYPES.map(t=>[t.id,t]));
export const chordName=(c,f=0,m=0)=>pretty(pcName(c.root,f,m)+TYPE[c.type].sym+(c.bass!=null&&c.bass!==c.root?'/'+pcName(c.bass,f,m):''));
export const chordPcs=c=>[...new Set(TYPE[c.type].iv.map(i=>mod(c.root+i,12)))];

/* Thế bấm piano: đảo thứ inv, nốt thấp nhất gần quãng 'base'. */
export function pianoVoicing(c,inv=0,base=60){
  const iv=TYPE[c.type].iv,n=iv.length;inv=mod(inv,n);
  let a=iv.map(i=>i);for(let k=0;k<inv;k++){const x=a.shift();let y=x;while(y<=a[a.length-1])y+=12;a.push(y)}
  let r=base-mod(base,12)+c.root;const lo=a[0];while(r+lo<base-5)r+=12;while(r+lo>base+6)r-=12;
  return a.map(i=>r+i);
}
/* Nối hợp âm êm: chọn thế đảo gần thế trước nhất. */
export function voiceLead(c,prev,base=60){
  let best=null,bs=1e9;for(let i=0;i<TYPE[c.type].iv.length;i++){const v=pianoVoicing(c,i,base),ctr=v.reduce((a,b)=>a+b,0)/v.length,pc=prev?prev.reduce((a,b)=>a+b,0)/prev.length:base+4;const s=Math.abs(ctr-pc)+(v[v.length-1]-v[0]>14?4:0);if(s<bs-.01){bs=s;best=v}}return best;
}

/* ---------- Guitar ---------- */
export const TUNE=[40,45,50,55,59,64],DROPD=[38,45,50,55,59,64],FRETS=19;
/* Thế bấm quen thuộc, dây 6 -> dây 1. x = không gảy. */
const QUEN={'10maj':'x13331','10m':'x13321','0m7':'x35343','5m7':'131111','7m7':'353333','6maj':'244322','8maj':'466544','1maj':'x46664','3maj':'x68886','0maj':'x32010','2maj':'xx0232','4maj':'022100','7maj':'320003','9maj':'x02220','5maj':'133211','11maj':'x24442','2m':'xx0231','4m':'022000','9m':'x02210','0m':'x35543','5m':'133111','7m':'355333','11m':'x24432',
'07':'x32310','27':'xx0212','47':'020100','77':'320001','97':'x02020','117':'x21202','0maj7':'x32000','2maj7':'xx0222','4maj7':'021100','5maj7':'xx3210','7maj7':'320002','9maj7':'x02120','2m7':'xx0211','4m7':'020000','9m7':'x02010','11m7':'x20202',
'2sus2':'xx0230','9sus2':'x02200','2sus4':'xx0233','4sus4':'022200','9sus4':'x02230','0add9':'x32030','7sus4':'330013','97sus4':'x02030','47sus4':'020200','96':'x02222','46':'022120','27sus4':'xx0213'};
function fingers(fr){ // số ngón cần, có tính chặn; trả {n,barre:[ngăn,từ dây,đến dây]}
  const b=fr.filter(x=>x>0);if(!b.length)return {n:0,barre:null};
  const mn=Math.min(...b),at=fr.map((x,i)=>x===mn?i:-1).filter(i=>i>=0);
  if(at.length>1){const a=at[0],z=at[at.length-1];let ok=true;for(let i=a;i<=z;i++)if(fr[i]===0||fr[i]===-1)ok=false;
    if(ok&&(b.length>4||z-a>=3))return {n:b.length-at.length+1,barre:[mn,a,z]};}
  return {n:b.length,barre:null};
}
const vCache=new Map();
export function guitarVoicings(c,tune=TUNE){
  const k=c.root+c.type+tune[0];if(vCache.has(k))return vCache.get(k);
  const iv=TYPE[c.type].iv,pcs=iv.map(i=>mod(c.root+i,12)),all=new Set(pcs);
  let need=new Set(all);if(iv.length>=4&&!/5/.test(c.type)&&c.type!=='dim7')need.delete(mod(c.root+7,12));
  if(iv.length>=6){need.delete(mod(c.root+14,12));if(/13/.test(c.type)&&iv.includes(17))need.delete(mod(c.root+17,12))}
  const out=[],seen=new Set();
  const add=(fr,quen)=>{const key=fr.join();if(seen.has(key))return;seen.add(key);
    const f=fingers(fr),ps=fr.map((x,i)=>x<0?-1:tune[i]+x).filter(x=>x>=0),b=fr.filter(x=>x>0),mn=b.length?Math.min(...b):0,mx=b.length?Math.max(...b):0;
    const have=new Set(ps.map(p=>mod(p,12)));let s=f.n*1.3+(mx-mn)*1.4+mn*.75-ps.length*1.7+(all.size-have.size)*2.5;
    const inner=fr.slice(fr.findIndex(x=>x>=0),6-[...fr].reverse().findIndex(x=>x>=0)).filter(x=>x<0).length;s+=inner*5;
    if(fr[5]<0)s+=1.5;if(f.barre)s+=.6;if(mn>4&&fr.includes(0))s+=5;
    out.push({frets:fr,notes:ps,barre:f.barre,fingers:f.n,score:quen?-100:s,base:mn>0&&mx>4?mn:1})};
  if(tune===TUNE&&QUEN[c.root+c.type])add([...QUEN[c.root+c.type]].map(x=>x==='x'?-1:+x),true);
  for(let p=0;p<=12;p++){
    const opt=tune.map((o,i)=>{const a=[-1];if(all.has(mod(o,12)))a.push(0);for(let f=Math.max(1,p);f<=p+3;f++)if(all.has(mod(o+f,12)))a.push(f);return a});
    const fr=[];const go=i=>{
      if(i===6){const s=fr.filter(x=>x>=0);if(s.length<(iv.length<3?3:Math.min(4,iv.length+1)))return;
        const j=fr.findIndex(x=>x>=0);if(mod(tune[j]+fr[j],12)!==c.root)return;
        const h=new Set();let gap=0;for(let q=j;q<6;q++){if(fr[q]>=0)h.add(mod(tune[q]+fr[q],12))}
        for(const n of need)if(!h.has(n))return;let last=5;while(fr[last]<0)last--;for(let q=j;q<=last;q++)if(fr[q]<0)gap++;if(gap>1)return;
        if(fingers(fr).n>4)return;add([...fr]);return}
      const started=fr.some(x=>x>=0);for(const x of opt[i]){if(!started&&i>2&&x<0)continue;fr.push(x);go(i+1);fr.pop()}};
    go(0);
  }
  out.sort((a,b)=>a.score-b.score);
  const res=[];for(const v of out){const b=v.frets.filter(x=>x>0),lo=b.length?Math.min(...b):0;
    if(res.filter(r=>{const z=r.frets.filter(x=>x>0);return Math.abs((z.length?Math.min(...z):0)-lo)<2}).length>=2)continue;res.push(v);if(res.length>=8)break}
  vCache.set(k,res);return res;
}
/* Xếp các nốt vang cùng lúc lên dây. prev = ngăn bấm trước đó, để tay ít phải nhảy. */
export function layDay(ps,tune=TUNE,prev=2){
  const a=[...ps].sort((x,y)=>y-x),used=Array(6).fill(false),cur=[];let best=null,bs=1e9;
  const go=i=>{
    if(i===a.length){const f=cur.filter(x=>x&&x[1]>0).map(x=>x[1]);let s=cur.filter(x=>!x).length*60;
      if(f.length){const lo=Math.min(...f),hi=Math.max(...f);s+=Math.max(0,hi-lo-3)*12+(hi-lo)+Math.abs(lo-prev)*.8+lo*.35}
      if(s<bs){bs=s;best=cur.map(x=>x&&[...x])}return}
    let any=false;for(let d=5;d>=0;d--){if(used[d])continue;const f=a[i]-tune[d];if(f<0||f>FRETS)continue;any=true;used[d]=true;cur.push([d,f]);go(i+1);cur.pop();used[d]=false}
    if(!any||a.length>6){cur.push(null);go(i+1);cur.pop()}};
  if(a.length>7)return new Map();go(0);const m=new Map();a.forEach((p,i)=>{if(best&&best[i])m.set(p,best[i])});return m;
}

/* ---------- Nhận diện ---------- */
export function detectChord(ps){
  if(!ps.length)return null;const bass=mod(Math.min(...ps),12),set=new Set(ps.map(p=>mod(p,12)));if(set.size<2)return null;
  let best=null,bs=-1e9;
  TYPES.forEach((t,ti)=>{for(let r=0;r<12;r++){const pcs=new Set(t.iv.map(i=>mod(r+i,12)));let miss=0;for(const x of set)if(!pcs.has(x))miss=99;if(miss)continue;
    const lack=[...pcs].filter(x=>!set.has(x)),fifth=mod(r+7,12);let s=0;for(const x of lack)s-=x===fifth&&pcs.size>3?1.2:9;if(s<-1.2)continue;s+=(r===bass?3:0)-ti*.03;
    if(s>bs){bs=s;best={root:r,type:t.id,bass}}}});
  return best;
}
const KK=[[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]];
export function detectKey(notes){
  const h=Array(12).fill(0);for(const n of notes)h[mod(n.p,12)]+=Math.min(n.d,PPQ*2);const mean=a=>a.reduce((x,y)=>x+y,0)/12,mh=mean(h);let best=[0,0],bs=-9;
  for(let m=0;m<2;m++){const k=KK[m],mk=mean(k);for(let t=0;t<12;t++){let a=0,b=0,c=0;for(let i=0;i<12;i++){const x=h[mod(t+i,12)]-mh,y=k[i]-mk;a+=x*y;b+=x*x;c+=y*y}const s=a/Math.sqrt(b*c||1);if(s>bs){bs=s;best=[fifthsOf(t,m),m]}}}return best;
}
/* Ước lượng hợp âm theo từng khoảng (nửa ô hoặc một ô). notes phải xếp theo t. */
const PT=['maj','m','7','m7','maj7','dim','dim7','m7b5'];
export function analyse(notes,segs){
  const out=[];let i0=0,last='';const maxD=notes.reduce((a,n)=>Math.max(a,n.d),0);
  for(const [a,b] of segs){
    while(i0<notes.length&&notes[i0].t<a-maxD)i0++;const w=Array(12).fill(0);let bass=null,bp=999,sum=0;
    for(let i=i0;i<notes.length&&notes[i].t<b;i++){const n=notes[i],o=Math.min(b,n.t+n.d)-Math.max(a,n.t);if(o<=0)continue;const x=Math.sqrt(o)*(n.t>=a?1:.6);w[mod(n.p,12)]+=x;sum+=x;if(n.p<bp){bp=n.p;bass=mod(n.p,12)}}
    if(!sum||w.filter(x=>x>0).length<3)continue;let best=null,bs=-9;
    PT.forEach((t,ti)=>{for(let r=0;r<12;r++){const pcs=TYPE[t].iv.map(x=>mod(r+x,12));let s=0,l=0;for(const p of pcs){s+=w[p];if(!w[p])l++}s=(s-(sum-s)*1.1)/sum-l*(l&&!w[r]?.5:.22)+(r===bass?.12:0)-ti*.03;if(s>bs){bs=s;best={root:r,type:t,bass}}}});
    if(bs<.45)continue;if(!chordPcs(best).includes(best.bass))best.bass=null;const k=best.root+best.type+best.bass;if(k===last)continue;last=k;out.push({t:a,...best});
  }return out;
}

/* ---------- Vòng hợp âm ---------- */
const ROM_M=['I','ii','iii','IV','V','vi','vii°'],ROM_m=['i','ii°','III','iv','V','VI','VII'];
export function diatonic(f,m,seven=false){
  const t=tonic(f,m),st=m?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],ty=m?(seven?['m7','m7b5','maj7','m7','7','maj7','7']:['m','dim','maj','m','maj','maj','maj']):(seven?['maj7','m7','m7','maj7','7','m7','m7b5']:['maj','m','m','maj','maj','m','dim']);
  return st.map((s,i)=>({root:mod(t+s,12),type:ty[i],rom:(m?ROM_m:ROM_M)[i],deg:i+1}));
}
const TIEP={1:[4,5,6,2],2:[5,7,4],3:[6,4,2],4:[5,1,2],5:[1,6,4],6:[4,2,5,3],7:[1,3,6]};
export const nextDegrees=d=>TIEP[d]||[1,4,5,6];
export const PROGS=[
 {ten:'Pop 4 hợp âm',M:[1,5,6,4],m:[1,6,3,7]},{ten:'Ballad buồn',M:[6,4,1,5],m:[1,4,6,5]},{ten:'Canon',M:[1,5,6,3,4,1,4,5],m:[1,5,6,3,4,1,4,5]},
 {ten:'Bolero',M:[1,6,2,5],m:[1,4,7,3,6,2,5,1]},{ten:'Jazz ii–V–I',M:[2,5,1,1],m:[2,5,1,1],seven:true},{ten:'Doo-wop',M:[1,6,4,5],m:[1,6,4,5]},
 {ten:'Blues 12 ô',M:[1,1,1,1,4,4,1,1,5,4,1,5],m:[1,1,1,1,4,4,1,1,5,4,1,5],blues:true},{ten:'Andalusia',M:[6,5,4,3],m:[1,7,6,5]}];
export function progChords(p,f,m){const d=diatonic(f,m,p.seven);return p[m?'m':'M'].map(i=>({root:d[i-1].root,type:p.blues?(m&&i!==5?'m7':'7'):d[i-1].type,deg:i}))}

/* ---------- Kiểu đệm ---------- 
   Mỗi kiểu nhận (thế bấm, đầu ô, độ dài ô, phách) và trả nốt {t,d,p,v,h}. */
const E8=PPQ/2;
const quat=(ns,t,d,v,up)=>{const a=up?[...ns].reverse().slice(0,4):ns;return a.map((p,i)=>({t:t+i,d:Math.max(6,d-i),p,v:v-(up?10:0)-i,h:0}))};
export const PATTERNS=[
 {id:'khoi',ten:'Bấm cả ô',inst:'piano',f:(x,t,B)=>[...x.r.map(p=>({t,d:B,p,v:72,h:0})),{t,d:B,p:x.b,v:74,h:1},{t,d:B,p:x.b-12,v:66,h:1}]},
 {id:'phach',ten:'Theo phách',inst:'piano',f:(x,t,B,k)=>{const o=[{t,d:B,p:x.b,v:76,h:1}];for(let i=0;i*k<B;i++)for(const p of x.r)o.push({t:t+i*k,d:k*.9|0,p,v:i?62:74,h:0});return o}},
 {id:'alberti',ten:'Alberti (kiểu Mozart)',inst:'piano',f:(x,t,B)=>{const l=x.l,s=[0,2,1,2],o=[];for(let i=0;i*E8<B;i++)o.push({t:t+i*E8,d:E8,p:l[s[i%4]],v:i%4?56:68,h:1});return o}},
 {id:'rai',ten:'Rải lên xuống',inst:'piano',f:(x,t,B)=>{const a=[x.b,x.b+7,x.b+12,...x.r],s=[...a,...a.slice(1,-1).reverse()],o=[];for(let i=0;i*E8<B;i++){const p=s[i%s.length];o.push({t:t+i*E8,d:E8,p,v:i%4?60:72,h:p<60?1:0})}return o}},
 {id:'ballad',ten:'Ballad',inst:'piano',f:(x,t,B,k)=>{const o=[{t,d:k*1.5|0,p:x.b,v:76,h:1},{t:t+(k*1.5|0),d:k/2|0,p:x.b+7,v:58,h:1}];if(B>=k*3)o.push({t:t+k*2,d:B-k*2,p:x.b+12,v:64,h:1});for(let i=0;i*k<B;i++)for(const p of x.r)o.push({t:t+i*k,d:k,p,v:i%2?58:68,h:0});return o}},
 {id:'valse',ten:'Valse (bùm chát chát)',inst:'piano',f:(x,t,B,k)=>{const o=[];for(let i=0;i*k<B;i++)if(i%3===0)o.push({t:t+i*k,d:k,p:x.b,v:78,h:1});else for(const p of x.r)o.push({t:t+i*k,d:k*.8|0,p,v:58,h:0});return o}},
 {id:'q1',ten:'Quạt xuống từng phách',inst:'guitar',f:(x,t,B,k)=>{const o=[];for(let i=0;i*k<B;i++)o.push(...quat(x.g,t+i*k,k,i?70:84));return o}},
 {id:'qpop',ten:'Quạt pop (X XL LXL)',inst:'guitar',f:(x,t,B)=>{const o=[],s=[[0,0,2],[2,0,1],[3,1,2],[5,1,1],[6,0,1],[7,1,1]];for(let b=0;b<B;b+=PPQ*4)for(const [e,up,l] of s)if(b+e*E8<B)o.push(...quat(x.g,t+b+e*E8,Math.min(l*E8,B-b-e*E8),e===0?86:72,up));return o}},
 {id:'tia',ten:'Tỉa ngón',inst:'guitar',f:(x,t,B)=>{const g=x.g,n=g.length,hi=[g[Math.max(1,n-3)],g[Math.max(1,n-2)],g[n-1]],s=[g[0],hi[0],hi[1],hi[2],g[1]??g[0],hi[2],hi[1],hi[0]],o=[];for(let i=0;i*E8<B;i++)o.push({t:t+i*E8,d:i%4?E8*2:E8*4,p:s[i%8],v:i%4?62:78,h:0});return o.map(z=>({...z,d:Math.min(z.d,t+B-z.t)}))}},
 {id:'bolero',ten:'Bolero',inst:'guitar',f:(x,t,B)=>{const g=x.g,n=g.length,hi=g.slice(-3),b2=g[1]??g[0],o=[],one=(e,p,l,v)=>{if(e*24<B)o.push({t:t+e*24,d:Math.min(l*24,B-e*24),p,v,h:0})};one(0,g[0],4,82);one(2,hi[0],2,58);one(3,hi[1],2,56);for(const p of hi)one(4,p,4,70);one(8,b2,4,76);for(const p of hi)one(10,p,2,60);for(const p of hi)one(12,p,4,72);one(14,hi[0],2,56);return o}},
 {id:'slowrock',ten:'Slow rock (chùm ba)',inst:'guitar',f:(x,t,B)=>{const g=x.g,hi=g.slice(-3),s=[0,1,2,3,2,1],o=[];for(let i=0;i*32<B;i++){const j=s[i%6];o.push({t:t+i*32,d:i%6?32:PPQ*2,p:j?hi[Math.min(j-1,hi.length-1)]:(i%12?g[1]??g[0]:g[0]),v:i%6?60:80,h:0})}return o.map(z=>({...z,d:Math.min(z.d,t+B-z.t)}))}},
 {id:'qvalse',ten:'Valse guitar',inst:'guitar',f:(x,t,B,k)=>{const o=[];for(let i=0;i*k<B;i++)if(i%3===0)o.push({t:t+i*k,d:k,p:x.g[0],v:82,h:0});else o.push(...quat(x.g.slice(-4),t+i*k,k*.9|0,66));return o}}
];
export function accomp(chords,patId,t0,bar,beat){
  const pt=PATTERNS.find(p=>p.id===patId),out=[];let prev=null,pl=null,t=t0;
  for(const c of chords){const r=voiceLead(c,prev,60);prev=r;const l=voiceLead(c,pl,50);pl=l;let b=36+c.root;if(b<40)b+=12;
    const g=guitarVoicings(c)[0].notes;out.push(...pt.f({r,l:l.length<3?[l[0],l[1]??l[0]+7,l[0]+12]:l,b,g},t,bar,beat));t+=bar}
  return out.sort((a,b)=>a.t-b.t||a.p-b.p);
}

/* ---------- Thời gian ---------- */
export class Nhip{ // bản đồ tempo + ô nhịp
  constructor(song){this.T=[];let s=0;song.tempo.forEach(([t,b],i)=>{if(i){const q=song.tempo[i-1];s+=(t-q[0])*60/(q[1]*PPQ)}this.T.push([t,s,60/(b*PPQ)])});this.song=song}
  sec(t){let i=this.T.length-1;while(i>0&&this.T[i][0]>t)i--;const q=this.T[i];return q[1]+(t-q[0])*q[2]}
  tick(s){let i=this.T.length-1;while(i>0&&this.T[i][1]>s)i--;const q=this.T[i];return q[0]+(s-q[1])/q[2]}
  bars(end){const {sig,pick=0}=this.song,o=[];let t=0,k=0;if(pick>0){o.push({t:0,len:pick,n:sig[0][1],d:sig[0][2],no:0});t=pick}
    let no=1;while(t<end||!o.length){while(k+1<sig.length&&sig[k+1][0]<=t)k++;const len=PPQ*4*sig[k][1]/sig[k][2];o.push({t,len,n:sig[k][1],d:sig[k][2],no:no++});t+=len}return o}
}
export const beatOf=(n,d)=>d===8&&n%3===0?PPQ*1.5:PPQ*4/d;

/* ---------- Lưu gọn ---------- */
export function pack(s){const {tracks,id,title,sub,by,pick,tempo,sig,key,pedal,src,lic,credit,showChords}=s;return {v:1,id,title,sub,by,ppq:PPQ,pick,tempo,sig,key,pedal,src,lic,credit,showChords,tracks:tracks.map(t=>{const hs=[[],[]],a=[0,0];for(const n of t.notes){const h=n.h?1:0;hs[h].push(n.t-a[h],n.p,n.d,n.v);a[h]=n.t}return {name:t.name,inst:t.inst,vol:t.vol,mute:t.mute?1:0,hands:hs[1].length?hs:[hs[0]]}})}}
const N=(x,lo,hi,d)=>{x=Number(x);return Number.isFinite(x)?Math.min(hi,Math.max(lo,x)):d};
export function unpack(j){
  if(!j||j.v!==1||!Array.isArray(j.tracks)||!j.tracks.length)throw Error('Mã bài không đúng');
  const ls=(a,f,d)=>Array.isArray(a)&&a.length?a.map(f):d,S=(x,d='')=>typeof x==='string'?x.slice(0,160):d;
  return {id:S(j.id),title:S(j.title,'Bài chưa đặt tên'),sub:S(j.sub),by:S(j.by),src:S(j.src),lic:S(j.lic),credit:S(j.credit),showChords:!!j.showChords,pick:Math.round(N(j.pick,0,1e4,0)),pedal:N(j.pedal,0,1e4,0),
   tempo:ls(j.tempo,x=>[N(x[0],0,1e8,0),N(x[1],10,400,100)],[[0,100]]),sig:ls(j.sig,x=>[N(x[0],0,1e8,0),Math.round(N(x[1],1,16,4)),[1,2,4,8,16].includes(x[2])?x[2]:4],[[0,4,4]]),key:ls(j.key,x=>[N(x[0],0,1e8,0),Math.round(N(x[1],-7,7,0)),x[2]?1:0],[[0,0,0]]),
   tracks:j.tracks.slice(0,16).map(t=>{const notes=[];(t.hands||[]).forEach((L,h)=>{let a=0;for(let i=0;i+3<L.length;i+=4){a+=N(L[i],0,1e8,0);notes.push({t:a,p:Math.round(N(L[i+1],0,127,60)),d:Math.max(1,Math.round(N(L[i+2],1,1e5,48))),v:Math.round(N(L[i+3],1,127,80)),h:h?1:0})}});notes.sort(xep);return {name:S(t.name,'Rãnh'),inst:t.inst==='guitar'?'guitar':'piano',vol:N(t.vol,0,1.5,1),mute:!!t.mute,solo:false,notes}})};
}
export const xep=(a,b)=>a.t-b.t||a.p-b.p;

/* ---------- MIDI ---------- */
export function writeMidi(s){
  const vl=n=>{const o=[n&127];while(n>>=7)o.unshift(n&127|128);return o},str=x=>[...new TextEncoder().encode(x)],u32=n=>[n>>>24&255,n>>16&255,n>>8&255,n&255];
  const trk=ev=>{ev.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const o=[];let a=0;for(const [t,,b] of ev){o.push(...vl(Math.round(t)-a));a=Math.round(t);for(const z of b)o.push(z)}o.push(0,255,47,0);return [...str('MTrk'),...u32(o.length),...o]};
  const m=[];const tt=str(s.title);m.push([0,0,[255,3,...vl(tt.length),...tt]]);for(const [t,b] of s.tempo){const u=Math.round(6e7/b);m.push([t,0,[255,81,3,u>>16&255,u>>8&255,u&255]])}
  for(const [t,n,d] of s.sig)m.push([t,0,[255,88,4,n,Math.log2(d),24,8]]);for(const [t,f,mi] of s.key)m.push([t,0,[255,89,2,f&255,mi]]);
  const ts=[trk(m)];s.tracks.forEach((t,i)=>{const c=i>=9?(i+1)%16:i,nm=str(t.name),ev=[[0,0,[255,3,...vl(nm.length),...nm]],[0,0,[192|c,t.inst==='guitar'?25:0]]];for(const n of t.notes){ev.push([n.t,2,[144|c,n.p,n.v]],[n.t+n.d,1,[128|c,n.p,0]])}ts.push(trk(ev))});
  return new Uint8Array([...str('MThd'),0,0,0,6,0,1,0,ts.length,0,PPQ,...ts.flat()]);
}
export function readMidi(buf,name='Bài MIDI'){
  const b=new Uint8Array(buf);let i=0;const u=n=>{let x=0;while(n--)x=x*256+b[i++];return x},vl=()=>{let x=0,c;do{c=b[i++];x=x*128+(c&127)}while(c&128);return x},tag=()=>String.fromCharCode(b[i++],b[i++],b[i++],b[i++]);
  if(tag()!=='MThd')throw Error('Đây không phải file MIDI');const hl=u(4),he=i+hl;u(2);const nt=u(2),div=u(2);if(div&0x8000)throw Error('Kiểu MIDI này chưa hỗ trợ');i=he;const R=PPQ/div,tempo=[],sig=[],key=[],parts=new Map();
  for(let k=0;k<nt&&i<b.length;k++){const tg=tag(),len=u(4),end=i+len;if(tg!=='MTrk'){i=end;k--;continue}let a=0,run=0,nm='';const prog={},on={};
    while(i<end){a+=vl();let c=b[i];if(c&128){i++;if(c<240)run=c}else c=run;
      if(c===255){const ty=b[i++],l=vl(),p=i;if(ty===81&&l===3)tempo.push([Math.round(a*R),Math.round(6e8/(b[p]*65536+b[p+1]*256+b[p+2]))/10]);else if(ty===88)sig.push([Math.round(a*R),b[p],2**b[p+1]]);else if(ty===89)key.push([Math.round(a*R),b[p]<<24>>24,b[p+1]?1:0]);else if(ty===3)nm=new TextDecoder().decode(b.slice(p,p+l));i=p+l}
      else if(c===240||c===247){const l=vl();i+=l}
      else{const h=c>>4,ch=c&15,x=b[i++],y=h===12||h===13?0:b[i++];if(h===12)prog[ch]=x;
        if(h===9&&y&&ch!==9)(on[ch*128+x]??=[]).push([a,y,prog[ch]||0]);else if((h===8||h===9)&&ch!==9){const q=on[ch*128+x]?.shift();if(q){const id=k*16+ch;if(!parts.has(id))parts.set(id,{name:nm||'Rãnh '+(parts.size+1),inst:q[2]>=24&&q[2]<32?'guitar':'piano',notes:[]});const t=Math.round(q[0]*R);parts.get(id).notes.push({t,d:Math.max(3,Math.round(a*R)-t),p:x,v:q[1],h:0})}}}}
    i=end}
  const tr=[...parts.values()].slice(0,16);if(!tr.length)throw Error('File MIDI không có nốt nào');
  const fix=(a,d)=>{a.sort((x,y)=>x[0]-y[0]);if(!a.length||a[0][0]>0)a.unshift(d);return a};
  const ps=tr.filter(t=>t.inst==='piano'),avg=t=>t.notes.reduce((s,n)=>s+n.p,0)/t.notes.length;let out=tr;
  if(tr.length===2&&ps.length===2){const [hi,lo]=avg(ps[0])>=avg(ps[1])?ps:[ps[1],ps[0]];lo.notes.forEach(n=>n.h=1);out=[{name:'Piano',inst:'piano',notes:[...hi.notes,...lo.notes]}]}else for(const t of ps)t.notes.forEach(n=>n.h=n.p<60?1:0);
  out.forEach(t=>{t.notes.sort(xep);t.vol=1;t.mute=false;t.solo=false});
  const s={id:'',title:name,sub:'',by:'',pick:0,pedal:0,tempo:fix(tempo,[0,100]),sig:fix(sig,[0,4,4]),tracks:out};s.key=key.length?fix(key,[0,0,0]):[[0,...detectKey(out.flatMap(t=>t.notes))]];return s;
}
