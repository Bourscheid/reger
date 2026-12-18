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
const I={vol:SV('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>'),mute:SV('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M16 10l4 4M20 10l-4 4"/>'),book:SV('<path d="M12 6.5C10.2 5.2 7.6 4.6 4 4.8v13c3.6-.2 6.2.4 8 1.7 1.8-1.3 4.4-1.9 8-1.7v-13c-3.6-.2-6.2.4-8 1.7z"/><path d="M12 6.5v13"/>'),
  play:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
  lock:SV('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',18),
  x:SV('<path d="M6 6l12 12M18 6L6 18"/>'),back:SV('<path d="M15 5l-7 7 7 7"/>'),fwd:SV('<path d="M9 5l7 7-7 7"/>'),
  star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" fill="currentColor"/></svg>',
  drums:SV('<ellipse cx="12" cy="8" rx="8" ry="3"/><path d="M4 8v8c0 1.7 3.6 3 8 3s8-1.3 8-3V8"/><path d="M7 3l3 4M17 3l-3 4"/>',26),
  keys:SV('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 5v14M13 5v14M18 5v14"/><path d="M6.5 5v7h3V5M11.5 5v7h3V5" fill="currentColor"/>',26),
  roll:SV('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h4M10 13h5M14 17h4M3 9h1M3 13h1M3 17h1"/>',26),
  fx:SV('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" stroke-dasharray="2 3"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>',26),
  mod:SV('<path d="M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0 3-4 5-2"/>',26),
  scenes:SV('<rect x="3" y="4" width="18" height="5" rx="1.5"/><rect x="3" y="11" width="18" height="5" rx="1.5"/><path d="M6 19.5h12"/>',26),
  theory:SV('<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',26)};

/* ---------- built-in lesson projects: never listed with the user's projects ---------- */
function drums(sounds,pat,o={}){const n={id:R.uid(),type:'drums',x:o.x||0,y:o.y||0,bars:o.bars||1,kit:R.emptyKit('drums'),placed:{}};
  Object.values(n.kit).forEach(t=>{t.steps.fill(0);t.chance.fill(1);t.groove=''});sounds.forEach(k=>n.placed[k]={auto:1});
  Object.entries(pat||{}).forEach(([k,st])=>{const t=n.kit[k],res=t.res||16;for(let b=0;b<n.bars;b++)st.forEach(i=>t.steps[b*res+i]=100)});return n}
const proj=(bpm,nodes)=>({...clone(R.PJBLANK),bpm,nodes});
function inst(snd,notes,o={}){const n={id:R.uid(),type:'inst',x:o.x||0,y:o.y||0,bars:o.bars||1,kit:R.emptyKit('inst'),placed:{}};n.placed[snd]={auto:1};const t=n.kit[snd];Object.assign(t,{key:0,scale:'Major',oct:3,mode:'poly'});
  t.notes=(notes||[]).map(([s,len,deg])=>({id:R.uid(),s,len,deg,vel:100,chance:1}));return n}
const MEL=[[0,2,7],[2,2,4],[4,2,2],[6,2,4],[8,4,0],[12,2,2],[14,2,4]];
const KIT=['kick','snare','ch'],BACK={kick:[0,4,8,12],snare:[4,12]};
const PROJ={
  empty:{n:'Empty canvas',d:'Nothing on the table. 120 BPM.',make:()=>proj(120,[])},
  groove:{n:'First groove',d:'A Drums group playing a simple beat on Kick, Snare and Closed hi-hat. 100 BPM.',make:()=>proj(100,[drums(KIT,{kick:[0,8],snare:[4,12],ch:[0,2,4,6,8,10,12,14]},{y:-110})])},
  beat:{n:'Empty drum group',d:'A Drums group with Kick, Snare and Closed hi-hat placed and every step off. 100 BPM.',make:()=>proj(100,[drums(KIT,{},{y:-110})])},
  kick4:{n:'Kick on every beat',d:'The Drums group with Kick on all four beats. Snare and Closed hi-hat are off. 100 BPM.',make:()=>proj(100,[drums(KIT,{kick:[0,4,8,12]},{y:-110})])},
  backbeat:{n:'Backbeat',d:'The Drums group with Kick on every beat and Snare on 2 and 4. 100 BPM.',make:()=>proj(100,[drums(KIT,BACK,{y:-110})])},
  keys:{n:'Electric piano',d:'An Instruments group with Electric, in C major, ready for the controller\u2019s keys. 100 BPM.',make:()=>proj(100,[inst('electric',[],{y:-110})])},
  melody:{n:'Empty piano roll',d:'An Instruments group with Electric in C major and an empty 1-bar clip. 100 BPM.',make:()=>proj(100,[inst('electric',[],{y:-110})])},
  band:{n:'Little band',d:'Drums (kick, backbeat snare, eighth-note hi-hats) and Electric playing a short C major melody. 100 BPM.',make:()=>proj(100,[drums(KIT,{...BACK,ch:[0,2,4,6,8,10,12,14]},{x:-90,y:-100}),inst('electric',MEL,{x:90,y:100})])}};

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
    {do:'talk',text:'This group has no steps yet. <b>Double-tap</b> Kick to open its steps.',at:{el:'sub:kick'}},
    {do:'demand',el:'sub:kick',until:R=>R.edId==='kick',solve:R=>R.openEd('kick'),hint:'Tap twice, quickly, on Kick.'},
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
    {do:'talk',text:'The kick is in. Now the <b>snare</b>. <b>Double-tap</b> Snare to open it.',at:{el:'sub:snare'}},
    {do:'demand',el:'sub:snare',until:R=>R.edId==='snare',solve:R=>R.openEd('snare'),hint:'Tap twice, quickly, on Snare.'},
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
/* chapters 2 to 7 */
const N_=(s,len,deg)=>({id:R.uid(),s,len,deg,vel:100,chance:1});
const instTr=t=>R.S.nodes.find(n=>n.type==='inst')?.kit[t];
const pcs=(tr,st)=>[...new Set(tr.notes.filter(o=>o.s===st).map(o=>((R.midiOf(tr,o.deg)%12)+12)%12))].sort((a,b)=>a-b);
const inp=(sel,v)=>{const i=$(sel);if(!i)return;i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))};
const clk=sel=>{const b=$(sel);if(b)b.click()};
const grp=()=>(drumsN()||{}).grp||{};
const ear=(k,n)=>Array.from({length:n},()=>({do:'quiz',ear:k}));
const tap=(el,text,until,solve,o={})=>[{do:'highlight',el},{do:'gesture',g:o.g||'tap',el},{do:'talk',text,at:o.at||{el}},{do:'demand',el,until,solve,hint:o.hint}];
CH.push(
{id:'c2',n:'Play it',d:'Play the keys, copy a melody by ear and tap pads in time with the beat.',ic:'keys',nodes:[
  {id:'c2.1',n:'Meet the keys',proj:'keys',steps:[
    ...tap('tbar.ctl','Open the <b>controller</b>.',()=>ctl().isOpen(),()=>ctl().openCtl()),
    {do:'set',fn:()=>{ctl().setTab('keys');ctl().setOct(4)}},{do:'wait',ms:300},
    {do:'keys',ms:[60]},{do:'talk',text:'This white key is <b>C</b>, the home of the C major scale. Play it.',at:{y:22}},
    {do:'listen',seq:[{t:'note',m:60}],hint:'C is the highlighted key, just left of the two black keys.'},
    {do:'clear',what:'highlight'},{do:'keys',ms:[64]},{do:'talk',text:'Now <b>E</b>, two white keys up.',at:{y:22}},{do:'listen',seq:[{t:'note',m:64}]},
    {do:'clear',what:'highlight'},{do:'keys',ms:[67]},{do:'talk',text:'And <b>G</b>.',at:{y:22}},{do:'listen',seq:[{t:'note',m:67}]},
    {do:'clear',what:'highlight'},{do:'keys',ms:[60,64,67]},
    {do:'talk',text:'C, E and G are the notes of a <b>C major chord</b>. Play all three, in any order.',at:{y:22}},
    {do:'listen',seq:[{t:'note',m:60},{t:'note',m:64},{t:'note',m:67}],order:'any'},
    {do:'talk',text:'Press them together and you hear the chord. Bright and happy: that’s major.',at:{y:22},next:true}]},
  {id:'c2.2',n:'Copy me',proj:'keys',steps:[
    {do:'navigate',to:'controller:keys'},{do:'set',fn:()=>ctl().setOct(4)},{do:'wait',ms:300},
    {do:'talk',text:'Listen to three notes, then play them back. Tap <b>Next</b> to hear them.',at:{y:22},next:true},
    {do:'sound',notes:[60,62,64],dur:.45},{do:'keys',ms:[60,62,64]},
    {do:'talk',text:'Your turn: play them <b>in the same order</b>.',at:{y:22}},
    {do:'listen',seq:[{t:'note',m:60},{t:'note',m:62},{t:'note',m:64}],strict:true,replay:{notes:[60,62,64],dur:.45},hint:'Up three white keys from C: C, D, E.'},
    {do:'clear'},{do:'talk',text:'Nice ear! A longer one now.',at:{y:22},next:true},
    {do:'sound',notes:[60,64,67,72],dur:.4},{do:'keys',ms:[60,64,67,72]},
    {do:'talk',text:'Play it back: it climbs through the chord to the next C.',at:{y:22}},
    {do:'listen',seq:[{t:'note',m:60},{t:'note',m:64},{t:'note',m:67},{t:'note',m:72}],strict:true,replay:{notes:[60,64,67,72],dur:.4},hint:'C, E, G, then the high C on the right.'},
    {do:'talk',text:'That was an <b>arpeggio</b>: a chord played one note at a time.',at:{y:22},next:true}]},
  {id:'c2.3',n:'On the beat',proj:'kick4',steps:[
    {do:'navigate',to:'controller:pads'},{do:'transport',play:true},{do:'wait',ms:300},
    {do:'pads',is:[1]},
    {do:'talk',text:'The kick plays on every beat: <b>1, 2, 3, 4</b>. Tap <b>Snare</b> on beats <b>2</b> and <b>4</b>. It fills up as its beat comes, so tap when it’s full.',at:{y:84}},
    {do:'listen',seq:[{t:'drum',key:'snare',at:4},{t:'drum',key:'snare',at:12},{t:'drum',key:'snare',at:4},{t:'drum',key:'snare',at:12}],tol:1.6,hint:'Watch the counter: tap on <b>2</b>, then on <b>4</b>.'},
    {do:'transport',play:false},{do:'talk',text:'Right in the pocket.',at:{y:84},next:true}]},
  {id:'c2.4',n:'Eighth notes',proj:'kick4',steps:[
    {do:'navigate',to:'controller:pads'},{do:'transport',play:true},{do:'wait',ms:300},
    {do:'pads',is:[4]},
    {do:'talk',text:'Hi-hats often play twice per beat: <b>eighth notes</b>. Tap <b>CH</b> on every beat and every “and”: 8 taps in a bar. It fills up as each one comes.',at:{y:84}},
    {do:'listen',seq:[0,2,4,6,8,10,12,14].map(a=>({t:'drum',key:'ch',at:a})),tol:.9,hint:'Say “1 and 2 and 3 and 4 and”, tapping on every word.'},
    {do:'transport',play:false},{do:'talk',text:'That steady 1-and-2-and is what drives most beats.',at:{y:84},next:true}]}]},
{id:'c3',n:'Write a melody',d:'Open the piano roll, draw notes with the pencil and stack them into a chord.',ic:'roll',nodes:[
  {id:'c3.1',n:'The piano roll',proj:'melody',steps:[
    ...tap('node:inst','This is an <b>Instruments</b> group. <b>Double-tap</b> it to open it.',R=>R.view==='kit',R=>R.openKit0(R.S.nodes.find(n=>n.type==='inst')),{g:'dtap'}),
    {do:'wait',ms:500},
    ...tap('sub:electric','<b>Double-tap</b> Electric, an electric piano, to open it.',R=>!$('#bed').hidden,R=>R.openBass(R.S.nodes.find(n=>n.type==='inst'),'electric'),{hint:'Tap twice, quickly, on Electric.'}),
    {do:'wait',ms:500},
    {do:'highlight',el:'roll'},
    {do:'talk',text:'This is the <b>piano roll</b>. Time runs left to right; higher rows are higher notes. Only notes of the scale (C major) get a row, so every note fits.',at:{y:24},next:true},
    {do:'highlight',el:'bed.close'},{do:'talk',text:'Tap <b>Close</b> for now.',at:{el:'bed.close'}},
    {do:'demand',el:'bed.close',until:()=>$('#bed').hidden,solve:R=>R.back()}]},
  {id:'c3.2',n:'Draw notes',proj:'melody',steps:[
    {do:'navigate',to:'clip:electric'},{do:'set',fn:()=>penOn()},
    {do:'highlight',el:'bed.pen'},{do:'talk',text:'The <b>pencil</b> is on, so taps on the grid add notes. Turn it off to drag the clip around instead.',at:{el:'bed.pen'},next:true},{do:'clear',what:'highlight'},
    {do:'highlight',el:'roll'},{do:'gesture',g:'tap',el:'roll',dx:-60,dy:30},
    {do:'talk',text:'Tap the grid to add <b>4 notes</b>, anywhere you like.',at:{y:20}},
    {do:'check',test:R=>R.bN&&R.bN.notes.length>=4,solve:R=>{[0,4,8,12].forEach((s,i)=>R.bN.notes.push(N_(s,2,[0,2,4,2][i])))},hint:'With the pencil on, each tap on an empty spot adds a note. Tap a note again to remove it.'},
    {do:'transport',play:true},{do:'talk',text:'Your first melody! Drag a note’s end to make it longer.',at:{y:20},next:true},{do:'transport',play:false}]},
  {id:'c3.3',n:'Build a chord',proj:'melody',steps:[
    {do:'navigate',to:'clip:electric'},
    {do:'highlight',el:'roll'},
    {do:'talk',text:'Stack notes on one step to play a chord. On the <b>first step</b>, add <b>C, E and G</b>: the 1st, 3rd and 5th rows from the bottom C.',at:{y:20}},
    {do:'check',test:R=>R.bN&&[0,4,7].every(p=>pcs(R.bN,0).includes(p))&&pcs(R.bN,0).length===3,solve:R=>{[0,2,4].forEach(d=>R.bN.notes.push(N_(0,4,d)))},hint:'Rows are named on the left. Skip one row between each note: C, (D), E, (F), G.'},
    {do:'transport',play:true},{do:'talk',text:'That’s <b>C major</b>, built by stacking every other note of the scale.',at:{y:20},next:true},{do:'transport',play:false}]}]},
{id:'c4',n:'Make it sound big',d:'Add an effect to a wire, send to the reverb return and solo a group.',ic:'fx',nodes:[
  {id:'c4.1',n:'Add an effect',proj:'band',steps:[
    {do:'transport',play:true},
    ...tap('tbar.lib','Effects live in the <b>library</b>. Open it.',()=>document.body.classList.contains('libo'),()=>clk('#libb')),
    ...tap('lib.tok:afx','Tap <b>Audio Effects</b>.',()=>document.body.classList.contains('pal'),R=>R.openPal('a')),
    {do:'highlight',el:['lib.fx:rev','wire:drums']},{do:'gesture',g:'drag',el:'lib.fx:rev',to:'wire:drums'},
    {do:'talk',text:'Drag <b>Reverb</b> onto the wire between Drums and the master.',at:{y:30}},
    {do:'check',test:R=>R.S.fx.some(f=>f.cap===drumsN().id),solve:R=>{const n=drumsN();R.addFx('rev',n.x/2,n.y/2)},hint:'Hold Reverb, drag it up and let go right on the Drums wire.'},
    {do:'talk',text:'Everything Drums plays now flows through the reverb. Double-tap an effect to change its settings.',at:{y:30},next:true},{do:'transport',play:false}]},
  {id:'c4.2',n:'Send to the reverb',proj:'band',steps:[
    {do:'transport',play:true},{do:'navigate',to:'group:drums'},
    ...tap('gbb.mix','Open the group’s <b>mixer</b> with the knob button.',()=>!$('#gst').hidden&&$('#gMix').getAttribute('aria-pressed')==='true',()=>clk('#gMix')),
    {do:'highlight',el:'gst.sa'},
    {do:'talk',text:'<b>Send A</b> feeds the reverb return, shared by every sound. Turn it up past <b>30%</b>.',at:{y:20}},
    {do:'check',test:()=>(grp().sa||0)>=.3,solve:()=>inp('#gst [data-g=sa]',.4)},
    {do:'talk',text:'Hear the space around the drums? Sends add the same reverb to many sounds without copying the effect.',at:{y:20},next:true},{do:'transport',play:false}]},
  {id:'c4.3',n:'Solo',proj:'band',steps:[
    {do:'transport',play:true},{do:'navigate',to:'group:drums'},{do:'set',fn:()=>{if($('#gst').hidden)clk('#gMix')}},{do:'wait',ms:300},
    ...tap('gst.solo','Tap <b>Solo</b> to hear only this group.',()=>!!grp().solo,()=>clk('#gst [data-tg=solo]'),{at:{y:20}}),
    {do:'talk',text:'Only the drums now. Solo is great for fixing one part.',at:{y:20},next:true},
    ...tap('gst.solo','Tap <b>Solo</b> again to bring everything back.',()=>!grp().solo,()=>clk('#gst [data-tg=solo]'),{at:{y:20}}),
    {do:'transport',play:false}]}]},
{id:'c5',n:'Bring it alive',d:'Make settings move on their own with an LFO, and turn many at once with a macro.',ic:'mod',nodes:[
  {id:'c5.1',n:'An LFO',proj:'band',steps:[
    {do:'transport',play:true},
    ...tap('tbar.lib','Open the <b>library</b>.',()=>document.body.classList.contains('libo'),()=>clk('#libb')),
    ...tap('lib.tok:mod','Tap <b>Modulators</b>.',()=>document.body.classList.contains('pal'),R=>R.openPal('d')),
    ...tap('lib.fx:lfo','Tap <b>LFO</b> to add one.',R=>R.S.mods.length>0,R=>R.addMod('lfo')),
    {do:'wait',ms:400},{do:'set',fn:()=>{if(document.body.classList.contains('libo'))clk('#libb')}},
    ...tap('mod:0','An <b>LFO</b> moves a setting up and down by itself. <b>Double-tap</b> it to open it.',()=>!$('#mded').hidden,R=>R.openMod(R.S.mods[0]),{g:'dtap'}),
    ...tap('mded.map','Tap <b>Map</b> to choose what it moves.',()=>document.body.classList.contains('mapping'),R=>R.startMap(R.S.mods[0])),
    ...tap('node:drums','Now tap the <b>Drums</b> node.',()=>!!$('#mdbody [data-pk]'),R=>R.openPick('n',drumsN())),
    {do:'highlight',el:'#mdbody .pk'},
    {do:'talk',text:'Pick any setting: try <b>Filter</b> or <b>Volume</b>.',at:{y:20}},
    {do:'check',test:R=>R.S.mods[0]&&R.S.mods[0].maps.length>0,solve:()=>clk('#mdbody [data-pk]')},
    {do:'talk',text:'Mapped! The LFO now sweeps that setting in a loop. Close the settings and listen.',at:{y:20},next:true},{do:'transport',play:false}]},
  {id:'c5.2',n:'Macros',proj:'band',steps:[
    {do:'transport',play:true},{do:'navigate',to:'group:drums'},
    ...tap('gbb.mix','Open the <b>mixer</b>.',()=>!$('#gst').hidden&&$('#gMix').getAttribute('aria-pressed')==='true',()=>clk('#gMix')),
    ...tap('gst.map:0','A <b>macro</b> turns many settings at once. Tap <b>Map a setting</b> under Macro 1.',()=>!$('#gpk').closest('.csx').hidden,()=>clk('#gst [data-map="0"]'),{at:{y:20}}),
    {do:'talk',text:'Pick a setting, like <b>Kick · Mixer Volume</b>.',at:{y:12}},
    {do:'check',test:()=>((grp().mac||[])[0]||{maps:[]}).maps.length>0,solve:()=>clk('#gpk [data-pi]')},
    {do:'highlight',el:'gst.mac:0'},
    {do:'talk',text:'Now slide <b>Macro 1</b> past halfway.',at:{y:20}},
    {do:'check',test:()=>((grp().mac||[])[0]||{}).v>=.5,solve:()=>inp('#gst [data-mv="0"]',.7)},
    {do:'talk',text:'Map more settings to the same macro and one slider shapes the whole group.',at:{y:20},next:true},{do:'transport',play:false}]}]},
{id:'c6',n:'Song form',d:'Save scenes and switch between them to build a song.',ic:'scenes',nodes:[
  {id:'c6.1',n:'Scenes',proj:'band',steps:[
    {do:'transport',play:true},
    ...tap('node:inst','Tap the <b>Instruments</b> node once to pause it: drums only.',()=>!!R.S.nodes.find(n=>n.type==='inst').paused,()=>R.toggleNode(R.S.nodes.find(n=>n.type==='inst')),{hint:'It pauses at the end of the bar.'}),
    ...tap('scene.add','Tap <b>+</b> to save what’s playing as a <b>scene</b>.',R=>R.S.scenes.length>=1,R=>R.newScene()),
    ...tap('node:inst','Tap Instruments again to bring it back.',()=>!R.S.nodes.find(n=>n.type==='inst').paused,()=>R.toggleNode(R.S.nodes.find(n=>n.type==='inst'))),
    ...tap('scene.add','Save this as scene 2.',R=>R.S.scenes.length>=2,R=>R.newScene()),
    ...tap('scene:0','Tap scene <b>1</b> to jump back to drums only.',R=>R.S.scenes[0]&&R.sceneOn===R.S.scenes[0].id,R=>R.launchScene(R.S.scenes[0]),{hint:'Scenes switch at the end of the bar.'}),
    {do:'talk',text:'Switch scenes to move from verse to chorus. Long-press a scene for its options.',next:true},{do:'transport',play:false}]}]},
{id:'c7',n:'Music theory',d:'Ear training and the basics: steps, scales, chords and progressions.',ic:'theory',nodes:[
  {id:'c7.1',n:'Half and whole steps',proj:'empty',steps:[
    {do:'talk',text:'Two neighbouring keys are a <b>half step</b> apart. Skip one and it’s a <b>whole step</b>. 12 half steps make an <b>octave</b>.',next:true},...ear('step',3)]},
  {id:'c7.2',n:'Major and minor chords',proj:'empty',steps:[
    {do:'talk',text:'A <b>major</b> chord sounds bright. Lower its middle note by a half step and it turns <b>minor</b>: darker, sadder.',next:true},...ear('chord',4)]},
  {id:'c7.3',n:'Scales',proj:'empty',steps:[
    {do:'talk',text:'A <b>scale</b> is the set of notes that sound good together. Major goes whole, whole, half, whole, whole, whole, half.',next:true},...ear('scale',3)]},
  {id:'c7.4',n:'Build a chord',proj:'melody',steps:[
    {do:'navigate',to:'clip:electric'},
    {do:'quiz',q:'Which notes make a <b>C major</b> chord?',o:['C, D, E','C, E, G','C, F, A'],a:1},
    {do:'highlight',el:'roll'},
    {do:'talk',text:'Now build it on the <b>first step</b>: C, E and G.',at:{y:20}},
    {do:'check',test:R=>R.bN&&pcs(R.bN,0).join()==='0,4,7',solve:R=>{[0,2,4].forEach(d=>R.bN.notes.push(N_(0,4,d)))},hint:'Rows are named on the left. Skip one row between each note: C, (D), E, (F), G.'},
    {do:'transport',play:true},{do:'talk',text:'Root, third and fifth: the recipe for every basic chord.',at:{y:20},next:true},{do:'transport',play:false}]},
  {id:'c7.5',n:'Progressions',proj:'empty',steps:[
    {do:'talk',text:'Chords move in <b>progressions</b>. Numbers name them by scale note: 1–5–6–4 in C is C, G, Am, F.',next:true},...ear('prog',3)]},
  {id:'c7.6',n:'Chord colors',proj:'empty',steps:[
    {do:'talk',text:'Add a note on top of a triad to <b>color</b> it: a major 7 sounds dreamy, a dominant 7 wants to move, an add 2 sounds open.',next:true},...ear('color',3)]}]});
{const T=CH.splice(0,6);CH.unshift({id:'app',n:'Reger tutorial',d:'Learn the app step by step: beats, keys, the piano roll, effects, modulators and scenes.',ic:'book',
  topics:T.map(t=>({id:t.id,n:t.n,d:t.d,ic:t.ic})),nodes:T.flatMap((t,ti)=>t.nodes.map(n=>Object.assign(n,{tp:ti})))})}
