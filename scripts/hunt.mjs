import fs from 'fs'; import {createRequire} from 'module'; const require=createRequire(import.meta.url);
import {geoContains,geoAlbersUsa,geoNaturalEarth1,geoPath} from 'd3-geo';
const t=require('topojson-client'), s=require('topojson-simplify');
const us=require('us-atlas/states-10m.json'), world=require('world-atlas/countries-110m.json');
const states=t.feature(us,us.objects.states).features;
const ST={Alabama:'AL',Alaska:'AK',Arizona:'AZ',Arkansas:'AR',California:'CA',Colorado:'CO',Connecticut:'CT',Delaware:'DE',Florida:'FL',Georgia:'GA',Hawaii:'HI',Idaho:'ID',Illinois:'IL',Indiana:'IN',Iowa:'IA',Kansas:'KS',Kentucky:'KY',Louisiana:'LA',Maine:'ME',Maryland:'MD',Massachusetts:'MA',Michigan:'MI',Minnesota:'MN',Mississippi:'MS',Missouri:'MO',Montana:'MT',Nebraska:'NE',Nevada:'NV','New Hampshire':'NH','New Jersey':'NJ','New Mexico':'NM','New York':'NY','North Carolina':'NC','North Dakota':'ND',Ohio:'OH',Oklahoma:'OK',Oregon:'OR',Pennsylvania:'PA','Rhode Island':'RI','South Carolina':'SC','South Dakota':'SD',Tennessee:'TN',Texas:'TX',Utah:'UT',Vermont:'VT',Virginia:'VA',Washington:'WA','West Virginia':'WV',Wisconsin:'WI',Wyoming:'WY','District of Columbia':'DC'};
const ABBR=new Set(Object.values(ST)); const NAME=Object.fromEntries(Object.entries(ST).map(([n,a])=>[a,n]));
const ALIAS={Fla:'FL','Flo-rida':'FL',Forida:'FL',Miss:'MS',Va:'VA',Ky:'KY',Pa:'PA',Ga:'GA',Oh:'OH',Mo:'MO',Tx:'TX',Md:'MD',La:'LA',nc:'NC',ar:'AR',ks:'KS'};
const gridLL=g=>{g=g.toUpperCase(); if(!/^[A-R]{2}\d{2}/.test(g))return null; let lon=(g.charCodeAt(0)-65)*20-180+ +g[2]*2, lat=(g.charCodeAt(1)-65)*10-90+ +g[3];
  if(/^[A-R]{2}\d{2}[A-X]{2}/.test(g)){lon+=(g.charCodeAt(4)-65)/12+1/24; lat+=(g.charCodeAt(5)-65)/24+1/48; return [lon,lat,6];} return [lon+1,lat+.5,4];};
const stateAt=ll=>{const f=states.find(f=>geoContains(f,[ll[0],ll[1]])); return f?ST[f.properties.name]:null;};
function qthState(q){ if(!q) return null; q=q.replace(/\b[A-Z][a-z]+ (Co\b|County)/g,m=>/^(Washington|Texas|Oklahoma|Jersey|Columbia)/.test(m)?' ':m).replace(/Oklahoma Creek county/,'Oklahoma').replace(/Washington DC/,'DC');
  let best=null; const hit=(i,a,len)=>{ if(best===null||i<best.i||(i===best.i&&len>best.len)) best={i,a,len}; };
  for(const [n,a] of Object.entries(ST)){ const m=new RegExp('\\b'+n+'\\b','i').exec(q); if(m) hit(m.index,a,n.length); }
  for(const m of q.matchAll(/\b[A-Z]{2}\b/g)) if(ABBR.has(m[0])) hit(m.index,m[0],2);
  for(const [k,a] of Object.entries(ALIAS)){ const m=new RegExp('(^|[ ,])'+k+'(?=[ .,]|$)').exec(q); if(m) hit(m.index+m[1].length,a,k.length); }
  if(best&&best.a==='VA'&&best.len>2){ const w=/west virginia/i.exec(q); if(w) return 'WV'; }
  return best?best.a:null; }
