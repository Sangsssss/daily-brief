// 요약 결과 검사. 숫자는 원문에 있는 것만 통과시킨다.
import{rd,nums}from'./lib.mjs';import{hasCountry}from'./map.mjs';import{GEN}from'./check-deep.mjs';
const LIM={c:5,f:10,s:24,t:26,p:110,w:56},over=n=>Math.ceil(n*1.2); // 20%까지는 넘어가 준다
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const KINDS=['fx','dots','map','bars','flow','chat','chip','cap','big'];
export function art(s){
  const[k,...r]=String(s||'big').replace(/\s*\([^)]*\)\s*$/,'').trim().split(':'),v=r.join(':').trim();
  const L=v.split('|').map(x=>x.trim()).filter(Boolean);
  if(k==='fx')return['krw','kospi','nasdaq'].includes(v)?{k,v}:null;
  if(k==='dots'){const m=/^(\d+(?:\.\d+)?)(?:>(\d+(?:\.\d+)?))?$/.exec(v);return m&&+m[1]>0&&+m[1]<=100?{k,a:+m[1],b:m[2]?+m[2]:0}:null}
  if(k==='map'){const m=/^([A-Z]{3})(?:@(-?[\d.]+),(-?[\d.]+)(?::(.{1,10}))?)?$/.exec(v);return m&&hasCountry(m[1])?{k,c:m[1],pt:m[2]?[+m[2],+m[3]]:null,l:m[4]||''}:null}
  if(k==='bars'){const b=L.map(x=>/^(.{1,10})=(-?[\d,.]+)(.{0,4})$/.exec(x)).map(m=>m&&[m[1],+m[2].replace(/,/g,''),m[2]+m[3]]);return b.length>1&&b.length<5&&b.every(x=>x&&x[1]>0)?{k,b}:null}
  if(k==='flow'){const b=v.split('>').map(x=>x.trim());return b.length>1&&b.length<5&&b.every(x=>x&&x.length<15)?{k,b}:null}
  if(k==='chat')return L.length>1&&L.length<5&&L.every(x=>x.length<18)?{k,b:L}:null;
  if(k==='cap')return v&&v.length<15?{k,v}:null;
  return k==='chip'||k==='big'?{k}:null}
// 영어 원문의 million, billion은 만, 억으로 바꿔 쓴 숫자도 받아 준다.
export const big=s=>[...s.matchAll(/(\d[\d,]*(?:\.\d+)?)[ -]?(thousand|million|billion|trillion)/gi)].flatMap(([,n,u])=>{const v=+n.replace(/,/g,'')*{thousand:1e3,million:1e6,billion:1e9,trillion:1e12}[u.toLowerCase()];return[1e3,1e4,1e8,1e12].map(d=>String(+(v/d).toFixed(4)))});
export function check(o,pend){
  const er=[],seen=new Set(),mk=nums(JSON.stringify(pend.market||{}));
  if(!o||!Array.isArray(o.n))return['n 배열이 없음'];
  o.n.forEach((x,i)=>{const at='n'+i,src=pend.items[x.i];if(!src)return er.push(`${at}: i=${x.i} 없음`);if(seen.has(x.i))er.push(`${at}: i 중복`);seen.add(x.i);
    for(const k in LIM){const v=x[k];if(typeof v!=='string'||!v.trim())er.push(`${at}.${k} 비어 있음`);else if(v.length>over(LIM[k]))er.push(`${at}.${k} ${v.length}자, 최대 ${LIM[k]}`)}
    for(const k of['t','p','w'])if(x[k]&&!/[가-힣]/.test(x[k]))er.push(`${at}.${k} 한국어로 써야 함`);
    if(!Array.isArray(x.v)||!x.v.length||!x.v.every(y=>typeof y==='string'&&/^[\x20-\x7e\u00c0-\u024f–]{2,80}$/.test(y)))er.push(`${at}.v 영어 위키백과 문서 이름 2~3개 배열이어야 함`);
    if(!Array.isArray(x.e)||x.e.length!==2||!x.e.every(y=>typeof y==='string'&&y.trim())||x.e[0].length>16||x.e[1].length>66)er.push(`${at}.e ["낱말","풀이 50자"] 형식이어야 함`);
    if(!Array.isArray(x.k)||x.k.length!==3||!x.k.every(y=>typeof y==='string'&&/[가-힣]/.test(y)&&y.length<=30))er.push(`${at}.k 한국어 질문 3개 배열, 각 24자여야 함`);
    const ok=new Set([...nums(src.text),...big(src.text),...mk,...MON.flatMap((m,j)=>new RegExp('\\b'+m,'i').test(src.text)?[String(j+1)]:[])]);for(const k of['f','s','t','p','w','e','k'])for(const n of nums(String(x[k]||'').replace(/1위/g,'')))if(!ok.has(n))er.push(`${at}.${k} 숫자 ${n} 원문에 없음`);
    const a=art(x.a);if(!a)er.push(`${at}.a 형식 오류: ${x.a}`);else if(['bars','dots'].includes(a.k))for(const n of nums(x.a))if(!ok.has(n))er.push(`${at}.a 숫자 ${n} 원문에 없음`)});
  for(const g of['kr','world','ai']){const c=o.n.filter(x=>pend.items[x.i]?.g===g).length;if(c!==3)er.push(`${g} ${c}장, 3장이어야 함`)}
  for(const r of pend.needRepo||[])if(typeof o.r?.[r]!=='string'||o.r[r].length>24)er.push(`r.${r} 필요, 최대 18자`);
  if(pend.needGame){const g=o.g||{},t=(k,m)=>{if(typeof g[k]!=='string'||!g[k].trim()||g[k].length>over(m))er.push(`g.${k} 필요, 최대 ${m}자`)},l=(k,n,f)=>{if(!Array.isArray(g[k])||g[k].length!==n||!g[k].every(f))er.push(`g.${k} 형식 오류, ${n}개`)},s1=x=>typeof x==='string'&&x&&x.length<130,s2=x=>Array.isArray(x)&&x.length===2&&x.every(s1);
    t('p',60);t('y',90);t('k',45);t('q',45);t('d',70);t('m',150);t('z',75);l('s',3,s1);l('l',3,s1);l('c',3,s2);l('u',3,s2);if(!/^[하중상]\. /.test(g.d||''))er.push('g.d 는 "중. 이유" 형식');if(!Array.isArray(g.e)||!g.e.length||!g.e.every(x=>GEN.includes(x)))er.push('g.e 장르는 '+GEN.join(' ')+' 중에서')}
  return er}
if(process.argv[1]?.endsWith('check.mjs')){
  let o;try{o=rd(process.argv[2])}catch(e){console.log('JSON 오류: '+e.message);process.exit(1)}
  const e=check(o,rd('state/pending.json')).filter(x=>!/^n\d+\.a /.test(x)); // 그래픽 오류는 발행할 때 기본 그림으로 바뀐다
  console.log(e.length?e.join('\n'):'ok');process.exit(e.length?1:0)}