const topicOf=(c,ni)=>c.topics&&c.nodes[ni]?c.topics[c.nodes[ni].tp]:null;
const ALLN=CH.flatMap((c,ci)=>c.nodes.map((n,ni)=>({c,ci,n,ni})));
const BLOCK=st=>['demand','listen','check','quiz','sound'].includes(st.do)||(st.do==='talk'&&st.next)||st.do==='wait';

/* ---------- progress ---------- */
const PKEY='reger.learn';let P={done:{},last:null,all:false,info:false};try{Object.assign(P,JSON.parse(localStorage.getItem(PKEY))||{})}catch(e){}
const saveP=()=>{try{localStorage.setItem(PKEY,JSON.stringify(P))}catch(e){}};
if(/[?&]learn=dev\b/.test(location.search)){P.all=true;P.info=true}
const chDone=c=>c.nodes.every(n=>P.done[n.id]);
const chOpen=ci=>P.all||ci===0||chDone(CH[ci-1]);
const nOpen=(ci,ni)=>P.all||(chOpen(ci)&&(ni===0||!!P.done[CH[ci].nodes[ni-1].id]));
const resumeIdx=ci=>{const c=CH[ci],i=c.nodes.findIndex(n=>!P.done[n.id]);if(i>=0)return i;const l=c.nodes.findIndex(n=>n.id===P.last);return l>=0?l:0};

/* ---------- targets: lessons name things, these find them on screen ---------- */
const TG={'tbar.play':'#tbar #play','tbar.lib':'#libb','tbar.ctl':'#ctlb','main.settings':'#mix','main.projects':'#pre','main.learn':'#learnb',
  bpm:'#top .bpm','bpm.up':'#bpmUp','bpm.down':'#bpmDown',master:'#master','gbar.set':'#gSet','gbb.close':'#gClose','gbb.mix':'#gMix',
  'ed.close':'#edClose','bed.close':'#bClose','ctl.close':'#ctl .cclose','bed.pen':'#bed .bbar .pen',roll:'#prD','scene.add':'#scn [data-add]',
  'mded.map':'#mdbody [data-ma=map]','gst.sa':'#gst [data-g=sa]','gst.sb':'#gst [data-g=sb]','gst.vol':'#gst [data-g=vol]','gst.solo':'#gst [data-tg=solo]','gst.mute':'#gst [data-tg=mute]'};
