import{rd}from'./lib.mjs';
let W;const load=()=>W??=rd('scripts/world.json');
export const hasCountry=c=>!!load()[c];
const w=346,h=370;
function clip(p,b){
  const E=[[0,b[0],1],[0,b[1],-1],[1,b[2],1],[1,b[3],-1]];let o=p;
  for(const[k,v,s]of E){const r=[],ins=q=>(q[k]-v)*s>=0,x=(a,c)=>{const t=(v-a[k])/(c[k]-a[k]),q=[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t];q[k]=v;return q};
    o.forEach((a,i)=>{const c=o[(i+1)%o.length];if(ins(a)){r.push(a);if(!ins(c))r.push(x(a,c))}else if(ins(c))r.push(x(a,c))});o=r;if(!o.length)break}
  return o}
const area=p=>{let a=0;p.forEach((q,i)=>{const r=p[(i+1)%p.length];a+=q[0]*r[1]-r[0]*q[1]});return Math.abs(a/2)};
export function makeMap(code,pt,label){
  const M=load(),T=M[code];if(!T)return null;
  const main=T.p.reduce((a,b)=>area(a)>area(b)?a:b),xs=main.map(p=>p[0]),ys=main.map(p=>p[1]);
  let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  if(pt){x0=Math.min(x0,pt[0]);x1=Math.max(x1,pt[0]);y0=Math.min(y0,pt[1]);y1=Math.max(y1,pt[1])}
  const lo=(x0+x1)/2,la=(y0+y1)/2,k=Math.cos(la*Math.PI/180),s=Math.min(290/Math.max(1,(x1-x0)*k),165/Math.max(1,y1-y0),60);
  const P=([x,y])=>[w/2+(x-lo)*k*s,h/2+4-(y-la)*s],b=[-8,w+8,-8,h+8],near=[],top=[];let rest='',hi='';
  for(const c in M){let vis=0,cx=0,cy=0;for(const r of M[c].p){const q=clip(r.map(P),b);if(q.length<3)continue;const A=area(q);if(A<4)continue;let last;
      const d='M'+q.filter(z=>{if(last&&Math.hypot(z[0]-last[0],z[1]-last[1])<1.3)return false;last=z;return true}).map(z=>z.map(v=>+v.toFixed(1)).join(' ')).join('L')+'Z';
      if(c===code){hi+=d;top.push(q)}else rest+=d;const v=clip(q,[34,w-34,118,262]);if(v.length>2){const a=area(v);if(a>vis){vis=a;cx=v.reduce((m,z)=>m+z[0],0)/v.length;cy=v.reduce((m,z)=>m+z[1],0)/v.length}}}
    if(c!==code&&vis>1500)near.push([vis,M[c].n,cx,cy])}
  const L=[],put=(t,x,y,b,n)=>{const W2=t.length*7+4;if(x-W2<8||x+W2>w-8)return;if(L.some(l=>Math.abs(l.y-y)<20&&Math.abs(l.x-x)<W2+l.t.length*7+6))return;L.push({t,x:+x.toFixed(1),y:+y.toFixed(1),...(b&&{b:1}),...(n&&{n:1})})};
  const m=pt&&P(pt).map(v=>+v.toFixed(1)),c=P([lo,la]);
  if(m&&label)put(label,m[0]+(m[0]>w/2?-1:1)*(label.length*7+14),m[1]+5,1);
  put(T.n,c[0],m&&Math.abs(c[1]-m[1])<26?c[1]+34:c[1]+5,0,1);
  const inside=(x,y)=>top.some(p=>{let r=false;p.forEach((a,i)=>{const b=p[(i+1)%p.length];if(a[1]>y!==b[1]>y&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r});return r});
  near.sort((a,b)=>b[0]-a[0]).filter(n=>![-1,0,1].some(k=>inside(n[2]+k*(n[1].length*7),n[3]))).slice(0,3).forEach(n=>put(n[1],n[2],n[3]+5));
  return{k:'map',rest,hi,m,L}}
