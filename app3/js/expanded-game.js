/* A_009 — Additional plant roles, zombie behaviors, armor and manual cannon. */
'use strict';
(()=>{
 const Base=GD.Game;
 GD.Game=class extends Base{
  constructor(...args){super(...args);this.armors=[];this.graves=[];this.craters=[];this.friends=[];this.coins=[];this.earned=0;this.cannon=null;if(this.world.night&&!this.world.pool&&!this.config.sandbox)for(let r=0;r<this.rows;r++)this.graves.push({...this.point(r,6+r%3),row:r,col:6+r%3,hp:300});}
  addPlant(id,row,col,base=false){const p=super.addPlant(id,row,col,base);p.copy=GD.imitate;p.extra=0;if(id==='cob')p.timer=5;return p}
  canJump(z,p){return ['jumper','pogo','dolphin','ladder'].includes(z.id)&&(!z.jumped||z.id==='pogo')&&p.id!=='tall'&&!z.disarmed}
  click(x,y){
   const col=Math.floor((x-this.left)/this.cw),row=Math.floor((y-this.top)/this.ch);if(row<0||row>=this.rows||col<0||col>8){super.click(x,y);return}
   if(this.suns.some(s=>Math.hypot(s.x-x,s.y-y)<38)){super.click(x,y);return}
   const coin=this.coins.find(c=>Math.hypot(c.x-x,c.y-y)<35);if(coin){this.collectCoin(coin);return}
   const p=this.getPlant(row,col),base=this.getBase(row,col),d=GD.plant(this.selected),armor=this.armors.find(a=>a.hp>0&&a.row===row&&a.col===col);
   if(this.shovel&&armor){armor.hp=0;return}
   if(!this.shovel&&p?.id==='cob'&&p.timer<=0){this.cannon=p.uid;this.events.toast?.('Chạm vị trí muốn bắn pháo.');return}
   if(this.cannon&&!this.shovel){const cannon=this.plants.find(p=>p.uid===this.cannon);this.cannon=null;if(cannon){this.bullets.push({x:cannon.x,y:cannon.y-20,row,damage:1800,slow:0,color:'#e9d65b',age:0,life:4,originX:cannon.x,originY:cannon.y-20,targetX:x,targetY:y,lob:true,duration:1.6,splash:true,plantId:'cob'});cannon.timer=35;this.effect(x,y,'text','#f2dc8b','PHÁO NGÔ')}return}
   if(!d||!this.ready(d.id)||!this.canPay(d.id)){super.click(x,y);return}
   const grave=this.graves.find(g=>g.row===row&&g.col===col&&g.hp>0);
   if(grave){if(d.id==='grave'&&!p){this.addPlant('grave',row,col);this.pay('grave')}else this.events.toast?.('Có bia mộ: dùng Cây ăn mộ để dọn.');return}
   if(d.id==='grave'){this.events.toast?.('Chọn ô có bia mộ.');return}
   if(this.craters.some(c=>c.row===row&&c.col===col&&c.life>0)){this.events.toast?.('Ô này có hố hoặc băng, đợi tan trước.');return}
   if(d.role==='armor'){if(armor){this.events.toast?.('Ô đã có lớp Bí ngô.');return}if(this.isWater(row)&&!base){this.events.toast?.('Cần Lá sen trên nước.');return}this.armors.push({id:'pumpkin',row,col,...this.point(row,col),hp:d.hp});this.pay(d.id);return}
   if(d.upgradeOf&&!this.config.sandbox){if(!p||p.id!==d.upgradeOf){this.events.toast?.('Cần trồng '+GD.plant(d.upgradeOf).name+' trước.');return}if(d.id==='cob'){const right=this.getPlant(row,col+1);if(right?.id!=='corn'){this.events.toast?.('Pháo ngô cần hai Ngô ném cạnh nhau.');return}right.hp=0}p.id=d.id;p.hp=p.maxHp=d.hp;p.age=0;p.timer=d.id==='cob'?5:.5;this.pay(d.id);return}
   if(d.waterOnly&&!this.isWater(row)){this.events.toast?.('Cây này cần trồng dưới nước.');return}
   if(d.id==='cattail'&&!base){this.events.toast?.('Cỏ đuôi mèo cần đặt trên Lá sen.');return}
   if(d.id==='sea'&&!p){this.addPlant(d.id,row,col);this.pay(d.id);return}
   super.click(x,y);
  }
  bite(z,p,dt){
   const armor=this.armors.find(a=>a.hp>0&&a.row===p.row&&a.col===p.col);if(armor){armor.hp-=GD.zombie(z.id).bite*dt*(z.slow>0?.5:1);return}
   if(p.id==='hypno'&&!this.isSleeping(p)&&!['giant','cart','catapult','boss'].includes(z.id)){p.hp=0;z.friend=true;z.direction=1;z.frozen=0;return}
   if(p.id==='garlic'){z.garlic=(z.garlic||0)+dt;if(z.garlic>.6){const options=[z.row-1,z.row+1].filter(r=>r>=0&&r<this.rows&&!this.isWater(r));if(options.length){z.row=options[Math.floor(Math.random()*options.length)];z.y=this.point(z.row,0).y}z.garlic=0}}
   super.bite(z,p,dt);
  }
  shoot(p,d,row){if(d.scared&&this.zombies.some(z=>!z.friend&&z.hp>0&&Math.abs(z.row-p.row)<=1&&Math.abs(z.x-p.x)<130))return false;const fired=super.shoot(p,d,row);if(fired){const b=this.bullets.at(-1);if(d.butter&&Math.random()<.25){b.freeze=4;b.damage=40;b.color='#ffed87'}}return fired}
  collectCoin(coin){this.earned+=coin.value;this.coins=this.coins.filter(c=>c!==coin);this.effect(coin.x,coin.y,'text','#f2d05d','+'+coin.value+' xu')}
  isProtected(p){return this.plants.some(u=>u.id==='umbrella'&&u.hp>0&&Math.abs(u.row-p.row)<=1&&Math.abs(u.col-p.col)<=1)}
  customBullet(p,vx,vy,damage=20,extra={}){this.bullets.push({x:p.x,y:p.y-18,row:p.row,vx,vy,damage,age:0,life:6,color:'#eee48c',custom:true,...extra})}
  beginWave(){super.beginWave();if(this.config.n===50&&this.wave===this.config.waves&&!this.config.sandbox&&!this.config.survival)this.spawnZombie('boss',2,985)}
  spawnZombie(id,row,x=1050){const z=super.spawnZombie(id,row,x);if(!z)return z;if(id==='digger'){z.buried=true;z.submerged=true;z.speed=42}if(id==='bungee'){z.rooted=true;z.x=450+Math.random()*430;z.target=this.plants.filter(p=>p.hp>0)[0]?.uid}if(id==='boss'){z.rooted=true;z.y=370;z.summon=7}return z}
  availableZombies(){return super.availableZombies().filter(z=>z.id!=='boss')}
  update(dt){
   for(const c of this.craters)c.life-=dt;this.craters=this.craters.filter(c=>c.life>0);
   for(const coin of this.coins)coin.age+=dt;this.coins=this.coins.filter(c=>c.age<30);
   for(const p of this.plants){if(p.hp<=0)continue;const d=GD.plant(p.id);if(this.isSleeping(p))continue;
    if(d.role==='imitator'&&p.age>=3){const target=GD.plant(p.copy)||GD.plant('pea');p.id=target.id;p.hp=p.maxHp=target.hp;p.age=0;p.timer=.5;this.effect(p.x,p.y,'fume','#ddd')}
    if(d.role==='grave'&&p.age>=3){const g=this.graves.find(g=>g.row===p.row&&g.col===p.col);if(g)g.hp=0;p.hp=0;this.effect(p.x,p.y,'boom','#a8a59a')}
    if(d.role==='doom'&&p.age>.8){for(const z of this.zombies)if(Math.hypot(z.x-p.x,(z.row-p.row)*this.ch)<350)this.damage(z,1800);this.craters.push({row:p.row,col:p.col,life:30});p.hp=0;this.effect(p.x,p.y,'boom','#c6a1d0')}
    if(d.role==='laneBomb'&&p.age>.8){for(const z of this.zombies)if(z.row===p.row)this.damage(z,1800);this.craters=this.craters.filter(c=>c.row!==p.row);for(let col=0;col<9;col++)this.effect(this.point(p.row,col).x,p.y,'boom','#f79f45');p.hp=0}
    if(d.role==='squash'){const target=this.zombies.find(z=>z.hp>0&&!z.air&&z.row===p.row&&z.x>p.x-60&&z.x<p.x+135);if(target){p.extra+=dt;if(p.extra>.6){for(const z of this.zombies)if(z.hp>0&&z.row===p.row&&Math.abs(z.x-target.x)<80)this.damage(z,1800);p.hp=0;this.effect(target.x,target.y,'boom','#b7cd7b')}}}
    if(d.role==='split'&&p.timer<=0){let fired=this.shoot(p,d,p.row);if(this.zombies.some(z=>z.row===p.row&&z.x<p.x)){this.customBullet(p,-360,0);this.customBullet({...p,x:p.x+18},-360,0);fired=true}p.timer=fired?d.rate:.1}
    if(d.role==='star'&&p.timer<=0&&this.zombies.length){for(const [vx,vy]of [[-270,0],[0,-270],[0,270],[220,-170],[220,170]])this.customBullet(p,vx,vy);p.timer=d.rate}
    if(d.role==='gloom'&&p.timer<=0){const near=this.zombies.filter(z=>!z.air&&!z.submerged&&Math.hypot(z.x-p.x,(z.row-p.row)*this.ch)<160);if(near.length){for(const z of near)this.damage(z,d.damage);this.effect(p.x,p.y,'fume','#c589d3');p.timer=d.rate}}
    if(d.role==='magnet'&&p.timer<=0){const z=this.zombies.find(z=>z.hp>0&&!z.disarmed&&['cone','bucket','shield','football','ladder','pogo','digger'].includes(z.id)&&Math.hypot(z.x-p.x,(z.row-p.row)*this.ch)<280);if(z){z.disarmed=true;this.damage(z,Math.min(z.hp-1,Math.max(0,z.hp-180)));if(z.id==='digger')z.buried=false;p.timer=d.rate;this.effect(z.x,z.y-50,'text','#bdbed8','HÚT!')}}
    if(d.role==='coin'&&p.timer<=0){this.coins.push({x:p.x+15,y:p.y+15,value:50,age:0});p.timer=d.rate}
    if(d.role==='gold'&&p.timer<=0){for(const coin of [...this.coins])this.collectCoin(coin);p.timer=d.rate}
    if(d.role==='homing'&&p.timer<=0){const target=this.zombies.filter(z=>z.hp>0&&!z.submerged).sort((a,b)=>a.x-b.x)[0];if(target){this.customBullet(p,330,0,20,{target:target.uid,antiAir:true});p.timer=d.rate}}
   }
   this.graves=this.graves.filter(g=>g.hp>0);this.armors=this.armors.filter(a=>a.hp>0);
   for(const z of this.zombies){if(z.hp<=0)continue;
    if(z.id==='paper'&&z.hp<250)z.speed=39;
    if(z.id==='digger'&&z.buried&&z.x<this.left+40){z.buried=false;z.direction=1;z.speed=18;this.effect(z.x,z.y,'fume','#a48c66')}
    if(z.id==='yeti'&&z.age>20)z.direction=1;
    if(z.id==='jack'&&z.age>9){for(const p of this.plants)if(Math.hypot(p.x-z.x,(p.row-z.row)*this.ch)<145)p.hp=0;this.effect(z.x,z.y,'boom','#ece1a1');this.damage(z,99999)}
    if(z.id==='bungee'&&z.age>4){const p=this.plants.find(p=>p.uid===z.target&&p.hp>0);if(p&&!this.isProtected(p)){p.hp=0;this.effect(p.x,p.y,'text','#eee','BỊ LẤY!')}this.damage(z,99999)}
    if(z.id==='catapult'){z.summon-=dt;if(z.summon<=0){const p=this.plants.find(p=>p.row===z.row&&p.hp>0);if(p&&!this.isProtected(p)){p.hp-=180;this.effect(p.x,p.y,'boom','#b5aa77')}z.summon=8}}
    if(z.id==='boss'){z.summon-=dt;if(z.summon<=0){const row=Math.floor(Math.random()*this.rows);this.spawnZombie(this.time%2<1?'cone':'bucket',row,Math.min(1040,z.x-25));const p=this.plants.filter(p=>p.row===row&&p.hp>0).at(-1);if(p&&!this.isProtected(p)){p.hp-=800;this.effect(p.x,p.y,'boom','#df9855')}z.summon=8}}
   }
   const converted=this.zombies.filter(z=>z.friend&&z.hp>0);this.zombies=this.zombies.filter(z=>!z.friend);this.friends.push(...converted);
   for(const z of this.friends){if(z.hp<=0)continue;const target=this.zombies.find(e=>e.hp>0&&e.row===z.row&&Math.abs(e.x-z.x)<48);if(target){this.damage(target,70*dt);z.hp-=GD.zombie(target.id).bite*dt}else z.x+=25*dt;z.age+=dt}this.friends=this.friends.filter(z=>z.hp>0&&z.x<1120);
   const custom=this.bullets.filter(b=>b.custom);this.bullets=this.bullets.filter(b=>!b.custom);
   for(const b of custom){b.age+=dt;if(b.target){const target=this.zombies.find(z=>z.uid===b.target&&z.hp>0);if(target){const dx=target.x-b.x,dy=target.y-25-b.y,len=Math.hypot(dx,dy)||1;b.vx=dx/len*350;b.vy=dy/len*350}}b.x+=b.vx*dt;b.y+=b.vy*dt;const target=this.zombies.find(z=>z.hp>0&&!z.submerged&&(!z.air||b.antiAir)&&Math.hypot(z.x-b.x,z.y-18-b.y)<34);if(target){this.damage(target,b.damage);if(b.antiAir)target.air=false;b.dead=true}if(b.age>b.life||b.x<0||b.x>1110||b.y<0||b.y>650)b.dead=true}
   super.update(dt);this.bullets.push(...custom.filter(b=>!b.dead));
  }
  render(){super.render();const c=this.ctx,A=GD.Art;for(const g of this.graves){A.rect(c,g.x-22,g.y-29,44,58,'#77847b',12);c.fillStyle='#d8d8c6';c.font='14px system-ui';c.textAlign='center';c.fillText('RIP',g.x,g.y)}for(const a of this.armors)A.plant(c,'pumpkin',a.x,a.y,1,this.time);for(const q of this.craters)A.oval(c,this.point(q.row,q.col).x,this.point(q.row,q.col).y+15,34,16,'#403a32');for(const coin of this.coins){A.oval(c,coin.x,coin.y,12,15,'#e4bc4e');c.fillStyle='#6b571f';c.font='bold 17px system-ui';c.fillText('$',coin.x-5,coin.y+6)}for(const z of this.friends){c.save();c.translate(z.x*2,0);c.scale(-1,1);A.zombie(c,z.id,z.x,z.y,1,z.age);c.restore()}if(this.cannon){c.fillStyle='#fff1a9';c.font='bold 20px system-ui';c.textAlign='center';c.fillText('CHẠM VỊ TRÍ BẮN PHÁO',540,65)}}
  finish(win){if(this.ended)return;this.events.reward?.(this.earned);super.finish(win)}
 };
})();

