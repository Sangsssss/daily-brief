// 추가 원고 검사: node scripts/check-more.mjs [파일 이름 일부...]  (이름이 없으면 전부)
import{files}from'./more/load.mjs';import{game,lesson}from'./check-deep.mjs';import{rd}from'./lib.mjs';
import L from'./learn-src.mjs';import GM from'./games-src.mjs';import*as W from'./terms-src.mjs';import*as P from'./app-src.mjs';import Y from'./study-src.mjs';import*as DV from'./dev-src.mjs';import*as DS from'./design-src.mjs';import MN from'./money-src.mjs';
const S=(v,lo,hi)=>typeof v!=='string'?'글이 아님':v.trim()!==v?'앞뒤 빈칸':v.length<lo?`${v.length}자, 최소 ${lo}: ${v}`:v.length>hi?`${v.length}자, 최대 ${hi}: ${v}`:'';
const wide=s=>[...s].reduce((n,c)=>n+(c>'\u2fff'?2:1),0),nz=s=>String(s).toLowerCase().replace(/\(.*?\)|[\s·,.'’-]/g,'');
const N={seq:1,flow:1,toggle:1,code:1,race:1,tree:1,mock:1},RK=['n','logn','1','n2','nlogn','2n'];
export function viz(v){const e=[],p=(k,m)=>m&&e.push('그림 '+k+': '+m);if(!v||!N[v.k])return['그림 종류가 없음'];const n=(a,lo,hi)=>!Array.isArray(a)||a.length<lo||a.length>hi?`개수 ${a?.length}, ${lo}~${hi}`:'';
  if(v.k==='seq'){p('이름',S(v.a,1,8)||S(v.b,1,8));p('단계',n(v.m,3,5));v.m.forEach(m=>{p('방향',m[0]===0||m[0]===1?'':'0이나 1');p('말',S(m[1],1,14));p('설명',S(m[2],2,32))})}
  if(v.k==='flow'){p('이름',n(v.n,3,5));v.n.forEach(x=>p('이름',S(x,1,12)));p('단계',n(v.s,3,6));v.s.forEach(s=>{p('번호',Number.isInteger(s[0])&&s[0]>=0&&s[0]<v.n.length?'':'이름 범위를 벗어남');p('설명',S(s[1],3,45))})}
  if(v.k==='toggle'){p('개수',n(v.s,2,2));v.s.forEach(s=>{p('이름',S(s[0],1,16));p('큰 글자',S(s[1],1,8));p('작은 글자',S(s[2],1,10));p('줄 수',n(s[3],1,6));(s[3]||[]).forEach(r=>p('칸',/^[#o!.]{16}$/.test(r)?'':`${r.length}칸, #o!. 만 써서 16칸: ${r}`))});if(JSON.stringify(v.s[0]?.[3])===JSON.stringify(v.s[1]?.[3]))p('칸','두 그림이 똑같음')}
  if(v.k==='code'){p('개수',n(v.s,2,2));v.s.forEach(s=>{p('이름',S(s[0],1,12));const l=String(s[1]).split('\n');p('줄',l.length<2||l.length>9?`${l.length}줄, 2~9`:'');l.forEach(x=>p('너비',wide(x)>42?`${wide(x)}, 최대 42(한글은 2): ${x}`:''))})}
  if(v.k==='race'){p('제목',S(v.u,2,14));p('개수',n(v.s,2,3));v.s.forEach(s=>{p('이름',S(s[0],1,14));p('빠르기',RK.includes(String(s[1]))?'':'n logn 1 n2 nlogn 2n 중에서')})}
  if(v.k==='tree'){p('값',n(v.v,7,7));p('단계',n(v.s,3,5));v.s.forEach(s=>{p('번호',s[0].every(i=>i>=0&&i<7)?'':'0~6');p('설명',S(s[1],3,45))})}
  if(v.k==='mock'){p('개수',n(v.s,2,2));v.s.forEach(s=>{p('이름',S(s[0],2,10));p('바탕',typeof s[1]==='string'?'':'글이 아님');p('줄',n(s[2],1,8));(s[2]||[]).forEach(x=>{p('글자',S(x[0],0,100));p('모양',typeof x[1]==='string'&&!/url\(|position:\s*fixed|<|script/i.test(x[1])?'':'쓸 수 없는 모양')})});if(JSON.stringify(v.s[0]?.slice(1))===JSON.stringify(v.s[1]?.slice(1)))p('모양','전과 후가 똑같음')}
  return e}
const list=(a,lo,hi,f)=>!Array.isArray(a)||a.length<lo||a.length>hi?[`개수 ${a?.length}, ${lo}~${hi}`]:a.map((x,i)=>{const m=f(x);return m&&`[${i}] ${m}`}).filter(Boolean),pair=(a,b,c,d)=>x=>!Array.isArray(x)||x.length!==2?'[앞, 뒤] 형식':S(x[0],a,b)||S(x[1],c,d);
const run=f=>{const e=[];f((k,r)=>[].concat(r).filter(Boolean).forEach(m=>e.push(k+': '+m)));return e};
const head=(p,t)=>{const[id,,tt,pp,v,use,q,o,a,why]=t;p('id',S(id,3,32));p('제목',S(tt,2,17));p('한 줄',S(pp,21,68));p('그림',viz(v));p('쓰이는 곳',S(use,20,56));p('퀴즈',S(q,8,38));p('보기',list(o,3,3,x=>S(x,1,24)));p('보기',new Set(o).size===3?'':'겹침');p('답',Number.isInteger(a)&&a>=0&&a<3?'':'0~2');p('해설',S(why,14,58))};
const NOG=/유니티|게임|몬스터|플레이어/;
export const FT={learn:['컴퓨터 구조','객체지향','네트워크','DB','알고리즘','운영체제','설계 패턴'],app:['데이터','보안','화면','서버','출시'],design:['글자','색','배치','쓰임새']};
export const CK={
 learn:t=>run(p=>{p('칸 수',t.length===12?'':t.length+', 12칸');head(p,t);p('분류',FT.learn.includes(t[1])?'':'없는 분류 '+t[1]);p('상세',lesson(t[10]||{}));p('일반 개발에서',S(t[11],18,58));p('일반 개발에서',NOG.test(t[11])?'게임 이야기는 빼기':'')}),
 app:t=>les('app',t),design:t=>les('design',t),
 terms:(t,g)=>run(p=>{const game='GMC'.includes(g),[id,ko,en,d,see,bad,good,knob,no,demo]=t;p('칸 수',t.length===(game?10:9)?'':`${t.length}, ${game?10:9}칸`);p('id',S(id,3,32));p('한글',S(ko,1,game?13:11));p('영어',S(en,2,34));p('뜻',S(d,12,58));p('뜻',d.replace(/\s/g,'').includes(ko.replace(/\(.*|\s/g,''))?'답이 들어 있음':'');p('알아보는 법',S(see,13,46));p('막연한 말',S(bad,5,22));p('정확한 말',S(good,38,98));p('정확한 말',good.length>bad.length?'':'막연한 말보다 짧음');p('조절 값',list(knob,1,4,x=>S(x,1,14)));p('헷갈리는 말',S(no?.[0],1,23)||S(no?.[1],9,45));if(game)p('그림',demo===''?'':'새 용어는 빈 글로')}),
 study:a=>stu(a),money:a=>stu(a),
 games:t=>run(p=>{const[ref,ko,en,y,by,pp,why,take,q,deep]=t;p('칸 수',t.length===10?'':t.length+', 10칸');p('번호나 문서',Number.isInteger(ref)||typeof ref==='string'&&ref?'':'없음');p('이름',S(ko,1,26)||S(en,2,60));p('연도',y>1960&&y<2023?'':'1961~2022');p('만든 곳',S(by,2,32));p('한 줄',S(pp,15,60));p('뜬 이유',S(why,20,70));p('가져올 것',S(take,10,45));p('질문',S(q,12,45));p('상세',game(deep||{}))})};
const les=(k,t)=>run(p=>{p('칸 수',t.length===11?'':t.length+', 11칸');head(p,t);p('분류',FT[k].includes(t[1])?'':'없는 분류 '+t[1]);const x=t[10]||{};p('작동 원리',list(x.how,3,3,y=>S(y,12,52)));p('용어',list(x.term,3,3,pair(1,18,8,48)));p('시키기',S(x.say?.[0],5,22)||S(x.say?.[1],50,98));p('확인',S(x.chk,30,82));p('실수',list(x.mis,2,2,y=>S(y,25,68)))});
const stu=a=>run(p=>{p('id',S(a.id,3,32));p('t',S(a.t,1,13));p('en',S(a.en,2,32));p('f',S(a.f,2,7));p('look',S(a.look,8,19));p('at',S(a.at,8,30));p('그림',viz(a.viz));p('how',list(a.how,3,3,x=>S(x,12,40)));p('fact',list(a.fact,1,2,x=>S(x,35,135)));p('src',list(a.src,1,3,x=>S(x[0],2,24)||(/^https:\/\/[^\s]+$/.test(x[1])?'':'https 주소가 아님')));p('why',S(a.why,45,92));p('con',S(a.con,30,68));p('take',S(a.take,25,78));p('say',S(a.say?.[0],5,20)||S(a.say?.[1],50,98));p('q',S(a.q,18,42))});
const style=x=>{const s=JSON.stringify(x),e=[];if(/[—–]/.test(s))e.push('줄표가 있음');if(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(s))e.push('이모지가 있음');if(/undefined|NaN/.test(s))e.push('undefined');return e};
// 이미 있는 것: 분야 안에서는 제목이, 전체에서는 id 가 겹치면 안 된다
export async function all(){const ids=new Map(),ts=new Map(),out=[],add=(F,id,t,w)=>{const e=[];if(ids.has(id))e.push(`id 겹침: ${id} (${ids.get(id)})`);ids.set(id,w);if(t){const k=F+'|'+nz(t);if(ts.has(k))e.push(`제목 겹침: ${t} (${ts.get(k)})`);ts.set(k,w)}return e};
  L.forEach(x=>add('learn',x[0],x[2],'원래'));P.L.forEach(x=>add('app',x[0],x[2],'원래'));DS.L.forEach(x=>add('design',x[0],x[2],'원래'));for(const[F,T]of[['terms-game',{G:W.G,M:W.M,C:W.C}],['terms-app',P.T],['terms-dev',DV.T],['terms-design',DS.T]])for(const g in T)T[g].forEach(x=>{add(F,x[0],x[1],'원래');add(F,'en:'+F+nz(x[2]),'','원래')});
  [...Y,...MN].forEach(a=>add(MN.includes(a)?'money':'study',a.id,a.t+a.look,'원래'));GM.forEach(g=>add('games','g:'+nz(g[2]),g[1],'원래'));
  for(const f of files()){let a;const kind=f.name.split('-')[0],[,fd,g]=f.name.split('-');try{a=(await import(f.url)).default}catch(e){out.push([f.name,'','읽지 못함: '+e.message]);continue}if(!CK[kind]||!Array.isArray(a)){out.push([f.name,'','파일 이름이나 형식이 틀림']);continue}
    for(const x of a){const id=kind==='games'?'g:'+nz(x[2]):Array.isArray(x)?x[0]:x.id,F=kind==='terms'?'terms-'+fd:kind;let m;try{m=[...CK[kind](x,g),...style(x)]}catch(e){m=['형식이 깨짐: '+e.message]}
      m.push(...add(F,id,kind==='terms'?x[1]:kind==='games'?x[1]:Array.isArray(x)?x[2]:x.t+x.look,f.name));if(kind==='terms')m.push(...add(F,'en:'+F+nz(x[2]),'',f.name));m.forEach(y=>out.push([f.name,id,y]))}out.push([f.name,'#',a.length])}
  return out}
if(process.argv[1]?.endsWith('check-more.mjs')){const w=process.argv.slice(2),r=(await all()).filter(x=>!w.length||w.some(y=>x[0].includes(y)));for(const x of r)if(x[1]!=='#')console.log(...x);for(const x of r)if(x[1]==='#'){const n=r.filter(y=>y[0]===x[0]&&y[1]!=='#').length;console.log(x[0],x[2]+'개',n?`문제 ${n}개`:'통과')}}
