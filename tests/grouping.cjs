const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={crypto:require('node:crypto').webcrypto};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../app.js'),'utf8').split('function groupSize')[0]+';this.api={plan,parse,norm,isSideA,isSideB};',ctx);
const {plan,parse,norm}=ctx.api;
const sideA=['hasan','mang hasan','aldi','rinaldi','yosua','yoshua','yoshue'],sideB=['tegar','lutfi','luthfi','kadek','ivan','rodhi','adit','sony','agus'];
let checks=0;
function check(names,size){
 const ac=names.filter(n=>sideA.includes(norm(n))).length,bc=names.filter(n=>sideB.includes(norm(n))).length;
 const full=Math.floor(names.length/size),remainder=names.length%size;
 let feasible=!ac||(!bc&&ac<3);
 for(let k=0;k<=full;k++)for(let useLast=0;useLast<=1;useLast++){const capacity=k*size+useLast*remainder;const slots=k*Math.min(size,ac>=3?2:size)+useLast*Math.min(remainder,ac>=3?2:size);if(capacity>=ac&&capacity<=names.length-bc&&slots>=ac)feasible=true;}
 if(!feasible){assert.throws(()=>plan(names,size));checks++;return;}
 const groups=plan(names,size),flat=groups.flat();assert.equal(groups.length,Math.ceil(names.length/size));assert.equal(flat.length,names.length);assert.equal(new Set(flat).size,names.length);assert.ok(names.every(n=>flat.includes(n)));
 groups.forEach((g,i)=>{if(ac>=3)assert.ok(g.filter(n=>sideA.includes(norm(n))).length<=2);assert.equal(g.length,Math.min(size,names.length-i*size));assert.ok(!(g.some(n=>sideA.includes(norm(n)))&&g.some(n=>sideB.includes(norm(n)))));});checks++;return groups;
}
for(let size=1;size<=20;size++)for(let ac=0;ac<=7;ac++)for(let bc=0;bc<=9;bc++)for(let nc of [0,1,5,15])check([...sideA.slice(0,ac),...sideB.slice(0,bc),...Array.from({length:nc},(_,i)=>'Other '+i)].map((n,i)=>i%2?n.toUpperCase():n),size);
const screenshot=['kadek','fauzan','pathan','sony','hedy','jonatan','yudit','alfo','ivan','adit','agus','yodi','budi','dwika','lutfi','tegar','rinaldi','adam','yoshua'];
let split=false,together=false;
for(let i=0;i<500;i++){const g=check(screenshot,5);assert.deepEqual(Array.from(g,x=>x.length),[5,5,5,4]);assert.ok(!g[3].some(n=>['rinaldi','yoshua'].includes(n)));if(g.some(x=>x.includes('rinaldi')&&x.includes('yoshua')))together=true;else split=true;}
assert.ok(split&&together);
for(let i=0;i<500;i++){const g=check([...screenshot,'HASAN'],5);assert.ok(g);assert.ok(g.slice(3).every(row=>!row.some(n=>sideA.includes(norm(n)))));}
assert.throws(()=>plan(['hasan','aldi','yosua','tegar','adam','budi','yodi','bayu','alfo','fauzan'],5));check(['  MANG   HASAN  ','LuThFi','Other'],1);
for(const size of [0,-1,1.5,201,NaN])assert.throws(()=>plan(['A'],size));
assert.equal(parse('Adam, ADAM\n adam ,  Mang   Hasan\nMANG HASAN').length,2);
console.log(`${checks} checks passed, including 500 repetitions of the exact 19-person regression; fixed groups, exclusions, case and infeasible inputs.`);

for(const name of ['HASSAN','Aceng','Joshua','Bang Yo','Mang Ujang','Rinaldi'])assert.ok(ctx.api.isSideA(name));
for(const name of ['Muhammad Tegar','Lutfy','Lutpi','I Made Kadek','Ifan Sujanto','Ardiansyah','Rodhy','Sonny','PS'])assert.ok(ctx.api.isSideB(name));
for(const name of ['Bagus','Ivanhoe','Madeleine','Hasanah','Aditya'])assert.ok(!ctx.api.isSideA(name)&&!ctx.api.isSideB(name));
console.log('Collaborator alias matching and substring false-positive checks passed.');
