/* Lưu bài. Một khoá cho mỗi bài, tách hẳn ba file app1/2/3.json của game. */
import {pack,unpack} from './ly-thuyet.js';
const K='nhac.v1.';const doc=(k,d)=>{try{const x=localStorage.getItem(K+k);return x?JSON.parse(x):d}catch{return d}};
const ghi=(k,v)=>{try{localStorage.setItem(K+k,JSON.stringify(v));return true}catch{return false}};
export const kho={
  ds:()=>doc('ds',[]),ui:()=>doc('ui',{}),ghiUi:u=>ghi('ui',u),
  luu(s){const ok=ghi('bai.'+s.id,pack(s));if(!ok)return false;const d=this.ds(),e={id:s.id,title:s.title,by:s.by||'',n:s.tracks.reduce((a,t)=>a+t.notes.length,0),luc:Date.now()},i=d.findIndex(x=>x.id===s.id);if(i>=0)d.splice(i,1);d.unshift(e);return ghi('ds',d)},
  mo(id){const j=doc('bai.'+id,null);return j?unpack(j):null},
  xoa(id){try{localStorage.removeItem(K+'bai.'+id)}catch{}ghi('ds',this.ds().filter(x=>x.id!==id))}
};
