(()=>{'use strict';const frame=document.getElementById('app-frame'),launch=document.getElementById('launcher'),workspace=document.getElementById('workspace'),names=['','12 Sứ Quân','Anh Hùng Và Quái Vật','Plants vs. Zombies'];let active=0,importApp=0,deferredUpdate=null;
window.__suiteDeferUpdate=fn=>{if(active)deferredUpdate=fn;else fn()};
function flush(){try{frame.contentWindow.__sqCheckpoint?.();return frame.contentWindow.__suiteFlush?.()!==false}catch(e){console.error(e);return false}}
function home(){if(!flush()){alert('Chưa lưu được dữ liệu. Hãy thử lại trước khi đóng app.');return;}frame.src='about:blank';workspace.hidden=true;launch.hidden=false;active=0;document.title='Ứng dụng của tôi';if(deferredUpdate){const fn=deferredUpdate;deferredUpdate=null;fn()}}
function open(n){active=n;frame.src=n==='khoahoc'||n==='nhac'?n+'/index.html':'app'+n+'/index.html';launch.hidden=true;workspace.hidden=false;document.title=n==='khoahoc'?'Khoa học':n==='nhac'?'Làm Nhạc':names[n]}
window.__suiteHome=()=>{if(active){home();return true}return false};document.getElementById('home').onclick=home;
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>open(['khoahoc','nhac'].includes(b.dataset.open)?b.dataset.open:Number(b.dataset.open)));
addEventListener('message',e=>{if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='suite-home')home()});
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
const rows=document.getElementById('save-rows'),note=document.getElementById('save-note'),input=document.getElementById('import');
for(let n=1;n<=3;n++){const row=document.createElement('div');row.className='save-row';const b=document.createElement('b');b.textContent='App '+n+' · '+names[n];row.append(b);for(const [text,fn]of [['Xuất',()=>exportSave(n)],['Nhập',()=>importSave(n)]]){const a=document.createElement('button');a.textContent=text;a.onclick=fn;row.append(a)}rows.append(row)}
document.getElementById('data').onclick=()=>{note.textContent='';document.getElementById('saves').showModal()};
function exportSave(n){if(window.OfflineData){OfflineData.exportSave(n);return}const raw=localStorage.getItem('offline.app'+n)||JSON.stringify({version:1,app:n,storage:{}});const a=document.createElement('a'),url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.href=url;a.download='app'+n+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);note.textContent='Đã tạo bản sao App '+n}
function importSave(n){if(window.OfflineData){OfflineData.importSave(n);return}importApp=n;input.value='';input.click()}
input.onchange=async()=>{try{const file=input.files[0];if(!file)return;if(file.size>16*1024*1024)throw Error('File quá lớn');const raw=await file.text(),v=JSON.parse(raw);if(v.version!==1||v.app!==importApp||!v.storage||typeof v.storage!=='object'||Array.isArray(v.storage)||Object.values(v.storage).some(x=>typeof x!=='string'))throw Error('File không đúng App '+importApp);if(!confirm('Thay dữ liệu App '+importApp+' bằng bản đã chọn?'))return;localStorage.setItem('offline.app'+importApp,JSON.stringify(v));note.textContent='Đã nhập dữ liệu App '+importApp}catch(e){note.textContent=e.message}};
window.__saveNotice=t=>{note.textContent=t};
})();
