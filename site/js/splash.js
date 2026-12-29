// 타이틀: 눈금이 하나씩 그어지고, 가운데 눈금이 Tick의 i가 된 뒤, 눈금은 첫 화면의 자로, 파란 바탕은 뉴스 칸으로 이어진다.
const box=document.getElementById('splash'),c=box?.querySelector('canvas'),root=document.documentElement,KEY='tick-day',BLUE='#2036F5',CORAL='#FF6A4A';
const day=new Date(Date.now()+324e5).toISOString().slice(0,10);let full=true;try{full=localStorage.getItem(KEY)!==day;localStorage.setItem(KEY,day)}catch{}
const theme=document.querySelector('meta[name=theme-color]'),cl=x=>Math.max(0,Math.min(1,x)),out=x=>1-(1-cl(x))**3,io=x=>{x=cl(x);return x<.5?4*x**3:1-(-2*x+2)**3/2},mix=(a,b,t)=>a+(b-a)*t;
const HOLD=full?1.8:.12,MORPH=full?.62:.42;let ready=false,skip=false,gone=false,calm;
export const quiet=new Promise(r=>calm=r);export const over=new Promise(r=>addEventListener('tick-over',r,{once:true}));
addEventListener('tick-ready',()=>{ready=true},{once:true});
function end(){if(gone)return;gone=true;theme?.setAttribute('content','#ffffff');box.remove();calm();dispatchEvent(new Event('tick-over'))}
if(!box){calm();dispatchEvent(new Event('tick-over'))}
if(box){theme?.setAttribute('content',BLUE);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){calm();const t=setInterval(()=>{if(ready){clearInterval(t);end()}},60);setTimeout(end,9000)}
  else{const g=c.getContext('2d'),q=Math.min(devicePixelRatio||1,2),font=s=>`500 ${s}px Geist,"Pretendard Variable",sans-serif`;let W,H;const size=()=>{W=innerWidth;H=innerHeight;c.width=W*q;c.height=H*q};size();addEventListener('resize',size);
    box.addEventListener('pointerdown',()=>{skip=true;calm()});
    let t0=0,m0=0,goal=null;const N=81;
    const target=()=>{const s=document.querySelector('.home .ruler svg')?.getBoundingClientRect(),b=document.querySelector('.home .b.blue')?.getBoundingClientRect();return s&&b?{s,b}:null};
    const line=(x1,y1,x2,y2,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
    const frame=now=>{if(gone)return;t0||=now;const t=(now-t0)/1e3;if(!full||t>1.32)calm();
      if(!m0&&ready&&(t>HOLD||skip)){m0=now;const h=document.querySelector('main.home');if(h)h.style.animation='none';goal=target()}
      if(!m0&&t>9)return end();
      const m=m0?(now-m0)/1e3/MORPH:0,k=io(m);g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,W,H);box.style.background='none';
      if(m0&&!goal){g.globalAlpha=1-cl(m);g.fillStyle=BLUE;g.fillRect(0,0,W,H);if(m>=1)return end();return requestAnimationFrame(frame)}
      const fade=m>.86?1-cl((m-.86)/.14):1;g.globalAlpha=fade;g.fillStyle=BLUE;
      if(goal){const b=goal.b,e=out(m*1.05);g.beginPath();g.roundRect(mix(0,b.left,e),mix(0,b.top,e),mix(W,b.width,e),mix(H,b.height,e),mix(0,20,e));g.fill()}else g.fillRect(0,0,W,H);
      // 글자 자리
      const fs=Math.min(148,Math.max(104,W*.31)),span=Math.min(W-56,460),x0=(W-span)/2,by=H*.5,ry=by+fs*.42;g.font=font(fs);g.textBaseline='alphabetic';
      const ls=-fs*.05,wT=g.measureText('T').width+fs*.03,wi=g.measureText('i').width+fs*.005,wc=g.measureText('ck').width+ls,tw=wT+wi+wc,tx=(W-tw)/2,ix=tx+wT+wi/2,sw=fs*.104,xh=fs*.525;
      // 눈금: 시계처럼 끊어서 나타난다
      const shown=full?Math.floor(cl(t/.62)*10)/10:1,wait=!m0&&t>HOLD+.3?Math.floor(t*6)%10:-1,near=Math.round((ix-x0)/span*(N-1));
      for(let i=0;i<N;i++){const u=i/(N-1);if(u>shown+.001)continue;const big=i%4===0,len=big?22:12,x=x0+span*u,pop=full?out((t-Math.ceil(u*10)*.062)/.16):1;if(i===near&&full&&t>.62&&!m0)continue;
        const e=io(cl(m*1.25-u*.25)),a=wait>=0&&Math.floor(u*9.99)===wait?1:.62+.38*(big?1:0);let ax=x,ay=ry,bx=x,bY=ry+len*pop;
        if(goal&&m0){const s=goal.s,yy=s.top+s.height*u,l=s.left+(big?24:32),r=s.left+40;ax=mix(ax,l,e);ay=mix(ay,yy,e);bx=mix(bx,r,e);bY=mix(bY,yy,e)}
        const cr=e>.5?`rgb(${Math.round(mix(255,196,e*2-1))},${Math.round(mix(255,199,e*2-1))},${Math.round(mix(255,209,e*2-1))})`:'#fff';g.globalAlpha=fade*(m0?mix(a,1,e):a);line(ax,ay,bx,bY,mix(2,1.5,e),cr)}
      // Tick: 눈금 하나가 자라서 i가 된다
      if(full){const T=t-.62,up=out(T/.34),tr=m0?1-cl(m*2.6):1,dy=m0?-26*out(m*2):0;if(T>0&&tr>0){g.globalAlpha=tr;const top=mix(ry,by-xh+sw/2,up),bot=mix(ry+22,by-sw/2,out((T-.16)/.3));line(ix,top+dy,ix,bot+dy,mix(2,sw,up),CORAL);
          const d=(T-.4)/.26;if(d>0){const v=cl(d)-1,o=1+2.7*v**3+1.7*v*v;g.fillStyle=CORAL;g.beginPath();g.arc(ix,by-fs*.685+dy,Math.max(0,sw*.62*o),0,7);g.fill()}
          g.fillStyle='#fff';const w1=out((T-.2)/.42),w2=out((T-.28)/.42);g.globalAlpha=tr*w1;g.fillText('T',tx+(1-w1)*-18,by+dy);g.globalAlpha=tr*w2;if('letterSpacing'in g)g.letterSpacing=ls*.5+'px';g.fillText('ck',tx+wT+wi+(1-w2)*18,by+dy);if('letterSpacing'in g)g.letterSpacing='0px'}}
      g.globalAlpha=1;if(m>=1)return end();requestAnimationFrame(frame)};
    Promise.race([document.fonts.load(font(100),'Tick'),new Promise(r=>setTimeout(r,full?700:60))]).finally(()=>requestAnimationFrame(frame))}}