const virt=(l,t,w,h)=>({virtual:1,isConnected:true,contains:()=>false,getBoundingClientRect:()=>({left:l,top:t,width:w,height:h,right:l+w,bottom:t+h})});
const one=sel=>{const L=$$(sel);return L.find(shown)||L[0]||null};
function tEl(name){if(!name)return null;if(/^[#.\[]/.test(name))return one(name);if(TG[name])return one(TG[name]);const i=name.indexOf(':'),k=name.slice(0,i),a=name.slice(i+1);
  if(k==='wire'){const n=R.S.nodes.find(n=>n.id===a)||R.S.nodes.find(n=>n.type===a),ne=n&&$(`#nodes .node[data-id="${n.id}"]`),m=$('#master');if(!ne||!m||!shown(ne))return null;const A=ne.getBoundingClientRect(),B=m.getBoundingClientRect(),x=(A.left+A.width/2+B.left+B.width/2)/2,y=(A.top+A.height/2+B.top+B.height/2)/2;return virt(x-24,y-24,48,48)}
  if(k==='lib.tok')return $(`#tokens .tok[data-t="${a}"]`);
  if(k==='lib.fx')return $(`#fxtok .ftok[data-f="${a}"]`);
  if(k==='lib.snd')return $(`#ptok .stok[data-d="${a}"]`);
  if(k==='scene')return $$('#scn .scp:not(.add)')[+a]||null;
  if(k==='mod'){const m=R.S.mods[+a];return m&&$(`#mdl .fxn[data-id="${m.id}"]`)}
  if(k==='fx'){const f=R.S.fx.find(f=>f.t===a||f.id===a);return f&&$(`#fxl .fxn[data-id="${f.id}"]`)}
  if(k==='gst.map')return $(`#gst [data-map="${a}"]`);
  if(k==='gst.mac')return $(`#gst [data-mv="${a}"]`);
  if(k==='node'){const n=R.S.nodes.find(n=>n.id===a)||R.S.nodes.find(n=>n.type===a);return n&&$(`#nodes .node[data-id="${n.id}"]`)}
  if(k==='sub')return $(`#subs .sub[data-d="${a}"]`);
  if(k==='step'){const c=$('#drow');return c&&c.children[+a]}
  if(k==='ctl.key')return one(`#ctl [data-m="${a}"]`);
  if(k==='ctl.pad')return one(`#ctl .pad[data-i="${a}"]`);
  if(k==='ctl.tab')return $(`#ctl [data-t="${a}"]`);return null}
const shown=e=>{if(!e||!e.isConnected)return false;if(e.virtual)return true;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
const list=x=>x==null?[]:Array.isArray(x)?x:[x];

/* ---------- overlay ---------- */
const ov=document.createElement('div');ov.id='lrn';ov.hidden=true;
ov.innerHTML=`<svg class="ldim" aria-hidden="true"><defs><mask id="lmask"><rect width="100%" height="100%" fill="#fff"/><g class="lholes"></g></mask></defs><rect width="100%" height="100%" mask="url(#lmask)"/></svg>
<div class="lrings"></div><div class="lhands"></div>
<div class="lhud"><button class="lxb" aria-label="Leave lesson">${I.x}</button><div class="lht"><b></b><i class="lbar"><i></i></i></div><span class="linfo"></span><button class="lvo" aria-label="Character voice"></button></div>
<div class="lbub" hidden role="status" aria-live="polite"><svg class="lbg" aria-hidden="true"><path/></svg><button class="larr lprev" aria-label="Previous step" hidden><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M14 3.5L5 10l9 6.5z"/></svg></button><button class="larr lfwd" aria-label="Next step" hidden><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.5L15 10l-9 6.5z"/></svg></button><span class="lav" aria-hidden="true"><svg class="lsoot"></svg></span><div class="lbt"><div class="ltx"></div><div class="lcnt"></div><div class="lbb"><button class="lrep" hidden>Hear again</button><button class="lshow" hidden>Show me</button></div></div></div>
<div class="lend" hidden role="dialog" aria-label="Lesson complete"></div>`;
document.body.append(ov);
let LY={hl:[],keys:[],ges:[],bub:null,self:new Set()};
function clearL(what='all'){if(what==='all'||what==='highlight'){LY.hl=[];LY.keys=[]}if(what==='all'||what==='gesture')LY.ges=[];if(what==='all'||what==='talk')LY.bub=null;drawL()}
/* ---------- old-game text reveal, with a blippy synthesized voice ---------- */
let VAC=null,TY=null,ENERGY=0;const VOICE={get on(){return P.voice!==false}};
const voiceBtn=()=>{const v=ov.querySelector('.lvo');if(v){v.innerHTML=VOICE.on?I.vol:I.mute;v.setAttribute('aria-pressed',VOICE.on)}};
const actx=()=>R.ac||VAC;
/* LFO shapes, as in the app's LFO modulator; x counts cycles */
const lfoV=(sh,x)=>{const c=Math.floor(x),p=x-c,hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
  switch(sh){case'Triangle':return 1-4*Math.abs(p-.5);case'Saw Up':return 2*p-1;case'Saw Down':return 1-2*p;case'Square':return p<.5?1:-1;case'Random':return hs(c)*2-1;
    case'Wander':{const a=hs(c)*2-1,b=hs(c+1)*2-1,s=(1-Math.cos(p*Math.PI))/2;return a+(b-a)*s}default:return Math.sin(p*Math.PI*2)}};
/* the voice is one note at a time: each blip is long enough to hear the voice LFO and cuts the one before it */
let VN=null;const VD=.24;
function blip(ch){const a=actx();if(!VOICE.on||!a||a.state!=='running')return;const t=a.currentTime,o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain(),c=ch.toLowerCase().charCodeAt(0);
  if(VN){try{VN.g.gain.cancelScheduledValues(t);VN.g.gain.setValueAtTime(VN.g.gain.value,t);VN.g.gain.linearRampToValueAtTime(0,t+.012);VN.o.stop(t+.02)}catch(e){}}
  const vow='aeiou'.includes(ch.toLowerCase()),C=curChar(),pk=(C.pitch??1),f0=(330+(c*37%9)*22+(vow?40:0))*pk,f1=(260+(c*13%7)*18)*pk;o.type='square';
  /* the voice LFO bends each note's pitch; its phase follows the clock, so it carries on from note to note */
  const L=C.vlfo;if(L&&L.shape&&L.shape!=='Off'&&L.depth){const N=64,cv=new Float32Array(N);for(let i=0;i<N;i++){const u=i/(N-1),tt=t+u*VD,b=u*VD<.06?f0*Math.pow(f1/f0,u*VD/.06):f1;cv[i]=b*Math.pow(2,L.depth*lfoV(L.shape,tt*L.rate)/12)}o.frequency.setValueCurveAtTime(cv,t,VD)}
  else{o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+.06)}
  f.type='lowpass';f.frequency.value=1800;f.Q.value=4;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+.008);g.gain.setValueAtTime(.07,t+VD*.55);g.gain.exponentialRampToValueAtTime(.0008,t+VD);
  o.connect(f);f.connect(g);g.connect(a.destination);o.start(t);o.stop(t+VD+.01);VN={o,g};o.onended=()=>{if(VN&&VN.o===o)VN=null};ENERGY=Math.min(1.1,ENERGY+.45)}
/* emphasized words wave letter by letter */
function wavy(root){root.querySelectorAll('b').forEach(e=>{if(e.dataset.wv||e.closest('button'))return;e.dataset.wv=1;let k=0;
  const go=n=>{for(const c of [...n.childNodes]){if(c.nodeType===3){const f=document.createDocumentFragment();let w=null;for(const ch of c.nodeValue){if(/\s/.test(ch)){f.append(ch);w=null;continue}if(!w){w=document.createElement('span');w.className='lww';f.append(w)}const sp=document.createElement('span');sp.className='lwv';sp.style.animationDelay=(-k++*.09)+'s';sp.textContent=ch;w.append(sp)}c.replaceWith(f)}else go(c)}};go(e)})}
function typeOut(root,old){if(TY){clearTimeout(TY.t);TY=null}const b=ov.querySelector('.lbub');
  const nodes=[];const walk=n=>{for(const c of [...n.childNodes]){if(c.nodeType===3){if(c.nodeValue)nodes.push(c)}else if(c.nodeType===1&&c.tagName!=='BUTTON')walk(c)}};walk(root);
  const plain=nodes.map(n=>n.nodeValue).join('');let skip=old&&plain.startsWith(old)?old.length:0;if(skip>=plain.length){b.classList.remove('typing');wavy(root);return}
  /* each text node becomes shown text + a transparent span holding the rest, so the bubble keeps its final size */
  const parts=nodes.map(n=>{const full=n.nodeValue,sh=document.createTextNode(''),hid=document.createElement('span');hid.className='lhid';n.replaceWith(sh,hid);hid.textContent=full;return{full,sh,hid,i:0}});
  parts.forEach(p=>{const k=Math.min(skip,p.full.length);p.i=k;p.sh.nodeValue=p.full.slice(0,k);p.hid.textContent=p.full.slice(k);skip-=k});
  b.classList.add('typing');let n=0;
  const step=()=>{const p=parts.find(p=>p.i<p.full.length);if(!p){finish();return}const ch=p.full[p.i++];p.sh.nodeValue=p.full.slice(0,p.i);p.hid.textContent=p.full.slice(p.i);
    if(/[a-z0-9]/i.test(ch)&&n++%2===0)blip(ch);TY.t=setTimeout(step,/[.!?]/.test(ch)?220:/[,:;–]/.test(ch)?120:ch===' '?18:26)};
  const finish=()=>{if(TY)clearTimeout(TY.t);parts.forEach(p=>{p.i=p.full.length;p.sh.nodeValue=p.full;p.hid.remove()});TY=null;b.classList.remove('typing');wavy(root)};
  TY={t:setTimeout(step,120),finish}}
function drawL(){const b=ov.querySelector('.lbub');if(!LY.bub){b.hidden=true;if(TY){clearTimeout(TY.t);TY=null}b.classList.remove('typing');b.querySelector('.ltx').innerHTML=''}else{b.hidden=false;const B=LY.bub,tx=b.querySelector('.ltx');if(tx.innerHTML!==B.text){const old=tx.textContent;tx.innerHTML=B.text;typeOut(tx,old)}b.querySelector('.lshow').hidden=!B.show;b.querySelector('.lrep').hidden=!B.rep;b.querySelector('.lcnt').innerHTML=B.cnt||'';b.querySelector('.lcnt').hidden=!B.cnt}
  ov.querySelector('.lhands').innerHTML=LY.ges.map((g,i)=>`<i class="lhand g-${g.g}" data-i="${i}"><i></i></i>`).join('');
  const all=[...LY.hl.flatMap(h=>list(h.el).map(e=>({e,dim:h.dim!==false}))),...LY.keys.map(e=>({e,dim:false}))];
  LY.self.forEach(e=>e.classList.remove('lself'));LY.self.clear();
  ov.querySelector('.lrings').innerHTML=all.map((x,i)=>`<i class="lring" data-i="${i}"></i>`).join('');LY.all=all;place()}
/* piano keys and the piano roll light up themselves instead of getting a ring */
const SELF=/^(ctl\.key:|roll$|step:)/;
/* clip highlights (drum steps, piano roll) ask for notes, so the pencil goes on first: without it a tap scrolls the clip */
const CLIP=/^(step:|roll$)/;
function penOn(){if(R.S.pen)return;R.S.pen=true;document.body.classList.add('penon');$$('.bbar .pen').forEach(b=>{b.classList.add('on');b.setAttribute('aria-pressed','true')});R.save()}
function place(){const pad=6,holes=[],vw=innerWidth,vh=innerHeight;
  (LY.all||[]).forEach((x,i)=>{const e=tEl(x.e),r=ov.querySelector(`.lring[data-i="${i}"]`);if(!r)return;if(!shown(e)){r.style.display='none';return}const q=e.getBoundingClientRect(),rad=e.virtual||(Math.min(q.width,q.height)>=q.width*.8&&getComputedStyle(e).borderRadius.includes('50%'))?'50%':'12px';
    if(SELF.test(x.e)){r.style.display='none';if(!e.classList.contains('lself')){e.classList.add('lself');LY.self.add(e)}if(x.dim)holes.push([q,rad]);return}
    r.style.display='';Object.assign(r.style,{left:q.left-pad+'px',top:q.top-pad+'px',width:q.width+pad*2+'px',height:q.height+pad*2+'px',borderRadius:rad});if(x.dim)holes.push([q,rad])});
  ov.classList.toggle('dim',(LY.all||[]).some(x=>x.dim));
  ov.querySelector('.lholes').innerHTML=holes.map(([q,rad])=>`<rect x="${q.left-pad}" y="${q.top-pad}" width="${q.width+pad*2}" height="${q.height+pad*2}" rx="${rad==='50%'?(q.width+pad*2)/2:12}" fill="#000"/>`).join('');
  LY.ges.forEach((g,i)=>{const h=ov.querySelector(`.lhand[data-i="${i}"]`);if(!h)return;let x=vw/2,y=vh/2;const e=tEl(g.el);if(e){if(!shown(e)){h.style.display='none';return}const q=e.getBoundingClientRect();x=q.left+q.width/2;y=q.top+q.height/2}else if(g.x!=null){x=vw*g.x/100;y=vh*g.y/100}
    x+=g.dx||0;y+=g.dy||0;h.style.display='';h.style.left=x+'px';h.style.top=y+'px';const t=tEl(g.to);if(t&&shown(t)){const q=t.getBoundingClientRect();h.style.setProperty('--tx',q.left+q.width/2-x+'px');h.style.setProperty('--ty',q.top+q.height/2-y+'px')}else{h.style.setProperty('--tx',(g.tx||0)+'px');h.style.setProperty('--ty',(g.ty||-90)+'px')}});
  const b=ov.querySelector('.lbub');if(LY.bub&&!b.hidden){const B0=LY.bub,A=LY.bub.at||{},inr=b.querySelector('.lbt'),bw=inr.offsetWidth,bh=inr.offsetHeight,m=12,AV=148;let x,y,anc=null;const e=tEl(A.el);
    if(b._w!==bw||b._h!==bh){b._w=bw;b._h=bh;b.style.width=bw+'px';b.style.height=bh+'px'}
    if(e&&shown(e)){const q=e.getBoundingClientRect(),below=q.bottom+14,above=q.top-14-bh,side=A.side||(vh-q.bottom>bh+40?'bottom':'top');
      if(side==='left'||side==='right'){x=side==='left'?q.left-14-bw:q.right+14;y=q.top+q.height/2-bh/2}else{x=q.left+q.width/2-bw/2;y=side==='bottom'?below:above;anc=side}}
    else{x=vw*(A.x??50)/100-bw/2;y=vh*(A.y??30)/100-bh/2}
    x+=A.dx||0;y+=A.dy||0;
    const H=ov.querySelector('.lhud').getBoundingClientRect();
    /* the character sits outside the bubble: above it in the lower half of the screen, below it in the upper half */
    const fit=(x,y,anc)=>{let up=y+bh/2>vh/2;if(anc==='bottom'&&up){y+=AV}else if(anc==='top'&&!up){y-=AV}
      const top0=up?m+AV:m,bot0=up?m:m+AV;x=Math.max(m,Math.min(vw-bw-m,x));y=Math.max(top0,Math.min(vh-bh-bot0,y));
      if(H.height&&x<H.right&&x+bw>H.left&&y-(up?AV:0)<H.bottom+8&&y+bh+(up?0:AV)>H.top)y=Math.min(vh-bh-bot0,H.bottom+8+(up?AV:0));
      return[x,y,y+bh/2>vh/2]};
    /* highlighted areas stay uncovered: try other spots when the bubble or the character would overlap one */
    const obs=[];(LY.all||[]).forEach(o=>{const t=tEl(o.e);if(t&&shown(t)){const q=t.getBoundingClientRect();obs.push([q.left-8,q.top-8,q.right+8,q.bottom+8])}});
    const ovl=(r,q)=>Math.max(0,Math.min(r[2],q[2])-Math.max(r[0],q[0]))*Math.max(0,Math.min(r[3],q[3])-Math.max(r[1],q[1]));
    const P0=fit(x,y,anc),cost=c=>{const[x,y,up]=c,bb=[x,y,x+bw,y+bh],aa=up?[x+16,y-144,x+112,y-24]:[x+16,y+bh+22,x+112,y+bh+142];let o=0;obs.forEach(q=>{o+=ovl(bb,q)+ovl(aa,q)});if(H.height){const hh=[H.left,H.top,H.right,H.bottom];o+=(ovl(bb,hh)+ovl(aa,hh))*4}return o*2+Math.hypot(x-P0[0],y-P0[1])};
    let best=P0,bc=cost(P0);
    if(bc>0&&obs.length){const xs=[P0[0],m,(vw-bw)/2,vw-bw-m];for(let yy=m;yy<=vh-bh-m;yy+=20)for(const xx of xs){const c=fit(xx,yy,null),k=cost(c);if(k<bc){bc=k;best=c}}}
    if(b._x!=null&&b._t===B0){const pc=fit(b._x,b._y,null);if(Math.abs(pc[0]-b._x)<1&&Math.abs(pc[1]-b._y)<1&&cost(pc)<=bc+40)best=pc}
    b._t=B0;[x,y]=best;const up=best[2];b.classList.toggle('avup',up);b.classList.toggle('avdn',!up);
    if(b._x!==x||b._y!==y){b._x=x;b._y=y;b.style.left=x+'px';b.style.top=y+'px'}}}
const eyes={t:0,gx:0,gy:0,x:0,y:0,blink:performance.now()+2500};
function look(now){const b=ov.querySelector('.lbub');if(b.hidden)return;const av=b.querySelector('.lav'),A=av.getBoundingClientRect(),cx=A.left+A.width/2,cy=A.top+A.height/2;
  const r=[...ov.querySelectorAll('.lring')].find(r=>r.style.display!=='none'&&r.offsetWidth);let tx,ty;
  if(r){const q=r.getBoundingClientRect(),dx=q.left+q.width/2-cx,dy=q.top+q.height/2-cy,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/60);tx=dx/d*k;ty=dy/d*k}
  else{if(now>eyes.t){eyes.t=now+1200+Math.random()*2200;const a=Math.random()*Math.PI*2,m=Math.random()<.4?0:.7;eyes.gx=Math.cos(a)*m;eyes.gy=Math.sin(a)*m*.6}tx=eyes.gx;ty=eyes.gy}
  eyes.x+=(tx-eyes.x)*.18;eyes.y+=(ty-eyes.y)*.18;
  if(now>eyes.blink){av.classList.remove('blink');void av.offsetWidth;av.classList.add('blink');eyes.blink=now+(Math.random()<.2?260:2200+Math.random()*3800)}}
