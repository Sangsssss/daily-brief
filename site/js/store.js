const K='brief1',base={done:{},saved:[],quiz:{},note:{},task:{},field:'game',study:'game',on:0};
// on: 첫 질문을 마쳤는지. 질문이 생기기 전부터 쓰던 기기는 마친 것으로 본다.
export const init=raw=>{try{const p=JSON.parse(raw||'null');return p?{...base,on:1,...p}:{...base}}catch{return{...base}}};
let S;try{S=init(localStorage.getItem(K))}catch{S={...base}}
const subs=new Set();
export const store=()=>S;
// 홈의 설정에서 고르는 분야. 고른 것은 이 기기에만 남는다.
export const FIELD={game:['게임 개발','알고리즘, 그래픽, 타격감'],app:['앱 만들기','AI로 만들 때 알아야 할 것'],dev:['개발 기초','네트워크, DB, 알고리즘'],design:['디자인','여백, 색, 글자의 전과 후']};
// 첫 질문의 답과 추천 구성: [답, 지식, 분석]
export const START=[['AI로 앱을 만들어 보고 싶어요','app','app'],['게임을 만들어요','game','game'],['개발을 해요','dev','app'],['디자인을 해요','design','app'],['기획이나 창업을 해요','app','money'],['그냥 둘러볼래요','app','app']];
export const STUDY={game:['게임','과거 명작과 요즘 게임'],app:['앱 뜯어보기','왜 그렇게 생겼는지'],money:['돈 버는 구조','공짜 앱은 어디서 버는지']};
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
