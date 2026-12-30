/* Bảng dữ liệu Anh Hùng Và Quái Vật. Số liệu quái và cây lấy theo bản PvZ gốc (chuỗi mô tả + bảng chỉ số của game).
   Sửa số ở đây, không cần đụng hv.js. Đơn vị: máu = điểm máu, tốc độ = ô/giây, cost = ngọc (mặt trời), cd = giây hồi thẻ. */
window.HVDATA=(()=>{
/* ===== QUÁI: u = màn xuất hiện lần đầu (1-1 → 1, 5-10 → 50), th = điểm đe doạ, hp = máu thân, arm = máu giáp, spd = ô/giây,
   dmg = sát thương/giây, eat = nhịp cắn (giây), after = tốc độ sau khi nhảy/mất giáp */
const ZD={
 normal:{n:'Quái thường',u:1,th:1,hp:270,arm:0,spd:.213,dmg:100,eat:1,d:'Thường'},
 flag:{n:'Quái cờ',u:2,th:1,hp:270,arm:0,spd:.27,dmg:100,eat:1,d:'Báo đợt lớn'},
 cone:{n:'Quái nón',u:3,th:2,hp:270,arm:370,spd:.213,dmg:100,eat:1,d:'Nón giáp 370'},
 pole:{n:'Quái nhảy sào',u:6,th:2,hp:500,arm:0,spd:.4,after:.213,dmg:100,eat:1,d:'Nhảy qua cây đầu tiên'},
 bucket:{n:'Quái xô',u:8,th:4,hp:270,arm:1100,spd:.213,dmg:100,eat:1,d:'Xô sắt 1100, sợ nam châm'},
 paper:{n:'Quái đọc báo',u:11,th:2,hp:270,arm:150,spd:.213,dmg:100,eat:1,d:'Mất báo thì nổi giận'},
 door:{n:'Quái cửa lưới',u:13,th:4,hp:270,arm:1100,spd:.213,dmg:100,eat:1,d:'Cửa chặn đạn, nấm khói xuyên'},
 football:{n:'Quái bóng bầu dục',u:16,th:7,hp:270,arm:1400,spd:.4,dmg:100,eat:1,d:'Nhanh, mũ giáp 1400'},
 dancer:{n:'Quái nhảy múa',u:18,th:5,hp:500,arm:0,spd:.25,dmg:100,eat:1,d:'Gọi 4 vũ công phụ'},
 backup:{n:'Vũ công phụ',u:99,th:1,hp:270,arm:0,spd:.18,dmg:100,eat:1,d:'Do quái nhảy múa gọi'},
 swim:{n:'Quái phao vịt',u:21,th:2,hp:270,arm:0,spd:.213,dmg:100,eat:1,d:'Bơi ở làn nước'},
 snorkel:{n:'Quái lặn',u:23,th:3,hp:270,arm:0,spd:.25,dmg:100,eat:1,d:'Lặn tránh đạn'},
 vehicle:{n:'Xe băng Zomboni',u:26,th:7,hp:1350,arm:0,spd:.28,dmg:100,eat:1,d:'Cán chết cây, sợ cỏ gai'},
 dolphin:{n:'Quái cưỡi cá heo',u:28,th:3,hp:500,arm:0,spd:1.25,after:.213,dmg:100,eat:1,d:'Nhảy qua cây đầu tiên'},
 sled:{n:'Đội xe trượt băng',u:31,th:8,hp:1080,arm:300,spd:.83,dmg:100,eat:1,d:'Cán cây, chết thì 3 quái nhảy ra'},
 jackbox:{n:'Quái hộp quà',u:31,th:3,hp:500,arm:0,spd:.45,dmg:100,eat:1,d:'Nổ 3x3, sợ nam châm'},
 balloon:{n:'Quái bóng bay',u:33,th:2,hp:270,arm:20,spd:.4,after:.213,dmg:100,eat:1,d:'Bay, sợ xương rồng và cỏ thổi'},
 digger:{n:'Quái đào hầm',u:36,th:4,hp:270,arm:100,spd:.83,dmg:100,eat:1,d:'Chui sau lưng, sợ đậu 2 chiều'},
 pogo:{n:'Quái nhảy lò xo',u:38,th:4,hp:500,arm:0,spd:.53,dmg:100,eat:1,d:'Nhảy qua cây, bị hạt dẻ cao chặn'},
 yeti:{n:'Quái người tuyết',u:40,th:10,hp:1350,arm:0,spd:.2,dmg:100,eat:1,d:'Hiếm, chạy trốn sau vài giây'},
 bungee:{n:'Quái nhảy dù',u:41,th:3,hp:450,arm:0,spd:0,dmg:100,eat:1,d:'Bắt đi một cây, lá dù chặn'},
 ladder:{n:'Quái thang',u:43,th:4,hp:500,arm:500,spd:.5,after:.213,dmg:100,eat:1,d:'Bắc thang cho quái khác'},
 catapult:{n:'Quái máy bắn đá',u:46,th:7,hp:850,arm:0,spd:.4,dmg:100,eat:1.4,d:'Ném bóng rổ 75'},
 giant:{n:'Quái khổng lồ',u:48,th:10,hp:3000,arm:0,spd:.213,dmg:1000,eat:1.6,d:'Đập chết cây, ném quái tí hon'},
 imp:{n:'Quái tí hon',u:99,th:1,hp:270,arm:0,spd:.4,dmg:100,eat:1,d:'Do quái khổng lồ ném'}};
const RB={},HPM={},SPM={},DMM={},MR={},EAT={},ROLEN={},ROLES={};
const HPX=.55;for(const k in ZD){const z=ZD[k],oa=z.arm;z.hp=Math.round(z.hp*HPX/5)*5;if(oa){z.arm=Math.round(oa*HPX/5)*5;z.d=z.d.replace(String(oa),String(z.arm))}}
for(const k in ZD){const z=ZD[k];RB[k]=z.n;MR[k]={u:z.u,th:z.th,hp:z.hp,arm:z.arm};EAT[k]=z.eat;ROLEN[k]=z.d;ROLES[k]=z.d.length>14?z.d.slice(0,13)+'…':z.d}
const WATERR=['swim','snorkel','dolphin'];
const RCNT=[['normal',5],['flag',1],['cone',4],['pole',2],['bucket',3],['paper',2],['door',2],['football',2],['dancer',2],['swim',2],['snorkel',1],['vehicle',2],['dolphin',1],['sled',1],['jackbox',1],['balloon',2],['digger',1],['pogo',1],['yeti',1],['bungee',1],['ladder',1],['catapult',1],['giant',2],['backup',1],['imp',1]];
const RLIST=[];for(const [k,c] of RCNT)for(let i=0;i<c;i++)RLIST.push(k);
const MODS=[{id:'swarm',n:'Bầy đàn',d:'Quái đông gấp rưỡi nhưng yếu hơn'},{id:'rush',n:'Chạy nước rút',d:'Quái chạy nhanh hơn 30%'},{id:'armor',n:'Giáp dày',d:'Giáp quái dày gấp rưỡi'},{id:'rich',n:'Mưa ngọc',d:'Ngọc rơi nhiều gấp đôi'}];
/* ===== CÂY (anh hùng): av = màn mở khoá (theo thứ tự PvZ), ex = chỉ mua bằng xu (như tiệm Crazy Dave) ===== */
const PL=[
 {id:'peashooter',n:'Đậu bắn',k:'archer',ic:'🏹',av:1,cost:100,cd:7.5,hp:300,dmg:20,rate:1.5,d:'Bắn đậu 20 sát thương/1,5s'},
 {id:'sunflower',n:'Hoa hướng dương',k:'gold',ic:'🌻',av:2,cost:50,cd:7.5,hp:300,amt:25,every:24,d:'Cho 25 ngọc mỗi 24s'},
 {id:'cherrybomb',n:'Anh đào nổ',k:'bomb',ic:'🍒',av:3,cost:150,cd:50,hp:300,dmg:1800,rad:1,d:'Nổ vùng 3x3, 1800 sát thương'},
 {id:'wallnut',n:'Hạt dẻ',k:'wall',ic:'🛡️',av:4,cost:50,cd:30,hp:4000,d:'Chặn đường, máu 4000'},
 {id:'potatomine',n:'Khoai tây mìn',k:'mine',ic:'🥔',av:6,cost:25,cd:30,hp:300,dmg:1800,arm:15,rad:.6,d:'Cài 15s rồi nổ khi quái giẫm'},
 {id:'snowpea',n:'Đậu tuyết',k:'ice',ic:'❄️',av:7,cost:175,cd:7.5,hp:300,dmg:20,rate:1.5,slow:.5,slowT:10,d:'Bắn đậu băng làm chậm'},
 {id:'chomper',n:'Hoa ăn thịt',k:'chomp',ic:'🌿',av:8,cost:150,cd:7.5,hp:300,chew:42,d:'Nuốt 1 quái, nhai 42s'},
 {id:'repeater',n:'Đậu đôi',k:'multi',ic:'🎯',av:9,cost:200,cd:7.5,hp:300,dmg:20,rate:1.5,shots:2,lanes:1,d:'Bắn 2 viên mỗi lượt'},
 {id:'puffshroom',n:'Nấm bụi',k:'archer',ic:'🍄',av:11,cost:0,cd:7.5,hp:300,dmg:20,rate:1.5,range:3,sl:1,d:'Miễn phí, bắn gần, ngủ ban ngày'},
 {id:'sunshroom',n:'Nấm mặt trời',k:'gold',ic:'🍄',av:12,cost:25,cd:7.5,hp:300,amt:15,every:24,grow:120,d:'Cho 15 ngọc, lớn lên cho 25'},
 {id:'fumeshroom',n:'Nấm khói',k:'fume',ic:'💨',av:13,cost:75,cd:7.5,hp:300,dmg:20,rate:1.5,range:4,sl:1,d:'Khói xuyên cửa lưới, ngủ ban ngày'},
 {id:'scaredyshroom',n:'Nấm nhát',k:'archer',ic:'🍄',av:16,cost:25,cd:7.5,hp:300,dmg:20,rate:1.5,hide:2.2,sl:1,d:'Bắn xa, trốn khi quái lại gần'},
 {id:'iceshroom',n:'Nấm băng',k:'freeze',ic:'🧊',av:17,cost:75,cd:50,hp:300,dmg:20,freeze:4,sl:1,d:'Đóng băng mọi quái 4s'},
 {id:'doomshroom',n:'Nấm diệt thế',k:'bomb',ic:'☠️',av:18,cost:125,cd:50,hp:300,dmg:1800,rad:2.5,sl:1,d:'Nổ vùng rất lớn'},
 {id:'lilypad',n:'Lá sen',k:'pad',ic:'🪷',av:21,cost:25,cd:7.5,hp:300,aq:1,d:'Đặt ở nước để trồng cây lên trên'},
 {id:'squash',n:'Bí đè',k:'squash',ic:'🎃',av:22,cost:50,cd:30,hp:300,dmg:1800,d:'Nhảy đè quái gần nhất'},
 {id:'threepeater',n:'Đậu ba hàng',k:'multi',ic:'🎯',av:23,cost:325,cd:7.5,hp:300,dmg:20,rate:1.5,shots:1,lanes:3,d:'Bắn 3 hàng cùng lúc'},
 {id:'tanglekelp',n:'Rong quấn',k:'kelp',ic:'🌊',av:24,cost:25,cd:30,hp:300,aq:1,d:'Kéo 1 quái xuống nước (làn nước)'},
 {id:'jalapeno',n:'Ớt lửa',k:'jala',ic:'🌶️',av:25,cost:125,cd:50,hp:300,dmg:1800,d:'Thiêu cả hàng'},
 {id:'spikeweed',n:'Cỏ gai',k:'spike',ic:'🌵',av:26,cost:100,cd:7.5,hp:300,dmg:20,rate:1,d:'Gai dưới đất, đâm thủng xe'},
 {id:'torchwood',n:'Gỗ đuốc',k:'torch',ic:'🔥',av:27,cost:175,cd:7.5,hp:300,d:'Đậu bay qua thành đậu lửa x2'},
 {id:'tallnut',n:'Hạt dẻ cao',k:'wall',ic:'🛡️',av:28,cost:125,cd:30,hp:8000,tall:1,d:'Máu 8000, không nhảy qua được'},
 {id:'seashroom',n:'Nấm biển',k:'archer',ic:'🍄',av:31,cost:0,cd:30,hp:300,dmg:20,rate:1.5,range:3,aq:1,sl:1,d:'Nấm nước, bắn gần'},
 {id:'cactus',n:'Xương rồng',k:'archer',ic:'🌵',av:33,cost:125,cd:7.5,hp:300,dmg:20,rate:1.5,air:1,d:'Bắn trúng cả quái bay'},
 {id:'blover',n:'Cỏ ba lá',k:'blover',ic:'🍀',av:34,cost:100,cd:7.5,hp:300,d:'Thổi bay mọi quái bóng bay'},
 {id:'splitpea',n:'Đậu hai chiều',k:'archer',ic:'🎯',av:35,cost:125,cd:7.5,hp:300,dmg:20,rate:1.5,back:1,d:'Bắn trước 1 viên, sau 2 viên'},
 {id:'pumpkin',n:'Vỏ bí ngô',k:'pumpkin',ic:'🎃',av:37,cost:125,cd:30,hp:4000,d:'Bọc thêm 4000 máu cho cây'},
 {id:'magnetshroom',n:'Nấm nam châm',k:'magnet',ic:'🧲',av:38,cost:100,cd:7.5,hp:300,every:15,sl:1,d:'Hút giáp sắt của quái gần nhất'},
 {id:'cabbagepult',n:'Bắp cải ném',k:'lob',ic:'🥬',av:41,cost:100,cd:7.5,hp:300,dmg:40,rate:3,d:'Ném bắp cải 40, vượt khiên'},
 {id:'kernelpult',n:'Ngô ném',k:'lob',ic:'🌽',av:43,cost:100,cd:7.5,hp:300,dmg:20,rate:3,butter:1,d:'Ném ngô, thỉnh thoảng bơ làm đứng yên'},
 {id:'coffeebean',n:'Hạt cà phê',k:'coffee',ic:'☕',av:44,cost:75,cd:7.5,hp:300,d:'Đánh thức mọi nấm ngủ'},
 {id:'garlic',n:'Tỏi',k:'garlic',ic:'🧄',av:45,cost:50,cd:7.5,hp:400,d:'Quái cắn phải thì đổi sang hàng khác'},
 {id:'umbrella',n:'Lá dù',k:'umbrella',ic:'☂️',av:46,cost:100,cd:7.5,hp:300,rad:1,d:'Chặn quái nhảy dù và bóng rổ trong 3x3'},
 {id:'marigold',n:'Cúc vạn thọ',k:'gold',ic:'🌼',av:47,cost:50,cd:30,hp:300,amt:5,every:25,coin:1,d:'Cho xu thưởng cuối trận'},
 {id:'hypnoshroom',n:'Nấm thôi miên',k:'hypno',ic:'🌀',av:14,cost:75,cd:30,hp:300,sl:1,d:'Quái cắn vào thì quay sang đánh phe mình'},
 {id:'starfruit',n:'Khế sao',k:'star',ic:'⭐',av:29,cost:125,cd:7.5,hp:300,dmg:20,rate:1.5,d:'Bắn sao ra 4 hướng: trước, sau, 2 hàng bên'},
 {id:'cattail',n:'Đuôi mèo',k:'cat',ic:'🐱',av:36,cost:225,cd:7.5,hp:300,dmg:20,rate:1.5,aq:1,air:1,d:'Đặt trên lá sen, bắn tự dẫn mọi hàng, trúng cả quái bay'},
 {id:'goldmagnet',n:'Nam châm vàng',k:'gmag',ic:'🧲',av:40,cost:50,cd:7.5,hp:300,every:4,sl:1,d:'Tự nhặt xu và ngọc rơi'},
 {id:'cobcannon',n:'Pháo ngô',k:'cob',ic:'💣',av:50,cost:500,cd:50,hp:300,dmg:1800,every:30,rad:1.2,d:'Mỗi 30s bắn 1 quả nổ vùng vào quái máu cao nhất'},
 {id:'melonpult',n:'Dưa hấu ném',k:'lob',ic:'🍉',av:48,cost:300,cd:7.5,hp:300,dmg:80,rate:3,splash:40,d:'Ném dưa 80, nổ lan 40'},
 {id:'gatlingpea',n:'Đậu súng máy',k:'multi',ic:'🎯',ex:1,av:99,price:1500,cost:250,cd:50,hp:300,dmg:20,rate:1.5,shots:4,lanes:1,d:'Bắn 4 viên mỗi lượt'},
 {id:'twinsunflower',n:'Hướng dương đôi',k:'gold',ic:'🌻',ex:1,av:99,price:1200,cost:150,cd:50,hp:300,amt:50,every:24,d:'Cho 50 ngọc mỗi 24s'},
 {id:'wintermelon',n:'Dưa băng',k:'lob',ic:'🍈',ex:1,av:99,price:2000,cost:200,cd:50,hp:300,dmg:80,rate:3,splash:40,slow:.5,slowT:10,d:'Ném dưa, làm chậm vùng nổ'},
 {id:'gloomshroom',n:'Nấm u ám',k:'fume',ic:'💨',ex:1,av:99,price:1600,cost:150,cd:50,hp:300,dmg:20,rate:1.5,range:3,wide:1,sl:1,d:'Khói quanh mình 3x3'},
 {id:'spikerock',n:'Đá gai',k:'spike',ic:'🪨',ex:1,av:99,price:1300,cost:125,cd:50,hp:450,dmg:40,rate:1,d:'Gai cứng, chịu được nhiều xe'}];
return {RB,HPM,SPM,DMM,WATERR,MR,EAT,RCNT,RLIST,ROLEN,ROLES,MODS,ZD,PL,HX:{}}})();
