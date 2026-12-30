(()=>{'use strict';
 const realFetch=window.fetch.bind(window),base=new URL('.',document.baseURI);
 let defs={maps:[],item_edits:[],game_config:[]};
 window.__offlineReady=realFetch(new URL('offline-definitions.json',base)).then(r=>{if(!r.ok)throw Error('Thiếu dữ liệu bản đồ');return r.json()}).then(v=>{defs=v;const edit=localStorage.getItem('offline.definitions');if(edit)defs=JSON.parse(edit);});
 window.__authCfg=()=>({url:location.origin,key:''});window.__authFresh=async()=>'';window.__authUser=()=>'';
 window.__authLogout=()=>window.__suiteExit();window.__authSave=()=>{window.__sqCheckpoint?.();window.__suiteFlush?.()};
 window.__isAdmin=true;window.__noSync=true;window.__skillMode='jar';window.__hvPerm={lib:true,edit:true,unlock:true};window.__AUTH_BOOT=fn=>fn(()=>{});
 const asset=u=>{const s=String(u),m=s.match(/\/storage\/v1\/object\/(?:authenticated|public|sign)\/game\/(.+?)(?:\?|$)/);return m?new URL(m[1],base).href:s};
 window.fetch=async function(input,options){const raw=typeof input==='string'?input:input instanceof URL?input.href:input.url;const u=new URL(raw,base);const table=u.pathname.match(/\/rest\/v1\/([a-z_]+)/);
 if(table){await window.__offlineReady;const name=table[1],rows=defs[name]||[],method=(options?.method||'GET').toUpperCase();const filters=Array.from(u.searchParams).filter(([k,v])=>v.startsWith('eq.'));const matches=row=>filters.every(([k,v])=>String(row[k])===v.slice(3));
 if(method==='GET')return Response.json(rows.filter(matches));
 if(!['maps','item_edits','game_config','hv_names'].includes(name))return new Response('Không hỗ trợ',{status:400});
 const key={maps:'id',item_edits:'id',game_config:'k',hv_names:'key'}[name];
 let next=rows.slice();if(method==='DELETE')next=next.filter(row=>!matches(row));
 else {const body=JSON.parse(options.body||'{}');for(const row of (Array.isArray(body)?body:[body])){let i=next.findIndex(x=>x[key]===row[key]);if(method==='PATCH'){next=next.map(x=>matches(x)?Object.assign({},x,row):x)}else if(i<0)next.push(row);else next[i]=Object.assign({},next[i],row)}}
 defs[name]=next;localStorage.setItem('offline.definitions',JSON.stringify(defs));window.__suiteFlush?.();return Response.json(next.filter(matches));}
 const target=asset(raw);const dest=new URL(target,base);if(dest.origin!==location.origin)return new Response('Đang dùng offline',{status:503});return realFetch(dest.href,options)};
 try{const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...d,set(v){d.set.call(this,asset(v))}})}catch(e){console.error(e)}
})();
