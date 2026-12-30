const K='brief1',base={done:{},saved:[],quiz:{},note:{},task:{},field:'game',study:'game'};
let S;try{S={...base,...JSON.parse(localStorage.getItem(K)||'{}')}}catch{S={...base}}
const subs=new Set();
export const store=()=>S;
// 홈의 설정에서 고르는 분야. 고른 것은 이 기기에만 남는다.
export const FIELD={game:['게임 개발','알고리즘, 그래픽, 타격감'],app:['앱 만들기','저장, 로그인, 배포를 AI에게 정확히 시키기']};
export const STUDY={game:['게임','과거 명작과 요즘 게임'],app:['앱 뜯어보기','자주 쓰는 앱이 왜 그렇게 생겼는지']};
export const sub=f=>(subs.add(f),()=>subs.delete(f));
export function set(o){S={...S,...o};try{localStorage.setItem(K,JSON.stringify(S))}catch{}subs.forEach(f=>f())}
export const add=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);
export const today=()=>new Date(Date.now()+324e5).toISOString().slice(0,10);
export const MIN={news:6,repo:2,learn:6,game:6};
export const doneOf=d=>S.done[d]||{};
export const finish=(d,k)=>set({done:{...S.done,[d]:{...doneOf(d),[k]:1}}});
export const isSaved=k=>S.saved.some(x=>x.k===k);
export const save=x=>set({saved:isSaved(x.k)?S.saved.filter(y=>y.k!==x.k):[x,...S.saved]});
export const note=(k,t,v)=>{const n={...S.note};if(v)n[k]={t,v};else delete n[k];set({note:n})};
export const task=(k,t)=>{const n={...S.task};if(n[k])delete n[k];else n[k]={t,d:today()};set({task:n})};
export function streak(dates){let n=0;for(const d of dates){if(Object.keys(doneOf(d)).length)n++;else if(n||d!==dates[0])break}return n}
// 틀린 문제는 3일 뒤, 7일 뒤에 다시 나온다.
export function answer(id,ok,d=today()){const q={...S.quiz},p=q[id];q[id]=!ok?{d,due:[add(d,3),add(d,7)]}:{d,due:(p?.due||[]).filter(x=>x>d)};set({quiz:q})}
export const dueList=(d=today())=>Object.keys(S.quiz).filter(id=>S.quiz[id].due.some(x=>x<=d));
