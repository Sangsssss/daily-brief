// scripts/more/묶음번호/*.mjs 를 읽는다. 묶음 안에서는 분류를 번갈아 놓고, 묶음끼리는 차례로 이어 붙인다.
// 날짜로 그날의 글을 고르므로, 새 원고는 이미 있는 묶음에 끼우지 말고 새 번호 폴더에 둔다. 그래야 지난 날의 글이 바뀌지 않는다.
import fs from'node:fs';
const HERE=new URL('./',import.meta.url);
export const files=()=>fs.readdirSync(HERE,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort((a,b)=>a-b).flatMap(d=>fs.readdirSync(new URL(d+'/',HERE)).filter(f=>f.endsWith('.mjs')).sort().map(f=>({b:d,name:f.slice(0,-4),url:new URL(d+'/'+f,HERE).href})));
export const mix=G=>{const A=G.map(g=>[...g]),o=[];while(A.some(a=>a.length))for(const a of A)if(a.length)o.push(a.shift());return o};
export async function more(kind,key){const o=[],B={};for(const f of files())if(f.name===kind||f.name.startsWith(kind+'-'))(B[f.b]??=[]).push([f.name,(await import(f.url)).default]);
  for(const b in B){const g={};for(const[n,a]of B[b])for(const x of a)(g[key?key(x):n]??=[]).push(x);o.push(...mix(Object.values(g)))}return o}
