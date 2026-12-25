'use strict';
const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d');
let W=innerWidth,H=innerHeight,dpr=1;
function resize(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.35:2);canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
addEventListener('resize',resize);resize();
// Each route uses [x, z, width, length, height].
const levels=[
 {name:'Bulut Bahçeleri',m:[],h:[4,7],route:[[0,0,10,12,0],[0,11,6,5,0],[-2,18,5,5,.3],[1,25,6,5,.6],[0,33,8,7,.9],[-2,41,5,6,1.2],[1,48,5,5,1.5],[0,56,10,9,1.8]]},
 {name:'Okyanus Limanı',m:[2,4,6],h:[3,7],route:[[0,0,10,12,0],[-1,11,5,5,.2],[-3,18,4.5,5,.5],[0,25,6,6,.8],[3,32,4.5,5,1.1],[0,39,7,6,1.4],[-2,46,5,5,1.7],[0,54,7,7,2],[0,62,11,9,2.3]]},
 {name:'Lav Yanardağı',m:[],h:[3,6,9],route:[[0,0,10,12,0],[0,11,5,5,.4],[-3,17,4,4,.8],[1,23,6,6,1.1],[4,30,4,5,1.5],[0,36,5,5,1.9],[-2,43,7,6,2.3],[2,50,5,5,2.7],[-1,57,5,5,3.1],[0,65,11,9,3.5]]},
 {name:'Kristal Mağarası',m:[5],h:[2,4,6,8],route:[[0,0,10,12,0],[0,11,5,5,.2],[0,18,7,7,.4],[-2,26,5,5,.6],[0,33,8,8,.8],[2,41,5,5,1], [0,48,8,8,1.2],[-1,56,5,5,1.4],[0,63,8,8,1.6],[0,72,11,9,1.8]]},
 {name:'Neon Şehri',m:[4,8],h:[3,7],route:[[0,0,10,12,0],[0,11,6,5,.5],[-1,18,5,5,1.1],[0,25,7,6,1.6],[2,32,5,5,2.1],[-1,39,5,5,2.6],[0,46,8,7,3.1],[0,54,6,6,3.6],[-2,61,5,5,4.1],[0,69,11,9,4.6]]},
 {name:'Kum Tapınakları',m:[2,5,8],h:[3,6,9],route:[[0,0,10,12,0],[2,11,5,5,.1],[0,18,4.5,5,.3],[-3,25,6,6,.5],[0,32,5,5,.7],[3,39,4.5,5,.9],[0,46,8,7,1.1],[-2,54,5,5,1.3],[1,61,5,5,1.5],[0,68,7,7,1.7],[0,77,11,9,1.9]]},
 {name:'Buzullar Diyarı',m:[4,7],h:[3,6],route:[[0,0,10,12,0],[0,11,3,6,.2],[0,18,2.8,6,.4],[0,25,6,6,.6],[2,32,3,5,.8],[-1,39,3,5,1],[0,46,7,7,1.2],[-2,54,3,6,1.4],[0,61,3,6,1.6],[0,69,11,9,1.8]]},
 {name:'Ay Üssü',m:[2,4,6,8],h:[3,7],route:[[0,0,10,12,0],[0,11,5,5,.3],[-2,18,4,4,.7],[1,25,7,7,1.1],[3,33,4,4,1.5],[0,40,5,5,1.9],[-3,47,4,4,2.3],[0,54,7,7,2.7],[2,62,4,4,3.1],[0,70,11,9,3.5]]},
 {name:'Fırtına Fabrikası',m:[2,5,8],h:[3,4,6,9],route:[[0,0,10,12,0],[0,11,5,5,.2],[-3,18,5,5,.4],[0,25,7,7,.6],[2,33,5,5,.8],[-2,40,5,5,1],[0,47,7,7,1.2],[3,55,5,5,1.4],[0,62,5,5,1.6],[-2,69,7,7,1.8],[0,78,11,9,2]]},
 {name:'Kozmik Kale',m:[2,5,8,10],h:[3,6,9,11],route:[[0,0,10,12,0],[0,11,5,5,.2],[-2,18,4.5,5,.5],[0,25,7,7,.8],[3,33,5,5,1.1],[0,40,4.5,5,1.4],[0,47,7,7,1.7],[-3,55,5,5,2],[1,62,4.5,5,2.3],[0,69,7,7,2.6],[2,77,4.5,5,2.9],[0,84,7,7,3.2],[0,93,12,11,3.5]]}
];
// Each world has its own materials, lighting and scenery.
const worlds=[
 {sky:['#4d9cde','#a9def7','#e7f3fc'],tiles:['#76cc9c','#4bbbc5','#b1dc78','#f2bf67'],trim:'#ffe398',rock:'#9b86af',dark:'#6c6489',kind:'garden'},
 {sky:['#2479a5','#79cbd7','#d0f2e7'],tiles:['#267da1','#36b4be','#439bb5','#b58d5e'],trim:'#f4d18a',rock:'#576e87',dark:'#394f6e',kind:'harbor'},
 {sky:['#6f273c','#ef754a','#ffd092'],tiles:['#a53e39','#d65a32','#a94c4c','#e88936'],trim:'#ffb84b',rock:'#593842',dark:'#392837',kind:'volcano'},
 {sky:['#37295d','#745caf','#bb9edc'],tiles:['#724eb2','#8a6dcc','#536bb5','#a27fdb'],trim:'#a1f0f4',rock:'#544880',dark:'#362d64',kind:'crystal'},
 {sky:['#151c43','#383d7c','#9f70b7'],tiles:['#334780','#654293','#247c9c','#7e4699'],trim:'#48f2dc',rock:'#323a60',dark:'#222c4c',kind:'neon'},
 {sky:['#bc7550','#f2b579','#ffe2ad'],tiles:['#c48b53','#dfaa6b','#bc8054','#e4bb7b'],trim:'#f8d799',rock:'#a6714e',dark:'#78533f',kind:'desert'},
 {sky:['#568fbe','#a1dcef','#edfaff'],tiles:['#75b8dc','#a0dbe9','#6e9fc9','#a1c6e9'],trim:'#d9f7ff',rock:'#698cac',dark:'#45668a',kind:'ice'},
 {sky:['#10172f','#313a6a','#8285b4'],tiles:['#647495','#8998ad','#506485','#7386aa'],trim:'#82dfef',rock:'#46506c',dark:'#2e3755',kind:'moon'},
 {sky:['#34445e','#7787a0','#c2cbd5'],tiles:['#596d86','#738697','#485f7b','#84949f'],trim:'#f4c459',rock:'#435265',dark:'#303d50',kind:'storm'},
 {sky:['#26184e','#684b9e','#c79cda'],tiles:['#65479a','#8764bc','#485e9d','#a572b6'],trim:'#f6ce79',rock:'#543d7c',dark:'#39255e',kind:'cosmos'}
];
// Three-dimensional routes include descents, switchbacks and climbing sections.
// Coordinates are x, z, height. Existing level data supplies platform sizes.
const paths=[
 [[0,0,0],[0,10,.3],[-4,16,-.5],[-6,22,-1.2],[-1,28,-.5],[4,34,.4],[2,42,1.2],[0,50,1.9]],
 [[0,0,0],[-2,10,.5],[-6,16,1.1],[-7,22,.4],[-2,28,-.4],[4,34,.2],[6,40,1],[2,47,1.7],[0,55,2.4]],
 [[0,0,0],[0,10,-.5],[-5,16,-1.2],[-8,21,-.5],[-6,15,.3],[-1,19,1],[4,24,1.7],[5,31,2.4],[1,38,3.1],[0,46,3.8]],
 [[0,0,0],[0,10,.5],[5,16,1.2],[8,22,.5],[5,28,-.3],[0,25,-1],[-5,30,-.3],[-6,37,.5],[-2,44,1.3],[0,52,2]],
 [[0,0,0],[-3,10,-.6],[-7,16,-1.3],[-6,22,-2],[-1,27,-1.3],[5,31,-.6],[7,37,.2],[2,43,1],[-2,50,1.8],[0,58,2.6]],
 [[0,0,0],[0,10,.4],[5,16,1.2],[8,22,2],[5,28,1.2],[0,24,.4],[-5,29,-.4],[-8,35,.3],[-4,41,1.1],[1,47,1.9],[0,55,2.7]],
 [[0,0,0],[-3,10,-.6],[-7,16,-1.3],[-4,22,-2],[1,27,-1.2],[6,22,-.4],[8,29,.4],[4,36,1.2],[-1,43,2],[0,51,2.8]],
 [[0,0,0],[0,10,.5],[-5,16,1.2],[-8,22,2],[-5,28,1.2],[1,25,.4],[6,30,1.2],[7,37,2], [2,43,2.8],[0,51,3.6]],
 [[0,0,0],[-3,10,-.5],[-7,16,-1.2],[-9,22,-1.9],[-4,28,-1.1],[2,24,-.3],[7,29,.5],[8,36,1.3],[3,42,2.1],[-2,49,2.9],[0,57,3.7]],
 [[0,0,0],[0,10,.5],[-5,16,1.2],[-8,22,.4],[-5,28,-.4],[1,24,-1.2],[6,29,-.4],[8,36,.4],[3,42,1.2],[-3,38,2],[-7,45,2.8],[-3,52,3.6],[0,60,4.4]]
];
paths.forEach((path,n)=>path.forEach(([x,z,y],i)=>{
 let p=levels[n].route[i];p[0]=x;p[1]=z;p[4]=y;
 if(i>0&&i<path.length-1){p[2]=Math.max(3.1,Math.min(p[2],4.8));p[3]=Math.max(3.8,Math.min(p[3],5.2))}
}));
// Later routes use narrower landing surfaces and additional timed obstacles.
levels.forEach((level,n)=>{
 if(n<3)return;
 for(let i=1;i<level.route.length-1;i++){
  let p=level.route[i],factor=1-Math.min(.17,(n-2)*.022);
  p[2]=Math.round(p[2]*factor*100)/100;
  p[3]=Math.round(p[3]*(1-Math.min(.08,(n-2)*.01))*100)/100;
  if(n>=5&&i%3===1&&!level.h.includes(i))level.h.push(i);
 }
});
let levelIndex=0,course=[],branches=[],checkpoints=[],moving=new Set(),FINISH=0;
function loadLevel(n){
 levelIndex=Math.max(0,Math.min(9,n));
 let level=levels[levelIndex];
 course=level.route.map(([x,z,w,l,y])=>[x,y,z,w,l]);
 moving=new Set(level.m);
 branches=[];
 let anchors=levelIndex>=6?[2,Math.floor(course.length*.52),course.length-3]:[2,course.length-3];
 for(let anchor of anchors){
  let [x,y,z,w,l]=course[anchor],candidates=[];
  for(let side of [-1,1])for(let dz of [-1.1,0,1.1]){
   let bx=x+side*(w/2+2.55),bz=z+dz,by=y+(branches.length%2===0?-.55:.6);
   let clearance=Infinity;
   for(let j=0;j<course.length;j++)if(j!==anchor){
    let [cx,cy,cz,cw,cl]=course[j];
    clearance=Math.min(clearance,Math.hypot(Math.max(0,Math.abs(bx-cx)-cw/2-1.45),Math.max(0,Math.abs(bz-cz)-cl/2-1.6)));
   }
   for(let [cx,cy,cz] of branches)clearance=Math.min(clearance,Math.hypot(bx-cx,bz-cz)-3);
   candidates.push({p:[bx,by,bz,2.9,3.2],score:clearance-Math.abs(dz)*.05});
  }
  candidates.sort((a,b)=>b.score-a.score);branches.push(candidates[0].p);
 }

 checkpoints=[0];
 for(let i=3;i<course.length-1;i+=3){
  let j=i;while(j>0&&(moving.has(j)||level.h.includes(j)))j--;
  if(!checkpoints.includes(j))checkpoints.push(j);
 }
 let end=course[course.length-1];FINISH=end[2]+2;
}
loadLevel(0);
function currentCourse(phase=Date.now()/1000%10000){
 return course.map(([x,y,z,w,l],i)=>[x+(moving.has(i)?Math.sin(phase*1.35+i)*1.05:0),y,z,w,l]).concat(branches);
}
function stageAt(z){return levelIndex%3}
const colors=['#f6b74e','#45c9d4','#f77c8f','#9b83f2'];
let solo=false,roomRevision=0,found=new Set(),toastUntil=0,yaw=0;
let modal='',nearRune=-1,puzzles=[],activeRune=-1;
let zombies=[],pulseStart=-100,pulseReady=0,graceUntil=0,hitFlash=0;
const PULSE_COOLDOWN=4;
let me={x:0,y:0,z:0,vy:0,vx:0,vz:0,ground:true,groundIndex:0,finished:false}, checkpoint=0, keys=new Set(), peers=[],id='',room='',winner='',playing=false,t=0,last=0,jump=false,dead=0;
const palette=['#f66c68','#478cf4','#ad72e8','#f5ac41','#40cba6'];
function api(q){return fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q)}).then(r=>r.json())}
async function join(c){$('error').textContent='';try{let r=await api({action:'join',code:c,name:$('name').value,profile:localStorage.getItem('bulutProfile'),level:Number($('levelSelect').value)});if(r.error)throw Error(r.error);id=r.id;room=r.code;solo=false;roomRevision=r.revision||0;startLevel(r.level||0);localStorage.setItem('bulutProfile',r.profile);playing=true;$('panel').style.display='none';$('hud').style.display='flex';$('help').style.display='block';$('touch').classList.add('play');$('mobileCam').classList.add('play');$('room').textContent='Oda '+room+' ';sync()}catch(e){$('error').textContent=e.message}}
$('create').onclick=()=>join('');$('join').onclick=()=>{let c=$('code').value.trim().toUpperCase();if(!c){$('error').textContent='Oda kodunu yaz.';return}join(c)};
const invite=new URL(location.href).searchParams.get('room');if(invite)$('code').value=invite.toUpperCase();
$('invite').onclick=async()=>{let u=new URL(location.href);u.searchParams.set('room',room);try{await navigator.clipboard.writeText(u.href);$('invite').textContent='Kopyalandı';setTimeout(()=>$('invite').textContent='Davet bağlantısı',1800)}catch{prompt('Davet bağlantısı',u.href)}};
$('friendsBtn').onclick=()=>{$('friendsPanel').style.display='block';drawFriends([])};
$('closeFriends').onclick=()=>$('friendsPanel').style.display='none';
function drawFriends(friends){
 let el=$('friendList');el.replaceChildren();
 function row(text){let d=document.createElement('p');d.textContent=text;el.append(d);return d}
 row('Bu odadaki oyuncular');
 for(let p of peers){if(p.id===id)continue;let d=row(p.name+' ');let b=document.createElement('button');b.textContent=friends.some(f=>f.profile===p.profile)?'Eklendi':'Arkadaş ekle';b.disabled=b.textContent==='Eklendi';b.style.width='auto';b.onclick=async()=>{let r=await api({action:'friend',id,target:p.id});if(!r.error){b.textContent='Eklendi';b.disabled=true}};d.append(b)}
 row('Arkadaş listen');
 if(!friends.length)row('Henüz arkadaş yok.');
 for(let f of friends)row(f.name+(f.online?' · Çevrimiçi':' · Çevrimdışı'));
}
async function sync(){if(!playing||solo)return;try{let r=await api({action:'sync',id,player:{x:me.x,y:me.y,z:me.z,finished:me.finished}});if(r.error){$('notice').textContent='Bağlantı sona erdi. Sayfayı yenile.';$('notice').style.display='block';return}if(r.revision!==roomRevision){roomRevision=r.revision;startLevel(r.level);winner=''}
 peers=r.players;winner=r.winner||'';if($('friendsPanel').style.display==='block')drawFriends(r.friends||[]);}catch{}setTimeout(sync,120)}
