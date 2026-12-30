// 수집본 + AI 요약 → site/data/days/날짜.json. --fallback 은 요약 없이 제목만으로 발행한다.
import fs from'node:fs';import{rd,wr,words,ROOT}from'./lib.mjs';import{check,art}from'./check.mjs';import{makeMap}from'./map.mjs';import{photos}from'./photo.mjs';
const KO=/[가-힣]/;
// 요약이 없을 때 피드 소개글에서 끝까지 있는 문장만 두 개까지 꺼낸다.
export const lead=s=>{const d=s.text.slice(s.t.length).replace(/^ \| /,'').split(' / ')[0];let o='';for(const x of(d.match(/[^]*?[다요]\.(?=\s|$)/g)||[]).slice(0,2)){if((o+x).length>150||(x.match(/"/g)||[]).length%2||(x.match(/“/g)||[]).length!==(x.match(/”/g)||[]).length)break;o+=x}return o.trim()};
const clean=t=>t.replace(/^\s*\[[^\]]*\]\s*/,'').replace(/\s*\((종합|속보|1보|2보|상보)[^)]*\)\s*$/,'');
export function build(pend,o,ko){
  const day=structuredClone(pend.day),bad=o?check(o,pend):[];
  if(o)Object.assign(ko,Object.fromEntries((pend.needRepo||[]).filter(r=>typeof o.r?.[r]==='string').map(r=>[r,o.r[r].slice(0,24)])));
  const cards=o?o.n.filter((x,i)=>pend.items[x.i]&&!bad.some(e=>(e.startsWith(`n${i}.`)||e.startsWith(`n${i}:`))&&!/^n\d+\.[aevk] /.test(e)&&!/최대/.test(e))):[];
  day.news=['kr','world','ai'].flatMap(g=>{
    const a=cards.filter(x=>pend.items[x.i].g===g).slice(0,3).map(x=>{const s=pend.items[x.i];let v=!bad.some(e=>e.startsWith(`n${o.n.indexOf(x)}.a `))&&art(x.a)||{k:'big'};if(v.k==='fx'&&!pend.market?.[v.v])v={k:'big'};if(v.k==='map')v=makeMap(v.c,v.pt,v.l)||{k:'big'};
      const kv=!bad.some(e=>e.startsWith(`n${o.n.indexOf(x)}.k `)),ev=!bad.some(e=>e.startsWith(`n${o.n.indexOf(x)}.e `));return{g,c:x.c,f:x.f,s:x.s,t:x.t,p:x.p,w:x.w,...(kv&&Array.isArray(x.k)&&{k:x.k}),...(ev&&x.e?.length===2&&{e:x.e}),...(Array.isArray(x.v)&&{v:x.v.filter(y=>typeof y==='string').slice(0,3)}),a:v,src:s.src}});
    const used=new Set(cards.map(x=>x.i));
    for(const[i,s]of Object.entries(pend.items).sort((x,y)=>KO.test(y[1].t)-KO.test(x[1].t))){if(a.length>=3)break;if(s.g!==g||used.has(+i))continue;a.push({g,c:{kr:'국내',world:'세계',ai:'AI'}[g],f:'',s:'',t:clean(s.t),p:lead(s),w:'',a:{k:'big'},src:s.src})}
    return a});
  day.repos=day.repos.map(r=>({...r,d:ko[r.o+'/'+r.n]||r.d}));
  if(pend.needGame&&o?.g&&!bad.some(e=>e.startsWith('g.')))day.now={...day.now,p:o.g.p,why:o.g.y,take:o.g.k,q:o.g.q,gen:o.g.e,sys:o.g.s,loop:o.g.l,core:o.g.c,con:[o.g.z],uni:o.g.u,dif:o.g.d,task:o.g.m};if(day.now)delete day.now.about;
  day.ai=!!o;return{day,bad}}
// 지금까지 나온 것의 목록과 요즘 게임 분석 모음을 다시 만든다.
export function archive(){
  const ds=fs.readdirSync(new URL('site/data/days/',ROOT)).filter(x=>/^\d{4}-\d\d-\d\d\.json$/.test(x)).map(x=>x.slice(0,10)).sort().reverse(),T=rd('site/data/terms.json'),now=rd('site/data/now.json',{});
  const a=ds.map(d=>{const x=rd(`site/data/days/${d}.json`);if(x.now){const{about,...n}=x.now;if(n.core||!now[n.app])now[n.app]=n}return{d,learn:x.learn,terms:x.terms||words(T,d),old:x.old,now:x.now?.app||0}});
  wr('site/data/now.json',now);wr('site/data/archive.json',a);wr('site/data/index.json',ds);
  const day=rd(`site/data/days/${ds[0]}.json`),by=(f,id)=>rd('site/data/'+f+'.json').find(x=>x.id===id);wr('site/data/home.json',{idx:ds,arc:a,day,learn:[by('learn',day.learn)],games:[by('games',day.old)],terms:a[0].terms.map(t=>T.find(x=>x.id===t))})}
if(process.argv[1]?.endsWith('merge.mjs')){
  if(process.argv[2]==='--archive'){archive();process.exit(0)}
  const pend=rd('state/pending.json'),f=process.argv[2],file=`site/data/days/${pend.date}.json`,prev=rd(file,null);
  if(f==='--fallback'&&prev){console.log('이미 발행됨');process.exit(0)}
  const o=f==='--fallback'?null:rd(f);if(o&&o.d!==pend.date){console.log(`날짜 불일치 ${o.d} != ${pend.date}`);process.exit(1)}
  const ko=rd('state/repo-ko.json',{}),{day,bad}=build(pend,o,ko);if(bad.length)console.log('무시한 오류:\n'+bad.join('\n'));
  console.log('사진',await photos(day.news)+'장');
  wr(file,day);wr('state/repo-ko.json',ko,1);
  archive();
  console.log('발행',pend.date,day.news.length+'장')}
