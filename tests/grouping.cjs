const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={crypto:require('node:crypto').webcrypto};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../app.js'),'utf8').split('function groupSize')[0]+';this.api={plan,parse,norm,groupCount};',ctx);
const {plan,parse,norm}=ctx.api;
const a=['hasan','mang hasan','aldi','rinaldi','yosua','yoshua','yoshue'];
const b=['tegar','lutfi','luthfi','kadek','ivan','rodhi','adit','sony','agus'];
let checks=0,separated=false,together=false,unknownWithA=false;
function check(names,size){let groups=plan(names,size),flat=groups.flat();assert.equal(flat.length,names.length);assert.equal(new Set(flat).size,names.length);assert.ok(names.every(n=>flat.includes(n)));assert.ok(groups.every(g=>g.length>0&&g.length<=size));for(const g of groups)assert.ok(!(g.some(n=>a.includes(norm(n)))&&g.some(n=>b.includes(norm(n)))));checks++;return groups;}
for(let size=1;size<=20;size++)for(let ac=0;ac<=a.length;ac++)for(let bc=0;bc<=b.length;bc++)for(let nc of [0,1,5,15]){let names=[...a.slice(0,ac),...b.slice(0,bc),...Array.from({length:nc},(_,i)=>'Unknown '+i)].map((n,i)=>i%2?n.toUpperCase():n);check(names,size);}
for(let i=0;i<300;i++){const groups=check(['Hasan','Aldi','Yosua','Tegar','Adam','Unknown','Budi','Bayu','Yodi','Fauzan','Choice 1','Choice 2','Choice 3','Choice 4','Choice 5'],5);if(groups.some(g=>['Hasan','Aldi','Yosua'].every(n=>g.includes(n))))together=true;else separated=true;if(groups.some(g=>g.includes('Unknown')&&g.some(n=>a.includes(norm(n)))))unknownWithA=true;}
assert.ok(separated&&together&&unknownWithA,'No mandatory trio or companion whitelist');
check(['  MANG   HASAN  ','  LuThFi  ','Other'],1);
for(let size of [0,-1,1.5,201,NaN])assert.throws(()=>plan(['A'],size));
assert.equal(parse('Adam, ADAM\n adam ,  Mang   Hasan\nMANG HASAN').length,2);
console.log(`${checks} checks passed: cross-group exclusions only; trio can split or share; unrestricted entries mix freely.`);
