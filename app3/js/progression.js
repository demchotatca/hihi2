/* A_011 — Normal progress is preserved while unlock preview is on. */
'use strict';
(()=>{
 const unlocks={"sun":{"at":2,"shop":false,"price":0},"pea":{"at":1,"shop":false,"price":0},"wall":{"at":4,"shop":false,"price":0},"bomb":{"at":3,"shop":false,"price":0},"ice":{"at":7,"shop":false,"price":0},"mine":{"at":6,"shop":false,"price":0},"double":{"at":9,"shop":false,"price":0},"eater":{"at":8,"shop":false,"price":0},"puff":{"at":11,"shop":false,"price":0},"moon":{"at":12,"shop":false,"price":0},"fume":{"at":13,"shop":false,"price":0},"freeze":{"at":17,"shop":false,"price":0},"lily":{"at":21,"shop":false,"price":0},"water":{"at":24,"shop":false,"price":0},"triple":{"at":23,"shop":false,"price":0},"spike":{"at":26,"shop":false,"price":0},"torch":{"at":27,"shop":false,"price":0},"cactus":{"at":33,"shop":false,"price":0},"fan":{"at":34,"shop":false,"price":0},"lantern":{"at":32,"shop":false,"price":0},"pot":{"at":42,"shop":false,"price":0},"cabbage":{"at":41,"shop":false,"price":0},"melon":{"at":48,"shop":false,"price":0},"coffee":{"at":44,"shop":false,"price":0},"grave":{"at":15,"shop":false,"price":0},"hypno":{"at":14,"shop":false,"price":0},"scared":{"at":16,"shop":false,"price":0},"doom":{"at":18,"shop":false,"price":0},"squash":{"at":22,"shop":false,"price":0},"jalapeno":{"at":25,"shop":false,"price":0},"tall":{"at":28,"shop":false,"price":0},"sea":{"at":31,"shop":false,"price":0},"split":{"at":35,"shop":false,"price":0},"star":{"at":29,"shop":false,"price":0},"pumpkin":{"at":37,"shop":false,"price":0},"magnet":{"at":38,"shop":false,"price":0},"corn":{"at":43,"shop":false,"price":0},"garlic":{"at":45,"shop":false,"price":0},"umbrella":{"at":46,"shop":false,"price":0},"marigold":{"at":47,"shop":false,"price":0},"gatling":{"at":24,"shop":true,"price":5000},"twinsun":{"at":24,"shop":true,"price":2500},"gloom":{"at":24,"shop":true,"price":5000},"cattail":{"at":24,"shop":true,"price":5000},"winter":{"at":24,"shop":true,"price":7500},"goldmagnet":{"at":24,"shop":true,"price":3000},"rock":{"at":24,"shop":true,"price":5000},"cob":{"at":24,"shop":true,"price":10000},"imitator":{"at":24,"shop":true,"price":10000}};
 for(const p of GD.PLANTS){const u=unlocks[p.id];p.unlock=u.at;p.shop=!!u.shop;p.shopPrice=u.price}
 GD.Progress={SHOVEL_AFTER:4,SHOP_AFTER:24,MINI_AFTER:10,unlocks,
  all:s=>s.settings.unlockAll===true,
  completed:s=>Math.max(0,s.unlocked-1),
  slots:s=>s.settings.unlockAll?10:Math.min(10,Math.max(6,s.seedSlots||6)),
  shop:s=>s.settings.unlockAll||s.unlocked>24,
  minis:s=>s.settings.unlockAll||s.unlocked>10,
  shovel:s=>s.settings.unlockAll||s.unlocked>4,
  plant(s,p){if(s.settings.unlockAll)return true;if(p.shop)return !!s.purchases[p.id];return p.unlock<=s.unlocked},
  level(s,n){return s.settings.unlockAll||n<=s.unlocked}
 };
 const original=GD.level;
 GD.level=n=>{const c=original(n);c.activeRows=n===1?[2]:n<=3?[1,2,3]:Array.from({length:c.rows},(_,i)=>i);c.startSun=50;return c};
})();
