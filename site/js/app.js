import{html,render,useState,useEffect,useRef,useCallback,useMemo}from'../lib/preact.js';
import{Art,line,NAME}from'./art.js';import{Viz}from'./viz.js';import{Demo}from'./demo.js';import{List,Item,KINDS}from'./list.js';import{quiet,over}from'./splash.js';
import{asks}from'./ask.js';import{Chat,Fab,AskBtn,useCtx}from'./chat.js';import{store,set,FIELD,STUDY,START,sub,today,MIN,doneOf,finish,isSaved,save,note,task,streak,answer,dueList,add}from'./store.js';
export const I=(d,s=22,w=2)=>html`<svg aria-hidden="true" width=${s} height=${s} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=${w} stroke-linecap="round" stroke-linejoin="round"><path d=${d}/></svg>`;
const GEAR='M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M8 14.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5',AR='M5 12h14M13 6l6 6-6 6',OK='M5 12.5l4.5 4.5L19 7.5',OUT='M8 16L17 7M9 7h8v8',X='M6 6l12 12M18 6L6 18';
const NAV=[['home','오늘','M6 4v16M6 5h5M6 12h12M6 19h8'],['news','뉴스','M5 8.5h14v11.5H5zM7.5 4.5h9M8.5 12.5h7M8.5 16h4'],['repo','오픈소스','M12 4l2.5 5.2 5.7.8-4.1 4 1 5.7L12 17l-5.1 2.7 1-5.7-4.1-4 5.7-.8z'],['learn','지식','M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z'],['game','분석','M9 4.5h6V9h4.5v6H15v4.5H9V15H4.5V9H9z']];
const LEN=[4,2,2,6,6],ALL=LEN.reduce((a,b)=>a+b),TICK=[0,...LEN.map((_,i)=>LEN.slice(0,i+1).reduce((a,b)=>a+b))];
const G=[['kr','한국'],['world','세계'],['ai','AI']],dow=d=>'일월화수목금토'[new Date(d+'T00:00Z').getUTCDay()]+'요일',md=d=>+d.slice(5,7)+'.'+ +d.slice(8);
export const Seg=({o,i,set,cls=''})=>html`<div class=${'seg '+cls} style=${`--n:${o.length};--i:${i}`}><i/>${o.map((t,k)=>html`<button type="button" aria-pressed=${k===i} onClick=${()=>set(k)}>${t}</button>`)}</div>`;
const Mark=({x,cls=''})=>html`<button type="button" class=${'mark '+cls} aria-pressed=${isSaved(x.k)} aria-label=${isSaved(x.k)?'저장 취소':'저장'} onClick=${()=>save(x)}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill=${isSaved(x.k)?'currentColor':'none'} stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6.5 4h11v16.5L12 16.2 6.5 20.5z"/></svg></button>`;
export const src=i=>typeof i==='string'?i:i.u,small=u=>u.replace('.1920x1080.','.600x338.');

const lv=d=>Math.min(4,Object.keys(doneOf(d)).length);
// 잔디: 최근 18주. 네 가지 중 몇 가지를 봤는지에 따라 진해진다.
function Grass({cur}){const w=18,off=new Date(cur+'T00:00Z').getUTCDay(),st=add(cur,-(w-1)*7-off),C=Array.from({length:w*7},(_,i)=>add(st,i)),n=C.filter(d=>lv(d)).length;let last='';
  return html`<div class="grass" role="img" aria-label=${`최근 ${w}주 중 ${n}일 봄`}><div class="mon">${Array.from({length:w},(_,i)=>{const m=C[i*7+6].slice(5,7),t=m!==last&&i<w-1;last=m;return html`<span>${t?+m+'월':''}</span>`})}</div><div class="cells2">${C.map(d=>html`<u class=${d>cur?'fu':'g'+lv(d)+(d===cur?' now':'')}/>`)}</div></div>`}
export function Pic({u,big,eager}){const s=small(u),[on,setOn]=useState(false),[full,setFull]=useState(false),el=useRef();useEffect(()=>{if(el.current?.complete&&el.current.naturalWidth)setOn(true)},[]);
  useEffect(()=>{if(!big||!on||s===u||full)return;let ok=true;const i=new Image();i.src=u;i.decode().then(()=>ok&&setFull(true)).catch(()=>{});return()=>{ok=false}},[big,on]);
  return html`<span class=${'pic2 '+(on?'on':'')}><img ref=${el} src=${full?u:s} alt="" decoding="async" loading=${eager?'eager':'lazy'} fetchpriority=${eager?'high':'auto'} onLoad=${()=>setOn(true)} onError=${()=>setOn(true)}/></span>`}
