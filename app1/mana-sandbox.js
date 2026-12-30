/* Tool mana: thử chiêu liên tục trong chính trận đang mở, dữ liệu thử là bản sao. */
(function(){
'use strict';
function skillCost(s){return B&&B.sandboxMana?0:s?s.cost:0}
function resetManaTraining(){if(!B||!B.sandboxMana)return false;
 if(B.foe.hp<=0)B.foe.hp=B.foe.max;if(B.me.hp<=0)B.me.hp=B.me.max;
 B.me.mp=100;B.turn='me';B.left=1;B.tl=9999;B.busy=false;B.over=false;B.dead=null;B.result=null;B.sel=-1;B.hint=null;B.usedPotion=false;
 if(!moves(B.g).length)B.g=newGrid();say('Tool mana · 0 mana · Quái không đánh · Thoát trận để kết thúc');refresh();return true;
}
function installManaTraining(){let trainingData=null,previousTmp;
 window.__manaSandboxData=()=>trainingData;
 window.__manaSandboxExit=()=>{trainingData=null;if(B&&B.sandboxMana){B.sandboxMana=false;B.tmpSk=previousTmp}previousTmp=undefined};
 window.__setManaTraining=function(on){if(window.__isAdmin!==true||!B||B.over)return false;
 if(!on){window.__manaSandboxExit();say('Đã tắt Tool mana');refresh();return true}
 if(!B.sandboxMana){trainingData=JSON.parse(JSON.stringify(sd()));previousTmp=B.tmpSk;B.sandboxMana=true;B.tmpSk=true}
 B.me.rage=100;resetManaTraining();return true;
 };
}
const previous=window.__shopFix;window.__shopFix=function(source){let code=previous?previous(source):source;
 const replace=(a,b)=>{if(!code.includes(a))throw Error('Thiếu điểm nối Tool mana: '+a);code=code.replace(a,b)};
 replace('function sd(){',"function sd(){const practice=window.__manaSandboxData&&window.__manaSandboxData();if(practice)return practice;");
 replace('function skill(kind){',skillCost.toString()+'\n'+resetManaTraining.toString()+'\n'+installManaTraining.toString()+'\ninstallManaTraining();\nfunction skill(kind){');
 replace("if(!s||(!B.test&&m.mp<s.cost))return;if(B.test)m.mp=100;else m.mp-=s.cost;", "const mana=skillCost(s);if(!s||(!B.test&&m.mp<mana))return;if(B.test||B.sandboxMana)m.mp=100;else m.mp-=mana;");
 replace('function endTurn(extra){','function endTurn(extra){if(B&&B.sandboxMana){resetManaTraining();return}');
 replace('function finish(win){','function finish(win){if(B&&B.sandboxMana){resetManaTraining();return}');
 replace('function foeStart(t){','function foeStart(t){if(B&&B.sandboxMana){resetManaTraining();return}');
 replace('function ai(){','function ai(){if(B&&B.sandboxMana){resetManaTraining();return}');
 replace('function hurt(u,n,col){','function hurt(u,n,col){if(B&&B.sandboxMana&&u===B.me)return;');
 replace('function draw(){','function draw(){if(B&&B.sandboxMana){B.me.mp=100;B.tl=9999;}');
 replace('function reset(){','function reset(){if(window.__manaSandboxExit)window.__manaSandboxExit();');
 replace("{t:'Hồi đầy mana',fn:()=>{B.me.mp=100;B.me.rage=100;B.tmpSk=true;say('Đã mở tạm mọi chiêu (lv1) trong trận này');refresh();bMenu()}}", "{t:B.sandboxMana?'Tool mana: BẬT (0 mana)':'Tool mana: TẮT',fn:()=>{window.__setManaTraining(!B.sandboxMana);softMenu(ui,null)}}");
 replace('timer=setInterval(()=>{if(!B)return;',"if(window.__isAdmin===true&&d.fullMp)window.__setManaTraining(true);timer=setInterval(()=>{if(!B)return;");
 if(!code.includes('function gainGold(d,n)'))throw Error('Thiếu hàm tính vàng sau khi ghép giao diện');
 return code;
};
})();
