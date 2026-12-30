// 목록과 지난 글 보기.
import{html,useState,useEffect,useRef}from'../lib/preact.js';
import{asks}from'./ask.js';import{useCtx}from'./chat.js';import{Tech,Word,Quiz,GameView,StudyView,Seg,CAT,ask,lesson,words,I,md,small,src,J,Pic}from'./app.js';
export const KINDS={tech:'기술',word:'용어',game:'게임'};
const BACK='M14.5 5.5L8 12l6.5 6.5',mem={},z=s=>s.toLowerCase().replace(/\s/g,'');
const meta=(g,w)=>({t:g.t,s:[g.y,...(g.gen||[]).slice(0,2)].filter(Boolean).join(' · '),c:[w,...(g.gen||[])],x:[g.en,g.p,g.by].join(),im:g.img?.[0]});
export function List({kind,B,F,go}){
  useCtx(kind==='game'?'game':'learn','list'+kind,KINDS[kind]+' 목록',{목록:KINDS[kind]},asks.list(KINDS[kind],F.app&&kind!=='game'));
  const m=mem[kind+(F.app?'a':'')+(F.study?'s':'')]??={q:'',f:'',all:0,y:0},[,up]=useState(0),[N,setN]=useState(null),el=useRef(),set=o=>{Object.assign(m,o);up(x=>x+1)};
  useEffect(()=>{if(kind==='game')J('data/now.json').then(setN).catch(()=>setN({}))},[]);
  useEffect(()=>{if(el.current)el.current.scrollTop=m.y},[N]);
  const day={};for(const a of B.arc)for(const k of['l/'+a.learn,...a.terms.map(t=>'w/'+t),'g/'+a.old,'n/'+a.now])day[k]??=a.d;
  if(F.app)for(const d of B.idx)for(const k of['l/'+lesson(F.learn,d).id,...words(F.terms,d).map(w=>'w/'+w.id)])day[k]??=d;
  if(F.study)for(const d of B.idx)day['a/'+lesson(F.study,d).id]??=d;
  const A=kind==='game'&&F.study?F.study.map(a=>({k:'a/'+a.id,t:a.t,s:a.look,c:[a.f],x:[a.en,a.at,a.why].join()})):kind==='tech'?F.learn.map(l=>({k:'l/'+l.id,t:l.t,s:l.f,c:[l.f],x:l.p+(l.term||[]).join()})):kind==='word'?F.terms.map(w=>({k:'w/'+w.id,t:w.t,s:w.en,c:[CAT[w.g],w.set].filter(Boolean),x:[w.d,w.bad,w.see,w.no[0]].join()})):[...Object.values(N||{}).map(g=>({k:'n/'+g.app,...meta(g,'요즘')})),...B.games.map(g=>({k:'g/'+g.id,...meta(g,'과거')}))];
  const cnt=c=>A.filter(x=>x.c.includes(c)).length,cats=[...new Set(A.flatMap(x=>x.c))].sort((a,b)=>('요즘과거'.includes(b)-'요즘과거'.includes(a))||cnt(b)-cnt(a)),q=z(m.q);
  let r=A.filter(x=>(m.all||day[x.k])&&(!m.f||x.c.includes(m.f))&&(!q||z([x.t,x.s,x.x,...x.c].join()).includes(q)));if(!m.all)r=r.sort((a,b)=>day[b.k].localeCompare(day[a.k]));
  return html`<main class="pad list2" ref=${el} onScroll=${e=>{m.y=e.target.scrollTop}}><div class="back"><button type="button" onClick=${()=>go(kind==='game'?'game':'learn')}>${I(BACK,20,2.2)}오늘</button></div><h1 class="h">${kind==='game'&&F.study?'앱':KINDS[kind]} 목록</h1>
  <${Seg} o=${['나온 것 '+A.filter(x=>day[x.k]).length,'전체 '+A.length]} i=${m.all} set=${i=>set({all:i})}/><input type="search" aria-label=${KINDS[kind]+' 찾기'} placeholder="이름이나 느낌으로 찾기" value=${m.q} onInput=${e=>set({q:e.target.value})}/>
  <div class="filt">${['',...cats].map(c=>html`<button type="button" key=${c} aria-pressed=${m.f===c} onClick=${()=>set({f:c})}>${c||'모두'}</button>`)}</div>
  ${r.length?r.map(x=>html`<button type="button" key=${x.k} class="li" onClick=${()=>go('item',0,x.k)}>${x.im&&html`<${Pic} u=${small(src(x.im))}/>`}<span><b>${x.t}</b><small>${x.s}</small></span>${day[x.k]&&html`<em>${md(day[x.k])}</em>`}</button>`):html`<p class="none">${kind==='game'&&!N&&!F.study?'불러오는 중':m.all||q||m.f?'맞는 것이 없음':'아직 없음'}</p>`}</main>`}
export function Item({arg,B,F,D,go}){
  const[c,...r]=arg.split('/'),id=r.join('/'),[N,setN]=useState(null),kind={l:'tech',w:'word'}[c]||'game';useEffect(()=>{if(c==='n')J('data/now.json').then(n=>setN(n[id]||0)).catch(()=>setN(0))},[]);
  const bk=()=>go('list',0,kind),bar=html`<div class="back"><button type="button" onClick=${bk}>${I(BACK,20,2.2)}목록</button></div>`,btn=html`<button type="button" class="wide" onClick=${bk}>목록으로</button>`,by=a=>a.find(x=>x.id===id),x=c==='l'?by(F.all):c==='w'?by(F.aw):c==='g'?by(B.games):c==='a'?by(F.apps):N;
  useCtx(kind==='game'?'game':'learn',(x?'i':'x')+arg,x?.t||'글',x||{},x?asks[c==='l'?'tech':c==='w'?'word':c==='a'?'study':'game'](x):['여기서는 뭘 볼 수 있어?']);
  if(!x)return html`<main class="pad">${bar}<p class="none">${c==='n'&&N===null?'불러오는 중':'찾을 수 없음'}</p></main>`;
  if(c==='a')return html`<${StudyView} a=${x} D=${D} bar=${bar} end=${btn}/>`;
  if(kind==='game')return html`<${GameView} g=${x} D=${D} bar=${bar} end=${btn}/>`;
  return html`<main class="pad learn">${bar}${c==='l'?html`<div class="tech"><${Tech} D=${D} L=${x} all=${F.all} solo=${1}/></div>`:html`<div class="only"><${Word} w=${x} d=${D.date}/><${Quiz} l=${ask(x)}/></div>`}${btn}</main>`}
