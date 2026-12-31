// 원고에서 그림(viz)을 짧게 적는 도우미. 뜻과 한도는 GUIDE.md.
export const seq=(a,b,...m)=>({k:'seq',a,b,m}),flow=(n,...s)=>({k:'flow',n,s}),tog=(...s)=>({k:'toggle',s}),code=(...s)=>({k:'code',s}),race=(u,...s)=>({k:'race',u,s}),tree=(v,...s)=>({k:'tree',v,s}),mock=(...s)=>({k:'mock',s});
