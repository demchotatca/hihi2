(()=>{'use strict';const button=document.getElementById('offline-download'),status=document.getElementById('offline-state');let last={done:0,total:0},busy=false,registration=null,requestedResume=false;
const count=()=>last.total?' · Đã có '+last.done+'/'+last.total+' file':'';
function defer(fn){if(window.__suiteDeferUpdate)window.__suiteDeferUpdate(fn);else fn()}
function render(d){last={done:d.done??last.done,total:d.total??last.total};if(d.phase==='progress'||d.type==='offline-progress'){busy=true;button.disabled=true;button.textContent='Đã có '+last.done+'/'+last.total;status.textContent='Chỉ tải file còn thiếu hoặc đã đổi';return}
 if(d.phase==='current'||d.type==='offline-current'){busy=false;button.disabled=false;button.textContent='Kiểm tra cập nhật';status.textContent='Bản trong máy là mới nhất'+count();return}
 if(d.phase==='ready'||d.type==='offline-complete'){busy=false;button.disabled=false;button.textContent='Đã tải đủ';status.textContent='Đã giữ toàn bộ file · Áp dụng khi về menu';defer(()=>window.OfflineData?OfflineData.applyContent():registration.active.postMessage({type:'apply-offline'}));return}
 if(d.phase==='error'||d.type==='offline-error'){busy=false;button.disabled=false;button.textContent=window.OfflineData?'Kiểm tra / tải tiếp':'Tải tiếp offline';status.textContent=(d.code==='QuotaExceededError'||/quota/i.test(d.message||'')?'Trình duyệt chưa đủ chỗ. File đã tải vẫn được giữ.':'Chưa tải xong. File đã tải vẫn được giữ.')+count();return}
 if(d.type==='offline-status'){button.disabled=false;if(d.ready){render({...d,type:'offline-complete'});return}button.textContent=d.pending?'Tải tiếp offline':d.complete?'Kiểm tra cập nhật':'Tải để dùng offline';status.textContent=(d.pending?'Tiếp tục các file còn thiếu':d.complete?'Đã có bản offline':'Tải một lần, giữ lại cho lần sau')+count();if(d.pending&&!requestedResume){requestedResume=true;start();}}
}
async function start(){if(busy)return;busy=true;button.disabled=true;button.textContent='Đang kiểm tra file đã có…';try{if(window.OfflineData){OfflineData.updateContent();return}const r=registration||await navigator.serviceWorker.ready;registration=r;if(!r.active)throw Error('Chưa sẵn sàng');r.active.postMessage({type:'download-offline',version:2})}catch(e){render({type:'offline-error',message:e.message})}}
button.hidden=false;button.onclick=start;
if(window.OfflineData){button.textContent='Kiểm tra cập nhật';status.textContent='Ảnh và nội dung đã có trong máy';window.__nativeUpdate=render;return}
if(!('serviceWorker'in navigator)){button.hidden=true;status.textContent='Dùng APK để chơi offline';return}
navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='offline-applied'){if(e.data.ok)location.reload();return}render(e.data||{})});
navigator.serviceWorker.addEventListener('controllerchange',()=>{navigator.serviceWorker.controller?.postMessage({type:'get-offline-status'})});
navigator.serviceWorker.register('offline-sw.js').then(async r=>{registration=r;await navigator.serviceWorker.ready;(r.active||r.waiting)?.postMessage({type:'get-offline-status'})}).catch(e=>render({type:'offline-error',message:e.message}));
})();
