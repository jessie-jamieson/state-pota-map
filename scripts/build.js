const fs=require('fs'); global.window={}; const R=process.cwd(); require(R+'/data/check/data.js'); require(R+'/data/check/monthly.js'); require(R+'/site/hunters.js');
const D=window.POTA, MON=window.MONTHLY, calls=fs.readFileSync('data/raw/calls.txt','utf8').trim().split(',');
const idx=Object.fromEntries(D.parks.map((p,i)=>[p[0],i])); const E=[]; const act=D.parks.map(()=>0), mon=D.parks.map(()=>Array(12).fill(0)), callAct={};
for(const f of ['c0','c1','c2','c3','c4']) for(const line of fs.readFileSync('data/raw/'+f+'.txt','utf8').trim().split('/')){ const [head,body]=line.split('|'); const pi=idx['US-'+head.split('#')[0]]; if(pi===undefined) throw new Error(head);
  if(body) for(const g of body.split(';')){ const [ci,es]=g.split(':'); for(const e of es.split(',')){ const m=/^(\d+)(?:C(\d+))?(?:D(\d+))?(?:P(\d+))?$/.exec(e); const d=+m[1],cw=+(m[2]||0),da=+(m[3]||0),ph=+(m[4]||0); E.push(pi,+ci,d,cw,da,ph);
    if(cw+da+ph>=10){ act[pi]++; mon[pi][new Date(Date.UTC(2026,0,d)).getUTCMonth()]++; callAct[calls[+ci]]=(callAct[calls[+ci]]||0)+1; } } } }
let bad=0; D.parks.forEach((p,i)=>{ if(act[i]!==p[6]||JSON.stringify(mon[i])!==JSON.stringify(MON[p[0]])) {bad++; console.log('BAD',p[0],act[i],p[6]);} });
const topOk=D.topActivators.every(a=>callAct[a[0]]===a[1]);
console.log('entries',E.length/6,'park/month mismatches',bad,'top activators match',topOk,'activators',Object.keys(callAct).length);
fs.writeFileSync('site/entries.json',JSON.stringify({asOf:'2026-12-14',calls,e:E}));
fs.writeFileSync('site/parks.js','// [ref, name, lat, lon, crossesStateLines]\nwindow.PARKS='+JSON.stringify(D.parks.map(p=>p.slice(0,5)))+';');
const byCall={}; for(const l of fs.readFileSync('data/raw/hunters.txt','utf8').trim().split('\n')){ const [c,solo,,n]=l.split('|'); if(+solo&&c!=='P0TA') byCall[c.split('/')[0]]=[+solo,+n]; }
const H=window.HUNT; H.byCall=byCall; fs.writeFileSync('site/hunters.js','// Hunter locations and all-time totals from the top-10 hunter lists of Maryland-only parks.\nwindow.HUNT='+JSON.stringify(H)+';');
console.log(fs.statSync('site/entries.json').size, fs.statSync('site/hunters.js').size);
