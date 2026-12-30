// 배포할 때만 쓴다. 화면 코드를 v/버전/ 폴더로 옮겨, 옛 파일과 새 파일이 섞여 저장되는 일을 막는다.
// 사용: node scripts/stamp.mjs 사이트폴더
import fs from'node:fs';import path from'node:path';import{createHash}from'node:crypto';
const S=process.argv[2]||'site',all=d=>fs.readdirSync(d,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:1).flatMap(e=>e.isDirectory()?all(path.join(d,e.name)):[path.join(d,e.name)]);
const h=createHash('sha1');for(const f of all(S)){const r=path.relative(S,f).replace(/\\/g,'/');if(!r.startsWith('data/'))h.update(r).update(fs.readFileSync(f))}
const H=h.digest('hex').slice(0,8),D=path.join(S,'v',H);fs.mkdirSync(D,{recursive:true});for(const x of['js','lib','app.css'])fs.renameSync(path.join(S,x),path.join(D,x));
const ed=(f,fn)=>{const p=path.join(S,f),a=fs.readFileSync(p,'utf8'),b=fn(a);if(a===b)throw Error(f+' 에서 바꿀 곳을 못 찾음');fs.writeFileSync(p,b)};
ed('index.html',s=>s.replace(/(href|src)="(js\/|lib\/|app\.css)/g,`$1="v/${H}/$2`));
ed('sw.js',s=>s.replace(/'(js\/|lib\/|app\.css)/g,`'v/${H}/$1`).replace("H=''",`H='${H}'`));
console.log('버전',H);
