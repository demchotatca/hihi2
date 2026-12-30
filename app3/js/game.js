/* A_003 — Máy chơi độc lập: mô phỏng, điều khiển chạm, va chạm và vẽ. */
'use strict';
GD.Game=class{
 constructor(canvas,config,deck,settings,events={}){
  this.canvas=canvas;this.ctx=canvas.getContext('2d');this.config=config;this.world=config.world;this.deck=deck;this.settings=settings;this.events=events;
  this.W=1080;this.H=640;canvas.width=this.W;canvas.height=this.H;this.rows=config.rows;this.left=140;this.top=this.rows===6?67:92;this.cw=99;this.ch=this.rows===6?86:100;
  this.plants=[];this.bases=[];this.zombies=[];this.bullets=[];this.suns=[];this.fx=[];this.mowers=Array.from({length:this.rows},(_,row)=>({row,x:89,used:false,moving:false}));
  this.sun=config.sandbox?9999:config.startSun;this.cooldowns={};this.selected=deck[0];this.shovel=false;this.time=0;this.wave=0;this.kills=0;this.spawned=0;this.wavePlan=GD.wavePlan(config);this.scheduledSpawns=0;this.waveSpawnCounts=[];this.queue=0;this.spawnClock=0;this.waveClock=20;this.skyClock=7;this.fogClear=0;this.lostMowers=0;this.paused=false;this.ended=false;this.destroyed=false;this.speed=1;this.uid=0;this.last=0;this.uiClock=0;this.pointer=null;
  if(this.world.roof)for(let r=0;r<this.rows;r++)for(let col=0;col<3;col++)this.addPlant('pot',r,col,true);
  this.onPointer=e=>{if(this.destroyed||this.ended||this.paused)return;e.preventDefault();const box=canvas.getBoundingClientRect();const x=(e.clientX-box.left)*this.W/box.width,y=(e.clientY-box.top)*this.H/box.height;this.pointer={x,y};this.click(x,y)};
  this.onMove=e=>{const box=canvas.getBoundingClientRect();this.pointer={x:(e.clientX-box.left)*this.W/box.width,y:(e.clientY-box.top)*this.H/box.height}};
  this.onLeave=()=>this.pointer=null;
  canvas.addEventListener('pointerdown',this.onPointer);canvas.addEventListener('pointermove',this.onMove);canvas.addEventListener('pointerleave',this.onLeave);
  this.onVisibility=()=>{if(document.hidden&&!this.paused&&!this.ended){this.paused=true;this.events.pause?.()}};document.addEventListener('visibilitychange',this.onVisibility);
  this.frame=t=>{if(this.destroyed)return;let dt=this.last?Math.min((t-this.last)/1000,.08):0;this.last=t;if(!this.paused&&!this.ended){dt*=this.speed;while(dt>0){const step=Math.min(dt,.025);this.update(step);dt-=step;if(this.ended)break}}this.render();this.raf=requestAnimationFrame(this.frame)};this.raf=requestAnimationFrame(this.frame);this.notify();
 }
 point(row,col){return {x:this.left+(col+.5)*this.cw,y:this.top+(row+.5)*this.ch}}
 isWater(row){return !!this.world.pool&&(row===2||row===3)}
 isSleeping(p){return !!GD.plant(p.id).nocturnal&&!this.world.night&&!p.awake}
 getPlant(row,col){return this.plants.find(p=>p.row===row&&p.col===col&&p.hp>0)}
 getBase(row,col){return this.bases.find(p=>p.row===row&&p.col===col&&p.hp>0)}
 canPay(id){return this.config.sandbox||this.sun>=GD.plant(id).cost}
 ready(id){return this.config.sandbox||(this.cooldowns[id]||0)<=0}
 pay(id){if(!this.config.sandbox){this.sun-=GD.plant(id).cost;this.cooldowns[id]=GD.plant(id).cool}this.notify()}
 addPlant(id,row,col,base=false){const d=GD.plant(id);const pos=this.point(row,col);const p={uid:++this.uid,id,row,col,...pos,hp:d.hp,maxHp:d.hp,age:0,timer:d.role==='sun'?6:d.role==='eater'?1:.5,awake:false};(base?this.bases:this.plants).push(p);return p}
 select(id){this.selected=id;this.shovel=false;this.notify()}
 click(x,y){
  const sun=this.suns.slice().reverse().find(s=>Math.hypot(s.x-x,s.y-y)<38);if(sun){this.collectSun(sun);return}
  const col=Math.floor((x-this.left)/this.cw),row=Math.floor((y-this.top)/this.ch);if(row<0||row>=this.rows||col<0||col>8)return;
  const p=this.getPlant(row,col),base=this.getBase(row,col);if(this.shovel){if(p){p.hp=0;this.effect(p.x,p.y,'leaf',GD.plant(p.id).color)}else if(base)base.hp=0;this.notify();return}
  const id=this.selected,d=GD.plant(id);if(!id)return;if(!this.ready(id)){this.events.toast?.('Cây đang hồi.');return}if(!this.canPay(id)){this.events.toast?.('Chưa đủ nắng.');return}
  if(d.role==='coffee'){if(!p||!this.isSleeping(p)){this.events.toast?.('Đặt Cà Phê lên một cây nấm đang ngủ.');return}p.awake=true;p.timer=.4;this.pay(id);this.effect(p.x,p.y,'spark','#f0cc8b');return}
  if(p){this.events.toast?.('Ô này đã có cây. Dùng xẻng để dọn.');return}
  if(d.role==='base'){
   if(base){this.events.toast?.('Ô này đã có đế.');return}
   if(id==='lily'&&!this.isWater(row)){this.events.toast?.('Bèo Lá cần đặt trên nước.');return}
   if(id==='pot'&&!this.world.roof){this.events.toast?.('Chậu Đất dùng trên mái nhà.');return}
   this.addPlant(id,row,col,true);this.pay(id);return;
  }
  if(id==='water'&&!this.isWater(row)){this.events.toast?.('Rong Kéo chỉ trồng dưới nước.');return}
  if(this.isWater(row)&&id!=='water'&&base?.id!=='lily'){this.events.toast?.('Đặt Bèo Lá trên nước trước.');return}
  if(this.world.roof&&base?.id!=='pot'){this.events.toast?.('Đặt Chậu Đất trước khi trồng.');return}
  const added=this.addPlant(id,row,col);this.pay(id);this.effect(added.x,added.y,'leaf',d.color);
  if(this.world.roof&&d.role==='shooter'&&col<4)this.events.toast?.('Mái dốc cản đạn thấp. Bắp Ném và Dưa Pháo phù hợp hơn.');
 }
 addSun(x,y,value=25,sky=false){this.suns.push({uid:++this.uid,x,y:sky?-30:y,targetY:y,age:0,value,sky})}
 collectSun(s){this.sun=this.config.sandbox?9999:Math.min(99999,this.sun+s.value);this.effect(s.x,s.y,'text','#f6d574',`+${s.value}`);this.suns=this.suns.filter(x=>x!==s);this.notify()}
 effect(x,y,type,color,text=''){this.fx.push({x,y,type,color,text,age:0,life:type==='boom'?1:type==='text'?1.4:.65})}
 damage(z,n){if(z.hp<=0)return;z.hp-=n;z.flash=.12;if(z.hp<=0){this.kills++;this.effect(z.x,z.y,'leaf','#c1bd95');this.notify()}}
 spawnZombie(id,row,x=1050){
  const d=GD.zombie(id);if(!d)return;const valid=Array.from({length:this.rows},(_,r)=>r).filter(r=>d.water?this.isWater(r):!this.isWater(r));if(!valid.length)return;
  if(row==null||row<0||row>=this.rows||(!d.water&&this.isWater(row))||(d.water&&!this.isWater(row)))row=valid[Math.floor(Math.random()*valid.length)];
  const hp=d.hp*(this.config.survival?1+Math.max(0,this.wave-8)*.055:1);const z={uid:++this.uid,id,row,x,y:this.point(row,0).y,hp,maxHp:hp,slow:0,frozen:0,flash:0,age:0,summon:18,jumped:false,thrown:false,air:!!d.flying,submerged:false};this.zombies.push(z);this.spawned++;return z;
 }
 availableZombies(){let n=this.config.sandbox?50:this.config.n;if(this.config.survival)n=Math.min(50,Math.max(n,this.wave*3));return GD.ZOMBIES.filter(z=>z.unlock<=n&&(!z.water||this.world.pool))}
 beginWave(){this.wave++;const spec=this.wavePlan[this.wave-1]||{count:this.config.waveSize+Math.floor(this.wave*.65),flag:this.wave%10===0,rest:18,minRest:8};this.currentWave=spec;this.queue=spec.count;this.waveSpawnCounts[this.wave-1]=0;this.spawnClock=.3;this.effect(570,this.top+35,'text',spec.flag?'#f1c967':'#eff0ce',this.wave===this.config.waves&&!this.config.survival?'ĐỢT CUỐI CÙNG':spec.flag?'MỘT ĐỢT ZOMBIE LỚN ĐANG TỚI':`ĐỢT ${this.wave}`);this.notify()}
 progress(){if(this.config.sandbox)return 0;if(this.ended&&this.zombies.length===0)return 1;const total=this.wavePlan.reduce((sum,w)=>sum+w.count,0);return Math.min(.98,this.scheduledSpawns/Math.max(1,total)*.98)}

 shoot(p,d,row){const target=this.zombies.filter(z=>(z.row===row||z.id==='boss')&&z.hp>0&&z.x>p.x-20&&(!z.air||d.antiAir)&&!z.submerged).sort((a,b)=>a.x-b.x)[0];if(!target||target.x-p.x>(d.range||1200))return false;const lob=d.role==='lobber';this.bullets.push({x:p.x+24,y:p.y-14,row,damage:d.damage,slow:d.slow||0,antiAir:!!d.antiAir,color:d.color,age:0,life:4,travel:0,originX:p.x,originY:p.y-14,targetX:target.x,targetY:target.y-14,lob,duration:lob?Math.max(.6,(target.x-p.x)/480):0,fire:false,plantId:p.id,splash:!!d.splash,lowRoof:!lob&&this.world.roof&&p.col<4});return true}
 update(dt){
  this.time+=dt;this.uiClock+=dt;for(const id in this.cooldowns)this.cooldowns[id]=Math.max(0,this.cooldowns[id]-dt);this.fogClear=Math.max(0,this.fogClear-dt);
  if(!this.config.sandbox){if(!this.world.night){this.skyClock-=dt;if(this.skyClock<=0){this.addSun(180+Math.random()*770,110+Math.random()*410,25,true);this.skyClock=9+Math.random()*3}}
   if(this.queue>0){this.spawnClock-=dt;if(this.spawnClock<=0){let pool=this.availableZombies();if(this.wave===1&&this.config.n===1&&!this.config.mini)pool=pool.filter(z=>z.id==='walker');const lead=this.currentWave?.flag&&this.waveSpawnCounts[this.wave-1]===0;const choice=lead?GD.zombie('flag'):pool[Math.floor(Math.random()*pool.length)];const spawned=choice&&this.spawnZombie(choice.id);if(spawned){this.queue--;this.scheduledSpawns++;this.waveSpawnCounts[this.wave-1]++;this.spawnClock=(this.currentWave?.gap||this.config.spawnGap)*(.85+Math.random()*.3);if(this.queue===0){this.waveClock=this.currentWave?.rest||18;this.waveRest=0}}else this.spawnClock=1}}
   else if(this.wave<this.config.waves||this.config.survival){this.waveClock-=dt;this.waveRest=(this.waveRest||0)+dt;const cleared=this.wave>0&&!this.zombies.some(z=>z.hp>0)&&this.waveRest>=(this.currentWave?.minRest||8);if(this.waveClock<=0||cleared)this.beginWave()}

  }
  for(const p of this.plants){if(p.hp<=0)continue;const d=GD.plant(p.id);p.age+=dt;if(this.isSleeping(p))continue;p.timer-=dt;
   if(d.role==='sun'&&p.timer<=0){this.addSun(p.x+Math.random()*22-11,p.y+12,p.id==='moon'&&p.age<60?15:(d.sunValue||25));p.timer=d.rate}
   if(d.role==='shooter'&&p.timer<=0){let fired=false;const lanes=d.lanes===3?[p.row-1,p.row,p.row+1]:[p.row];for(const row of lanes){if(row<0||row>=this.rows)continue;const count=d.shots||1;for(let i=0;i<count;i++){if(this.shoot(p,d,row)){if(i>0){const b=this.bullets[this.bullets.length-1];b.x-=18*i}fired=true}}}p.timer=fired?d.rate:.15}
   if(d.role==='lobber'&&p.timer<=0){p.timer=this.shoot(p,d,p.row)?d.rate:.2}
   if(d.role==='fume'&&p.timer<=0){const targets=this.zombies.filter(z=>z.hp>0&&z.row===p.row&&!z.air&&!z.submerged&&z.x>p.x-20&&z.x<p.x+d.range);if(targets.length){for(const z of targets)this.damage(z,d.damage*(z.id==='shield'?2:1));this.effect(p.x+150,p.y-10,'fume',d.color);p.timer=d.rate}else p.timer=.15}
   if(d.role==='bomb'&&p.age>.8){for(const z of this.zombies)if(z.hp>0&&Math.abs(z.row-p.row)<=1&&Math.abs(z.x-p.x)<155)this.damage(z,d.damage);p.hp=0;this.effect(p.x,p.y,'boom','#f5bc6c')}
   if(d.role==='freeze'&&p.age>.6){for(const z of this.zombies){z.frozen=4;z.slow=8}p.hp=0;this.effect(540,320,'freeze','#c7e8e9')}
   if(d.role==='fan'&&p.age>.6){for(const z of this.zombies)if(z.air)this.damage(z,99999);this.fogClear=22;p.hp=0;this.effect(p.x,p.y,'fume','#d5e4ae')}
   if(d.role==='mine'&&p.age>=8){const target=this.zombies.find(z=>z.hp>0&&z.row===p.row&&!z.air&&Math.abs(z.x-p.x)<42);if(target){for(const z of this.zombies)if(z.hp>0&&z.row===p.row&&Math.abs(z.x-p.x)<95)this.damage(z,d.damage);p.hp=0;this.effect(p.x,p.y,'boom','#e3c387')}}
   if(d.role==='water'){const target=this.zombies.find(z=>z.hp>0&&z.row===p.row&&!z.air&&Math.abs(z.x-p.x)<43);if(target){this.damage(target,d.damage);p.hp=0;this.effect(p.x,p.y,'boom','#91d4ce')}}
   if(d.role==='eater'&&p.timer<=0){const target=this.zombies.find(z=>z.hp>0&&z.row===p.row&&!z.air&&!z.submerged&&z.x>p.x-20&&z.x<p.x+105);if(target){this.damage(target,target.id==='giant'?400:99999);p.timer=d.rate;this.effect(target.x,target.y,'spark',d.color)}}
   if(d.role==='spike'&&p.timer<=0){for(const z of this.zombies)if(z.hp>0&&z.row===p.row&&!z.air&&Math.abs(z.x-p.x)<46){this.damage(z,z.id==='cart'?99999:d.damage);if(z.id==='cart'){if(p.id==='rock'){p.charges=(p.charges||0)+1;if(p.charges>=3)p.hp=0}else p.hp=0}}p.timer=d.rate}
  }
  for(const b of this.bullets){if(b.dead)continue;b.age+=dt;
   if(b.lob){const t=Math.min(1,b.age/b.duration);b.x=b.originX+(b.targetX-b.originX)*t;b.y=b.originY+(b.targetY-b.originY)*t-Math.sin(t*Math.PI)*125;if(t>=1){const targets=this.zombies.filter(z=>z.hp>0&&!z.air&&Math.abs(z.x-b.x)<(b.splash?110:65)&&Math.abs(z.row-b.row)<(b.splash?2:1)).sort((a,c)=>Math.abs(a.x-b.x)-Math.abs(c.x-b.x));if(targets.length){this.damage(targets[0],b.damage);if(b.slow)for(const z of targets)z.slow=Math.max(z.slow,b.slow);if(b.freeze)targets[0].frozen=b.freeze;if(b.splash)for(const z of targets.slice(1))this.damage(z,b.damage*.45)}this.effect(b.x,b.y,b.splash?'boom':'spark',b.color);b.dead=true}}
   else{const travel=360*dt;b.x+=travel;b.travel+=travel;if(b.lowRoof&&b.travel>200){b.dead=true;this.effect(b.x,b.y,'spark','#a48e6b');continue}
    if(!b.fire&&!b.slow&&!b.antiAir&&this.plants.some(p=>p.id==='torch'&&p.hp>0&&p.row===b.row&&Math.abs(p.x-b.x)<24)){b.fire=true;b.damage*=2;b.color='#f2b35d'}
    const hit=this.zombies.filter(z=>z.hp>0&&(z.row===b.row||z.id==='boss')&&(!z.air||b.antiAir)&&!z.submerged&&Math.abs(z.x-b.x)<27).sort((a,c)=>a.x-c.x)[0];if(hit){this.damage(hit,b.damage);if(b.slow)hit.slow=Math.max(hit.slow,b.slow);if(b.antiAir)hit.air=false;this.effect(b.x,b.y,'spark',b.color);b.dead=true}}
   if(b.x>1100||b.age>b.life)b.dead=true;
  }
  for(const z of this.zombies){if(z.hp<=0)continue;const d=GD.zombie(z.id);z.age+=dt;z.eating=false;z.slow=Math.max(0,z.slow-dt);z.frozen=Math.max(0,z.frozen-dt);z.flash=Math.max(0,z.flash-dt);if(z.frozen>0)continue;z.animTime=(z.animTime||0)+dt*(z.slow>0?.5:1);
   const near=this.plants.filter(p=>p.hp>0&&p.row===z.row&&p.x<=z.x+26&&p.x>=z.x-54&&GD.plant(p.id).role!=='spike'&&p.id!=='water').sort((a,b)=>b.x-a.x)[0]||this.bases.find(p=>p.hp>0&&p.row===z.row&&Math.abs(p.x-z.x)<40)||this.armors?.find(p=>p.hp>0&&p.row===z.row&&Math.abs(p.x-z.x)<40);
   z.submerged=z.id==='diver'&&!near||!!z.buried;
   if(near&&this.canJump(z,near)){z.x=near.x-85;z.jumped=true;this.effect(z.x,z.y-40,'text','#efdfae','HÓP!')}
   else if(near&&!z.air&&!z.buried){z.eating=true;this.bite(z,near,dt)}
   else if(!z.rooted)z.x+=(z.direction||-1)*(z.speed??d.speed)*dt*(z.slow>0?.5:1)*(z.id==='jumper'&&z.jumped?.58:1);
   if(z.id==='dancer'){z.summon-=dt;if(z.summon<=0&&this.zombies.length<70){for(const row of [z.row-1,z.row+1])if(row>=0&&row<this.rows&&!this.isWater(row))this.spawnZombie('walker',row,Math.min(1050,z.x+65));z.summon=18}}
   if(z.id==='giant'&&!z.thrown&&z.hp<z.maxHp*.5){this.spawnZombie('imp',z.row,Math.max(170,z.x-290));z.thrown=true;this.effect(z.x-160,z.y-80,'text','#e6d89c','NÉM!')}
   const mower=this.mowers[z.row];if(z.x<115&&!mower.used){mower.used=true;mower.moving=true;this.lostMowers++;this.effect(150,z.y,'text','#f0d483','PHÒNG TUYẾN CUỐI')}
   if(mower.moving&&Math.abs(z.x-mower.x)<65)this.damage(z,99999);
   if(z.x<40&&z.hp>0&&!mower.moving){this.finish(false);return}
  }
  for(const m of this.mowers)if(m.moving){m.x+=440*dt;for(const z of this.zombies)if(z.row===m.row&&z.hp>0&&Math.abs(z.x-m.x)<65)this.damage(z,99999);if(m.x>1140)m.moving=false}
  for(const s of this.suns){s.age+=dt;if(s.sky&&s.y<s.targetY)s.y=Math.min(s.targetY,s.y+65*dt);if(this.settings.autoSun&&s.age>.7){this.sun=this.config.sandbox?9999:Math.min(99999,this.sun+s.value);s.dead=true}}
  for(const f of this.fx)f.age+=dt;
  this.plants=this.plants.filter(p=>p.hp>0&&(!this.isWater(p.row)||['water','sea'].includes(p.id)||this.getBase(p.row,p.col))&&(!this.world.roof||this.getBase(p.row,p.col)));
  this.bases=this.bases.filter(p=>p.hp>0);this.zombies=this.zombies.filter(z=>z.hp>0);this.bullets=this.bullets.filter(b=>!b.dead);this.suns=this.suns.filter(s=>!s.dead&&s.age<18);this.fx=this.fx.filter(f=>f.age<f.life);
  if(!this.config.sandbox&&!this.config.survival&&this.wave>=this.config.waves&&this.queue===0&&this.zombies.length===0)this.finish(true);
  if(this.uiClock>.1){this.notify();this.uiClock=0}
 }
 finish(win){if(this.ended)return;this.ended=true;this.notify();this.events.finish?.({win,kills:this.kills,wave:this.wave,time:this.time,stars:Math.max(1,3-Math.min(2,this.lostMowers)),mowers:this.lostMowers})}
 notify(){this.events.state?.(this)}
 destroy(){this.destroyed=true;cancelAnimationFrame(this.raf);this.canvas.removeEventListener('pointerdown',this.onPointer);this.canvas.removeEventListener('pointermove',this.onMove);this.canvas.removeEventListener('pointerleave',this.onLeave);document.removeEventListener('visibilitychange',this.onVisibility)}
 render(){
  const c=this.ctx,A=GD.Art,w=this.world,t=this.time,night=w.night,us=this.unitScale||1;c.clearRect(0,0,this.W,this.H);
  A.background(c,w,this.left,this.top,this.cw*9,this.ch*this.rows,this.activeRows);
  c.save();c.globalAlpha=.65;c.fillStyle=night?'#d1dcc0':'#e7e7c2';c.font='10px system-ui';c.textAlign='center';for(let col=0;col<9;col++)c.fillText(String(col+1),this.left+(col+.5)*this.cw,this.top+this.rows*this.ch+18);c.restore();
  if(this.pointer&&!this.ended){const col=Math.floor((this.pointer.x-this.left)/this.cw),row=Math.floor((this.pointer.y-this.top)/this.ch);if(row>=0&&row<this.rows&&col>=0&&col<9){c.strokeStyle=this.shovel?'#f2ad84':'#e8e6ac';c.lineWidth=2;c.strokeRect(this.left+col*this.cw+2,this.top+row*this.ch+2,this.cw-4,this.ch-4);if(!this.getPlant(row,col)&&this.selected&&!this.shovel){c.save();c.globalAlpha=.35;const pt=this.point(row,col);A.plant(c,this.selected,pt.x,pt.y,.9*us,t);c.restore()}}}
  for(const base of this.bases)A.plant(c,base.id,base.x,base.y+15*us,.95*us,t);
  for(const p of this.plants){A.plant(c,p.id,p.x,p.y,.93*us*(p.id==='moon'&&p.age<60?.7:1),p.age,p.hp/p.maxHp,this.isSleeping(p),p.timer<.2);if(p.hp<p.maxHp*.9)this.healthBar(c,p.x-20,p.y+37,40,p.hp/p.maxHp,'#d7e58f');if(p.id==='eater'&&p.timer>1){A.rect(c,p.x-18,p.y+44,36*(1-p.timer/12),3,'#d3b6df',1)}}
  for(const m of this.mowers){if(m.hidden||m.used&&!m.moving)continue;const pos=this.point(m.row,0);A.unit(c,w.pool?'poolcleaner':w.roof?'roofcleaner':'lawnmower','mower',m.x,pos.y,.65*us,t);}
  for(const z of [...this.zombies].sort((a,b)=>a.row-b.row||b.x-a.x)){
   c.save();if(z.submerged)c.globalAlpha=.48;A.zombie(c,z.id,z.x,z.y,(z.id==='giant'?1.38:.97)*us,z.animTime||0,z.slow>0,z.air,z.eating,z);if(z.frozen>0){c.globalAlpha=.35;A.rect(c,z.x-30,z.y-77,60,116,'#bee8e9',10)}c.restore();if(this.settings.healthBars&&z.hp<z.maxHp)this.healthBar(c,z.x-22,z.y+42,44,z.hp/z.maxHp,'#efb88f');
  }
  for(const b of this.bullets){if(b.lob){A.oval(c,b.x,b.y,b.splash?14:10,b.splash?12:9,b.color);A.line(c,b.x-4,b.y-7,b.x-4,b.y+6,'#436b42',2)}else{A.oval(c,b.x,b.y,b.fire?11:7,b.fire?8:7,b.fire?'#f1b763':b.slow?'#b1e4e7':b.antiAir?'#e3d6a2':'#cce796');A.oval(c,b.x-2,b.y-2,2,2,'#f9f7d5')}}
  if(w.fog&&this.fogClear<=0){c.save();for(let col=4;col<9;col++)for(let row=0;row<this.rows;row++){const pt=this.point(row,col),lit=this.plants.some(p=>p.id==='lantern'&&p.hp>0&&Math.hypot(p.x-pt.x,p.y-pt.y)<205);if(lit)continue;const g=c.createRadialGradient(pt.x,pt.y,10,pt.x,pt.y,100);g.addColorStop(0,'#bac9c5b8');g.addColorStop(1,'#bac9c500');c.fillStyle=g;c.fillRect(pt.x-100,pt.y-100,200,200)}c.restore()}
  for(const s of this.suns)A.sun(c,s.x,s.y,88,t);
  for(const f of this.fx){const p=f.age/f.life;c.save();c.globalAlpha=1-p;if(f.type==='text'){c.fillStyle=f.color;c.font=f.text.length>8?'bold 23px system-ui':'bold 19px system-ui';c.textAlign='center';c.fillText(f.text,f.x,f.y-p*35)}else if(f.type==='freeze'){c.globalAlpha=(1-p)*.3;c.fillStyle=f.color;c.fillRect(0,0,1080,640)}else if(f.type==='fume'){A.oval(c,f.x+p*70,f.y,100+p*50,28,f.color)}else{const count=f.type==='boom'?18:7,dist=f.type==='boom'?110:35;for(let i=0;i<count;i++){const a=i/count*Math.PI*2;A.oval(c,f.x+Math.cos(a)*p*dist,f.y+Math.sin(a)*p*dist,Math.max(1,(1-p)*(f.type==='boom'?25:6)),Math.max(1,(1-p)*(f.type==='boom'?23:5)),i%3===0?'#f1dc9c':f.color)}}c.restore()}
  if(this.paused&&!this.ended){c.fillStyle='#10261b88';c.fillRect(0,0,1080,640);c.fillStyle='#e7eccb';c.font='bold 32px system-ui';c.textAlign='center';c.fillText('TẠM DỪNG',this.W/2,this.H/2)}
 }
 canJump(z,p){return z.id==='jumper'&&!z.jumped&&p.id!=='tall'}
 bite(z,p,dt){p.hp-=GD.zombie(z.id).bite*dt*(z.slow>0?.5:1);if(z.id==='cart'){if(p.id==='rock'){p.charges=(p.charges||0)+1;if(p.charges>=3)p.hp=0}else p.hp=0}}
 healthBar(c,x,y,w,ratio,color){GD.Art.rect(c,x,y,w,4,'#19352e',2);GD.Art.rect(c,x,y,Math.max(.1,w*Math.max(0,ratio)),4,color,2)}
};

