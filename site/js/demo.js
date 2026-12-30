import{html,useEffect,useRef,useState}from'../lib/preact.js';
// 그래픽 용어: 공과 기둥이 있는 장면 하나에서 효과(id)와 세기(k)만 바꾼다.
const FS=`#define ID __N__
precision highp float;uniform vec2 R;uniform float T,k;const int id=ID;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.3));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
float K(int n){return id==n?k:0.;}
float px(float t){return id==6?sin(t*2.4)*1.7:-.15;}
float mapd(vec3 p,float t,out float m){vec3 q=p-vec3(px(t),.85,0.);float r=.85;
 if(id==15)r+=k*.22*(ns(vec2(atan(q.z,q.x)*3.,q.y*4.)+4.)-.35)*2.;
 float s=(length(q)-r)*(id==15?.6:1.);vec3 b=p-vec3(1.75,.7,1.5);b.x=mod(b.x+1.,2.)-1.;b.z=p.z-2.4;float c=length(max(abs(b)-vec3(.16,.9,.16),0.))-.03;
 float g=p.y,d=s;m=1.;if(c<d){d=c;m=2.;}if(g<d){d=g;m=0.;}return d;}
float mp(vec3 p,float t){float m;return mapd(p,t,m);}
vec3 nor(vec3 p,float t){vec2 e=vec2(.002,0.);return normalize(vec3(mp(p+e.xyy,t)-mp(p-e.xyy,t),mp(p+e.yxy,t)-mp(p-e.yxy,t),mp(p+e.yyx,t)-mp(p-e.yyx,t)));}
vec3 L(){return normalize(vec3(-.65,.8,-.45));}
vec3 sky(vec3 d){vec3 a=mix(vec3(.80,.84,.97),vec3(.42,.52,.92),clamp(d.y*1.4+.1,0.,1.));
 
#if ID==5
float K5=k;{vec3 s=mix(vec3(1.,.55,.28),vec3(.16,.2,.5),clamp(d.y*1.6+.12,0.,1.));s+=vec3(1.,.75,.4)*pow(max(dot(d,normalize(vec3(-.7,.25,-.6))),0.),24.)*2.;s*=.72+.5*fbm(d.xz/(abs(d.y)+.25)*1.6);if(d.y<0.)s=vec3(.22,.16,.17);a=mix(a,s,K5);}
#endif
return a;}
float sh(vec3 p,vec3 l,float t,float w){float r=1.,d=.03;for(int i=0;i<26;i++){float h=mp(p+l*d,t);r=min(r,w*h/d);d+=clamp(h,.03,.3);if(r<.01||d>6.)break;}return clamp(r,0.,1.);}
bool march(vec3 o,vec3 d,float t,out vec3 p,out float m,out float z,out float near){z=0.;near=9.;m=0.;for(int i=0;i<72;i++){p=o+d*z;float mm,h=mapd(p,t,mm);if(mm>.5&&mm<1.5)near=min(near,h/(z*.3+.1));if(h<.002){m=mm;return true;}z+=h;if(z>14.)break;}return false;}
vec3 base(vec3 p,float m,float t){if(m<.5){float c=mod(floor(p.x*1.2)+floor(p.z*1.2),2.);return mix(vec3(.62,.66,.78),vec3(.74,.78,.88),c);}if(m>1.5)return vec3(.30,.36,.62);return vec3(.22,.32,.95);}
vec3 lit(vec3 p,vec3 d,float m,float t,float z,bool full){vec3 n=nor(p,t),l=L(),c=base(p,m,t);float rough=.28,met=0.;
 if(m>.5&&m<1.5){if(id==2)rough=mix(.06,.95,k);if(id==10){met=k;rough=.18;c=mix(c,vec3(1.,.80,.42),k);}if(id==4||id==5)rough=.12;
  if(id==1){vec3 q=p-vec3(px(t),.85,0.);vec2 u=vec2(atan(q.z,q.x)*2.6,q.y*5.);u.x+=.5*mod(floor(u.y),2.);vec2 f=fract(u)-.5;vec2 e=smoothstep(.36,.5,abs(f))*sign(f);vec3 tx=normalize(cross(vec3(0.,1.,0.),n)),ty=cross(n,tx);n=normalize(n+k*(tx*e.x-ty*e.y)*1.1);c*=1.-.35*k*max(abs(e.x),abs(e.y));}}
 float w=id==19?60.*pow(.045,k):14.,s=sh(p+n*.01,l,t,w),nl=max(dot(n,l),0.);float df=nl*s;
 if(id==13){float b=nl*s;df=mix(df,.12+.38*smoothstep(.1,.12,b)+.5*smoothstep(.55,.57,b),k);}
 float ao=1.;
#if ID==9
{float a=0.;for(int i=1;i<6;i++){float e=.09*float(i);a+=(e-mp(p+n*e,t))/float(i);}ao=mix(1.,clamp(1.-1.7*a,0.,1.),k);}
#endif

 vec3 am=sky(n)*(id==9?.62:.42)*ao,col=c*(am+vec3(1.25,1.18,1.05)*df*(1.-met));
 vec3 r=reflect(d,n);float g=mix(420.,3.,sqrt(rough)),sp=pow(max(dot(r,l),0.),g)*s*mix(2.6,.12,rough);float fr=pow(1.-max(dot(n,-d),0.),4.);
 if(m>.5&&m<1.5){vec3 e=sky(r);if(r.y<0.)e=mix(e,vec3(.62,.66,.78)*(.75+.35*step(.5,fract((floor(r.x*4./(.2-r.y))+floor(r.z*4./(.2-r.y)))*.5))),.75);if(met>0.)e*=1.35;col+=sp*(id==13?1.-k:1.);col=mix(col,e*(met>0.?c:vec3(1.)),clamp((met*.85+fr*.35+(id==5?k*.55:0.))*(1.-rough*.8),0.,1.));
  if(id==11)col+=vec3(.55,.85,1.)*pow(1.-max(dot(n,-d),0.),2.6)*k*1.9;
  if(id==16||id==8){vec3 q=p-vec3(px(t),.85,0.);float b=smoothstep(.14,.1,abs(q.y+.1*sin(atan(q.z,q.x)*4.)));vec3 em=vec3(1.,.42,.25);col=id==16?mix(col*mix(1.,.35,k),col*mix(1.,.35,k)+em*2.,b*k):mix(col*.45,em*1.9,b);}
  if(id==17){float b=pow(max(dot(d,l)*.5+.5,0.),2.)*.9+max(0.,.45-abs(dot(n,l)))*1.3;col=mix(c=vec3(.93,.72,.62)*(am+df),vec3(.93,.72,.62)*(am+df*.8+.12)+vec3(.95,.2,.12)*b*.75,k);}
  if(id==24){float v=fbm((p.xy-vec2(px(t),0.))*4.);float e=mix(.1,.8,k);if(v<e+.03)col=vec3(1.,.5,.15)*2.;}}
 return col;}
vec3 shot(vec2 u,float t,vec3 j,out float gl){vec3 o=vec3(0.,1.35,-4.3)+j;vec3 ta=vec3(0.,.8,0.);vec3 f=normalize(ta-vec3(0.,1.35,-4.3)),r=normalize(cross(vec3(0.,1.,0.),f)),up=cross(f,r);vec3 fp=vec3(0.,1.35,-4.3)+(f+u.x*r+u.y*up)*3.9/1.;vec3 d=normalize(fp-o);d=normalize(mix(normalize(f*2.15+u.x*r+u.y*up),normalize(vec3(0.,1.35,-4.3)+normalize(f*2.15+u.x*r+u.y*up)*4.2-o),step(.0001,length(j))));
 vec3 p;float m,z,ne;vec3 c;gl=0.;bool hit=march(o,d,t,p,m,z,ne);vec3 oc=vec3(px(t),.85,0.)-o;float ds=length(oc-d*dot(oc,d))-.85;

#if ID==24
 if(hit&&m>.5&&m<1.5){if(fbm((p.xy-vec2(px(t),0.))*4.)<mix(.1,.8,k)*step(.01,k)){vec3 q=vec3(px(t),.85,0.);float b=dot(o-q,d);hit=false;float zz=(-b+sqrt(max(b*b-dot(o-q,o-q)+.75,0.)))+.05;vec3 oo=o+d*zz;float z2;hit=march(oo,d,t,p,m,z2,ne);z=zz+z2;}}
#endif

 if(hit){c=lit(p,d,m,t,z,true);
#if ID==4
if(m<.5){vec3 rd=reflect(d,vec3(0.,1.,0.)),q;float mm,zz,n2;vec3 rc=march(p+vec3(0.,.02,0.),rd,t,q,mm,zz,n2)?lit(q,rd,mm,t,zz,false):sky(rd);c=mix(c,rc,k*.72);}
#endif
if(id!=18)c=mix(c,sky(vec3(d.x,.0,d.z)),1.-exp(-.0016*z*z*z*.35));}else{c=sky(d);z=14.;}
 if(id==14&&(!hit||m<.5||m>1.5))c=mix(c,vec3(.03,.04,.08),(1.-smoothstep(.055*k,.055*k+.012,ds))*step(.02,k));
 if(id==18)c=mix(c,vec3(.80,.84,.95),k*(1.-exp(-.03*z*z))*.98);

#if ID==3
 {c*=mix(1.,.5,k);float a=0.;vec3 l=L();for(int i=0;i<18;i++){float zz=(float(i)+h1(u*91.+float(i)))*z/18.;if(zz>8.)break;vec3 q=o+d*zz;a+=sh(q,l,t,40.)*smoothstep(.45,.9,sin(q.x*3.4+q.y*2.7)*.5+.5)*exp(-q.y*.18);}c+=vec3(1.,.86,.6)*a/18.*k*1.5;}
#endif
 if(id==8)gl=exp(-max(ds,0.)*1.9);return c;}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/R.y,s=gl_FragCoord.xy/R;vec3 c;float g,t=T;

#if ID>=40
vec2 p=vec2(u.x,u.y)*2.6;float v;

#if ID==40
v=mix(h1(floor(gl_FragCoord.xy/R.y*64.)),fbm(p*1.3+T*.12),smoothstep(0.,1.,k));c=mix(vec3(.05,.07,.13),vec3(.86,.89,1.),v);
#endif
#if ID==41
vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 w;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),q=h2(i+o);q=mix(vec2(.5),.5+.42*sin(T*.6+6.28*q),k);float d=length(o+q-f);if(d<a){b=a;a=d;w=i+o;}else if(d<b)b=d;}c=mix(vec3(.13,.2,.75),vec3(.72,.78,1.),h1(w))*smoothstep(.0,.07,b-a);
#endif
#if ID==42
float o=1.+k*5.,a=.5,q=0.,n=0.;vec2 z=p*.9+vec2(T*.05,0.);for(int i=0;i<6;i++){float w=clamp(o-float(i),0.,1.);q+=a*w*ns(z);n+=a*w;z=z*2.03+7.1;a*=.5;}v=q/n;float hh=v*1.25-.1;c=mix(vec3(.08,.13,.4),mix(vec3(.45,.52,.85),vec3(1.),smoothstep(.5,.85,hh)),smoothstep(.2,.55,hh));
#endif
#if ID==43
vec2 q=vec2(fbm(p+T*.06),fbm(p+5.2-T*.05)),w=vec2(fbm(p+3.4*q+1.7),fbm(p+3.4*q+9.2));v=fbm(p+k*3.6*w);c=mix(vec3(.05,.08,.32),vec3(.8,.85,1.),smoothstep(.25,.75,v));c=mix(c,vec3(1.,.5,.35),k*.55*smoothstep(.45,.8,w.x));
#endif
#if ID==44
vec2 q=p+vec2(0.,T*k*1.6);float a=fbm(q*vec2(2.2,.6)),b=fbm(q*vec2(3.7,.9)+vec2(4.,T*k*.9));v=smoothstep(.35,.75,(a+b)*.55);c=mix(vec3(.1,.25,.8),vec3(.88,.95,1.),v);
#endif
gl_FragColor=vec4(c,1.);
#else
#if ID==6
c=vec3(0.);for(int i=0;i<10;i++)c+=shot(u,t-k*.2*(float(i)+h1(u*77.))/10.,vec3(0.),g);c/=10.;
#elif ID==12
c=vec3(0.);for(int i=0;i<14;i++){float a=float(i)*2.4,r=sqrt(float(i)/14.)*.32*k;c+=shot(u,t,vec3(cos(a)*r,sin(a)*r,0.),g);}c/=14.;
#elif ID==21
vec2 o=u*dot(u,u)*.022*k;c=vec3(shot(u+o,t,vec3(0.),g).r,shot(u,t,vec3(0.),g).g,shot(u-o,t,vec3(0.),g).b);
#else
c=shot(u,t,vec3(0.),g);
#endif
 if(id==8)c=c*.75+vec3(1.,.45,.28)*g*k*.95;
 if(id==20)c*=1.-k*smoothstep(.35,1.25,length((s-.5)*vec2(1.5,1.7)));
 if(id==22){float y=dot(c,vec3(.3,.6,.1));vec3 q=c+mix(vec3(-.10,.04,.12),vec3(.16,.05,-.13),smoothstep(.15,.85,y));q=(q-.5)*1.18+.47;c=mix(c,q,k);}
 if(id==23){vec2 q=floor(gl_FragCoord.xy/R.y*110.);vec2 a=mod(q,4.);float b=0.;b=mod(a.x+a.y*2.,4.)*4.+mod(a.x*3.+a.y,4.);float y=dot(c,vec3(.3,.6,.1));float v=floor(y*3.+b/16.)/3.;vec3 e=mix(vec3(.06,.09,.3),vec3(.88,.92,1.),clamp(v,0.,1.));c=mix(c,e,step(.02,k)*min(1.,k*1.5));}
 if(id==30)c+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*k*.5*(1.2-dot(c,vec3(.33)));
 gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.92)),1.);
#endif
}`;
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function loop(el,draw){let id=0,vis=true,t0=performance.now(),last=t0;const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting});io.observe(el);const f=n=>{id=requestAnimationFrame(f);if(!vis||document.hidden)return;const dt=Math.min(.05,(n-last)/1e3);last=n;draw((n-t0)/1e3,dt)};if(still()){for(let i=1;i<90;i++)draw(i/60,1/60)}else id=requestAnimationFrame(f);return()=>{cancelAnimationFrame(id);io.disconnect()}}
function Scene({n}){const c=useRef(),k0=n===24?.5:.8,kr=useRef(k0),red=useRef(null),[k,setK]=useState(k0),[bad,setBad]=useState(false);
  useEffect(()=>{const el=c.current,gl=el.getContext('webgl',{antialias:false,preserveDrawingBuffer:true});if(!gl){setBad(true);return}
    const heavy=[3,6,12,21].includes(n),q=heavy?.8:n>=40?1:Math.min(devicePixelRatio||1,1.5),w=el.clientWidth,h=el.clientHeight;el.width=w*q;el.height=h*q;
    const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,FS]]){const S=gl.createShader(t);gl.shaderSource(S,s.replace('__N__',n));gl.compileShader(S);if(!gl.getShaderParameter(S,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(S));setBad(true);return}gl.attachShader(P,S)}
    gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(P));setBad(true);return}gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    const U=x=>gl.getUniformLocation(P,x),uT=U('T'),uk=U('k');gl.viewport(0,0,el.width,el.height);gl.uniform2f(U('R'),el.width,el.height);let lk=-1;const mv=n===6||n===30||n>=40;
    let lt=-1;const d=t=>{if(lk===kr.current&&(!mv||t-lt<.031))return;lt=t;lk=kr.current;gl.uniform1f(uT,t);gl.uniform1f(uk,lk);gl.drawArrays(gl.TRIANGLES,0,3)};red.current=()=>{lk=-1;d(1.5)};const stop=still()?(d(1.5),()=>{}):loop(el,d);
    return()=>{stop();gl.getExtension('WEBGL_lose_context')?.loseContext()}},[n]);
  return bad?null:html`<div class="demo"><canvas ref=${c}/><label><span>끔</span><input type="range" min="0" max="1" step=".01" value=${k} aria-label="효과 세기" onInput=${e=>{kr.current=+e.target.value;setK(kr.current);if(still())red.current?.()}}/><span>강함</span></label></div>`}

