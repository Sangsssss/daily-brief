// 원고 → learn.json, games.json. 게임 스크린샷 주소를 스팀·위키백과에서 찾아 붙인다.
import L0 from'./learn-src.mjs';import G0 from'./games-src.mjs';import{wr,get,rd}from'./lib.mjs';import{steam}from'./collect.mjs';import*as W from'./terms-src.mjs';import*as P from'./app-src.mjs';import Y0 from'./study-src.mjs';import*as DV from'./dev-src.mjs';import*as DS from'./design-src.mjs';import MN0 from'./money-src.mjs';import{more}from'./more/load.mjs';
const deep=(...f)=>Object.assign({},...f.map(x=>rd('scripts/deep/'+x+'.json',{}))),DL=deep('learn-1','learn-2'),DG=deep('games-1','games-2','games-3'),DN=deep('now','now-2','now-3');
// 추가 원고(scripts/more)를 원래 원고 뒤에 붙인다. 원래 순서는 그대로 둔다.
const by=x=>x[1],L1=await more('learn',by),L=[...L0,...L1],G1=await more('games'),G=[...G0,...G1],Y=[...Y0,...await more('study')],MN=[...MN0,...await more('money')],AL=[...P.L,...await more('app',by)],SL=[...DS.L,...await more('design',by)];
const plus=async(f,T)=>{const o={};for(const g in T)o[g]=[...T[g],...await more(`terms-${f}-${g}`)];return o};
for(const x of L1)DL[x[0]]=x[10];const USE={...DV.USE,...Object.fromEntries(L1.map(x=>[x[0],x[11]]))},sid=en=>en.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');for(const x of G1)DG[sid(x[2])]=x[9];
const bad=[];wr('site/data/learn.json',L.map(([id,f,t,p,viz,use,q,o,a,why])=>{if(o.length!==3||!o[a]||!why)bad.push(id);if(viz.k==='toggle')for(const s of viz.s)for(const r of s[3])if(r.length!==16)bad.push(id+' '+r.length);if(!DL[id])bad.push('지식 상세 없음 '+id);return{id,f,t,p,viz,use,q,o,a,why,...DL[id]}}));
wr('site/data/terms.json',Object.entries(await plus('game',{G:W.G,M:W.M,C:W.C})).flatMap(([g,a])=>a.map(([id,t,en,d,see,bad,good,knob,no,demo],i)=>({g,id,t,en,d,see,bad,good,knob,no,demo,...(k=>k&&{set:k})(Object.keys(W.SET).find(k=>W.SET[k].includes(id))),alt:[a[(i+7)%a.length][1],a[(i+13)%a.length][1]]}))));
// 게임 개발 말고 다른 분야의 원고. 고른 것만 먼저 받도록 지식(f-)과 분석(s-)을 분야마다 나눈다. k 가 분야 이름이다. 개발 기초의 기술 글은 learn.json 을 함께 쓴다.
const les=(k,L)=>L.map(([id,f,t,p,viz,use,q,o,a,why,x])=>({k,id,f,t,p,viz,use,q,o,a,why,...x})),ter=(k,T)=>Object.entries(T).flatMap(([g,a])=>a.map(([id,t,en,d,see,bad,good,knob,no],i)=>({k,g,id,t,en,d,see,bad,good,knob,no,demo:'',alt:[a[(i+7)%a.length][1],a[(i+13)%a.length][1]]})));
wr('site/data/f-app.json',{learn:les('app',AL),terms:ter('app',await plus('app',P.T))});wr('site/data/f-dev.json',{use:USE,terms:ter('dev',await plus('dev',DV.T))});wr('site/data/f-design.json',{learn:les('design',SL),terms:ter('design',await plus('design',DS.T))});wr('site/data/s-app.json',Y);wr('site/data/s-money.json',MN);
if(process.argv[2]==='terms')process.exit(0);
const KEEP=/Creeper/;const old=Object.fromEntries(rd('site/data/games.json',[]).map(g=>[g.id,g])),sl=sid;
// 한 번 받은 사진은 다시 받지 않는다. 새로 고르려면 --pics 를 붙인다.
const PICS=process.argv.includes('--pics');
const one=async([ref,t,en,y,by,p,why,take,q])=>{const id=sl(en),g={id,t,en,y,by,p,why,take,q,img:PICS?[]:old[id]?.img||[],...(typeof ref==='number'&&{app:ref})};if(p.length>60||why.length>70||take.length>45||q.length>45)bad.push(`${t} 길이 ${p.length} ${why.length} ${take.length} ${q.length}`);if(g.img.length)return g;
  if(g.app){const d=(await get(`https://store.steampowered.com/api/appdetails?appids=${ref}&l=english`,{json:true}))[ref];if(!d?.success){bad.push('스팀 없음 '+t);return g}const n=sl(d.data.name);if(!n.includes(sl(en).slice(0,8)))bad.push(`이름 확인 ${t}: ${d.data.name}`);g.img=d.data.screenshots.slice(0,6).map(s=>s.path_full.split('?')[0])}
  else{const m=await get('https://en.wikipedia.org/api/rest_v1/page/media-list/'+encodeURIComponent(ref.replace(/ /g,'_')),{json:true});g.img=m.items.filter(i=>i.type==='image'&&i.srcset&&(KEEP.test(i.title)||!/\.svg|logo|icon|portrait|photo|Tezuka|Neubauer|Vs\._|themed_cafe|Art_of_Video|Famicom|Catridge|Ueda|Kaido|Miltenberg|Chanbara|Indigo|Miyamoto|Rogers|Pajitnov|Iwatani|Masuda|Wright|Kojima|Guarnits|SNW|TOMY|Gojira|PS2-|64DD|Fachwerk|Mapofkanto|crop(ped)?\)?\./i.test(i.title))).slice(0,5).map(i=>({u:'https:'+i.srcset.at(-1).src.replace(/^https:/,''),c:i.title.replace(/^File:|\.\w+$/g,'')}))}
  return g};
