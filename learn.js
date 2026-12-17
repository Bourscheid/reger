/* Reger · Learn: gamified lessons.
   Chapters hold lessons (nodes) on a saga map. A lesson is a list of steps that a small engine runs over a
   built-in lesson project; while a lesson runs nothing is saved, and the user's own canvas comes back after.
   Steps: navigate, talk, highlight, keys, pads, gesture, transport, set, wait, clear (these show or do something
   and move on) and demand, listen, check (these wait for the player). A talk with next:true waits for Next. */
(()=>{const R=window.__REGER;if(!R)return;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clone=o=>o==null?o:JSON.parse(JSON.stringify(o)),sleep=ms=>new Promise(r=>setTimeout(r,ms));
{const l=document.createElement('link');l.rel='stylesheet';l.href='learn.css';document.head.append(l)}
const SV=(d,w=22)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={book:SV('<path d="M12 6.5C10.2 5.2 7.6 4.6 4 4.8v13c3.6-.2 6.2.4 8 1.7 1.8-1.3 4.4-1.9 8-1.7v-13c-3.6-.2-6.2.4-8 1.7z"/><path d="M12 6.5v13"/>'),
  play:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
  lock:SV('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',18),
  x:SV('<path d="M6 6l12 12M18 6L6 18"/>'),back:SV('<path d="M15 5l-7 7 7 7"/>'),
  star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" fill="currentColor"/></svg>',
  drums:SV('<ellipse cx="12" cy="8" rx="8" ry="3"/><path d="M4 8v8c0 1.7 3.6 3 8 3s8-1.3 8-3V8"/><path d="M7 3l3 4M17 3l-3 4"/>',26)};

/* ---------- built-in lesson projects: never listed with the user's projects ---------- */
function drums(sounds,pat,o={}){const n={id:R.uid(),type:'drums',x:o.x||0,y:o.y||0,bars:o.bars||1,kit:R.emptyKit('drums'),placed:{}};
  Object.values(n.kit).forEach(t=>{t.steps.fill(0);t.chance.fill(1);t.groove=''});sounds.forEach(k=>n.placed[k]={auto:1});
  Object.entries(pat||{}).forEach(([k,st])=>{const t=n.kit[k],res=t.res||16;for(let b=0;b<n.bars;b++)st.forEach(i=>t.steps[b*res+i]=100)});return n}
const proj=(bpm,nodes)=>({...clone(R.PJBLANK),bpm,nodes});
const KIT=['kick','snare','ch'],BACK={kick:[0,4,8,12],snare:[4,12]};
const PROJ={
  empty:{n:'Empty canvas',d:'Nothing on the table. 120 BPM.',make:()=>proj(120,[])},
  groove:{n:'First groove',d:'A Drums group playing a simple beat on Kick, Snare and Closed hi-hat. 100 BPM.',make:()=>proj(100,[drums(KIT,{kick:[0,8],snare:[4,12],ch:[0,2,4,6,8,10,12,14]},{y:-110})])},
  beat:{n:'Empty drum group',d:'A Drums group with Kick, Snare and Closed hi-hat placed and every step off. 100 BPM.',make:()=>proj(100,[drums(KIT,{},{y:-110})])},
  kick4:{n:'Kick on every beat',d:'The Drums group with Kick on all four beats. Snare and Closed hi-hat are off. 100 BPM.',make:()=>proj(100,[drums(KIT,{kick:[0,4,8,12]},{y:-110})])},
  backbeat:{n:'Backbeat',d:'The Drums group with Kick on every beat and Snare on 2 and 4. 100 BPM.',make:()=>proj(100,[drums(KIT,BACK,{y:-110})])}};

/* ---------- chapters ---------- */
const drumsN=()=>R.S.nodes.find(n=>n.type==='drums');
const stepsOn=(key,L)=>{const n=drumsN(),t=n&&n.kit[key];return!!t&&L.every(i=>t.steps[i]>0)};
const setSteps=(key,L)=>{const n=drumsN();if(!n)return;if(R.edId===key)L.forEach(i=>R.setStep(i,true));else L.forEach(i=>n.kit[key].steps[i]=100)};
const ctl=()=>window.__ctl;
const CH=[{id:'c1',n:'First beat',d:'Play and stop, open a group, program a beat, set the tempo and play the pads.',ic:'drums',nodes:[
  {id:'c1.1',n:'Press play',proj:'groove',steps:[
    {do:'talk',text:'<b>Welcome to Reger!</b> Each circle on the table is a sound source, wired to the master in the middle. Let’s hear one.',next:true},
    {do:'highlight',el:'tbar.play'},{do:'gesture',g:'tap',el:'tbar.play'},
    {do:'talk',text:'Tap <b>Play</b>.',at:{el:'tbar.play'}},
    {do:'demand',el:'tbar.play',until:R=>R.playing,solve:R=>R.start(),hint:'Play is the big round button in the toolbar.'},
    {do:'highlight',el:'node:drums'},{do:'gesture',g:'tap',el:'node:drums'},
    {do:'talk',text:'That’s the Drums group playing. Tap its node <b>once</b> to pause it.',at:{el:'node:drums'}},
    {do:'demand',el:'node:drums',until:()=>drumsN().paused,solve:()=>R.toggleNode(drumsN()),hint:'One tap pauses. It stops at the end of the bar, so give it a moment.'},
    {do:'highlight',el:'node:drums'},
    {do:'talk',text:'Paused! Tap it again to bring it back.',at:{el:'node:drums'}},
    {do:'demand',el:'node:drums',until:()=>!drumsN().paused,solve:()=>R.toggleNode(drumsN())},
    {do:'highlight',el:'tbar.play'},
    {do:'talk',text:'Now tap <b>Stop</b> to stop everything.',at:{el:'tbar.play'}},
    {do:'demand',el:'tbar.play',until:R=>!R.playing,solve:R=>R.stop()},
    {do:'talk',text:'That’s it: Play starts everything, and a tap on a node pauses just that one.',next:true}]},
  {id:'c1.2',n:'Inside a group',proj:'groove',steps:[
    {do:'talk',text:'A node that holds several sounds is a <b>group</b>. <b>Double-tap</b> Drums to open it.',at:{el:'node:drums'}},
    {do:'highlight',el:'node:drums'},{do:'gesture',g:'dtap',el:'node:drums'},
    {do:'demand',el:'node:drums',until:R=>R.view==='kit',solve:R=>R.openKit0(drumsN()),hint:'Tap twice, quickly, on the Drums node.'},
    {do:'wait',ms:500},
    {do:'highlight',el:['sub:kick','sub:snare','sub:ch']},
    {do:'talk',text:'Each circle around the center is one sound: <b>Kick</b>, <b>Snare</b> and <b>Closed hi-hat</b>.',next:true},
    {do:'highlight',el:'gbb.mix'},
    {do:'talk',text:'The knob opens the group’s mixer and macros, and the sliders at the top open its settings.',at:{el:'gbb.mix'},next:true},
    {do:'highlight',el:'gbb.close'},{do:'gesture',g:'tap',el:'gbb.close'},
    {do:'talk',text:'Tap <b>Close</b> to go back to the table.',at:{el:'gbb.close'}},
    {do:'demand',el:'gbb.close',until:R=>R.view==='main',solve:R=>R.back()}]},
  {id:'c1.3',n:'Four on the floor',proj:'beat',steps:[
    {do:'navigate',to:'group:drums'},
    {do:'highlight',el:'sub:kick'},{do:'gesture',g:'tap',el:'sub:kick'},
    {do:'talk',text:'This group has no steps yet. Tap <b>Kick</b> to open its steps.',at:{el:'sub:kick'}},
    {do:'demand',el:'sub:kick',until:R=>R.edId==='kick',solve:R=>R.openEd('kick')},
    {do:'wait',ms:450},
    {do:'highlight',el:['step:0','step:4','step:8','step:12']},{do:'gesture',g:'tap',el:'step:0'},
    {do:'talk',text:'Each column is a 16th note, and a bar has 16. Turn on the <b>4 highlighted steps</b>: one on every beat.',at:{y:24}},
    {do:'check',test:()=>stepsOn('kick',[0,4,8,12]),solve:()=>setSteps('kick',[0,4,8,12]),hint:'Tap each highlighted column once. A second tap turns it off again.'},
    {do:'transport',play:true},
    {do:'talk',text:'A kick on every beat is called <b>four on the floor</b>. It’s the heartbeat of house and techno.',next:true},
    {do:'highlight',el:'ed.close'},
    {do:'talk',text:'Tap <b>Close</b> to leave the steps.',at:{el:'ed.close'}},
    {do:'demand',el:'ed.close',until:R=>!R.edId,solve:R=>R.back()},
    {do:'transport',play:false}]},
  {id:'c1.4',n:'Backbeat',proj:'kick4',steps:[
    {do:'navigate',to:'group:drums'},
    {do:'highlight',el:'sub:snare'},{do:'gesture',g:'tap',el:'sub:snare'},
    {do:'talk',text:'The kick is in. Now the <b>snare</b>. Tap Snare.',at:{el:'sub:snare'}},
    {do:'demand',el:'sub:snare',until:R=>R.edId==='snare',solve:R=>R.openEd('snare')},
    {do:'wait',ms:450},
    {do:'highlight',el:['step:4','step:12']},
    {do:'talk',text:'Put the snare on beats <b>2 and 4</b>: the 2 highlighted steps. That’s the <b>backbeat</b>.',at:{y:24}},
    {do:'check',test:()=>stepsOn('snare',[4,12]),solve:()=>setSteps('snare',[4,12]),hint:'Beat 2 is step 5, beat 4 is step 13.'},
    {do:'transport',play:true},
    {do:'talk',text:'Kick and snare together: the backbone of most pop, rock and hip-hop.',next:true},
    {do:'transport',play:false},{do:'navigate',to:'main'}]},
  {id:'c1.5',n:'Tempo',proj:'backbeat',steps:[
    {do:'transport',play:true},
    {do:'highlight',el:'bpm'},
    {do:'talk',text:'<b>Tempo</b> is how fast the music goes, in beats per minute (BPM). This beat is at 100.',at:{el:'bpm'},next:true},
    {do:'highlight',el:'bpm.up'},{do:'gesture',g:'tap',el:'bpm.up'},
    {do:'talk',text:'Tap <b>+</b> until the tempo reaches <b>110</b>.',at:{el:'bpm'}},
    {do:'check',test:R=>R.S.bpm>=110,solve:R=>R.setBpm(110),hint:'Each tap adds 1 BPM. You can also type the number.'},
    {do:'talk',text:'Faster and more urgent. Most dance music sits between 120 and 130.',next:true},
    {do:'highlight',el:'tbar.play'},
    {do:'talk',text:'Tap <b>Stop</b>.',at:{el:'tbar.play'}},
    {do:'demand',el:'tbar.play',until:R=>!R.playing,solve:R=>R.stop()}]},
  {id:'c1.6',n:'Play the pads',proj:'backbeat',steps:[
    {do:'highlight',el:'tbar.ctl'},{do:'gesture',g:'tap',el:'tbar.ctl'},
    {do:'talk',text:'You can also play sounds yourself. Tap the <b>controller</b> button.',at:{el:'tbar.ctl'}},
    {do:'demand',el:'tbar.ctl',until:()=>ctl()&&ctl().isOpen(),solve:()=>ctl().openCtl()},
    {do:'set',fn:()=>ctl().setTab('pads')},{do:'wait',ms:300},
    {do:'pads',is:[0]},
    {do:'talk',text:'These pads play the Drums group. The first pad is <b>Kick</b>. Tap it <b>4 times</b>.',at:{y:84}},
    {do:'listen',seq:[{t:'drum',key:'kick'},{t:'drum',key:'kick'},{t:'drum',key:'kick'},{t:'drum',key:'kick'}],hint:'The Kick pad has the kick drum icon.'},
    {do:'pads',is:[1]},
    {do:'talk',text:'Now the <b>Snare</b> pad, twice.',at:{y:84}},
    {do:'listen',seq:[{t:'drum',key:'snare'},{t:'drum',key:'snare'}]},
    {do:'talk',text:'Kick, snare, kick, snare. Play them <b>in that order</b>.',at:{y:84}},
    {do:'pads',is:[0,1]},
    {do:'listen',seq:[{t:'drum',key:'kick'},{t:'drum',key:'snare'},{t:'drum',key:'kick'},{t:'drum',key:'snare'}],strict:true,hint:'Start again from Kick if you miss one.'},
    {do:'highlight',el:'ctl.close'},
    {do:'talk',text:'You played your first beat by hand! Close the controller.',at:{el:'ctl.close'}},
    {do:'demand',el:'ctl.close',until:()=>!ctl().isOpen(),solve:()=>ctl().closeCtl()}]}]}];
const ALLN=CH.flatMap((c,ci)=>c.nodes.map((n,ni)=>({c,ci,n,ni})));
const BLOCK=st=>['demand','listen','check'].includes(st.do)||(st.do==='talk'&&st.next)||st.do==='wait';

/* ---------- progress ---------- */
const PKEY='reger.learn';let P={done:{},last:null,all:false,info:false};try{Object.assign(P,JSON.parse(localStorage.getItem(PKEY))||{})}catch(e){}
const saveP=()=>{try{localStorage.setItem(PKEY,JSON.stringify(P))}catch(e){}};
const chDone=c=>c.nodes.every(n=>P.done[n.id]);
const chOpen=ci=>P.all||ci===0||chDone(CH[ci-1]);
const nOpen=(ci,ni)=>P.all||(chOpen(ci)&&(ni===0||!!P.done[CH[ci].nodes[ni-1].id]));
const resumeIdx=ci=>{const c=CH[ci],i=c.nodes.findIndex(n=>!P.done[n.id]);if(i>=0)return i;const l=c.nodes.findIndex(n=>n.id===P.last);return l>=0?l:0};

/* ---------- targets: lessons name things, these find them on screen ---------- */
const TG={'tbar.play':'#tbar #play','tbar.lib':'#libb','tbar.ctl':'#ctlb','main.settings':'#mix','main.projects':'#pre','main.learn':'#learnb',
  bpm:'#top .bpm','bpm.up':'#bpmUp','bpm.down':'#bpmDown',master:'#master','gbar.set':'#gSet','gbb.close':'#gClose','gbb.mix':'#gMix',
  'ed.close':'#edClose','bed.close':'#bClose','ctl.close':'#ctl .cclose'};
function tEl(name){if(!name)return null;if(/^[#.\[]/.test(name))return $(name);if(TG[name])return $(TG[name]);const i=name.indexOf(':'),k=name.slice(0,i),a=name.slice(i+1);
  if(k==='node'){const n=R.S.nodes.find(n=>n.id===a)||R.S.nodes.find(n=>n.type===a);return n&&$(`#nodes .node[data-id="${n.id}"]`)}
  if(k==='sub')return $(`#subs .sub[data-d="${a}"]`);
  if(k==='step'){const c=$('#drow');return c&&c.children[+a]}
  if(k==='ctl.key')return $(`#ctl [data-m="${a}"]`);
  if(k==='ctl.pad')return $(`#ctl .pad[data-i="${a}"]`);
  if(k==='ctl.tab')return $(`#ctl [data-t="${a}"]`);return null}
const shown=e=>{if(!e||!e.isConnected)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
const list=x=>x==null?[]:Array.isArray(x)?x:[x];

/* ---------- overlay ---------- */
const ov=document.createElement('div');ov.id='lrn';ov.hidden=true;
ov.innerHTML=`<svg class="ldim" aria-hidden="true"><defs><mask id="lmask"><rect width="100%" height="100%" fill="#fff"/><g class="lholes"></g></mask></defs><rect width="100%" height="100%" mask="url(#lmask)"/></svg>
<div class="lrings"></div><div class="lhands"></div>
<div class="lhud"><button class="lxb" aria-label="Leave lesson">${I.x}</button><div class="lht"><b></b><i class="lbar"><i></i></i></div><span class="linfo"></span></div>
<div class="lbub" hidden role="status" aria-live="polite"><span class="lav" aria-hidden="true"></span><div class="lbt"><div class="ltx"></div><div class="lcnt"></div><div class="lbb"><button class="lshow" hidden>Show me</button><button class="lskip" hidden>Skip</button><button class="lnext" hidden>Next</button></div></div></div>
<div class="lend" hidden role="dialog" aria-label="Lesson complete"></div>`;
document.body.append(ov);
let LY={hl:[],keys:[],ges:[],bub:null};
function clearL(what='all'){if(what==='all'||what==='highlight'){LY.hl=[];LY.keys=[]}if(what==='all'||what==='gesture')LY.ges=[];if(what==='all'||what==='talk')LY.bub=null;drawL()}
function drawL(){const b=ov.querySelector('.lbub');if(!LY.bub){b.hidden=true}else{b.hidden=false;const B=LY.bub;b.querySelector('.ltx').innerHTML=B.text;b.querySelector('.lnext').hidden=!B.next;b.querySelector('.lshow').hidden=!B.show;b.querySelector('.lskip').hidden=!B.skip;b.querySelector('.lcnt').innerHTML=B.cnt||'';b.querySelector('.lcnt').hidden=!B.cnt}
  ov.querySelector('.lhands').innerHTML=LY.ges.map((g,i)=>`<i class="lhand g-${g.g}" data-i="${i}"><i></i></i>`).join('');
  const all=[...LY.hl.flatMap(h=>list(h.el).map(e=>({e,dim:h.dim!==false}))),...LY.keys.map(e=>({e,dim:false}))];
  ov.querySelector('.lrings').innerHTML=all.map((x,i)=>`<i class="lring" data-i="${i}"></i>`).join('');LY.all=all;place()}
function place(){const pad=6,holes=[],vw=innerWidth,vh=innerHeight;
  (LY.all||[]).forEach((x,i)=>{const e=tEl(x.e),r=ov.querySelector(`.lring[data-i="${i}"]`);if(!r)return;if(!shown(e)){r.style.display='none';return}const q=e.getBoundingClientRect(),rad=Math.min(q.width,q.height)>=q.width*.8&&getComputedStyle(e).borderRadius.includes('50%')?'50%':'12px';
    r.style.display='';Object.assign(r.style,{left:q.left-pad+'px',top:q.top-pad+'px',width:q.width+pad*2+'px',height:q.height+pad*2+'px',borderRadius:rad});if(x.dim)holes.push([q,rad])});
  ov.classList.toggle('dim',(LY.all||[]).some(x=>x.dim));
  ov.querySelector('.lholes').innerHTML=holes.map(([q,rad])=>`<rect x="${q.left-pad}" y="${q.top-pad}" width="${q.width+pad*2}" height="${q.height+pad*2}" rx="${rad==='50%'?(q.width+pad*2)/2:12}" fill="#000"/>`).join('');
  LY.ges.forEach((g,i)=>{const h=ov.querySelector(`.lhand[data-i="${i}"]`);if(!h)return;let x=vw/2,y=vh/2;const e=tEl(g.el);if(e){if(!shown(e)){h.style.display='none';return}const q=e.getBoundingClientRect();x=q.left+q.width/2;y=q.top+q.height/2}else if(g.x!=null){x=vw*g.x/100;y=vh*g.y/100}
    x+=g.dx||0;y+=g.dy||0;h.style.display='';h.style.left=x+'px';h.style.top=y+'px';const t=tEl(g.to);if(t&&shown(t)){const q=t.getBoundingClientRect();h.style.setProperty('--tx',q.left+q.width/2-x+'px');h.style.setProperty('--ty',q.top+q.height/2-y+'px')}else{h.style.setProperty('--tx',(g.tx||0)+'px');h.style.setProperty('--ty',(g.ty||-90)+'px')}});
  const b=ov.querySelector('.lbub');if(LY.bub&&!b.hidden){const A=LY.bub.at||{},bw=b.offsetWidth,bh=b.offsetHeight,m=12;let x,y;const e=tEl(A.el);
    if(e&&shown(e)){const q=e.getBoundingClientRect(),below=q.bottom+14,above=q.top-14-bh,side=A.side||(vh-q.bottom>bh+40?'bottom':'top');
      if(side==='left'||side==='right'){x=side==='left'?q.left-14-bw:q.right+14;y=q.top+q.height/2-bh/2}else{x=q.left+q.width/2-bw/2;y=side==='bottom'?below:above}}
    else{x=vw*(A.x??50)/100-bw/2;y=vh*(A.y??30)/100-bh/2}
    x+=A.dx||0;y+=A.dy||0;b.style.left=Math.max(m,Math.min(vw-bw-m,x))+'px';b.style.top=Math.max(m,Math.min(vh-bh-m,y))+'px'}}
(function loop(){if(!ov.hidden)place();requestAnimationFrame(loop)})();
const bub=(o)=>{LY.bub=o;drawL()},upd=o=>{if(LY.bub){Object.assign(LY.bub,o);drawL()}};

/* ---------- engine ---------- */
let RUN=null,SNAP=null,SANDBOX=null;const ABORT={};
const live=me=>{if(RUN!==me)throw ABORT};
async function waitFor(f,ms=4000){const t=Date.now();while(Date.now()-t<ms){try{if(f())return true}catch(e){}await sleep(60)}return false}
async function toMain(){for(let k=0;k<6;k++){if(ctl()&&ctl().isOpen())ctl().closeCtl();const ed=!$('#ed').hidden||!$('#bed').hidden||!$('#mst').hidden;
  if(!$('#mst').hidden){$('#mst').hidden=true;continue}
  if(!ed&&R.view==='main')return;R.back();await waitFor(()=>$('#ed').hidden&&$('#bed').hidden&&(ed||R.view==='main'),1500);await sleep(120)}}
async function nav(to){const i=to.indexOf(':'),k=i<0?to:to.slice(0,i),a=i<0?'':to.slice(i+1);
  if(k==='controller'){if(!ctl().isOpen())ctl().openCtl();if(a)ctl().setTab(a);await sleep(250);return}
  await toMain();if(k==='main')return;
  if(k==='settings'){R.openMst();await sleep(250);return}
  if(k==='group'||k==='clip'){const n=k==='group'?(R.S.nodes.find(x=>x.id===a)||R.S.nodes.find(x=>x.type===a)):R.S.nodes.find(x=>x.placed&&x.placed[a]);if(!n)return;
    R.openKit0(n);await waitFor(()=>R.view==='kit');await sleep(350);if(k==='clip'){if(R.kindOf(a)==='drums')R.openEd(a);else R.openBass(n,a);await sleep(350)}}}
/* block taps outside the demanded element while a demand waits */
let GATE=null;
function gate(e){if(!GATE)return;const t=e.target;if(t.closest&&t.closest('#lrn .lbub,#lrn .lhud,#lrn .lend'))return;if(GATE.els().some(x=>x&&x.contains(t))){if(e.type==='pointerdown')GATE.hit=true;return}
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(e.type==='pointerdown')GATE.miss()}
['pointerdown','pointerup','click','dblclick','touchstart','touchend','mousedown','mouseup'].forEach(t=>addEventListener(t,gate,{capture:true,passive:false}));
function evMatch(m,d){return Object.entries(m).every(([k,v])=>d[k]===v)}
/* wait for a blocking step: resolves {skip} on success or skip; shows hints over time and after mistakes */
function block(me,st,setup){return new Promise((res,rej)=>{let done=false,miss=0,idle=0,t0=Date.now();const cleanup=[],G={};
  const end=()=>{done=true;cleanup.forEach(f=>f());if(GATE&&GATE.own===G)GATE=null};
  const fin=skip=>{if(done)return;end();res({skip})};
  const mistake=()=>{miss++;me.miss++;const b=ov.querySelector('.lbub');b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');levels()};
  const levels=()=>{if(!LY.bub)bub({text:''});if(st.hint&&(miss>=1||idle>=1)&&!LY.bub.hinted){LY.bub.hinted=1;LY.bub.text+=`<p class="lhint">${st.hint}</p>`}
    if((miss>=2||idle>=2)&&(st.el||st.show))upd({show:true});if(miss>=3||idle>=3)upd({skip:true});drawL()};
  const tick=setInterval(()=>{if(done)return;if(RUN!==me){end();rej(ABORT);return}const k=Math.floor((Date.now()-t0)/12000);if(k>idle&&k<=3){idle=k;levels()}},200);cleanup.push(()=>clearInterval(tick));
  me.skipNow=()=>{me.skips++;try{st.solve&&st.solve(R)}catch(e){}fin(true)};
  me.showMe=()=>{const g=st.show||{g:st.do==='demand'?'tap':'tap',el:list(st.el)[0]};LY.ges.push(g);drawL();setTimeout(()=>{LY.ges=LY.ges.filter(x=>x!==g);drawL()},3200)};
  setup({fin,mistake,cleanup,me,G})})}
async function step(me,st,fast){live(me);
  switch(st.do){
    case'navigate':await nav(st.to);break;
    case'talk':if(fast)break;bub({text:st.text,at:st.at,next:!!st.next});if(st.next)await new Promise((res,rej)=>{me.next=res;const t=setInterval(()=>{if(RUN!==me){clearInterval(t);rej(ABORT)}},200)});break;
    case'highlight':if(!fast){LY.hl.push(st);drawL()}break;
    case'keys':if(!fast){LY.keys.push(...list(st.ms).map(m=>'ctl.key:'+m));drawL()}break;
    case'pads':if(!fast){LY.keys=list(st.is).map(i=>'ctl.pad:'+i);drawL()}break;
    case'gesture':if(!fast){LY.ges.push(st);drawL()}break;
    case'transport':st.play?R.start():R.stop();break;
    case'set':st.fn(R);break;
    case'clear':clearL(st.what||'all');break;
    case'wait':if(!fast)await sleep(st.ms||(st.bars||1)*4*60000/R.S.bpm);break;
    case'demand':case'check':case'listen':{
      if(fast){if(st.solve)st.solve(R);else if(st.do==='listen')st.seq.forEach(m=>R.emit(m.t,m));const cond=st.until||st.test;if(cond&&!(await waitFor(()=>cond(R),3000)))throw new Error(`step ${me.i+1} (${st.do}) did not pass after its solve`);await sleep(250);break}
      const r=await block(me,st,({fin,mistake,cleanup,G})=>{
        const cond=st.until||st.test;if(cond){const f=()=>{try{if(cond(R))fin(false)}catch(e){}};const t=setInterval(f,150);cleanup.push(()=>clearInterval(t));addEventListener('reger',f);cleanup.push(()=>removeEventListener('reger',f))}
        if(st.do==='demand'){GATE={own:G,els:()=>list(st.el).map(tEl).concat(list(st.allow).map(tEl)),miss:mistake,hit:false};
          if(!cond){const up=e=>{if(GATE&&GATE.els().some(x=>x&&x.contains(e.target)))setTimeout(()=>fin(false),0)};addEventListener('click',up,true);cleanup.push(()=>removeEventListener('click',up,true))}}
        if(st.do==='listen'){let k=0;const n=st.seq.length,types=new Set(st.seq.map(m=>m.t));upd({cnt:`<span class="ldots">${st.seq.map(()=>'<i></i>').join('')}</span>`});
          const dots=()=>ov.querySelectorAll('.ldots i').forEach((d,j)=>d.classList.toggle('on',j<k));
          const f=e=>{const d=e.detail;if(!types.has(d.t))return;if(evMatch(st.seq[k],d)){k++;dots();if(k>=n)setTimeout(()=>fin(false),250)}else{mistake();if(st.strict){k=0;dots()}}};
          addEventListener('reger',f);cleanup.push(()=>removeEventListener('reger',f))}});
      if(r.skip)toast('Skipped');break}}
  live(me);if(BLOCK(st)&&!st.keep&&!fast)clearL()}
const toast=t=>R.toast&&R.toast(t);
async function loadProj(id){await toMain();const p=PROJ[id]||PROJ.empty;R.loadPreset(p.make(),p.n);await sleep(200)}
function enter(){if(SNAP)return;R.pjFlush();SNAP={data:R.capturePreset(),ctl:clone(R.S.ctl)};R.setLearn(true);ov.hidden=false}
async function leave(){RUN=null;GATE=null;SANDBOX=null;clearL();ov.querySelector('.lend').hidden=true;ov.hidden=true;if(!SNAP)return;await toMain();const s=SNAP;SNAP=null;R.setLearn(false);R.loadPreset(s.data);if(s.ctl)R.S.ctl=s.ctl;else delete R.S.ctl;R.save()}
async function runNode(ci,ni,from=0,opt={}){const c=CH[ci],node=c.nodes[ni];enter();$('#lrs').hidden=true;const me={ci,ni,miss:0,skips:0,fast:!!opt.fast};RUN=me;SANDBOX=null;
  ov.querySelector('.lend').hidden=true;ov.classList.remove('sandbox');clearL();ov.querySelector('.lht b').textContent=`${ni+1} · ${node.n}`;P.last=node.id;saveP();
  try{await loadProj(node.proj);for(let i=0;i<node.steps.length;i++){me.i=i;hud(me,node);await step(me,node.steps[i],opt.fast||i<from)}}
  catch(e){if(e===ABORT)return{abort:1};console.error(e);RUN=null;throw e}
  RUN=null;clearL();const stars=me.skips?1:me.miss===0?3:me.miss<=3?2:1;if(!opt.fast){P.done[node.id]=Math.max(P.done[node.id]||0,stars);saveP();endCard(ci,ni,stars,me)}return{stars,miss:me.miss,skips:me.skips}}
function hud(me,node){const n=node.steps.length;ov.querySelector('.lbar i').style.width=Math.round((me.i)/n*100)+'%';const st=node.steps[me.i];
  ov.querySelector('.linfo').textContent=P.info?`${node.id} · step ${me.i+1}/${n} · ${st.do}`:'';ov.querySelector('.linfo').hidden=!P.info}
function endCard(ci,ni,stars,me){const c=CH[ci],last=ni>=c.nodes.length-1,e=ov.querySelector('.lend');ov.querySelector('.lbar i').style.width='100%';
  e.innerHTML=`<div class="lec"><h3>${last?'Chapter complete!':'Lesson complete!'}</h3><p>${esc(c.nodes[ni].n)}</p><div class="lstars">${[0,1,2].map(i=>`<i class="${i<stars?'on':''}" style="animation-delay:${.15+i*.18}s">${I.star}</i>`).join('')}</div>
  <p class="lsub">${me.skips?`${me.skips} skipped`:me.miss?`${me.miss} mistake${me.miss>1?'s':''}`:'No mistakes'}</p><div class="lebtn"><button class="lmap">Map</button>${last?'':'<button class="lgo">Next lesson</button>'}</div></div>`;e.hidden=false}
ov.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.classList.contains('lnext')){const me=RUN;if(me&&me.next){const f=me.next;me.next=null;f()}}
  else if(b.classList.contains('lshow')){RUN&&RUN.showMe&&RUN.showMe()}
  else if(b.classList.contains('lskip')){RUN&&RUN.skipNow&&RUN.skipNow()}
  else if(b.classList.contains('lxb')){const c=RUN||SANDBOX;await leave();if(c&&c.ci!=null)openLearn(c.ci);else if(c&&c.tool)R.openMst()}
  else if(b.classList.contains('lmap')){const ci=CH.findIndex(c=>c.nodes.some(n=>n.id===P.last));await leave();openLearn(ci)}
  else if(b.classList.contains('lgo')){const x=ALLN.find(x=>x.n.id===P.last),y=ALLN[ALLN.indexOf(x)+1];if(y)runNode(y.ci,y.ni)}});

/* ---------- Learn screen: chapter cards and saga maps ---------- */
const scr=document.createElement('section');scr.id='lrs';scr.hidden=true;scr.setAttribute('aria-label','Learn');
scr.innerHTML=`<div class="sheet"><div class="edh"><span style="width:44px"></span><h2>Learn<small>Lessons</small></h2><span style="width:44px"></span></div><div id="lrbody"></div></div>
<div class="bbar" role="toolbar" aria-label="Screen"><button class="bcl" id="lrClose" aria-label="Close">${I.x}</button></div>`;document.body.append(scr);
let mapCi=null;
function cardsHTML(){return CH.map((c,ci)=>{const open=chOpen(ci),n=c.nodes.length,d=c.nodes.filter(x=>P.done[x.id]).length,st=c.nodes.reduce((a,x)=>a+(P.done[x.id]||0),0);
  return`<div class="lcard${open?'':' locked'}" data-ci="${ci}" role="button" tabindex="0" aria-label="${esc(c.n)}${open?'':', locked'}"><span class="lci">${I[c.ic]||I.book}</span><div class="lcb"><b>${esc(c.n)}</b><p>${esc(c.d)}</p>
  <div class="lprog"><i class="lbar"><i style="width:${d/n*100}%"></i></i><span>${d}/${n}</span><span class="lsc">${I.star}${st}/${n*3}</span></div></div>
  ${open?`<button class="lplay" data-play="${ci}" aria-label="${d?'Continue':'Start'} ${esc(c.n)}">${I.play}</button>`:`<span class="llk">${I.lock}</span>`}</div>`}).join('')+`<p class="note lsoon">More chapters are on the way: playing in time, melodies, effects, modulators and song form.</p>`}
function mapHTML(ci){const c=CH[ci],cur=resumeIdx(ci),H=150;
  const pts=c.nodes.map((n,i)=>({x:50+Math.sin(i*1.15)*26,y:70+i*H}));const d=pts.map((p,i)=>i?`C ${pts[i-1].x} ${pts[i-1].y+H/2} ${p.x} ${p.y-H/2} ${p.x} ${p.y}`:`M ${p.x} ${p.y}`).join(' ');
  return`<button class="lback ld">${I.back} All chapters</button><h3 class="lmt">${esc(c.n)}</h3><div class="lmap" style="height:${70+c.nodes.length*H}px">
  <svg viewBox="0 0 100 ${70+c.nodes.length*H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" vector-effect="non-scaling-stroke"/></svg>
  ${c.nodes.map((n,i)=>{const s=P.done[n.id]||0,open=nOpen(ci,i);return`<div class="lnode${s?' done':''}${open?'':' locked'}${i===cur&&open?' cur':''}" style="left:${pts[i].x}%;top:${pts[i].y}px"><button data-ni="${i}" aria-label="Lesson ${i+1}: ${esc(n.n)}${s?`, ${s} stars`:''}${open?'':', locked'}">${open?i+1:I.lock}</button>
  <div class="lns">${[0,1,2].map(k=>`<i class="${k<s?'on':''}">${I.star}</i>`).join('')}</div><span>${esc(n.n)}</span></div>`}).join('')}</div>`}
function renderL(){const b=$('#lrbody');b.innerHTML=mapCi==null?cardsHTML():mapHTML(mapCi);if(mapCi!=null){const c=b.querySelector('.lnode.cur');if(c)setTimeout(()=>c.scrollIntoView({block:'center',behavior:'smooth'}),60)}}
function openLearn(ci=null){mapCi=ci!=null&&ci>=0?ci:null;renderL();scr.hidden=false;scr.scrollTop=0}
scr.addEventListener('click',e=>{const t=e.target;
  const pl=t.closest('[data-play]');if(pl){const ci=+pl.dataset.play;runNode(ci,resumeIdx(ci));return}
  if(t.closest('.lback')){mapCi=null;renderL();return}
  const nb=t.closest('[data-ni]');if(nb){const ni=+nb.dataset.ni;if(!nOpen(mapCi,ni)){toast('Finish the lesson before it first');return}runNode(mapCi,ni);return}
  const cd=t.closest('.lcard');if(cd){const ci=+cd.dataset.ci;if(!chOpen(ci)){toast('Finish the chapter before it first');return}mapCi=ci;renderL();scr.scrollTop=0}});
scr.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('lcard')){e.preventDefault();e.target.click()}});
$('#lrClose').onclick=()=>{scr.hidden=true};
/* book button in the main top bar, next to Projects */
const lb=document.createElement('button');lb.id='learnb';lb.setAttribute('aria-label','Learn');lb.title='Learn';lb.innerHTML=I.book;$('#pre').after(lb);lb.onclick=()=>openLearn();

