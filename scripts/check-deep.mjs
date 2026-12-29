// 상세 원고 검사: node scripts/check-deep.mjs scripts/deep/파일.json
import fs from'node:fs';
export const GEN=['액션','슈터','RPG','로그라이크','덱빌딩','퍼즐','전략','시뮬레이션','플랫포머','메트로배니아','어드벤처','호러','생존','샌드박스','격투','협동','대전','스포츠','리듬','캐주얼'];
export const TAG=['절차적 생성','영구 성장','물리 기반','서사','경제','자원 관리','실시간 전투','턴제 전투','건설','제작','멀티플레이','규칙 바꾸기','탐험','AI 연출','수집','잠입','시간 조작','길찾기','경쟁전','라이브 운영'];
const S=(v,lo,hi)=>typeof v!=='string'?'글이 아님':v.length<lo?`${v.length}자, 최소 ${lo}`:v.length>hi?`${v.length}자, 최대 ${hi}`:'';
const list=(a,n0,n1,f)=>!Array.isArray(a)||a.length<n0||a.length>n1?[`개수 ${a?.length}, ${n0}~${n1}개`]:a.map((x,i)=>{const e=f(x);return e&&`[${i}] ${e}`}).filter(Boolean);
const pair=(t0,t1,d0,d1)=>x=>!Array.isArray(x)||x.length!==2?'[제목, 설명] 형식':S(x[0],t0,t1)||S(x[1],d0,d1);
export function game(g){const e=[],p=(k,r)=>[].concat(r).filter(Boolean).forEach(m=>e.push(k+': '+m));
  p('gen',list(g.gen,1,3,x=>GEN.includes(x)?'':'없는 장르 '+x));p('tag',list(g.tag,1,3,x=>TAG.includes(x)?'':'없는 태그 '+x));p('team',S(g.team,5,48));
  p('sys',list(g.sys,3,3,x=>S(x,28,85)));p('loop',list(g.loop,3,3,x=>S(x,18,65)));p('core',list(g.core,3,4,pair(2,18,40,115)));p('con',list(g.con,2,2,x=>S(x,20,75)));
  p('from',S(g.from,4,70));p('to',S(g.to,4,70));p('uni',list(g.uni,3,3,pair(2,26,40,115)));p('dif',S(g.dif,8,70));if(!/^[하중상]\. /.test(g.dif||''))e.push('dif: "중. 이유" 형식');p('task',S(g.task,60,170));
  if(g.full){p('p',S(g.p,20,60));p('why',S(g.why,30,90));p('take',S(g.take,10,45));p('q',S(g.q,12,45));if(!Number.isInteger(g.app))e.push('app 번호')}return e}
export function lesson(l){const e=[],p=(k,r)=>[].concat(r).filter(Boolean).forEach(m=>e.push(k+': '+m));
  p('how',list(l.how,3,4,x=>S(x,25,85)));p('term',list(l.term,3,4,pair(1,18,12,60)));p('mis',list(l.mis,2,2,x=>S(x,25,85)));p('yes',S(l.yes,15,75));p('no',S(l.no,15,75));p('iv',list([l.iv],1,1,pair(10,50,50,150)));
  if(typeof l.code!=='string')e.push('code 없음');else{const L=l.code.split('\n');if(L.length<4||L.length>13)e.push(`code ${L.length}줄, 4~13`);L.forEach((x,i)=>{const w=[...x].reduce((n,c)=>n+(c>'\u2fff'?2:1),0);if(w>42)e.push(`code ${i+1}줄 너비 ${w}, 최대 42(한글은 2)`)})}return e}
if(process.argv[1]?.endsWith('check-deep.mjs'))for(const f of process.argv.slice(2)){const d=JSON.parse(fs.readFileSync(f,'utf8')),fn=/learn/.test(f)?lesson:game;let n=0;for(const k in d)for(const m of fn(d[k])){console.log(k,m);n++}console.log(f,Object.keys(d).length+'개',n?`문제 ${n}개`:'통과')}
