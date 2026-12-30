import{html,useState}from'../lib/preact.js';
const COL={'#':'c1','o':'c2','!':'c3','.':'c0'};
const Seg=({o,i,set})=>html`<div class="seg dark" style=${`--n:${o.length};--i:${i}`}><i/>${o.map((t,k)=>html`<button type="button" aria-pressed=${k===i} onClick=${()=>set(k)}>${t}</button>`)}</div>`;
const Step=({i,n,set})=>html`<button type="button" class="step" onClick=${()=>set(i+1<n?i+1:0)}>${i+1<n?'다음 단계':'처음부터'}<span>${i+1}/${n}</span></button>`;
function Cache(){const[s,set]=useState(0);
  return html`<div class="vtop"><b>적 16마리의<br/>위치만 읽기</b><span class="vnum">${s?2:8}<small>줄</small></span></div>
  <div class="cells"><i class="band" style=${`height:${s?25:100}%`}/>${Array.from({length:128},(_,n)=>{const e=n>>3,f=n&7,i=s?f*16+e:n;return html`<span class=${['c1','c2'][f]||'c0'} style=${`transform:translate(${i%16*100}%,${(i>>4)*100}%);transition-delay:${e*14}ms`}><u/></span>`})}</div>
  <div class="vsub"><span class="k c1">x</span><span class="k c2">y</span><span class="k c0">나머지</span><em>1만 마리면 <b>${s?'1,250':'5,000'}줄</b></em></div><${Seg} o=${['구조체 배열','배열 구조체']} i=${s} set=${set}/><code class="cap">${s?'float[] x, y, hp, …;':'struct Enemy { float x, y, hp, … }'}</code>`}
function Toggle({s:S}){const[i,set]=useState(0),s=S[i],rows=Math.max(...S.map(x=>x[3].length));
  return html`<div class="vtop"><b>${s[2]}</b><span class="vnum t">${s[1]}</span></div><div class="grid">${Array.from({length:rows*16},(_,n)=>html`<span class=${COL[s[3][n>>4]?.[n%16]||'.']} style=${`transition-delay:${n%16*12}ms`}/>`)}</div><${Seg} o=${S.map(x=>x[0])} i=${i} set=${set}/>`}
function Seq({a,b,m}){const[i,set]=useState(0);
  return html`<div class="lanes"><b>${a}</b><b>${b}</b></div><div class="seq">${m.map(([d,t,x],k)=>html`<div class=${`msg ${d?'back':''} ${k<=i?'on':''} ${k===i?'cur':''} ${/사라짐/.test(x)?'lost':''}`}><span>${t}</span><i/></div>`)}</div><p class="vdesc">${m[i][2]}</p><${Step} i=${i} n=${m.length} set=${set}/>`}
function Flow({n,s}){const[i,set]=useState(0),a=s[i][0];
  return html`<ol class="flow">${n.map((x,k)=>html`<li class=${k===a?'cur':k<a?'on':''}><b>${x}</b>${k===a&&html`<span>${s[i][1]}</span>`}</li>`)}</ol><${Step} i=${i} n=${s.length} set=${set}/>`}
function Code({s}){const[i,set]=useState(0);return html`<pre class="code" tabindex="0">${s[i][1]}</pre><${Seg} o=${s.map(x=>x[0])} i=${i} set=${set}/>`}
function Tree({v,s}){const[i,set]=useState(0),P=[[157,24],[79,82],[235,82],[40,140],[118,140],[196,140],[274,140]],on=k=>s[i][0].includes(k);
  return html`<svg class="tree" viewBox="0 0 314 166" role="img" aria-label=${s[i][1]}>${v.slice(1).map((_,k)=>html`<line x1=${P[k+1][0]} y1=${P[k+1][1]} x2=${P[k>>1][0]} y2=${P[k>>1][1]} class=${on(k+1)&&on(k>>1)?'on':''}/>`)}${v.map((t,k)=>html`<g class=${on(k)?'on':''}><circle cx=${P[k][0]} cy=${P[k][1]} r="21"/><text x=${P[k][0]} y=${P[k][1]+6} text-anchor="middle">${t}</text></g>`)}</svg><p class="vdesc">${s[i][1]}</p><${Step} i=${i} n=${s.length} set=${set}/>`}
// 같은 화면의 전과 후
function Mock({s}){const[i,set]=useState(0);return html`<div class="mock" style=${s[i][1]}>${s[i][2].map(([t,c])=>html`<div style=${c}>${t}</div>`)}</div><${Seg} o=${s.map(x=>x[0])} i=${i} set=${set}/>`}
const F={n:n=>n,logn:n=>Math.ceil(Math.log2(n)),1:()=>1,n2:n=>n*n,nlogn:n=>n*Math.log2(n),'2n':n=>2**n};
const big=n=>n<1e4?Math.round(n).toLocaleString('ko-KR'):n<1e8?Math.round(n/1e4).toLocaleString('ko-KR')+'만':n<1e12?Math.round(n/1e8).toLocaleString('ko-KR')+'억':n<1e16?Math.round(n/1e12).toLocaleString('ko-KR')+'조':'셀 수 없음';
function Race({u,s}){const exp=s.some(x=>x[1]==='2n'),[v,set]=useState(exp?20:3),n=exp?v:Math.round(10**v),R=s.map(x=>F[x[1]](n)),mx=Math.max(...R);
  return html`<div class="vtop"><b>입력 개수</b><span class="vnum t">${big(n)}<small>개</small></span></div><input type="range" aria-label="입력 개수" min=${exp?5:1} max=${exp?50:6} step=${exp?1:.25} value=${v} onInput=${e=>set(+e.target.value)}/><div class="race">${s.map((x,i)=>html`<div><span>${x[0]}</span><b>${big(R[i])}</b><i style=${`width:${Math.max(.8,R[i]/mx*100)}%`} class=${R[i]===mx?'max':''}/></div>`)}</div><p class="vdesc">${u}</p>`}
export const Viz=({v})=>{const M={cache:Cache,toggle:Toggle,seq:Seq,flow:Flow,code:Code,tree:Tree,race:Race,mock:Mock}[v.k];return html`<section class="viz v-${v.k}"><${M} ...${v}/></section>`};