/* ---------- teaching tool, in the main Settings screen ---------- */
const stepTxt=st=>{const s=x=>esc(String(x).replace(/<[^>]+>/g,''));switch(st.do){
  case'navigate':return`to <b>${s(st.to)}</b>`;case'talk':return`“${s(st.text).slice(0,90)}${st.text.length>90?'…':''}”${st.next?' · waits for Next':''}`;
  case'highlight':return list(st.el).map(s).join(', ');case'keys':return'keys '+list(st.ms).join(', ');case'pads':return'pads '+list(st.is).join(', ');
  case'gesture':return`${st.g} on ${s(st.el||`${st.x}%, ${st.y}%`)}${st.to?' → '+s(st.to):''}`;case'transport':return st.play?'play':'stop';
  case'demand':return`tap ${list(st.el).map(s).join(', ')}${st.until?' · until done':''}`;case'listen':return st.seq.map(m=>s(m.key||m.m||m.i||m.t)).join(' → ')+(st.strict?' · in order':'');
  case'check':return'checks the result';case'wait':return st.ms?st.ms+' ms':st.bars+' bars';case'set':return'changes the app';default:return''}};
function toolHTML(){return`<h3 class="sh">Teaching tool</h3><div id="ltool">
  <div class="row ltr"><button class="ld" data-lt="all" aria-pressed="${!!P.all}">Unlock all lessons</button><button class="ld" data-lt="info" aria-pressed="${!!P.info}">Show step info</button><button class="ld" data-lt="reset">Reset progress</button></div>
  <h4>Lesson projects</h4><p class="note">Built into the app and never listed with your projects. Opening one keeps your canvas safe: it comes back when you leave.</p>
  ${Object.entries(PROJ).map(([k,p])=>`<div class="ltp"><div><b>${esc(p.n)}</b><small>${k}</small><p>${esc(p.d)}</p></div><button class="ld" data-lp="${k}">Open</button></div>`).join('')}
  <h4>Chapters</h4><button class="ld" data-lt="test">Run every lesson automatically</button><div id="ltres"></div>
  ${CH.map((c,ci)=>`<details class="ltc"><summary><b>${esc(c.n)}</b> <small>${c.id} · ${c.nodes.length} lessons</small></summary>${c.nodes.map((n,ni)=>`<details class="ltn"><summary>${ni+1}. ${esc(n.n)} <small>${n.id} · ${PROJ[n.proj]?PROJ[n.proj].n:n.proj} · ${n.steps.length} steps${P.done[n.id]?` · ${P.done[n.id]}★`:''}</small></summary>
  <button class="ld" data-run="${ci}.${ni}.0">${I.play} Play lesson</button><ol>${n.steps.map((st,i)=>`<li><code>${st.do}</code><span>${stepTxt(st)}</span><button class="ld" data-run="${ci}.${ni}.${i}" aria-label="Start at step ${i+1}">From here</button></li>`).join('')}</ol></details>`).join('')}</details>`).join('')}</div>`}
