// 뉴스 카드에 붙일 자료 사진. 위키백과 문서의 대표 사진 중 자유 이용 허락이 있는 것만 쓰고 출처를 함께 남긴다.
import{get,text}from'./lib.mjs';
const API='https://en.wikipedia.org/w/api.php?format=json&formatversion=2&action=query&';
// 요약이 문서 이름을 주지 않았거나 사진이 없을 때 쓰는 낱말표. 위에 있는 것이 먼저다.
const TOPIC=[[/청해부대|호르무즈|해군/,'Strait of Hormuz'],[/이재명|이 대통령/,'Lee Jae-myung'],[/트럼프|Trump/,'Donald Trump'],[/김정은|북한/,'Kim Jong Un'],[/푸틴/,'Vladimir Putin'],[/젤렌스키/,'Volodymyr Zelenskyy'],[/시진핑/,'Xi Jinping'],[/쿠바|아바나/,'Havana'],[/이란|테헤란/,'Tehran'],[/이스라엘|가자/,'Gaza City'],[/우크라이나|키이우/,'Saint Sophia Cathedral, Kyiv'],[/러시아/,'Moscow Kremlin'],[/중국/,'Beijing'],[/일본|도쿄|닛케이/,'Tokyo Stock Exchange'],[/독일/,'Berlin'],[/유엔|안보리|\bUN\b/,'Headquarters of the United Nations'],
[/엔비디아|Nvidia/i,'Nvidia'],[/제미나이|Gemini|구글|Google/i,'Googleplex'],[/오픈AI|OpenAI|GPT/i,'OpenAI'],[/앤트로픽|Anthropic|클로드|Claude/i,'Dario Amodei'],[/갤럭시|삼성/,'Samsung Digital City'],[/자율주행/,'Self-driving car'],[/로봇|피지컬/,'Humanoid robot'],[/HBM|반도체|칩|GPU/i,'Wafer (electronics)'],[/데이터센터|클라우드|서버/,'Data center'],[/수학|증명|proof|mathemat/i,'Blackboard'],
[/환율|원화|달러/,'United States dollar'],[/한국은행|금리|물가/,'Bank of Korea'],[/코스피|증시|주가/,'Yeouido'],[/부동산|아파트|주택/,'Gangnam District'],[/수출|무역|관세|생산/,'Port of Busan'],[/태양광|햇빛/,'Solar power'],[/원전/,'Nuclear power plant'],[/고속도로|도로|교통사고/,'Gyeongbu Expressway'],[/교량|고가|연도교/,'Incheon Bridge'],[/자동차|현대차/,'Hyundai Motor Company'],[/파병|국방|국군/,'ROKS Munmu the Great (DDH-976)'],[/美|미국|미 (상원|하원|대법)/,'United States Capitol'],[/국회|민주당|국민의힘|법안|의원/,'National Assembly Proceeding Hall'],[/외교부/,'Gwanghwamun'],[/미국|美|미군/,'White House'],[/인공지능|\bAI\b|모델|에이전트/i,'Supercomputer']];
export const topics=t=>TOPIC.filter(([r])=>r.test(t)).map(x=>x[1]);
export const pickImage=(i,at)=>{const m=i?.extmetadata||{},lic=text(m.LicenseShortName?.value);
  if(!i||!/^image\/(jpeg|png|webp)$/.test(i.mime)||i.width<600||i.height<360||!/^(cc|public domain|pd|kogl)/i.test(lic)||/\b(NC|ND)\b/.test(lic))return null;
  const u=(i.thumburl||i.url).split('?')[0];if(!/^https:\/\/\w+\.wikimedia\.org\//.test(u))return null;
  return{u,at,by:(text(m.Artist?.value)||'Wikimedia Commons').slice(0,40),lic:lic.slice(0,24),pg:i.descriptionurl}};
const list=a=>encodeURIComponent(a.join('|'));
// news: [{t,v?:[문서 이름]}] → 각 카드에 im 을 붙인다. 실패해도 발행은 계속한다.
export async function photos(news,ask=u=>get(u,{json:true,tries:3,ms:12000})){
  const want=news.map(n=>[...new Set([...(n.v||[]),...topics(n.t),...topics(n.p||'')])].slice(0,5)),all=[...new Set(want.flat())],page={},info={};
  try{
    for(let i=0;i<all.length;i+=40){const q=(await ask(API+'redirects=1&prop=pageimages&piprop=name&pilimit=50&pilicense=free&titles='+list(all.slice(i,i+40)))).query||{},to={};
      for(const x of[...(q.normalized||[]),...(q.redirects||[])])to[x.from]=x.to;const im=Object.fromEntries((q.pages||[]).map(p=>[p.title,p.pageimage]));
      for(let t of all.slice(i,i+40)){const k=t;for(let j=0;j<3&&to[t];j++)t=to[t];if(im[t])page[k]=['File:'+im[t].replace(/_/g,' '),t]}}
    const files=[...new Set(Object.values(page).map(x=>x[0]))];
    for(let i=0;i<files.length;i+=40)for(const p of(await ask(API+'prop=imageinfo&iiprop=url|size|mime|extmetadata&iiextmetadatafilter=Artist|LicenseShortName&iiurlwidth=960&titles='+list(files.slice(i,i+40)))).query?.pages||[])info[p.title]=p.imageinfo?.[0];
  }catch(e){console.log('사진 건너뜀',e.message)}
  const used=new Set();news.forEach((n,i)=>{delete n.v;for(const w of want[i]){const p=page[w],im=p&&!used.has(p[0])&&pickImage(info[p[0]],p[1]);if(im){used.add(p[0]);n.im=im;break}}});
  return news.filter(n=>n.im).length}