/* wobbly outline: a rounded rectangle whose edge ripples in slow waves */
function wobble(t){const b=ov.querySelector('.lbub');if(b.hidden)return;const w=b.offsetWidth,h=b.offsetHeight;if(!w||!h)return;const P=6,r=Math.min(20,w/2,h/2),sv=b.querySelector('.lbg');
  sv.setAttribute('viewBox',`${-P} ${-P} ${w+P*2} ${h+P*2}`);const ex=w-2*r,ey=h-2*r,arc=Math.PI*r/2,L=2*ex+2*ey+4*arc,N=Math.max(24,Math.round(L/14)),pts=[];
  const at=s=>{const seg=[[ex,(u)=>[r+u,0,0,-1]],[arc,(u)=>{const a=-Math.PI/2+u/r;return[w-r+Math.cos(a)*r,r+Math.sin(a)*r,Math.cos(a),Math.sin(a)]}],[ey,(u)=>[w,r+u,1,0]],[arc,(u)=>{const a=u/r;return[w-r+Math.cos(a)*r,h-r+Math.sin(a)*r,Math.cos(a),Math.sin(a)]}],
    [ex,(u)=>[w-r-u,h,0,1]],[arc,(u)=>{const a=Math.PI/2+u/r;return[r+Math.cos(a)*r,h-r+Math.sin(a)*r,Math.cos(a),Math.sin(a)]}],[ey,(u)=>[0,h-r-u,-1,0]],[arc,(u)=>{const a=Math.PI+u/r;return[r+Math.cos(a)*r,r+Math.sin(a)*r,Math.cos(a),Math.sin(a)]}]];
    for(const[l,f]of seg){if(s<=l)return f(s);s-=l}return seg[0][1](0)};
  ENERGY*=.9;const E=ENERGY,k=t/1000;b._ph=(b._ph||0)+E*.35;const mix=Math.min(1,E*.9);const ph=b._ph;b.querySelector('.lav').style.setProperty('--lsq',(E*.07).toFixed(3));/* the tail is part of the outline: one vertex on the edge facing the character is pulled out toward it */
  const up=b.classList.contains('avup'),tx=Math.max(r+12,Math.min(w-r-12,64)),SS=[],TW=26,len=20,dir=up?-1:1;
  const tsN=((up?tx-r:ex+arc+ey+arc+(w-r-tx))%L+L)%L,md=v=>(v%L+L)%L;
  /* the tail flares smoothly out of the edge: height follows (1-|u|)^2, flat where it meets the edge, pointed at the fixed tip */
  for(let i=0;i<N;i++){const s=i/N*L,ds=Math.min(Math.abs(s-tsN),L-Math.abs(s-tsN));if(ds>TW)SS.push([s,null])}[-1,-.78,-.58,-.4,-.25,-.12,0,.12,.25,.4,.58,.78,1].forEach(u=>SS.push([md(tsN+u*TW),u]));SS.sort((a,c)=>a[0]-c[0]);
  for(const[s,u]of SS){const[x,y,nx,ny]=at(s),q=s/L*Math.PI*2,d=(2.4*Math.sin(q*3+k*1.7+ph)+1.6*Math.sin(q*5-k*1.1-ph*1.3)+.8*Math.sin(q*8+k*2.3))*(1-mix)+(2*Math.sin(q*11+k*9+ph*3)+1.4*Math.sin(q*15-k*12-ph*2.5)+.9*Math.sin(q*19+k*14))*mix*.9;
    if(u===null){pts.push([x+nx*d,y+ny*d]);continue}if(u===0){pts.push([tx,(up?0:h)+dir*len]);continue}const f=(1-Math.abs(u))**2;pts.push([x+nx*d*(1-f),y+ny*d*(1-f)+dir*len*f])}
  const M=pts.length;let d=`M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;for(let i=0;i<M;i++){const p0=pts[(i-1+M)%M],p1=pts[i],p2=pts[(i+1)%M],p3=pts[(i+2)%M];
    d+=`C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)},${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)},${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`}
  sv.firstChild.setAttribute('d',d+'Z')}
/* ---------- characters: one shared body, a head drawn from a wave around a circle ---------- */
const CPRE=[
  {"id":"sine","n":"Sine","wave":{"type":"sine","lobes":5,"amp":0.1,"rot":0,"irr":0,"speed":-1.4,"size":0.95},"head":"#f07aa8","body":"#3aa860","bodySame":false,"outline":true,"eyes":{"style":"neutral","size":1,"gap":1,"y":-0.1,"pupil":0.55},"blush":false,"legs":true,"parts":{"eyes":{"x":0.8,"y":17.9},"blush":{"x":0.8,"y":15.1},"body":{"x":0.7,"y":1.5,"s":1.3,"r":-1},"legs":{"x":0.4,"y":-1.5,"s":1.1,"r":-1},"shape":{"x":0.3,"y":13.7}},"legGap":1.7,"pitch":1.45,"vlfo":{"shape":"Sine","rate":6,"depth":2.3}},
  {"id":"triangle","n":"Triangle","wave":{"type":"triangle","lobes":16,"amp":0.2,"rot":0,"irr":0,"speed":-1.4,"size":1.05},"head":"#ff6a3d","body":"#4fb3c9","bodySame":false,"outline":true,"eyes":{"style":"laugh","size":1,"gap":1,"y":-0.1,"pupil":0.55},"blush":false,"legs":true,"parts":{"eyes":{"x":0.9,"y":17.6,"s":0.9},"blush":{"x":0.8,"y":15.1},"body":{"x":0.7,"y":1.5,"s":1.3,"r":-1},"legs":{"x":0.4,"y":-1.5,"s":1.1,"r":-1},"shape":{"x":0.6,"y":11.8}},"legGap":1.1,"pitch":1.3,"vlfo":{"shape":"Triangle","rate":5,"depth":1.1}},
  {"id":"sawup","n":"Saw up","wave":{"type":"sawup","lobes":6,"amp":0.2,"rot":0,"irr":0,"speed":-1.4,"size":0.95},"head":"#ffc23d","body":"#5b7cfa","bodySame":false,"outline":true,"eyes":{"style":"peek","size":1,"gap":1.2,"y":-0.1,"pupil":0.7},"blush":false,"legs":true,"parts":{"shape":{"x":0.5,"y":13.4,"s":1.1},"eyes":{"x":0.5,"y":14.3,"s":0.9},"blush":{"x":0.8,"y":15.1},"body":{"x":0.7,"y":1.5,"s":1.3,"r":-1},"legs":{"x":0.4,"y":-1.5,"s":1.1,"r":-1}},"legGap":1.1,"pitch":1.6,"vlfo":{"shape":"Saw Up","rate":5.7,"depth":1.3}},
  {"id":"sawdown","n":"Saw down","wave":{"type":"sawdown","lobes":6,"amp":0.1,"rot":0,"irr":0,"speed":-1.4,"size":0.95},"head":"#5b7cfa","body":"#ffc23d","bodySame":false,"outline":true,"eyes":{"style":"sleepy","size":0.9,"gap":1,"y":-0.1,"pupil":0.65},"blush":false,"legs":true,"parts":{"eyes":{"x":0.6,"y":17.8,"s":0.95},"blush":{"x":0.8,"y":15.1},"body":{"x":0.7,"y":1.5,"s":1.3,"r":-1},"legs":{"x":0.4,"y":-1.5,"s":1.1,"r":-1},"shape":{"x":0.3,"y":13.7}},"legGap":1.7,"pitch":0.6,"vlfo":{"shape":"Saw Down","rate":5,"depth":1.8}},
  {"id":"square","n":"Square","wave":{"type":"square","lobes":6,"amp":0.1,"rot":0,"irr":0,"speed":-1.4,"size":0.95},"head":"#4fb3c9","body":"#ff6a3d","bodySame":false,"outline":true,"eyes":{"style":"squint","size":0.9,"gap":1.05,"y":-0.1,"pupil":0.6},"blush":false,"legs":true,"parts":{"shape":{"x":0.5,"y":13.4},"eyes":{"x":0.9,"y":17.4},"blush":{"x":0.8,"y":15.1},"body":{"x":0.7,"y":1.5,"s":1.3,"r":-1},"legs":{"x":0.4,"y":-1.5,"s":1.1,"r":-1}},"legGap":1.7,"pitch":0.65,"vlfo":{"shape":"Square","rate":5,"depth":8.8}},
  {"id":"random","n":"Random","wave":{"type":"random","lobes":13,"amp":0.15,"rot":0,"irr":0,"speed":-1.4,"size":0.95},"head":"#a46be8","body":"#ffc23d","bodySame":false,"outline":true,"eyes":{"style":"sad","size":1,"gap":1,"y":-0.1,"pupil":0.55},"blush":false,"legs":true,"parts":{"eyes":{"x":0.6,"y":14.7},"blush":{"x":0.8,"y":15.1},"body":{"x":0.7,"y":1.5,"s":1.3,"r":-1},"legs":{"x":0.4,"y":-1.5,"s":1.1,"r":-1},"shape":{"x":0.3,"y":13.7}},"legGap":1.7,"pitch":0.75,"vlfo":{"shape":"Random","rate":5,"depth":3}},
  {"id":"wander","n":"Wander","wave":{"type":"wander","lobes":15,"amp":0.2,"rot":0,"irr":0,"speed":-1.4,"size":0.95},"head":"#a8d84a","body":"#f07aa8","bodySame":false,"outline":true,"eyes":{"style":"happy","size":1,"gap":1,"y":-0.1,"pupil":0.55},"blush":false,"legs":true,"parts":{"eyes":{"x":0.7,"y":14.5},"blush":{"x":0.8,"y":15.1},"body":{"x":0.7,"y":1.5,"s":1.3,"r":-1},"legs":{"x":0.4,"y":-1.5,"s":1.1,"r":-1},"shape":{"x":0.1,"y":12.9}},"legGap":1.7,"pitch":1.75,"vlfo":{"shape":"Wander","rate":5.4,"depth":3}}];
const CKEY='reger.chars';let CHS={list:clone(CPRE.slice(0,1)),active:'sine',v:2};try{const x=JSON.parse(localStorage.getItem(CKEY));if(x&&x.list&&x.list.length)CHS=x}catch(e){}
const saveC=()=>{try{localStorage.setItem(CKEY,JSON.stringify(CHS))}catch(e){}};
const curChar=()=>CHS.list.find(c=>c.id===CHS.active)||CHS.list[0]||CPRE[0];
const lum=h=>{const n=parseInt(h.slice(1),16);return((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)/255};
const shade=(h,f)=>{const n=parseInt(h.slice(1),16),c=[n>>16&255,n>>8&255,n&255].map(v=>Math.round(Math.max(0,Math.min(255,v*f))));return'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')};
const hash=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
/* wave value in -1..1 for phase x (one lobe per 2π) */
/* the outline waves are the app's LFO shapes; x is the phase in radians, n the repeats (random and wander repeat every n lobes so the outline closes) */
const WN={sine:'Sine',triangle:'Triangle',sawup:'Saw Up',sawdown:'Saw Down',square:'Square',random:'Random',wander:'Wander'};
const WAVE=Object.fromEntries(Object.entries(WN).map(([k,n])=>[k,(x,m)=>{const u=x/(2*Math.PI);if(m&&(n==='Random'||n==='Wander')){const c=Math.floor(u),f=u-c,i0=((c%m)+m)%m,i1=(i0+1)%m,a=lfoV('Random',i0),b=lfoV('Random',i1);return n==='Random'?a:a+(b-a)*(1-Math.cos(f*Math.PI))/2}return lfoV(n,u)}]));
const waveFn=W=>{const f=WAVE[W.type]||WAVE.sine,m=Math.max(1,Math.round(W.lobes||1));return x=>f(x,m)};
/* older saves: a drawn wave becomes the closest built-in wave; legs get their own part */
CHS.list.forEach(c=>{const W=c.wave;const OLD={bumps:'sine',spikes:'triangle',saw:'sawup'};if(OLD[W.type])W.type=OLD[W.type];if(W.pts||!WAVE[W.type]){const P=W.pts||[];let best='sine',bd=1/0;if(P.length)for(const k in WAVE){let d=0;P.forEach((v,i)=>{d+=(WAVE[k](i/P.length*Math.PI*2)-v)**2});if(d<bd){bd=d;best=k}}W.type=best;delete W.pts}
  if(c.parts&&c.parts.body&&!c.parts.legs)c.parts.legs=clone(c.parts.body);if(c.id==='cloud'){c.id='sine';if(c.n==='Cloud sprite'||c.n==='Senoid')c.n='Sine'}if(c.id==='saw'){c.id='sawup';if(c.n==='Saw')c.n='Saw up'}});if(CHS.active==='cloud')CHS.active='sine';if(CHS.active==='saw')CHS.active='sawup';
/* the maker offers the built-in characters only; edits to one are kept under its id */
{const by=Object.fromEntries(CHS.list.map(c=>[c.id,c]));CHS.list=CPRE.map(p=>by[p.id]||clone(p));CHS.list.forEach(c=>{const eo={round:'neutral',dot:'neutral',tall:'neutral'}[c.eyes.style];if(eo)c.eyes.style=eo;if(c.pitch==null)c.pitch=1;if(!c.vlfo)c.vlfo={shape:'Off',rate:6,depth:3}});if(!CHS.list.some(c=>c.id===CHS.active))CHS.active=CPRE[0].id}
/* one-time: Sine becomes the lessons character for older saves too */
if(!CHS.v){CHS.active=CPRE[0].id;CHS.v=2;try{localStorage.setItem(CKEY,JSON.stringify(CHS))}catch(e){}}
const CX=24,CY=22,HR=16.5;
function headPath(C,t,E){const W=C.wave,n=Math.max(0,Math.round(W.lobes)),A=n?W.amp:0,f=waveFn(W),HRs=HR*(W.size||1),k=t/1000,ph=k*(W.speed??1)*2,M=Math.max(120,n*8),pts=[];
  /* the wave travels around the circle: its phase moves with time. Hard edges (saw, square, random) and triangle tips get points of their own,
     placed exactly where they are now, so they glide instead of jumping from one fixed sample to the next */
  const TH=[];for(let i=0;i<M;i++)TH.push(i/M*Math.PI*2);const ED={sawup:[0],sawdown:[0],random:[0],square:[0,.5],triangle:[0,.5]}[W.type];
  if(ED&&n){const T2=Math.PI*2,o=W.rot*T2-ph,e=1e-4;for(let c=0;c<n+1;c++)for(const d of ED){let th=((c+d)*T2-o)/n;th=((th%T2)+T2)%T2;TH.push(th-e,th+e)}TH.sort((a,b)=>a-b)}
  for(const th of TH){const x=n*th+W.rot*Math.PI*2-ph;
    let a=A;if(W.irr&&n){const L=x/(2*Math.PI)+.5,i0=Math.floor(L),fr=L-i0,s=(1-Math.cos(fr*Math.PI))/2,r0=hash(((i0%n)+n)%n),r1=hash((((i0+1)%n)+n)%n);a=A*(1+W.irr*((r0+(r1-r0)*s)-.5)*1.6)}
    let w=f(x);if(E)w+=E*.35*Math.sin(x*3+k*40);
    const r=HRs*(1+a*w)/(1+A*.35)*(1+E*.05);pts.push([CX+Math.cos(th)*r,CY+Math.sin(th)*r])}
  return'M'+pts.map(p=>p[0].toFixed(2)+','+p[1].toFixed(2)).join('L')+'Z'}
const EYX=5.4;
/* pupils sit inside a clip of their eyeball, so they get cropped when they look far to a side */
let EYID=0;const eclip=(shape,pup)=>{const id='lec'+(++EYID);return`<clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})">${pup}</g>`};
/* eye expressions: the character's idle eyes, or what the tutorial script and the lesson engine ask for */
const EXN=[['neutral','Neutral'],['content','Content'],['sleepy','Sleepy'],['angry','Angry'],['peek','Peek'],['skeptical','Skeptical'],['squint','Squint'],['happy','Happy'],['surprised','Surprised'],['blank','Blank'],['laugh','Laugh'],['cute','Cute'],['sad','Sad'],['dizzy','Dizzy'],['side','Side-eye']];
const EXOLD={round:'neutral',dot:'neutral',tall:'neutral'};
function eyesSVG(C,ex){const e=C.eyes,s=e.size,g=e.gap*EYX,y=CY-1+e.y*5,ink='#1c1418',W='#fffdf7',R=5.8*s,pr=R*e.pupil,lid=C.head,sw=1.7*s,L=[[CX-g,-1],[CX+g,1]];
  ex=ex||EXOLD[e.style]||e.style||'neutral';
  const f=n=>n.toFixed(2),pup=(x,yy,r,m)=>`<circle class="lpup" data-x="${f(x)}" data-y="${f(yy)}" data-m="${f(m)}" cx="${f(x)}" cy="${f(yy)}" r="${f(r)}" fill="${ink}"/>`;
  const st=d=>`<path d="${d}" fill="none" stroke="${ink}" stroke-width="${f(sw)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const circ=(x,r=R)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`,low=x=>`<path d="M${f(x-R)},${f(y)}A${f(R)},${f(R)} 0 0 0 ${f(x+R)},${f(y)}Z"/>`,up=x=>`<path d="M${f(x-R)},${f(y)}A${f(R)},${f(R)} 0 0 1 ${f(x+R)},${f(y)}Z"/>`;
  const eye=(shape,pupil)=>shape.replace('/>',` fill="${W}"/>`)+eclip(shape,pupil);
  const one=([x,d])=>{switch(ex){
    case'content':return st(`M${f(x-R*.8)},${f(y-R*.15)}A${f(R*.8)},${f(R*.8)} 0 0 0 ${f(x+R*.8)},${f(y-R*.15)}`);
    case'happy':return st(`M${f(x-R*.8)},${f(y+R*.35)}A${f(R*.8)},${f(R*.8)} 0 0 1 ${f(x+R*.8)},${f(y+R*.35)}`);
    case'blank':return st(`M${f(x-R*.85)},${f(y)}H${f(x+R*.85)}`);
    case'laugh':return st(`M${f(x+d*R*.7)},${f(y-R*.6)}L${f(x-d*R*.6)},${f(y)}L${f(x+d*R*.7)},${f(y+R*.6)}`);
    case'dizzy':return st(`M${f(x-R*.6)},${f(y-R*.6)}L${f(x+R*.6)},${f(y+R*.6)}M${f(x+R*.6)},${f(y-R*.6)}L${f(x-R*.6)},${f(y+R*.6)}`);
    case'sleepy':return eye(low(x),pup(x,y+pr*.45,pr*.85,R*.25));
    case'peek':return eye(up(x),pup(x+R*.35,y-pr*.45,pr*.85,R*.25));
    case'skeptical':return d<0?eye(low(x),pup(x-R*.2,y+pr*.45,pr*.85,R*.25)):eye(up(x),pup(x-R*.1,y-pr*.45,pr*.85,R*.25));
    case'squint':{const h=R*.42,sh=`<rect x="${f(x-R)}" y="${f(y-h)}" width="${f(2*R)}" height="${f(2*h)}" rx="${f(h*.5)}"/>`;return eye(sh,pup(x,y,h*.85,R*.45))}
    case'surprised':return eye(circ(x,R*1.08),pup(x,y,pr*.5,R*.35));
    case'cute':return eye(circ(x),pup(x,y,R*.74,R*.2));
    case'side':return eye(circ(x),pup(x-R*.42,y,pr,R*.2));
    case'angry':case'sad':{const k=ex==='angry'?d:-d,keep=`<path d="M${f(x-R*1.3)},${f(y+R*1.4)}L${f(x+R*1.3)},${f(y+R*1.4)}L${f(x+R*1.3)},${f(y-R*(.45+.4*k))}L${f(x-R*1.3)},${f(y-R*(.45-.4*k))}Z"/>`;
      return eclip(keep,eye(circ(x),pup(x+k*R*.15,y+R*.2,pr*.9,R*.25)))}
    default:return eye(circ(x),pup(x,y,pr,R*.59))}};
  return L.map(one).join('')}