function mountTool(){const mb=$('#mbody');if(!mb||$('#ltool'))return;mb.insertAdjacentHTML('beforeend',toolHTML())}
new MutationObserver(()=>{if(!$('#mst').hidden)setTimeout(mountTool,0)}).observe($('#mst'),{attributes:true,attributeFilter:['hidden']});
$('#mst').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!b.closest('#ltool'))return;
  if(b.dataset.lt==='all'||b.dataset.lt==='info'){const k=b.dataset.lt;P[k]=!P[k];saveP();b.setAttribute('aria-pressed',P[k]);return}
  if(b.dataset.lt==='reset'){if(b.dataset.sure){P.done={};P.last=null;saveP();b.textContent='Progress reset';delete b.dataset.sure;$('#ltool').outerHTML=toolHTML();return}b.dataset.sure=1;b.textContent='Tap again to reset';return}
  if(b.dataset.lp){$('#mst').hidden=true;enter();RUN=null;SANDBOX={tool:1};clearL();ov.classList.add('sandbox');ov.querySelector('.lht b').textContent='Project · '+PROJ[b.dataset.lp].n;ov.querySelector('.lbar i').style.width='0';ov.querySelector('.linfo').textContent='';await loadProj(b.dataset.lp);return}
  if(b.dataset.run){const[ci,ni,i]=b.dataset.run.split('.').map(Number);$('#mst').hidden=true;runNode(ci,ni,i);return}
  if(b.dataset.lt==='test'){$('#mst').hidden=true;const out=[];for(const x of ALLN){let r;try{r=await runNode(x.ci,x.ni,0,{fast:true});r=r&&!r.abort?'pass':'stopped'}catch(err){r='fail: '+err.message}out.push([x.n.id,x.n.n,r]);}
    await leave();R.openMst();await sleep(50);mountTool();$('#ltres').innerHTML=`<ul class="ltr2">${out.map(([id,n,r])=>`<li class="${r==='pass'?'ok':'no'}"><code>${id}</code> ${esc(n)}: ${esc(r)}</li>`).join('')}</ul>`;$('#ltres').scrollIntoView({block:'center'})}});
/* a fast run proves each lesson's steps work end to end; it also checks every check step really passes after its solve */
window.__learn={CH,PROJ,runNode,leave,openLearn,get P(){return P},tEl};
})();
