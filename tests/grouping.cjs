const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={crypto:require('node:crypto').webcrypto};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../app.js'),'utf8').split('function groupSize')[0]+';this.api={plan,parse,norm,groupCount};',ctx);
const {plan,parse,norm,groupCount}=ctx.api;
const anchors=['hasan','mang hasan','aldi','rinaldi','yosua','yoshua','yoshue'];
const allowed=['adam','yodi','budi','pathan','yudit','fauzan','alfo','jonatan','jonathan','bayu'];
const blocked=['tegar','lutfi','luthfi','kadek','ivan','rodhi','adit','sony','agus','someone else'];
let checks=0;
function check(names,size){const groups=plan(names,size),flat=groups.flat();assert.equal(flat.length,names.length);assert.equal(new Set(flat).size,names.length);assert.ok(names.every(n=>flat.includes(n)));assert.ok(groups.every(g=>g.length>0&&g.length<=size));assert.equal(groups.length,groupCount(names,size));const present=names.filter(n=>anchors.includes(norm(n)));if(present.length){const special=groups.find(g=>g.includes(present[0]));assert.ok(present.every(n=>special.includes(n)));assert.ok(special.every(n=>anchors.includes(norm(n))||allowed.includes(norm(n))));}checks++;}
for(const anchor of anchors)for(let size=1;size<=20;size++)for(let run=0;run<10;run++)check([anchor.toUpperCase(),...blocked.map((n,i)=>i%2?n.toUpperCase():n),...allowed],size);
for(const y of ['yosua','yoshua','yoshue'])for(const a of ['aldi','rinaldi'])for(const h of ['hasan','mang hasan'])for(let size=3;size<=25;size++)check([y.toUpperCase(),a,h,...blocked,...allowed],size);
for(let size=1;size<=30;size++)for(let n=1;n<=60;n++)check(Array.from({length:n},(_,i)=>'Choice '+i),size);
check(['  MANG   HASAN  ','ADAM','Tegar'],2);check(['Hasan','AlDi','YOSHUE',...blocked],5);
for(const size of [0,-1,1.5,201,NaN])assert.throws(()=>plan(['A'],size));
assert.throws(()=>plan(['hasan','aldi','yosua'],2));
assert.equal(parse('Adam, ADAM\n adam ,  Mang   Hasan\nMANG HASAN').length,2);
console.log(`${checks} grouping checks passed, including aliases, case, whitespace, exclusions, partial groups and ordinary entries.`);
