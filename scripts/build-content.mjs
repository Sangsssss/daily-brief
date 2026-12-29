// 원고 → learn.json, games.json. 게임 스크린샷 주소를 스팀·위키백과에서 찾아 붙인다.
import L from'./learn-src.mjs';import G from'./games-src.mjs';import{wr,get,rd}from'./lib.mjs';import{steam}from'./collect.mjs';import*as W from'./terms-src.mjs';
const deep=(...f)=>Object.assign({},...f.map(x=>rd('scripts/deep/'+x+'.json',{}))),DL=deep('learn-1','learn-2'),DG=deep('games-1','games-2','games-3'),DN=deep('now');
const bad=[];wr('site/data/learn.json',L.map(([id,f,t,p,viz,use,q,o,a,why])=>{if(o.length!==3||!o[a]||!why)bad.push(id);if(viz.k==='toggle')for(const s of viz.s)for(const r of s[3])if(r.length!==16)bad.push(id+' '+r.length);if(!DL[id])bad.push('지식 상세 없음 '+id);return{id,f,t,p,viz,use,q,o,a,why,...DL[id]}}));
wr('site/data/terms.json',Object.entries({G:W.G,M:W.M,C:W.C}).flatMap(([g,a])=>a.map(([id,t,en,d,see,bad,good,knob,no,demo],i)=>({g,id,t,en,d,see,bad,good,knob,no,demo,alt:[a[(i+7)%a.length][1],a[(i+13)%a.length][1]]}))));
if(process.argv[2]==='terms')process.exit(0);
const KEEP=/Creeper/;const old=Object.fromEntries(rd('site/data/games.json',[]).map(g=>[g.id,g])),sl=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const one=async([ref,t,en,y,by,p,why,take,q])=>{const id=sl(en),g={id,t,en,y,by,p,why,take,q,img:(old[id]?.img||[]).every(i=>typeof i==='string')?old[id]?.img||[]:[],...(typeof ref==='number'&&{app:ref})};if(p.length>60||why.length>70||take.length>45||q.length>45)bad.push(`${t} 길이 ${p.length} ${why.length} ${take.length} ${q.length}`);if(g.img.length)return g;
  if(g.app){const d=(await get(`https://store.steampowered.com/api/appdetails?appids=${ref}&l=english`,{json:true}))[ref];if(!d?.success){bad.push('스팀 없음 '+t);return g}const n=sl(d.data.name);if(!n.includes(sl(en).slice(0,8)))bad.push(`이름 확인 ${t}: ${d.data.name}`);g.img=d.data.screenshots.slice(0,6).map(s=>s.path_full.split('?')[0])}
  else{const m=await get('https://en.wikipedia.org/api/rest_v1/page/media-list/'+encodeURIComponent(ref.replace(/ /g,'_')),{json:true});g.img=m.items.filter(i=>i.type==='image'&&i.srcset&&(KEEP.test(i.title)||!/\.svg|logo|icon|portrait|photo|Tezuka|Neubauer|Vs\._|themed_cafe|Art_of_Video|Famicom|Catridge|Ueda|Kaido|Miltenberg|Chanbara|Indigo|Miyamoto|Rogers|Pajitnov|Iwatani|Masuda|Wright|Kojima|Guarnits|SNW|TOMY|Gojira|PS2-|64DD|Fachwerk|Mapofkanto|crop(ped)?\)?\./i.test(i.title))).slice(0,5).map(i=>({u:'https:'+i.srcset.at(-1).src.replace(/^https:/,''),c:i.title.replace(/^File:|\.\w+$/g,'')}))}
  return g};
var nap=ms=>new Promise(r=>setTimeout(r,ms));const out=[];for(let i=0;i<G.length;i+=8)out.push(...await Promise.all(G.slice(i,i+8).map(async(g,j)=>{try{if(typeof g[0]==="string")await nap(j*500);return await one(g)}catch(e){bad.push(g[1]+" "+e.message);return null}})));
for(const g of out)if(g){if(!DG[g.id])bad.push('게임 상세 없음 '+g.id);Object.assign(g,DG[g.id])}
wr('site/data/games.json',out.filter(Boolean));
// 요즘 게임 원고: 스팀 정보와 합쳐 state/now-lib.json 에 둔다
const lib=rd('state/now-lib.json',{});for(const[id,{full,...d}]of Object.entries(DN)){let st=lib[id]?.img?.length?lib[id]:null;if(!st){st=await steam(id).catch(()=>null);await nap(700)}if(!st){bad.push('스팀 정보 없음 '+d.t);continue}lib[id]={...st,en:st.en||st.t,...d,app:+id}}
wr('state/now-lib.json',lib,1);{const n=rd('site/data/now.json',{});for(const k in lib){const{about,...x}=lib[k];n[k]=x}wr('site/data/now.json',n)}console.log('요즘 게임 원고',Object.keys(lib).length);console.log('지식',L.length,'게임',out.length,'그림 없음',out.filter(g=>g&&!g.img.length).map(g=>g.t));console.log(bad.join('\n')||'문제 없음');
for(const g of out)if(g&&!g.app)console.log(g.t,g.img.map(i=>i.c).join(' | '));
