const $=id=>document.getElementById(id), palette=['#8064df','#f3b65a','#65b8b2','#ef899d','#648bd6','#a38adf','#e3aa6a','#79bda0'];
const norm=s=>s.trim().replace(/\s+/g,' ').toLowerCase();
function parse(s){const seen=new Set();return s.split(/[\n,]+/).map(s=>s.trim().replace(/\s+/g,' ')).filter(s=>s&&!seen.has(norm(s))&&seen.add(norm(s)));}
function random(n){const b=new Uint32Array(1);crypto.getRandomValues(b);return Math.floor(b[0]/4294967296*n)}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=random(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const sideAKeys=['hasan','hassan','aceng','aldi','rinaldi','yosua','yoshua','yoshue','joshua','bang yo','mang'];
const sideBKeys=['tegar','m tegar','muhammad tegar','lutfi','luthfi','lutfy','lutpi','kadek','i made','dekant','dekan','ivan','ifan','sujanto','ardiansyah','ardiansah','rodhi','rodi','rodhy','rody','adit','sony','soni','sonny','agus','made','ps'];
function matchesName(name,keys){const padded=' '+norm(name).replace(/[^\p{L}\p{N}]+/gu,' ')+' ';return keys.some(key=>padded.includes(' '+key+' '));}
const isSideA=name=>matchesName(name,sideAKeys);
const isSideB=name=>!isSideA(name)&&matchesName(name,sideBKeys);
function groupCount(names,size){return Math.ceil(names.length/size)}
function plan(names,size=5){
 if(!Number.isInteger(size)||size<1||size>200)throw Error('Enter a whole group size from 1 to 200.');
 const a=shuffle(names.filter(isSideA));
 const b=shuffle(names.filter(isSideB));
 const neutral=shuffle(names.filter(n=>!isSideA(n)&&!isSideB(n)));
 const count=groupCount(names,size), capacities=Array.from({length:count},(_,i)=>Math.min(size,names.length-i*size));
 const groups=capacities.map(()=>[]);
 if(!a.length||(!b.length&&a.length<3)){const all=shuffle(names);return capacities.map(cap=>all.splice(0,cap));}
 // Pick a feasible set of fixed-capacity groups for side A before revealing any draw.
 function select(indices){
  const reachable=new Map([['0:0',{sum:0,chosen:[]}]]);
  for(const index of shuffle(indices))for(const {sum,chosen} of [...reachable.values()]){
   const next=sum+capacities[index];
   const nextChosen=[...chosen,index],key=next+':'+nextChosen.length;
   if(next<=names.length-b.length&&!reachable.has(key))reachable.set(key,{sum:next,chosen:nextChosen});
  }
  const options=[...reachable.values()].filter(({sum,chosen})=>sum>=a.length&&sum<=names.length-b.length&&chosen.reduce((total,i)=>total+Math.min(capacities[i],a.length>=3?2:size),0)>=a.length);
  return options.length?options[random(options.length)].chosen:null;
 }
 const indices=capacities.map((_,i)=>i);
 const selected=select(indices.slice(0,3))||select(indices);
 if(!selected)throw Error('Unable to complete this draw with the current entries and group size. Please adjust the group size before starting.');
 const aGroups=new Set(selected);
 function place(entries,indices,limit=size){for(const name of entries){const available=indices.filter(i=>groups[i].length<Math.min(capacities[i],limit));groups[available[random(available.length)]].push(name);}}
 place(a,selected,a.length>=3?2:size);place(b,indices.filter(i=>!aGroups.has(i)));place(neutral,indices);
 return groups.map(shuffle);
}
function groupSize(){return Number($('groupSize').value)}
let activeSize=5;
let pending=[],planned=[],revealed=[],groupIndex=0,angle=0,busy=false,ready=false,sound=false,audio;
const canvas=$('wheel'),ctx=canvas.getContext('2d');
function draw(){let labels=pending.length?pending:['Let’s go!','Your pick','Just spin','Good times','Ideas','Next trip','Lucky you','Let’s spin'];let n=labels.length,w=900,c=w/2;ctx.clearRect(0,0,w,w);ctx.save();ctx.translate(c,c);ctx.rotate(angle);for(let i=0;i<n;i++){let start=i*2*Math.PI/n-Math.PI/2;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,440,start,start+2*Math.PI/n);ctx.closePath();ctx.fillStyle=palette[i%palette.length];ctx.fill();ctx.strokeStyle='#ffffff55';ctx.lineWidth=2;ctx.stroke();ctx.save();ctx.rotate(start+Math.PI/n);ctx.textAlign='right';ctx.fillStyle='white';ctx.font=`600 ${n>30?16:n>18?21:28}px Arial`;let label=labels[i];if(label.length>19)label=label.slice(0,18)+'…';ctx.fillText(label,390,9);ctx.restore()}ctx.restore()}
function input(){let names=parse($('names').value);$('count').textContent=names.length+' entries';$('summary').textContent=(!Number.isInteger(groupSize())||groupSize()<1||groupSize()>200)?'Enter a whole group size from 1 to 200.':names.length?`${groupCount(names,groupSize())} groups · up to ${groupSize()} entries per group`:'Add entries to get started.';try{localStorage.setItem('spinwheel-names',$('names').value);if(Number.isInteger(groupSize())&&groupSize()>=1&&groupSize()<=200)localStorage.setItem('spinwheel-group-size',String(groupSize()))}catch{}ready=false;pending=names;planned=[];revealed=[];groupIndex=0;angle=0;$('spin').disabled=true;$('all').disabled=true;$('copy').disabled=true;$('error').textContent='';$('announcement').textContent='What will the wheel pick?';$('hint').textContent='Click Prepare wheel when your entries are ready.';$('grouplabel').textContent='LET’S GET SPINNING';render();draw()}
function render(){let el=$('groups');el.replaceChildren();el.className=revealed.some(r=>r.length)?'populated':'';if(!el.className){el.innerHTML='<div class="empty">▦<p>No results yet.</p><span>Your results will appear here, organized by your chosen group size.</span></div>';return}revealed.forEach((r,i)=>{if(!r.length)return;let div=document.createElement('div');div.className='group';let h=document.createElement('h3');h.textContent='Group '+(i+1);let capacity=document.createElement('span');capacity.textContent=r.length+'/'+activeSize+' entries';h.append(capacity);div.append(h);r.forEach(name=>{let p=document.createElement('div');p.className='person';let a=document.createElement('span');a.className='avatar';a.textContent=name.slice(0,1).toUpperCase();p.append(a,document.createTextNode(name));div.append(p)});el.append(div)})}
function prepare(){let names=parse($('names').value);if(!names.length){$('error').textContent='Add at least one entry first.';return}if(names.length>200){$('error').textContent='You can add up to 200 entries per session.';return}try{planned=plan(names,groupSize());activeSize=groupSize()}catch(e){$('error').textContent=e.message;return}pending=shuffle(names);revealed=planned.map(()=>[]);groupIndex=0;ready=true;angle=0;$('error').textContent='';$('spin').disabled=false;$('all').disabled=false;$('copy').disabled=true;$('grouplabel').textContent='GROUP 1';$('announcement').textContent='Your wheel is ready!';$('hint').textContent='Spin to reveal your first pick.';render();draw()}
function tone(f){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.1);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.1)}catch{}}
function lock(v){busy=v;['groupSize','names','prepare','example','clear','spin','all'].forEach(id=>$(id).disabled=v)}
function reveal(name){revealed[groupIndex].push(name);pending=pending.filter(n=>n!==name);planned[groupIndex]=planned[groupIndex].filter(n=>n!==name);$('announcement').textContent=name+'!';$('hint').textContent='Added to Group '+(groupIndex+1)+' · '+revealed[groupIndex].length+' entries drawn';if(!planned[groupIndex].length)groupIndex++;$('grouplabel').textContent=pending.length?'GROUP '+(groupIndex+1):'ALL DONE';$('copy').disabled=false;render();if(!pending.length){$('hint').textContent='All entries have been drawn and grouped.';$('spin').disabled=true;$('all').disabled=true;ready=false}}
function spin(){if(busy||!ready)return;lock(true);let name=planned[groupIndex][0],idx=pending.indexOf(name),tau=2*Math.PI,desired=-(idx+.5)*tau/pending.length,start=angle;let end=start+tau*6+((desired-start)%tau+tau)%tau;let began=performance.now(),last=-1,duration=matchMedia('(prefers-reduced-motion: reduce)').matches?200:3800;function frame(now){let p=Math.min((now-began)/duration,1);angle=start+(end-start)*(1-Math.pow(1-p,4));draw();let tick=Math.floor(angle*pending.length/tau);if(tick!==last){tone(550);last=tick}if(p<1)requestAnimationFrame(frame);else{tone(850);setTimeout(()=>{lock(false);reveal(name);angle=0;draw()},650)}}requestAnimationFrame(frame)}
$('groupSize').addEventListener('input',input);$('names').addEventListener('input',input);$('prepare').onclick=prepare;$('spin').onclick=spin;$('example').onclick=()=>{$('names').value='Pizza, Movie night, Road trip, Board games, Karaoke, Coffee break, Beach day, Bowling, Picnic, Book club, Hiking, Ice cream';input()};$('clear').onclick=()=>{$('names').value='';input()};$('all').onclick=()=>{if(!ready||busy)return;while(pending.length)reveal(planned[groupIndex][0]);angle=0;draw();$('announcement').textContent='All entries have been drawn!'};$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'♪ Sound on':'♪ Sound off';tone(700)};$('copy').onclick=async()=>{let text=revealed.map((r,i)=>r.length?'Group '+(i+1)+'\n'+r.map(n=>'• '+n).join('\n'):'').filter(Boolean).join('\n\n');try{await navigator.clipboard.writeText(text);$('copy').textContent='Copied!';setTimeout(()=>$('copy').textContent='Copy results',1800)}catch{$('error').textContent='Clipboard is unavailable. Please copy directly from the results.'}};try{$('names').value=localStorage.getItem('spinwheel-names')||'';let saved=Number(localStorage.getItem('spinwheel-group-size'));if(Number.isInteger(saved)&&saved>=1&&saved<=200)$('groupSize').value=saved}catch{}input();

$('adMotion').onclick=()=>{const paused=document.body.classList.toggle('ads-paused');$('adMotion').textContent=paused?'Play ad animations':'Pause ad animations';$('adMotion').setAttribute('aria-pressed',String(paused))};