function Home({D,L,O,A,W,go,open,setup}){
  useCtx('home','home'+D.date+L.id+(A?.id||''),'오늘',{날짜:D.date,뉴스:D.news.map(n=>[n.t,n.p]),오픈소스:D.repos.map(r=>[r.n,r.d]),지식:[L.t,L.p],분석:A?[A.t,A.look]:[O.t,D.now?.t]},asks.home(D,L,A||O));
  const dn=doneOf(D.date),cur=Object.keys(MIN).find(k=>!dn[k]),used=Object.keys(MIN).reduce((a,k)=>a+(dn[k]?MIN[k]:0),0),m=D.market?.krw,l=m&&line(m,146,246,28,76),t=g=>D.news.find(n=>n.g===g)?.t||'',ck=k=>dn[k]&&I(OK,17,3),top=D.repos[0];
  return html`<main class="home">
  <header><h1>${md(D.date)} <span>${dow(D.date)}</span></h1><div class="when"><button type="button" onClick=${open} aria-label="기록 열기"><i class="wk">${Array.from({length:7},(_,k)=>html`<u class=${'g'+lv(add(D.date,k-6))}/>`)}</i>기록</button><button type="button" class="gear" onClick=${setup} aria-label="설정">${I(GEAR,22,1.8)}</button></div></header>
  <div class="day"><div class="ruler" aria-hidden="true"><svg viewBox=${`0 0 44 ${ALL*4}`} preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" d=${Array.from({length:ALL*4+1},(_,i)=>`M${i%4?32:24} ${i}H40`).join('')}/></svg>${TICK.map(n=>html`<span style=${`top:${n/ALL*100}%`}>${n}</span>`)}<i style=${`height:${used/ALL*100}%`}/></div>
  <div class="blocks">
    <button type="button" class="b blue" style="flex-grow:4" onClick=${()=>go('news',0)}>${l&&html`<svg class="spark" aria-hidden="true" viewBox="0 0 322 164" preserveAspectRatio="xMaxYMin meet"><defs><linearGradient id="fh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4C60FF"/><stop offset="1" stop-color="#2036F5"/></linearGradient></defs><path d=${l.d+'L246 112L146 112Z'} fill="url(#fh)"/><path class="draw" pathLength="1" d=${l.d} fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><circle cx="246" cy=${l.Y(m.p.at(-1))} r="4.5" fill="#fff"/></svg>`}
      <span class="lb"><b>뉴스</b>${l&&html`<small>원/달러 ${m.last.toLocaleString('en-US')}</small>`}${dn.news?ck('news'):cur==='news'&&html`<u>${I(AR,18,2.4)}</u>`}</span><strong>${t('kr')}</strong></button>
    <button type="button" class="b tint" style="flex-grow:2" onClick=${()=>go('news',6)}><svg class="pic" aria-hidden="true" viewBox="0 0 110 76"><rect x="14" y="8" width="120" height="96" rx="8" fill="#2036F5"/><path d="M44 22h28v70H44zM75 22h28v70H75z" fill="#0C0E16"/><path d="M24 22h14v14H24zM24 40h14v14H24zM24 58h14v14H24z" fill="#AEB8FF"/><path d="M44 36h59M44 50h59M44 64h59M58 22v54M89 22v54" stroke="#3A4056"/></svg><span class="lb"><b>AI</b>${ck('news')}</span><strong class="s">${t('ai')}</strong></button>
    <button type="button" class="b gray" style="flex-grow:2" onClick=${()=>go('repo')}><svg class="pic bars" aria-hidden="true" viewBox="0 0 92 46">${D.repos.map((r,i)=>{const h=Math.max(4,r.w/top.w*46);return html`<rect x=${i*9.4} y=${46-h} width="6" height=${h} rx="2" fill=${i?'#B4B9CC':'#2036F5'}/>`})}</svg><span class="lb"><b>오픈소스</b><small>${top.n}</small>${ck('repo')}</span><strong class="s">${top.d}</strong></button>
    <button type="button" class="b gray" style="flex-grow:6" onClick=${()=>go('learn')}><svg class="pic cellp" aria-hidden="true" viewBox="0 0 150 122" preserveAspectRatio="xMaxYMid slice">${Array.from({length:63},(_,n)=>html`<rect x=${n%9*18} y=${(n/9|0)*18-4} width="15" height="15" rx="4" fill=${n%9%8===0?'#2036F5':n%9===1?'#8E9BFF':'#DFE1E8'}/>`)}</svg><span class="lb"><b>지식</b>${ck('learn')}</span><strong>${L.t}<small class="wl">${words(W,D.date,D.terms).map(w=>w.t.replace(/\(.*/,'')).join(', ')}</small></strong></button>
    <button type="button" class="b ink" style="flex-grow:6" onClick=${()=>go('game')}>${!A&&html`<span class="cover"><${Pic} u=${src((D.now?.img||O.img)[0])} eager=${1}/></span>`}<span class="lb"><b>분석</b>${A&&html`<small>${A.t}</small>`}${ck('game')}</span><strong class=${A?'':'two1'}>${A?A.look:html`<span>${O.t}</span>${D.now&&html`<span>${D.now.t}</span>`}`}</strong></button>
  </div></div></main>`}

// 뉴스 카드: 사진이 있으면 사진이 위, 없으면 그래픽이 위. 한 장에 다 들어가도록 넘치면 글자를 줄이고(t1, t2) 그래도 넘치면 카드 안에서 내려 본다.
function Card({n,D}){const el=useRef(),[bad,setBad]=useState(false),im=!bad&&n.im,A=html`<${Art} a=${n.a} m=${D.market} t=${n.t}/>`,
  top=html`<div class="ch"><b>${n.c}</b><${Mark} x=${{k:D.date+n.t,t:n.t,u:n.src[0][1],d:D.date}}/></div>`,num=n.f&&html`<div class=${'fig '+(/[가-힣]/.test(n.f)?'ko ':'')+(n.f.length>7?'long':'')}>${n.f}</div><div class="sub">${n.s}</div>`;
  useEffect(()=>{const b=el.current,fit=()=>{for(let i=0;i<3;i++){b.className='body'+(i?' t'+i:'');if(b.scrollHeight<=b.clientHeight+1)break}};fit();let w=0,h=0;const o=new ResizeObserver(()=>{if(b.clientWidth===w&&b.clientHeight===h)return;w=b.clientWidth;h=b.clientHeight;fit()});o.observe(b);document.fonts?.ready.then(()=>el.current&&fit());return()=>o.disconnect()},[bad]);
  return html`<div class="body" ref=${el}>${im?html`<div class="hero"><img src=${im.u} alt=${'자료 사진: '+im.at} decoding="async" onError=${()=>setBad(true)}/>${top}<div class="hb">${num}</div><a class="cr" href=${im.pg} target="_blank" rel="noreferrer" aria-label=${`자료 사진: ${im.at}. ${im.by}, ${im.lic}`}>자료 사진 ${im.lic}, ${im.by}</a></div>`:html`${top}${num}<div class="pic">${A}</div>`}
    <div class="tx"><h2>${n.t}</h2>${n.p&&html`<p>${n.p}</p>`}</div>${n.w&&html`<div class="why"><small>그래서</small>${n.w}</div>`}${n.e&&html`<div class="why wd"><small>${n.e[0]}</small>${n.e[1]}</div>`}
    </div>`}
