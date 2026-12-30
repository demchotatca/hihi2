/* A_001 — Dữ liệu chỉnh cây, quái và màn chơi. Đơn vị thời gian: giây. */
'use strict';
window.GD = {};
GD.PLANTS = [
 {id:'sun',name:'Hoa Nắng',cost:50,hp:300,cool:7,unlock:1,role:'sun',rate:18,color:'#efc854',desc:'Tạo 25 nắng theo chu kỳ. Nguồn tài nguyên của khu vườn.'},
 {id:'pea',name:'Đậu Xanh',cost:100,hp:300,cool:7,unlock:1,role:'shooter',rate:1.5,damage:20,color:'#93c55f',desc:'Bắn hạt về phía kẻ địch cùng hàng.'},
 {id:'wall',name:'Hạt Khiên',cost:50,hp:2500,cool:20,unlock:2,role:'wall',color:'#b68a57',desc:'Chắn đường và chịu đòn để bảo vệ cây phía sau.'},
 {id:'bomb',name:'Dâu Nổ',cost:150,hp:300,cool:30,unlock:3,role:'bomb',damage:1500,color:'#ed7861',desc:'Phát nổ sau 0,8 giây, đánh vùng 3 × 3 ô.'},
 {id:'ice',name:'Đậu Băng',cost:175,hp:300,cool:7,unlock:4,role:'shooter',rate:1.8,damage:20,slow:5,color:'#94d8df',desc:'Hạt băng làm chậm bước đi và đòn cắn trong 5 giây.'},
 {id:'mine',name:'Củ Mìn',cost:25,hp:300,cool:18,unlock:5,role:'mine',damage:1600,color:'#b89065',desc:'Cần 8 giây để sẵn sàng; nổ khi quái đến gần.'},
 {id:'double',name:'Đậu Kép',cost:200,hp:300,cool:7,unlock:6,role:'shooter',rate:1.5,damage:20,shots:2,color:'#73ad4c',desc:'Bắn hai hạt mỗi lượt, gây gấp đôi sát thương.'},
 {id:'eater',name:'Mầm Ngoạm',cost:150,hp:400,cool:12,unlock:8,role:'eater',rate:12,color:'#b390cf',desc:'Nuốt một quái ở gần rồi mất 12 giây tiêu hóa. Quái khổng lồ chỉ nhận 400 sát thương.'},
 {id:'puff',name:'Nấm Bé',cost:0,hp:200,cool:7,unlock:11,role:'shooter',rate:1.7,damage:20,range:300,nocturnal:true,color:'#c0a0df',desc:'Miễn phí, tầm ngắn. Ngủ vào ban ngày; Cà Phê đánh thức được.'},
 {id:'moon',name:'Nấm Trăng',cost:25,hp:250,cool:7,unlock:11,role:'sun',rate:21,nocturnal:true,color:'#dbc982',desc:'Tạo 15 nắng khi nhỏ, 25 nắng sau khi lớn. Ngủ ban ngày.'},
 {id:'fume',name:'Nấm Khói',cost:75,hp:300,cool:7,unlock:13,role:'fume',rate:1.6,damage:28,range:370,nocturnal:true,color:'#bb86c7',desc:'Khói xuyên mọi quái trong tầm 4 ô phía trước.'},
 {id:'freeze',name:'Nấm Tuyết',cost:75,hp:300,cool:35,unlock:15,role:'freeze',nocturnal:true,color:'#8dccda',desc:'Đóng băng toàn bộ quái trong 4 giây rồi biến mất.'},
 {id:'lily',name:'Bèo Lá',cost:25,hp:250,cool:5,unlock:21,role:'base',color:'#70aa62',desc:'Trồng trên nước để đặt cây khác lên trên.'},
 {id:'water',name:'Rong Kéo',cost:25,hp:200,cool:18,unlock:21,role:'water',damage:2500,color:'#66bda7',desc:'Chỉ trồng trên nước; kéo chìm một quái đi qua.'},
 {id:'triple',name:'Đậu Ba Hàng',cost:325,hp:300,cool:9,unlock:23,role:'shooter',rate:1.6,damage:20,lanes:3,color:'#92bc6c',desc:'Bắn vào hàng hiện tại và hai hàng bên cạnh.'},
 {id:'spike',name:'Cỏ Gai',cost:100,hp:450,cool:7,unlock:25,role:'spike',rate:.8,damage:20,color:'#b9b56f',desc:'Đâm quái đi ngang; không bị quái thường cắn. Xe cán sẽ bị phá hủy cùng cây.'},
 {id:'torch',name:'Gỗ Lửa',cost:175,hp:400,cool:9,unlock:27,role:'torch',color:'#c98348',desc:'Biến hạt đậu thường đi qua thành hạt lửa gây gấp đôi sát thương.'},
 {id:'cactus',name:'Xương Rồng',cost:125,hp:300,cool:7,unlock:31,role:'shooter',rate:1.6,damage:20,antiAir:true,color:'#70b18b',desc:'Gai nhọn bắn được cả quái bay; làm vỡ bóng.'},
 {id:'fan',name:'Lá Quạt',cost:100,hp:300,cool:18,unlock:33,role:'fan',color:'#b8d779',desc:'Xua sương trong 22 giây và thổi bay mọi quái mang bóng.'},
 {id:'lantern',name:'Đèn Hoa',cost:25,hp:300,cool:10,unlock:35,role:'lantern',color:'#ffdd83',desc:'Soi rõ vùng xung quanh trong màn sương.'},
 {id:'pot',name:'Chậu Đất',cost:25,hp:250,cool:5,unlock:41,role:'base',color:'#be8463',desc:'Đặt trên mái nhà trước khi trồng cây.'},
 {id:'cabbage',name:'Bắp Ném',cost:100,hp:300,cool:7,unlock:41,role:'lobber',rate:2,damage:40,color:'#9ac970',desc:'Ném bắp theo đường vòng, phù hợp địa hình mái nhà.'},
 {id:'melon',name:'Dưa Pháo',cost:300,hp:400,cool:10,unlock:44,role:'lobber',rate:2.6,damage:90,splash:true,color:'#80b56b',desc:'Dưa nổ gây sát thương lên mục tiêu và các quái lân cận.'},
 {id:'coffee',name:'Cà Phê',cost:75,hp:1,cool:7,unlock:16,role:'coffee',color:'#bb8664',desc:'Dùng lên nấm đang ngủ để đánh thức ngay.'}
];
GD.ZOMBIES = [
 {id:'walker',name:'Lạc Lối',hp:180,speed:8,bite:65,color:'#a6b6a0',unlock:1,desc:'Đi chậm và cắn cây chắn đường.'},
 {id:'cone',name:'Mũ Cọc',hp:500,speed:8,bite:65,color:'#a6b6a0',unlock:3,desc:'Mũ bảo hộ tăng sức chịu đòn.'},
 {id:'runner',name:'Chạy Bộ',hp:230,speed:32,bite:75,color:'#a5b59f',unlock:6,desc:'Di chuyển nhanh hơn quái thường.'},
 {id:'bucket',name:'Đầu Xô',hp:1000,speed:7.5,bite:65,color:'#a0afa1',unlock:8,desc:'Xô kim loại chống chịu rất tốt.'},
 {id:'jumper',name:'Nhảy Sào',hp:330,speed:29,bite:65,color:'#b2b995',unlock:12,desc:'Vượt qua cây đầu tiên, sau đó đi chậm.'},
 {id:'shield',name:'Khiên Cửa',hp:1250,speed:8,bite:65,color:'#abb59f',unlock:16,desc:'Khiên dày nhưng khói xuyên khiên gây thêm sát thương.'},
 {id:'swimmer',name:'Phao Vịt',hp:260,speed:8,bite:65,color:'#9eafa0',unlock:21,water:true,desc:'Xuất hiện ở hai hàng nước trong hồ.'},
 {id:'diver',name:'Thợ Lặn',hp:400,speed:25,bite:70,color:'#94afa6',unlock:25,water:true,desc:'Lặn để tránh đạn, trồi lên khi gặp cây. Rong Kéo vẫn bắt được.'},
 {id:'balloon',name:'Bóng Bay',hp:240,speed:20,bite:65,color:'#adb4a1',unlock:31,flying:true,desc:'Bay qua cây và đạn thường. Cần Xương Rồng hoặc Lá Quạt.'},
 {id:'dancer',name:'Vũ Công',hp:500,speed:17,bite:65,color:'#adb4a1',unlock:34,desc:'Triệu hồi hai quái phụ sau mỗi 18 giây.'},
 {id:'cart',name:'Xe Gỗ',hp:1500,speed:21,bite:999,color:'#a9b69c',unlock:42,desc:'Nghiền cây phía trước; Cỏ Gai có thể phá bánh xe.'},
 {id:'giant',name:'Khổng Lồ',hp:3200,speed:12,bite:160,color:'#a2b198',unlock:45,desc:'Máu rất cao, đập mạnh và ném một quái con vào phía sau.'}
];
GD.WORLDS=[
 {id:'day',name:'Vườn ban ngày',label:'01 / NẮNG SỚM',subtitle:'Bắt đầu từ một hạt mầm',color:'#a9c174',night:false},
 {id:'night',name:'Vườn ban đêm',label:'02 / TRĂNG LÊN',subtitle:'Khu vườn thức cùng những cây nấm',color:'#999dd4',night:true},
 {id:'pool',name:'Hồ nước',label:'03 / MẶT NƯỚC',subtitle:'Giữ vững cả sáu đường tiến công',color:'#7fc8c2',night:false,pool:true},
 {id:'fog',name:'Hồ sương mù',label:'04 / MÀN SƯƠNG',subtitle:'Ánh đèn dẫn lối trong sương',color:'#a8bbc3',night:true,pool:true,fog:true},
 {id:'roof',name:'Mái nhà',label:'05 / TRÊN CAO',subtitle:'Dựng trận địa từ những chậu đất',color:'#d5a084',night:false,roof:true}
];
GD.plant=id=>GD.PLANTS.find(p=>p.id===id);
GD.zombie=id=>GD.ZOMBIES.find(p=>p.id===id);
GD.level=n=>{let world=GD.WORLDS[Math.floor((n-1)/10)],stage=(n-1)%10+1;return {n,stage,world,rows:world.pool?6:5,waves:n===1?6:n===2?8:stage===10?20:10,startSun:world.night?100:150,spawnGap:Math.max(2.6,7-stage*.32-Math.floor((n-1)/10)*.25),waveSize:2+Math.floor(stage*.6)+Math.floor((n-1)/10),title:`${Math.floor((n-1)/10)+1}–${stage} · ${world.name}`}};

// Explicit wave budgets: only successful scheduled spawns consume this budget.
GD.wavePlan=c=>Array.from({length:c.waves},(_,i)=>{const wave=i+1,flag=wave===c.waves||wave%10===0;let count=c.mini?c.waveSize+Math.floor(wave*.65)+(wave%4===0?3:0):c.n===1?[1,1,2,2,2,4][i]:Math.max(1,c.waveSize-1)+Math.floor(wave/3)+(flag?Math.max(3,c.waveSize):0);return {wave,count,flag,gap:c.spawnGap,rest:c.n<=2?20:18,minRest:8}});

