import fs from 'node:fs';
export const ROOT=new URL('../',import.meta.url);
export const rd=(p,d)=>{try{return JSON.parse(fs.readFileSync(new URL(p,ROOT),'utf8'))}catch(e){if(d!==undefined&&e.code==='ENOENT')return d;throw e}};
export const wr=(p,o,s)=>{const u=new URL(p,ROOT);fs.mkdirSync(new URL('./',u),{recursive:true});fs.writeFileSync(u,typeof o==='string'?o:JSON.stringify(o,null,s))};
export const kst=(t=Date.now())=>new Date(t+9*36e5).toISOString().slice(0,10);
export const dayNo=d=>Math.round((Date.parse(d)-Date.parse('2026-12-29'))/864e5);
export const mod=(a,n)=>((a%n)+n)%n;
export const words=(T,d)=>['G','M','C'].map(g=>{const a=T.filter(t=>t.g===g);return a[mod(dayNo(d),a.length)].id});
const ENT={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',middot:'·',hellip:'…',lsquo:'‘',rsquo:'’',ldquo:'“',rdquo:'”'};
export const unent=s=>s.replace(/&(#x?[\da-f]+|\w+);/gi,(m,e)=>e[0]==='#'?String.fromCodePoint(e[1].toLowerCase()==='x'?parseInt(e.slice(2),16):+e.slice(1)):ENT[e]??m);
export const text=s=>unent(unent((s||'').replace(/<!\[CDATA\[|\]\]>/g,'')).replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
export async function get(u,{json,tries=2,ms=15000,headers={}}={}){
  for(let i=0;;i++)try{const r=await fetch(u,{headers:{'user-agent':'Mozilla/5.0 (compatible; personal-rss-reader)',...headers},signal:AbortSignal.timeout(ms)});if(!r.ok)throw Error('HTTP '+r.status);return json?await r.json():await r.text()}catch(e){if(i+1>=tries)throw e;await new Promise(r=>setTimeout(r,1500))}
}
export function parseFeed(xml){
  return(xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/g)||[]).map(x=>{
    const f=k=>(x.match(new RegExp(`<${k}(?:\\s[^>]*)?>([\\s\\S]*?)</${k}>`))||[])[1];
    const link=text(f('link'))||unent((x.match(/<link[^>]*href="([^"]+)"/)||[])[1]||'');
    return{t:text(f('title')),d:text(f('description')||f('summary')||f('content')).replace(/^\[[^\]]{2,20}\]\s*(?:[^=]{0,40}=\s*)?/,''),url:link,at:Date.parse((f('pubDate')||f('published')||f('dc:date')||f('updated')||'').trim())||0}
  }).filter(i=>i.t&&/^https?:\/\//.test(i.url));
}
export const grams=s=>{const c=s.replace(/\[[^\]]*\]/g,'').replace(/[^가-힣A-Za-z0-9]/g,'').toLowerCase(),o=new Set();for(let i=0;i<c.length-1;i++)o.add(c.slice(i,i+2));return o};
export const sim=(a,b)=>{let n=0;for(const x of a)if(b.has(x))n++;return n/Math.max(1,Math.min(a.size,b.size))};
export function cluster(items,th=.34){
  const out=[];
  for(const it of items){const g=grams(it.t);let best=null,s=th;for(const c of out)for(const h of c.g){const v=sim(g,h);if(v>=s){s=v;best=c}}
    if(best){best.items.push(it);best.g.push(g)}else out.push({items:[it],g:[g]})}
  return out.map(c=>{const src=[...new Set(c.items.map(i=>i.src))];return{items:c.items,src,score:Math.min(c.items.length,6)+2.5*(src.length-1)+Math.max(...c.items.map(i=>i.w||0))}}).sort((a,b)=>b.score-a.score);
}
export const nums=s=>(String(s).match(/\d[\d,]*(?:\.\d+)?/g)||[]).map(x=>x.replace(/,/g,'').replace(/^0+(?=\d)/,''));
