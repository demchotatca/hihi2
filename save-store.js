/* Each app owns one JSON envelope. Images never enter player save files. */
(()=>{'use strict';
 const app=Number(document.currentScript.dataset.app),native=window.OfflineData,old=window.localStorage,key='offline.app'+app;
 let state={version:1,app,storage:{}},timer=0,dirty=false;
 try{const raw=native?native.readSave(app):old.getItem(key);if(raw){const v=JSON.parse(raw);if(v.version===1&&v.app===app&&v.storage&&typeof v.storage==='object'&&!Array.isArray(v.storage))state=v;}}catch(e){console.error('Đọc dữ liệu app '+app,e)}
 function flush(){clearTimeout(timer);if(!dirty)return true;const text=JSON.stringify(state);try{if(native){if(!native.writeSave(app,text))throw Error('Không ghi được dữ liệu')}else old.setItem(key,text);dirty=false;return true}catch(e){console.error(e);window.dispatchEvent(new CustomEvent('suite-save-error'));return false}}
 function changed(){dirty=true;clearTimeout(timer);timer=setTimeout(flush,200)}
 const own=k=>Object.prototype.hasOwnProperty.call(state.storage,String(k));
 const methods={getItem(k){return own(k)?state.storage[String(k)]:null},setItem(k,v){k=String(k);v=String(v);if(own(k)&&state.storage[k]===v)return;Object.defineProperty(state.storage,k,{value:v,writable:true,enumerable:true,configurable:true});changed()},removeItem(k){if(own(k)){delete state.storage[String(k)];changed()}},clear(){state.storage={};changed()},key(i){return Object.keys(state.storage)[Number(i)]??null}};
 const adapter=new Proxy(methods,{get(t,k){if(k==='length')return Object.keys(state.storage).length;if(k in t)return t[k];return own(k)?state.storage[k]:undefined},set(t,k,v){methods.setItem(k,v);return true},deleteProperty(t,k){methods.removeItem(k);return true},ownKeys(){return Object.keys(state.storage)},getOwnPropertyDescriptor(t,k){if(own(k))return {enumerable:true,configurable:true,value:state.storage[k],writable:true}}});
 Object.defineProperty(window,'localStorage',{value:adapter,configurable:false});
 window.__offlineSuite=true;window.__suiteFlush=flush;
 window.__suiteExit=()=>{window.__sqCheckpoint?.();flush();if(parent!==window)parent.postMessage({type:'suite-home'},location.origin);else location.href='../index.html'};
 addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden){window.__sqCheckpoint?.();flush()}});
 addEventListener('suite-save-error',()=>{let el=document.getElementById('suite-save-warning');if(el)return;el=document.createElement('div');el.id='suite-save-warning';el.textContent='Chưa lưu được dữ liệu. Hãy kiểm tra dung lượng máy.';el.style.cssText='position:fixed;bottom:0;left:0;right:0;padding:12px;background:#9e2525;color:white;z-index:2147483647;font:16px sans-serif';document.body.append(el)});
})();