/* builds the character's SVG content; legs and torso are the shared body */
const PC=C=>{const y=CY-1+C.eyes.y*5;return{legs:[24,51],body:[24,41],shape:[CX,CY],eyes:[CX,y],blush:[CX,y+6.5]}};
const PART=(C,k)=>(C.parts||{})[k]||{};
const ptf=(C,k)=>{const p=PART(C,k),[cx,cy]=PC(C)[k];return`translate(${((p.x||0)+cx).toFixed(2)} ${((p.y||0)+cy).toFixed(2)}) rotate(${(p.r||0).toFixed(1)}) scale(${p.s||1}) translate(${-cx} ${-cy})`};
/* local point of part k -> character coordinates */
const tpt=(C,k,x,y)=>{const p=PART(C,k),[cx,cy]=PC(C)[k],s=p.s||1,a=(p.r||0)*Math.PI/180,u=(x-cx)*s,v=(y-cy)*s;return[cx+(p.x||0)+u*Math.cos(a)-v*Math.sin(a),cy+(p.y||0)+u*Math.sin(a)+v*Math.cos(a)]};
function charSVG(C){const body=C.bodySame?C.head:C.body,st=C.outline?` stroke="#2a1d17" stroke-width="1.3" stroke-linejoin="round"`:'',e=C.eyes,g=e.gap*EYX,y=CY-1+e.y*5;
  const legs=C.legs===false?'':`<g data-part="legs" transform="${ptf(C,'legs')}"><g class="llegs"><g transform="translate(${(-3*((C.legGap??1)-1)).toFixed(2)} 0)"><path class="lleg" d="M18.4,44 V55 A2.6,2.6 0 0 0 23.6,55 V44Z" fill="${shade(body,.92)}"${st}/></g><g transform="translate(${(3*((C.legGap??1)-1)).toFixed(2)} 0)"><path class="lleg r" d="M24.4,44 V55 A2.6,2.6 0 0 0 29.6,55 V44Z" fill="${shade(body,.92)}"${st}/></g></g></g><g data-part="body" transform="${ptf(C,'body')}"><ellipse cx="24" cy="41" rx="9" ry="7.5" fill="${body}"${st}/></g>`;
  return`${legs}<g data-part="shape" transform="${ptf(C,'shape')}"><path class="lhead" fill="${C.head}"${st}/></g><g data-part="eyes" transform="${ptf(C,'eyes')}"><g class="leyes">${eyesSVG(C)}</g></g>${C.blush?`<g data-part="blush" transform="${ptf(C,'blush')}"><ellipse cx="${CX-g-5}" cy="${y+6.5}" rx="3.2" ry="2" fill="#f07a5a" opacity=".85"/><ellipse cx="${CX+g+5}" cy="${y+6.5}" rx="3.2" ry="2" fill="#f07a5a" opacity=".85"/></g>`:''}`}
function mountChar(svg,C){svg.setAttribute('viewBox','-6 -8 60 72');svg.innerHTML=`<g class="lbob">${charSVG(C)}</g>`;svg._c=C;svg.classList.toggle('dark',lum(C.head)<.25)}
function animChar(svg,t,E,lx,ly){const C=svg._c;if(!C)return;svg.querySelector('.lhead').setAttribute('d',headPath(C,t,E));
  const ml=Math.hypot(lx,ly),sc=ml>1?1/ml:1;svg.querySelectorAll('.lpup').forEach(p=>{const m=+p.dataset.m;p.setAttribute('cx',(+p.dataset.x+lx*sc*m).toFixed(2));p.setAttribute('cy',(+p.dataset.y+ly*sc*m).toFixed(2))});
  /* floating: the whole character bobs and the legs dangle, trailing the bob */
  const s=t/1000*1.8,bob=-Math.sin(s)*1.4;svg._bob=bob;const bg=svg.querySelector('.lbob');if(bg)bg.setAttribute('transform',`translate(0 ${bob.toFixed(2)})`);
  const lg=svg.querySelectorAll('.lleg');if(lg.length){/* the right leg mirrors the left */const a0=Math.sin(s-.9)*6+Math.sin(s*.53)*2,a1=-a0;
    lg[0].setAttribute('transform',`rotate(${a0.toFixed(1)} 21 44)`);lg[1].setAttribute('transform',`rotate(${a1.toFixed(1)} 27 44)`)}}
/* music level: the character's outline ripples and swells with what is playing */
let MUSL=0;const musE=()=>{let l=0;try{if(R.playing&&R.ac&&R.nodeLevel)l=R.nodeLevel('master')}catch(e){}MUSL=l>MUSL?MUSL+(l-MUSL)*.5:MUSL*.92;return Math.min(1.1,MUSL*1.4)};
/* the lesson character's face: a flash after something happens, sleepy when a task has waited long, else the script's face, else its idle eyes */
const FACE={base:null,flash:null,until:0};let LASTACT=performance.now();
addEventListener('pointerdown',()=>{LASTACT=performance.now()},{capture:true,passive:true});
const flashFace=(ex,ms=1500)=>{FACE.flash=ex;FACE.until=performance.now()+ms};
function autoFace(t){t=(t||'').replace(/<[^>]+>/g,'').trim();if(/^(Nice|Great|Perfect|Well done|Yes|Lovely|Brilliant|Excellent|That’s it|Done|Paused!)/.test(t))return'happy';if(/^Wow/.test(t))return'surprised';if(/\?$/.test(t))return'squint';if(/!/.test(t))return'cute';return null}
function faceNow(now){if(FACE.flash&&now<FACE.until)return FACE.flash;if(RUN&&RUN.wait==='task'&&now-LASTACT>25000)return now-LASTACT>45000?'blank':'sleepy';return FACE.base}
function faceTick(now){const v=ov.querySelector('.lsoot');if(!v||!v._c)return;const fx=faceNow(now)||null;if(v._fx===fx)return;v._fx=fx;const le=v.querySelector('.leyes');if(le)le.innerHTML=eyesSVG(v._c,fx)}
function lessonChar(){const v=ov.querySelector('.lsoot');if(v)mountChar(v,curChar())}lessonChar();
(function loop(now){if(!ov.hidden){arrows();place();look(now||0);wobble(now||0);if(!ov.querySelector('.lbub').hidden){faceTick(now||0);animChar(ov.querySelector('.lsoot'),now||0,musE(),eyes.x,eyes.y)}}requestAnimationFrame(loop)})();
const bub=(o)=>{LY.bub=o;drawL()},upd=o=>{if(LY.bub){Object.assign(LY.bub,o);drawL()}};

