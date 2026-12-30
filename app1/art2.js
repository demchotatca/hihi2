/* Bộ ảnh 2 (ảnh gốc từ gói giải mã). Không chứa ảnh: chỉ đọc sheet đã mã hoá trên kho riêng `game/anh/anh12sq1/bo2/`.
   Bật/tắt bằng G.data.art2 (1 = bật). Ảnh nào bộ 2 không có thì dùng ảnh cũ. Ảnh ghép sẵn (hoalu/*) và miếng tile đã lọc không bị thay. */
(function(){
const DIR='/storage/v1/object/authenticated/game/anh/anh12sq1/bo2/';
let IDX=null,CAT=null,SH={},CUT={},idxP=null;
const on=()=>{try{return window.G&&window.G.data&&window.G.data.art2===1}catch(e){return false}};
const keep=n=>/^hoalu\//.test(n);
async function get(f){const cfg=window.__authCfg(),tok=await window.__authFresh();
 const r=await fetch(cfg.url+DIR+f,{headers:{apikey:cfg.key,Authorization:'Bearer '+tok}});if(!r.ok)throw Error(f+' '+r.status);return r}
function loadIndex(){if(idxP)return idxP;idxP=get('index.json').then(r=>r.json()).then(j=>{IDX=j;return j}).catch(e=>{idxP=null;IDX=IDX||{};throw e});
 get('catalog.json').then(r=>r.json()).then(j=>CAT=j).catch(()=>{});return idxP}
function sheet(f){let s=SH[f];if(s)return s.ok?s.im:null;s=SH[f]={ok:false,im:null,fail:0};
 get(f).then(r=>r.blob()).then(b=>{const im=new Image();im.onload=()=>{s.im=im;s.ok=true};im.onerror=()=>{s.fail=1};im.src=URL.createObjectURL(b)}).catch(()=>{s.fail=1});return null}
/* trả về canvas đã cắt, hoặc null để game dùng ảnh cũ */
window.__art2get=function(name){if(!IDX||!on()||keep(name))return null;const e=IDX[name];if(!e)return null;
 let c=CUT[name];if(c)return c;const im=sheet(e[0]);if(!im)return null;
 c=document.createElement('canvas');c.width=e[3];c.height=e[4];c.getContext('2d').drawImage(im,e[1],e[2],e[3],e[4],0,0,e[3],e[4]);CUT[name]=c;return c};
window.__art2on=on;
/* cắt 1 ảnh từ bộ 2 bất kể đang bật hay tắt (dùng cho đất/tile). Trả về Promise<canvas> */
window.__art2raw=async function(name){await loadIndex();const e=IDX[name];if(!e)throw Error('no '+name);
 const im=await new Promise((res,rej)=>{let n=0;const w=()=>{const x=sheet(e[0]);if(x)return res(x);if(SH[e[0]]&&SH[e[0]].fail)return rej(Error('sheet'));if(++n>400)return rej(Error('timeout'));setTimeout(w,100)};w()});
 const c=document.createElement('canvas');c.width=e[3];c.height=e[4];c.getContext('2d').drawImage(im,e[1],e[2],e[3],e[4],0,0,e[3],e[4]);return c};
/* tải 1 ảnh bất kỳ trong kho `game` (đã mã hoá, sw tự giải mã) */
window.__bucketImg=async function(path){const cfg=window.__authCfg(),tok=await window.__authFresh();const r=await fetch(cfg.url+'/storage/v1/object/authenticated/game/'+path,{headers:{apikey:cfg.key,Authorization:'Bearer '+tok}});if(!r.ok)throw Error(path+' '+r.status);const im=new Image();im.src=URL.createObjectURL(await r.blob());await im.decode();return im};
window.__art2has=n=>!!(IDX&&IDX[n]);
window.__art2info=()=>({idx:IDX,cat:CAT});
window.__art2load=async function(){if(!on())return false;try{await loadIndex();return true}catch(e){return false}};
window.__bo2open=function(){const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;flex-direction:column';
 const b=document.createElement('button');b.textContent='✕ Đóng thư viện bộ 2';b.style.cssText='flex:none;height:52px;font-size:18px;font-weight:700;border:0;background:#3560b0;color:#fff';b.onclick=()=>o.remove();
 const f=document.createElement('iframe');f.src='bo2.html';f.style.cssText='flex:1;border:0;width:100%;background:#0b1020';o.append(b,f);document.body.append(o)};
window.__art2toggle=function(){const d=window.G.data;d.art2=on()?0:1;try{window.G.api.changed&&window.G.api.changed()}catch(e){}
 const done=()=>setTimeout(()=>location.reload(),300);try{window.__authSave?window.__authSave():0}catch(e){}done()};
/* tải trước các sheet cần ngay (giao diện + đồ), phần còn lại tải khi gặp */
window.__art2warm=function(){if(!IDX||!on())return;for(const f of ['s_ui_1.png','s_nv_ao_1.png','s_nv_vk_1.png','s_nv_mu_1.png','s_nv_toc_1.png','s_npc_1.png','s_diahinh_1.png'])sheet(f)};
})();
