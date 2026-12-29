// 수집본 + AI 요약 → site/data/days/날짜.json. --fallback 은 요약 없이 제목만으로 발행한다.
import fs from'node:fs';import{rd,wr,ROOT}from'./lib.mjs';import{check,art}from'./check.mjs';import{makeMap}from'./map.mjs';
export function build(pend,o,ko){
  const day=structuredClone(pend.day),bad=o?check(o,pend):[];
  if(o)Object.assign(ko,Object.fromEntries((pend.needRepo||[]).filter(r=>typeof o.r?.[r]==='string').map(r=>[r,o.r[r].slice(0,24)])));
  const cards=o?o.n.filter((x,i)=>pend.items[x.i]&&!bad.some(e=>(e.startsWith(`n${i}.`)||e.startsWith(`n${i}:`))&&!e.startsWith(`n${i}.a `)&&!/최대/.test(e))):[];
  day.news=['kr','world','ai'].flatMap(g=>{
    const a=cards.filter(x=>pend.items[x.i].g===g).slice(0,3).map(x=>{const s=pend.items[x.i];let v=!bad.some(e=>e.startsWith(`n${o.n.indexOf(x)}.a `))&&art(x.a)||{k:'big'};if(v.k==='fx'&&!pend.market?.[v.v])v={k:'big'};if(v.k==='map')v=makeMap(v.c,v.pt,v.l)||{k:'big'};
      return{g,c:x.c,f:x.f,s:x.s,t:x.t,p:x.p,w:x.w,a:v,src:s.src}});
    const used=new Set(cards.map(x=>x.i));
    for(const[i,s]of Object.entries(pend.items)){if(a.length>=3)break;if(s.g!==g||used.has(+i))continue;a.push({g,c:{kr:'국내',world:'세계',ai:'AI'}[g],f:'',s:'',t:s.t,p:'',w:'',a:{k:'big'},src:s.src})}
    return a});
  day.repos=day.repos.map(r=>({...r,d:ko[r.o+'/'+r.n]||r.d}));
  if(pend.needGame&&o?.g&&!bad.some(e=>e.startsWith('g.')))day.now={...day.now,p:o.g.p,why:o.g.y,take:o.g.k,q:o.g.q,gen:o.g.e,sys:o.g.s,loop:o.g.l,core:o.g.c,con:[o.g.z],uni:o.g.u,dif:o.g.d,task:o.g.m};if(day.now)delete day.now.about;
  day.ai=!!o;return{day,bad}}
if(process.argv[1]?.endsWith('merge.mjs')){
  const pend=rd('state/pending.json'),f=process.argv[2],file=`site/data/days/${pend.date}.json`,prev=rd(file,null);
  if(f==='--fallback'&&prev){console.log('이미 발행됨');process.exit(0)}
  const o=f==='--fallback'?null:rd(f);if(o&&o.d!==pend.date){console.log(`날짜 불일치 ${o.d} != ${pend.date}`);process.exit(1)}
  const ko=rd('state/repo-ko.json',{}),{day,bad}=build(pend,o,ko);if(bad.length)console.log('무시한 오류:\n'+bad.join('\n'));
  wr(file,day);wr('state/repo-ko.json',ko,1);
  wr('site/data/index.json',fs.readdirSync(new URL('site/data/days/',ROOT)).filter(x=>/^\d{4}-\d\d-\d\d\.json$/.test(x)).map(x=>x.slice(0,10)).sort().reverse());
  console.log('발행',pend.date,day.news.length+'장')}