/* ---------- engine ---------- */
let RUN=null,SNAP=null,SANDBOX=null;const ABORT={};
/* while a lesson runs the page takes no browser gestures (scroll, pinch, double-tap zoom, selection, callouts) */
const lg=()=>document.body.classList.toggle('lgate',!!RUN);
const live=me=>{if(RUN!==me)throw ABORT};
async function waitFor(f,ms=4000){const t=Date.now();while(Date.now()-t<ms){try{if(f())return true}catch(e){}await sleep(60)}return false}
const closeLib=async()=>{const x=$('#libp .libx');if(document.body.classList.contains('libo')&&x){x.click();await waitFor(()=>!document.body.classList.contains('libo'),800)}};
async function toMain(){await closeLib();for(let k=0;k<6;k++){if(ctl()&&ctl().isOpen())ctl().closeCtl();const ed=!$('#ed').hidden||!$('#bed').hidden||!$('#mst').hidden;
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
/* during a lesson only what it asks for can be touched: the highlighted targets (and controller keys or pads), the task's own targets and the lesson's bubble and bar. Clicks the lesson makes itself are not trusted events and pass. A blocked tap during a task counts as a mistake */
const has=(x,t)=>x&&typeof x.contains==='function'&&x.contains(t);
/* a press that was allowed keeps its own lift and cancel (they can be aimed at whatever captured the pointer, not the target) */
const OKP=new Set();let okMouse=false;
function gate(e){if(!GATE&&!RUN){OKP.clear();okMouse=false;return}if(!e.isTrusted)return;const t=e.target,ty=e.type;
  if(ty==='pointercancel'){OKP.delete(e.pointerId);return}
  if(ty==='pointerup'&&OKP.has(e.pointerId)){OKP.delete(e.pointerId);return}
  if(ty==='mouseup'&&okMouse){okMouse=false;return}
  if(RUN&&/^(wheel|keydown|keyup|gesturestart|gesturechange|gestureend)$/.test(ty)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();return}
  /* one finger at a time: a second finger (pinch or two-finger zoom) is never allowed */
  if(RUN&&(ty==='pointerdown'&&OKP.size||ty==='touchstart'&&e.touches&&e.touches.length>1)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();return}
  const ok=()=>{if(ty==='pointerdown')OKP.add(e.pointerId);if(ty==='mousedown')okMouse=true};
  if(t.closest&&t.closest('#lrn .lbub,#lrn .lhud,#lrn .lend')){ok();return}
  if(GATE&&GATE.els().some(x=>has(x,t))){if(ty==='pointerdown')GATE.hit=true;ok();return}
  /* highlights only take taps while a task waits for them (not while the lesson is just explaining); a drum-step task opens the whole step row, so a near miss still lands */
  if(RUN&&RUN.wait==='task'&&(LY.all||[]).some(x=>has(/^step:/.test(x.e)?document.getElementById('drow'):tEl(x.e),t))){ok();return}
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(GATE&&ty==='pointerdown')GATE.miss()}
['pointerdown','pointerup','pointercancel','click','dblclick','touchstart','touchend','mousedown','mouseup','wheel','contextmenu','keydown','keyup','gesturestart','gesturechange','gestureend'].forEach(t=>addEventListener(t,gate,{capture:true,passive:false}));
/* where the player is in the bar, in 16ths, as heard (output latency taken off) */
const pos16=()=>{const ac=R.ac;if(!R.playing||!ac||R.songT0==null)return null;const t=ac.currentTime-(ac.outputLatency||0)-R.songT0;return((t*R.S.bpm/15)%16+16)%16};
/* tempo cue: in a timed tapping task the pad to tap fills amber on the beat it is expected next (every remaining beat when the order is free), and the other pads flash softly whenever their sound plays */
function cue(next){let raf=0;
  const D=R.DRUMS||[],padOf=key=>{const d=D.find(x=>x.id===key);if(!d)return null;const ic=[...document.querySelectorAll('#ctl .pad .pic')].find(x=>x.title===d.n);return ic&&ic.closest('.pad')};
  const kit=()=>{const n=R.S.nodes.find(n=>n.type==='drums'&&n.kit);return n&&n.kit};
  const loop=()=>{raf=requestAnimationFrame(loop);const p=pos16(),K=kit(),want={};next().filter(m=>m.t==='drum'&&m.at!=null).forEach(m=>(want[m.key]=want[m.key]||new Set()).add(m.at));
    D.forEach(d=>{const el=padOf(d.id);if(!el)return;let c=false,b=false;
      if(p!=null){const W=want[d.id];if(W)c=[...W].some(a=>((p-a)%16+16)%16<1.2);
        const tr=K&&K[d.id];if(tr&&tr.steps&&!tr.mute){const per=(tr.res||16)/16,s=Math.floor(p)*per;b=!!tr.steps[s]&&p-Math.floor(p)<.85}}
      let rd=0;if(p!=null&&want[d.id]&&!c)rd=Math.max(0,...[...want[d.id]].map(a=>{const t=((a-p)%16+16)%16;return t<=4?1-t/4:0}));
      el.classList.toggle('lcue',c);el.classList.toggle('lbeat',b&&!c&&!rd);el.classList.toggle('lprep',rd>0);el.style.setProperty('--rdy',rd.toFixed(2))});
    const bt=document.querySelector('#lrn .lbeats');if(bt){const st=+bt.dataset.st,n=bt.children.length,cur=p==null?-1:Math.floor(p/st)%n;[...bt.children].forEach((x,j)=>x.classList.toggle('now',j===cur))}};
  loop();return()=>{cancelAnimationFrame(raf);document.querySelectorAll('#ctl .lcue,#ctl .lbeat,#ctl .lprep').forEach(e=>{e.classList.remove('lcue','lbeat','lprep');e.style.removeProperty('--rdy')})}}
/* a count along the bar for timed tasks: 1 2 3 4 (or 1 & 2 & … for eighths), the beats to tap marked, the current one lit */
function beatsHTML(seq){const at=seq.filter(m=>m.at!=null).map(m=>m.at);if(!at.length)return'';const st=at.every(a=>a%4===0)?4:2,n=16/st,T=new Set(at.map(a=>Math.round(a/st)));return`<span class="lbeats" data-st="${st}">${Array.from({length:n},(_,j)=>`<i class="${T.has(j)?'t':''}">${st===4?j+1:j%2?'&amp;':j/2+1}</i>`).join('')}</span>`}
function evMatch(m,d,tol=1){if(!Object.entries(m).every(([k,v])=>k==='at'||d[k]===v))return false;if(m.at==null)return true;const p=pos16();if(p==null)return false;const x=Math.abs(p-m.at);return Math.min(x,16-x)<=tol}
/* wait for a blocking step: resolves {skip} on success or skip; shows hints over time and after mistakes */
function block(me,st,setup){return new Promise((res,rej)=>{let done=false,miss=0,idle=0,t0=Date.now();const cleanup=[],G={};
  me.wait='task';const end=()=>{done=true;me.wait=null;cleanup.forEach(f=>f());if(GATE&&GATE.own===G)GATE=null};
  const fin=skip=>{if(done)return;end();flashFace(skip?'surprised':'happy',1300);res({skip})};
  const mistake=()=>{flashFace('skeptical');miss++;me.miss++;const b=ov.querySelector('.lbub');b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');levels()};
  const levels=()=>{if(!LY.bub)bub({text:''});if(st.hint&&(miss>=1||idle>=1)&&!LY.bub.hinted){LY.bub.hinted=1;LY.bub.text+=`<p class="lhint">${st.hint}</p>`}
    if((miss>=2||idle>=2)&&(st.el||st.show))upd({show:true});drawL()};
  const tick=setInterval(()=>{if(done)return;if(RUN!==me){end();rej(ABORT);return}const k=Math.floor((Date.now()-t0)/12000);if(k>idle&&k<=3){idle=k;levels()}},200);cleanup.push(()=>clearInterval(tick));
  me.skipNow=()=>{me.skips++;try{st.solve&&st.solve(R)}catch(e){}fin(true)};
  me.showMe=()=>{const g=st.show||{g:st.do==='demand'?'tap':'tap',el:list(st.el)[0]};LY.ges.push(g);drawL();setTimeout(()=>{LY.ges=LY.ges.filter(x=>x!==g);drawL()},3200)};
  setup({fin,mistake,cleanup,me,G})})}
async function step(me,st,fast){live(me);
  switch(st.do){
    case'navigate':await nav(st.to);break;
    case'talk':if(fast)break;FACE.base=st.face||autoFace(st.text);bub({text:st.text,at:st.at,next:!!st.next});if(st.next)await new Promise((res,rej)=>{me.next=v=>{me.wait=null;res(v)};me.wait='next';const t=setInterval(()=>{if(RUN!==me){clearInterval(t);rej(ABORT)}},200)});break;
    case'highlight':if(list(st.el).some(n=>CLIP.test(n)))penOn();if(!fast){list(st.el).forEach(n=>{const e=tEl(n);if(e&&!e.virtual&&e.scrollIntoView){const r=e.getBoundingClientRect();if(r.bottom>innerHeight||r.top<0||r.right>innerWidth||r.left<0)e.scrollIntoView({block:'nearest',inline:'nearest'})}});LY.hl.push(st);drawL()}break;
    case'keys':if(!fast){LY.keys.push(...list(st.ms).map(m=>'ctl.key:'+m));drawL()}break;
    case'pads':if(!fast){LY.keys=list(st.is).map(i=>'ctl.pad:'+i);drawL()}break;
    case'gesture':if(!fast&&!/^d?tap$/.test(st.g)){LY.ges.push(st);drawL()}break;
    case'transport':st.play?R.start():R.stop();break;
    case'set':st.fn(R);break;
    case'clear':clearL(st.what||'all');break;
    case'wait':if(!fast)await sleep(st.ms||(st.bars||1)*4*60000/R.S.bpm);break;
    case'sound':if(!fast){await sleep(150);await playNotes(st)}break;
    case'quiz':{if(fast)break;FACE.base=st.face||'squint';let Q=null,qs=st.q,opts=st.o,ans=st.a;if(st.ear){const E=R.EAR()[st.ear];Q=E.gen();qs=E.q;opts=E.o;ans=Q.a}
      const play=Q?()=>R.earPlay(Q.seq):null;
      bub({text:`<p class="lq">${qs}</p>`+(play?'<button class="lplayq">▶ Play</button>':'')+`<div class="lopts">${opts.map((o,j)=>`<button data-qo="${j}">${o}</button>`).join('')}</div>`,at:st.at});
      if(play)setTimeout(play,350);
      const r=await block(me,{...st,hint:st.hint||(play?'Tap Play to hear it again.':null)},({fin,mistake,cleanup})=>{
        const h=e=>{const b=e.target.closest('.lbub button');if(!b)return;if(b.classList.contains('lplayq')){play&&play();return}if(b.dataset.qo==null||b.disabled)return;
          const j=+b.dataset.qo;if(j===ans){b.classList.add('ok');ov.querySelectorAll('[data-qo]').forEach(x=>x.disabled=true);setTimeout(()=>fin(false),750)}
          else{b.classList.add('no');b.disabled=true;LY.bub.text=LY.bub.text.replace(`data-qo="${j}"`,`data-qo="${j}" class="no" disabled`);mistake()}};
        ov.addEventListener('click',h);cleanup.push(()=>ov.removeEventListener('click',h))});
      if(r.skip)toast('Skipped');break}
    case'demand':case'check':case'listen':{
      if(fast){if(st.solve)st.solve(R);else if(st.do==='listen')st.seq.forEach(m=>R.emit(m.t,m));const cond=st.until||st.test;if(cond&&!(await waitFor(()=>cond(R),3000)))throw new Error(`step ${me.i+1} (${st.do}) did not pass after its solve`);await sleep(250);break}
      const r=await block(me,st,({fin,mistake,cleanup,G})=>{
        const cond=st.until||st.test;if(cond){const f=()=>{try{if(cond(R))fin(false)}catch(e){}};const t=setInterval(f,150);cleanup.push(()=>clearInterval(t));addEventListener('reger',f);cleanup.push(()=>removeEventListener('reger',f))}
        if(st.do==='demand'){GATE={own:G,els:()=>list(st.el).map(tEl).concat(list(st.allow).map(tEl)),miss:mistake,hit:false};
          if(!cond){const up=e=>{if(GATE&&GATE.els().some(x=>x&&x.contains(e.target)))setTimeout(()=>fin(false),0)};addEventListener('click',up,true);cleanup.push(()=>removeEventListener('click',up,true))}}
        if(st.do==='listen'){let k=0;const n=st.seq.length,types=new Set(st.seq.map(m=>m.t)),got=new Set(),tol=st.tol??1;
          if(st.seq.some(m=>m.at!=null))cleanup.push(cue(()=>st.order==='any'?st.seq.filter((m,j)=>!got.has(j)):[st.seq[k]].filter(Boolean)));
          upd({cnt:beatsHTML(st.seq)+`<span class="ldots">${st.seq.map(()=>'<i></i>').join('')}</span>`,rep:st.replay?()=>playNotes(st.replay):null});
          const dots=()=>ov.querySelectorAll('.ldots i').forEach((d,j)=>d.classList.toggle('on',j<k));
          const f=e=>{const d=e.detail;if(!types.has(d.t))return;
            if(st.order==='any'){const j=st.seq.findIndex((m,j)=>!got.has(j)&&evMatch(m,d,tol));if(j>=0){got.add(j);k=got.size;dots();if(k>=n)setTimeout(()=>fin(false),250)}else if(!st.seq.some(m=>evMatch(m,d,tol)))mistake();return}
            if(evMatch(st.seq[k],d,tol)){k++;dots();if(k>=n)setTimeout(()=>fin(false),250)}else{mistake();if(st.strict){k=0;dots()}}};
          addEventListener('reger',f);cleanup.push(()=>removeEventListener('reger',f))}});
      if(r.skip)toast('Skipped');break}}
  live(me);if(BLOCK(st)&&!st.keep&&!fast)clearL()}
const toast=t=>R.toast&&R.toast(t);
async function playNotes(o){const d=o.dur||.5,seq=o.notes.map(m=>[[].concat(m),d]);R.earPlay(seq);await sleep(seq.length*d*1000+250)}
/* a lesson starts from the app's own view: zoom, tabs and other remembered view choices go back to their defaults (leave() restores the user's) */
function freshView(){const S=R.S;S.zoom=24;S.tab='pat';S.lin=true;S.lane='vel';delete S.rz;if(S.ctl){['tab','lay','kpg','full'].forEach(k=>delete S.ctl[k]);S.ctl.oct=3;S.ctl.bank=0}}
async function loadProj(id){await toMain();const p=PROJ[id]||PROJ.empty;R.loadPreset(p.make(),p.n);freshView();await sleep(200)}
function enter(){voiceBtn();try{if(!R.ac&&!VAC)VAC=new (window.AudioContext||window.webkitAudioContext)();VAC&&VAC.state!=='running'&&VAC.resume()}catch(e){}if(SNAP)return;R.pjFlush();SNAP={data:R.capturePreset(),all:clone(R.S)};R.setLearn(true);ov.hidden=false}
async function leave(){RUN=null;lg();GATE=null;SANDBOX=null;clearL();ov.querySelector('.lend').hidden=true;ov.hidden=true;if(!SNAP)return;await toMain();const s=SNAP;SNAP=null;R.setLearn(false);R.loadPreset(s.data);const keep=new Set(Object.keys(s.data));Object.keys(R.S).forEach(k=>{if(!keep.has(k)&&!(k in s.all))delete R.S[k]});Object.keys(s.all).forEach(k=>{if(!keep.has(k))R.S[k]=s.all[k]});
  document.body.classList.toggle('penon',!!R.S.pen);$$('.bbar .pen').forEach(b=>{b.classList.toggle('on',!!R.S.pen);b.setAttribute('aria-pressed',!!R.S.pen)});await closeLib();R.save()}
async function runNode(ci,ni,from=0,opt={}){const c=CH[ci],node=c.nodes[ni];enter();FACE.base=FACE.flash=null;$('#lrs').hidden=true;const me={ci,ni,miss:opt.miss||0,skips:opt.skips||0,fast:!!opt.fast,from};RUN=me;lg();SANDBOX=null;
  ov.querySelector('.lend').hidden=true;ov.classList.remove('sandbox');clearL();ov.querySelector('.lht b').textContent=`${ni+1} · ${node.n}`;P.last=node.id;saveP();
  try{await loadProj(node.proj);for(let i=0;i<node.steps.length;i++){me.i=i;hud(me,node);await step(me,node.steps[i],opt.fast||i<from)}}
  catch(e){if(e===ABORT)return{abort:1};console.error(e);RUN=null;lg();throw e}
  RUN=null;lg();clearL();const stars=me.skips?1:me.miss===0?3:me.miss<=3?2:1;if(!opt.fast){P.done[node.id]=Math.max(P.done[node.id]||0,stars);saveP();endCard(ci,ni,stars,me)}return{stars,miss:me.miss,skips:me.skips}}
/* lesson pages: each ends at a step that waits for the user */
const pageStarts=node=>{const S=[0];node.steps.forEach((st,i)=>{if(BLOCK(st)&&i<node.steps.length-1)S.push(i+1)});return S};
function stepBack(){const me=RUN;if(!me)return;const node=CH[me.ci].nodes[me.ni],S=pageStarts(node);let k=S.filter(x=>x<=me.i).length-1;if(k<=0)return;
  runNode(me.ci,me.ni,S[k-1],{miss:me.miss,skips:me.skips}).catch(()=>{})}
function stepFwd(){const me=RUN;if(!me)return;if(TY)TY.finish();if(me.wait==='next'&&me.next){const f=me.next;me.next=null;f()}else if(me.wait==='task'&&me.skipNow)me.skipNow()}
function arrows(){const b=ov.querySelector('.lbub'),me=RUN,pv=b.querySelector('.lprev'),fw=b.querySelector('.lfwd');
  const node=me&&CH[me.ci].nodes[me.ni],k=me?pageStarts(node).filter(x=>x<=me.i).length-1:0;pv.hidden=!me||k<=0;fw.hidden=!me||!me.wait;fw.classList.toggle('skip',!!me&&me.wait==='task');ov.querySelector('.lbub').classList.toggle('task',!!me&&me.wait==='task')}
function hud(me,node){const n=node.steps.length;ov.querySelector('.lbar i').style.width=Math.round((me.i)/n*100)+'%';const st=node.steps[me.i];
  ov.querySelector('.linfo').textContent=P.info?`${node.id} · step ${me.i+1}/${n} · ${st.do}`:'';ov.querySelector('.linfo').hidden=!P.info}
function endCard(ci,ni,stars,me){const c=CH[ci],last=ni>=c.nodes.length-1,e=ov.querySelector('.lend'),tp=topicOf(c,ni),ntp=!last&&tp&&topicOf(c,ni+1)!==tp;ov.querySelector('.lbar i').style.width='100%';
  e.innerHTML=`<div class="lec"><h3>${last?'Chapter complete!':ntp?'Topic complete!':'Lesson complete!'}</h3><p>${ntp?esc(tp.n):esc(c.nodes[ni].n)}</p><div class="lstars">${[0,1,2].map(i=>`<i class="${i<stars?'on':''}" style="animation-delay:${.15+i*.18}s">${I.star}</i>`).join('')}</div>
  <p class="lsub">${me.skips?`${me.skips} skipped`:me.miss?`${me.miss} mistake${me.miss>1?'s':''}`:'No mistakes'}</p><div class="lebtn"><button class="lmap">Map</button>${!last?`<button class="lgo">${ntp?'Next: '+esc(topicOf(c,ni+1).n):'Next lesson'}</button>`:ci<CH.length-1?'<button class="lgo">Next chapter</button>':''}</div></div>`;e.hidden=false}
ov.addEventListener('click',async e=>{if(TY&&e.target.closest('#lrn .lbub')&&!e.target.closest('.larr')){TY.finish();return}const b=e.target.closest('button');if(!b)return;if(b.classList.contains('lvo')){P.voice=!VOICE.on;saveP();voiceBtn();return}
  if(b.classList.contains('lfwd')){stepFwd()}
  else if(b.classList.contains('lprev')){stepBack()}
  else if(b.classList.contains('lshow')){RUN&&RUN.showMe&&RUN.showMe()}
  else if(b.classList.contains('lrep')){LY.bub&&LY.bub.rep&&LY.bub.rep()}
    else if(b.classList.contains('lxb')){const c=RUN||SANDBOX;await leave();if(c&&c.ci!=null)openLearn(c.ci);else if(c&&c.tool)R.openMst()}
  else if(b.classList.contains('lmap')){const ci=CH.findIndex(c=>c.nodes.some(n=>n.id===P.last));await leave();openLearn(ci)}
  else if(b.classList.contains('lgo')){const x=ALLN.find(x=>x.n.id===P.last),y=ALLN[ALLN.indexOf(x)+1];if(y)runNode(y.ci,y.ni)}});

/* ---------- Learn screen: chapter cards and saga maps ---------- */
const scr=document.createElement('section');scr.id='lrs';scr.hidden=true;scr.setAttribute('aria-label','Learn');
scr.innerHTML=`<div class="sheet"><div class="edh"><span style="width:44px"></span><h2>Learn<small>Lessons</small></h2><span style="width:44px"></span></div><div id="lrbody"></div></div>
<div class="bbar" role="toolbar" aria-label="Screen"><button class="bcl" id="lrClose" aria-label="Close">${I.x}</button><button class="lback" aria-label="All chapters">${I.back}<span>All chapters</span></button></div>`;document.body.append(scr);
let mapCi=null;
function cardsHTML(){return CH.map((c,ci)=>{const open=chOpen(ci),n=c.nodes.length,d=c.nodes.filter(x=>P.done[x.id]).length,st=c.nodes.reduce((a,x)=>a+(P.done[x.id]||0),0);
  return`<div class="lcard${open?'':' locked'}" data-ci="${ci}" role="button" tabindex="0" aria-label="${esc(c.n)}${open?'':', locked'}"><span class="lci">${I[c.ic]||I.book}</span><div class="lcb"><b>${esc(c.n)}</b><p>${esc(c.d)}</p>
  <div class="lprog"><i class="lbar"><i style="width:${d/n*100}%"></i></i><span>${d}/${n}</span><span class="lsc">${I.star}${st}/${n*3}</span></div></div>
  ${open?`<button class="lplay" data-play="${ci}" aria-label="${d?'Continue':'Start'} ${esc(c.n)}">${I.play}</button>`:`<span class="llk">${I.lock}</span>`}</div>`}).join('')}
function mapHTML(ci){const c=CH[ci],cur=resumeIdx(ci),H=150,TH=150;let y=70;const pts=[],tps=[];
  c.nodes.forEach((n,i)=>{const tp=topicOf(c,i);if(tp&&(i===0||topicOf(c,i-1)!==tp)){tps.push({tp,i,y:y-40});y+=TH}pts.push({x:50+Math.sin(i*1.15)*26,y});y+=H});const h=y-H+90;
  const d=pts.map((p,i)=>i?`C ${pts[i-1].x} ${pts[i-1].y+(p.y-pts[i-1].y)/2} ${p.x} ${p.y-(p.y-pts[i-1].y)/2} ${p.x} ${p.y}`:`M ${p.x} ${p.y}`).join(' ');
  const tcard=({tp,i,y})=>{const L=c.nodes.filter(n=>n.tp===c.nodes[i].tp),dn=L.filter(n=>P.done[n.id]).length,st=L.reduce((a,n)=>a+(P.done[n.id]||0),0),open=nOpen(ci,i);
    return`<div class="ltop${open?'':' locked'}${dn===L.length?' done':''}" style="top:${y}px"><span class="lci">${I[tp.ic]||I.book}</span><div class="lcb"><b>${esc(tp.n)}</b><p>${esc(tp.d)}</p>
    <div class="lprog"><i class="lbar"><i style="width:${dn/L.length*100}%"></i></i><span>${dn}/${L.length}</span><span class="lsc">${I.star}${st}/${L.length*3}</span></div></div>${open?'':`<span class="llk">${I.lock}</span>`}</div>`};
  return`<h3 class="lmt">${esc(c.n)}</h3><div class="lmap" style="height:${h}px">
  <svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" vector-effect="non-scaling-stroke"/></svg>${tps.map(tcard).join('')}
  ${c.nodes.map((n,i)=>{const s=P.done[n.id]||0,open=nOpen(ci,i);return`<div class="lnode${s?' done':''}${open?'':' locked'}${i===cur&&open?' cur':''}" style="left:${pts[i].x}%;top:${pts[i].y}px"><button data-ni="${i}" aria-label="Lesson ${i+1}: ${esc(n.n)}${s?`, ${s} stars`:''}${open?'':', locked'}">${open?i+1:I.lock}</button>
  <div class="lns">${[0,1,2].map(k=>`<i class="${k<s?'on':''}">${I.star}</i>`).join('')}</div><span>${esc(n.n)}</span></div>`}).join('')}</div>`}
function renderL(){const b=$('#lrbody');scr.querySelector('.bbar .lback').classList.toggle('on',mapCi!=null);b.innerHTML=mapCi==null?cardsHTML():mapHTML(mapCi);if(mapCi!=null){const c=b.querySelector('.lnode.cur');if(c)setTimeout(()=>c.scrollIntoView({block:'center',behavior:'smooth'}),60)}}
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
  case'sound':return'plays '+list(st.notes).join(' ');case'quiz':return st.ear?`ear training: ${st.ear}`:`“${s(st.q)}”`;case'check':return'checks the result';case'wait':return st.ms?st.ms+' ms':st.bars+' bars';case'set':return'changes the app';default:return''}};
function toolHTML(){return`<h3 class="sh">Teaching tool</h3><div id="ltool">
  <div class="row ltr"><button class="ld" data-lt="all" aria-pressed="${!!P.all}">Unlock all lessons</button><button class="ld" data-lt="info" aria-pressed="${!!P.info}">Show step info</button><button class="ld" data-lt="reset">Reset progress</button></div>
  <h4>Lesson projects</h4><p class="note">Built into the app and never listed with your projects. Opening one keeps your canvas safe: it comes back when you leave.</p>
  ${Object.entries(PROJ).map(([k,p])=>`<div class="ltp"><div><b>${esc(p.n)}</b><small>${k}</small><p>${esc(p.d)}</p></div><button class="ld" data-lp="${k}">Open</button></div>`).join('')}
  <h4>Characters</h4><p class="note">Make lesson characters: one shared body, a head shaped by a wave, your colours and eyes.</p><button class="ld" data-lt="chars">Open character maker</button>
  <h4>Chapters</h4><button class="ld" data-lt="test">Run every lesson automatically</button><div id="ltres"></div>
  ${CH.map((c,ci)=>`<details class="ltc"><summary><b>${esc(c.n)}</b> <small>${c.id} · ${c.nodes.length} lessons</small></summary>${c.nodes.map((n,ni)=>`${c.topics&&(ni===0||c.nodes[ni-1].tp!==n.tp)?`<h5 class="ltt">${esc(c.topics[n.tp].n)}</h5>`:''}<details class="ltn"><summary>${ni+1}. ${esc(n.n)} <small>${n.id} · ${PROJ[n.proj]?PROJ[n.proj].n:n.proj} · ${n.steps.length} steps${P.done[n.id]?` · ${P.done[n.id]}★`:''}</small></summary>
  <button class="ld" data-run="${ci}.${ni}.0">${I.play} Play lesson</button><ol>${n.steps.map((st,i)=>`<li><code>${st.do}</code><span>${stepTxt(st)}</span><button class="ld" data-run="${ci}.${ni}.${i}" aria-label="Start at step ${i+1}">From here</button></li>`).join('')}</ol></details>`).join('')}</details>`).join('')}</div>`}
function mountTool(){const mb=$('#mbody');if(!mb||$('#ltool'))return;mb.insertAdjacentHTML('beforeend',toolHTML())}
new MutationObserver(()=>{if(!$('#mst').hidden)setTimeout(mountTool,0)}).observe($('#mst'),{attributes:true,attributeFilter:['hidden']});
$('#mst').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!b.closest('#ltool'))return;
  if(b.dataset.lt==='all'||b.dataset.lt==='info'){const k=b.dataset.lt;P[k]=!P[k];saveP();b.setAttribute('aria-pressed',P[k]);return}
  if(b.dataset.lt==='chars'){openCM();return}
  if(b.dataset.lt==='reset'){if(b.dataset.sure){P.done={};P.last=null;saveP();b.textContent='Progress reset';delete b.dataset.sure;$('#ltool').outerHTML=toolHTML();return}b.dataset.sure=1;b.textContent='Tap again to reset';return}
  if(b.dataset.lp){$('#mst').hidden=true;enter();RUN=null;lg();SANDBOX={tool:1};clearL();ov.classList.add('sandbox');ov.querySelector('.lht b').textContent='Project · '+PROJ[b.dataset.lp].n;ov.querySelector('.lbar i').style.width='0';ov.querySelector('.linfo').textContent='';await loadProj(b.dataset.lp);return}
  if(b.dataset.run){const[ci,ni,i]=b.dataset.run.split('.').map(Number);$('#mst').hidden=true;runNode(ci,ni,i);return}
  if(b.dataset.lt==='test'){$('#mst').hidden=true;const out=[];for(const x of ALLN){let r;try{r=await runNode(x.ci,x.ni,0,{fast:true});r=r&&!r.abort?'pass':'stopped'}catch(err){r='fail: '+err.message}out.push([x.n.id,x.n.n,r]);}
    await leave();R.openMst();await sleep(50);mountTool();$('#ltres').innerHTML=`<ul class="ltr2">${out.map(([id,n,r])=>`<li class="${r==='pass'?'ok':'no'}"><code>${id}</code> ${esc(n)}: ${esc(r)}</li>`).join('')}</ul>`;$('#ltres').scrollIntoView({block:'center'})}});