function News({D,at,go}){
  const N=D.news,[p,setP]=useState(Math.min(at||0,N.length-1)),tr=useRef(),dr=useRef({});
  const to=n=>{if(n>=N.length){finish(D.date,'news');go('repo')}else if(n>=0)setP(n)};
  const mv=d=>{tr.current.style.transition='none';tr.current.style.transform=`translateX(calc(${-p}*(var(--cw) + 10px) + ${d}px))`};
  const down=e=>{if(e.target.closest('button,a'))return;dr.current={x:e.clientX,on:1,d:0}},move=e=>{const r=dr.current;if(!r.on)return;const d=e.clientX-r.x;if(!r.d&&Math.abs(d)<8)return;if(!r.d)try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}r.d=d;mv(d)},up=()=>{const r=dr.current;if(!r.on)return;dr.current={};tr.current.style.transition='';const n=r.d<-50?p+1:r.d>50?p-1:p;tr.current.style.transform=`translateX(calc(${-Math.max(0,Math.min(N.length-1,n))}*(var(--cw) + 10px)))`;if(n!==p)to(n)};
  useEffect(()=>{const k=e=>{if(e.key==='ArrowRight')to(p+1);if(e.key==='ArrowLeft')to(p-1)};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)});
  const s=N[p].src;useCtx('news','n'+D.date+N[p].t,N[p].t,{...N[p],출처:s,날짜:D.date},asks.news(N[p]));
  return html`<main class="news"><div class="tabs">${G.map(([g,l],i)=>html`<button type="button" aria-pressed=${N[p].g===g} onClick=${()=>setP(i*3)}><span>${[0,1,2].map(k=>html`<i class=${i*3+k<=p?'on':''}/>`)}</span>${l}</button>`)}</div>
  <div class="rail" onPointerDown=${down} onPointerMove=${move} onPointerUp=${up} onPointerCancel=${up}><div class="track" ref=${tr} style=${`transform:translateX(calc(${-p}*(var(--cw) + 10px)))`}>
  ${N.map((n,i)=>html`<article class=${`card ${n.g} ${n.im?'ph':n.f||n.p?'':'plain'}`} aria-hidden=${i!==p} inert=${i!==p}>${Math.abs(i-p)<2&&html`<${Card} n=${n} D=${D}/>`}</article>`)}</div></div>
  <div class="act"><button type="button" class="rd" aria-label="이전" disabled=${!p} onClick=${()=>to(p-1)}>${I('M14.5 5.5L8 12l6.5 6.5')}</button><span class="srcs">${s.map(x=>html`<a href=${x[1]} target="_blank" rel="noreferrer">${x[0]}${I(OUT,15,2.2)}</a>`)}</span><button type="button" class="pill" onClick=${()=>to(p+1)}>${p<N.length-1?'다음':'오픈소스'}${I(AR,18,2.2)}</button></div></main>`}

const Av=({r,s})=>html`<img class="av" src=${`https://github.com/${r.o}.png?size=120`} width=${s} height=${s} alt="" loading="lazy"/>`;
function Repo({D,go}){
  const[m,setM]=useState(0),[at,setAt]=useState(null),[open,setOpen]=useState(false),pct=r=>r.w/r.tot,ord=[...D.repos].sort((a,b)=>m?pct(b)-pct(a):b.w-a.w),ps=r=>Math.max(1,Math.round(pct(r)*100))+'%',R=at??D.repos[0],k='gh:'+R.o+'/'+R.n;useCtx('repo',open?k:'gh'+D.date,open?R.n:'오픈소스 Top 10',open?{저장소:R.o+'/'+R.n,설명:R.d,이번주별:R.w,전체별:R.tot,언어:R.lang}:D.repos.map(r=>[r.o+'/'+r.n,r.d,r.w]),open?asks.repo(R):asks.repos(D.repos));
  return html`<main class="pad"><h1 class="h">오픈소스 Top 10</h1><${Seg} o=${['많이 늘어난','새로 뜬']} i=${m} set=${setM}/><div class="cap">${m?'전체 별 중 이번 주 비율':'7일간 늘어난 별'}</div>
  <div class="rank" style=${`height:${D.repos.length*64+20}px`}>${D.repos.map(r=>{const i=ord.indexOf(r);return html`<button type="button" class=${i?'':'top'} style=${`transform:translateY(${i?18+i*64:0}px);transition-delay:${i*18}ms`} onClick=${()=>{setAt(r);setOpen(true)}}><span class="n">${i+1}${!m&&r.mv?html`<small class=${r.mv==='new'?'new':r.mv>0?'up':'dn'}>${r.mv==='new'?'NEW':(r.mv>0?'▲':'▼')+Math.abs(r.mv)}</small>`:''}</span><${Av} r=${r} s=${42}/><span class="t"><b>${r.n}</b><small>${r.d}</small></span><strong>${m?ps(r):'+'+r.w.toLocaleString('en-US')}</strong></button>`})}</div>
  <button type="button" class="wide" onClick=${()=>{finish(D.date,'repo');go('learn')}}>지식으로${I(AR,18,2.2)}</button></main>
  <${Sheet} open=${open} close=${()=>setOpen(false)} label="저장소 정보"><div class="rh"><${Av} r=${R} s=${60}/><div><h2>${R.n}</h2><small>${R.o}</small></div></div><p class="lead">${R.d}</p><${AskBtn} cls="inl" label="AI에게 물어보기"/>${R.game&&html`<p class="tag">게임 개발에 써볼 만함</p>`}<div class="split"><i style=${`width:${pct(R)*100}%`}/><i/></div><div class="nums"><div class="bl"><b>+${R.w.toLocaleString('en-US')}</b>이번 주</div><div><b>${R.tot.toLocaleString('en-US')}</b>전체 별</div><div><b>${R.lang||'-'}</b>언어</div></div><div class="two"><button type="button" onClick=${()=>save({k,t:R.n,s:R.d,u:'https://github.com/'+R.o+'/'+R.n,d:D.date})}>${isSaved(k)?'저장됨':'저장'}</button><a href=${'https://github.com/'+R.o+'/'+R.n} target="_blank" rel="noreferrer">GitHub에서 보기</a></div><//>`}