var nap=ms=>new Promise(r=>setTimeout(r,ms));const out=[];for(let i=0;i<G.length;i+=8)out.push(...await Promise.all(G.slice(i,i+8).map(async(g,j)=>{try{if(typeof g[0]==="string"&&(PICS||!old[sl(g[2])]?.img?.length))await nap(j*500);return await one(g)}catch(e){const o=old[sl(g[2])];bad.push(g[1]+' 사진을 못 받음 '+e.message);if(!o)throw Error(g[1]+' 사진이 없어 만들지 않음. 잠시 뒤 다시 실행한다');return o}})));
for(const g of out)if(g){if(!DG[g.id])bad.push('게임 상세 없음 '+g.id);Object.assign(g,DG[g.id])}
wr('site/data/games.json',out.filter(Boolean));
// 요즘 게임 원고: 스팀 정보와 합쳐 state/now-lib.json 에 둔다
const lib=rd('state/now-lib.json',{});const ND=Object.entries(DN),need=ND.filter(([id])=>!lib[id]?.img?.length);for(let i=0;i<need.length;i+=4){await Promise.all(need.slice(i,i+4).map(async([id])=>{const st=await steam(id).catch(()=>null);if(st)lib[id]=st}));if(i+4<need.length)await nap(700)}
for(const[id,{full,...d}]of ND){const st=lib[id];if(!st?.img?.length){delete lib[id];bad.push('스팀 정보 없음 '+d.t);continue}lib[id]={...st,en:st.en||st.t,...d,app:+id}}
wr('state/now-lib.json',lib,1);{const n=rd('site/data/now.json',{});for(const k in lib){const{about,...x}=lib[k];n[k]=x}wr('site/data/now.json',n)}console.log('요즘 게임 원고',Object.keys(lib).length);console.log('지식',L.length,'게임',out.length,'그림 없음',out.filter(g=>g&&!g.img.length).map(g=>g.t));console.log(bad.join('\n')||'문제 없음');
for(const g of out)if(g&&!g.app)console.log(g.t,g.img.map(i=>i.c).join(' | '));
