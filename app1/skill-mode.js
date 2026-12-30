/* Công tắc tuyệt chiêu cho cả server: 12jar (mặc định) hoặc 12sq. Chỉ chủ game đổi được (trong 🛠 Tool).
   Người chơi dùng đúng 1 bản theo công tắc; chủ game trong trận thử / Tool mana có 3 nút: Tuyệt Chiêu (12sq), Chiêu 12jar, Tuyệt chiêu 2. */
(function(){
'use strict';
window.__skillMode=window.__skillMode||'jar';
window.__skillModeToggle=async function(){
 if(window.__isAdmin!==true)throw Error('Chỉ chủ game đổi được');
 const next=window.__skillMode==='sq'?'jar':'sq',c=window.__authCfg(),k=await window.__authFresh();
 const r=await fetch(c.url+'/rest/v1/game_config?on_conflict=k',{method:'POST',headers:{apikey:c.key,Authorization:'Bearer '+k,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({k:'skill_mode',v:next,updated_at:new Date().toISOString()})});
 if(!r.ok)throw Error('Không lưu được lên server ('+r.status+')');
 window.__skillMode=next;if(window.__applySkillMode)window.__applySkillMode();return next};
const old=window.__shopFix;
window.__shopFix=function(source){let code=old?old(source):source;
 const rep=(a,b)=>{if(!code.includes(a))throw Error('Thiếu điểm nối skill-mode: '+a);code=code.replace(a,b)};
 /* 🛠 Tool ngoài map: công tắc + thử chiêu đứng tại chỗ */
 rep("{t:'Xóa bộ nhớ ảnh',fn:async()=>{await idbClear();","{t:'Tuyệt chiêu server: '+(window.__skillMode==='sq'?'12sq':'12jar')+' (bấm để đổi)',fn:()=>{window.__skillModeToggle().then(m=>{close_();toastMsg('Server dùng tuyệt chiêu '+(m==='sq'?'12sq':'12jar')+' · người khác đăng nhập lại là áp dụng')}).catch(e=>toastMsg(e.message))}},{t:'⚔ Thử chiêu ngay (đứng tại chỗ)',fn:()=>{close_();try{window.__quickTest()}catch(e){toastMsg(e.message)}}},{t:'Xóa bộ nhớ ảnh',fn:async()=>{await idbClear();");
 /* menu trận: chủ game trong trận thử / Tool mana có 2 nút xem đủ 2 bản; người chơi chỉ 1 bản */
 const sp="(window.__isAdmin===true&&(B.test||B.sandboxMana))";
 rep("{t:'Tuyệt Chiêu',sub:1,fn:()=>{cl();bSkillPanel()}}","{t:'Tuyệt Chiêu',sub:1,fn:()=>{if("+sp+"&&window.__setSkillSet)window.__setSkillSet('first');cl();bSkillPanel()}}");
 rep("{t:'Tuyệt chiêu 2',sub:1,fn:studioBattleMenu},","...("+sp+"?[{t:'Chiêu 12jar',sub:1,fn:()=>{window.__setSkillSet('jar');if(window.__jarFx)window.__jarFx.load().catch(()=>{});cl();bSkillPanel()}},{t:'Tuyệt chiêu 2',sub:1,fn:studioBattleMenu}]:[]),");
 /* Tool mana: vào là 12sq (Tuyệt Chiêu), thoát là về chiêu theo công tắc server */
 rep("if(!B.sandboxMana){trainingData=","if(!B.sandboxMana){if(window.__setSkillSet)window.__setSkillSet('first');trainingData=");
 rep("window.__manaSandboxExit=()=>{trainingData=null;","window.__manaSandboxExit=()=>{trainingData=null;if(window.__applySkillMode)window.__applySkillMode();");
 return code};
})();