function Sheet({open,close,label,children}){useEffect(()=>{if(!open)return;const k=e=>e.key==='Escape'&&close();addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[open]);
  return html`<div class=${'dim '+(open?'on':'')} onClick=${close}/><section class=${'sheet '+(open?'on':'')} role="dialog" aria-label=${label} aria-hidden=${!open} inert=${!open}><button type="button" class="x" aria-label="닫기" onClick=${close}>${I(X)}</button>${children}</section>`}

export function Quiz({l,review}){const[a,setA]=useState(null),ord=useRef([0,1,2].sort((x,y)=>{const h=n=>{let s=7;for(const c of l.id+l.o[n])s=(s*33+c.charCodeAt(0))>>>0;return s};return h(x)-h(y)})).current;
  return html`<div class="quiz">${review&&html`<small>${l.t}</small>`}<h2>${l.q}</h2>${ord.map(i=>html`<button type="button" class=${a===null?'':i===l.a?'ok':i===a?'no':''} disabled=${a!==null&&a!==i} onClick=${()=>{if(a!==null)return;setA(i);answer(l.id,i===l.a)}}><span>${l.o[i]}</span>${a!==null&&(i===l.a?'정답':i===a?'오답':'')}</button>`)}${a!==null&&html`<p>${l.why}</p>`}</div>`}
// 보이는 곳을 먼저 그리고 나머지는 바로 다음에 그린다.
function Later({children}){const[on,setOn]=useState(false);useEffect(()=>{let b;const a=requestAnimationFrame(()=>{b=setTimeout(()=>setOn(true),90)});return()=>{cancelAnimationFrame(a);clearTimeout(b)}},[]);return on?children:null}
const Sec=({t,children})=>html`<section class="sec"><h2>${t}</h2>${children}</section>`;
const Pts=({v})=>html`<ol class="pts">${v.map(([t,d],i)=>html`<li><i>${i+1}</i><b>${t}</b><span>${d}</span></li>`)}</ol>`;
function Iv({v}){const[o,setO]=useState(false);return html`<div class="iv"><b>${v[0]}</b>${o?html`<p>${v[1]}</p>`:html`<button type="button" onClick=${()=>setO(true)}>답 보기</button>`}</div>`}
export function Tech({D,L,all,next,solo}){const due=useMemo(()=>dueList().filter(id=>id!==L.id&&!id.startsWith('t:')).map(id=>all.find(l=>l.id===id)).filter(Boolean).slice(0,3),[all.length]);useCtx('learn','l'+L.id,L.t,L,asks.tech(L));
  return html`<div class="rowh"><small>${L.f}</small><${Mark} x=${{k:'l:'+L.id,t:L.t,s:L.f,l:L.id,d:D.date}}/></div><h1 class="h xl">${L.t}</h1><p class="lead2">${L.p}</p><${Viz} key=${L.id} v=${L.viz}/>
  ${L.how&&html`<${Later}><div class="in"><${Sec} t="작동 원리"><ol class="steps">${L.how.map((x,i)=>html`<li><i>${i+1}</i>${x}</li>`)}</ol><//>
  ${L.say&&html`<${Sec} t="AI에게 시키기"><${Say} w=${{bad:L.say[0],good:L.say[1]}}/><//>`}
  ${L.chk&&html`<${Sec} t="확인하기"><p>${L.chk}</p><//>`}
  <${Sec} t="핵심 용어"><dl class="terms">${L.term.map(([t,d])=>html`<dt>${t}</dt><dd>${d}</dd>`)}</dl><//>
  ${L.code&&html`<${Sec} t="코드로 보기"><pre class="src" tabindex="0">${L.code}</pre><//>`}
  <${Sec} t=${L.k?'어디에 쓰나':'게임에서는'}><p>${L.use}</p><//>
  ${L.yes&&html`<${Sec} t="언제 쓸까"><div class="yn"><p><small>쓸 때</small>${L.yes}</p><p class="n"><small>피할 때</small>${L.no}</p></div><//>`}
  <${Sec} t="자주 하는 실수"><ul>${L.mis.map(x=>html`<li class="warn">${x}</li>`)}</ul><//>
  ${L.iv&&html`<${Sec} t="면접에서 묻는다면"><${Iv} key=${L.id} v=${L.iv}/><//>`}</div><//>`||html`<p class="use"><b>게임에서는</b> ${L.use}</p>`}
  <${Quiz} key=${'q'+L.id} l=${L}/>${!solo&&due.length>0&&html`<h3>다시 풀기</h3>${due.map(l=>html`<${Quiz} key=${l.id} l=${l} review=${1}/>`)}`}${!solo&&html`<button type="button" class="wide" onClick=${next}>용어 3개 보기${I(AR,18,2.2)}</button>`}`}

// 하루 3개: 그래픽, 움직임, 코드에서 하나씩.
export const CAT={G:'그래픽',M:'움직임',C:'코드와 시스템',U:'화면',D:'데이터와 서버',S:'출시와 운영',E:'코드 작성',N:'서버와 성능',W:'함께 일하기',X:'글자',Y:'색',Z:'배치와 부품'};
const nth=(a,d)=>{const n=Math.round((Date.parse(d)-Date.parse('2026-12-30'))/864e5);return a[((n%a.length)+a.length)%a.length]};
// 다른 분야는 날짜로 그날의 글을 고른다. 게임 개발 분야는 수집기가 정해 둔 것을 쓴다.
export const lesson=(A,d)=>nth(A,d);
// 고른 분야의 기술 글과 용어. 아직 못 받았으면 null 이고, 그동안은 게임 개발 분야를 보여 준다.
let dev=[];const pack=(B,f)=>{const m=B.app?.more;if(f==='app')return B.app?.learn?B.app:null;if(f==='dev'){if(!m?.dev||B.learn.length<9)return null;if(dev[0]!==B.learn)dev=[B.learn,{learn:B.learn.filter(l=>m.dev.use[l.id]).map(l=>({...l,k:'dev',use:m.dev.use[l.id]})),terms:m.dev.terms}];return dev[1]}return m?.[f]};
export const words=(W,d,ids)=>{const r=(ids||[]).map(i=>W.find(w=>w.id===i)).filter(Boolean);if(r.length)return r;if(W[0]?.k)return[...new Set(W.map(w=>w.g))].map(g=>nth(W.filter(w=>w.g===g),d));const n=Math.round((Date.parse(d)-Date.parse('2026-12-29'))/864e5);return['G','M','C'].map(g=>{const a=W.filter(w=>w.g===g);return a[((n%a.length)+a.length)%a.length]})};
export const ask=w=>({id:'t:'+w.id,t:'용어',q:`“${w.d}” 무엇일까?`,o:[w.t,...w.alt],a:0,why:`${w.t}(${w.en}). ${w.see}`});
function Copy({t}){const[ok,setOk]=useState(false);return html`<button type="button" class="copy" onClick=${async()=>{try{await navigator.clipboard.writeText(t);setOk(true);setTimeout(()=>setOk(false),1600)}catch{}}}>${ok?'복사됨':'복사'}</button>`}
const Say=({w})=>html`<div class="say"><p class="bad"><small>막연한 말</small>${w.bad}</p><div class="good"><div><small>AI에게 정확히</small><${Copy} t=${w.good}/></div><p>${w.good}</p></div></div>`;
export function Word({w,d}){return html`<article class="word"><div class="rowh"><small>${CAT[w.g]}</small><${Mark} x=${{k:'w:'+w.id,t:w.t,s:w.en,w:w.id,d}}/></div><h2>${w.t}<small>${w.en}</small></h2><${Demo} d=${w.demo}/><p class="def">${w.d}</p><p class="see"><b>알아보는 법</b> ${w.see}</p>
  <${Say} w=${w}/>
  <p class="lab">조절 값</p><div class="chips">${w.knob.map(k=>html`<span>${k}</span>`)}</div><p class="lab">헷갈리는 말</p><p class="see"><b>${w.no[0]}</b>${' '}${w.no[1]}</p></article>`}
function Words({D,W,aw,go}){const T=words(W,D.date,D.terms);useCtx('learn','w'+D.date,'오늘의 용어',T,asks.words(T));const due=useMemo(()=>dueList().filter(i=>i.startsWith('t:')).map(i=>aw.find(w=>'t:'+w.id===i)).filter(w=>w&&!T.some(x=>x.id===w.id)).slice(0,3),[aw.length]);
  return html`${T.slice(0,1).map(w=>html`<${Word} key=${w.id} w=${w} d=${D.date}/>`)}<${Later}>${T.slice(1).map(w=>html`<${Word} key=${w.id} w=${w} d=${D.date}/>`)}<h3>확인</h3>${T.map(w=>html`<${Quiz} key=${'q'+w.id} l=${ask(w)}/>`)}${due.length>0&&html`<h3>다시 풀기</h3>${due.map(w=>html`<${Quiz} key=${'d'+w.id} l=${ask(w)}/>`)}`}
  <button type="button" class="wide" onClick=${()=>{finish(D.date,'learn');go('game')}}>분석으로${I(AR,18,2.2)}</button><//>`}
const ListBtn=({on})=>html`<button type="button" class="lbtn" onClick=${on}>${I('M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',19,2.2)}목록</button>`;
let learnTab=0;
function Learn({D,L,all,W,aw,go}){const[t,setT]=useState(learnTab),el=useRef(),to=n=>{learnTab=n;setT(n);el.current?.scrollTo(0,0)};
  return html`<main class="pad learn" ref=${el}><div class="bar"><${Seg} o=${['기술','용어 3개']} i=${t} set=${to}/><${ListBtn} on=${()=>go('list',0,t?'word':'tech')}/></div>${t?html`<${Words} D=${D} W=${W} aw=${aw} go=${go}/>`:html`<div class="tech"><${Tech} D=${D} L=${L} all=${all} next=${()=>to(1)}/></div>`}</main>`}

function Shots({g,zoom}){const[i,setI]=useState(0),el=useRef();
  return html`<div class="shots" ref=${el} onScroll=${e=>{const n=Math.round(e.target.scrollLeft/e.target.clientWidth);if(n!==i)setI(n)}}>${g.img.map((x,k)=>html`<button type="button" aria-label=${`${g.t} 화면 ${k+1} 크게 보기`} onClick=${()=>zoom(k)}><${Pic} u=${src(x)} big=${k===i} eager=${k<2}/></button>`)}</div>
  <div class="thumbs">${g.img.map((x,k)=>html`<button type="button" aria-label=${`화면 ${k+1}`} aria-pressed=${k===i} onClick=${()=>el.current.scrollTo({left:k*el.current.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}><${Pic} u=${small(src(x))}/></button>`)}</div>`}
function Zoom({g,at,close}){const[i,setI]=useState(at),n=g.img.length,[wide,setWide]=useState(true);useEffect(()=>{const k=e=>{if(e.key==='Escape')close();if(e.key==='ArrowRight')setI(x=>(x+1)%n);if(e.key==='ArrowLeft')setI(x=>(x+n-1)%n)};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[]);
  return html`<div class="zoom" role="dialog" aria-label="크게 보기"><img src=${src(g.img[i])} alt="" class=${wide?'':'tall'} onLoad=${e=>setWide(e.target.naturalWidth>=e.target.naturalHeight)} onClick=${()=>setI((i+1)%n)}/><button type="button" class="x" aria-label="닫기" onClick=${close}>${I(X)}</button><span>${i+1}/${n}</span></div>`}
export function GameView({g,D,bar,end}){const[z,setZ]=useState(null),k='g:'+(g.id||g.app),pc=g.pos>0;useCtx('game',k,g.t,g,asks.game(g));
  return html`<main class="game" key=${k}><div class="stage">${bar}<${Shots} key=${k} g=${g} zoom=${setZ}/><div class="gt"><div><h1>${g.t}</h1><small>${[g.en&&g.en!==g.t?g.en:'',g.y].filter(Boolean).join(', ')}</small></div><${Mark} x=${{k,t:g.t,s:String(g.y),i:g.id?'g/'+g.id:'n/'+g.app,d:D.date}}/></div></div>
  ${pc&&html`<div class="nums gs"><div class="bl"><b>${g.pos}%</b>긍정 평가</div><div><b>${g.rev.toLocaleString('en-US')}</b>스팀 리뷰</div><div><b>${g.y}</b>출시</div></div>`}
  <div class="gb"><div class="chips">${(g.gen||[]).slice(0,3).map(x=>html`<span class="g">${x}</span>`)}${(g.tag||[]).map(x=>html`<span>${x}</span>`)}${g.dif&&html`<span>구현 난이도 ${g.dif[0]}</span>`}</div>
  <p class="lead">${g.p}</p><dl><dt>만든 곳</dt><dd>${g.by}</dd>${g.team&&html`<dt>개발</dt><dd>${g.team}</dd>`}${g.why&&html`<dt>뜬 이유</dt><dd>${g.why}</dd>`}</dl>
  <div class="links">${g.app&&html`<a href=${'https://store.steampowered.com/app/'+g.app} target="_blank" rel="noreferrer">스팀${I(OUT,15,2.2)}</a>`}<a href=${'https://www.youtube.com/results?search_query='+encodeURIComponent((g.en||g.t)+' gameplay')} target="_blank" rel="noreferrer">플레이 영상${I(OUT,15,2.2)}</a></div>
  <${Later}>${g.sys&&html`<${Sec} t="기본 시스템"><ul>${g.sys.map(x=>html`<li>${x}</li>`)}</ul><//>`}
  ${g.loop&&html`<${Sec} t="코어 루프"><div class="loop">${g.loop.map((x,j)=>html`<div><b>${[30,5,1][j]}<small>${['초','분','시간'][j]}</small></b><span>${x}</span></div>`)}</div><//>`}
  ${g.core&&html`<${Sec} t="고유 시스템과 설계 의도"><${Pts} v=${g.core}/><//>`}
  ${g.con&&html`<${Sec} t="아쉬운 점"><ul>${[].concat(g.con).map(x=>html`<li class="warn">${x}</li>`)}</ul><//>`}
  ${g.from&&html`<${Sec} t="계보"><div class="tree2"><p><small>앞선 게임</small>${g.from}</p><i/><p class="me">${g.t}</p><i/><p><small>이어진 흐름</small>${g.to}</p></div><//>`}
  ${g.uni&&html`<${Sec} t="유니티로 만든다면"><${Pts} v=${g.uni}/>${g.dif&&html`<div class="yn" style="margin-top:16px"><p><small>난이도 ${g.dif[0]}</small>${g.dif.slice(3)}</p></div>`}<//>`}
  ${g.take&&html`<${Sec} t="내 게임에 가져올 것"><p>${g.take}</p><//>`}
  ${g.task&&html`<div class="mission"><h2>미니 과제</h2><p>${g.task}</p><button type="button" aria-pressed=${!!store().task?.[k]} onClick=${()=>task(k,g.t)}>${store().task?.[k]?html`${I(OK,18,2.6)}해봤음`:'해봤음으로 표시'}</button></div>`}<//></div>
  ${g.q&&html`<div class="think"><label for="note">${g.q}</label><textarea id="note" rows="2" placeholder="떠오른 생각" value=${store().note[k]?.v||''} onInput=${e=>note(k,g.t,e.target.value)}/></div>`}
  <div class="end">${end}</div></main>${z!==null&&html`<${Zoom} g=${g} at=${z} close=${()=>setZ(null)}/>`}`}
// 앱 뜯어보기: 확인한 사실과 해석을 나눠 보여 준다.
export function StudyView({a,D,bar,end}){const k='a:'+a.id;useCtx('game',k,a.t,a,asks.study(a));
  return html`<main class="pad learn study" key=${k}>${bar}<div class="rowh"><small>${a.f}, ${a.t}</small><${Mark} x=${{k,t:a.t,s:a.look,i:'a/'+a.id,d:D.date}}/></div><h1 class="h xl">${a.look}</h1><p class="lead2"><b>볼 곳</b> ${a.at}</p><${Viz} key=${k} v=${a.viz}/>
  <div class="in"><${Sec} t="작동 방식"><ol class="steps">${a.how.map((x,i)=>html`<li><i>${i+1}</i>${x}</li>`)}</ol><//>
  <${Sec} t="확인된 사실">${a.fact.map(x=>html`<p>${x}</p>`)}<div class="links">${a.src.map(([n,u])=>html`<a href=${u} target="_blank" rel="noreferrer">${n}${I(OUT,15,2.2)}</a>`)}</div><//>
  <${Sec} t="왜 통할까 (해석)"><p>${a.why}</p><//>
  <${Sec} t="아쉬운 점"><ul><li class="warn">${a.con}</li></ul><//>
  <${Sec} t="내 앱에 가져올 것"><p>${a.take}</p><//>
  <${Sec} t="AI에게 시키기"><${Say} w=${{bad:a.say[0],good:a.say[1]}}/><//></div>
  <div class="think"><label for="note">${a.q}</label><textarea id="note" rows="2" placeholder="떠오른 생각" value=${store().note[k]?.v||''} onInput=${e=>note(k,a.t,e.target.value)}/></div>${end}</main>`}
function Game({D,O,A,go}){if(A)return html`<${StudyView} a=${A} D=${D} bar=${html`<div class="bar solo"><b>${STUDY[store().study][0]}</b><${ListBtn} on=${()=>go('list',0,'game')}/></div>`} end=${html`<button type="button" class="wide" onClick=${()=>{finish(D.date,'game');go('home')}}>오늘 끝내기</button>`}/>`;return html`<${Games} D=${D} O=${O} go=${go}/>`}
function Games({D,O,go}){const list=[O,D.now].filter(Boolean),[i,setI]=useState(0),last=i===list.length-1;
  return html`<${GameView} key=${i} g=${list[i]} D=${D} bar=${html`<div class="bar"><${Seg} cls="glass" o=${list.map((x,j)=>j?'요즘':'과거')} i=${i} set=${setI}/><${ListBtn} on=${()=>go('list',0,'game')}/></div>`} end=${html`<button type="button" class="wide" onClick=${()=>{if(last){finish(D.date,'game');go('home')}else setI(i+1)}}>${last?'오늘 끝내기':'요즘 게임'}</button>`}/>`}

const Pick=({t,o,v,on})=>html`<h3 class="fh">${t}</h3><div class="opts">${Object.entries(o).map(([k,[n,d]])=>html`<button type="button" class="fld" aria-pressed=${v===k} onClick=${()=>on(k)}><span><b>${n}</b><small>${d}</small></span>${v===k&&I(OK,18,2.8)}</button>`)}</div>`;
// 처음 열었을 때: 관심사를 묻고, 추천 구성을 보여 준 뒤 그 자리에서 바꿀 수 있게 한다.
function Intro({done}){const[c,setC]=useState(null),el=useRef(),go=x=>{setC(x);el.current?.scrollTo(0,0)};
  return html`<main class="pad intro" ref=${el}>${c?html`<div class="back"><button type="button" onClick=${()=>go(null)}>${I('M14.5 5.5L8 12l6.5 6.5',20,2.2)}다시 고르기</button></div><h1 class="h xl">이렇게 준비했어요</h1><p class="lead2">뉴스와 오픈소스는 모두 함께 봅니다. 아래 두 가지는 다르게 골라도 됩니다.</p><div class="list set"><${Pick} t="지식에서 볼 것" o=${FIELD} v=${c.field} on=${k=>setC({...c,field:k})}/><${Pick} t="분석에서 볼 것" o=${STUDY} v=${c.study} on=${k=>setC({...c,study:k})}/></div><button type="button" class="wide" onClick=${()=>done(c)}>이대로 시작${I(AR,18,2.2)}</button><p class="fnote">나중에 홈의 설정에서 바꿀 수 있어요</p>`:html`<h1 class="h xl">요즘 뭘 하세요?</h1><p class="lead2">하루 20분, 관심사에 맞춰 보여 드릴게요.</p><div class="list set">${START.map(([t,field,study])=>html`<button type="button" class="fld" onClick=${()=>go({field,study})}><span><b>${t}</b></span>${I(AR,18,2.2)}</button>`)}</div>`}</main>`}
const Setup=({open,close})=>html`<${Sheet} open=${open} close=${close} label="설정"><h2 class="bh">설정</h2><div class="list set"><${Pick} t="지식에서 볼 것" o=${FIELD} v=${store().field} on=${k=>set({field:k})}/><${Pick} t="분석에서 볼 것" o=${STUDY} v=${store().study} on=${k=>set({study:k})}/><button type="button" class="again" onClick=${()=>{close();set({on:0})}}>처음 질문 다시 하기</button><p class="fnote">이 기기에만 저장됨</p></div><//>`;
function Box({open,close,idx,cur,pick,item}){const[t,setT]=useState(0),S=store(),n=streak(idx),N=Object.entries(S.note);
  return html`<${Sheet} open=${open} close=${close} label="기록"><h2 class="bh">기록</h2><${Grass} cur=${idx[0]}/><div class="nums gn"><div class="bl"><b>${n}일</b>연속</div><div><b>${Object.keys(S.done).length}일</b>읽은 날</div><div><b>${S.saved.length}개</b>저장</div></div><${Seg} o=${['지난 날','저장','메모']} i=${t} set=${setT}/><div class="list">
  ${t===0&&idx.slice(0,60).map(d=>html`<button type="button" aria-current=${d===cur} onClick=${()=>pick(d)}><b class="num">${md(d)}</b><span>${dow(d)}</span><span class="pips">${Object.keys(MIN).map(k=>html`<i class=${doneOf(d)[k]?'on':''}/>`)}</span></button>`)}
  ${t===1&&(S.saved.length?S.saved.map(x=>html`<div class="it"><div>${x.l||x.w||x.i?html`<button type="button" class="tl" onClick=${()=>item(x.i||(x.l?'l/'+x.l:'w/'+x.w))}>${x.t}</button>`:x.u?html`<a href=${x.u} target="_blank" rel="noreferrer">${x.t}</a>`:html`<b>${x.t}</b>`}<small>${[x.s,md(x.d)].filter(Boolean).join(', ')}</small></div><${Mark} x=${x}/></div>`):html`<p class="none">저장한 것이 없음</p>`)}
  ${t===2&&(N.length?N.map(([k,x])=>html`<div class="it"><div><small>${x.t}</small><p>${x.v}</p></div></div>`):html`<p class="none">적은 메모가 없음</p>`)}</div><//>`}

export const J=async u=>{const r=await fetch(u);if(!r.ok)throw Error(r.status);return r.json()};
// 분야별 자료: f- 는 지식, s- 는 분석. 처음에는 고른 것만 받고 나머지는 뒤에서 받아 합친다.
const PART=['f-app','f-dev','f-design','s-app','s-money'],parts=async ks=>{const[a,d,g,s,m]=await Promise.all(PART.map(k=>ks.includes(k)?J(`data/${k}.json`):null));return{...a,...(s&&{study:s}),more:{...(d&&{dev:d}),...(g&&{design:g}),...(m&&{money:m})}}},join=(a,b)=>a&&b?{...a,...b,more:{...a.more,...b.more}}:b||a;
const route=()=>{let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch{}const[s,...a]=h.split('/'),arg=a.join('/');if(s==='list'&&KINDS[arg]||s==='item'&&/^[lwgna]\/./.test(arg))return{s,arg,at:0};return{s:NAV.some(n=>n[0]===s)?s:'home',arg:'',at:0}};
function App(){
  const[,tick]=useState(0),[B,setB]=useState(null),[D,setD]=useState(null),[err,setErr]=useState(false),[pg,setPg]=useState(route),[box,setBox]=useState(false),[cfg,setCfg]=useState(false),last=useRef('');
  useEffect(()=>sub(()=>tick(x=>x+1)),[]);
  const libs=useRef(null),lib=()=>libs.current??=Promise.all([...['learn','games','terms'].map(f=>J(`data/${f}.json`)),parts(PART)]).then(([learn,games,terms,app])=>setB(b=>({...b,learn,games,terms,app,full:1}))).catch(()=>{libs.current=null});
  const load=useCallback(async()=>{try{const[h,app]=await Promise.all([J('data/home.json'),parts(['f-'+store().field,'s-'+store().study]).catch(()=>null)]);if(store().field==='dev')await J('data/learn.json').then(l=>{h.learn=l}).catch(()=>{});new Image().src=small(src((h.day.now||h.games[0]).img[0]));await quiet;const v=h.idx[0]+h.day.ai;if(v!==last.current){last.current=v;libs.current=null;setB(b=>({...h,app:join(b?.app,app)}));setD(h.day)}setErr(false)}catch{setErr(true)}},[]);
  useEffect(()=>{over.then(()=>setTimeout(()=>lib(),900))},[]);
  useEffect(()=>{load();const v=()=>document.visibilityState==='visible'&&load(),h=()=>setPg(p=>{const r=route();return r.s===p.s&&r.arg===p.arg?p:r});document.addEventListener('visibilitychange',v);addEventListener('hashchange',h);return()=>{document.removeEventListener('visibilitychange',v);removeEventListener('hashchange',h)}},[]);
  const go=(s,at=0,arg='')=>{if(arg)lib();setPg({s,at,arg});const h='#'+s+(arg&&'/'+arg);if(location.hash!==h)location.hash=h};
  useEffect(()=>{if(!(B&&D||err))return;const go2=()=>requestAnimationFrame(()=>dispatchEvent(new Event('tick-ready'))),i=document.querySelector('.cover img');if(!i)return go2();const t=setTimeout(go2,700);i.decode().catch(()=>{}).then(()=>{clearTimeout(t);go2()})},[!!(B&&D),err]);
  if(!B||!D)return html`<div class="wait">${err?html`<b>불러오지 못함</b><button type="button" class="pill" onClick=${load}>다시 시도</button>`:html`<i/><i/><i/>`}</div>`;
  if(!store().on)return html`<${Intro} done=${c=>{lib();set({...c,on:1});go('home')}}/>`;
  const need=pg.arg&&!B.full;if(need)lib();
  const fk=store().field,sk=store().study,mo=B.app?.more,ap=pack(B,fk),all=[...(ap?.learn||[]),...B.learn,...(B.app?.learn||[]),...(mo?.design?.learn||[])],aw=[...B.terms,...(B.app?.terms||[]),...(mo?.dev?.terms||[]),...(mo?.design?.terms||[])],study=sk==='app'?B.app?.study:mo?.[sk],A=study?lesson(study,D.date):null,F={study,apps:[...(B.app?.study||[]),...(mo?.money||[])],sn:STUDY[sk]?.[0],learn:ap?ap.learn:B.learn,terms:ap?ap.terms:B.terms,app:ap?fk:'',all,aw},L=ap?lesson(ap.learn,D.date):B.learn.find(l=>l.id===D.learn)||B.learn[0],O=B.games.find(g=>g.id===D.old)||B.games[0],P={home:Home,news:News,repo:Repo,learn:Learn,game:Game,list:List,item:Item}[pg.s],tab=pg.arg?(/^(game|[gna]\/)/.test(pg.arg)?'game':'learn'):pg.s;
  return html`${need?html`<main class="wait"><i/><i/><i/></main>`:html`<${P} key=${D.date+pg.s+pg.arg+(ap?fk:'')+(A?sk:'')} D=${D} L=${L} O=${O} A=${A} B=${B} F=${F} all=${all} W=${F.terms} aw=${aw} setup=${()=>{lib();setCfg(true)}} kind=${pg.arg} arg=${pg.arg} at=${pg.at} go=${go} open=${()=>setBox(true)}/>`}
  <nav aria-label="메뉴">${NAV.map(([s,l,d])=>html`<button type="button" aria-current=${s===tab?'page':'false'} onClick=${()=>go(s)}><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d=${d}/></svg>${l}</button>`)}</nav>
  <${Box} open=${box} close=${()=>setBox(false)} idx=${B.idx} cur=${D.date} pick=${async d=>{try{await lib();setD(await J(`data/days/${d}.json`));setBox(false);go('home')}catch{}}} item=${k=>{setBox(false);go('item',0,k)}}/><${Setup} open=${cfg} close=${()=>setCfg(false)}/><${Fab}/><${Chat}/>`}
export{md};
render(html`<${App}/>`,document.getElementById('app'));
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>document.addEventListener('visibilitychange',()=>document.visibilityState==='visible'&&r.update().catch(()=>{}))).catch(()=>{});