// 움직임 용어: 회색은 그냥, 파랑은 적용한 것.
const B='#7C8BFF',W='#FFFFFF',GY='#5B6280',RD='#FF6A4A',cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),cub=x=>1-(1-x)**3;
const EASE={lerp:u=>cl(u/.9),out:u=>cub(cl(u/.9)),in:u=>cl(u/.9)**3,inout:u=>{const x=cl(u/.9);return x<.5?4*x**3:1-(-2*x+2)**3/2},tween:u=>{const x=cl(u/.9);return x<.5?2*x*x:1-(-2*x+2)**2/2},back:u=>{const x=cl(u/.8)-1;return 1+2.70158*x**3+1.70158*x*x},damp:u=>1-Math.exp(-5.5*u),smooth:u=>1-(1+8*u)*Math.exp(-8*u),step:u=>Math.floor(cl(u/.9)*5)/5,spring:u=>1-Math.exp(-4.5*u)*(Math.cos(13*u)+.346*Math.sin(13*u)),antic:u=>{const x=cl(u/1.1);return x<.35?-.13*Math.sin(Math.PI*x/.35*.5+0):-.13+1.13*cub((x-.35)/.65)},curve:u=>{const x=cl(u/1);return x<.6?.75*(x/.6)**2:.75+.25*cub((x-.6)/.4)},knock:u=>cub(cl(u/.45)),inertia:u=>1-(1+3.4*u)*Math.exp(-3.4*u)};
const NAME={lerp:['순간 이동','러프'],step:['연속','디스크리트'],inertia:['바로 멈춤','관성'],knock:['그대로','넉백']};
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()},box=(g,x,y,w,h,c,r=5)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},txt=(g,t,x,y,c=GY,a='left')=>{g.fillStyle=c;g.font='600 13px "Pretendard Variable",Pretendard,sans-serif';g.textAlign=a;g.fillText(t,x,y)},ln=(g,p,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
function ease(kind){const f=EASE[kind],base=kind==='lerp'?()=>1:kind==='step'?EASE.lerp:kind==='knock'?()=>0:EASE.lerp,[n0,n1]=NAME[kind]||['리니어','적용'];
  return(g,W0,H,t)=>{const P=1.9,n=Math.floor(t/P),u=t-n*P,x0=26,x1=W0-120,X=(f,flip)=>x0+(x1-x0)*(flip?1-f:f),fl=n%2&&kind!=='knock';
    [[n0,base,GY,46],[n1,f,B,112]].forEach(([nm,fn,c,y])=>{ln(g,[[x0,y],[x1,y]],'#262B40',2);for(let i=1;i<7;i++){const v=u-i*.03;if(v>0){g.globalAlpha=.28-.04*i;dot(g,X(fn(v),fl),y,11-i*.5,c)}}g.globalAlpha=1;dot(g,X(fn(u),fl),y,12,c);txt(g,nm,x0-10,y+31,c)});
    const gx=W0-84,gw=66,gy=38,gh=84,p=[];for(let i=0;i<=40;i++)p.push([gx+gw*i/40,gy+gh-gh*f(i/40*1.2)]);ln(g,[[gx,gy],[gx,gy+gh],[gx+gw,gy+gh]],'#3A4160',1.5);ln(g,p,B,2.5);if(u<1.2)dot(g,gx+gw*u/1.2,gy+gh-gh*f(u),4.5,W)}}
const hop=(t,P=1.1)=>{const u=(t%P)/P;return 4*u*(1-u)};
const SIM={
squash(g,w,h,t){[[w*.3,GY,0,'그냥'],[w*.7,B,1,'적용']].forEach(([x,c,on,n])=>{const P=1,u=t%P/P,y=4*u*(1-u),v=Math.abs(1-2*u),im=u<.09||u>.91;let sx=1,sy=1;if(on){if(im){const q=u<.09?1-u/.09:(u-.91)/.09;sy=1-.38*q;sx=1+.3*q}else{sy=1+.2*v;sx=1/sy}}g.save();g.translate(x,h-34-y*86);g.scale(sx,sy);dot(g,0,-17,17,c);g.restore();box(g,x-38,h-33,76,3,'#262B40',2);txt(g,n,x,h-10,c,'center')})},
follow(g,w,h,t,dt,s){s.a??=Array.from({length:7},()=>[0,0]);const x=w/2+EASE.inout(t%1.6)*(Math.floor(t/1.6)%2?-150:150)*1+(Math.floor(t/1.6)%2?75:-75);let px=x,py=52;s.a.forEach((p,i)=>{p[0]+=(px-p[0])*(1-Math.exp(-dt*(20-i*1.6)));p[1]=py+13;px=p[0];py=p[1]});ln(g,[[x,52],...s.a],B,7);dot(g,x,46,18,W);txt(g,'몸',x,51,'#0E111C','center')},
inertia:null,
shake(g,w,h,t){const u=t%1.7,tr=Math.max(0,1-u/.55)**2,ox=tr*13*Math.sin(u*71),oy=tr*9*Math.sin(u*93+1);g.save();g.translate(ox,oy);box(g,40,h-46,w-80,8,'#262B40');box(g,w/2-70,h-92,40,46,B);box(g,w/2+34,h-76,34,30,GY);if(u<.25){g.globalAlpha=1-u*4;dot(g,w/2+10,h-66,14+u*130,RD);g.globalAlpha=1}g.restore();box(g,20,20,w-40,6,'#1E2234',3);box(g,20,20,(w-40)*tr,6,RD,3);txt(g,'흔들림 세기',20,44)},
hitstop(g,w,h,t){[[52,GY,0,'그냥'],[122,B,.16,'적용']].forEach(([y,c,s,n])=>{let u=t%1.8;const hit=.45;let v=u<hit?u:u<hit+s?hit:u-s;const x=30+v/hit*(w*.5-52),X=v<=hit?x:w*.5-22-(v-hit)*30;const k=v>hit?cub(cl((v-hit)/.5))*w*.28:0;box(g,w*.5+k,y-22,30,38,u>=hit&&u<hit+s+.04?W:GY,7);dot(g,X,y-3,14,c);if(u>=hit&&u<hit+s+.1)for(let i=0;i<6;i++){const a=i*1.05;ln(g,[[w*.5-6+Math.cos(a)*16,y-3+Math.sin(a)*16],[w*.5-6+Math.cos(a)*25,y-3+Math.sin(a)*25]],RD,3)}txt(g,n,16,y-24,c)})},
jitter(g,w,h,t){[[50,RD,7,'지터'],[118,B,0,'보간']].forEach(([y,c,j,n])=>{const x=40+(t*70)%(w-80);ln(g,[[30,y+18],[w-30,y+18]],'#262B40');box(g,x-13+(j?Math.sign(Math.sin(t*95))*j*.45:0),y-10,26,26,c,7);txt(g,n,16,y-18,c)})},
parallax(g,w,h,t){[[.12,46,58,'#1E2440'],[.3,34,40,'#2C3560'],[.6,24,28,'#4655B0']].forEach(([s,r,b,c],i)=>{for(let k=-1;k<9;k++){const p=w/5*(1.4-i*.25),x=((k*p-t*90*s)%(p*9)+p*9)%(p*9)-p;g.fillStyle=c;g.beginPath();g.moveTo(x-r*1.3,h-28);g.lineTo(x,h-28-r*2+i*8);g.lineTo(x+r*1.3,h-28);g.fill()}});box(g,0,h-28,w,28,B,0);for(let k=0;k<12;k++)box(g,((k*50-t*90)%600+600)%600-50,h-20,24,5,'#AEB8FF',3);dot(g,w*.32,h-42-hop(t,.5)*7,13,W)},
dead(g,w,h,t,dt,s){s.c??=w/2;const p=w/2+Math.sin(t*.9)*92+Math.sin(t*3.1)*18,d=38,o=p-s.c;if(Math.abs(o)>d)s.c+=(o-Math.sign(o)*d)*(1-Math.exp(-dt*8));for(let i=0;i<14;i++)box(g,i*40-10,h-34,18,4,'#262B40',2);g.strokeStyle=GY;g.lineWidth=2;g.strokeRect(s.c-98,22,196,104);g.fillStyle='rgba(124,139,255,.2)';g.fillRect(s.c-d,22,d*2,104);dot(g,p,78,12,W);txt(g,'데드 존',s.c,40,B,'center');txt(g,'카메라',s.c-90,118,GY)},
look(g,w,h,t,dt,s){s.o??=0;const dir=Math.sin(t*.9)>0?1:-1,p=w/2-Math.cos(t*.9)*70;s.o+=(dir*42-s.o)*(1-Math.exp(-dt*4));const c=p+s.o;g.strokeStyle=B;g.lineWidth=2.5;g.strokeRect(c-88,26,176,100);for(let i=0;i<14;i++)box(g,i*40-10,h-34,18,4,'#262B40',2);dot(g,p,80,12,W);ln(g,[[p+dir*20,80],[p+dir*40,80],[p+dir*33,73]],RD,3);ln(g,[[p+dir*40,80],[p+dir*33,87]],RD,3);txt(g,'카메라',c-80,44,B)},
ik(g,w,h,t){const o=[w/2-50,28],l=58,T=[w/2+22+Math.cos(t*1.3)*52,92+Math.sin(t*2.1)*30],dx=T[0]-o[0],dy=T[1]-o[1],d=Math.min(l*2-.5,Math.hypot(dx,dy)),a=Math.atan2(dy,dx),b=Math.acos(d/(2*l)),e=[o[0]+Math.cos(a-b)*l,o[1]+Math.sin(a-b)*l],f=[o[0]+Math.cos(a)*d,o[1]+Math.sin(a)*d];ln(g,[o,e,f],B,13);dot(g,...o,9,W);dot(g,...e,7,W);g.strokeStyle=RD;g.lineWidth=2.5;g.beginPath();g.arc(...T,13,0,7);g.stroke();txt(g,'목표',T[0]+19,T[1]+5,RD)},
jump(g,w,h,t){const u=t%1.5;box(g,20,h-34,w-40,3,'#262B40',2);[[w*.3,GY,150,'톡',.1],[w*.7,B,275,'꾹',.4]].forEach(([x,c,v,n,p])=>{const G2=760,y=Math.max(0,v*u-G2*u*u/2);dot(g,x,h-48-y,13,c);box(g,x-24,h-24,48,18,u<p?RD:'#1E2234',6);txt(g,n,x,h-10,u<p?W:GY,'center')})},
knock:null,
juice(g,w,h,t,dt,s){const u=t%1.5,x=w*.5;[[w*.28,0,'그냥',GY],[w*.72,1,'주스',B]].forEach(([x,on,n,c])=>{const a=u<.5;if(a)dot(g,x,74+(on?Math.sin(t*6)*3:0),14,'#FFD27A');else if(on){const v=(u-.5)/.5;if(v<1){for(let i=0;i<9;i++){const q=i*.7;dot(g,x+Math.cos(q)*cub(v)*48,74+Math.sin(q)*cub(v)*36+v*v*16,4*(1-v),i%2?'#FFD27A':W)}g.globalAlpha=1-v;g.strokeStyle='#FFD27A';g.lineWidth=3;g.beginPath();g.arc(x,74,14+cub(v)*26,0,7);g.stroke();txt(g,'+10',x,54-cub(v)*24,W,'center');g.globalAlpha=1}}txt(g,n,x,h-12,c,'center')})},
particle(g,w,h,t,dt,s){s.p??=[];s.a=(s.a||0)+dt*70;while(s.a>1){s.a--;const a=-Math.PI/2+(Math.random()-.5)*.9,v=90+Math.random()*90;s.p.push({x:w/2,y:h-26,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,m:.6+Math.random()*.7})}s.p=s.p.filter(p=>(p.l+=dt)<p.m);for(const p of s.p){p.vy+=110*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const q=1-p.l/p.m;g.globalAlpha=q;dot(g,p.x,p.y,1+5*q,q>.6?'#FFE2A0':q>.3?RD:'#7A3BFF')}g.globalAlpha=1;txt(g,`살아 있는 조각 ${s.p.length}개`,16,26)},
boids(g,w,h,t,dt,s){s.b??=Array.from({length:46},()=>({x:Math.random()*w,y:Math.random()*h,a:Math.random()*7}));for(const b of s.b){let sx=0,sy=0,ax=0,ay=0,cx=0,cy=0,n=0;for(const o of s.b){const dx=o.x-b.x,dy=o.y-b.y,d=Math.hypot(dx,dy);if(o===b||d>46)continue;n++;ax+=Math.cos(o.a);ay+=Math.sin(o.a);cx+=dx;cy+=dy;if(d<16){sx-=dx/(d+.1);sy-=dy/(d+.1)}}let vx=Math.cos(b.a)*2,vy=Math.sin(b.a)*2;if(n){vx+=ax/n+cx/n*.03+sx*.9;vy+=ay/n+cy/n*.03+sy*.9}if(b.x<24)vx+=1.4;if(b.x>w-24)vx-=1.4;if(b.y<24)vy+=1.4;if(b.y>h-24)vy-=1.4;const q=Math.atan2(vy,vx);b.a+=Math.atan2(Math.sin(q-b.a),Math.cos(q-b.a))*Math.min(1,dt*5);b.x+=Math.cos(b.a)*62*dt;b.y+=Math.sin(b.a)*62*dt}for(const b of s.b){g.save();g.translate(b.x,b.y);g.rotate(b.a);g.fillStyle=B;g.beginPath();g.moveTo(8,0);g.lineTo(-5,4.5);g.lineTo(-5,-4.5);g.fill();g.restore()}},
flash(g,w,h,t){const u=t%1.4,x=w*.68;[[w*.28,GY,'그냥',0],[w*.72,B,'적용',1]].forEach(([x,c,n,on])=>{const k=u<.35?u/.35:1-cl((u-.35)/.4),hit=u>=.35&&u<.46;dot(g,x-74+k*34,72,10,GY);box(g,x-18,42,46,60,on&&hit?W:on?B:'#4655B0',12);if(!(on&&hit)){dot(g,x-4,62,3.5,'#0E111C');dot(g,x+12,62,3.5,'#0E111C')}txt(g,n,x,h-14,on?B:GY,'center')})},
impact(g,w,h,t){const u=t%1.4;[[w*.28,0,'그냥',GY],[w*.72,1,'적용',B]].forEach(([x,on,n,c])=>{const k=u<.4?(u/.4)**2:1-cub(cl((u-.4)/.5));box(g,x+14,36,30,70,'#2C3560',8);dot(g,x-66+k*66,72,13,c);const v=(u-.4)/.4;if(on&&v>0&&v<1)for(let i=0;i<12;i++){const a=Math.PI+(i/11-.5)*2.1,d=cub(v)*(34+i*7%30),e=d+10*(1-v);ln(g,[[x+12+Math.cos(a)*d,72+Math.sin(a)*d],[x+12+Math.cos(a)*e,72+Math.sin(a)*e]],i%3?'#FFD27A':RD,3.5*(1-v)+.5)}txt(g,n,x,h-14,c,'center')})},
sound(g,w,h,t){const P=1.6,u=t%P,x0=92,x1=w-20;[['낮은 쿵',B,.16,3.2,20],['중간 퍽',W,.34,8,15],['높은 챙',RD,.7,14,11]].forEach(([n,c,f,d,A],i)=>{const y=34+i*42,p=[];for(let x=x0;x<=x1;x+=1.5){const s=(x-x0)/(x1-x0)*P-.12;p.push([x,y-(s>0?Math.sin(s*f*220)*A*Math.exp(-s*d):0)])}g.globalAlpha=.32;ln(g,p,c,2);g.globalAlpha=1;const q=p.filter(([x])=>x<x0+(x1-x0)*u/P);if(q.length>1)ln(g,q,c,2.5);txt(g,n,16,y+5,c)});const X=x0+(x1-x0)*u/P;ln(g,[[X,12],[X,h-14]],'#3A4160',1.5)},
slowmo(g,w,h,t){const P=3.4,u=t%P,f=s=>s<.5?s:s<2?.5+(s-.5)*.2:.8+(s-2),T0=f(u),slow=u>=.5&&u<2;[[48,GY,u,'그냥'],[116,B,T0,'적용']].forEach(([y,c,s,n],i)=>{const v=s-.45,x=w*.42;if(v<0)dot(g,x-30+v*170,y,10,c);box(g,x-10+Math.max(0,v)*90,y-20-Math.max(0,v)*20,26,40,v>1.6?'#0E111C':'#4655B0',7);if(v>0&&v<1.3){dot(g,x-30-v*30,y,10,c);for(let k=0;k<10;k++){const a=k*.63;dot(g,x+Math.cos(a)*v*130,y+Math.sin(a)*v*46+v*v*20,Math.max(0,4*(1-v/1.3)),k%2?'#FFD27A':RD)}}txt(g,n,16,y-22,c)});txt(g,slow?'시간 0.2배':'시간 1배',w-16,h-12,slow?'#FFD27A':GY,'right')},
react(g,w,h,t){[['움찔',.2,0],['휘청',.55,0],['무릎',.35,1]].forEach(([n,a,kn],i)=>{const x=w*(.2+i*.3),u=t%2,v=u-.4,k=v<0?0:kn?cub(cl(v/.5))*(1-cl((v-1.2)/.3)):Math.exp(-v*(i?2.6:7))*Math.cos(v*(i?7:3)),L=kn?k*.35:a*k,dy=kn?k*22:0,dx=i===1&&v>0?cub(cl(v/.7))*14*(1-cl((v-1.1)/.4)):0,X=x+dx,y=h-36;const hip=[X,y-34+dy],nk=[hip[0]+Math.sin(L)*36,hip[1]-Math.cos(L)*36];ln(g,[[x-34,y+3],[x+38,y+3]],'#262B40',3);ln(g,[[X-9,y],[X-9-(kn?k*8:0),y-17+dy*.55],hip],B,8);ln(g,[[X+10,y],[X+10+(kn?k*12:0),y-17+dy*.3],hip],B,8);ln(g,[hip,nk],B,14);dot(g,nk[0]+Math.sin(L*1.5)*14,nk[1]-Math.cos(L*1.5)*14,10,W);if(v>-.12&&v<.1)dot(g,x-24,y-58,5+i*2.5,RD);txt(g,n,x,h-10,GY,'center')})},
smear(g,w,h,t){const P=1.3,u=t%P,F=Math.floor(u*24),f=F/24,a=s=>-2.3+3.1*(s<.3?0:s<.46?(s-.3)/.16:1);[[w*.28,0,'그냥',GY],[w*.72,1,'적용',B]].forEach(([x,on,n,c])=>{const q=a(f),mid=f>.3&&f<.46,p=[x-18,86];if(on&&mid){g.fillStyle=c;g.beginPath();g.moveTo(...p);g.arc(p[0],p[1],66,q-1.15,q+.12);g.closePath();g.fill()}else ln(g,[p,[p[0]+Math.cos(q)*60,p[1]+Math.sin(q)*60]],c,8);dot(g,p[0],p[1],12,W);txt(g,n,x,h-10,c,'center')})},
trail(g,w,h,t){const P=1.5,u=t%P,a=s=>-2.5+3.4*(1-(1-cl((s-.3)/.3))**3);[[w*.28,0,'그냥',GY],[w*.72,1,'적용',B]].forEach(([x,on,n,c])=>{const p=[x-14,84];if(on)for(let i=0;i<26;i++){const s=u-i*.007,q0=a(s-.007),q1=a(s);if(Math.abs(q1-q0)<.002)continue;g.globalAlpha=(1-i/26)*.85;g.fillStyle=i<5?W:B;g.beginPath();g.arc(p[0],p[1],64,q0,q1+.004);g.arc(p[0],p[1],64-34*(1-i/26),q1+.004,q0,true);g.fill()}g.globalAlpha=1;const q=a(u);ln(g,[p,[p[0]+Math.cos(q)*62,p[1]+Math.sin(q)*62]],W,5);dot(g,p[0],p[1],12,c);txt(g,n,x,h-10,c,'center')})},
punch(g,w,h,t){const u=t%1.5,v=u-.45,z=v<0?0:v<.05?v/.05:1-cub(cl((v-.05)/.3));[[0,'그냥',GY],[1,'적용',B]].forEach(([on,n,c],i)=>{const W1=w/2-24,x=16+i*(w/2-4),s=1+(on?z*.24:0);g.save();g.beginPath();g.roundRect(x,14,W1,108,12);g.clip();g.fillStyle='#1E2440';g.fillRect(x,14,W1,108);g.translate(x+W1/2,72);g.scale(s,s);for(let k=-4;k<5;k++)box(g,k*30-10,34,18,4,'#4655B0',2);box(g,8,-8,26,38,v>0&&v<.08?W:'#4655B0',7);const k=u<.45?(u/.45)**3:1-cub(cl(v/.5));dot(g,-48+k*42,12,12,c);g.restore();txt(g,n,x+W1/2,h-14,c,'center')})},
cshadow(g,w,h){[[w*.28,'#17181C','그냥',GY],[w*.72,'#6B4FC4','적용',B]].forEach(([x,s,n,c])=>{box(g,x-72,14,144,112,'#F4D9A8',14);g.save();g.beginPath();g.roundRect(x-72,14,144,112,14);g.clip();g.globalAlpha=.8;g.fillStyle=s;g.beginPath();g.ellipse(x+26,104,50,11,0,0,7);g.fill();g.globalAlpha=1;dot(g,x-6,70,34,'#FF8A5C');g.globalAlpha=.72;dot(g,x-6,70,34,s);g.globalAlpha=1;g.beginPath();g.arc(x-6,70,34,0,7);g.clip();dot(g,x-19,57,34,'#FF8A5C');g.restore();g.globalAlpha=1;txt(g,n,x,h-12,c,'center')})},
halftone(g,w,h,t){const r=54,y=74,L=Math.sin(t*.7)*.6;[[w*.28,0,'그냥',GY],[w*.72,1,'적용',B]].forEach(([x,on,n,c])=>{const lx=x-24+L*20,q=g.createRadialGradient(lx,y-24,4,x,y,r*1.25);q.addColorStop(0,'#fff');q.addColorStop(1,on?'#fff':'#1B2450');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill();if(on){g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();for(let i=-16;i<17;i++)for(let j=-16;j<17;j++){const X=x+(i+j)*4.2,Y=y+(i-j)*4.2,d=Math.hypot(X-lx,Y-y+24)/(r*1.45),s=cl((d-.32)*1.5)*4.6;if(s>.3&&Math.hypot(X-x,Y-y)<r+5)dot(g,X,Y,s,'#2036F5')}g.restore()}txt(g,n,x,h-10,c,'center')})},
speed(g,w,h,t){const on=t%3>1.2,x=w/2,y=72,s=Math.floor(t*18);for(let k=0;k<12;k++)box(g,((k*52-t*(on?420:90))%624+624)%624-52,h-32,28,4,'#2C3560',2);const y1=y+Math.sin(t*(on?22:9))*2;box(g,x-15,y1-22,30,46,B,10);dot(g,x+4,y1-8,3.5,W);if(on)for(let i=0;i<44;i++){const a=i/44*6.283+Math.sin(i*91+s)*.06,r=.62+.3*Math.abs(Math.sin(i*37.7+s*3)),R=1.6,cx=Math.cos(a),sy=Math.sin(a),d=.012;g.fillStyle=W;g.globalAlpha=.85;g.beginPath();g.moveTo(x+cx*r*w*.42,y+sy*r*92);g.lineTo(x+Math.cos(a-d*2)*R*w*.42,y+Math.sin(a-d*2)*R*92);g.lineTo(x+Math.cos(a+d*2)*R*w*.42,y+Math.sin(a+d*2)*R*92);g.fill()}g.globalAlpha=1;txt(g,on?'적용':'그냥',16,h-10,on?B:GY)},
palette(g,w,h){const A=['#7FB4E8','#9CC7EE','#F2C27B','#E7A25F','#5E9C5A','#79B36B','#3F7A57','#8A5E43'],Z=['#A9C6F5','#A9C6F5','#F6D9A6','#F6D9A6','#4B6FA8','#4B6FA8','#2B3A78','#2B3A78'];[[w*.28,0,'그냥',GY],[w*.72,1,'적용',B]].forEach(([x,on,n,c])=>{const C=on?Z:A;g.save();g.beginPath();g.roundRect(x-74,12,148,98,12);g.clip();for(let i=0;i<(on?1:7);i++){g.fillStyle=on?C[0]:`hsl(${205+i*7},${70-i*5}%,${62+i*4}%)`;g.fillRect(x-74,12+i*14,148,98)}dot(g,x+34,40,15,on?'#FF6A4A':'#FFE08A');[[-46,5],[4,6],[50,4]].forEach(([d,k],i)=>{for(let j=0;j<(on?1:4);j++){g.fillStyle=on?C[4]:`hsl(${95+i*22+j*11},${36+j*6}%,${40+j*6}%)`;g.beginPath();g.moveTo(x+d-44+j*10,112);g.lineTo(x+d,52+k*2+j*13);g.lineTo(x+d+44-j*6,112);g.fill()}});box(g,x-74,92,148,20,on?C[6]:'#8A5E43',0);if(!on)for(let i=0;i<16;i++)dot(g,x-70+i*9.4,96+i*7%11,3,`hsl(${i*24},55%,52%)`);g.restore();(on?['#A9C6F5','#4B6FA8','#2B3A78','#FF6A4A']:[...A,'#FFE08A','#B45','#4AB','#C7D']).forEach((q,i,a)=>dot(g,x-(a.length-1)*5.5+i*11,121,4,q));txt(g,n,x,h-10,c,'center')})},
foliage(g,w,h,t){[[w*.28,0,'그냥',GY],[w*.72,1,'적용',B]].forEach(([x,on,n,c])=>{const s=Math.sin(t*1.4)*2;box(g,x-5,86,10,42,'#6B4A3A',3);const P=[[-24,70,24],[24,68,25],[0,46,30],[2,74,24]];if(on){for(const[a,y,r]of P)dot(g,x+a+s,y,r,'#2F6B62');for(const[a,y,r]of P)dot(g,x+a+s-5,y-6,r*.74,'#6CC08B');for(let i=0;i<11;i++){const a=i*.57+2.6,q=P[i%3],lx=q[0]+Math.cos(a)*q[2],ly=q[1]+Math.sin(a)*q[2];if(P.some(p=>p!==q&&Math.hypot(lx-p[0],ly-p[1])<p[2]+3))continue;g.save();g.translate(x+q[0]+s+Math.cos(a)*q[2],q[1]+Math.sin(a)*q[2]);g.rotate(a);g.fillStyle=Math.sin(a)<-.2?'#6CC08B':'#2F6B62';g.beginPath();g.ellipse(0,0,6,3,0,0,7);g.fill();g.restore()}}else for(let i=0;i<230;i++){const a=i*2.4,r=Math.sqrt(i/230)*50;g.save();g.translate(x+Math.cos(a)*r+s*Math.sin(i),60+Math.sin(a)*r*.8);g.rotate(i);g.fillStyle=`hsl(${100+i*37%50},${30+i*13%30}%,${24+i*29%34}%)`;g.beginPath();g.ellipse(0,0,5,2,0,0,7);g.fill();g.restore()}txt(g,n,x,h-10,c,'center')})},
sky(g,w,h,t){[[0,'그냥',GY],[1,'적용',B]].forEach(([on,n,c],i)=>{const W1=w/2-24,x=16+i*(w/2-4);g.save();g.beginPath();g.roundRect(x,12,W1,112,12);g.clip();if(!on){const q=g.createLinearGradient(0,12,0,124);q.addColorStop(0,'#4F86D8');q.addColorStop(1,'#CFE2F6');g.fillStyle=q;g.fillRect(x,12,W1,112)}else['#3E6FE0','#6C9BF2','#A9CBFA'].forEach((q,k)=>{g.fillStyle=q;g.beginPath();g.moveTo(x,140);for(let j=0;j<=W1+4;j+=4)g.lineTo(x+j,12+k*36+(k?Math.sin(j*.05+k*2)*5+Math.sin(j*.31+k)*2:-4));g.lineTo(x+W1+4,140);g.fill()});const d=(t*5+110)%(W1+110)-55;if(on)[['#8FA8EE',0,5],['#FFFFFF',-3,-2]].forEach(([q,a,b])=>{for(const[p,y,r]of[[-28,78,16],[-8,66,22],[18,70,19],[36,80,13]]){dot(g,x+d+p+a,y+b,r,q);for(let k=0;k<5;k++){g.save();g.translate(x+d+p+a+Math.cos(k*.8+3.3)*r,y+b+Math.sin(k*.8+3.3)*r);g.rotate(k*.8+4.7);g.fillStyle=q;g.beginPath();g.ellipse(0,0,8,3,0,0,7);g.fill();g.restore()}}});else for(const[p,y,r]of[[-26,78,30],[0,70,36],[28,78,28]]){const q=g.createRadialGradient(x+d+p,y,0,x+d+p,y,r);q.addColorStop(0,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x,12,W1,112)}g.restore();txt(g,n,x+W1/2,h-12,c,'center')})},
toonfx(g,w,h,t){const u=t%1.5,v=(u-.35)/.65;[[w*.28,0,'그냥',GY],[w*.72,1,'적용',B]].forEach(([x,on,n,c])=>{const y=u<.35?-30+(u/.35)**2*122:92;box(g,x-70,112,140,3,'#262B40',2);if(v>0&&v<1)for(let i=0;i<6;i++){const s=i%2?1:-1,k=1+(i>>1),X=x+s*(14+cub(v)*(15*k+8)),Y=108-cub(v)*(7*k%16+3),r=(on?1-v**2:.6+v)*(15-k*2);if(on){dot(g,X,Y,r,'#A9B4E8');dot(g,X-r*.18,Y-r*.2,r*.72,W)}else{const q=g.createRadialGradient(X,Y,0,X,Y,r*1.6);q.addColorStop(0,`rgba(170,176,200,${.55*(1-v)})`);q.addColorStop(1,'rgba(170,176,200,0)');g.fillStyle=q;g.fillRect(X-40,Y-40,80,80)}}box(g,x-14,y-14,28,34,on?B:'#4655B0',9);txt(g,n,x,h-12,c,'center')})},
ray(g,w,h,t){const o=[34,h/2],a=Math.sin(t*.9)*.62,d=[Math.cos(a),Math.sin(a)],R=[[w*.5,18,34,44],[w*.68,84,46,50],[w*.42,120,40,22]];let k=w;for(const[x,y,W1,H1]of R){let a0=0,a1=9e3,ok=true;[[o[0],d[0],x,x+W1],[o[1],d[1],y,y+H1]].forEach(([p,v,l,r])=>{const q=(l-p)/v,z=(r-p)/v;a0=Math.max(a0,Math.min(q,z));a1=Math.min(a1,Math.max(q,z))});if(a0<a1&&a0>0)k=Math.min(k,a0);box(g,x,y,W1,H1,'#2C3560')}const e=[o[0]+d[0]*k,o[1]+d[1]*k];ln(g,[o,e],B,2.5);dot(g,...o,10,W);if(k<w)dot(g,...e,6,RD)}};
// 값의 변화: 회색은 원래 값, 파랑은 결과.
const sig=x=>Math.sin(x*1.7)*.62+Math.sin(x*4.3+1)*.3+Math.sin(x*9)*.13;
function plot(kind){return(g,w,h,t,dt,s)=>{const x0=16,x1=w-16,m=h/2-4,A=52,N=150,X=i=>x0+(x1-x0)*i/N,Y=v=>m-v*A;
  if(kind==='falloff'){const f=d=>d<.3?1:d>.85?0:((.85-d)/.55)**2,q=(Math.sin(t)*.5+.5);const p=[];for(let i=0;i<=N;i++)p.push([X(i),h-34-f(i/N)*88]);ln(g,[[x0,h-34],[x1,h-34]],'#3A4160');ln(g,p,B,3);const i=q*N;dot(g,X(i),h-34-f(q)*88,6,W);txt(g,'폭발 중심',x0,h-13);txt(g,'멀리',x1,h-13,GY,'right');txt(g,`피해 ${Math.round(f(q)*100)}%`,X(i)+(q>.6?-12:12),h-44-f(q)*88,W,q>.6?'right':'left');return}
  if(kind==='remap'){const v=Math.sin(t)*.5+.5,x=x0+20+(w-72)*v,a=w*.28,b=w*.72,y=a+(b-a)*v;ln(g,[[x0+20,48],[x1-20,48]],GY,4);ln(g,[[a,118],[b,118]],B,4);ln(g,[[x,48],[y,118]],'#3A4160',2);dot(g,x,48,9,W);dot(g,y,118,9,W);txt(g,'0',x0+4,53);txt(g,'100',x1+2,53,GY,'right');txt(g,'0.2',a-10,123,B,'right');txt(g,'0.8',b+10,123,B);txt(g,Math.round(v*100)+'',x,30,W,'center');txt(g,(.2+.6*v).toFixed(2),y,146,W,'center');return}
  if(kind==='weight'){s.n??=[0,0,0];s.c??=0;s.c+=dt*26;while(s.c>1){s.c--;const r=Math.random()*100;s.n[r<70?0:r<95?1:2]++}const S=s.n[0]+s.n[1]+s.n[2]||1;if(S>900)s.n=[0,0,0];[['일반 70',GY],['희귀 25',B],['전설 5','#FFD27A']].forEach(([n,c],i)=>{const y=26+i*42,v=s.n[i]/S;box(g,88,y,w-150,20,'#1E2234',6);box(g,88,y,Math.max(4,(w-150)*v),20,c,6);txt(g,n,16,y+15,c);txt(g,Math.round(v*100)+'%',w-14,y+15,W,'right')});txt(g,`${S}번 뽑음`,16,h-10);return}
  if(kind==='debounce'||kind==='throttle'){const P=4.2,o=t%P,E=[.2,.32,.45,.6,.72,.9,1.05,2.3,2.42,2.55,2.7],O=kind==='debounce'?[1.35,3]:[.2,.6,1.05,2.3,2.7],XX=v=>x0+(x1-x0)*v/P;[[E,46,GY,'들어온 신호'],[O,112,B,'실제 처리']].forEach(([L,y,c,n])=>{ln(g,[[x0,y+14],[x1,y+14]],'#262B40');L.forEach(v=>v<o&&box(g,XX(v)-3,y-14,6,27,c,3));txt(g,`${n} ${L.filter(v=>v<o).length}번`,x0,y-21,c)});ln(g,[[XX(o),22],[XX(o),130]],'#3A4160',1.5);return}
  const raw=[],out=[];let on=false;for(let i=0;i<=N;i++){const v=sig(i/N*7+t*.9);raw.push([X(i),Y(v)]);if(kind==='clamp')out.push([X(i),Y(cl(v,-.45,.45))]);else{on=kind==='hyst'?(on?v>-.15:v>.4):v>.2;out.push([X(i),on?h-26:h-12])}}
  const H=(v,c,n)=>{g.setLineDash([3,6]);ln(g,[[x0,Y(v)],[x1,Y(v)]],c,1.5);g.setLineDash([]);txt(g,n,x1,Y(v)-6,c,'right')};if(kind==='clamp'){H(.45,RD,'최대');H(-.45,RD,'최소')}else if(kind==='hyst'){H(.4,RD,'켜지는 값');H(-.15,'#FFD27A','꺼지는 값')}else H(.2,RD,'문턱값');
  ln(g,raw,GY,2);ln(g,out,B,3.5);if(kind!=='clamp')txt(g,'켜짐',x0,h-32,B)}}
function Motion({kind,graph}){const c=useRef();useEffect(()=>{const el=c.current,g=el.getContext('2d'),q=Math.min(devicePixelRatio||1,2),w=el.clientWidth,h=el.clientHeight;el.width=w*q;el.height=h*q;const f=graph?plot(kind):SIM[kind]||ease(kind),s={};return loop(el,(t,dt)=>{g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,w,h);f(g,w,h,t,dt,s)})},[kind]);return html`<div class="demo flat"><canvas ref=${c}/></div>`}
export function Demo({d}){if(!d)return null;if(d[0]==='s')return html`<${Scene} key=${d} n=${+d.slice(1)}/>`;return html`<${Motion} key=${d} kind=${d.slice(2)} graph=${d[0]==='g'}/>`}
