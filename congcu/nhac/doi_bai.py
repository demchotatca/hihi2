"""Đổi MIDI (dựng bằng LilyPond từ bản khắc Mutopia) thành nhac/bai/*.json. PPQ 96."""
import mido,json,re,glob,os,sys
from collections import Counter
OUT=sys.argv[1] if len(sys.argv)>1 else '.'
P=96
# id: (tên, phụ đề, tác giả, bpm nốt đen, lấy đà (nốt đen), pedal (nốt đen, 0=không), nhạc cụ, file)
D={
'b-elise':('Für Elise','WoO 59','Beethoven',66,.5,0,'piano','ra'),
'b-ode':('Khúc hoan ca (Ode to Joy)','Giao hưởng số 9, bản hợp xướng','Beethoven',100,0,0,'piano','ra'),
'b-moon1':('Sonata Ánh trăng, chương 1','Op. 27 số 2','Beethoven',54,0,2,'piano','ra'),
'b-moon2':('Sonata Ánh trăng, chương 2','Op. 27 số 2','Beethoven',168,1,0,'piano','ra'),
'b-moon3':('Sonata Ánh trăng, chương 3','Op. 27 số 2','Beethoven',150,0,0,'piano','ra'),
'b-path1':('Sonata Pathétique, chương 1','Op. 13','Beethoven',None,0,0,'piano','ra'),
'b-path2':('Sonata Pathétique, chương 2','Op. 13','Beethoven',30,0,0,'piano','ra'),
'b-path3':('Sonata Pathétique, chương 3','Op. 13','Beethoven',176,1.5,0,'piano','ra'),
'b-sym5':('Giao hưởng số 5, chương 1','Op. 67, bản piano','Beethoven',208,0,0,'piano','ra'),
'b-appas3':('Sonata Appassionata, chương 3','Op. 57','Beethoven',None,0,0,'piano','ra'),
'b-49-2-1':('Sonata số 20, chương 1','Op. 49 số 2, dễ','Beethoven',160,0,0,'piano','ra'),
'b-49-2-2':('Sonata số 20, Menuet','Op. 49 số 2, dễ','Beethoven',112,1,0,'piano','ra'),
'b-2-1-1':('Sonata số 1, chương 1','Op. 2 số 1','Beethoven',190,1,0,'piano','ra'),
'b-79-3':('Sonata số 25, chương 3','Op. 79','Beethoven',138,0,0,'piano','ra'),
'b-rondo129':('Rondo "Cơn giận mất đồng xu"','Op. 129','Beethoven',152,None,0,'piano','ra'),
'b-woo82':('Menuet giọng Mi giáng','WoO 82','Beethoven',112,1,0,'piano','ra-1'),
'm-turca':('Hành khúc Thổ Nhĩ Kỳ','K. 331, chương 3 (không lặp đoạn)','Mozart',126,1,0,'piano','ra'),
'm-545-1':('Sonata Đô trưởng, chương 1','K. 545','Mozart',132,0,0,'piano','ra'),
'm-545-2':('Sonata Đô trưởng, chương 2','K. 545','Mozart',66,0,0,'piano','ra'),
'm-545-3':('Sonata Đô trưởng, chương 3','K. 545','Mozart',104,1,0,'piano','ra'),
'm-331-t':('Sonata La trưởng, chủ đề','K. 331, chương 1','Mozart',62,0,0,'piano','ra-1'),
'm-331-m':('Sonata La trưởng, Menuet','K. 331, chương 2','Mozart',126,0,0,'piano','ra'),
'm-k2':('Menuet giọng Fa','K. 2, dễ','Mozart',108,0,0,'piano','ra'),
'm-k6':('Menuet giọng Đô','K. 6, dễ','Mozart',108,0,0,'piano','ra'),
'm-453a':('Hành khúc tang lễ nhỏ','K. 453a','Mozart',60,0,0,'piano','ra'),
'm-574':('Gigue giọng Sol','K. 574','Mozart',168,.5,0,'piano','ra'),
'g-elise':('Für Elise (2 guitar)','WoO 59','Beethoven',66,.5,0,'guitar','ra'),
'g-moon':('Ánh trăng, chương 1 (2 guitar)','Op. 27 số 2, giọng Rê thứ','Beethoven',54,0,0,'guitar','ra'),
'g-path2':('Pathétique, chương 2 (2 guitar)','Op. 13, giọng Sol','Beethoven',30,0,0,'guitar','ra'),
'g-sym5':('Giao hưởng số 5 (2 guitar)','Op. 67, giọng Rê thứ','Beethoven',208,0,0,'guitar','ra'),
'g-twinkle':('Ah vous dirai-je Maman, chủ đề (2 guitar)','K. 265','Mozart',92,0,0,'guitar','ra'),
'g-twinkle-all':('Ah vous dirai-je Maman, 12 biến tấu (2 guitar)','K. 265','Mozart',None,0,0,'guitar','ra-13'),
}
FI={k:i-7 for i,k in enumerate('Cb Gb Db Ab Eb Bb F C G D A E B F# C#'.split())}
def fifths(k):
    return (FI[k[:-1]]-3,1) if k.endswith('m') else (FI[k],0)
