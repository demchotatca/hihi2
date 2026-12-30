/* Bộ nhớ ảnh theo tài khoản; chỉ gọi sau bước duyệt quyền trong thư viện. */
(function(){
'use strict';
let connection;
function database(){if(connection)return connection;connection=new Promise(resolve=>{
 if(!window.indexedDB)return resolve(null);let settled=false;
 const finish=db=>{if(settled){if(db)db.close();return}settled=true;clearTimeout(timer);resolve(db)};
 const timer=setTimeout(()=>finish(null),3000);
 try{const request=indexedDB.open('sq12-library-images',1);request.onupgradeneeded=()=>{request.result.createObjectStore('images')};request.onsuccess=()=>finish(request.result);request.onerror=request.onblocked=()=>finish(null)}catch(e){finish(null)}
});return connection}
const identity=(owner,path,version)=>JSON.stringify([owner,path,version]);
async function access(mode,key,value){const db=await database();if(!db)return null;
 return new Promise(resolve=>{try{const tx=db.transaction('images',mode),store=tx.objectStore('images'),request=mode==='readonly'?store.get(key):store.put(value,key);let result=null;
 request.onsuccess=()=>{result=mode==='readonly'?request.result:true};request.onerror=()=>resolve(null);tx.oncomplete=()=>resolve(result);tx.onerror=tx.onabort=()=>resolve(null)}catch(e){resolve(null)}})}
window.__sqImageCache={
 get:(owner,path,version)=>owner?access('readonly',identity(owner,path,version)):Promise.resolve(null),
 put:(owner,path,version,blob)=>owner?access('readwrite',identity(owner,path,version),blob):Promise.resolve(null)
};
/* Suy ra ô đều nhau từ các cột trong suốt lặp lại. Không sửa các dải đã biết số khung. */
window.__sqDetectFrames=function(alpha,width,height){
 if(width<height*2.2||width<48)return 1;
 const live=new Uint8Array(width);
 for(let x=0;x<width;x++)for(let y=0;y<height;y++)if(alpha[(y*width+x)*4+3]>16){live[x]=1;break}
 let best=1,bestScore=0;
 for(let count=2;count<=32;count++){
  if(width%count)continue;const cell=width/count;if(cell<Math.max(12,height*.35)||cell>height*4)continue;
  let blank=0,valid=true,gutter=0;const margin=Math.min(3,Math.max(1,Math.floor(cell*.04)));
  for(let i=0;i<count;i++){let any=false;for(let x=i*cell;x<(i+1)*cell;x++)if(live[x]){any=true;break}if(!any){valid=false;break}}
  if(!valid)continue;
  for(let i=1;i<count;i++){let empty=0;for(let x=i*cell-margin;x<=i*cell+margin;x++)if(!live[x])empty++;if(empty===2*margin+1)blank++;gutter+=empty/(2*margin+1)}
  if(blank<count-1)continue;
  // Ưu tiên chu kỳ có ít khoảng trống dư trong từng ô, tránh gộp nhiều khung làm một.
  let interior=0;for(let i=0;i<count;i++){let left=i*cell+margin+1,right=(i+1)*cell-margin-1;while(left<=right&&!live[left])left++;while(right>=left&&!live[right])right--;for(let x=left;x<=right;x++)if(!live[x])interior++}
  const score=gutter/(count-1)-interior/width;
  if(score>bestScore+.001||(Math.abs(score-bestScore)<.001&&count>best)){bestScore=score;best=count}
 }
 return bestScore>=.75?best:1;
};
})();
