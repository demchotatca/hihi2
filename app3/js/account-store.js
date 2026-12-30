/* Account bridge: no token copies, no writes to another game's state. */
'use strict';
(()=>{
 let host=null;try{if(parent!==window&&parent.location.origin===location.origin)host=parent.__PVZ_HOST||null}catch(e){}
 const account=host?host.account():'offline';
 const key='g3d.pvz.app3.'+encodeURIComponent(account||'guest');
 window.PVZStore={account,key,online:!!host,
  read(){if(host){const value=host.read();if(value)return value}try{return JSON.parse(localStorage.getItem(key)||'null')}catch(e){return null}},
  write(value){let local=true;try{localStorage.setItem(key,JSON.stringify(value))}catch(e){local=false}if(host)host.write(value,account);else if(!local)throw Error('Không được phép lưu trên thiết bị này')},
  exit(){if(window.__suiteExit){window.__suiteExit();return true}if(host){host.close();return true}return false}
 };
 const orientation=()=>{document.body.classList.toggle('app3-portrait',innerHeight>innerWidth)};
 addEventListener('resize',orientation);orientation();
 window.PVZPointer={map(canvas,e){const b=canvas.getBoundingClientRect();if(document.body.classList.contains('app3-portrait'))return{x:(e.clientY-b.top)/b.height*canvas.width,y:(b.right-e.clientX)/b.width*canvas.height};return{x:(e.clientX-b.left)/b.width*canvas.width,y:(e.clientY-b.top)/b.height*canvas.height}}};
})();