src={l.split()[0]:l.split()[1] for l in open('ds.tsv')}; src['g-twinkle-all']=src['g-twinkle']
ix=[]
for i,(ten,phu,tg,bpm,pick,ped,inst,fn) in D.items():
    lech={'m-331-m':21}.get(i,0);base='g-twinkle' if i=='g-twinkle-all' else i
    m=mido.MidiFile(f't/{base}/{fn}.midi',clip=True); R=P/m.ticks_per_beat
    tempo=[];sig=[];key=[];parts=[]
    for t in m.tracks:
        a=-lech;on={};ns=[]
        for x in t:
            a+=x.time
            if x.type=='set_tempo':tempo.append([max(0,round(a*R)),round(mido.tempo2bpm(x.tempo),1)])
            elif x.type=='time_signature':sig.append([max(0,round(a*R)),x.numerator,x.denominator])
            elif x.type=='key_signature':key.append([max(0,round(a*R)),*fifths(x.key)])
            elif x.type=='note_on' and x.velocity:on.setdefault((x.channel,x.note),[]).append((a,x.velocity))
            elif x.type in('note_off','note_on'):
                q=on.get((x.channel,x.note))
                if q:
                    s,v=q.pop(0);t0=max(0,round(s*R));ns.append((t0,x.note-(12 if inst=='guitar' else 0),max(3,round(a*R)-t0),v))
        if ns:parts.append(ns)
    def gon(L):
        o=[]
        for z in sorted(L):
            if not o or o[-1][1:]!=z[1:]:o.append(z)
        return o
    sig=gon([tuple(z) for z in sig]) or [(0,4,4)];key=gon([tuple(z) for z in key]) or [(0,0,0)];tempo=gon([tuple(z) for z in tempo])
    if sig[0][0]>0:sig.insert(0,(0,*sig[0][1:]))
    if key[0][0]>0:key.insert(0,(0,0,0))
    if i=='b-moon1':key=[(0,4,1)] # Đô thăng thứ; bản khắc ghi nhầm trưởng
    if bpm:tempo=[(0,bpm)]
    hands=[[],[]]
    for k,ns in enumerate(parts):hands[k%2]+=ns
    # bỏ nốt trùng, dồn lực nhấn về 45..115
    for h in (0,1):
        best={}
        for t0,p,d,v in hands[h]:
            c=best.get((t0,p))
            if not c or d>c[2]:best[(t0,p)]=(t0,p,d,v)
        hands[h]=sorted(best.values())
        L=hands[h];last={}
        for k,(t0,p,d,v) in enumerate(L):
            j=last.get(p)
            if j is not None and L[j][0]+L[j][2]>t0:L[j]=(L[j][0],p,max(1,t0-L[j][0]),L[j][3])
            last[p]=k
    s0=sig[0];bar=P*4*s0[1]//s0[2]
    if pick is None:pick=0
    ts=open(glob.glob(f't/{base}/{os.path.basename(src[i])}')[0],encoding='utf8',errors='replace').read()+''.join(open(f,encoding='utf8',errors='replace').read() for f in glob.glob(f't/{base}/header.ly'))
    g=lambda k:(re.search(r'\b'+k+r'\s*=\s*"([^"]+)"',ts) or [0,''])[1]
    lic={'b-moon1':'CC BY-SA 2.5','b-moon2':'CC BY-SA 4.0'}.get(i) or g('license') or g('mutopiacopyright') or ('CC BY-SA 2.5' if i=='b-moon1' else 'Public Domain')
    def enc(L):
        o=[];a=0
        for t0,p,d,v in L:o+=[t0-a,p,d,round(min(115,max(42,v*.95)))];a=t0
        return o
    end=max(t0+d for h in hands for t0,p,d,v in h)
    js=dict(v=1,id=i,title=ten,sub=phu,by=tg,ppq=P,pick=round(pick*P),tempo=tempo,sig=sig,key=key,pedal=round(ped*P),
      src=f'mutopiaproject.org · {src[i].rsplit("/",1)[0]}',lic=lic,credit='Stewart Holmes' if i.startswith('b-moon') else g('maintainer') or g('enteredby'))
    js['tracks']=[dict(name='Piano',inst='piano',hands=[enc(h) for h in hands])] if inst=='piano' else [dict(name=f'Guitar {k+1}',inst='guitar',hands=[enc(h)]) for k,h in enumerate(hands)]
    json.dump(js,open(f'{OUT}/{i}.json','w'),ensure_ascii=False,separators=(',',':'))
    n=sum(map(len,hands));sec=0;tt=tempo+[(end,0)]
    for a,b in zip(tt,tt[1:]):sec+=(b[0]-a[0])/P*60/a[1]
    ix.append(dict(id=i,title=ten,sub=phu,by=tg,inst=inst,n=n,sec=round(sec)))
    al=[]
    for q in range(4):
        for h in (0,1):
            L=[(t0-js['pick'])%48 for t0,p,d,v in hands[h] if q*end/4<=t0<(q+1)*end/4]
            al.append(round(100*sum(z==0 for z in L)/max(1,len(L))))
    print(i,'n',n,'bars',round((end-js['pick'])/bar,2),'sec',round(sec),'sig',sig[:4],len(sig),'key',key[:4],len(key),'al',al,lic,'|',js['credit'],[ (min(p for _,p,_,_ in h),max(p for _,p,_,_ in h)) for h in hands])
json.dump(ix,open(f'{OUT}/index.json','w'),ensure_ascii=False,indent=0)
