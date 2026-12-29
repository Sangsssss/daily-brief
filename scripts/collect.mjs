// 매일 새벽 AI 없이 도는 수집기. 뉴스 묶기, 별 증가량, 시세, 게임 정보까지 여기서 끝낸다.
import{rd,wr,kst,dayNo,mod,words,get,text,parseFeed,cluster,grams,sim}from'./lib.mjs';
const FEEDS=[
['kr','뉴시스','https://www.newsis.com/RSS/politics.xml',0,'p'],['kr','뉴시스','https://www.newsis.com/RSS/economy.xml',0,'e'],['kr','경향신문','https://www.khan.co.kr/rss/rssdata/politic_news.xml',0,'p'],['kr','경향신문','https://www.khan.co.kr/rss/rssdata/economy_news.xml',0,'e'],
['world','뉴시스','https://www.newsis.com/RSS/international.xml'],['world','경향신문','https://www.khan.co.kr/rss/rssdata/kh_world.xml'],['world','UN News','https://news.un.org/feed/subscribe/en/news/all/rss.xml'],
['ai','지디넷코리아','https://feeds.feedburner.com/zdkorea'],['ai','전자신문','https://rss.etnews.com/03.xml'],['ai','GeekNews','https://news.hada.io/rss/news'],['ai','The Decoder','https://the-decoder.com/feed/',2],['ai','OpenAI','https://openai.com/news/rss.xml',1.5],['ai','Google','https://blog.google/technology/ai/rss/',.5]];
const AI=/\bAI\b|인공지능|LLM|GPT|챗봇|클로드|Claude|제미나이|Gemini|딥시크|엔비디아|Nvidia|에이전트|agent|model|HBM|GPU|OpenAI|오픈AI|앤트로픽|Anthropic/i;
const SKIP=/^\s*\[(포토|사진|인사|부고|게시판|영상|표|속보|알림|올댓차이나|광고|오늘의|이 시각)|주요\s?일정|운세|동정|캘린더|달력|이벤트|할인|출시 기념/;
export async function news(now=Date.now()){
  const all=(await Promise.all(FEEDS.map(async([g,src,u,w=0,sec])=>{try{return parseFeed(await get(u)).filter(i=>i.at&&now-i.at<30*36e5&&now-i.at>-36e5&&!SKIP.test(i.t)&&(g!=='ai'||AI.test(i.t+' '+i.d.slice(0,200)))).map(i=>({...i,g,src,w,sec}))}catch(e){console.log('건너뜀',src,e.message);return[]}}))).flat();
  const items={},N={kr:8,world:7,ai:7};let id=0;
  // 같은 낱말이 든 묶음은 3개까지. 국내는 정치와 경제를 반씩 고른다.
  const pick=(cs,n,seen={})=>cs.filter(c=>{const w=new Set((c.items[0].t.match(/[가-힣]{2,}|[A-Za-z]{4,}/g)||[]).map(x=>x.slice(0,2)));if(n<1||[...w].some(x=>seen[x]>=3))return false;w.forEach(x=>seen[x]=(seen[x]||0)+1);n--;return true});
  for(const g in N)for(const c of g==='kr'?['p','e'].flatMap(k=>pick(cluster(all.filter(x=>x.g===g&&x.sec===k)),4)):pick(cluster(all.filter(x=>x.g===g)),N[g])){
    const best=[...c.items].sort((a,b)=>Math.min(b.d.length,170)-Math.min(a.d.length,170))[0],oth=c.items.find(x=>x.src!==best.src);
    const seen=new Set(),src=[best,...c.items].filter(x=>!seen.has(x.src)&&seen.add(x.src)).slice(0,2).map(x=>[x.src,x.url]);
    items[++id]={g,t:best.t,text:best.t+' | '+best.d.slice(0,/[가-힣]/.test(best.d)?170:330)+(oth?' / '+oth.t:''),src}}
  return items}
export async function market(){
  const o={};await Promise.all(Object.entries({krw:'KRW=X',kospi:'^KS11',nasdaq:'^IXIC'}).map(async([k,s])=>{try{
    const r=(await get(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?range=1d&interval=15m`,{json:true})).chart.result[0],p=r.timestamp.map((t,i)=>[t,r.indicators.quote[0].close[i]]).filter(x=>x[1]),prev=r.meta.chartPreviousClose,last=r.meta.regularMarketPrice,f=x=>+x.toFixed(1);
    if(p.length>3)o[k]={prev:f(prev),last:f(last),diff:f(Math.abs(last-prev)),pct:+Math.abs((last/prev-1)*100).toFixed(2),up:last>=prev,t:[p[0][0],p.at(-1)[0]],p:p.map(x=>f(x[1]))}}catch(e){console.log('시세 건너뜀',k,e.message)}}));return o}
const AIR=/\b(ai|llms?|agents?|agentic|gpt|claude|codex|cursor|gemini|copilot|mcp|rag|diffusion|deepfake|neural|transformers?|inference|machine learning|deep learning|skills?|prompt|embedding|speech|voice|model)\b/i;
const GAME=/\b(games?|unity|godot|unreal|sprites?|pixel|3d|animation|shader|rendering)\b/i;
export function parseTrending(h){return h.split('<article').slice(1).map(a=>{const n=/<h2[\s\S]*?href="\/([^"]+)"/.exec(a),num=r=>+(r.exec(a)?.[1]||'0').replace(/,/g,'');
  return n&&{id:n[1],w:num(/([\d,]+) stars this week/),tot:num(/\/stargazers"[^>]*>[\s\S]*?<\/svg>\s*([\d,]+)/),d:text((/<p class="col-9[^>]*>([\s\S]*?)<\/p>/.exec(a)||[])[1]),lang:text((/programmingLanguage">([^<]+)/.exec(a)||[])[1])}}).filter(Boolean)}
export async function repos(date){
  const H={accept:'application/vnd.github+json',...(process.env.GITHUB_TOKEN&&{authorization:'Bearer '+process.env.GITHUB_TOKEN})},ago=n=>new Date(Date.parse(date)-n*864e5).toISOString().slice(0,10),P={};
  await Promise.all(['','/python','/typescript','/javascript','/rust','/go','/c++'].map(async l=>{try{for(const r of parseTrending(await get('https://github.com/trending'+l+'?since=weekly')))if(!P[r.id]||r.w>P[r.id].w)P[r.id]={...r,ai:AIR.test(r.id.replace(/[-_/]/g,' ')+' '+r.d)}}catch(e){console.log('트렌딩 건너뜀',l,e.message)}}));
  const hist=rd('state/stars.json',{}),q=[...['ai','llm','ai-agents','claude-code','mcp','agent-skills','generative-ai'].map(t=>`topic:${t} stars:>1500 pushed:>${ago(20)}`),`topic:ai created:>${ago(50)} stars:>150`,`llm in:description created:>${ago(50)} stars:>300`];
  const res=[];for(let i=0;i<q.length;i+=3)res.push(...await Promise.all(q.slice(i,i+3).map(x=>get('https://api.github.com/search/repositories?sort=stars&per_page=60&q='+encodeURIComponent(x),{json:true,headers:H}).catch(e=>(console.log('검색 건너뜀',e.message),{items:[]})))));
  for(const r of res.flatMap(x=>x.items)){
    const h=hist[r.full_name]?.find(([d])=>d>=ago(8)&&d<=ago(6)),w=h?Math.round((r.stargazers_count-h[1])*7/((Date.parse(date)-Date.parse(h[0]))/864e5)):0,o=P[r.full_name];
    P[r.full_name]={id:r.full_name,tot:r.stargazers_count,d:r.description||o?.d||'',lang:r.language||'',ai:true,w:Math.max(w,o?.w||0)}}
  const nh={};for(const r of Object.values(P))if(r.tot)nh[r.id]=[...(hist[r.id]||[]).filter(([d])=>d>ago(9)&&d<date),[date,r.tot]];
  for(const k in hist)if(!nh[k]){const l=hist[k].filter(([d])=>d>ago(9));if(l.length)nh[k]=l}
  const old=rd('state/rank.json',{}),top=Object.values(P).filter(r=>r.ai&&r.w>0&&r.tot>=r.w).sort((a,b)=>b.w-a.w).slice(0,10);
  const list=top.map((r,i)=>{const[o,n]=r.id.split('/'),pr=old.date&&old.date!==date?old.r:old.prev;return{n,o,w:r.w,tot:r.tot,lang:r.lang,d:r.d.replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF]/gu,'').trim().slice(0,160),...(GAME.test(r.id.replace(/[-_/]/g,' ')+' '+r.d)&&{game:1}),...(pr&&{mv:pr[r.id]?pr[r.id]-(i+1):'new'})}});
  if(list.length)wr('state/rank.json',{date,r:Object.fromEntries(top.map((r,i)=>[r.id,i+1])),prev:old.date===date?old.prev:old.r});
  wr('state/stars.json',nh);return list}
export async function steam(id,minY=0){
  const d=(await get(`https://store.steampowered.com/api/appdetails?appids=${id}&l=koreana&cc=kr`,{json:true,tries:1,ms:8000}))[id];if(!d?.success||d.data.type!=='game')return null;const g=d.data;
  if((g.content_descriptors?.ids||[]).some(x=>[1,3,4].includes(x))||g.release_date?.coming_soon||+(/\d{4}/.exec(g.release_date?.date)||[0])[0]<minY)return null;
  const rv=(await get(`https://store.steampowered.com/appreviews/${id}?json=1&num_per_page=0&language=all&purchase_type=all`,{json:true,tries:1,ms:8000}).catch(()=>({}))).query_summary||{};
  return{app:+id,t:g.name.replace(/[®™]/g,''),y:+(/\d{4}/.exec(g.release_date?.date)||[0])[0],rel:g.release_date?.date||'',by:(g.developers||[]).slice(0,2).join(', '),d:text(g.short_description),about:text(g.about_the_game).slice(0,900),gen:(g.genres||[]).map(x=>x.description).slice(0,4),cat:(g.categories||[]).map(x=>x.description).filter(x=>/플레이어|협동|PvP|MMO/.test(x)).slice(0,3),pos:rv.total_reviews?Math.round(rv.total_positive/rv.total_reviews*100):0,rev:rv.total_reviews||g.recommendations?.total||0,img:(g.screenshots||[]).slice(0,5).map(s=>s.path_full.split('?')[0])}}
// 요즘 게임: 조건에 맞는 후보를 넉넉히 쌓아 두고 하루 하나씩 쓴다. 스팀이 막힌 날에는 쌓아 둔 것을 쓴다.
export async function nowGame(date){
  const used=rd('state/games.json',{}),past=new Set(rd('site/data/games.json',[]).map(g=>g.app).filter(Boolean));let pool=rd('state/pool.json',[]);
  const lib=rd('state/now-lib.json',{}),again=pool.find(g=>used[g.app]===date)||Object.values(lib).find(g=>used[g.app]===date);if(again)return lib[again.app]||again;
  pool=pool.filter(g=>!used[g.app]);
  if(pool.length<6)try{
    const f=await get('https://store.steampowered.com/api/featuredcategories?cc=kr&l=koreana',{json:true}),ids=[...(f.top_sellers?.items||[]),...(f.new_releases?.items||[])].map(x=>x.id);
    try{ids.push(...(await get('https://api.steampowered.com/ISteamChartsService/GetMostPlayedGames/v1/',{json:true})).response.ranks.slice(0,60).map(x=>x.appid))}catch{}
    const Y=+date.slice(0,4),tried=rd('state/tried.json',{}),c=[...new Set(ids)].filter(id=>!used[id]&&!past.has(id)&&!pool.some(g=>g.app===id)&&!(tried[id]>date)).slice(0,20),later=new Date(Date.parse(date)+30*864e5).toISOString().slice(0,10);
    for(let i=0;i<c.length;i+=4)for(const[id,s]of await Promise.all(c.slice(i,i+4).map(async id=>[id,await steam(id,Y-2).catch(()=>0)]))){if(s&&s.rev>=800&&(!s.pos||s.pos>=70)&&s.img.length>1)pool.push(s);else if(s!==0)tried[id]=later}
    wr('state/tried.json',tried)}catch(e){console.log('스팀 건너뜀',e.message)}
  // 갓 나온 화제작 → 원고가 있는 게임(지금 차트에 있는 것 먼저) → 나머지. 원고가 있으면 AI가 쓸 것이 없다.
  const age=g=>{const m=/(\d{4})년 (\d+)월 (\d+)일/.exec(g.rel||'');return m?(Date.parse(date)-Date.UTC(m[1],m[2]-1,m[3]))/864e5:999},left=Object.values(lib).filter(g=>!used[g.app]),hot=new Set(pool.map(g=>g.app));
  const pick=pool.find(g=>!lib[g.app]&&age(g)<45&&g.rev>=3000)||left.find(g=>hot.has(g.app))||left[0]||pool[0]||null;
  if(pick){used[pick.app]=date;wr('state/games.json',used,1)}const g=pick&&(lib[pick.app]?{...lib[pick.app],...(({pos,rev})=>pos&&rev?{pos,rev}:{})(pool.find(x=>x.app===pick.app)||{})}:pick);
  wr('state/pool.json',pool);return g}
if(process.argv[1]?.endsWith('collect.mjs')){
  const date=process.argv.find(a=>/^\d{4}-\d\d-\d\d$/.test(a))||kst();if(rd('state/pending.json',{}).date===date&&!process.argv.includes('--force')){console.log('오늘 이미 수집함');process.exit(0)}
  const n=dayNo(date),L=rd('site/data/learn.json'),G=rd('site/data/games.json'),ko=rd('state/repo-ko.json',{});
  const[items,mk,rp,ng]=await Promise.all([news(),market(),repos(date),nowGame(date).catch(e=>(console.log('게임 건너뜀',e.message),null))]);
  if(Object.keys(items).length<9||rp.length<5)throw Error(`자료 부족: 뉴스 ${Object.keys(items).length}, 저장소 ${rp.length}`);
  const needRepo=rp.map(r=>r.o+'/'+r.n).filter(k=>!ko[k]);
  const day={date,market:mk,repos:rp,learn:L[mod(n,L.length)].id,terms:words(rd('site/data/terms.json'),date),old:G[mod(n,G.length)].id,now:ng&&{...ng,p:ng.p||ng.d}};
  wr('state/pending.json',{date,items,market:mk,needRepo,needGame:!!ng&&!ng.core,day},1);
  const y=rd('site/data/index.json',[]).find(d=>d<date),yt=y?rd(`site/data/days/${y}.json`).news.map(x=>x.t):[],sec=g=>`[${g}]\n`+Object.entries(items).filter(([,x])=>x.g===g).map(([i,x])=>`${i}|${x.src.map(s=>s[0]).join(',')}|${x.text}`).join('\n');
  wr('raw/today.txt',[`날짜 ${date}`,sec('kr'),sec('world'),sec('ai'),
    '[시세] '+Object.entries(mk).map(([k,m])=>`${k} ${m.last} (${m.up?'+':'-'}${m.diff}, ${m.pct}%)`).join('; '),
    needRepo.length?'[저장소]\n'+rp.filter(r=>needRepo.includes(r.o+'/'+r.n)).map(r=>`${r.o}/${r.n}|${r.d.slice(0,90)}`).join('\n'):'',
    ng&&!ng.core?`[게임] ${ng.t}|${ng.by}|${ng.rel}|${ng.gen.join(',')}|${ng.cat.join(',')}|${ng.pos?`긍정 ${ng.pos}%, `:''}리뷰 ${ng.rev}|${ng.d.slice(0,200)} ${ng.about||''}`:'',
    yt.length?'[어제 다룬 것] '+yt.join(' / '):''].filter(Boolean).join('\n')+'\n');
  console.log(date,'뉴스 묶음',Object.keys(items).length,'저장소',rp.length,'게임',ng?.t)}