/* ---------- character maker (teaching tool) ---------- */
const CS=[['Name','text','n'],
  ['Wave','wave','wave.type',Object.entries(WN).map(([k,n])=>[k,n.replace(' U',' u').replace(' D',' d')])],
  ['Repeats','range','wave.lobes',0,80,1],['Depth','range','wave.amp',0,.5,.05],['Circle size','range','wave.size',.6,1.4,.05],['Travel','range','wave.speed',-3,3,.1],
  ['Shape color','color','head'],['Body color','seg','bodySame',[[true,'Same as shape'],[false,'Own color']]],['','color','body',c=>!c.bodySame],['Leg spacing','range','legGap',.3,2.2,.05,c=>c.legs!==false],['Outline','toggle','outline'],
  ['Idle eyes','seg','eyes.style',EXN],
  ['Eye size','range','eyes.size',.6,1.6,.05],['Spacing','range','eyes.gap',.6,1.6,.05],['Height','range','eyes.y',-1,1,.05],['Pupils','range','eyes.pupil',.3,.8,.05],['Blush','toggle','blush']];
const VS=[['Talk pitch','range','pitch',.5,2,.05],
  ['Voice LFO','seg','vlfo.shape',[['Off','Off'],['Sine','Sine'],['Triangle','Triangle'],['Saw Up','Saw up'],['Saw Down','Saw down'],['Square','Square'],['Random','Random'],['Wander','Wander']]],
  ['LFO rate','range','vlfo.rate',.1,20,.1,c=>c.vlfo.shape!=='Off'],['LFO depth','range','vlfo.depth',0,12,.1,c=>c.vlfo.shape!=='Off']];