const country=c=>{ if(/^(VE|VA|VO|VY)\d/.test(c))return 'Canada'; if(/^HI/.test(c))return 'Dominican Rep.'; if(/^8P/.test(c))return 'Barbados'; if(/^[MG2]\d|^M0/.test(c)&&/^M/.test(c))return 'United Kingdom'; if(/^E[A-H]\d/.test(c))return 'Spain'; if(/^F\d/.test(c))return 'France'; if(/^YV/.test(c))return 'Venezuela'; if(/^([KNW]|A[A-L])/.test(c))return 'United States of America'; return null; };
const FCC=Object.fromEntries('KC3RW:MD KB3WAV:MD N3VOP:MD K9ICP:IN KA8H:MI KG2CV:NJ AA5HH:TX KD8IAK:MI K3VAT:VA KB9RPG:IN N3WZR:MD KC3KJQ:MD K2YIY:PA KC3ZMV:PA KG5CIK:TX W5KEB:AR N4HID:KY KE8PZN:WV K7SEN:AZ KE3Q:MD K4ARQ:FL KD3CHX:MD AC5O:LA KE4QCY:AL KD3AGS:MD KC3KYF:MD W2VDZ:NJ NE4TN:TN K8BSR:OH KC1JHL:RI KQ4FWP:AL KX4MI:SC N3JTN:MD W8MTB:MI AA5UZ:LA N9RDX:IN KD1CT:NH KE9CK:IN N4VUG:NC KG8P:MI AD2CE:NJ KE4PTP:NC KD9HVT:IN KO4TUP:KY AI4F:KY K8RAT:OH KN4OK:AL AJ5C:AR K8RLE:MI K3ELG:PA K1RO:NH WS3ARA:DE W3NY:PA WA2QLK:NJ KQ4COB:NC KQ4COJ:NC WB4OSS:KY WB3EGK:PA WI1G:MA KC1GGP:MA K2KJD:NC K3UCB:MD N2IGW:NY KO4DNI:GA KD9OVJ:IL KB4CWG:MI N5CEC:IN K4WP:GA AB8MO:OH KO4GAR:SC K3RBN:PA AE4XO:GA NE1D:MA KB0PAT:NE AA5UY:LA K9DXR:IL W4YXM:GA WA9DAU:TN KB1JXU:FL N0AIE:SD NM4O:NC W1OW:MA AA4GC:TN AB5HN:TX K3IGA:TX WZ0W:MO AC4WW:SC'.split(' ').map(x=>x.split(':')));
const rows=fs.readFileSync('data/raw/hunters-with-profile.txt','utf8').trim().split('\n').map(l=>l.split('|'));
const byState={}, byCountry={}; let unk={n:0,q:0}, usN=0, usQ=0, how={qth:0,grid:0,fcc:0}; const unkList=[], log=[], unkCalls=[];
for(const [call,solo,all,n,qth,grid] of rows){ const q=+solo; if(!q||call==='P0TA') continue; const c=country(call); if(!c){console.log('NOCOUNTRY',call);continue;}
  (byCountry[c] ||= {n:0,q:0}).n++; byCountry[c].q+=q; if(c!=='United States of America') continue; usN++; usQ+=q;
  let st=qthState(qth), via='qth'; const gs=[grid,(qth.match(/\b[A-R]{2}\d{2}[a-x]{2}\b/i)||[])[0],(qth.match(/\b[A-R]{2}\d{2}\b/)||[])[0]].filter(Boolean).map(gridLL).filter(Boolean).sort((a,b)=>b[2]-a[2]);
  if(call==='AH6K') st='HI';
  if(!st&&gs.length){ st=stateAt(gs[0]); via='grid'+gs[0][2]; }
  if(!st&&FCC[call.split('/')[0]]){ st=FCC[call.split('/')[0]]; via='fcc'; }
  if(st){ (byState[st] ||= {n:0,q:0}).n++; byState[st].q+=q; how[via==='qth'?'qth':via==='fcc'?'fcc':'grid']++; log.push(call+' '+st+' '+via+' | '+qth+' | '+grid); } else { unk.n++; unk.q+=q; unkCalls.push(call); unkList.push(call+':'+q+(qth?'('+qth+')':'')); } }
fs.writeFileSync('data/raw/hunters-log.txt',log.join('\n'));
console.log('US',usN,usQ,'unknown',unk,how); console.log(Object.entries(byState).sort((a,b)=>b[1].q-a[1].q).map(([k,v])=>k+':'+v.n+'/'+v.q).join(' ')); console.log(byCountry); console.log(unkList.filter(u=>u.includes('(')).join(' ; '));
// paths
const round=d=>d.replace(/-?\d+\.\d+/g,m=>Math.round(+m*2)/2);
let us2=s.simplify(s.presimplify(us),3e-5); const sf=t.feature(us2,us2.objects.states).features; const pu=geoPath(geoAlbersUsa().fitSize([960,560],{type:'FeatureCollection',features:sf}));
const usOut=sf.filter(f=>ST[f.properties.name]).map(f=>[ST[f.properties.name],f.properties.name,round(pu(f)||'')]);
const wf=t.feature(world,world.objects.countries).features.filter(f=>f.properties.name!=='Antarctica'); const pw=geoPath(geoNaturalEarth1().fitSize([960,470],{type:'FeatureCollection',features:wf}));
const wOut=wf.map(f=>[f.properties.name,round(pw(f)||'')]);
const names=new Set(wf.map(f=>f.properties.name)); console.log('missing countries',Object.keys(byCountry).filter(c=>!names.has(c)));
fs.writeFileSync('site/shapes.json',JSON.stringify({usStates:usOut,world:wOut}));
const out={byState,byCountry,unknown:unk,usHunters:usN,usContacts:usQ,located:how};
fs.writeFileSync('site/hunters.js','// Hunter locations: 398 callsigns from the top-10 hunter lists of Maryland-only parks (all-time), located by POTA profile QTH or grid.\nwindow.HUNT='+JSON.stringify(out)+';');
fs.writeFileSync('data/raw/hunters-unplaced.json',JSON.stringify(unkCalls));console.log('size',fs.statSync('site/hunters.js').size);
