import assert from 'node:assert/strict';import fs from 'node:fs';
import * as L from '../nhac/js/ly-thuyet.js';import {BanNhac,dayCuaRanh} from '../nhac/js/ban-nhac.js';
let the=0;for(let r=0;r<12;r++)for(const t of L.TYPES){const c={root:r,type:t.id},pcs=L.chordPcs(c),v=L.guitarVoicings(c);assert.ok(v.length,`thiếu thế bấm ${r}${t.id}`);the+=v.length;
 for(const x of v){assert.equal(x.notes[0]%12,r);assert.ok(x.notes.every(n=>pcs.includes(n%12)),`${r}${t.id} ${x.frets}`);const f=x.frets.filter(z=>z>0);assert.ok(!f.length||Math.max(...f)-Math.min(...f)<=4)}
 assert.deepEqual(new Set(L.pianoVoicing(c).map(n=>n%12)),new Set(pcs))}
const ten=p=>L.chordName(L.detectChord(p));assert.equal(ten([60,64,67]),'C');assert.equal(ten([64,67,72]),'C/E');assert.equal(ten([57,60,64,67]),'Am7');assert.equal(ten([59,62,65,68]),'Bdim7');
assert.equal(L.noteName(75,0,1),'D#5');assert.equal(L.noteName(70,-1,0),'Bb4');assert.equal(L.noteName(59,-7),'Cb4');
for(const p of L.PATTERNS)for(const g of L.PROGS)for(const [B,k] of [[384,96],[288,96],[288,144]])for(const m of [0,1]){const c=L.progChords(g,0,m);for(const n of L.accomp(c,p.id,0,B,k))assert.ok(Number.isInteger(n.t)&&Number.isInteger(n.d)&&n.d>0&&n.p>=21&&n.p<=108&&n.t+n.d<=B*c.length,p.id+JSON.stringify(n))}
const g=new Proxy({measureText:()=>({width:9})},{get:(t,k)=>t[k]??(()=>{}),set:()=>true});const ix=JSON.parse(fs.readFileSync('nhac/bai/index.json'));let nn=0;
for(const b of ix){const s=L.unpack(JSON.parse(fs.readFileSync(`nhac/bai/${b.id}.json`))),ns=s.tracks.flatMap(t=>t.notes);assert.equal(ns.length,b.n);nn+=b.n;assert.ok(s.lic&&s.credit,b.id+' thiếu ghi công');
 assert.deepEqual(L.unpack(JSON.parse(JSON.stringify(L.pack(s)))).tracks,s.tracks);
 const m=L.readMidi(L.writeMidi(s));assert.equal(m.tracks.reduce((a,t)=>a+t.notes.length,0),b.n);assert.deepEqual(m.sig,s.sig);
 const e=Math.max(...ns.map(n=>n.t+n.d)),v=new BanNhac().dan(s,new L.Nhip(s).bars(e),380,7.2,{dayOf:dayCuaRanh});v.ve(g,0,1e9,{});assert.equal(new Set(v.dau.map(d=>d[0])).size,b.n,b.id+' sót nốt trên bản nhạc')}
assert.throws(()=>L.unpack({v:2}));assert.throws(()=>L.readMidi(new Uint8Array([1,2,3,4,5]).buffer));
console.log(`PASS nhac: ${L.TYPES.length*12} hợp âm, ${the} thế bấm, ${L.PATTERNS.length} kiểu đệm, ${ix.length} bài, ${nn} nốt`);