const SW=['#0d0b0f','#ff6a3d','#ffc23d','#a8d84a','#3aa860','#4fb3c9','#5b7cfa','#a46be8','#f07aa8','#e9e4da','#8fa3b8','#7a4b2a'];
const gp=(o,p)=>p.split('.').reduce((a,k)=>a&&a[k],o),spth=(o,p,v)=>{const k=p.split('.'),l=k.pop();k.reduce((a,x)=>a[x],o)[l]=v};
let EDIT=null,CMraf=0,ptr={x:0,y:0};
const cm=document.createElement('section');cm.id='lcm';cm.hidden=true;cm.setAttribute('aria-label','Character maker');
cm.innerHTML=`<div class="sheet"><div class="edh"><span style="width:44px"></span><h2>Characters<small>Maker</small></h2><span style="width:44px"></span></div>
<div class="lcmtop"><div class="lcmcv"><svg class="lcmpv" aria-label="Character canvas"></svg><svg class="lcmov" aria-hidden="true"></svg><div class="lzm"><button data-z="-1" aria-label="Zoom out">−</button><button data-z="0" class="lzv">100%</button><button data-z="1" aria-label="Zoom in">+</button></div></div><div class="lvoice"><h4>Voice</h4><button class="ld" data-cm="talk">Talk</button><div class="lvox"></div></div><p class="lhint2">Drag a part to move it. Pinch or scroll to zoom, drag the background to pan.</p>
<div class="lparts"><div class="lseg lpsel"></div><div class="lpt"><label>Size<input type="range" data-pt="s" min=".4" max="2" step=".05"></label><button class="ld" data-cm="preset">Reset part</button></div></div></div>
<h4>Characters</h4><div class="lcml"></div><div class="row ltr"><button class="ld" data-cm="json">Copy JSON</button><button class="ld" data-cm="jsonall">Copy all as JSON</button></div><div class="ljson" hidden><textarea readonly rows="8" aria-label="Character JSON"></textarea><p class="note"></p></div>
<div class="lcmc"></div></div><div class="bbar" role="toolbar" aria-label="Screen"><button class="bcl" id="lcmClose" aria-label="Close">${I.x}</button></div>`;document.body.append(cm);
const ed=()=>CHS.list.find(c=>c.id===EDIT)||curChar();
function cmList(){const L=cm.querySelector('.lcml');L.innerHTML=CHS.list.map(c=>`<button class="lchip${c.id===EDIT?' on':''}" data-ch="${c.id}"><svg></svg><span>${esc(c.n)}</span></button>`).join('');
  L.querySelectorAll('[data-ch]').forEach(b=>{const s=b.querySelector('svg'),c=CHS.list.find(x=>x.id===b.dataset.ch);mountChar(s,c);animChar(s,0,0,0,0)});}
const CDEF={pitch:1,legGap:1,'wave.size':1,'wave.irr':0,'wave.speed':1,'wave.rot':0};
function cmCtl(){const c=ed(),rows=L=>L.map(([lab,t,p,a,b,s,w])=>{if(typeof a==='function'&&!a(c)||w&&!w(c))return'';const v=gp(c,p)??CDEF[p];
  const row=h=>`<div class="lcr${lab?'':' lcrs'}"><label>${lab}</label>${h}</div>`;
  if(t==='text')return row(`<input type="text" data-p="${p}" value="${esc(v)}" maxlength="24">`);
  if(t==='wave')return row(`<div class="lseg">${a.map(([k,n])=>`<button data-p="${p}" data-v='${JSON.stringify(k)}' aria-pressed="${v===k}">${n}</button>`).join('')}</div><div class="lwed"><svg viewBox="0 0 240 96" aria-label="Wave preview"></svg><p class="note">The wave, wrapped around the circle ${Math.round(c.wave.lobes)} times. Travel moves it around the circle; below zero it goes the other way.</p></div>`);
  if(t==='seg')return row(`<div class="lseg">${a.map(([k,n])=>`<button data-p="${p}" data-v='${JSON.stringify(k)}' aria-pressed="${v===k}">${n}</button>`).join('')}</div>`);
  if(t==='range')return row(`<input type="range" data-p="${p}" min="${a}" max="${b}" step="${s}" value="${v}"><output>${+(+v).toFixed(2)}</output>`);
  if(t==='toggle')return row(`<button class="ld" data-p="${p}" data-tog aria-pressed="${v!==false&&!!v}">${v!==false&&v?'On':'Off'}</button>`);
  if(t==='color')return row(`<div class="lsw">${SW.map(h=>`<button data-p="${p}" data-v='"${h}"' style="background:${h}" aria-label="${h}" aria-pressed="${v===h}"></button>`).join('')}<input type="color" data-p="${p}" value="${v}"></div>`)}).join('');
  cm.querySelector('.lcmc').innerHTML=rows(CS);cm.querySelector('.lvox').innerHTML=rows(VS)}
let ZM=1,PX=0,PY=0,SEL='shape';
const PN={shape:'Shape',body:'Body',legs:'Legs',eyes:'Eyes',blush:'Blush'};
function setVB(){const w=60/ZM,h=72/ZM,vb=`${(24-w/2+PX).toFixed(2)} ${(28-h/2+PY).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`;cm.querySelectorAll('.lcmpv,.lcmov').forEach(v=>v.setAttribute('viewBox',vb));const z=cm.querySelector('.lzv');if(z)z.textContent=Math.round(ZM*100)+'%'}
function cmParts(){const c=ed(),ks=Object.keys(PN).filter(k=>cm.querySelector(`.lcmpv [data-part="${k}"]`));if(!ks.includes(SEL))SEL='shape';
  cm.querySelector('.lpsel').innerHTML=ks.map(k=>`<button data-sel="${k}" aria-pressed="${k===SEL}">${PN[k]}</button>`).join('');const p=PART(c,SEL);cm.querySelector('[data-pt=s]').value=p.s||1}
function cmPv(){const s=cm.querySelector('.lcmpv');mountChar(s,ed());setVB();cmParts();drawWed()}
const setPart=(k,o)=>{const c=ed();c.parts=c.parts||{};c.parts[k]=Object.assign(c.parts[k]||{},o);const g=cm.querySelector(`.lcmpv [data-part="${k}"]`);if(g)g.setAttribute('transform',ptf(c,k))};
const commitPart=()=>{saveC();const c=ed();if(c.id===CHS.active)lessonChar();clearTimeout(cmSet.t);cmSet.t=setTimeout(cmList,150)};
/* selection frame, handle and the base circle the wave surrounds */
function drawOv(){const o=cm.querySelector('.lcmov'),pv=cm.querySelector('.lcmpv'),c=ed(),g=pv.querySelector(`[data-part="${SEL}"]`);if(!g){o.innerHTML='';return}
  let b;try{b=g.getBBox()}catch(e){return}const P=[[b.x,b.y],[b.x+b.width,b.y],[b.x+b.width,b.y+b.height],[b.x,b.y+b.height]].map(q=>tpt(c,SEL,q[0],q[1])),top=tpt(c,SEL,b.x+b.width/2,b.y),hd=tpt(c,SEL,b.x+b.width/2,b.y-7/ZM*1.4),sw=.35/ZM;
  let circ='';if(SEL==='shape'){const ctr=tpt(c,'shape',CX,CY),rr=HR*(c.wave.size||1)*(PART(c,'shape').s||1)/(1+(c.wave.lobes?c.wave.amp:0)*.35);circ=`<circle cx="${ctr[0]}" cy="${ctr[1]}" r="${rr}" fill="none" stroke="#7fd1ff" stroke-width="${sw}" stroke-dasharray="${1.2/ZM} ${1/ZM}"/>`}
  o.innerHTML=`<g transform="translate(0 ${(pv._bob||0).toFixed(2)})">${circ}<polygon points="${P.map(q=>q.join(',')).join(' ')}" fill="none" stroke="#ffb02e" stroke-width="${sw}" stroke-dasharray="${1.5/ZM} ${1/ZM}"/></g>`}
/* wave preview: two periods */
function drawWed(){const v=cm.querySelector('.lwed svg');if(!v)return;const W=ed().wave,f=waveFn(W),y=w=>48-w*30;let d='';for(let i=0;i<=240;i+=2){d+=(i?'L':'M')+i+','+y(f(i/120*Math.PI*2)).toFixed(1)}
  v.innerHTML=`<rect x="0" y="0" width="120" height="96" fill="rgba(255,176,46,.06)"/><line x1="0" x2="240" y1="48" y2="48" stroke="#2a2f36" stroke-dasharray="3 3"/><text x="4" y="92" fill="#6b7280" font-size="9" font-family="monospace">circle</text><path d="${d}" fill="none" stroke="#ffb02e" stroke-width="2"/>`}
/* canvas gestures: drag parts, turn with the handle, pan, pinch and wheel zoom */
{const cv=()=>cm.querySelector('.lcmcv'),pts=new Map();let G=null;
  const upp=()=>(60/ZM)/cm.querySelector('.lcmpv').getBoundingClientRect().width;
  const toC=(x,y)=>{const r=cm.querySelector('.lcmpv').getBoundingClientRect(),w=60/ZM,h=72/ZM;return[24-w/2+PX+(x-r.left)/r.width*w,28-h/2+PY+(y-r.top)/r.height*h]};
  cm.addEventListener('pointerdown',e=>{if(!e.target.closest('.lcmcv')||e.target.closest('.lzm'))return;e.preventDefault();pts.set(e.pointerId,[e.clientX,e.clientY]);try{cv().setPointerCapture(e.pointerId)}catch(_){}
    if(pts.size===2){const[a,b]=[...pts.values()];G={pinch:1,d0:Math.hypot(a[0]-b[0],a[1]-b[1]),z0:ZM};return}
    const c=ed(),part=e.target.closest('.lcmpv [data-part]');
    if(part){SEL=part.dataset.part;cmParts();const p=PART(c,SEL);G={drag:1,x0:e.clientX,y0:e.clientY,px:p.x||0,py:p.y||0};return}
    G={pan:1,x0:e.clientX,y0:e.clientY,px:PX,py:PY}});
  cm.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId)||!G)return;pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(G.pinch&&pts.size===2){const[a,b]=[...pts.values()];ZM=Math.max(.5,Math.min(5,G.z0*Math.hypot(a[0]-b[0],a[1]-b[1])/G.d0));setVB();return}
    if(G.drag){const u=upp();setPart(SEL,{x:+(G.px+(e.clientX-G.x0)*u).toFixed(1),y:+(G.py+(e.clientY-G.y0)*u).toFixed(1)});G.moved=1;return}
    
    if(G.pan){const u=upp();PX=G.px-(e.clientX-G.x0)*u;PY=G.py-(e.clientY-G.y0)*u;setVB()}});
  const end=e=>{pts.delete(e.pointerId);if(G&&(G.drag||G.rot)&&G.moved)commitPart();if(pts.size<2&&G&&G.pinch)G=null;if(!pts.size)G=null};
  cm.addEventListener('pointerup',end);cm.addEventListener('pointercancel',end);
  cm.addEventListener('wheel',e=>{if(!e.target.closest('.lcmcv'))return;e.preventDefault();ZM=Math.max(.5,Math.min(5,ZM*Math.exp(-e.deltaY*.0015)));setVB()},{passive:false})}
function cmSet(p,v){const c=ed();spth(c,p,v);if(p==='head'&&c.bodySame)c.body=v;saveC();cmPv();if(c.id===CHS.active)lessonChar();clearTimeout(cmSet.t);cmSet.t=setTimeout(cmList,150)}
function openCM(){EDIT=CHS.active;ZM=1;PX=PY=0;SEL='shape';cm.hidden=false;cmList();cmCtl();cmPv();cancelAnimationFrame(CMraf);const s=cm.querySelector('.lcmpv');
  const f=now=>{if(cm.hidden)return;const r=s.getBoundingClientRect(),dx=ptr.x-(r.left+r.width/2),dy=ptr.y-(r.top+r.height*.35),d=Math.hypot(dx,dy)||1,k=Math.min(1,d/120);animChar(s,now,musE(),dx/d*k,dy/d*k);drawOv();CMraf=requestAnimationFrame(f)};CMraf=requestAnimationFrame(f)}
addEventListener('pointermove',e=>{ptr.x=e.clientX;ptr.y=e.clientY},{passive:true});
cm.addEventListener('input',e=>{const t=e.target;if(t.dataset.pt){setPart(SEL,{[t.dataset.pt]:+t.value});commitPart();return}const p=t.dataset.p;if(!p)return;let v=t.type==='range'?+t.value:t.value;if(t.type==='range'){const o=t.nextElementSibling;if(o)o.textContent=+(+v).toFixed(2)}
  cmSet(p,v);if(t.type==='color')cm.querySelectorAll(`.lsw [data-p="${p}"]`).forEach(b=>b.setAttribute('aria-pressed',JSON.parse(b.dataset.v)===v))});
cm.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='lcmClose'){cm.hidden=true;return}
  if(b.dataset.z!=null){const z=+b.dataset.z;if(!z){ZM=1;PX=PY=0}else ZM=Math.max(.5,Math.min(5,ZM*(z>0?1.25:.8)));setVB();return}
  if(b.dataset.sel){SEL=b.dataset.sel;cmParts();return}
  if(b.dataset.cm==='preset'){const c=ed();if(c.parts)delete c.parts[SEL];cmPv();commitPart();return}
  if(b.dataset.ch){EDIT=CHS.active=b.dataset.ch;saveC();lessonChar();cmList();cmCtl();cmPv();return}
  const k=b.dataset.cm;
  if(k==='json'||k==='jsonall'){const data=k==='json'?ed():CHS,txt=JSON.stringify(data,(k,v)=>typeof v==='number'?+v.toFixed(2):v,2),box=cm.querySelector('.ljson'),ta=box.querySelector('textarea'),note=box.querySelector('.note'),lab=b.textContent;
    ta.value=txt;box.hidden=false;const ok=()=>{note.textContent='Copied. Paste it into the chat to make it a default.';b.textContent='Copied';setTimeout(()=>{b.textContent=lab},1400)},
    fail=()=>{note.textContent='Copying is blocked here: select the text above and copy it.';ta.focus();ta.select()};
    try{navigator.clipboard.writeText(txt).then(ok,()=>{ta.focus();ta.select();try{document.execCommand('copy')?ok():fail()}catch(_){fail()}})}catch(_){fail()}return}
  if(k==='talk'){try{if(!R.ac&&!VAC)VAC=new (window.AudioContext||window.webkitAudioContext)();VAC&&VAC.resume()}catch(e){}const w='hello there, let us make some music';let i=0;const tk=setInterval(()=>{const ch=w[i++];if(ch==null){clearInterval(tk);return}if(/[a-z]/.test(ch)&&i%2)blip(ch)},40);return}
  const p=b.dataset.p;if(!p)return;
  if(b.hasAttribute('data-tog')){const v=!(gp(ed(),p)!==false&&!!gp(ed(),p));cmSet(p,v);if(p==='legs'){cmCtl();return}b.setAttribute('aria-pressed',v);b.textContent=v?'On':'Off';return}
  const v=JSON.parse(b.dataset.v);cmSet(p,v);if(p==='bodySame'||p==='eyes.style'||p==='vlfo.shape'){cmCtl();cmPv();return}if(p==='wave.type')drawWed();b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(b.closest('.lsw')){const ci=b.parentElement.querySelector('input[type=color]');if(ci)ci.value=v}});

/* a fast run proves each lesson's steps work end to end; it also checks every check step really passes after its solve */
window.__learn={get CHS(){return CHS},openCM,CH,PROJ,runNode,leave,openLearn,get P(){return P},tEl,pos16,state:()=>RUN&&{ci:RUN.ci,ni:RUN.ni,i:RUN.i,miss:RUN.miss,skips:RUN.skips,do:(CH[RUN.ci].nodes[RUN.ni].steps[RUN.i]||{}).do}};
})();