function respawn(){let p=course[checkpoint];me.x=p[0];me.y=p[1];me.z=p[2];me.vx=me.vz=me.vy=0;me.ground=true;me.groundIndex=checkpoint;me.finished=false;dead=0;graceUntil=t+2}
function startLevel(n){
 loadLevel(n);checkpoint=0;found.clear();yaw=0;closeOverlay();puzzles=branches.map((_,i)=>makePuzzle(i));resetZombies();respawn();
 $('completePanel').style.display='none';$('notice').style.display='none';
}
function finishLevel(){
 if(me.finished)return;
 me.finished=true;
 $('completeTitle').textContent=(levelIndex+1)+'. '+levels[levelIndex].name;
 $('nextLevel').style.display=levelIndex<9?'block':'none';
 $('completePanel').style.display='grid';
 try{let best=Number(localStorage.getItem('bulutCompleted')||0);localStorage.setItem('bulutCompleted',String(Math.max(best,levelIndex+1)))}catch{}
}
async function changeLevel(n){
 if(!solo){let r=await api({action:'reset',id,level:n});if(r.error)return;roomRevision=r.revision;winner=''}
 startLevel(n);
}
async function reset(){if(!playing)return;await changeLevel(levelIndex)}
async function toMenu(){
 if(playing&&!solo){try{await api({action:'leave',id})}catch{}}
 playing=false;solo=false;id='';room='';winner='';peers=[];keys.clear();closeOverlay();
 $('completePanel').style.display='none';$('notice').style.display='none';$('friendsPanel').style.display='none';
 $('panel').style.display='grid';$('hud').style.display='none';$('help').style.display='none';$('touch').classList.remove('play');$('mobileCam').classList.remove('play');
 $('invite').style.display='';$('friendsBtn').style.display='';
 $('levelSelect').value=String(levelIndex);showDescription();
}
const descriptions=[
 'Uçan bahçeler ve ağaçların arasındaki renkli adalar.',
 'Yelkenli gemiler, ahşap güverteler ve kayan engeller.',
 'Volkan kayaları ve aralıklı yükselen lav sütunları.',
 'Mor kristal mağaralarında parlayan taş basamaklar.',
 'Neon binalar, ışıklı platformlar ve kayan lazerler.',
 'Kum taşı tapınakları ve yükselen kum sütunları.',
 'Buz sivrilikleri, donmuş köprüler ve kayan engeller.',
 'Ay üsleri, uzay kubbeleri ve metal platformlar.',
 'Fırtına tesisleri, türbinler ve dönen kollar.',
 'Yıldızlar arasında kristal kuleler ve uzun kale parkuru.'
];
levels.forEach((l,i)=>{let o=document.createElement('option');o.value=i;o.textContent=(i+1)+'. '+l.name;$('levelSelect').append(o)});
function showDescription(){$('levelDesc').textContent=descriptions[Number($('levelSelect').value)||0]}
$('levelSelect').onchange=showDescription;showDescription();
$('solo').onclick=()=>{
 solo=true;playing=true;id='solo';room='Tek oyunculu';startLevel(Number($('levelSelect').value));
 $('panel').style.display='none';$('hud').style.display='flex';$('help').style.display='block';$('touch').classList.add('play');$('mobileCam').classList.add('play');
 $('room').textContent='Tek oyunculu';$('invite').style.display='none';$('friendsBtn').style.display='none';
};
$('menuBtn').onclick=toMenu;$('completeMenu').onclick=toMenu;
$('nextLevel').onclick=()=>changeLevel(Math.min(9,levelIndex+1));
$('replayLevel').onclick=()=>changeLevel(levelIndex);
addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&playing)e.preventDefault();if(!keys.has(e.code)){if(e.code==='Space')jump=true;if(e.code==='KeyT')interact();if(e.code==='KeyM')showMap();if(e.code==='Escape')closeOverlay();if(modal&&/^Digit[1-9]$/.test(e.code)&&modal==='puzzle')pressRune(Number(e.code.slice(-1))-1);if(e.code==='KeyE')lightPulse();if(e.code==='KeyQ')yaw-=Math.PI/4;if(e.code==='KeyF')yaw+=Math.PI/4;if(e.code==='KeyR')reset()}keys.add(e.code)});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);if(k==='Space')jump=true;if(k==='KeyE')lightPulse()};b.onpointerup=b.onpointercancel=()=>keys.delete(k)});
function toast(msg){
 $('gameToast').textContent=msg;$('gameToast').style.display='block';toastUntil=t+2;
}
$('camLeft').onclick=()=>{if(playing&&!modal)yaw-=Math.PI/4};
$('camRight').onclick=()=>{if(playing&&!modal)yaw+=Math.PI/4};
$('camAim').onclick=()=>{
 if(!playing||modal)return;
 let target=branches[found.size]||course[course.length-1];
 yaw=Math.atan2(target[0]-me.x,target[2]-me.z);
};
let dragStart=null;
canvas.addEventListener('pointerdown',e=>{
 if(!playing||modal)return;dragStart=e.clientX;canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
 if(dragStart===null)return;yaw+=(e.clientX-dragStart)*.008;dragStart=e.clientX;
});
canvas.addEventListener('pointerup',()=>dragStart=null);
canvas.addEventListener('pointercancel',()=>dragStart=null);
function flip(cells,n,index){
 let x=index%n,y=Math.floor(index/n);
 for(let [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
  let xx=x+dx,yy=y+dy;
  if(xx>=0&&xx<n&&yy>=0&&yy<n)cells[yy*n+xx]^=1;
 }
}
function makePuzzle(i){
 let n=levelIndex<4?3:4,initial=Array(n*n).fill(1);
 // Scramble by legal moves from the solved board, preserving solvability.
 let seed=(levelIndex+1)*217+i*71+19,order=Array.from({length:n*n},(_,k)=>k);
 for(let k=order.length-1;k>0;k--){seed=(seed*1664525+1013904223)>>>0;let j=seed%(k+1);[order[k],order[j]]=[order[j],order[k]]}
 for(let k=0;k<Math.min(n*n-1,3+levelIndex+i);k++)flip(initial,n,order[k]);
 if(initial.every(Boolean))flip(initial,n,0);
 return {n,initial,cells:initial.slice(),moves:0};
}
function closeOverlay(){
 modal='';activeRune=-1;keys.clear();jump=false;
 $('puzzlePanel').style.display='none';$('mapPanel').style.display='none';
 graceUntil=t+1;
}
function interact(){
 if(!playing||me.finished||modal)return;
 if(nearRune<0){toast('Kristale yaklaş ve Etkileşime bas.');return}
 if(nearRune!==found.size){toast('Önce '+(found.size+1)+'. kristali bul.');return}
 activeRune=nearRune;modal='puzzle';keys.clear();jump=false;
 $('puzzlePanel').style.display='grid';drawPuzzle();
}
function drawPuzzle(){
 if(activeRune<0)return;
 let p=puzzles[activeRune],grid=$('runeGrid');grid.replaceChildren();
 grid.style.gridTemplateColumns='repeat('+p.n+',1fr)';
 $('runeTitle').textContent='Kristal '+(activeRune+1)+' · Işık kilidi';
 $('runeMoves').textContent='Hamle: '+p.moves;
 p.cells.forEach((on,i)=>{
  let b=document.createElement('button');b.className='runeCell '+(on?'lit':'off');
  b.textContent=on?'✦':'·';b.setAttribute('aria-label','Hücre '+(i+1)+(on?' açık':' kapalı'));
  b.onclick=()=>pressRune(i);grid.append(b);
 });
}
function pressRune(i){
 if(modal!=='puzzle'||activeRune<0)return;
 let p=puzzles[activeRune];if(i<0||i>=p.cells.length)return;
 flip(p.cells,p.n,i);p.moves++;
 if(p.cells.every(Boolean)){
  found.add(activeRune);closeOverlay();toast('Kilit açıldı · '+found.size+'/'+branches.length);
 }else drawPuzzle();
}
$('runeReset').onclick=()=>{
 if(activeRune<0)return;let p=puzzles[activeRune];p.cells=p.initial.slice();p.moves=0;drawPuzzle();
};
$('runeClose').onclick=closeOverlay;$('mapClose').onclick=closeOverlay;
$('interactBtn').onclick=interact;$('mapBtn').onclick=()=>modal==='map'?closeOverlay():showMap();
function showMap(){
 if(!playing||modal)return;modal='map';keys.clear();jump=false;
 $('mapPanel').style.display='grid';drawMap();
}
function drawMap(){
 let svg=$('routeMap'),ns='http://www.w3.org/2000/svg';svg.replaceChildren();
 let pts=currentCourse(),xs=pts.map(p=>p[0]),zs=pts.map(p=>p[2]);
 let minX=Math.min(...xs)-5,maxX=Math.max(...xs)+5,minZ=Math.min(...zs)-6,maxZ=Math.max(...zs)+6;
 let scale=Math.min(340/(maxX-minX),430/(maxZ-minZ));
 let X=x=>190+(x-(minX+maxX)/2)*scale,Y=z=>235-(z-(minZ+maxZ)/2)*scale;
 function el(tag,attrs,text){
  let e=document.createElementNS(ns,tag);for(let [k,v] of Object.entries(attrs))e.setAttribute(k,v);
  if(text)e.textContent=text;svg.append(e);
 }
 el('polyline',{points:course.map(([x,y,z])=>X(x)+','+Y(z)).join(' '),fill:'none',stroke:'#81a4cb','stroke-width':3,'stroke-dasharray':'5 5'});
 pts.forEach(([x,y,z,w,l],i)=>{
  let isRune=i>=course.length,k=i-course.length;
  el('rect',{x:X(x-w/2),y:Y(z+l/2),width:w*scale,height:l*scale,rx:3,
   fill:isRune?(found.has(k)?'#63d9a2':'#b598f3'):checkpoints.includes(i)?'#f2bf64':'#45739b',stroke:'#a8cde5','stroke-width':1});
  el('text',{x:X(x),y:Y(z)+4,fill:'#fff','font-size':10,'text-anchor':'middle'},isRune?'K'+(k+1):String(Math.round(y*10)/10));
 });
 el('circle',{cx:X(me.x),cy:Y(me.z),r:5,fill:'#ff725e',stroke:'white','stroke-width':2});
}
function updatePuzzles(){
 nearRune=-1;
 branches.forEach(([x,y,z],i)=>{
  if(!found.has(i)&&Math.hypot(me.x-x,me.z-z)<1.35&&Math.abs(me.y-y)<1.3)nearRune=i;
 });
 $('interactBtn').style.display=nearRune>=0?'block':'none';
 if(t>toastUntil)$('gameToast').style.display='none';
}
function resetZombies(){
 zombies=[];pulseStart=-100;pulseReady=0;
 // Patrols stay on their own platforms.
 for(let i=2;i<course.length-1;i++){
  if(checkpoints.includes(i)||levels[levelIndex].h.includes(i))continue;
  let count=levelIndex>=6&&i%3===0?2:1;
  for(let k=0;k<count;k++)zombies.push({platform:i,x:course[i][0]+(k?1:-.8),z:course[i][2],frozenUntil:0,angle:i+k*2});
 }
}
function lightPulse(){
 if(!playing||me.finished||modal||t<pulseReady)return;
 pulseStart=t;pulseReady=t+PULSE_COOLDOWN;
}
function updateZombies(dt){
 let live=currentCourse();
 for(let z of zombies){
  let [px,py,pz,w,l]=live[z.platform],dx=me.x-z.x,dz=me.z-z.z,dist=Math.hypot(dx,dz);
  let elapsed=t-pulseStart;
  if(elapsed>=0&&elapsed<.65&&Math.abs(me.y-py)<2&&dist<elapsed*10+.35)z.frozenUntil=t+3;
  if(t<z.frozenUntil)continue;
  let vx,vz;
  if(dist<8&&Math.abs(me.y-py)<1.8&&dist>.01){vx=dx/dist;vz=dz/dist}
  else{vx=Math.cos(t*.9+z.angle);vz=Math.sin(t*.9+z.angle)*.6}
  let speed=1.5+levelIndex*.16;
  z.x=Math.max(px-w/2+.5,Math.min(px+w/2-.5,z.x+vx*speed*dt));
  z.z=Math.max(pz-l/2+.5,Math.min(pz+l/2-.5,z.z+vz*speed*dt));
  if(t>graceUntil&&Math.abs(me.y-py)<1.1&&Math.hypot(me.x-z.x,me.z-z.z)<.6){
   hitFlash=t+.4;respawn();return;
  }
 }
}
function hazards(){
 let phase=Date.now()/1000%10000,live=currentCourse(phase);
 return levels[levelIndex].h.map((i,k)=>{
  let [x,y,z,w]=live[i],mode=worlds[levelIndex].kind;
  let a=phase*(1.5+k*.17)*(k%2?-1:1),len=Math.min(4.2,w*.43),height=1;
  if(mode==='harbor'||mode==='neon'||mode==='ice'){
   x+=Math.sin(phase*1.8+k)*w*.22;a=0;len=w*.24;
  }
  if(mode==='volcano'||mode==='desert'){
   x+=Math.sin(k*2.1)*w*.22;len=0;
   height=.35+2.1*(.5+.5*Math.sin(phase*2.8+k));
  }
  return {x,y,z,a,len,height,kind:mode};
 });
}
function update(dt){
 if(!playing||me.finished||modal)return;
 let dx=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
 let dz=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
 let mag=Math.hypot(dx,dz)||1;dx/=mag;dz/=mag;
 let rx=dx*Math.cos(yaw)+dz*Math.sin(yaw),rz=-dx*Math.sin(yaw)+dz*Math.cos(yaw);
 dx=rx;dz=rz;
 let smooth=1-Math.exp(-dt*14);me.vx+=(dx*6.5-me.vx)*smooth;me.vz+=(dz*6.5-me.vz)*smooth;
 if(jump&&me.ground){me.vy=9.3;me.ground=false}jump=false;
 let phase=Date.now()/1000%10000;
 if(me.ground&&moving.has(me.groundIndex)){
  let i=me.groundIndex;
  me.x+=currentCourse(phase)[i][0]-currentCourse(phase-dt)[i][0];
 }
 let old=me.y,live=currentCourse(),radius=.24,height=1.48;
 // Resolve horizontal movement against the sides of platform solids first.
 function blocked(x,z){
  return live.some(([px,py,pz,w,l])=>
   old<py-.025&&old+height>py-1.25&&
   Math.abs(x-px)<w/2+radius&&Math.abs(z-pz)<l/2+radius);
 }
 let nx=me.x+me.vx*dt;
 if(!blocked(nx,me.z))me.x=nx;else me.vx=0;
 let nz=me.z+me.vz*dt;
 if(!blocked(me.x,nz))me.z=nz;else me.vz=0;
 me.vy-=22*dt;me.y+=me.vy*dt;me.ground=false;
 let landed=-1, floor=-Infinity;
 for(let i=0;i<live.length;i++){
  let [x,y,z,w,l]=live[i];
  if(Math.abs(me.x-x)<w/2+radius&&Math.abs(me.z-z)<l/2+radius&&old>=y-.035&&me.y<=y+.001&&me.vy<=0&&y>floor){
   floor=y;landed=i;
  }
 }
 if(landed>=0){me.y=floor;me.vy=0;me.ground=true;me.groundIndex=landed}
 if(landed>=0&&checkpoints.includes(landed)&&landed>checkpoint)checkpoint=landed;
 for(let h of hazards()){
 let ux=Math.cos(h.a),uz=Math.sin(h.a),t0=Math.max(-h.len,Math.min(h.len,(me.x-h.x)*ux+(me.z-h.z)*uz));
 if(me.y<h.y+h.height&&me.y+1.25>h.y+.15&&Math.hypot(me.x-h.x-t0*ux,me.z-h.z-t0*uz)<.48){me.vy=4;me.x+=-uz*1.4;me.z-=1.2;me.ground=false}
 }
 updateZombies(dt);updatePuzzles();
 if(me.y<-12||Math.abs(me.x)>35||me.z<-20){respawn();return}
 if(me.z>FINISH&&me.y>=course[course.length-1][1]-.025&&Math.abs(me.x)<3){
  if(found.size===branches.length)finishLevel();
  else{me.z=FINISH-.15;me.vz=0;if(t>toastUntil)toast('Önce yan yollardaki kristalleri topla.')}
 }
}
let faces=[],cam={};
function viewDepth(p){
 let forward=(p[0]-cam.x)*cam.fx+(p[2]-cam.z)*cam.fz;
 return forward*cam.co-(p[1]-cam.y)*cam.si;
}
function project(p){
 let dx=p[0]-cam.x,y=p[1]-cam.y,dz=p[2]-cam.z;
 let x=dx*cam.rx+dz*cam.rz,z=dx*cam.fx+dz*cam.fz;
 let depth=z*cam.co-y*cam.si,up=y*cam.co+z*cam.si;
 if(depth<.5)return null;
 let f=Math.min(W,H)*.92;return [W/2+x*f/depth,H*.49-up*f/depth,depth];
}
function tint(hex,f){let n=parseInt(hex.slice(1),16);return 'rgb('+[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*f)))).join(',')+')'}
function face(pts,c,f=1){
 // Clip crossing polygons against the camera near plane before projection.
 const near=1.2, depth=viewDepth;
 let clipped=[];
 for(let i=0;i<pts.length;i++){
  let a=pts[i],b=pts[(i+1)%pts.length],da=depth(a),db=depth(b);
  if(da>=near)clipped.push(a);
  if((da>=near)!==(db>=near)){
   let k=(near-da)/(db-da);
   clipped.push(a.map((v,j)=>v+(b[j]-v)*k));
  }
 }
 if(clipped.length<3)return;
 let p=clipped.map(project);if(p.some(v=>!v))return;
 faces.push({p,c:tint(c,f),d:p.reduce((a,b)=>a+b[2],0)/p.length});
}
function box(x,y,z,w,h,l,c){
 let X=x+w/2,Z=z+l/2,x0=x-w/2,z0=z-l/2,Y=y+h;
 face([[x0,y,z0],[X,y,z0],[X,Y,z0],[x0,Y,z0]],c,.78);
 face([[X,y,z0],[X,y,Z],[X,Y,Z],[X,Y,z0]],c,.67);
 face([[x0,y,Z],[x0,y,z0],[x0,Y,z0],[x0,Y,Z]],c,.88);
 face([[X,y,Z],[x0,y,Z],[x0,Y,Z],[X,Y,Z]],c,.87);
 face([[x0,Y,z0],[X,Y,z0],[X,Y,Z],[x0,Y,Z]],c,1.1);
 face([[x0,y,Z],[X,y,Z],[X,y,z0],[x0,y,z0]],c,.65);
}
function cone(x,y,z,r,r2,h,c,n=8){for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;face([[x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],[x+r2*Math.cos(b),y+h,z+r2*Math.sin(b)],[x+r2*Math.cos(a),y+h,z+r2*Math.sin(a)]],c,.72+.26*(.5+.5*Math.cos(a-.8)))}}
function disc(x,y,z,r,c){let p=[];for(let i=0;i<16;i++){let a=i*Math.PI/8;p.push([x+r*Math.cos(a),y,z+r*Math.sin(a)])}face(p,c)}
function shadowAt(x,y,z){
 let ground=-Infinity;
 for(let [px,py,pz,w,l] of currentCourse()){
  if(y>=py-.015&&Math.abs(x-px)<w/2+.22&&Math.abs(z-pz)<l/2+.22)ground=Math.max(ground,py);
 }
 if(Number.isFinite(ground))disc(x,ground+.008,z,.35,'#526f81');
}
function avatar(x,y,z,c,walk=0){
 shadowAt(x,y,z);
 // The sole is at the physical floor height. Walking only lifts the feet.
 for(let side of [-1,1]){
  let sx=x+side*.145,lift=Math.max(0,side*walk)*.13,step=side*walk*.09;
  box(sx,y+lift+.006,z+step+.035,.23,.105,.39,'#202e48');
  box(sx,y+lift+.117,z+step+.035,.22,.15,.36,'#415779');
  box(sx,y+lift+.25,z+step*.55,.21,.23,.28,'#334164');
 }
 box(x,y+.46,z,.61,.49,.39,c);
 box(x-.405,y+.49,z,.19,.39,.26,c);box(x+.405,y+.49,z,.19,.39,.26,c);
 box(x-.405,y+.43,z,.16,.12,.22,'#ffc995');box(x+.405,y+.43,z,.16,.12,.22,'#ffc995');
 box(x,y+.96,z,.51,.43,.48,'#ffc995');
 box(x,y+1.32,z,.55,.16,.52,'#694537');
 box(x,y+.52,z-.23,.38,.37,.17,'#f3ba50');
 box(x,y+.55,z-.325,.27,.09,.04,'#c58c39');
 box(x,y+.9,z,.56,.09,.43,'#ffd16b');
 box(x,y+1.25,z-.235,.48,.13,.09,'#694537');
 box(x,y+1.08,z+.247,.3,.065,.025,'#403b44');
}
function zombieModel(z){
 let p=currentCourse()[z.platform];if(!p)return;
 let y=p[1],frozen=t<z.frozenUntil,walk=frozen?0:Math.sin(t*8+z.angle)*.07;
 disc(z.x,y+.009,z.z,.35,'#536476');
 box(z.x-.14,y+.006+Math.max(0,walk),z.z,.2,.43,.28,'#384961');
 box(z.x+.14,y+.006+Math.max(0,-walk),z.z,.2,.43,.28,'#384961');
 box(z.x,y+.4,z.z,.56,.52,.34,frozen?'#77dff2':'#85619b');
 box(z.x-.37,y+.51,z.z+.18,.17,.22,.52,'#79b97b');
 box(z.x+.37,y+.51,z.z+.18,.17,.22,.52,'#79b97b');
 box(z.x,y+.93,z.z,.49,.48,.44,frozen?'#9eeafa':'#83c984');
 box(z.x,y+1.32,z.z,.51,.12,.46,'#546149');
 for(let dx of [-.13,.13])box(z.x+dx,y+1.15,z.z+.225,.1,.09,.03,'#fff1a4');
}
function tile(x,y,z,w,l,c){face([[x-w/2,y,z-l/2],[x+w/2,y,z-l/2],[x+w/2,y,z+l/2],[x-w/2,y,z+l/2]],c)}
function platform(p,i){
 let [x,y,z,w,l]=p,world=worlds[levelIndex],c=world.tiles[i%4],kind=world.kind;
 box(x,y-.45,z,w,.45,l,c);box(x,y-.62,z,w*.98,.16,l*.98,world.trim);
 if(kind==='harbor'){
  box(x,y-1.3,z,w*.87,.7,l*.9,world.rock);
  for(let dx of [-1,1])box(x+dx*(w/2-.17),y-.85,z,.13,.18,l*.95,'#80583c');
 }else if(kind==='volcano'){
  box(x,y-1.1,z,w*.91,.5,l*.91,'#ed6235');
  cone(x,y-3.3,z,0,w*.43,2.3,world.rock,6);
 }else if(kind==='ice'||kind==='crystal'){
  box(x,y-1.05,z,w*.95,.45,l*.94,world.rock);
  for(let k=-1;k<=1;k++)cone(x+k*w*.25,y-2.2,z,.02,w*.13,1.35,world.dark,5);
 }else if(kind==='neon'||kind==='moon'||kind==='storm'){
  box(x,y-1.12,z,w*.9,.5,l*.88,world.rock);
  box(x,y-1.24,z,w*.85,.12,l*.84,world.trim);
 }else if(kind==='desert'){
  box(x,y-1.18,z,w*.9,.55,l*.9,world.rock);
  box(x,y-1.48,z,w*.76,.3,l*.76,world.dark);
 }else{
  box(x,y-1.25,z,w*.92,.65,l*.92,world.rock);
  cone(x,y-3,z,0,w*.39,1.8,world.dark,6);
 }
 let cols=Math.ceil(w),rows=Math.ceil(l),cw=w/cols,cl=l/rows;
 for(let a=0;a<cols;a++)for(let b=0;b<rows;b++){
  let xx=x-w/2+(a+.5)*cw,zz=z-l/2+(b+.5)*cl;
  let edge=a===0||b===0||a===cols-1||b===rows-1;
  if(edge)tile(xx,y+.003,zz,cw*.85,cl*.85,world.trim);
  else if(kind==='harbor'||kind==='desert')tile(xx,y+.003,zz,cw*.94,cl*.92,world.tiles[(i+Math.floor(b/2))%4]);
  else if((a+b)%3===0)tile(xx,y+.003,zz,cw*.88,cl*.88,c);
 }
 if(moving.has(i)){
  box(x,y-.85,z,w*.8,.18,l*.8,'#62e7de');
  for(let side of [-1,1])cone(x+side*(w/2-.22),y+.01,z,.14,0,.28,world.trim,6);
 }
 if(checkpoints.includes(i)&&i!==0){
  for(let side of [-1,1]){
   let xx=x+side*(w/2-.3);
   box(xx,y,z,.13,1.7,.13,world.trim);
   face([[xx,y+1.7,z],[xx+.85,y+1.48,z],[xx,y+1.18,z]],world.tiles[1]);
  }
 }
}
function gate(){
 let end=course[course.length-1],y=end[1],z=end[2]+3,world=worlds[levelIndex];
 for(let x of [-3.4,3.4]){
  box(x,y,z,1.05,.35,1.35,world.dark);
  box(x,y+.35,z,.7,4.6,.9,world.tiles[1]);
  box(x,y+1,z,.77,.18,.97,world.trim);
  box(x,y+4.6,z,1,.35,1.2,world.trim);
  cone(x,y+5.5,z,.5,0,.8,world.tiles[3],6);
 }
 if(playing&&found.size<branches.length){
  for(let x=-2.7;x<2.8;x+=.68)box(x,y+.1,z,.12,4.65,.18,'#b39bfa');
  box(0,y+2.2,z,6.3,.12,.2,'#75e5ee');
 }
 box(0,y+4.9,z,7.5,.7,1.1,world.tiles[0]);
 box(0,y+5.55,z,6.9,.18,1,world.trim);
 for(let x=-2.8;x<3;x+=.7)box(x,y+5.02,z-.57,.33,.35,.08,world.trim);
 for(let x of [-5,5]){
  box(x,y,end[2],.65,2.5,.65,world.tiles[0]);
  cone(x,y+2.5,end[2],.65,0,.85,world.trim,6);
 }
}
function orb(x,y,z,r,c){
 for(let j=0;j<5;j++)for(let k=0;k<8;k++){
  let a=-Math.PI/2+j*Math.PI/5,b=a+Math.PI/5,u=k*Math.PI/4,v=u+Math.PI/4;
  face([[a,u],[a,v],[b,v],[b,u]].map(([p,q])=>[x+r*Math.cos(p)*Math.cos(q),y+r*Math.sin(p),z+r*Math.cos(p)*Math.sin(q)]),c,.8+.2*(j/4));
 }
}
function landmark(x,y,z,kind,world){
 let C=world.trim,D=world.dark;
 if(kind==='garden'){
  for(let k=0;k<3;k++){
   let xx=x+(k-1)*1.15,zz=z+Math.sin(k*2)*.9;
   cone(xx,y,zz,.16,.12,.8,'#95674c',6);
   cone(xx,y+.5,zz,.85,0,1.65,'#4cae83',7);
   cone(xx,y+1.25,zz,.57,0,1.15,'#77c99a',7);
  }
 }else if(kind==='harbor'){
  box(x,y,z,2.8,.55,1.15,'#855739');
  box(x,y+.5,z,.13,2.8,.13,C);
  face([[x,y+3.2,z],[x+1.6,y+1,z],[x,y+1,z]],'#f6e4bc');
  face([[x-.15,y+2.7,z],[x-1.25,y+1,z],[x-.15,y+1,z]],'#f6a86b');
 }else if(kind==='volcano'){
  cone(x,y,z,2.1,.65,3.2,'#593842',7);
  cone(x,y+2.8,z,.82,.62,.5,'#ff7531',7);
  orb(x,y+3.6,z,.42,'#ffc64d');
 }else if(kind==='crystal'){
  for(let k=0;k<5;k++){
   let xx=x+Math.cos(k*1.26)*.95,zz=z+Math.sin(k*1.26)*.95,h=1.1+(k%3)*.65;
   cone(xx,y,zz,.42,.32,h,'#9670e5',5);cone(xx,y+h,zz,.32,0,.75,'#b8f4ff',5);
  }
 }else if(kind==='neon'){
  for(let k=0;k<3;k++){
   let xx=x+(k-1)*1.05,h=1.7+((k+Math.abs(z))%3)*.7;
   box(xx,y,z, .82,h,.95,'#3a4779');
   for(let v=.4;v<h-.1;v+=.55)box(xx,y+v,z-.49,.61,.12,.04,k%2?'#ff69cf':'#4cf5e2');
  }
 }else if(kind==='desert'){
  cone(x,y,z,2,0,2.5,'#c69159',4);
  for(let k=0;k<3;k++)box(x+1.7,y+k*.35,z+1.3,1.1,.32,1.4,'#d7aa73');
 }else if(kind==='ice'){
  for(let k=0;k<4;k++){
   let xx=x+(k-1.5)*.66,h=1+(k%3)*.85;
   cone(xx,y,z,.65,.03,h,'#b2ebfa',5);
  }
 }else if(kind==='moon'){
  cone(x,y,z,1.65,1.65,.3,D,12);orb(x,y+.7,z,1.1,'#b7d3ec');
  box(x+1.45,y,z,.16,2,.16,C);cone(x+1.45,y+1.9,z,.3,0,.5,C,6);
 }else if(kind==='storm'){
  box(x,y,z,1.7,1.1,1.7,D);cone(x,y+1.1,z,.38,.25,2,'#a8b7c4',8);
  box(x,y+2.8,z,2.1,.16,.22,C);box(x,y+2.1,z,.2,1.6,.22,C);
 }else{
  orb(x,y+1.65,z,1.1,'#b88af2');
  cone(x,y,z,1.8,1.8,.12,C,16);
  for(let k=0;k<3;k++)cone(x+(k-1)*.8,y+2.7+(k%2)*.4,z,.2,0,.7,C,5);
 }
}
function scenery(z){
 let world=worlds[levelIndex];
 for(let j=0;j<9;j++){
  if(matchMedia('(pointer:coarse)').matches&&j%2===1)continue;
  let zz=j*15-8;if(zz<z-18||zz>z+42)continue;
  for(let side of [-1,1]){
   let x=side*(17+(j*7+(side+1)*3)%9),y=-2+(j%4)*1.3;
   cone(x,y-3.7,zz,0,3.1,3.2,world.rock,7);
   cone(x,y-.5,zz,3.1,3.1,.5,world.tiles[0],7);disc(x,y,zz,3.1,world.tiles[0]);
   landmark(x,y+.01,zz,world.kind,world);
  }
 }
}
function background(){
 let world=worlds[levelIndex],kind=world.kind,sky=world.sky;
 let g=ctx.createLinearGradient(0,0,0,H);
 g.addColorStop(0,sky[0]);g.addColorStop(.56,sky[1]);g.addColorStop(1,sky[2]);
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 function circle(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
 function poly(points,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(...points[0]);for(let p of points.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fill()}
 let sx=W*.78,sy=H*.19,r=Math.min(W,H)*.048;
 if(kind==='crystal'){
  for(let i=0;i<30;i++){
   let x=i*W/27,hh=H*(.04+(i*13%8)*.012);
   poly([[x-20,0],[x+28,0],[x+6,hh]],i%2?'#655197':'#493970');
   poly([[x+6,0],[x+28,0],[x+6,hh]],'#8371bd');
  }
 }else if(kind==='storm'){
  for(let i=0;i<13;i++){
   let x=i*W/10,y=H*(.09+(i%3)*.03);
   ctx.fillStyle='rgba(41,55,80,.45)';ctx.beginPath();ctx.ellipse(x,y,W*.095,H*.055,0,0,Math.PI*2);ctx.fill();
  }
  for(let i=0;i<3;i++){let x=W*(.18+i*.31);poly([[x,H*.16],[x-18,H*.27],[x+4,H*.25],[x-12,H*.37],[x+24,H*.22],[x+2,H*.23]],'#ffe293')}
 }else{
  let glow=ctx.createRadialGradient(sx,sy,r*.3,sx,sy,r*3);
  glow.addColorStop(0,'rgba(255,236,184,.8)');glow.addColorStop(1,'rgba(255,236,184,0)');
  ctx.fillStyle=glow;ctx.fillRect(sx-r*3,sy-r*3,r*6,r*6);
  circle(sx,sy,r,kind==='moon'?'#d9e5fa':kind==='cosmos'?'#c8a0ef':'#fff1c8');
  if(kind==='moon'||kind==='cosmos'){
   ctx.strokeStyle='rgba(233,206,255,.7)';ctx.lineWidth=3;ctx.beginPath();
   ctx.ellipse(sx,sy,r*1.9,r*.35,-.3,0,Math.PI*2);ctx.stroke();
  }
 }
 if(['moon','cosmos','neon'].includes(kind)){
  for(let i=0;i<110;i++)circle((i*173.31)%W,(i*43.7)%(H*.57),i%5===0?2:1,'rgba(255,245,225,.8)');
 }
 if(kind==='neon'){
  for(let i=0;i<35;i++){
   let x=i*W/31,ww=W/34,hh=H*(.05+((i*7)%11)*.012),base=H*.62;
   ctx.fillStyle='#34365f';ctx.fillRect(x,base-hh,ww,hh);
   ctx.fillStyle=i%2?'#e06ec0':'#54d9db';
   for(let j=0;j<4;j++)ctx.fillRect(x+ww*.2,base-hh+7+j*9,ww*.55,2);
  }
 }else if(kind==='harbor'){
  let y=H*.59;ctx.fillStyle='rgba(39,133,170,.38)';ctx.fillRect(0,y,W,H-y);
  for(let i=0;i<60;i++){let x=(i*151.7)%W,yy=y+(i*37.4)%(H-y);ctx.strokeStyle='rgba(222,250,255,.45)';ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x+24+i%5*9,yy);ctx.stroke()}
 }else if(kind==='desert'){
  for(let layer=0;layer<3;layer++){
   ctx.fillStyle=['#dfa56f','#ce925b','#bd8052'][layer];ctx.beginPath();ctx.moveTo(0,H);
   for(let x=0;x<=W+8;x+=8)ctx.lineTo(x,H*(.54+layer*.05)+Math.sin(x/W*9+layer*2)*H*.026);
   ctx.lineTo(W,H);ctx.fill();
  }
 }else if(['volcano','ice','crystal','storm'].includes(kind)){
  let ridge=kind==='volcano'?'#98463d':kind==='ice'?'#83b4d2':kind==='crystal'?'#60428f':'#56667c';
  for(let i=0;i<24;i++){
   let x=i*W/20,base=H*.62,hh=H*(.03+((i*7)%9)*.012),ww=W/13;
   poly([[x-ww,base],[x,base-hh],[x+ww,base]],ridge);
   if(kind==='ice')poly([[x-ww*.26,base-hh*.74],[x,base-hh],[x+ww*.29,base-hh*.71]],'#d5eff9');
  }
 }else if(kind==='garden'){
  for(let i=0;i<26;i++){
   let x=((i*173.7-(playing?me.x*9:0))%(W+220)+W+220)%(W+220)-110,y=H*(.13+((i*37)%79)/100),r=18+(i%5)*9;
   ctx.fillStyle='rgba(255,255,255,.48)';ctx.beginPath();
   ctx.ellipse(x,y,r*1.6,r*.28,0,0,Math.PI*2);
   ctx.ellipse(x-r*.45,y-r*.16,r*.65,r*.37,0,0,Math.PI*2);
   ctx.ellipse(x+r*.25,y-r*.2,r*.7,r*.4,0,0,Math.PI*2);ctx.fill();
  }
 }
}
// Render projected triangles with a depth buffer so intersecting objects occlude correctly.
let glCanvas,gl,program,buffer,position,color;
function initDepth(){
 try{
  glCanvas=document.createElement('canvas');
  glCanvas.style.cssText='position:absolute;inset:0;width:100vw;height:100dvh;pointer-events:none';
  canvas.after(glCanvas);
  gl=glCanvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
  if(!gl)throw Error('WebGL unavailable');
  function shader(type,src){let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error('Shader');return sh}
  program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec4 aPos; attribute vec3 aColor; varying vec3 vColor; void main(){gl_Position=aPos;vColor=aColor;}'));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,'precision mediump float; varying vec3 vColor; void main(){gl_FragColor=vec4(vColor,1.0);}'));
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Program');
  gl.useProgram(program);buffer=gl.createBuffer();
  position=gl.getAttribLocation(program,'aPos');color=gl.getAttribLocation(program,'aColor');
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 }catch(e){gl=null;if(glCanvas)glCanvas.remove()}
}
function depthDraw(){
 if(!gl||gl.isContextLost())return false;
 let w=canvas.width,h=canvas.height;
 if(glCanvas.width!==w||glCanvas.height!==h){glCanvas.width=w;glCanvas.height=h}
 gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 let data=[];
 for(let f of faces){
  let rgb=f.c.match(/\d+/g).map(v=>Number(v)/255);
  for(let i=1;i<f.p.length-1;i++)for(let v of [f.p[0],f.p[i],f.p[i+1]]){
   let d=v[2],nx=v[0]/W*2-1,ny=1-v[1]/H*2;
   data.push(nx*d,ny*d,d-2.4,d,...rgb);
  }
 }
 gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);
 gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,4,gl.FLOAT,false,28,0);
 gl.enableVertexAttribArray(color);gl.vertexAttribPointer(color,3,gl.FLOAT,false,28,16);
 gl.drawArrays(gl.TRIANGLES,0,data.length/7);return true;
}
initDepth();
function render(){
 background();let x=playing?me.x:0,y=playing?me.y:0,z=playing?me.z:0;
 let pitch=.32;let fx=Math.sin(yaw),fz=Math.cos(yaw);
 cam={x:x-fx*8.6,y:y+4.9,z:z-fz*8.6,fx,fz,rx:fz,rz:-fx,co:Math.cos(pitch),si:Math.sin(pitch)};faces=[];
 scenery(z);
 currentCourse().forEach((p,i)=>{if(Math.abs(p[2]-z)<40&&Math.abs(p[0]-x)<40)platform(p,i)});
 if(Math.abs(z-course[course.length-1][2])<40)gate();
 if(z<20){ // starting arch
 for(let a of [-4,4])box(a,0,-4,.55,3.7,.65,'#f3bd51');box(0,3.5,-4,8.5,.5,.8,'#f8ca62')
 }
 for(let h of hazards()){
 if(Math.abs(h.z-z)>38)continue;
 let ux=Math.cos(h.a)*h.len,uz=Math.sin(h.a)*h.len;
 // segmented rotating beam
 if(h.kind==='volcano'||h.kind==='desert'){
  cone(h.x,h.y,h.z,.45,.28,h.height,h.kind==='volcano'?'#ff7334':'#e8bb76',7);
  cone(h.x,h.y+h.height,h.z,.28,0,.26,'#ffcf72',7);continue;
 }
 cone(h.x,h.y,h.z,.45,.34,.85,'#fa715c',10);
 for(let k=-14;k<=14;k++){let v=k/14;box(h.x+ux*v,h.y+.36,h.z+uz*v,.32,.3,.32,k%3===0?'#fff1a2':'#f56c57')}
 }
 branches.forEach(([bx,by,bz],i)=>{
  if(found.has(i)||Math.abs(bz-z)>38)return;
  let yy=by+.75+Math.sin(t*2+i)*.12;
  disc(bx,by+.009,bz,.48,'#53788f');
  cone(bx,yy-.4,bz,0,.29,.4,'#57e8ed',6);
  cone(bx,yy,bz,.29,0,.48,'#b9a4ff',6);
 });
 if(playing){
  for(let zed of zombies){
   let zz=course[zed.platform]?.[2];
   if(Math.abs(zz-z)<32)zombieModel(zed);
  }
  let elapsed=t-pulseStart;
  if(elapsed>=0&&elapsed<.65){
   let r=elapsed*10;
   for(let i=0;i<28;i++){
    let a=i*Math.PI*2/28,b=(i+.72)*Math.PI*2/28;
    face([[me.x+r*Math.cos(a),me.y+.16,me.z+r*Math.sin(a)],
     [me.x+r*Math.cos(b),me.y+.16,me.z+r*Math.sin(b)],
     [me.x+r*Math.cos(b),me.y+.25,me.z+r*Math.sin(b)],
     [me.x+r*Math.cos(a),me.y+.25,me.z+r*Math.sin(a)]],'#75f4ff');
   }
  }
 }
 if(playing){for(let p of peers)if(p.id!==id)avatar(p.x,p.y,p.z,palette[Array.from(p.id).reduce((a,c)=>a+c.charCodeAt(0),0)%palette.length]);avatar(me.x,me.y,me.z,'#f4655e',me.ground?Math.sin(t*13)*Math.min(1,Math.hypot(me.vx,me.vz)/4):0)}
 else avatar(0,0,0,'#f4655e');
 if(!depthDraw()){
 faces.sort((a,b)=>b.d-a.d);
 for(let f of faces){ctx.beginPath();ctx.moveTo(f.p[0][0],f.p[0][1]);for(let v of f.p.slice(1))ctx.lineTo(v[0],v[1]);ctx.closePath();ctx.fillStyle=f.c;ctx.fill();ctx.strokeStyle=f.c;ctx.lineWidth=.65;ctx.stroke()}
 }
 if(playing){
  $('keyStatus').textContent='Kristal '+found.size+'/'+branches.length;
  let target=branches[found.size]||course[course.length-1];
  let angle=Math.atan2(target[0]-me.x,target[2]-me.z)-yaw;
  let dir=['↑','↗','→','↘','↓','↙','←','↖'][((Math.round(angle/(Math.PI/4))%8)+8)%8];
  $('targetStatus').textContent=dir+' '+Math.round(Math.hypot(target[0]-me.x,target[2]-me.z))+' m';
  let ready=Math.max(0,pulseReady-t);
  $('pulseStatus').textContent=ready>0?'Işık '+ready.toFixed(1)+' sn':'Işık hazır';
  $('pulseTouch').textContent=ready>0?Math.ceil(ready)+' sn':'Işık';
  if(hitFlash>t){ctx.fillStyle='rgba(255,110,90,.16)';ctx.fillRect(0,0,W,H)}
  $('stageName').textContent=levels[levelIndex].name+' · '+(levelIndex+1)+'/10';$('fill').style.width=Math.max(0,Math.min(100,me.z/FINISH*100))+'%';if(winner&&!me.finished){$('notice').style.display='block';$('notice').textContent='🏆 Kazanan: '+winner+' · R ile yeni tur'}}
}
function frame(ms){let dt=Math.min(.035,(ms-(last||ms))/1000);last=ms;t+=dt;update(dt);render();requestAnimationFrame(frame)}requestAnimationFrame(frame);
