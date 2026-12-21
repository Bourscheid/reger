/* Reger · Learn: gamified lessons.
   Chapters hold lessons (nodes) on a saga map. A lesson is a list of steps that a small engine runs over a
   built-in lesson project; while a lesson runs nothing is saved, and the user's own canvas comes back after.
   Steps: navigate, talk, highlight, keys, pads, gesture, transport, set, wait, clear (these show or do something
   and move on) and demand, listen, check (these wait for the player). A talk with next:true waits for Next. */
(()=>{const R=window.__REGER;if(!R)return;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clone=o=>o==null?o:JSON.parse(JSON.stringify(o)),sleep=ms=>new Promise(r=>setTimeout(r,ms));
{const l=document.createElement('link');l.rel='stylesheet';l.href='learn.css';l.onload=()=>{if(window.__learnPin)__learnPin()};document.head.append(l)}
const SV=(d,w=22)=>`<svg class="li" viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={table:SV('<circle cx="6" cy="7" r="3"/><circle cx="18" cy="9" r="3"/><circle cx="9" cy="18" r="3"/><circle cx="12.5" cy="11.5" r="1.6"/><path d="M8.2 9l3 1.4M15.1 9.6l-1.2.9M10 15.2l1.6-2.4"/>'),ctl:SV('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 20v-6M11 20v-6M15 20v-6M19 20v-6M6.5 8h2M10.5 8h2"/><circle cx="16.5" cy="8" r="1.2"/>'),flame:SV('<path d="M12 3c.6 3.2 4.8 5.3 4.8 10a4.8 4.8 0 0 1-9.6 0c0-2.4 1.3-3.8 2.3-4.9.3 1.5 1 2.5 2 2.9-.2-2.9-.3-5.3.5-8z"/>'),vol:SV('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>'),mute:SV('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M16 10l4 4M20 10l-4 4"/>'),book:SV('<path d="M12 6.5C10.2 5.2 7.6 4.6 4 4.8v13c3.6-.2 6.2.4 8 1.7 1.8-1.3 4.4-1.9 8-1.7v-13c-3.6-.2-6.2.4-8 1.7z"/><path d="M12 6.5v13"/>'),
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
  Object.values(n.kit).forEach(t=>{t.notes=[];t.groove=''});sounds.forEach(k=>n.placed[k]={auto:1});
  Object.entries(pat||{}).forEach(([k,st])=>{const t=n.kit[k],res=t.res||16;for(let b=0;b<n.bars;b++)st.forEach(i=>t.notes.push(hitN(b*res+i,0)))});return n}
const proj=(bpm,nodes)=>({...clone(R.PJBLANK),bpm,nodes});
function inst(snd,notes,o={}){const n={id:R.uid(),type:'inst',x:o.x||0,y:o.y||0,bars:o.bars||1,kit:R.emptyKit('inst'),placed:{}};n.placed[snd]={auto:1};const t=n.kit[snd];Object.assign(t,{key:0,scale:'Major',oct:3,mode:'poly'});
  t.notes=(notes||[]).map(([s,len,deg])=>({id:R.uid(),s,len,deg,vel:100,chance:1}));return n}
const PROJ={
  empty:{n:'Empty canvas',d:'Nothing on the table. 120 BPM.',make:()=>proj(120,[])},
  empty90:{n:'Empty canvas at 90',d:'Nothing on the table. 90 BPM.',make:()=>proj(90,[])},
  theory:{n:'Theory',d:'Drums (Kick, Snare, Closed hi-hat and Clap, every step off) and Electric in C major, for the theory drills on the controller. 90 BPM.',make:()=>proj(90,[drums(['kick','snare','ch','clap'],{},{x:-90,y:-100}),inst('electric',[],{x:90,y:100})])}};

/* ---------- chapters ---------- */
const ctl=()=>window.__ctl;
const libOpen=()=>document.body.classList.contains('libo'),drumsPal=()=>document.body.classList.contains('pal2')&&!!$('#ptok .stok[data-d="kick"]');
/* single sounds on the table: the node holding a sound, its track, and its steps */
const nodeOf=k=>R.S.nodes.find(n=>n.kit&&n.kit[k]&&n.placed&&n.placed[k]);
/* a beat in the piano roll: a one-step note per hit */
const hitN=(s,deg)=>({id:R.uid(),s,len:1,deg,vel:100,chance:1}),hasN=(t,i)=>t.notes.some(o=>o.s===i);
const trkOn=(k,L)=>{const n=nodeOf(k),t=n&&n.kit[k];return!!t&&L.every(i=>hasN(t,i))};
const trkSet=(k,L)=>{const n=nodeOf(k);if(!n)return;const t=n.kit[k];L.forEach(i=>{if(!hasN(t,i))t.notes.push(hitN(i,R.c3Deg(t)))});if(R.bId===k)R.refreshUI();R.save()};
const ptap=sel=>{const e=$(sel);if(!e)return;const r=e.getBoundingClientRect(),o={bubbles:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:1};e.dispatchEvent(new PointerEvent('pointerdown',o));e.dispatchEvent(new PointerEvent('pointerup',o))};
const openDrums=()=>{if(!libOpen())clk('#libb');ptap('#tokens .tok[data-t="drums"]')};
const addSnd=k=>{if(!drumsPal())openDrums();ptap(`#ptok .stok[data-d="${k}"]`)};
const grouped=()=>{const n=nodeOf('kick');return!!n&&!!n.placed.snare};
const tap=(el,text,until,solve,o={})=>[{do:'highlight',el},{do:'gesture',g:o.g||'tap',el},{do:'talk',text,at:o.at||{el}},{do:'demand',el,until,solve,hint:o.hint}];
const clk=sel=>{const b=$(sel);if(b)b.click()};
const CH=[{id:'c1',n:'First beat',d:'Add a kick and a snare, program a beat, group them and set the tempo.',ic:'drums',nodes:[
  {id:'c1.0',n:'First Beat',proj:'empty90',char:'sine',steps:[
    /* show, don't tell: the learner hears each idea first; it only gets its name afterwards */
    {do:'talk',text:'Hi, I’m <b>Sine</b>! Let’s make a beat.',face:'happy',next:true},
    ...tap('tbar.lib','Open the <b>library</b>.',libOpen,()=>clk('#libb')),
    ...tap('lib.tok:drums','<b>Drums</b>.',drumsPal,openDrums),
    ...tap('lib.snd:kick','<b>Kick</b>.',()=>!!nodeOf('kick'),()=>addSnd('kick'),{hint:'Kick is the first drum in the list.'}),
    {do:'wait',ms:400},{do:'set',fn:()=>closeLib()},{do:'wait',ms:300},
    {do:'transport',play:true},
    {do:'highlight',el:'beatbar'},
    {do:'talk',text:'Watch the needle up top: <b>1, 2, 3, 4</b>… and again.',at:{y:22},next:true},{do:'clear',what:'highlight'},
    ...tap('one:kick','<b>Tap</b> the Kick.',R=>R.bId==='kick',R=>R.openOne(nodeOf('kick')),{hint:'Tap the Kick node once.'}),
    {do:'wait',ms:500},{do:'set',fn:R=>{R.S.pen=true;R.penUI()}},
    {do:'highlight',el:['step:0','step:4','step:8','step:12']},{do:'gesture',g:'tap',el:'step:0'},
    {do:'talk',text:'Tap the <b>glowing cells</b>.',at:{y:24}},
    {do:'check',test:()=>trkOn('kick',[0,4,8,12]),solve:()=>trkSet('kick',[0,4,8,12]),hint:'One on every beat. A second tap on a note removes it.'},
    {do:'talk',text:'Feel it in your chest? That’s <b>four on the floor</b>.',face:'happy',next:true},
    {do:'talk',text:'It gives me <b>goosebumps</b>.',face:'happy',next:true},
    ...tap('bed.close','<b>Close</b>.',R=>!R.bId,R=>R.back()),
    {do:'wait',ms:500},
    ...tap('tbar.lib','Something to answer it: open the <b>library</b>.',libOpen,()=>clk('#libb')),
    ...tap('lib.tok:drums','<b>Drums</b>.',drumsPal,openDrums),
    ...tap('lib.snd:snare','<b>Snare</b>.',()=>!!nodeOf('snare'),()=>addSnd('snare')),
    {do:'wait',ms:400},{do:'set',fn:()=>closeLib()},{do:'wait',ms:300},
    ...tap('one:snare','<b>Tap</b> the Snare.',R=>R.bId==='snare',R=>R.openOne(nodeOf('snare')),{hint:'Tap the Snare node once.'}),
    {do:'wait',ms:500},{do:'set',fn:R=>{R.S.pen=true;R.penUI()}},
    {do:'highlight',el:['step:4','step:12']},{do:'gesture',g:'tap',el:'step:4'},
    {do:'talk',text:'Tap the <b>glowing cells</b>.',at:{y:24}},
    {do:'check',test:()=>trkOn('snare',[4,12]),solve:()=>trkSet('snare',[4,12]),hint:'The snare lands on beats 2 and 4.'},
    {do:'talk',text:'Heads nodding? That’s the <b>backbeat</b>.',face:'happy',next:true},
    ...tap('bed.close','<b>Close</b>.',R=>!R.bId,R=>R.back()),
    {do:'wait',ms:500},
    {do:'highlight',el:['one:snare','one:kick']},{do:'gesture',g:'drag',el:'one:snare',to:'one:kick'},
    {do:'talk',text:'Drag the <b>Snare</b> onto the <b>Kick</b>.',at:{y:24}},
    {do:'check',test:grouped,solve:R=>{const a=nodeOf('snare'),b=nodeOf('kick');if(a&&b&&a!==b)R.mergeNodes(a,b)},hint:'Hold the Snare, drag it right on top of the Kick and let go.'},
    {do:'wait',ms:400},
    ...tap('one:kick','<b>Tap</b> it.',R=>R.view==='kit',R=>R.openKit0(nodeOf('kick')),{hint:'Tap the node once.'}),
    {do:'wait',ms:500},
    {do:'highlight',el:['sub:kick','sub:snare']},
    {do:'talk',text:'Both inside one node: a <b>group</b>.',at:{y:22},next:true},
    ...tap('gbb.close','<b>Close</b>.',R=>R.view==='main',R=>R.back()),
    {do:'wait',ms:500},
    {do:'highlight',el:'bpm.up'},{do:'gesture',g:'tap',el:'bpm.up'},
    {do:'talk',text:'Push it to <b>110</b>.',at:{el:'bpm'}},
    {do:'check',test:R=>R.S.bpm>=110,solve:R=>R.setBpm(110),hint:'Tap +, or tap the number and type 110.'},
    {do:'talk',text:'Same beat. More energy. That’s <b>tempo</b>.',face:'happy',next:true}]}]}];
const ear=(k,n)=>Array.from({length:n},()=>({do:'quiz',ear:k}));
/* ---------- theory drills: Duolingo-style exercises played on the controller ----------
   A drill step runs a list of exercises. Each one asks something, can show it first (keys and pads light amber as they sound),
   then takes one try: right gives a cheer, wrong shows and plays the answer. Either way Continue moves on, and a missed exercise
   comes back once at the end. Kinds: notes (in order), chord (all of them, any order), rhythm (taps in time on pads or a key),
   hold (notes with lengths and rests on a key) and jam (free play on the allowed keys). */
const NAMES=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],SOLF=['Do','Di','Re','Me','Mi','Fa','Fi','Sol','Le','La','Te','Si'],DEGS=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
const pcOf=m=>((m%12)+12)%12,pick=a=>a[Math.floor(Math.random()*a.length)];
const AC=()=>R.audio?R.audio():R.ac;
const keyE=m=>document.querySelector(`#ctl .keys [data-m="${m}"]`);
const padE=key=>{const d=(R.DRUMS||[]).find(x=>x.id===key);const ic=d&&[...document.querySelectorAll('#ctl .pad .pic')].find(x=>x.title===d.n);return ic&&ic.closest('.pad')};
const tgtE=h=>h.key?padE(h.key):keyE(h.m);
const flashE=(e,c,ms=380)=>{if(!e)return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c);clearTimeout(e['_'+c]);e['_'+c]=setTimeout(()=>e.classList.remove(c),ms)};
const MARKS=['lguide','lans','lprep','lcue','lhold','lok','lno','lshow'];
const clrMarks=()=>document.querySelectorAll('#ctl .wk,#ctl .bk,#ctl .pad').forEach(e=>{e.classList.remove(...MARKS);e.style.removeProperty('--rdy');e.style.removeProperty('--hp')});
const marks=(cls,els)=>{document.querySelectorAll('#ctl .'+cls).forEach(e=>e.classList.remove(cls));els.forEach(e=>e&&e.classList.add(cls))};
/* metronome clicks and a drone, made right here so they never touch the lesson project */
function click(t,acc){const ac=AC(),o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=acc?1760:1180;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(acc?.2:.12,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.05);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.06);return o}
function chime(ok){const ac=AC(),t=ac.currentTime+.02;(ok?[[76,0],[83,.09]]:[[52,0],[49,.12]]).forEach(([m,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ok?'triangle':'sawtooth';o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(ok?.12:.05,t+d+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d+(ok?.35:.3));o.connect(g);g.connect(ac.destination);o.start(t+d);o.stop(t+d+.4)})}
let DRN=null;function drone(m){if(DRN&&DRN.m===m)return;droneOff();if(m==null)return;const ac=AC(),t=ac.currentTime,g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=700;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06,t+.8);
  const os=[m-12,m-5,m-11.93].map(x=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=440*2**((x-69)/12);o.connect(f);o.start(t);return o});f.connect(g);g.connect(ac.destination);DRN={m,g,os}}
function droneOff(){if(!DRN)return;const ac=AC(),{g,os}=DRN;DRN=null;try{g.gain.cancelScheduledValues(ac.currentTime);g.gain.setTargetAtTime(0,ac.currentTime,.12)}catch(e){}setTimeout(()=>os.forEach(o=>{try{o.stop()}catch(e){}}),800)}
/* notes by name in the lesson keyboard's octave: C is the first C, ' goes an octave up, , one down */
const nm=s=>{const r=/^([A-G])([#b♯♭]?)([',]*)$/.exec(s.trim());if(!r)throw new Error('note '+s);let m=48+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[r[1]]+(/[#♯]/.test(r[2])?1:/[b♭]/.test(r[2])?-1:0);for(const c of r[3])m+=c==="'"?12:-12;return m};
const ns=s=>typeof s==='string'?s.split(/\s+/).filter(Boolean).map(nm):s;
/* rhythms as text, one character per 16th: K kick, S snare, H hi-hat, C clap, x a key, - holds the key, . is a rest */
const DRK={K:'kick',S:'snare',H:'ch',C:'clap'},DRL={kick:'K',snare:'S',ch:'H',clap:'C'};
function pat(str,m){const s=str.replace(/\s/g,''),hits=[];for(let i=0;i<s.length;i++){const c=s[i];if(DRK[c])hits.push({at:i,key:DRK[c]});else if(c==='x'){let len=1;while(s[i+len]==='-')len++;hits.push({at:i,len,m})}}return{hits,L:s.length}}
const EX={notes:(q,ms,o={})=>({k:'notes',q,ms:ns(ms),...o,guide:o.guide&&o.guide!=='all'&&o.guide!=='next'?ns(o.guide):o.guide}),
  chord:(q,ms,o={})=>({k:'chord',q,ms:ns(ms),...o}),
  rhythm:(q,p,o={})=>({k:'rhythm',q,...pat(p,o.m!=null?o.m:nm('C')),...o}),
  hold:(q,p,o={})=>({k:'hold',q,...pat(p,o.m!=null?o.m:nm('C')),...o}),
  jam:(q,o={})=>({k:'jam',q,n:16,...o})};
const timed=it=>it.k==='rhythm'||it.k==='hold';
const gridOf=it=>it.grid||(it.hits.every(h=>h.at%4===0&&(!h.len||h.len%4===0))?4:it.hits.every(h=>h.at%2===0&&(!h.len||h.len%2===0))?2:1);
function stripHTML(it){const g=gridOf(it),n=it.L/g;return`<div class="lstrip" data-g="${g}" style="--n:${n}">${Array.from({length:n},(_,j)=>{const a=j*g,b=a+g,st=it.hits.filter(h=>h.at>=a&&h.at<b),hold=!st.length&&it.hits.some(h=>h.len>1&&h.at<a&&h.at+h.len>a),
  cnt=a%4===0?String(a/4%4+1):a%4===2?'&':a%4===1?'e':'a';return`<i class="${st.length?'n':hold?'h':'r'}"><small>${cnt}</small><b>${st.map(h=>h.key?DRL[h.key]:'').join('')}</b></i>`}).join('')}</div><div class="lcin" aria-live="off"></div>`}
const beatName=at=>at%4===0?`beat ${at/4%4+1}`:at%4===2?`the “&” after beat ${Math.floor(at/4)%4+1}`:`the 16th near beat ${Math.floor(at/4)%4+1}`;
const labOf=(g,m)=>{const l=g('label'),d=g('doPc')||0;return l==='solf'?SOLF[pcOf(m-d)]:l==='deg'?DEGS[pcOf(m-d)]:NAMES[pcOf(m)]};
function exSetup(g){const only=g('only'),lab=g('label'),d=g('doPc')||0;
  ctl().lesson({base:g('base')!=null?g('base'):nm('C'),label:lab==='solf'?m=>[0,2,4,5,7,9,11].includes(pcOf(m-d))?SOLF[pcOf(m-d)]:'':lab==='deg'?m=>DEGS[pcOf(m-d)]:lab==='none'?()=>'':null,
    only:Array.isArray(only)?m=>only.includes(pcOf(m)):typeof only==='function'?only:null,hl:g('hl')||null});drone(g('drone'))}
function exReset(){document.body.classList.remove('ldrill','ldrillp');try{ctl().lesson(null)}catch(e){}droneOff();clrMarks()}
const abortable=(me,f)=>new Promise((res,rej)=>{const ab=setInterval(()=>{if(RUN!==me){clearInterval(ab);rej(ABORT)}},200);f(v=>{clearInterval(ab);res(v)})});
/* play an answer: keys or pads light amber while they sound (or stay dark when hidden) */
function showUntimed(it,ctx,light=true,ms=it.play?ns(it.play):it.ms||[]){const gap=it.gap||.55;if(it.k==='chord'||it.k==='pick'||(it.together&&ms!==it.ms)){ms.forEach(m=>ctl().demoKey(m,1.3,light));return 1400}
  ms.forEach((m,i)=>ctx.timers.push(setTimeout(()=>ctl().demoKey(m,gap*.85,light),i*gap*1000)));return ms.length*gap*1000+250}
/* one pass through a timed pattern: a 4-beat count-in, then the bar. In demo mode the lesson plays it; otherwise the player does */
function timedPass(ctx,demo){const {it,me,g}=ctx,ac=AC(),bpm=g('bpm')||90,beat=60/bpm,sx=beat/4,L=it.L,T0=ac.currentTime+.35,T=T0+4*beat,tol=g('tol')||1;
  for(let b=0;b<4+L/4;b++)ctx.nodes.push(click(T0+b*beat,b%4===0));
  const pos=()=>(ac.currentTime-(ac.outputLatency||0)-T)/sx,strip=ov.querySelector('.lbub .lstrip'),cells=strip?[...strip.children]:[],grid=strip?+strip.dataset.g:4,cin=ov.querySelector('.lbub .lcin');
  if(demo)it.hits.forEach(h=>{const ms=(T+h.at*sx-ac.currentTime)*1000;ctx.timers.push(setTimeout(()=>{if(h.key)ctl().demoPad(h.key);else ctl().demoKey(h.m,it.k==='hold'?h.len*sx:Math.min(.3,sx*1.6))},Math.max(0,ms)))});
  return abortable(me,done=>{let k=0,hold=null,over=false;const F=ctx.finish=r=>{if(over)return;over=true;cancelAnimationFrame(ctx.raf);if(ctx.listen){removeEventListener('reger',ctx.listen);ctx.listen=null}marks('lprep',[]);marks('lcue',[]);done(r)};
    const fail=why=>F({ok:false,why});
    const loop=()=>{ctx.raf=requestAnimationFrame(loop);const p=pos(),cur=p>=0&&p<L?Math.floor(p/grid):-1;cells.forEach((c,j)=>c.classList.toggle('now',j===cur));
      if(cin)cin.textContent=p<0&&p>=-16?String(Math.floor((p+16)/4)+1):'';
      if(demo){if(p>L+1)F({ok:true});return}
      const h=it.hits[k];
      if(!h){marks('lprep',[]);marks('lcue',[])}
      if(it.cue!==false&&h){const e=tgtE(h),d=h.at-p,rd=d>0&&d<=4?1-d/4:0,on=p>=h.at-.2&&p<h.at+1;marks('lprep',rd&&!on?[e]:[]);marks('lcue',on?[e]:[]);if(e)e.style.setProperty('--rdy',rd.toFixed(2))}
      if(hold){const e=tgtE(hold);if(e){e.classList.add('lhold');e.style.setProperty('--hp',Math.max(0,Math.min(1,(p-hold.at)/hold.len)).toFixed(3))}
        if(p>hold.at+hold.len+Math.max(1,hold.len*.25))fail(`Let go when the note ends: hold it for ${hold.len/4>=1?hold.len/4+' beat'+(hold.len>4?'s':''):'a short moment'}.`);return}
      if(h&&p>h.at+tol)fail(`You missed ${beatName(h.at)}.`);else if(!h&&p>L+.5)F({ok:true})};
    ctx.raf=requestAnimationFrame(loop);if(demo)return;
    ctx.listen=e=>{const d=e.detail;if(!d||!['drum','note','noteoff'].includes(d.t))return;const p=pos();
      if(d.t==='noteoff'){if(hold&&d.m===hold.m){const e2=p-(hold.at+hold.len),tr=Math.max(1,hold.len*.25);const he=tgtE(hold);if(he){he.classList.remove('lhold');he.style.removeProperty('--hp')}
          if(e2<-tr){fail(`You let go too early: hold it for ${hold.len>=4?hold.len/4+' beat'+(hold.len>4?'s':''):'its whole length'}.`);return}hold=null;k++;if(k>=it.hits.length)setTimeout(()=>F({ok:true}),200)}return}
      if(p<-2.5)return;/* playing along with the count-in is fine */
      const h=it.hits[k],same=h&&(h.key?d.t==='drum'&&String(d.key).split('~')[0]===h.key:d.t==='note'&&d.m===h.m);
      if(!h)return;/* extra taps after the last note don't count */
      if(hold){fail('Let go of the note first.');return}
      const rest=!it.hits.some(x=>Math.round(p)>=x.at&&Math.round(p)<x.at+(x.len||1));
      if(!same&&Math.abs(p-h.at)<=tol){fail(h.key?`That was the wrong pad: this one is ${(R.DRUMS.find(x=>x.id===h.key)||{}).n}.`:'That was the wrong key.');return}
      if(Math.abs(p-h.at)<=tol){flashE(tgtE(h),'lok');if(it.k==='hold'&&h.len>1)hold=h;else{k++;if(k>=it.hits.length)setTimeout(()=>F({ok:true}),200)}return}
      fail(rest&&p<h.at?`That beat was a rest. Wait for ${beatName(h.at)}.`:p<h.at?`Too early: wait for ${beatName(h.at)}.`:`Too late for ${beatName(h.at)}.`)};
    addEventListener('reger',ctx.listen)})}
/* one try at an untimed exercise: notes in order, a chord in any order, or free play */
function untimedTry(ctx){const {it,me,g}=ctx,want=it.ms||[],match=(a,b)=>it.pcm?pcOf(a)===pcOf(b):a===b;let k=0,n=0;const got=new Set();
  const guide=()=>marks('lguide',(it.guide==='next'?[want[k]]:it.guide==='all'?want.filter((m,j)=>!got.has(j)):Array.isArray(it.guide)?it.guide:[]).filter(m=>m!=null).map(keyE));
  return abortable(me,done=>{let over=false;const F=ctx.finish=r=>{if(over)return;over=true;if(ctx.listen){removeEventListener('reger',ctx.listen);ctx.listen=null}if(ctx.off){ctx.off();ctx.off=null}marks('lguide',[]);done(r)};guide();
    if(it.k==='pick'){const h=e=>{const b=e.target.closest('.lbub [data-xo]');if(!b)return;const j=+b.dataset.xo;F(j===it.a?{ok:true}:{ok:false,why:it.why})};ov.addEventListener('click',h);ctx.off=()=>ov.removeEventListener('click',h);return}
    if(it.k==='jam'){const ac=AC(),beat=60/(g('bpm')||90);let t=ac.currentTime+.2,b=0;const sch=()=>{while(t<ac.currentTime+.6){ctx.nodes.push(click(t,b%4===0));t+=beat;b++}};sch();const iv=setInterval(sch,150);ctx.timers.push(iv)}
    ctx.listen=e=>{const d=e.detail;if(!d||d.t!=='note')return;const el=keyE(d.m);
      if(it.k==='jam'){const on=g('only');if(Array.isArray(on)&&!on.includes(pcOf(d.m))){flashE(el,'lno',220);return}n++;flashE(el,'lok',220);const c=ov.querySelector('.lbub .ljam');if(c)c.textContent=`${Math.min(n,it.n)} / ${it.n}`;if(n>=it.n)setTimeout(()=>F({ok:true}),300);return}
      if(it.k==='chord'){const j=want.findIndex((w,j)=>!got.has(j)&&match(d.m,w));if(j>=0){got.add(j);flashE(el,'lok');guide();if(got.size>=want.length)setTimeout(()=>F({ok:true}),350)}
        else if(!want.some(w=>match(d.m,w))){flashE(el,'lno');F({ok:false,why:`${labOf(g,d.m)} isn’t in this chord.`})}return}
      if(match(d.m,want[k])){flashE(el,'lok');k++;guide();if(k>=want.length)setTimeout(()=>F({ok:true}),300)}
      else{flashE(el,'lno');const w=want[k],oct=labOf(g,d.m)===labOf(g,w),nth=want.length>1?`note ${k+1}`:'it';
        F({ok:false,why:oct?`You played ${labOf(g,d.m)} an octave too ${d.m<w?'low':'high'}: ${nth} is the ${d.m<w?'higher':'lower'} ${labOf(g,w)}.`:`You played ${labOf(g,d.m)}${want.length>1?`, but note ${k+1} is ${labOf(g,w)}`:''}.`})}};
    addEventListener('reger',ctx.listen)})}
async function exRun(me,st,it){const g=k=>it[k]!==undefined?it[k]:st[k],ctx={me,it,g,timers:[],nodes:[],raf:0,listen:null,busy:false};
  const stopAll=()=>{ctx.timers.forEach(t=>{clearTimeout(t);clearInterval(t)});ctx.timers=[];ctx.nodes.forEach(o=>{try{o.stop()}catch(e){}});ctx.nodes=[];cancelAnimationFrame(ctx.raf);if(ctx.listen){removeEventListener('reger',ctx.listen);ctx.listen=null}if(ctx.off){ctx.off();ctx.off=null}};
  exSetup(g);await sleep(150);clrMarks();const tm=timed(it),demo=it.demo;
  const head=st2=>`<p class="lq">${it.q}</p>${tm?stripHTML(it):''}${it.k==='jam'?`<p class="ljam">0 / ${it.n}</p>`:''}${it.k==='pick'?`<div class="lopts">${it.o.map((o,j)=>`<button data-xo="${j}">${o}</button>`).join('')}</div>`:''}${tm?`<div class="lexb"><span class="lstat">${st2||''}</span></div>`:''}`;
  FACE.base='squint';bub({text:head(demo?'Listen…':'Your turn'),hear:!!demo,at:{y:g('y')??(st.on==='pads'?77:17)}});
  let r;me.wait='task';
  try{for(;;){ctx.redo=false;
      me.hear=()=>{if(tm){if(ctx.finish)ctx.finish({redo:true})}else if(!ctx.busy){ctx.busy=true;const ms=showUntimed(it,ctx,demo!=='hide');ctx.timers.push(setTimeout(()=>{ctx.busy=false},ms))}};
      me.skipNow=()=>{if(ctx.finish)ctx.finish({ok:false,skip:true})};
      if(demo){const s=ov.querySelector('.lbub .lstat');if(s)s.textContent='Listen…';
        /* a timed pattern plays through before your turn; an untimed one listens from the first moment while it plays */
        if(tm){await timedPass(ctx,true);stopAll()}else{ctx.busy=true;ctx.timers.push(setTimeout(()=>{ctx.busy=false},showUntimed(it,ctx,demo!=='hide')))}}
      const s=ov.querySelector('.lbub .lstat');if(s)s.textContent='Your turn';
      r=tm?await timedPass(ctx,false):await untimedTry(ctx);stopAll();if(!r.redo)break}}
  finally{stopAll();me.wait=null;me.hear=null;me.skipNow=null;ctx.finish=null}
  live(me);if(me.xstep)me.xstep();if(r.skip)me.skips++;else if(!r.ok)me.miss++;chime(!!r.ok);flashFace(r.ok?'happy':'skeptical',1600);FACE.base=r.ok?'happy':null;
  bub({text:`<div class="lres ${r.ok?'ok':'no'}"><b>${r.ok?pick(['Nice!','Great!','Perfect!','Yes!','Lovely!','Spot on!']):r.skip?'Skipped.':'Not quite.'}</b>${r.ok?(it.ok?' '+it.ok:''):` ${r.why||''} Here’s how it goes.`}</div>${tm?stripHTML(it):''}`,tint:r.ok?'ok':'no',at:{y:g('y')??(st.on==='pads'?77:17)}});
  if(!r.ok){await sleep(250);if(tm)timedPass(ctx,true).catch(()=>{});else{showUntimed(it,ctx,true,it.ms);if(it.ms)marks('lans',it.ms.map(keyE))}}
  await new Promise((res,rej)=>{me.next=()=>{me.wait=null;res()};me.wait='next';const t=setInterval(()=>{if(RUN!==me){clearInterval(t);rej(ABORT)}},200)});
  if(ctx.finish)ctx.finish({});stopAll();clrMarks();return!!r.ok}
/* the exercise progress bar: it moves on after every exercise, right or wrong, quickly at first and more slowly near the end */
const xEase=x=>1-(1-Math.max(0,Math.min(1,x)))**2;
function xProg(x){const b=ov.querySelector('.lxpb');if(x==null){b.hidden=true;document.body.classList.remove('lxsim');return}b.hidden=false;document.body.classList.add('lxsim');b.firstChild.style.width=(xEase(x)*100).toFixed(1)+'%'}
async function drill(me,st,fast,node){if(fast)return;try{R.stop()}catch(e){}await nav('controller:'+(st.on||'keys'));document.body.classList.add('ldrill');document.body.classList.toggle('ldrillp',st.on==='pads');await sleep(200);me.ctlOK=true;
  const q=(st.gen?st.gen():st.items).map(x=>({...x}));let done=0;xProg(st.xp?0:null);
  try{while(q.length){const it=q.shift();
      me.xstep=st.xp?()=>xProg((done+1)/(done+1+q.length)):null;const ok=await exRun(me,st,it);me.xstep=null;if(!ok&&!it.again)q.push({...it,again:1});done++}}
  finally{me.ctlOK=false;exReset()}}
{const T=CH.splice(0,1);CH.unshift({id:'app',n:'Reger tutorial',d:'Learn the app step by step, starting with your first beat.',ic:'book',
  topics:T.map(t=>({id:t.id,n:t.n,d:t.d,ic:t.ic})),nodes:T.flatMap((t,ti)=>t.nodes.map(n=>Object.assign(n,{tp:ti})))})}

let PLACE=null;/* placement test node for a chapter, built in the exercise block */
/* ---------- Exercises: ten random chords, scales or modes on the controller keys, at three levels ----------
   0 super easy: Sine names it, plays it and lights its keys with the key highlight (root green, the rest amber).
   1 easy: names it and plays it, no lights. 2 normal: only the name. Chords take their notes in any order, scales and modes
   go from the root up to the root; any octave counts. Chords, Scales and Modes are chapters: each card is a topic and its levels are its lessons. */
{const XC={'Major chord':['major','Major chords'],'Minor chord':['minor','Minor chords'],'Diminished chord':['dim','Diminished chords'],'Augmented chord':['aug','Augmented chords'],
   'Sus2 chord':['sus2','Sus2 chords'],'Sus4 chord':['sus4','Sus4 chords'],'Dominant 7th chord':['7','Dominant 7th chords'],'Major 7th chord':['maj7','Major 7th chords'],
   'Minor 7th chord':['m7','Minor 7th chords'],'Half-diminished chord':['m7♭5','Half-diminished chords'],'Add9 chord':['add9','Add9 chords'],'Power chord':['5','Power chords']};
 const IV={'Major chord':[0,4,7],'Minor chord':[0,3,7],'Diminished chord':[0,3,6],'Augmented chord':[0,4,8],'Sus2 chord':[0,2,7],'Sus4 chord':[0,5,7],'Dominant 7th chord':[0,4,7,10],'Major 7th chord':[0,4,7,11],'Minor 7th chord':[0,3,7,10],'Half-diminished chord':[0,3,6,10],'Add9 chord':[0,2,4,7],'Power chord':[0,7],
   'Major':[0,2,4,5,7,9,11],'Natural minor':[0,2,3,5,7,8,10],'Harmonic minor':[0,2,3,5,7,8,11],'Melodic minor':[0,2,3,5,7,9,11],'Major pentatonic':[0,2,4,7,9],'Minor pentatonic':[0,3,5,7,10],'Blues':[0,3,5,6,7,10],
   'Ionian':[0,2,4,5,7,9,11],'Dorian':[0,2,3,5,7,9,10],'Phrygian':[0,1,3,5,7,8,10],'Lydian':[0,2,4,6,7,9,11],'Mixolydian':[0,2,4,5,7,9,10],'Aeolian':[0,2,3,5,7,8,10],'Locrian':[0,1,3,5,6,8,10]};
 const M='Major chord',m='Minor chord',P5='Major pentatonic',p5='Minor pentatonic',/* each entry: root, chord, and its notes spelled the way the key wants (D♭ F A♭, not C♯ F A♭) */
 PL={'Chords 1':[[0,M,'C E G'],[5,M,'F A C'],[7,M,'G B D'],[2,m,'D F A'],[4,m,'E G B'],[9,m,'A C E']],'Chords 2':[[2,M,'D F♯ A'],[4,M,'E G♯ B'],[9,M,'A C♯ E'],[0,m,'C E♭ G'],[5,m,'F A♭ C'],[7,m,'G B♭ D']],
   'Chords 3':[[1,M,'D♭ F A♭'],[3,M,'E♭ G B♭'],[8,M,'A♭ C E♭'],[1,m,'C♯ E G♯'],[6,m,'F♯ A C♯'],[8,m,'G♯ B D♯']],'Chords 4':[[10,M,'B♭ D F'],[11,M,'B D♯ F♯'],[10,m,'B♭ D♭ F'],[11,m,'B D F♯']],
   /* pentatonics by how many black keys they use; each major shares its five keys with a minor */
   'Pentatonic 1':[[0,P5,'C D E G A'],[5,P5,'F G A C D'],[7,P5,'G A B D E'],[9,p5,'A C D E G'],[2,p5,'D F G A C'],[4,p5,'E G A B D']],
   'Pentatonic 2':[[6,P5,'G♭ A♭ B♭ D♭ E♭'],[3,p5,'E♭ G♭ A♭ B♭ D♭']],
   'Pentatonic 3':[[2,P5,'D E F♯ A B'],[10,P5,'B♭ C D F G'],[11,p5,'B D E F♯ A'],[7,p5,'G B♭ C D F']],
   'Pentatonic 4':[[9,P5,'A B C♯ E F♯'],[3,P5,'E♭ F G B♭ C'],[6,p5,'F♯ A B C♯ E'],[0,p5,'C E♭ F G B♭']],
   'Pentatonic 5':[[4,P5,'E F♯ G♯ B C♯'],[8,P5,'A♭ B♭ C E♭ F'],[1,p5,'C♯ E F♯ G♯ B'],[5,p5,'F A♭ B♭ C E♭']],
   'Pentatonic 6':[[11,P5,'B C♯ D♯ F♯ G♯'],[1,P5,'D♭ E♭ F A♭ B♭'],[8,p5,'G♯ B C♯ D♯ F♯'],[10,p5,'B♭ D♭ E♭ F A♭']]};
 const PD={'Chords 1':'All white keys: C, F, G major; D, E, A minor.','Chords 2':'White, black, white: D, E, A major; C, F, G minor.','Chords 3':'Black, white, black: D♭, E♭, A♭ major; C♯, F♯, G♯ minor.','Chords 4':'B♭ major, B major, B♭ minor, B minor.',
   'Pentatonic 1':'All white keys: C, F, G major; A, D, E minor.','Pentatonic 2':'All black keys: G♭ major; E♭ minor.','Pentatonic 3':'One black key: D, B♭ major; B, G minor.',
   'Pentatonic 4':'Two black keys: A, E♭ major; F♯, C minor.','Pentatonic 5':'Three black keys: E, A♭ major; C♯, F minor.','Pentatonic 6':'Four black keys: B, D♭ major; G♯, B♭ minor.'};
 const PEN=['Pentatonic 1','Pentatonic 2','Pentatonic 3','Pentatonic 4','Pentatonic 5','Pentatonic 6'];
 const GR=[{id:'c',n:'Chords',sets:['Chords 1','Chords 2','Chords 3','Chords 4',...Object.keys(XC).filter(k=>k!==M&&k!==m)]},{id:'s',n:'Scales',sets:['Major','Natural minor','Harmonic minor','Melodic minor',...PEN,'Blues']},{id:'m',n:'Modes',sets:['Ionian','Dorian','Phrygian','Lydian','Mixolydian','Aeolian','Locrian']}];
 const LV=['Super easy','Easy','Normal'],slug=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,'');
 const what=(g,set)=>PL[set]?set:g==='c'?XC[set][1]:g==='s'?set+' scales':set+' modes';
 const nameOf=(g,set,r,R=NAMES[r])=>{if(g!=='c')return g==='s'?`${R} ${set==='Major'?'major':set.toLowerCase()}`:`${R} ${set}`;const sy=XC[set][0];return/^(major|minor|dim|aug)$/.test(sy)?`${R} ${{major:'major',minor:'minor',dim:'diminished',aug:'augmented'}[sy]}`:R+sy};
 const sub=(g,set)=>PL[set]?PD[set]:g==='c'?{'Major chord':'Root, major third, fifth.','Minor chord':'Root, minor third, fifth.','Diminished chord':'Root, minor third, flat fifth.','Augmented chord':'Root, major third, sharp fifth.','Sus2 chord':'Root, second, fifth.','Sus4 chord':'Root, fourth, fifth.','Dominant 7th chord':'A major chord plus the flat 7th.','Major 7th chord':'A major chord plus the major 7th.','Minor 7th chord':'A minor chord plus the flat 7th.','Half-diminished chord':'A diminished chord plus the flat 7th.','Add9 chord':'A major chord plus the 9th.','Power chord':'Root and fifth.'}[set]
   :'Steps: '+IV[set].map((v,i,a)=>{const d=(a[i+1]??12)-v;return d===1?'H':d===2?'W':d===3?'W+H':d+''}).join(' ');
 function gen(g,s0,lv){const pool=PL[s0]||Array.from({length:12},(_,r)=>[r,s0]);return()=>{const out=[];let last=-1;for(let i=0;i<10;i++){let j;do j=Math.floor(Math.random()*pool.length);while(j===last);last=j;const [r,set,sp]=pool[j],iv=IV[set],nm2=nameOf(g,set,r,sp&&sp.split(' ')[0]);
     const play=g==='c'?iv.map(v=>48+r+v):[...iv.map(v=>48+r+v),60+r],ms=g==='c'?iv.map(v=>48+(r+v)%12):[...iv.map(v=>48+(r+v)%12),r?48+r:60];
     const R0=sp?sp.split(' ')[0]:NAMES[r],q=g==='c'?`Play <b>${nm2}</b>.`:`Play <b>${nm2}</b>, from ${R0} up to ${R0}.`;
     out.push({k:g==='c'?'chord':'notes',q,ms,pcm:1,play:lv<2?play:undefined,demo:lv<2?'hide':undefined,hl:lv===0?{root:r,set}:null,again:1,ok:(sp?(g==='c'?sp:sp+' '+R0):ms.map(m=>NAMES[pcOf(m)]).join(' '))+'.'})}return out}}
 /* Jam: three free plays, each on one scale from the topic. Only its five keys sound, a hum marks home, the keys are lit */
 function jam(s0){const pool=PL[s0];return()=>{const ix=[...pool.keys()].sort(()=>Math.random()-.5);while(ix.length<3)ix.push(...ix);return ix.slice(0,3).map(j=>{const [r,set,sp]=pool[j],R0=sp.split(' ')[0];
     return{k:'jam',q:`Jam on <b>${nameOf('s',set,r,R0)}</b>: ${sp}. Only these keys play.`,n:16,only:IV[set].map(v=>(r+v)%12),drone:48+r,hl:{root:r,set},again:1,ok:'Five notes, no wrong ones.'}})}}
 const intro=(g,set,lv)=>{if(lv===3)return`Three jams on <b>${set}</b>. Only the scale’s five keys play and a hum marks home: play anything you like until the counter fills.`;const w=PL[set]?`${g==='c'?'chords':'scales'} from ${set}`:what(g,set).toLowerCase(),how=g==='c'?'Press its notes in any order, in any octave.':'Play it from the root up to the root again, in any octave.';
   return[`Ten random <b>${w}</b>. I’ll name each one, play it and light its keys: the root green, the rest amber. ${how}`,`Ten random <b>${w}</b>. I’ll name each one and play it. No lights: trust your ears. ${how}`,`Ten random <b>${w}</b>. I’ll only say the name. ${how}`][lv]};
 const dr={on:'keys',label:'name'},CD={c:'Name a chord and play it: major and minor by key colour, then diminished, augmented, sus, sevenths and more.',s:'Major, minor, pentatonic and blues scales from any root.',m:'The seven modes, Ionian to Locrian, from any root.'};
 GR.forEach(G=>{const topics=[],nodes=[];G.sets.forEach((set,ti)=>{topics.push({id:slug(set),n:what(G.id,set),d:sub(G.id,set),ic:G.id==='c'?'keys':'theory'});
   (PEN.includes(set)?[...LV,'Jam']:LV).forEach((lvn,lv)=>{const id=`x.${G.id}.${slug(set)}.${lv}`;
     nodes.push({id,n:lvn,tp:ti,proj:'theory',steps:[{do:'navigate',to:'controller:keys'},{do:'set',fn:()=>{document.body.classList.add('ldrill');document.body.classList.remove('ldrillp');exSetup(k=>dr[k]);xProg(0)}},
       {do:'talk',text:intro(G.id,set,lv),at:{y:17},next:true},{do:'drill',...dr,xp:1,n:lv===3?3:10,gen:lv===3?jam(set):gen(G.id,set,lv)}]})})});
   CH.push({id:'x'+G.id,n:G.n,d:CD[G.id],ic:G.id==='c'?'keys':'theory',ex:true,topics,nodes})});
 /* ---------- Chords from scales: each topic is a major key. Stack every other note of its scale to get its seven chords ---------- */
 {const KEYS=['C','G','F','D','B♭','A','E♭','E','A♭','B','D♭','F♯'],LET='CDEFGAB',NAT=[0,2,4,5,7,9,11],MAJ=IV['Major'];
  const pcN=n=>(NAT[LET.indexOf(n[0])]+(n[1]==='♯'?1:n[1]==='♭'?-1:0)+12)%12;
  /* the scale spelled from its key letter: one of each letter, sharps or flats as the key needs */
  const spell=k=>{const li=LET.indexOf(k[0]),r=pcN(k);return MAJ.map((v,i)=>{const L=LET[(li+i)%7],d=((r+v)%12-NAT[LET.indexOf(L)]+12)%12;return L+(d===1?'♯':d===11?'♭':'')})};
  const QN=['major','minor','minor','major','major','minor','diminished'],NUM=['I','ii','iii','IV','V','vi','vii°'],ORD=['1st','2nd','3rd','4th','5th','6th','7th'];
  const chordOf=(k,i)=>{const sc=spell(k),r=pcN(k),ns3=[0,2,4].map(j=>sc[(i+j)%7]),pcs=[0,2,4].map(j=>(r+MAJ[(i+j)%7])%12),root=pcs[0];
    return{r,root,sp:ns3.join(' '),name:`${ns3[0]} ${QN[i]}`,num:NUM[i],q:QN[i],ms:pcs.map(c=>48+c),play:pcs.map((c,j)=>48+root+((c-root+12)%12))}};
  const PROG=[[0,4,5,3],[0,5,3,4],[5,3,0,4],[0,3,4,0],[0,3,0,4]];
  const pickD=(n,last)=>{let i;do i=Math.floor(Math.random()*7);while(i===last&&n>1);return i};
  function kgen(k,lv){return()=>{const r=pcN(k),sc=MAJ.map(v=>(r+v)%12),hl={root:r,set:'Major'};
    if(lv===4){const out=[],P=[...PROG].sort(()=>Math.random()-.5).slice(0,2);P.forEach(pr=>{const lab=pr.map(i=>NUM[i]).join('–');pr.forEach((i,j)=>{const c=chordOf(k,i);
        out.push({k:'chord',q:`<b>${lab}</b> in ${k} major. Chord ${j+1} of 4: <b>${c.num}</b>, ${c.name}.`,ms:c.ms,pcm:1,hl,drone:48+r,again:1,ok:`${c.sp}.`})})});return out}
    const out=[];let last=-1;for(let n=0;n<10;n++){const i=pickD(10,last);last=i;const c=chordOf(k,i);
      if(lv===3){out.push({k:'pick',q:`A chord from ${k} major. Is it major, minor or diminished?`,o:['Major','Minor','Diminished'],a:['major','minor','diminished'].indexOf(c.q),
        ms:c.ms,play:c.play,demo:'hide',hl:null,again:1,ok:`${c.name}: ${c.sp}, the ${c.num} chord.`,why:`It’s ${c.q}: ${c.sp}, the ${c.num} chord.`});continue}
      const q=lv===0?`In ${k} major, build the chord on <b>${spell(k)[i]}</b>: take it, skip a note, take one, skip one, take one.`
        :lv===1?`In ${k} major, build the chord on the <b>${ORD[i]}</b> note.`:`In ${k} major, play <b>${c.num}</b>.`;
      out.push({k:'chord',q,ms:c.ms,pcm:1,only:lv===0?sc:null,guide:lv===0?[48+c.root]:null,hl:lv<2?hl:null,again:1,ok:`${c.sp}: <b>${c.name}</b>, the ${c.num} chord.`})}return out}}
  const KL=['Super easy','Easy','Normal','Ear','Progression'];
  const kintro=(k,lv)=>[`Every major key holds seven chords. Pick a note of the <b>${k} major</b> scale and stack every other note on it: that’s its chord. The scale is lit and only its keys play; the chord’s first note is marked. In every major key they go major, minor, minor, major, major, minor, diminished.`,
    `Ten chords from <b>${k} major</b>. I’ll name a note by its number in the scale; build the chord on it. The scale stays lit, but every key plays now.`,
    `Ten chords from <b>${k} major</b>, by numeral: capitals are major, small letters minor, ° diminished. No lights.`,
    `Ten chords from <b>${k} major</b>, by ear. Listen and pick: major sounds bright, minor darker, diminished tense. The speaker plays it again.`,
    `Two progressions in <b>${k} major</b>, one chord at a time, with a hum on ${k}. These four-chord loops carry countless songs.`][lv];
  const topics=[],nodes=[];KEYS.forEach((k,ti)=>{topics.push({id:'key'+slug(k.replace('♯','sharp').replace('♭','flat')),n:`Key of ${k}`,d:NUM.map((n,i)=>{const c=chordOf(k,i);return c.sp.split(' ')[0]+(c.q==='minor'?'m':c.q==='diminished'?'°':'')}).join(' '),ic:'keys'});
    KL.forEach((lvn,lv)=>nodes.push({id:`x.k.${topics[ti].id}.${lv}`,n:lvn,tp:ti,proj:'theory',steps:[{do:'navigate',to:'controller:keys'},{do:'set',fn:()=>{document.body.classList.add('ldrill');document.body.classList.remove('ldrillp');exSetup(k2=>dr[k2]);xProg(0)}},
      {do:'talk',text:kintro(k,lv),at:{y:17},next:true},{do:'drill',...dr,xp:1,n:lv===4?8:10,gen:kgen(k,lv)}]}))});
  /* Placement test: eight Normal-level questions from the chapters you'd skip (for Chords, from Chords itself). Seven right unlocks the chapter */
  const SAMP={xc:()=>{const st=GR[0].sets[Math.floor(Math.random()*GR[0].sets.length)];return gen('c',st,2)()[0]},xs:()=>{const st=GR[1].sets[Math.floor(Math.random()*GR[1].sets.length)];return gen('s',st,2)()[0]},
    xk:()=>kgen(KEYS[Math.floor(Math.random()*KEYS.length)],2)()[0],xm:()=>{const st=GR[2].sets[Math.floor(Math.random()*GR[2].sets.length)];return gen('m',st,2)()[0]}};
  PLACE=ci=>{const c=CH[ci],src=CH.slice(1,ci).filter(x=>SAMP[x.id]),use=src.length?src:[c],names=use.map(x=>x.n);
    const g=()=>Array.from({length:8},(_,i)=>({...SAMP[use[i%use.length].id](),again:1})).sort(()=>Math.random()-.5);
    return{id:'place.'+c.id,n:'Placement test',proj:'theory',steps:[{do:'navigate',to:'controller:keys'},{do:'set',fn:()=>{document.body.classList.add('ldrill');document.body.classList.remove('ldrillp');exSetup(k2=>dr[k2]);xProg(0)}},
      {do:'talk',text:`Placement test for <b>${esc(c.n)}</b>: eight questions from ${names.length>1?names.slice(0,-1).join(', ')+' and '+names[names.length-1]:names[0]}, at Normal level: no lights, no replays. Get seven right and ${esc(c.n)} opens now.`,at:{y:17},next:true},
      {do:'drill',...dr,xp:1,n:8,gen:g}]}};
  CH.splice(CH.findIndex(c=>c.id==='xs')+1,0,{id:'xk',n:'Chords from scales',d:'Build each key’s seven chords from its scale, by note, number, numeral and ear, then play progressions.',ic:'keys',ex:true,topics,nodes})}}
const topicOf=(c,ni)=>c.topics&&c.nodes[ni]?c.topics[c.nodes[ni].tp]:null;
const ALLN=CH.flatMap((c,ci)=>c.nodes.map((n,ni)=>({c,ci,n,ni})));
const BLOCK=st=>['demand','listen','check','quiz','sound','drill'].includes(st.do)||(st.do==='talk'&&st.next)||st.do==='wait';

/* ---------- progress ---------- */
const PKEY='reger.learn';/* streak: days in a row with at least one finished lesson (local dates) */
let P={done:{},last:null,all:false,info:false};try{Object.assign(P,JSON.parse(localStorage.getItem(PKEY))||{})}catch(e){}
const saveP=()=>{try{localStorage.setItem(PKEY,JSON.stringify(P))}catch(e){}};
const dayK=(d=0)=>{const t=new Date();t.setDate(t.getDate()+d);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
const streak=()=>{const k=P.sk;return k&&(k.last===dayK()||k.last===dayK(-1))?k.n:0};
function streakHit(){const k=P.sk||{n:0,last:null},t=dayK();if(k.last!==t){k.n=k.last===dayK(-1)?k.n+1:1;k.last=t}P.sk=k}
if(/[?&]learn=dev\b/.test(location.search)){P.all=true}
const chDone=c=>c.nodes.every(n=>P.done[n.id]);
const chOpen=ci=>P.all||ci===0||chDone(CH[ci-1])||!!(P.place&&P.place[CH[ci].id])||CH[ci].nodes.some(n=>P.done[n.id]);
/* a free chapter opens the first lesson of every topic */
const nOpen=(ci,ni)=>P.all||!!P.done[CH[ci].nodes[ni].id]||(chOpen(ci)&&(ni===0||!!P.done[CH[ci].nodes[ni-1].id]));
const resumeIdx=ci=>{const c=CH[ci],i=c.nodes.findIndex(n=>!P.done[n.id]);if(i>=0)return i;const l=c.nodes.findIndex(n=>n.id===P.last);return l>=0?l:0};

/* ---------- targets: lessons name things, these find them on screen ---------- */
const TG={'tbar.play':'#tbar #play','tbar.lib':'#libb','tbar.ctl':'#ctlb','main.settings':'#mix','main.projects':'#pre','main.learn':'#learnb',
  bpm:'#top .bpm','bpm.up':'#bpmUp',beatbar:'#top .bbt','bpm.down':'#bpmDown',master:'#master','gbar.set':'#gSet','gbb.close':'#gClose','gbb.mix':'#gMix',
  'bed.close':'#bClose','ctl.close':'#ctl .cclose','bed.pen':'#bed .bbar .pen',roll:'#prD','scene.add':'#scn [data-add]',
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
  if(k==='one'){const n=nodeOf(a);return n&&$(`#nodes .node[data-id="${n.id}"]`)}
  if(k==='step'){const b=R.prCell&&R.prCell(+a);return b&&virt(b.left,b.top,b.width,b.height)}
  if(k==='ctl.key')return one(`#ctl [data-m="${a}"]`);
  if(k==='ctl.pad')return one(`#ctl .pad[data-i="${a}"]`);
  if(k==='ctl.tab')return $(`#ctl [data-t="${a}"]`);return null}
const shown=e=>{if(!e||!e.isConnected)return false;if(e.virtual)return true;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
const list=x=>x==null?[]:Array.isArray(x)?x:[x];

/* ---------- overlay ---------- */
const ov=document.createElement('div');ov.id='lrn';ov.hidden=true;
ov.innerHTML=`<svg class="ldim" aria-hidden="true"><defs><mask id="lmask"><rect width="100%" height="100%" fill="#fff"/><g class="lholes"></g></mask></defs><rect width="100%" height="100%" mask="url(#lmask)"/></svg>
<div class="lrings"></div><div class="lhands"></div>
<div class="lbub" hidden role="status" aria-live="polite"><svg class="lbg" aria-hidden="true"><path/></svg><span class="lav" aria-hidden="true"><svg class="lsoot"></svg></span><div class="lflt" hidden><button class="lhear" hidden aria-label="Hear it"><svg class="li" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg></button><button class="lshow" hidden>Show me</button><button class="lgon" hidden>Continue</button></div><div class="lbt"><div class="ltx"></div><div class="lcnt"></div><div class="lbb"><button class="lrep" hidden>Hear again</button></div></div></div>
<div class="lxpb" hidden aria-hidden="true"><i></i></div>
<div class="lend" hidden role="dialog" aria-label="Lesson complete"></div>
<button class="lskip">Skip</button><button class="lxgo" hidden>Continue</button>
<div class="lskc" hidden role="dialog" aria-label="Skip this lesson?"><div class="lskd"><svg class="lsad" aria-hidden="true"></svg><h3>Skip this lesson?</h3><p>Your progress in this lesson will be lost.</p><div class="lebtn"><button class="lskno">Keep going</button><button class="lskyes">Skip</button></div></div></div>`;
document.body.append(ov);
let LY={hl:[],keys:[],ges:[],bub:null,self:new Set()};
function clearL(what='all'){if(what==='all'||what==='highlight'){LY.hl=[];LY.keys=[]}if(what==='all'||what==='gesture')LY.ges=[];if(what==='all'||what==='talk')LY.bub=null;drawL()}
/* ---------- old-game text reveal, with a blippy synthesized voice ---------- */
let VAC=null,TY=null,ENERGY=0;
const actx=()=>R.ac||VAC;
/* LFO shapes, as in the app's LFO modulator; x counts cycles */
const lfoV=(sh,x)=>{const c=Math.floor(x),p=x-c,hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
  switch(sh){case'Triangle':return 1-4*Math.abs(p-.5);case'Saw Up':return 2*p-1;case'Saw Down':return 1-2*p;case'Square':return p<.5?1:-1;case'Random':return hs(c)*2-1;
    case'Wander':{const a=hs(c)*2-1,b=hs(c+1)*2-1,s=(1-Math.cos(p*Math.PI))/2;return a+(b-a)*s}default:return Math.sin(p*Math.PI*2)}};
/* the voice is one note at a time: each blip is long enough to hear the voice LFO and cuts the one before it */
let VN=null;const VD=.24;
function blip(ch){const a=actx();if(!a||a.state!=='running')return;const t=a.currentTime,o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain(),c=ch.toLowerCase().charCodeAt(0);
  if(VN){try{VN.g.gain.cancelScheduledValues(t);VN.g.gain.setValueAtTime(VN.g.gain.value,t);VN.g.gain.linearRampToValueAtTime(0,t+.012);VN.o.stop(t+.02)}catch(e){}}
  const vow='aeiou'.includes(ch.toLowerCase()),C=curChar(),pk=(C.pitch??1),f0=(330+(c*37%9)*22+(vow?40:0))*pk,f1=(260+(c*13%7)*18)*pk;o.type='square';
  /* the voice LFO bends each note's pitch; its phase follows the clock, so it carries on from note to note */
  const L=C.vlfo;if(L&&L.shape&&L.shape!=='Off'&&L.depth){const N=64,cv=new Float32Array(N);for(let i=0;i<N;i++){const u=i/(N-1),tt=t+u*VD,b=u*VD<.06?f0*Math.pow(f1/f0,u*VD/.06):f1;cv[i]=b*Math.pow(2,L.depth*lfoV(L.shape,tt*L.rate)/12)}o.frequency.setValueCurveAtTime(cv,t,VD)}
  else{o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+.06)}
  f.type='lowpass';f.frequency.value=1800;f.Q.value=4;g.gain.setValueAtTime(0,t);const pv=.03*(C.vol??.5);if(pv<.0012)return;/* volume at zero: silent */g.gain.linearRampToValueAtTime(pv,t+.008);g.gain.setValueAtTime(pv,t+VD*.55);g.gain.exponentialRampToValueAtTime(.0008,t+VD);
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
function drawL(){const b=ov.querySelector('.lbub');if(!LY.bub){b.hidden=true;if(TY){clearTimeout(TY.t);TY=null}b.classList.remove('typing');b.querySelector('.ltx').innerHTML=''}else{b.hidden=false;const B=LY.bub,tx=b.querySelector('.ltx');if(tx.innerHTML!==B.text){const old=tx.textContent;tx.innerHTML=B.text;typeOut(tx,old)}b.querySelector('.lshow').hidden=!B.show;b.querySelector('.lflt .lhear').hidden=!B.hear;b.classList.toggle('rok',B.tint==='ok');b.classList.toggle('rno',B.tint==='no');b.querySelector('.lrep').hidden=!B.rep;b.querySelector('.lcnt').innerHTML=B.cnt||'';b.querySelector('.lcnt').hidden=!B.cnt}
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
  (LY.all||[]).forEach((x,i)=>{const e=tEl(x.e),r=ov.querySelector(`.lring[data-i="${i}"]`);if(!r)return;if(!shown(e)){r.style.display='none';return}const q=e.getBoundingClientRect(),rad=e.virtual?(/^step:/.test(x.e)?'12px':'50%'):(Math.min(q.width,q.height)>=q.width*.8&&getComputedStyle(e).borderRadius.includes('50%'))?'50%':'12px';
    if(SELF.test(x.e)&&!e.virtual){r.style.display='none';if(!e.classList.contains('lself')){e.classList.add('lself');LY.self.add(e)}if(x.dim)holes.push([q,rad]);return}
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
        /* the character sits outside the bubble: above it in the lower half of the screen, below it in the upper half */
    const fit=(x,y,anc)=>{let up=y+bh/2>vh/2;if(anc==='bottom'&&up){y+=AV}else if(anc==='top'&&!up){y-=AV}
      const BT=b.classList.contains('flt')?54:0,top0=up?m+AV:m,bot0=up?m+BT:m+Math.max(AV,BT);x=Math.max(m,Math.min(vw-bw-m,x));y=Math.max(top0,Math.min(vh-bh-bot0,y));
      return[x,y,y+bh/2>vh/2]};
    /* highlighted areas stay uncovered: try other spots when the bubble or the character would overlap one */
    const obs=[];(LY.all||[]).forEach(o=>{const t=tEl(o.e);if(t&&shown(t)){const q=t.getBoundingClientRect();obs.push([q.left-8,q.top-8,q.right+8,q.bottom+8])}});ov.querySelectorAll('.lskip,.lxpb,.lxgo').forEach(k=>{if(!k.hidden){const q=k.getBoundingClientRect();obs.push([q.left-6,q.top-6,q.right+6,q.bottom+6])}});
    /* other nodes on the table stay visible too, at a lower weight than the highlighted ones */
    const soft=[];if(R.view==='main')$$('#nodes .node').forEach(n=>{const q=n.getBoundingClientRect();if(q.width&&!obs.some(o=>o[0]<=q.left&&o[2]>=q.right&&o[1]<=q.top&&o[3]>=q.bottom))soft.push([q.left-4,q.top-4,q.right+4,q.bottom+4])});
    const ovl=(r,q)=>Math.max(0,Math.min(r[2],q[2])-Math.max(r[0],q[0]))*Math.max(0,Math.min(r[3],q[3])-Math.max(r[1],q[1]));
    const P0=fit(x,y,anc),FL=b.classList.contains('flt')?(b.querySelector('.lflt').offsetWidth||200):0,cost=c=>{const[x,y,up]=c,bb=[x,y,x+bw,y+bh],aa=up?[x+16,y-144,x+112,y-24]:[x+16,y+bh+22,x+112,y+bh+142],ff=FL?[x+bw-FL,y+bh+6,x+bw,y+bh+54]:null;let o=0;obs.forEach(q=>{o+=ovl(bb,q)+ovl(aa,q)+(ff?ovl(ff,q):0)});soft.forEach(q=>{o+=(ovl(bb,q)+ovl(aa,q))/3});return o*2+Math.hypot(x-P0[0],y-P0[1])};
    let best=P0,bc=cost(P0);
    if(bc>0&&(obs.length||soft.length)){const xs=[P0[0],m,(vw-bw)/2,vw-bw-m];for(let yy=m;yy<=vh-bh-m;yy+=20)for(const xx of xs){const c=fit(xx,yy,null),k=cost(c);if(k<bc){bc=k;best=c}}}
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
  {"id":"sine","n":"Sine","wave":{"type":"sine","lobes":5,"amp":0.1,"rot":0,"irr":0,"speed":-1.4,"size":0.95},"head":"#f07aa8","body":"#3aa860","bodySame":false,"outline":true,"eyes":{"style":"neutral","size":1,"gap":1,"y":-0.1,"pupil":0.55},"blush":false,"legs":true,"parts":{"eyes":{"x":0.3,"y":17.9},"blush":{"x":0.3,"y":15.1},"body":{"x":0.7,"y":1.5,"s":1.3,"r":-1},"legs":{"x":0.4,"y":-1.5,"s":1.1,"r":-1},"shape":{"x":0.3,"y":13.7}},"legGap":1.7,"pitch":1.45,"vlfo":{"shape":"Sine","rate":6,"depth":2.3}},
  {"id":"triangle","n":"Triangle","wave":{"type":"triangle","lobes":16,"amp":0.2,"rot":0,"irr":0,"speed":-1.4,"size":1.05},"head":"#ff6a3d","body":"#4fb3c9","bodySame":false,"outline":true,"eyes":{"style":"laugh","size":1,"gap":1,"y":-0.1,"pupil":0.55},"blush":false,"legs":true,"parts":{"eyes":{"x":0.6,"y":17.6,"s":0.9},"blush":{"x":0.6,"y":15.1},"body":{"x":0.7,"y":1.5,"s":1.3,"r":-1},"legs":{"x":0.4,"y":-1.5,"s":1.1,"r":-1},"shape":{"x":0.6,"y":11.8}},"legGap":1.1,"pitch":1.3,"vlfo":{"shape":"Triangle","rate":5,"depth":1.1}},
  {"id":"sawup","n":"Saw up","wave":{"type":"sawup","lobes":6,"amp":0.2,"rot":0,"irr":0,"speed":-1.4,"size":0.95},"head":"#ffc23d","body":"#5b7cfa","bodySame":false,"outline":true,"eyes":{"style":"happy","size":1,"gap":1.2,"y":-0.1,"pupil":0.7},"blush":false,"legs":true,"parts":{"shape":{"x":0.5,"y":13.4,"s":1.1},"eyes":{"x":0.5,"y":14.3,"s":0.9},"blush":{"x":0.5,"y":15.1},"body":{"x":0.7,"y":1.5,"s":1.3,"r":-1},"legs":{"x":0.4,"y":-1.5,"s":1.1,"r":-1}},"legGap":1.1,"pitch":1.6,"vlfo":{"shape":"Saw Up","rate":5.7,"depth":1.3}},
  {"id":"sawdown","n":"Saw down","wave":{"type":"sawdown","lobes":6,"amp":0.1,"rot":0,"irr":0,"speed":-1.4,"size":0.95},"head":"#5b7cfa","body":"#ffc23d","bodySame":false,"outline":true,"eyes":{"style":"sleepy","size":0.9,"gap":1,"y":-0.1,"pupil":0.65},"blush":false,"legs":true,"parts":{"eyes":{"x":0.3,"y":17.8,"s":0.95},"blush":{"x":0.3,"y":15.1},"body":{"x":0.7,"y":1.5,"s":1.3,"r":-1},"legs":{"x":0.4,"y":-1.5,"s":1.1,"r":-1},"shape":{"x":0.3,"y":13.7}},"legGap":1.7,"pitch":0.6,"vlfo":{"shape":"Saw Down","rate":5,"depth":1.8}},
  {"id":"square","n":"Square","wave":{"type":"square","lobes":6,"amp":0.1,"rot":0,"irr":0,"speed":-1.4,"size":0.95},"head":"#4fb3c9","body":"#ff6a3d","bodySame":false,"outline":true,"eyes":{"style":"angry","size":0.9,"gap":1.05,"y":-0.1,"pupil":0.6},"blush":false,"legs":true,"parts":{"shape":{"x":0.5,"y":13.4},"eyes":{"x":0.5,"y":17.4},"blush":{"x":0.5,"y":15.1},"body":{"x":0.7,"y":1.5,"s":1.3,"r":-1},"legs":{"x":0.4,"y":-1.5,"s":1.1,"r":-1}},"legGap":1.7,"pitch":0.65,"vlfo":{"shape":"Square","rate":5,"depth":8.8}},
  {"id":"random","n":"Random","wave":{"type":"random","lobes":13,"amp":0.15,"rot":0,"irr":0,"speed":-1.4,"size":0.95},"head":"#a46be8","body":"#ffc23d","bodySame":false,"outline":true,"eyes":{"style":"cute","size":1,"gap":1,"y":-0.1,"pupil":0.55},"blush":false,"legs":true,"parts":{"eyes":{"x":0.3,"y":14.7},"blush":{"x":0.3,"y":15.1},"body":{"x":0.7,"y":1.5,"s":1.3,"r":-1},"legs":{"x":0.4,"y":-1.5,"s":1.1,"r":-1},"shape":{"x":0.3,"y":13.7}},"legGap":1.7,"pitch":0.75,"vlfo":{"shape":"Random","rate":5,"depth":3}}];
const CKEY='reger.chars';let CHS={list:clone(CPRE.slice(0,1)),active:'sawup',v:4};try{const x=JSON.parse(localStorage.getItem(CKEY));if(x&&x.list&&x.list.length)CHS=x}catch(e){}
const saveC=()=>{try{localStorage.setItem(CKEY,JSON.stringify(CHS))}catch(e){}};
let LCH=null;/* a lesson can name its waveling */
const curChar=()=>(LCH&&CHS.list.find(c=>c.id===LCH))||CHS.list.find(c=>c.id===CHS.active)||CHS.list[0]||CPRE[0];
/* Wavelings: creatures made of waves, drawn in by grooves and vibes, with goosebumps whenever music plays.
   Each closes a lesson with a comment in their own voice */
const OUTRO={
  sine:['Smooth as a sine wave. You found the pocket and stayed right in it. I’m proud of you.','Mmm, that groove gave me goosebumps. Take a breath, you’ve earned it.','Nice and steady. Good music never rushes, and neither did you.','That was a whole vibe. Same time next lesson?','See? You’ve got rhythm in you. I could feel it from here.'],
  triangle:['Um… that was really good. I think? Sorry, grooves make me nervous.','You did it! I’d have missed a beat or two… maybe three.','That gave me goosebumps. Is it okay to say that? Okay. Good job.','I practise that one at night when nobody’s listening. You made it look easy.','W-well done! I’ll just… bop quietly over here.'],
  sawup:['Yes! That was a banger! I’m literally glowing right now!','Look at you, right in the pocket! Shine on, superstar!','Goosebumps everywhere! From here it’s straight up!','That groove? Chef’s kiss. The next one’s gonna be even brighter!','Woo! Turn it up, the whole table is sparkling!'],
  sawdown:['Yeah, that was… fine. Okay, it was good. Whatever. Don’t tell anyone I bopped.','Cool beat. I’m gonna lie down for one bar. Wake me at the drop.','Ugh, goosebumps. So annoying. Nice work though.','Whatever… you’re getting good at this. I mean it. Kinda.','Not bad. That tempo’s a lot for me, but I’ll allow it.'],
  square:['Knock knock. Who’s there? Four on the floor. Four on the floor who? Exactly. Great job!','I made a silly face on every beat you hit. You didn’t see? Totally on purpose.','My corners got goosebumps. Do you know how weird that feels? Very. Nice groove!','You’re so on beat my pixels lined up. Beep boop, well done.','I tried to dance, but I’m a square. Still counts! Great lesson.'],
  random:['Was that me or you? Doesn’t matter, it sounded amazing. Did I break anything? Phew.','I was a kick, then a snare, then confetti. Today I’m just proud of you.','Careful, careful… okay, nothing broke! And that groove was huge.','Who am I? Not sure. But I know a good beat when I hear one, and that was one.','I could shake the whole table if I wanted to. I won’t. But your beat almost did!']};
const outro=()=>{const L=OUTRO[curChar().id]||OUTRO.sine;return L[Math.floor(Math.random()*L.length)]};
const lum=h=>{const n=parseInt(h.slice(1),16);return((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)/255};
/* characters follow the app's colours: in any theme but Reger each colour maps, by its nearest palette colour, to the theme's category colour
   (pink to audio effects, orange to drums, yellow to MIDI effects, green to modulators, blue to instruments, violet to sounds), neutrals keep their
   place from darkest to lightest, and ink and outlines take the theme's shade. Stored colours never change, so Reger shows the originals */
const CPAL={'#f07aa8':'--cat-afx','#ff6a3d':'--cat-drums','#ffc23d':'--cat-mfx','#a8d84a':['--cat-mod','--cat-mfx'],'#3aa860':'--cat-mod','#4fb3c9':['--cat-inst','--cat-mod'],
  '#5b7cfa':'--cat-inst','#a46be8':'--cat-snd','#f07a5a':['--cat-afx','--cat-drums'],'#7a4b2a':['--cat-drums','--shade'],'#0d0b0f':'@dark','#1c1418':'@ink','#2a1d17':'@ink','#e9e4da':'@light','#fffdf7':'@white','#8fa3b8':'@mid'};
const CPK=Object.keys(CPAL).map(h=>[h,parseInt(h.slice(1),16)]),TCC={};
const hx=h=>{h=String(h||'').trim();if(/^#[0-9a-f]{3}$/i.test(h))h='#'+[...h.slice(1)].map(c=>c+c).join('');const m=/^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(h);if(m)h='#'+[m[1],m[2],m[3]].map(v=>(+v).toString(16).padStart(2,'0')).join('');return/^#[0-9a-f]{6}/i.test(h)?h.slice(0,7).toLowerCase():null};
const mixH=(a,b,t)=>{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);return'#'+[16,8,0].map(k=>Math.round((A>>k&255)*(1-t)+(B>>k&255)*t).toString(16).padStart(2,'0')).join('')};
function tc(h){const th=document.documentElement.dataset.theme||'reger',H=hx(h);if(!H||th==='reger'||!window.__tk)return h;const key=th+(document.documentElement.dataset.mode||'')+H;if(TCC[key])return TCC[key];
  const n=parseInt(H.slice(1),16),d=([,v])=>[16,8,0].reduce((s,k)=>s+((v>>k&255)-(n>>k&255))**2,0),near=CPK.reduce((a,b)=>d(b)<d(a)?b:a)[0],t=CPAL[near];
  const tk=k=>hx(window.__tk(k)),A=tk('--n-04'),Z=tk('--n-100'),lo=A&&Z&&lum(A)<lum(Z)?A:Z,hi=lo===A?Z:A;let r;
  if(t==='@dark')r=lo;else if(t==='@ink')r=tk('--shade')||lo;else if(t==='@light'||t==='@white')r=hi&&mixH(hi,lo||hi,t==='@light'?.08:0);else if(t==='@mid')r=lo&&hi&&mixH(lo,hi,.62);
  else if(Array.isArray(t)){const a=tk(t[0]),b=tk(t[1]);r=a&&b&&mixH(a,b,.5)}else r=tk(t);return TCC[key]=r||h}
addEventListener('reger-theme',()=>{for(const k in TCC)delete TCC[k];setTimeout(()=>document.querySelectorAll('svg').forEach(v=>{if(v._c)try{mountChar(v,v._c)}catch(e){}}),0)});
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
/* version 3: eyes (and blush) sit centred across the head */
if(CHS.v<3){CHS.list.forEach(c=>{const P=c.parts;if(!P)return;const sx=(P.shape&&P.shape.x)||0;['eyes','blush'].forEach(k=>{if(P[k])P[k].x=sx})});CHS.v=3;try{localStorage.setItem(CKEY,JSON.stringify(CHS))}catch(e){}}
/* version 4: the built-in characters were redesigned (Saw up is Happy, Square Angry, Random Cute) and Saw up leads: saved copies of them take the new defaults; your own stay */
if(CHS.v<4){CHS.list=CHS.list.map(c=>{const p=CPRE.find(p=>p.id===c.id);return p?clone(p):c});CHS.active='sawup';CHS.v=4;try{localStorage.setItem(CKEY,JSON.stringify(CHS))}catch(e){}}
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
/* ---------- eyes: one rigged eye, and every expression is a start and an end frame of that rig ----------
   A rig, per eye, in units of the eye's radius: open (0 shut, 1 as the lids say), scale, distance moved outward (dx), pupil x / y / size and how far it follows a look,
   and two lids. Each lid is a line across the eye: position, angle (degrees) and curve (an arc; ±1 is a half circle the eye's size);
   the eye shows between them. A lid's line draws its edge in ink (for shut eyes like ‿ or > <); trimmed, it only runs where the lids
   haven't crossed. The eyeball can be hidden for eyes that are only lines. Expressions keep the pupil's shape (round, or a rectangle
   with round corners), how long the move from start to end takes, and whether it loops back and forth. */
const RIG0={open:1,scale:1,dx:0,px:0,py:0,ps:.59,look:.59,up:{p:-1.15,a:0,k:0,ink:0},lo:{p:1.15,a:0,k:0,ink:0},ball:true,trim:true};
const rig=o=>{const r=clone(RIG0);if(o)for(const k in o){if(k==='up'||k==='lo')Object.assign(r[k],o[k]);else r[k]=o[k]}return r};
const MIRK=['px','dx','up.a','lo.a'],mirR=r=>{const m=clone(r);m.px=-m.px;m.dx=-(m.dx||0);m.up.a=-m.up.a;m.lo.a=-m.lo.a;return m};
const symF=o=>{const L=rig(o);return{L,R:mirR(L)}},twoF=(l,r)=>({L:rig(l),R:rig(r)});
const PUP0={shape:'round',w:1,h:1,r:.5};
/* every eye sits the same distance apart (dx, the standard spacing) in every frame; parF builds a frame from the left eye:
   the right eye mirrors its distance and lid angles, its pupil looks the same way; ro overrides parts of the right eye */
const EDST=.14,parF=(o,ro)=>{const L=rig(Object.assign({dx:-EDST},o)),R=clone(L);R.dx=-L.dx;R.up.a=-L.up.a||0;R.lo.a=-L.lo.a||0;if(ro)for(const k in ro){if(k==='up'||k==='lo')Object.assign(R[k],ro[k]);else R[k]=ro[k]}return{L,R}};
const EXD=(id,n,b,more)=>Object.assign({id,n,pupil:clone(PUP0),dur:220,loop:false,a:parF({}),b},more||{});
const EPRE=[EXD('neutral','Neutral',parF({})),
  EXD('content','Content',parF({scale:.96,up:{p:0,k:-1,ink:1},lo:{p:0,k:1}})),
  EXD('sleepy','Sleepy',parF({py:.27,ps:.5,look:.25,up:{p:.202,a:.993}})),
  EXD('angry','Angry',parF({px:-.03,py:.27,ps:.53,look:.25,up:{p:.136,a:20.771}})),
  EXD('peek','Peek',parF({px:.285,py:-.261,ps:.5,look:.25,lo:{p:.027,a:12.749,k:-.12}})),
  EXD('skeptical','Skeptical',parF({px:.016,py:-.094,ps:.5,look:.25,up:{p:-.276,a:.493},lo:{p:.007,a:-.245}},{up:{p:-.4,a:-5.438,k:.105},lo:{k:.12}})),
  EXD('squint','Squint',parF({ps:.36,look:.45,up:{p:-.121,a:2.184},lo:{p:.343,a:-3.314,k:.15}})),
  EXD('happy','Happy',parF({scale:.88,up:{p:0,k:1,ink:1},lo:{p:0,a:.139,k:-1}})),
  EXD('surprised','Surprised',parF({scale:1.08,ps:.3,look:.35})),
  EXD('blank','Blank',parF({up:{p:0,ink:1},lo:{p:0,a:-1.517}})),
  EXD('laugh','Laugh',parF({up:{p:-.28,a:24.8,ink:1},lo:{p:.28,a:-24.8,ink:1},ball:false})),
  EXD('cute','Cute',parF({ps:.77})),
  EXD('sad','Sad',parF({px:.002,py:.199,ps:.53,look:.25,up:{p:.115,a:-13.635,k:.182}}),{dur:240}),
  EXD('dizzy','Dizzy',parF({scale:.85,up:{p:0,a:45,ink:1},lo:{p:0,a:-45,ink:1},ball:false,trim:false})),
  EXD('side','Side-eye',parF({px:-.333,py:-.011}))];
const EKEY='reger.eyes';let EYS={list:[]};try{const x=JSON.parse(localStorage.getItem(EKEY));if(x&&x.list)EYS=x}catch(e){}
/* version 3: the built-in expressions were redrawn (half-circle lids, one eye spacing): saved copies of them take the new defaults; your own stay, at the standard spacing */
if((EYS.pv||1)<3){EYS.list=EYS.list.filter(e=>!EPRE.some(p=>p.id===e.id));EYS.list.forEach(e=>['a','b'].forEach(f=>{if(e[f]){if(e[f].L)e[f].L.dx=-EDST;if(e[f].R)e[f].R.dx=EDST}}));EYS.pv=3}
/* built-in expressions come first (your edits to them are kept); your own follow */
{const nf=F=>({L:rig(F&&F.L),R:rig(F&&(F.R||F.L))}),by=Object.fromEntries(EYS.list.map(e=>[e.id,e]));
  EYS.list=[...EPRE.map(p=>by[p.id]||clone(p)),...EYS.list.filter(e=>!EPRE.some(p=>p.id===e.id))].map(e=>Object.assign(e,{pupil:Object.assign(clone(PUP0),e.pupil),a:nf(e.a),b:nf(e.b||e.a),dur:e.dur||220,loop:!!e.loop}))}
const saveE=()=>{try{localStorage.setItem(EKEY,JSON.stringify(EYS))}catch(e){}};
const EXOLD={round:'neutral',dot:'neutral',tall:'neutral'};
const exGet=id=>EYS.list.find(e=>e.id===id)||EYS.list[0];
const exId=(C,ex)=>{const id=ex||EXOLD[C.eyes.style]||C.eyes.style||'neutral';return exGet(id).id};
const lerpR=(A,B,t)=>{const o=clone(B),L=(a,b)=>a+(b-a)*t;for(const k of['open','scale','dx','px','py','ps','look'])o[k]=L(A[k]||0,B[k]||0);for(const l of['up','lo'])for(const k of['p','a','k','ink'])o[l][k]=L(A[l][k],B[l][k]);o.ball=L(+A.ball,+B.ball);o.trim=t<.5?A.trim:B.trim;return o};
/* where an expression's move is after ms: eased, once or back and forth */
const eyeT=(X,ms)=>{const d=Math.max(30,X.dur||220);let u=ms/d;if(X.loop){u=u%2;if(u>1)u=2-u}else u=Math.min(1,u);return(1-Math.cos(u*Math.PI))/2};
let EYID=0;const f2=n=>n.toFixed(2);
/* a lid's bend across the eye: an elliptical arc as tall as curve × the eye's radius, so curve ±1 makes a half circle the size of the eye (flat past the eye's edge) */
const ARC=u=>Math.sqrt(Math.max(0,1-u*u));
function eyeOne(x0,y0,Rb,r,pu,sw,ink,W){x0+=(r.dx||0)*Rb;const R=Rb*r.scale,ta=Math.tan(r.up.a*Math.PI/180),tb=Math.tan(r.lo.a*Math.PI/180),o=Math.max(0,Math.min(1,r.open));
  const U0=x=>R*(r.up.p+ta*x/R-r.up.k*ARC(x/R)),L0=x=>R*(r.lo.p+tb*x/R+r.lo.k*ARC(x/R));
  const U=x=>{const u=U0(x),m=(u+L0(x))/2;return m+(u-m)*o},Lo=x=>{const l=L0(x),m=(U0(x)+l)/2;return m+(l-m)*o};
  const P=a=>a.map(([x,y])=>`${f2(x0+x)},${f2(y0+y)}`).join(' '),top=[],bot=[];
  for(let i=0;i<=40;i++){const x=-R*Math.cos(i/40*Math.PI),c=Math.sqrt(Math.max(0,R*R-x*x)),t=Math.max(U(x),-c);top.push([x,t]);bot.push([x,Math.max(t,Math.min(Lo(x),c))])}
  const vis=`<polygon points="${P(top)} ${P(bot.reverse())}"/>`;
  const line=(fn,a)=>{if(!(a>.01))return'';const runs=[];let cur=[];for(let i=0;i<=48;i++){const x=-R+2*R*i/48,y=fn(x),c=Math.sqrt(Math.max(0,R*R-x*x));
      if(Math.abs(y)<=c+1e-6&&(!r.trim||U(x)<=Lo(x)+R*.02))cur.push([x,y]);else if(cur.length){runs.push(cur);cur=[]}}if(cur.length)runs.push(cur);
    return runs.filter(q=>q.length>1).map(q=>`<polyline points="${P(q)}" fill="none" stroke="${ink}" stroke-width="${f2(sw)}" stroke-linecap="round" stroke-linejoin="round" opacity="${f2(a)}"/>`).join('')};
  let eye='';const bo=+r.ball;
  if(bo>.01){const id='lec'+(++EYID),pr=r.ps*R,cx=x0+r.px*R,cy=y0+r.py*R;let ps;
    if(pu&&pu.shape==='rect'){const w=2*pr*(pu.w||1),h=2*pr*(pu.h||1),rr=Math.min(w,h)/2*(pu.r??.5);ps=`<rect x="${f2(cx-w/2)}" y="${f2(cy-h/2)}" width="${f2(w)}" height="${f2(h)}" rx="${f2(rr)}" fill="${ink}"/>`}
    else ps=`<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(pr)}" fill="${ink}"/>`;
    eye=`<g opacity="${f2(Math.min(1,bo))}"><clipPath id="${id}">${vis}</clipPath>${vis.replace('/>',` fill="${W}"/>`)}<g clip-path="url(#${id})"><g class="lpup" data-m="${f2(R*r.look)}">${ps}</g></g></g>`}
  return eye+line(U,r.up.ink)+line(Lo,r.lo.ink)}
/* the character's two eyes for expression ex (else its idle eyes), t of the way from the start frame to the end frame */
function eyesSVG(C,ex,t=1){const e=C.eyes,s=e.size,g=e.gap*EYX,y=CY-1+e.y*5,ink=tc('#1c1418'),W=tc('#fffdf7'),R=5.8*s,sw=1.7*s,X=exGet(exId(C,ex));
  const fr=k=>t>=1?X.b[k]:t<=0?X.a[k]:lerpR(X.a[k],X.b[k],t);
  return eyeOne(CX-g,y,R,fr('L'),X.pupil,sw,ink,W)+eyeOne(CX+g,y,R,fr('R'),X.pupil,sw,ink,W)}
/* plays an expression's move on a mounted character: from its start frame when the expression changes */
function tickEyes(v,ex,now){const C=v&&v._c;if(!C)return;const id=exId(C,ex),X=exGet(id);if(v._ex!==id){v._ex=id;v._et=now;v._ek=-1}
  const t=eyeT(X,now-v._et);if(t===v._ek)return;v._ek=t;const le=v.querySelector('.leyes');if(le)le.innerHTML=eyesSVG(C,id,t)}
/* builds the character's SVG content; legs and torso are the shared body */
const PC=C=>{const y=CY-1+C.eyes.y*5;return{legs:[24,51],body:[24,41],shape:[CX,CY],eyes:[CX,y],blush:[CX,y+6.5]}};
const PART=(C,k)=>(C.parts||{})[k]||{};
const ptf=(C,k)=>{const p=PART(C,k),[cx,cy]=PC(C)[k];return`translate(${((p.x||0)+cx).toFixed(2)} ${((p.y||0)+cy).toFixed(2)}) rotate(${(p.r||0).toFixed(1)}) scale(${p.s||1}) translate(${-cx} ${-cy})`};
/* local point of part k -> character coordinates */
const tpt=(C,k,x,y)=>{const p=PART(C,k),[cx,cy]=PC(C)[k],s=p.s||1,a=(p.r||0)*Math.PI/180,u=(x-cx)*s,v=(y-cy)*s;return[cx+(p.x||0)+u*Math.cos(a)-v*Math.sin(a),cy+(p.y||0)+u*Math.sin(a)+v*Math.cos(a)]};
function charSVG(C){const body=tc(C.bodySame?C.head:C.body),st=C.outline?` stroke="${tc('#2a1d17')}" stroke-width="1.3" stroke-linejoin="round"`:'',e=C.eyes,g=e.gap*EYX,y=CY-1+e.y*5;
  const legs=C.legs===false?'':`<g data-part="legs" transform="${ptf(C,'legs')}"><g class="llegs"><g transform="translate(${(-3*((C.legGap??1)-1)).toFixed(2)} 0)"><path class="lleg" d="M18.4,44 V55 A2.6,2.6 0 0 0 23.6,55 V44Z" fill="${shade(body,.92)}"${st}/></g><g transform="translate(${(3*((C.legGap??1)-1)).toFixed(2)} 0)"><path class="lleg r" d="M24.4,44 V55 A2.6,2.6 0 0 0 29.6,55 V44Z" fill="${shade(body,.92)}"${st}/></g></g></g><g data-part="body" transform="${ptf(C,'body')}"><ellipse cx="24" cy="41" rx="9" ry="7.5" fill="${body}"${st}/></g>`;
  return`${legs}<g data-part="shape" transform="${ptf(C,'shape')}"><path class="lhead" fill="${tc(C.head)}"${st}/></g><g data-part="eyes" transform="${ptf(C,'eyes')}"><g class="leyes">${eyesSVG(C)}</g></g>${C.blush?`<g data-part="blush" transform="${ptf(C,'blush')}"><ellipse cx="${CX-g-5}" cy="${y+6.5}" rx="3.2" ry="2" fill="${tc('#f07a5a')}" opacity=".85"/><ellipse cx="${CX+g+5}" cy="${y+6.5}" rx="3.2" ry="2" fill="${tc('#f07a5a')}" opacity=".85"/></g>`:''}`}
function mountChar(svg,C){svg.setAttribute('viewBox','-6 -8 60 72');svg.innerHTML=`<g class="lbob">${charSVG(C)}</g>`;svg._c=C;svg._ex=undefined;svg.classList.toggle('dark',lum(hx(tc(C.head))||C.head)<.25)}
function animChar(svg,t,E,lx,ly){const C=svg._c;if(!C)return;svg.querySelector('.lhead').setAttribute('d',headPath(C,t,E));
  const ml=Math.hypot(lx,ly),sc=ml>1?1/ml:1;svg.querySelectorAll('.lpup').forEach(p=>{const m=+p.dataset.m;p.setAttribute('transform',`translate(${(lx*sc*m).toFixed(2)} ${(ly*sc*m).toFixed(2)})`)});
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
function faceTick(now){const v=ov.querySelector('.lsoot');if(!v||!v._c)return;tickEyes(v,faceNow(now)||null,now)}
function lessonChar(){const v=ov.querySelector('.lsoot');if(v)mountChar(v,curChar())}lessonChar();
(function loop(now){if(!ov.hidden){arrows();skipPos();{const d=ov.querySelector('.lskc');if(!d.hidden){const v=d.querySelector('.lsad');tickEyes(v,'sad',now||0);animChar(v,now||0,.15,0,.6)}}place();look(now||0);wobble(now||0);if(!ov.querySelector('.lbub').hidden){faceTick(now||0);animChar(ov.querySelector('.lsoot'),now||0,musE(),eyes.x,eyes.y)}}requestAnimationFrame(loop)})();
const bub=(o)=>{LY.bub=o;drawL()},upd=o=>{if(LY.bub){Object.assign(LY.bub,o);drawL()}};

/* ---------- engine ---------- */
let RUN=null,SNAP=null;const ABORT={};
/* while a lesson runs the page takes no browser gestures (scroll, pinch, double-tap zoom, selection, callouts) */
const lg=()=>document.body.classList.toggle('lgate',!!RUN);
const live=me=>{if(RUN!==me)throw ABORT};
async function waitFor(f,ms=4000){const t=Date.now();while(Date.now()-t<ms){try{if(f())return true}catch(e){}await sleep(60)}return false}
const closeLib=async()=>{const x=$('#libp .libx');if(document.body.classList.contains('libo')&&x){x.click();await waitFor(()=>!document.body.classList.contains('libo'),800)}};
async function toMain(){await closeLib();for(let k=0;k<6;k++){if(ctl()&&ctl().isOpen())ctl().closeCtl();const ed=!$('#bed').hidden||!$('#mst').hidden;
  if(!$('#mst').hidden){$('#mst').hidden=true;continue}
  if(!ed&&R.view==='main')return;R.back();await waitFor(()=>$('#bed').hidden&&(ed||R.view==='main'),1500);await sleep(120)}}
async function nav(to){const i=to.indexOf(':'),k=i<0?to:to.slice(0,i),a=i<0?'':to.slice(i+1);
  if(k==='controller'){if(!ctl().isOpen())ctl().openCtl();if(a)ctl().setTab(a);await sleep(250);return}
  await toMain();if(k==='main')return;
  if(k==='settings'){R.openMst();await sleep(250);return}
  if(k==='group'||k==='clip'){const n=k==='group'?(R.S.nodes.find(x=>x.id===a)||R.S.nodes.find(x=>x.type===a)):R.S.nodes.find(x=>x.placed&&x.placed[a]);if(!n)return;
    R.openKit0(n);await waitFor(()=>R.view==='kit');await sleep(350);if(k==='clip'){R.openClip(n,a);await sleep(350)}}}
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
  if(RUN&&RUN.ctlOK&&t.closest&&t.closest('#ctl .wk,#ctl .bk,#ctl .pad')){if(ty==='pointerdown')OKP.add(e.pointerId);return}
  /* one finger at a time: a second finger (pinch or two-finger zoom) is never allowed */
  if(RUN&&(ty==='pointerdown'&&OKP.size||ty==='touchstart'&&e.touches&&e.touches.length>1&&!(RUN.ctlOK&&t.closest&&t.closest('#ctl')))){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();return}
  const ok=()=>{if(ty==='pointerdown')OKP.add(e.pointerId);if(ty==='mousedown')okMouse=true};
  if(t.closest&&t.closest('#lrn .lbub,#lrn .lend,#lrn .lskip,#lrn .lskc,#lrn .lxgo')){ok();return}
  if(GATE&&GATE.els().some(x=>has(x,t))){if(ty==='pointerdown')GATE.hit=true;ok();return}
  /* highlights only take taps while a task waits for them (not while the lesson is just explaining); a drum-step task opens the whole step row, so a near miss still lands */
  if(RUN&&RUN.wait==='task'&&(LY.all||[]).some(x=>has(/^step:/.test(x.e)?document.getElementById('pg'):tEl(x.e),t))){ok();return}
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
        const tr=K&&K[d.id];if(tr&&tr.notes&&!tr.mute){const per=(tr.res||16)/16,s=Math.floor(p)*per;b=hasN(tr,s)&&p-Math.floor(p)<.85}}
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
    case'drill':await drill(me,st,fast,CH[me.ci].nodes[me.ni]);break;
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
function freshView(){const S=R.S;S.zoom=24;S.tab='pat';S.lane='vel';delete S.rz;if(S.ctl){['tab','lay','kpg','full','hl'].forEach(k=>delete S.ctl[k]);S.ctl.oct=3;S.ctl.bank=0}}
/* lessons in one topic build on each other: a lesson starts from the setup the previous one ended with, and the music keeps playing.
   Right after the previous lesson the table is simply kept; otherwise its saved end state is loaded */
const prevIn=(c,ni)=>{if(c.ex)return null;const n=c.nodes[ni],p=ni>0&&c.nodes[ni-1];return p&&(c.topics?p.tp===n.tp:true)?p:null};
const nextIn=(c,ni)=>{if(c.ex)return null;const n=c.nodes[ni],x=c.nodes[ni+1];return x&&(c.topics?x.tp===n.tp:true)?x:null};
let LIVE=null;/* id of the lesson whose end state is on the table right now */
async function loadData(d,play){await toMain();R.loadPreset(clone(d));freshView();await sleep(200);if(play&&!R.playing)R.start()}
async function loadProj(id){await toMain();const p=PROJ[id]||PROJ.empty;R.loadPreset(p.make(),p.n);freshView();await sleep(200)}
function enter(){try{if(!R.ac&&!VAC)VAC=new (window.AudioContext||window.webkitAudioContext)();VAC&&VAC.state!=='running'&&VAC.resume()}catch(e){}if(SNAP)return;R.pjFlush();SNAP={data:R.capturePreset(),all:clone(R.S)};R.setLearn(true);ov.hidden=false}
async function leave(){RUN=null;xProg(null);ov.querySelector('.lskc').hidden=true;LIVE=null;if(SNAP&&R.playing)R.stop();if(LCH){LCH=null;lessonChar()}lg();exReset();GATE=null;clearL();ov.querySelector('.lend').hidden=true;ov.hidden=true;if(!SNAP)return;await toMain();const s=SNAP;SNAP=null;R.setLearn(false);R.loadPreset(s.data);const keep=new Set(Object.keys(s.data));Object.keys(R.S).forEach(k=>{if(!keep.has(k)&&!(k in s.all))delete R.S[k]});Object.keys(s.all).forEach(k=>{if(!keep.has(k))R.S[k]=s.all[k]});
  document.body.classList.toggle('penon',!!R.S.pen);$$('.bbar .pen').forEach(b=>{b.classList.toggle('on',!!R.S.pen);b.setAttribute('aria-pressed',!!R.S.pen)});await closeLib();R.save()}
async function runNode(ci,ni,from=0,opt={}){const c=CH[ci],node=opt.node||c.nodes[ni];enter();FACE.base=FACE.flash=null;$('#lrs').hidden=true;const me={ci,ni,miss:opt.miss||0,skips:opt.skips||0,fast:!!opt.fast,from};RUN=me;xProg(null);lg();exReset();if(LCH!==(node.char||null)){LCH=node.char||null;lessonChar()}
  ov.querySelector('.lend').hidden=true;clearL();if(!opt.place)P.last=node.id;saveP();
  try{const pv=prevIn(c,ni),saved=pv&&P.setup&&P.setup[pv.id];
    if(opt.base)await loadData(opt.base.d,opt.base.play);
    else if(pv&&LIVE===pv.id&&SNAP){await toMain();await sleep(150)}
    else if(saved)await loadData(saved.d,saved.play);
    else await loadProj(node.proj);
    LIVE=null;if(!opt.base)me.base={d:R.capturePreset(),play:!!R.playing};else me.base=opt.base;
    for(let i=0;i<node.steps.length;i++){me.i=i;await step(me,node.steps[i],opt.fast||i<from)}}
  catch(e){if(e===ABORT)return{abort:1};console.error(e);RUN=null;lg();throw e}
  if(opt.place){const ok=!me.skips&&me.miss<=1;if(ok){P.place=P.place||{};P.place[c.id]=1}streakHit();saveP();RUN=null;lg();clearL();placeCard(ci,ok,me);return{miss:me.miss,skips:me.skips,pass:ok}}
  if(!opt.fast){P.done[node.id]=1;streakHit();if(nextIn(c,ni)){P.setup=P.setup||{};P.setup[node.id]={d:R.capturePreset(),play:!!R.playing}}saveP();clearL();try{await step(me,{do:'talk',text:outro(),next:true},false)}catch(e){if(e===ABORT)return{abort:1};throw e}}
  RUN=null;lg();clearL();if(!opt.fast){LIVE=node.id;endCard(ci,ni,me)}return{miss:me.miss,skips:me.skips}}
/* lesson pages: each ends at a step that waits for the user */
function stepFwd(){const me=RUN;if(!me)return;if(TY)TY.finish();if(me.wait==='next'&&me.next){const f=me.next;me.next=null;f()}}
function arrows(){const b=ov.querySelector('.lbub'),me=RUN,xs=document.body.classList.contains('lxsim'),xg=!!me&&me.wait==='next'&&xs,nx=!!me&&me.wait==='next'&&!xs,xb=ov.querySelector('.lxgo');if(xb.hidden===xg)xb.hidden=!xg;const fl=b.querySelector('.lflt'),sh=!b.querySelector('.lshow').hidden||!b.querySelector('.lflt .lhear').hidden,on=!!me&&(nx||sh),g=fl.querySelector('.lgon');if(g.hidden===nx)g.hidden=!nx;if(fl.hidden===on)fl.hidden=!on;b.classList.toggle('flt',on);ov.querySelector('.lbub').classList.toggle('task',!!me&&me.wait==='task')}
const SKREF=['#lrn .lxpb','#bed .edh','#ctl .ctop .bbt','#ctl .ctop','#top .bbt','#top'];
function skipPos(){const k=ov.querySelector('.lskip'),on=!!RUN&&ov.querySelector('.lend').hidden;if(k.hidden===on)k.hidden=!on;if(!on)return;
  let y=8;for(const q of SKREF){const e=one(q);if(e&&shown(e)){const r=e.getBoundingClientRect();if(r.width>=r.height){y=r.bottom+10;break}}}
  if(k._y!==y){k._y=y;k.style.top=y+'px'}}
function skipAsk(on){const d=ov.querySelector('.lskc');d.hidden=!on;if(on){const v=d.querySelector('.lsad'),S=CHS.list.find(c=>c.id==='sine')||CPRE[0];mountChar(v,S);v._sad=1}}
function placeCard(ci,ok,me){const c=CH[ci],e=ov.querySelector('.lend'),r=8-me.miss-me.skips;
  e.innerHTML=`<div class="lec"><h3>${ok?'Unlocked!':'Not yet'}</h3><p>${esc(c.n)}</p><p class="lsub">${Math.max(0,r)} of 8 right${ok?'':': you need 7. Keep going on the path, or try again.'}</p><p class="lstk">${I.flame}<b>${streak()}</b> day streak</p>
  <div class="lebtn"><button class="lmap" data-ci="${ci}">Map</button>${ok?`<button class="lstart" data-ci="${ci}">Start ${esc(c.n)}</button>`:`<button class="lplace" data-ci="${ci}">Try again</button>`}</div></div>`;e.hidden=false}
const startPlace=ci=>runNode(ci,0,0,{node:PLACE(ci),place:true});
function endCard(ci,ni,me){const c=CH[ci],last=ni>=c.nodes.length-1,e=ov.querySelector('.lend'),tp=topicOf(c,ni),ntp=!last&&tp&&topicOf(c,ni+1)!==tp;
  e.innerHTML=`<div class="lec"><h3>${last?'Chapter complete!':ntp?'Topic complete!':'Lesson complete!'}</h3><p>${ntp?esc(tp.n):esc(c.nodes[ni].n)}</p><p class="lstk">${I.flame}<b>${streak()}</b> day streak</p>
  <p class="lsub">${me.skips?`${me.skips} skipped`:me.miss?`${me.miss} mistake${me.miss>1?'s':''}`:'No mistakes'}</p><div class="lebtn"><button class="lmap">Map</button>${c.ex?`<button class="lagain" data-ci="${ci}" data-ni="${ni}">Again</button>`:''}${!last?`<button class="lgo">${ntp?'Next: '+esc(topicOf(c,ni+1).n):'Next lesson'}</button>`:ci<CH.length-1?'<button class="lgo">Next chapter</button>':''}</div></div>`;e.hidden=false}
ov.addEventListener('click',async e=>{if(TY&&e.target.closest('#lrn .lbub')&&!e.target.closest('.lcont,.lhear,.lflt')){TY.finish();return}if(TY&&e.target.closest('.lcont,.lhear,.lgon,.lxgo'))TY.finish();const b=e.target.closest('button');if(!b)return;
  if(b.classList.contains('lcont')||b.classList.contains('lgon')||b.classList.contains('lxgo')){stepFwd()}
  else if(b.classList.contains('lskip')){skipAsk(true)}
  else if(b.classList.contains('lskno')){skipAsk(false)}
  else if(b.classList.contains('lskyes')){const c=RUN;skipAsk(false);await leave();if(c&&c.ci!=null)openLearn(c.ci)}
  else if(b.classList.contains('lhear')){RUN&&RUN.hear&&RUN.hear()}
  else if(b.classList.contains('lshow')){RUN&&RUN.showMe&&RUN.showMe()}
  else if(b.classList.contains('lrep')){LY.bub&&LY.bub.rep&&LY.bub.rep()}
  else if(b.classList.contains('lmap')){const ci=b.dataset.ci!=null?+b.dataset.ci:CH.findIndex(c=>c.nodes.some(n=>n.id===P.last));await leave();openLearn(ci)}
  else if(b.classList.contains('lplace')){const ci=+b.dataset.ci;await leave();startPlace(ci)}
  else if(b.classList.contains('lstart')){const ci=+b.dataset.ci;await leave();runNode(ci,resumeIdx(ci))}
  else if(b.classList.contains('lagain')){const ci=+b.dataset.ci,ni=+b.dataset.ni;await leave();runNode(ci,ni)}
  else if(b.classList.contains('lgo')){const x=ALLN.find(x=>x.n.id===P.last),y=ALLN[ALLN.indexOf(x)+1];if(y)runNode(y.ci,y.ni)}});

/* ---------- Learn screen: one saga map ---------- */
const scr=document.createElement('section');scr.id='lrs';scr.hidden=true;scr.setAttribute('aria-label','Learn');
scr.innerHTML=`<div class="sgtop"><h2>Reger</h2><span class="sgstk" role="status"></span></div><div class="sheet"><div id="lrbody"></div></div>
<div class="bbar ltabs" role="toolbar" aria-label="Screens"><div class="ltset tabset"><button class="ltab on" aria-current="page" aria-selected="true" aria-label="Learn" title="Learn">${I.book}</button><button class="ltab" data-go="table" aria-label="Table" title="Table">${I.table}</button></div></div>`;document.body.append(scr);
/* one saga map for every chapter, climbing from the bottom like a patch on the table: a chapter is a white hub,
   its topics are coloured nodes and its lessons smaller nodes, all wired in order. Lit wires lead to what's open */
const CC=['snd','drums','inst','afx','mfx','mod'],ccOf=ci=>`var(--cat-${CC[ci%CC.length]})`;
function sagaCur(){const i=ALLN.findIndex(x=>x.n.id===P.last),ok=x=>!P.done[x.n.id]&&nOpen(x.ci,x.ni);
  return(i>=0?ALLN.slice(i+1).find(ok):null)||ALLN.find(ok)||ALLN[Math.max(0,i)]}
function sagaHTML(){const it=[];CH.forEach((c,ci)=>{it.push({t:'ch',ci});c.nodes.forEach((n,ni)=>{const tp=topicOf(c,ni);it.push({t:'st',ci,ni,tp:tp&&(ni===0||topicOf(c,ni-1)!==tp)?tp:null})})});
  const G={'st>st':86,'ch>st':112,'st>ch':92},cur=sagaCur();let y=250,k=0,lv=0;
  it.forEach((o,i)=>{if(i)y+=G[it[i-1].t+'>'+o.t]+(o.tp?10:0);o.y=y;
    if(o.t==='st'){if(o.tp)lv=0;o.x=50+Math.sin(k*.95)*28;k++;lv++;o.lv=lv;o.open=nOpen(o.ci,o.ni);o.cur=!!(cur&&cur.ci===o.ci&&cur.ni===o.ni&&o.open);o.prog=!!P.done[CH[o.ci].nodes[o.ni].id]}else o.open=chOpen(o.ci)});
  const H=y+90;it.forEach(o=>{o.y=H-o.y});
  /* wires only join lessons you've finished, and lead on to your next lesson */
  const path=it.filter(o=>o.t==='st'),wires=path.slice(1).map((o,i)=>{const a=path[i];return a.prog&&(o.prog||o.cur)?`<line x1="${a.x}" y1="${a.y}" x2="${o.x}" y2="${o.y}" vector-effect="non-scaling-stroke"/>`:''}).join('');
  const node=o=>{const c=CH[o.ci],cc=ccOf(o.ci);
    if(o.t==='ch')return`<div class="sgd${o.open?'':' locked'}" data-dv="${o.ci}" style="top:${o.y}px;--cc:${cc}"><span>${o.open?'':I.lock}${esc(c.n)}</span></div>`;
    const n=c.nodes[o.ni],dn=!!P.done[n.id];
    return`<div class="sg st${dn?' done':''}${o.open?'':' locked'}${o.cur?' cur':''} ${o.x<50?'r':'l'}" style="left:${o.x}%;top:${o.y}px;--cc:${cc}"><button class="sgn" data-ci="${o.ci}" data-ni="${o.ni}" aria-label="${o.tp||topicOf(c,o.ni)?esc((topicOf(c,o.ni)||{}).n)+': ':''}${esc(n.n)}${dn?', done':''}${o.open?'':', locked'}">${o.open?o.lv:I.lock}</button>
    <div class="sgl">${o.tp?`<small>${esc(o.tp.n)}</small>`:''}<span>${esc(n.n)}</span></div></div>`};
  return`<div class="lsaga" style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">${wires}</svg>${it.map(node).join('')}</div>`}
/* the floating card above the bottom bar: the chapter you're looking at, swapped as you scroll past its divider */
const sgf=document.createElement('button');sgf.className='sgf';sgf.hidden=true;scr.append(sgf);let sgfCi=-1;
function sgfShow(ci){if(ci===sgfCi&&!sgf.hidden)return;sgfCi=ci;const c=CH[ci],n=c.nodes.length,d=c.nodes.filter(x=>P.done[x.id]).length,open=chOpen(ci);
  sgf.style.setProperty('--cc',ccOf(ci));sgf.setAttribute('aria-label',`${c.n}: ${d} of ${n} lessons. Go to its next lesson`);
  sgf.classList.toggle('lk',!open);if(!open)sgf.setAttribute('aria-label',`${c.n} is locked. Take its placement test`);
  sgf.innerHTML=`<span class="sgfi">${open?I[c.ic]||I.book:I.lock}</span><span class="sgfb"><b>${esc(c.n)}</b><small>${open?esc(c.d):'Locked. Pass a short placement test to open it now.'}</small><span class="sgp"><i><i style="width:${d/n*100}%"></i></i><span>${d}/${n} lessons</span></span></span>${open?'':'<span class="sgft">Test out</span>'}`;
  sgf.hidden=false;sgf.classList.remove('swap');void sgf.offsetWidth;sgf.classList.add('swap')}
function sgfPick(){const dv=[...scr.querySelectorAll('.sgd')];if(!dv.length)return;const r=scr.getBoundingClientRect(),mid=r.top+r.height*.4;let ci=0;
  dv.forEach(d=>{if(d.getBoundingClientRect().top>=mid)ci=Math.max(ci,+d.dataset.dv)});sgfShow(ci)}
let sgfRaf=0;scr.addEventListener('scroll',()=>{if(!sgfRaf)sgfRaf=requestAnimationFrame(()=>{sgfRaf=0;sgfPick()})},{passive:true});
sgf.onclick=()=>{const ci=sgfCi;if(ci<0)return;if(!chOpen(ci)){startPlace(ci);return}const t=scr.querySelector(`.sg.st [data-ci="${ci}"][data-ni="${resumeIdx(ci)}"]`);if(t)t.scrollIntoView({block:'center',behavior:'smooth'})};
function renderL(ci){const b=$('#lrbody');b.innerHTML=sagaHTML();const n=streak(),k=scr.querySelector('.sgstk');k.classList.toggle('on',n>0);k.innerHTML=`${I.flame}<b>${n}</b>`;k.setAttribute('aria-label',`${n} day streak`);sgfCi=-1;const t=ci!=null&&ci>=0?b.querySelector(`.sg.st [data-ci="${ci}"][data-ni="${resumeIdx(ci)}"]`):b.querySelector('.sg.cur .sgn');
  pinScroll(t)}
/* the map opens at your next lesson (the bottom of the path on a first visit). The layout can still change after that (learn.css and the fonts
   arrive after this script on a first launch), so the position is put back whenever the map resizes, until you touch or scroll it */
let PIN=null;
function pinScroll(t){if(PIN)PIN.stop();const go=()=>{if(!PIN||scr.hidden)return;const e=t&&t.isConnected?t:null;if(e)e.scrollIntoView({block:'center'});else scr.scrollTop=scr.scrollHeight;sgfPick()};
  const ro=new ResizeObserver(go),sa=$('#lrbody .lsaga'),off=()=>{if(PIN)PIN.stop()},ev=['wheel','touchstart','pointerdown','keydown'];
  PIN={stop(){ro.disconnect();ev.forEach(k=>scr.removeEventListener(k,off));clearTimeout(this.tm);PIN=null},tm:setTimeout(off,4000)};
  if(sa)ro.observe(sa);ro.observe(scr);ev.forEach(k=>scr.addEventListener(k,off,{passive:true}));
  go();requestAnimationFrame(go);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(go)}
function openLearn(ci=null){scr.hidden=false;renderL(ci)}
scr.addEventListener('click',e=>{const t=e.target;
  const nb=t.closest('[data-ni]');if(nb){const ci=+nb.dataset.ci,ni=+nb.dataset.ni;if(!nOpen(ci,ni)){toast(chOpen(ci)?'Finish the lesson before it first':'Finish the chapter before it, or test out from the card below');return}runNode(ci,ni);return}});
/* Learn is the home screen; its bottom bar goes to the table or straight into the controller */
scr.querySelectorAll('.ltab[data-go]').forEach(b=>b.onclick=()=>{scr.hidden=true;if(b.dataset.go==='ctl'&&window.__ctl)__ctl.openCtl()});
/* close button at the left of the table's top bar: back to Learn, the home screen */
const lb=document.createElement('button');lb.id='learnb';lb.setAttribute('aria-label','Close table');lb.title='Close table';lb.innerHTML=I.x;$('#pre').before(lb);lb.onclick=()=>openLearn();

/* ---------- teaching tool, in the main Settings screen ---------- */
const stepTxt=st=>{const s=x=>esc(String(x).replace(/<[^>]+>/g,''));switch(st.do){
  case'navigate':return`to <b>${s(st.to)}</b>`;case'talk':return`“${s(st.text).slice(0,90)}${st.text.length>90?'…':''}”${st.next?' · waits for Next':''}`;
  case'highlight':return list(st.el).map(s).join(', ');case'keys':return'keys '+list(st.ms).join(', ');case'pads':return'pads '+list(st.is).join(', ');
  case'gesture':return`${st.g} on ${s(st.el||`${st.x}%, ${st.y}%`)}${st.to?' → '+s(st.to):''}`;case'transport':return st.play?'play':'stop';
  case'demand':return`tap ${list(st.el).map(s).join(', ')}${st.until?' · until done':''}`;case'listen':return st.seq.map(m=>s(m.key||m.m||m.i||m.t)).join(' → ')+(st.strict?' · in order':'');
  case'sound':return'plays '+list(st.notes).join(' ');case'quiz':return st.ear?`ear training: ${st.ear}`:`“${s(st.q)}”`;case'check':return'checks the result';case'drill':return`${st.gen?st.n:st.items.length} exercise${(st.gen?st.n:st.items.length)>1?'s':''} on the ${st.on||'keys'}`+(st.items?': '+st.items.map(x=>x.k).join(', '):', generated fresh each run');case'wait':return st.ms?st.ms+' ms':st.bars+' bars';case'set':return'changes the app';default:return''}};
function toolHTML(){return`<div id="ltool">
  <div class="row ltr"><button class="ld" data-lt="all" aria-pressed="${!!P.all}">Unlock all lessons</button><button class="ld" data-lt="reset">Reset progress</button></div>
  <h4>Lesson projects</h4><p class="note">Built into the app and never listed with your projects.</p>
  ${Object.entries(PROJ).map(([k,p])=>`<div class="ltp"><div><b>${esc(p.n)}</b><small>${k}</small><p>${esc(p.d)}</p></div></div>`).join('')}
  <h4>Characters</h4><p class="note">Make lesson characters: one shared body, a head shaped by a wave, your colours and eyes.</p><button class="ld" data-lt="chars">Open character maker</button>
  <h4>Eyes</h4><p class="note">Design the eyes every character uses: rig each expression's start and end frames, the pupil's shape and the move between them.</p><button class="ld" data-lt="eyes">Open eye designer</button>
  <h4>Chapters</h4><button class="ld" data-lt="test">Run every lesson automatically</button><div id="ltres"></div>
  ${CH.map((c,ci)=>`<details class="ltc"><summary><b>${esc(c.n)}</b> <small>${c.id} · ${c.nodes.length} lessons</small></summary>${c.nodes.map((n,ni)=>`${c.topics&&(ni===0||c.nodes[ni-1].tp!==n.tp)?`<h5 class="ltt">${esc(c.topics[n.tp].n)}</h5>`:''}<details class="ltn"><summary>${ni+1}. ${esc(n.n)} <small>${n.id} · ${PROJ[n.proj]?PROJ[n.proj].n:n.proj} · ${n.steps.length} steps${P.done[n.id]?' · done':''}</small></summary>
  <button class="ld" data-run="${ci}.${ni}.0">${I.play} Play lesson</button><ol>${n.steps.map((st,i)=>`<li><code>${st.do}</code><span>${stepTxt(st)}</span><button class="ld" data-run="${ci}.${ni}.${i}" aria-label="Start at step ${i+1}">From here</button></li>`).join('')}</ol></details>`).join('')}</details>`).join('')}</div>`}
/* hidden screen: five quick taps on an invisible button at the right of the Settings top bar */
const tsc=document.createElement('section');tsc.id='ltsc';tsc.hidden=true;tsc.setAttribute('aria-label','Teaching tool');
tsc.innerHTML=`<div class="sheet"><h2 class="ltsh">Teaching tool</h2><div class="ltsb"></div></div><div class="bbar" role="toolbar" aria-label="Screen"><button class="bcl" id="ltscClose" aria-label="Close">${I.x}</button></div>`;document.body.append(tsc);
function openTool(){tsc.querySelector('.ltsb').innerHTML=toolHTML();tsc.hidden=false;tsc.scrollTop=0}
{const h=$('#mst .edh'),sec=document.createElement('button');sec.className='lsec';sec.tabIndex=-1;sec.setAttribute('aria-hidden','true');h.append(sec);
  /* counted on pointerdown, not click: iOS swallows clicks in a fast run of taps (double-tap zoom). Holding the Settings title for a second works too */
  let n=0,t=0;sec.addEventListener('pointerdown',e=>{e.preventDefault();const now=Date.now();n=now-t<900?n+1:1;t=now;if(n>=5){n=0;openTool()}});
  const tt=h.querySelector('h2');if(tt){let lp=0;const end=()=>{clearTimeout(lp);lp=0};tt.addEventListener('pointerdown',()=>{end();lp=setTimeout(()=>{lp=0;openTool()},1000)});['pointerup','pointercancel','pointerleave'].forEach(ev=>tt.addEventListener(ev,end));tt.addEventListener('contextmenu',e=>e.preventDefault())}}
tsc.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='ltscClose'){tsc.hidden=true;return}if(!b.closest('#ltool'))return;
  if(b.dataset.lt==='all'){const k='all';P[k]=!P[k];saveP();b.setAttribute('aria-pressed',P[k]);return}
  if(b.dataset.lt==='chars'){openCM();return}
  if(b.dataset.lt==='eyes'){openED();return}
  if(b.dataset.lt==='reset'){if(b.dataset.sure){P.done={};P.last=null;P.sk=null;saveP();b.textContent='Progress reset';delete b.dataset.sure;$('#ltool').outerHTML=toolHTML();return}b.dataset.sure=1;b.textContent='Tap again to reset';return}
  if(b.dataset.run){const[ci,ni,i]=b.dataset.run.split('.').map(Number);tsc.hidden=true;$('#mst').hidden=true;runNode(ci,ni,i);return}
  if(b.dataset.lt==='test'){tsc.hidden=true;$('#mst').hidden=true;const out=[];for(const x of ALLN){let r;try{r=await runNode(x.ci,x.ni,0,{fast:true});r=r&&!r.abort?'pass':'stopped'}catch(err){r='fail: '+err.message}out.push([x.n.id,x.n.n,r]);}
    await leave();openTool();await sleep(50);$('#ltres').innerHTML=`<ul class="ltr2">${out.map(([id,n,r])=>`<li class="${r==='pass'?'ok':'no'}"><code>${id}</code> ${esc(n)}: ${esc(r)}</li>`).join('')}</ul>`;$('#ltres').scrollIntoView({block:'center'})}});

/* ---------- character maker (teaching tool) ---------- */
const CS=[['Name','text','n'],
  ['Wave','wave','wave.type',Object.entries(WN).map(([k,n])=>[k,n.replace(' U',' u').replace(' D',' d')])],
  ['Repeats','range','wave.lobes',0,80,1],['Depth','range','wave.amp',0,.5,.05],['Circle size','range','wave.size',.6,1.4,.05],['Travel','range','wave.speed',-3,3,.1],
  ['Shape color','color','head'],['Body color','seg','bodySame',[[true,'Same as shape'],[false,'Own color']]],['','color','body',c=>!c.bodySame],['Leg spacing','range','legGap',.3,2.2,.05,c=>c.legs!==false],['Outline','toggle','outline'],
  ['Idle eyes','seg','eyes.style','EXN'],
  ['Eye size','range','eyes.size',.6,1.6,.05],['Spacing','range','eyes.gap',.6,1.6,.05],['Height','range','eyes.y',-1,1,.05],['Blush','toggle','blush']];
const VS=[['Volume','range','vol',0,1,.05],['Talk pitch','range','pitch',.5,2,.05],
  ['Voice LFO','seg','vlfo.shape',[['Off','Off'],['Sine','Sine'],['Triangle','Triangle'],['Saw Up','Saw up'],['Saw Down','Saw down'],['Square','Square'],['Random','Random'],['Wander','Wander']]],
  ['LFO rate','range','vlfo.rate',.1,20,.1,c=>c.vlfo.shape!=='Off'],['LFO depth','range','vlfo.depth',0,12,.1,c=>c.vlfo.shape!=='Off']];
const SW=['#0d0b0f','#ff6a3d','#ffc23d','#a8d84a','#3aa860','#4fb3c9','#5b7cfa','#a46be8','#f07aa8','#e9e4da','#8fa3b8','#7a4b2a'];
const gp=(o,p)=>p.split('.').reduce((a,k)=>a&&a[k],o),spth=(o,p,v)=>{const k=p.split('.'),l=k.pop();k.reduce((a,x)=>a[x],o)[l]=v};
let EDIT=null,CMraf=0,ptr={x:0,y:0};
const cm=document.createElement('section');cm.id='lcm';cm.hidden=true;cm.setAttribute('aria-label','Character maker');
cm.innerHTML=`<div class="sheet"><div class="edh"><span style="width:44px"></span><h2>Characters<small>Maker</small></h2><span style="width:44px"></span></div>
<div class="lcmtop"><div class="lcmcv"><svg class="lcmpv" aria-label="Character canvas"></svg><svg class="lcmov" aria-hidden="true"></svg><div class="lzm"><button data-z="-1" aria-label="Zoom out">−</button><button data-z="0" class="lzv">100%</button><button data-z="1" aria-label="Zoom in">+</button></div></div><div class="lvoice"><h4>Voice</h4><button class="ld" data-cm="talk">Talk</button><div class="lvox"></div></div><p class="lhint2">Drag a part to move it. Pinch or scroll to zoom, drag the background to pan.</p>
<div class="lparts"><div class="lseg lpsel"></div><div class="lpt"><label>Size<input type="range" data-pt="s" min=".4" max="2" step=".05"></label><button class="ld" data-cm="preset">Reset part</button></div></div></div>
<h4>Characters</h4><div class="lcml"></div><div class="row ltr"><button class="ld" data-cm="json">Copy JSON</button><button class="ld" data-cm="jsonall">Copy all as JSON</button><button class="ld" data-cm="eyes">Design eyes</button></div><div class="ljson" hidden><textarea readonly rows="8" aria-label="Character JSON"></textarea><p class="note"></p></div>
<div class="lcmc"></div></div><div class="bbar" role="toolbar" aria-label="Screen"><button class="bcl" id="lcmClose" aria-label="Close">${I.x}</button></div>`;document.body.append(cm);
const ed=()=>CHS.list.find(c=>c.id===EDIT)||curChar();
function cmList(){const L=cm.querySelector('.lcml');L.innerHTML=CHS.list.map(c=>`<button class="lchip${c.id===EDIT?' on':''}" data-ch="${c.id}"><svg></svg><span>${esc(c.n)}</span></button>`).join('');
  L.querySelectorAll('[data-ch]').forEach(b=>{const s=b.querySelector('svg'),c=CHS.list.find(x=>x.id===b.dataset.ch);mountChar(s,c);animChar(s,0,0,0,0)});}
const CDEF={vol:.5,pitch:1,legGap:1,'wave.size':1,'wave.irr':0,'wave.speed':1,'wave.rot':0};
function cmCtl(){const c=ed(),rows=L=>L.map(([lab,t,p,a,b,s,w])=>{if(a==='EXN')a=EYS.list.map(e=>[e.id,e.n]);if(typeof a==='function'&&!a(c)||w&&!w(c))return'';const v=gp(c,p)??CDEF[p];
  const row=h=>`<div class="lcr${lab?'':' lcrs'}"><label>${lab}</label>${h}</div>`;
  if(t==='text')return row(`<input type="text" data-p="${p}" value="${esc(v)}" maxlength="24">`);
  if(t==='wave')return row(`<div class="lseg">${a.map(([k,n])=>`<button data-p="${p}" data-v='${JSON.stringify(k)}' aria-pressed="${v===k}">${n}</button>`).join('')}</div><div class="lwed"><svg viewBox="0 0 240 96" aria-label="Wave preview"></svg><p class="note">The wave, wrapped around the circle ${Math.round(c.wave.lobes)} times. Travel moves it around the circle; below zero it goes the other way.</p></div>`);
  if(t==='seg')return row(`<div class="lseg">${a.map(([k,n])=>`<button data-p="${p}" data-v='${JSON.stringify(k)}' aria-pressed="${v===k}">${n}</button>`).join('')}</div>`);
  if(t==='range')return row(`<input type="range" data-p="${p}" min="${a}" max="${b}" step="${s}" value="${v}"><output>${+(+v).toFixed(2)}</output>`);
  if(t==='toggle')return row(`<button class="ld" data-p="${p}" data-tog aria-pressed="${v!==false&&!!v}">${v!==false&&v?'On':'Off'}</button>`);
  if(t==='color')return row(`<div class="lsw">${SW.map(h=>`<button data-p="${p}" data-v='"${h}"' style="background:${tc(h)}" aria-label="${h}" aria-pressed="${v===h}"></button>`).join('')}<input type="color" data-p="${p}" value="${v}"></div>`)}).join('');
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
  const f=now=>{if(cm.hidden)return;const r=s.getBoundingClientRect(),dx=ptr.x-(r.left+r.width/2),dy=ptr.y-(r.top+r.height*.35),d=Math.hypot(dx,dy)||1,k=Math.min(1,d/120);tickEyes(s,null,now);animChar(s,now,musE(),dx/d*k,dy/d*k);drawOv();CMraf=requestAnimationFrame(f)};CMraf=requestAnimationFrame(f)}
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
  if(k==='eyes'){openED(ed().eyes.style);return}
  if(k==='talk'){try{if(!R.ac&&!VAC)VAC=new (window.AudioContext||window.webkitAudioContext)();VAC&&VAC.resume()}catch(e){}const w='hello there, let us make some music';let i=0;const tk=setInterval(()=>{const ch=w[i++];if(ch==null){clearInterval(tk);return}if(/[a-z]/.test(ch)&&i%2)blip(ch)},40);return}
  const p=b.dataset.p;if(!p)return;
  if(b.hasAttribute('data-tog')){const v=!(gp(ed(),p)!==false&&!!gp(ed(),p));cmSet(p,v);if(p==='legs'){cmCtl();return}b.setAttribute('aria-pressed',v);b.textContent=v?'On':'Off';return}
  const v=JSON.parse(b.dataset.v);cmSet(p,v);if(p==='bodySame'||p==='eyes.style'||p==='vlfo.shape'){cmCtl();cmPv();return}if(p==='wave.type')drawWed();b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(b.closest('.lsw')){const ci=b.parentElement.querySelector('input[type=color]');if(ci)ci.value=v}});

/* ---------- eye designer (teaching tool): rig each expression's start and end frames; the characters use these eyes ----------
   The eyes fill the screen with their handles; the bar on top, the toolbar below and the sheets float over them.
   Both eyes always move together (mirrored), except during a drag while a second finger touches the screen, or Ctrl / Cmd is held:
   then only the dragged eye's handle moves. */
let EDX='neutral',EFR='b',EPLAY=0,EDraf=0,EDG=null,ETB='def',ESH=null,ECLIP=null;
const EI={layers:SV('<path d="m12 3 9 4.5-9 4.5-9-4.5z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>'),
  anim:SV('<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z"/>'),
  copy:SV('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>'),
  paste:SV('<rect x="5" y="5" width="14" height="16" rx="2.5"/><path d="M9 5V3.5h6V5M9 11h6M9 15h4"/>'),
  more:SV('<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>'),
  plus:SV('<path d="M12 5v14M5 12h14"/>'),minus:SV('<path d="M5 12h14"/>'),
  dup:SV('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M14 11v6M11 14h6M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>'),
  del:SV('<path d="M4 7h16M10 7V4.5h4V7M6.5 7l1 13h9l1-13"/>'),reset:SV('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>'),
  round:SV('<circle cx="12" cy="12" r="7"/>'),rect:SV('<rect x="6.5" y="4" width="11" height="16" rx="3.5"/>'),line:SV('<path d="M3 15c4-6.5 14-6.5 18 0"/>'),
  play:SV('<path d="M7 5v14l12-7z"/>'),stop:SV('<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>'),
  loop:SV('<path d="M17 2.5 20.5 6 17 9.5"/><path d="M3.5 11.5V10a4 4 0 0 1 4-4h13"/><path d="M7 21.5 3.5 18 7 14.5"/><path d="M20.5 12.5V14a4 4 0 0 1-4 4h-13"/>'),
  fa:SV('<path d="M6 5v14M18 6v12l-8-6z"/>'),fb:SV('<path d="M18 5v14M6 6v12l8-6z"/>'),
  eye:SV('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
  size:SV('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8.5" stroke-dasharray="2 3"/>'),
  dist:SV('<circle cx="5.5" cy="12" r="3"/><circle cx="18.5" cy="12" r="3"/><path d="M10 12h4"/>'),
  dur:SV('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/>'),
  json:SV('<path d="M8 4c-2 0-2.5 1-2.5 3v2c0 1.5-1 3-2.5 3 1.5 0 2.5 1.5 2.5 3v2c0 2 .5 3 2.5 3M16 4c2 0 2.5 1 2.5 3v2c0 1.5 1 3 2.5 3-1.5 0-2.5 1.5-2.5 3v2c0 2-.5 3-2.5 3"/>')};
const edS=document.createElement('section');edS.id='led';edS.hidden=true;edS.setAttribute('aria-label','Eye designer');
const eb=(k,lab,ic,more='')=>`<button class="lei" data-ed="${k}" aria-label="${lab}" title="${lab}"${more}>${ic}</button>`;
edS.innerHTML=`<svg class="ledpv" aria-label="Eyes preview"></svg>
<div class="ledtop" role="toolbar" aria-label="Eye designer">${eb('close','Close',I.x)}<div class="ledttl"><b></b><small></small></div>
${eb('list','Expressions',EI.layers,' aria-pressed="false"')}${eb('anim','Animation',EI.anim,' aria-pressed="false"')}${eb('copy','Copy pose',EI.copy)}${eb('paste','Paste pose',EI.paste)}${eb('act','Actions',EI.more,' aria-pressed="false"')}</div>
<div class="ledtb" role="toolbar" aria-label="Tools"></div><div class="ledsh" hidden><div class="ledsp"></div></div>`;document.body.append(edS);
const edX=()=>exGet(EDX),edF=()=>edX()[EFR],isPre=X=>EPRE.some(p=>p.id===X.id);
/* the eyes, big, centred on the whole screen in the current character's colour */
function edGeo(){const C=curChar(),e=C.eyes,g=e.gap*EYX,y=CY-1+e.y*5,R=5.8*e.size,w=Math.max(2*g+R*3.6,R*7),h=R*6.2;return{C,g,y,R,w,h}}
const edX0=(k,r,g,R)=>CX+(k==='R'?g:-g)+(r.dx||0)*R;
/* a lid's own line (before open / close blends the lids together) at x across the eye, and the part its curve adds */
const lidK=(l,r,Rs,x)=>(l==='up'?-1:1)*Rs*r[l].k*ARC(x/Rs),lidY=(l,r,Rs,x)=>Rs*r[l].p+Math.tan(r[l].a*Math.PI/180)*x+lidK(l,r,Rs,x);
/* where each lid's handles sit, out from the eye's centre: position in the middle, curve halfway out, angle past the outer edge */
const LHX={p:0,k:.6,a:1.25};
function edPv(t){const v=edS.querySelector('.ledpv'),{C,g,y,R,w,h}=edGeo(),X=edX();v.setAttribute('viewBox',`${f2(CX-w/2)} ${f2(y-h/2)} ${f2(w)} ${f2(h)}`);v.style.background=tc(C.head);
  let hs='',hit='';const play=t!=null;edS.classList.toggle('play',play);
  if(!play){t=EFR==='a'?0:1;const u=Math.max(w/(v.clientWidth||1),h/(v.clientHeight||1)),hr=Math.max(R*.15,5*u),H0=22*u;
    ['L','R'].forEach(k=>{const r=X[EFR][k],x0=edX0(k,r,g,R),Rs=R*r.scale,sd=k==='R'?1:-1;
      if(r.ball){const cx=x0+r.px*Rs,cy=y+r.py*Rs,pr=r.ps*Rs;hs=`<circle class="ledh ledp${ETB==='pup'?' on':''}" cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(Math.max(pr,hr))}"/>`+hs;hit=`<circle class="ledh0" data-h="pup" data-eye="${k}" cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(Math.max(pr,H0))}"/>`+hit}
      ['up','lo'].forEach(l=>{const on=ETB===l?' on':'',pts=[];for(let i=0;i<=24;i++){const x=-Rs*1.25+Rs*2.5*i/24;pts.push(`${f2(x0+x)},${f2(y+lidY(l,r,Rs,x))}`)}
        hs+=`<polyline class="ledg${on}" points="${pts.join(' ')}"/>`;
        for(const kd of['a','k','p']){const x=sd*LHX[kd]*Rs,cx=x0+x,cy=y+lidY(l,r,Rs,x),q=kd==='p'?hr*1.25:hr;
          hs+=kd==='k'?`<rect class="ledh ledhk${on}" x="${f2(cx-q)}" y="${f2(cy-q)}" width="${f2(q*2)}" height="${f2(q*2)}" rx="${f2(q*.35)}"/>`:`<circle class="ledh ledh${kd}${on}" cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(q)}"/>`;
          hit+=`<circle class="ledh0" data-h="${l}.${kd}" data-eye="${k}" cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(H0)}"/>`}})})}
  v.innerHTML=`<g class="leyes">${eyesSVG(C,EDX,t)}</g><g class="ledhs">${hs}${hit}</g>`}
/* the toolbar below: sliders for the whole eye; pupil or lid tools once one is tapped; or the animation tools */
function edTB(){const tb=edS.querySelector('.ledtb'),X=edX(),r=X[EFR].R,ib=(k,lab,ic,pr)=>`<button class="lei" data-tb="${k}" aria-label="${lab}" title="${lab}"${pr==null?'':` aria-pressed="${!!pr}"`}>${ic}</button>`,
    sl=(p,lab,ic,a,b,st,v)=>`<label class="ledsl" title="${lab}">${ic}<input type="range" data-rs="${p}" min="${a}" max="${b}" step="${st}" value="${v}" aria-label="${lab}"></label>`,sep='<i class="ledsep"></i>';
  tb.hidden=!!ESH;let h;
  if(ETB==='pup')h=`<span class="ledtl">Pupil</span>`+ib('round','Round pupil',EI.round,X.pupil.shape!=='rect')+ib('rect','Rectangle pupil',EI.rect,X.pupil.shape==='rect')+sep+ib('ps-','Smaller pupil',EI.minus)+ib('ps+','Bigger pupil',EI.plus);
  else if(ETB==='up'||ETB==='lo')h=`<span class="ledtl">${ETB==='up'?'Upper lid':'Lower lid'}</span>`+ib('ink','Lid line',EI.line,r[ETB].ink>.5);
  else if(ETB==='anim')h=ib('play',EPLAY?'Stop':'Play',EPLAY?EI.stop:EI.play)+ib('loop','Loop',EI.loop,X.loop)+sep+ib('fa','Edit the start frame',EI.fa,EFR==='a')+ib('fb','Edit the end frame',EI.fb,EFR==='b')+sep+sl('dur','Duration',EI.dur,30,3000,10,X.dur);
  else h=sl('open','Open and close',EI.eye,0,1,.01,r.open)+sl('scale','Eye size',EI.size,.5,1.5,.01,r.scale)+sl('dx','Eye distance',EI.dist,-.6,1.5,.01,r.dx||0);
  tb.innerHTML=h;tb.dataset.k=ETB}
function edTop(){const X=edX(),q=k=>edS.querySelector(`.ledtop [data-ed=${k}]`);edS.querySelector('.ledttl b').textContent=X.n;edS.querySelector('.ledttl small').textContent=EFR==='a'?'Start frame':'End frame';
  q('list').setAttribute('aria-pressed',ESH==='list');q('act').setAttribute('aria-pressed',ESH==='act');q('anim').setAttribute('aria-pressed',ETB==='anim');q('paste').disabled=!ECLIP}
/* the sheets: every expression (tap one to edit it; hover it, or touch and hold, for duplicate, reset and delete), and the actions */
function edSheet(){const sh=edS.querySelector('.ledsh'),sp=sh.querySelector('.ledsp');sh.hidden=!ESH;if(!ESH){sp.innerHTML='';return}const X=edX();
  if(ESH==='list'){const C=curChar(),e=C.eyes,g=e.gap*EYX,y=CY-1+e.y*5,R=5.8*e.size,w=2*g+R*(3.4+4*EDST),hh=R*3.2,rb=(k,lab,ic)=>`<button class="lei" data-ra="${k}" aria-label="${lab}" title="${lab}">${ic}</button>`;
    sp.innerHTML=`<div class="ledshh"><h3>Expressions</h3>${eb('new','New expression',EI.plus)}</div><div class="ledls">${EYS.list.map(x=>{const pre=isPre(x);return`<div class="ledrow${x.id===EDX?' on':''}" data-ex="${x.id}"><svg viewBox="${f2(CX-w/2)} ${f2(y-hh/2)} ${f2(w)} ${f2(hh)}"><rect x="${f2(CX-w/2)}" y="${f2(y-hh/2)}" width="${f2(w)}" height="${f2(hh)}" fill="${tc(C.head)}"/>${eyesSVG(C,x.id,1)}</svg><span>${esc(x.n)}</span>${pre?'':'<i>yours</i>'}<div class="ledra">${rb('dup','Duplicate',EI.dup)}${pre?rb('reset','Reset',EI.reset):rb('del','Delete',EI.del)}</div></div>`}).join('')}</div>`;
    const on=sp.querySelector('.ledrow.on');if(on)on.scrollIntoView({block:'nearest'})}
  else sp.innerHTML=`<div class="ledshh"><h3>Actions</h3></div><label class="ledf"><span>Expression name</span><input type="text" class="ledname" value="${esc(X.n)}" maxlength="24"></label>
    <button class="ld ledjs" data-ed="jsonall">${EI.json}<span>Copy all eyes JSON</span></button><div class="ljson" hidden><textarea readonly rows="6" aria-label="Eyes JSON"></textarea><p class="note"></p></div>`}
const edAll=()=>{edTop();edTB();edSheet();edPv()};
let edSaveT=0;const edCommit=(full)=>{clearTimeout(edSaveT);edSaveT=setTimeout(()=>{saveE();lessonChar();if(!cm.hidden){cmPv();cmList();if(full)cmCtl()}},120)};
/* a rig change on one eye; the other eye follows, unless solo: its pupil goes to the same spot in that eye (both look the same way),
   while lid angles and the distance between the eyes mirror */
const EDMIR=['dx','up.a','lo.a'];
function edSet(eye,p,v,solo){const F=edF();spth(F[eye],p,v);if(!solo){const o=eye==='L'?'R':'L';spth(F[o],p,EDMIR.includes(p)?-v:v)}}
/* undo and redo: Ctrl / Cmd + Z, Ctrl / Cmd + Shift + Z (or Ctrl + Y) to redo; on touch, a two-finger tap undoes and a three-finger tap redoes.
   A snapshot before each change; a slider's run of moves is one step */
const EUN=[],ERE=[];let eunT=0,eunK='';
const edSnap=()=>JSON.stringify({list:EYS.list,x:EDX,f:EFR});
function edMark(k){const now=Date.now();if(k&&k===eunK&&now-eunT<800){eunT=now;return}eunK=k||'';eunT=now;EUN.push(edSnap());if(EUN.length>100)EUN.shift();ERE.length=0}
function edUndo(redo){const A=redo?ERE:EUN,B=redo?EUN:ERE;if(!A.length)return;B.push(edSnap());const o=JSON.parse(A.pop());EYS.list=o.list;EDX=exGet(o.x).id;EFR=o.f;eunK='';edStop();edAll();edCommit(true);toast(redo?'Redo':'Undo')}
addEventListener('keydown',e=>{if(edS.hidden||!(e.ctrlKey||e.metaKey)||/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName)&&document.activeElement.type!=='range')return;const k=e.key.toLowerCase();
  if(k==='z'){e.preventDefault();edUndo(e.shiftKey)}else if(k==='y'){e.preventDefault();edUndo(true)}});
function openED(id){if(id)EDX=exGet(EXOLD[id]||id).id;EFR='b';EPLAY=0;ETB='def';ESH=null;EDG=null;edS.hidden=false;edAll();requestAnimationFrame(()=>edPv());
  cancelAnimationFrame(EDraf);const f=now=>{if(edS.hidden)return;if(EPLAY){const X=edX(),ms=now-EPLAY;if(!X.loop&&ms>X.dur+700){EPLAY=0;edTB();edPv()}else edPv(eyeT(X,ms))}EDraf=requestAnimationFrame(f)};EDraf=requestAnimationFrame(f)}
const edStop=()=>{if(EPLAY){EPLAY=0;if(ETB==='anim')edTB();edPv()}};
addEventListener('resize',()=>{if(!edS.hidden&&!EPLAY)edPv()});
edS.addEventListener('input',e=>{const t=e.target,X=edX();
  if(t.classList.contains('ledname')){edMark('name');X.n=t.value.trim()||X.n;edTop();edCommit(true);return}
  if(t.dataset.rs){const p=t.dataset.rs,v=+t.value;edMark('rs:'+p);if(p==='dur'){X.dur=v;edCommit();return}edStop();edSet(p==='dx'?'R':'L',p,v);edPv();edCommit()}});
edS.addEventListener('click',e=>{const b=e.target.closest('button'),row=e.target.closest('.ledrow'),X=edX();
  if(row&&!b){if(row._lp){row._lp=0;return}EDX=row.dataset.ex;EFR='b';edStop();edAll();return}
  if(!b)return;const k=b.dataset.ed,t=b.dataset.tb,ra=b.dataset.ra;
  if(k==='close'){edS.hidden=true;edStop();if(!cm.hidden){cmCtl();cmPv();cmList()}return}
  if(k==='list'||k==='act'){ESH=ESH===k?null:k;edTop();edTB();edSheet();return}
  if(k==='anim'){ESH=null;ETB=ETB==='anim'?'def':'anim';edStop();edAll();return}
  if(k==='copy'){ECLIP=clone(X[EFR]);edTop();toast('Pose copied');return}
  if(k==='paste'){if(!ECLIP)return;edMark();X[EFR]=clone(ECLIP);edStop();edAll();edCommit();toast('Pose pasted');return}
  if(k==='new'){edMark();const id='x'+Math.random().toString(36).slice(2,9),N=EXD(id,'Expression '+(EYS.list.filter(x=>!isPre(x)).length+1),parF({}));EYS.list.push(N);EDX=id;EFR='b';edStop();edAll();edCommit(true);return}
  if(ra){const T=exGet(b.closest('[data-ex]').dataset.ex);if(ra!=='del'||b.classList.contains('sure'))edMark();
    if(ra==='dup'){const id='x'+Math.random().toString(36).slice(2,9);EYS.list.splice(EYS.list.indexOf(T)+1,0,Object.assign(clone(T),{id,n:(T.n+' copy').slice(0,24)}));EDX=id}
    else if(ra==='reset'){const p=EPRE.find(p=>p.id===T.id);if(!p)return;EYS.list[EYS.list.indexOf(T)]=clone(p)}
    else if(ra==='del'){if(isPre(T))return;if(!b.classList.contains('sure')){b.classList.add('sure');b.title='Tap again to delete';setTimeout(()=>{b.classList.remove('sure');b.title='Delete'},2500);return}
      EYS.list=EYS.list.filter(x=>x!==T);if(EDX===T.id)EDX='neutral'}
    edStop();edAll();edCommit(true);return}
  if(k==='jsonall'){const txt=JSON.stringify({v:3,list:EYS.list},(k,v)=>typeof v==='number'?+v.toFixed(3):v,2),box=edS.querySelector('.ljson'),ta=box.querySelector('textarea'),note=box.querySelector('.note'),lab=b.querySelector('span');
    ta.value=txt;box.hidden=false;const ok=()=>{note.textContent='Copied. Paste it into the chat to make these the default eyes.';lab.textContent='Copied';setTimeout(()=>{lab.textContent='Copy all eyes JSON'},1400)},
    fail=()=>{note.textContent='Copying is blocked here: select the text above and copy it.';ta.focus();ta.select()};
    try{navigator.clipboard.writeText(txt).then(ok,()=>{ta.focus();ta.select();try{document.execCommand('copy')?ok():fail()}catch(_){fail()}})}catch(_){fail()}return}
  if(t==='round'||t==='rect'){edMark();X.pupil.shape=t;edTB();edPv();edCommit(true);return}
  if(t==='ps-'||t==='ps+'){edMark('ps');const d=t==='ps+'?.06:-.06;['L','R'].forEach(s=>{const r=X[EFR][s];r.ps=+Math.max(.1,Math.min(1,r.ps+d)).toFixed(2)});edPv();edCommit();return}
  if(t==='ink'){edMark();const l=ETB;edSet('L',l+'.ink',X[EFR].R[l].ink>.5?0:1);edTB();edPv();edCommit();return}
  if(t==='play'){if(EPLAY){edStop();return}EPLAY=performance.now();edTB();return}
  if(t==='loop'){edMark();X.loop=!X.loop;edTB();edCommit();return}
  if(t==='fa'||t==='fb'){EFR=t==='fa'?'a':'b';edStop();edAll();return}});
/* handles: drag a pupil, or a lid's position, angle or curve; a tap picks the pupil or lid for the toolbar; a tap off the eyes goes back to the eye sliders */
/* a quick tap with two or three fingers that barely move (and isn't part of a handle drag) */
let EMX=0;{const T=new Map();let t0=0,bad=false;
  edS.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;if(!T.size){EMX=0;t0=Date.now();bad=false}T.set(e.pointerId,[e.clientX,e.clientY]);EMX=Math.max(EMX,T.size);if(EDG&&EDG.mv)bad=true},true);
  edS.addEventListener('pointermove',e=>{const q=T.get(e.pointerId);if(q&&Math.hypot(e.clientX-q[0],e.clientY-q[1])>14)bad=true},true);
  const up=e=>{if(!T.delete(e.pointerId)||T.size)return;if(!bad&&EMX>=2&&Date.now()-t0<450)edUndo(EMX>=3)};
  edS.addEventListener('pointerup',up,true);edS.addEventListener('pointercancel',e=>{bad=true;up(e)},true)}
{const pv=edS.querySelector('.ledpv'),pt=e=>{const m=pv.getScreenCTM();if(!m)return{x:0,y:0};const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());return{x:p.x,y:p.y}};let tapD=null;
  edS.addEventListener('pointerdown',e=>{
    if(EDG&&e.pointerId!==EDG.id){EDG.solo=true;return}
    const row=e.target.closest('.ledrow');if(row&&!e.target.closest('button')){clearTimeout(edS._lp);edS._lp=setTimeout(()=>{edS.querySelectorAll('.ledrow.show').forEach(x=>x.classList.remove('show'));row.classList.add('show');row._lp=1},480);return}
    const h=e.target.closest('.ledh0');
    if(h){e.preventDefault();edStop();EDG={h:h.dataset.h,eye:h.dataset.eye,id:e.pointerId,sx:e.clientX,sy:e.clientY,mv:false,solo:e.ctrlKey||e.metaKey};try{pv.setPointerCapture(e.pointerId)}catch(_){}return}
    if(e.target.closest('.ledpv'))tapD={id:e.pointerId,x:e.clientX,y:e.clientY}});
  edS.addEventListener('pointermove',e=>{if(e.target.closest&&e.target.closest('.ledrow'))clearTimeout(edS._lp);if(!EDG||e.pointerId!==EDG.id)return;
    if(!EDG.mv&&Math.hypot(e.clientX-EDG.sx,e.clientY-EDG.sy)<4)return;if(!EDG.mv)edMark();EDG.mv=true;if(e.ctrlKey||e.metaKey)EDG.solo=true;
    const{g,y,R}=edGeo(),r=edF()[EDG.eye],x0=edX0(EDG.eye,r,g,R),Rs=R*r.scale,p=pt(e),cl=(v,a)=>+Math.max(-a,Math.min(a,v)).toFixed(3),S=(k,v)=>edSet(EDG.eye,k,v,EDG.solo),sd=EDG.eye==='R'?1:-1;
    if(EDG.h==='pup'){S('px',cl((p.x-x0)/Rs,1));S('py',cl((p.y-y)/Rs,1))}
    else{const[l,kd]=EDG.h.split('.'),ly=p.y-y,L=r[l];
      const ta=Math.tan(L.a*Math.PI/180),x=sd*LHX[kd]*Rs;
      if(kd==='p')S(l+'.p',cl((ly-lidK(l,r,Rs,0))/Rs,1.6));
      else if(kd==='k')S(l+'.k',cl((l==='up'?-1:1)*(ly-Rs*L.p-ta*x)/(Rs*ARC(x/Rs)),1));
      else S(l+'.a',cl(Math.atan((ly-Rs*L.p-lidK(l,r,Rs,x))/x)*180/Math.PI,60))}
    edPv()});
  const end=e=>{clearTimeout(edS._lp);
    if(EDG&&e.pointerId===EDG.id){const G=EDG;EDG=null;if(EMX>=2&&!G.mv)return;if(!(ETB==='anim'&&G.mv))ETB=G.h==='pup'?'pup':G.h.split('.')[0];ESH=null;edAll();if(G.mv)edCommit();return}
    if(tapD&&tapD.id===e.pointerId){const m=Math.hypot(e.clientX-tapD.x,e.clientY-tapD.y);tapD=null;if(m>6||e.type!=='pointerup'||EMX>=2)return;
      const{g,y,R}=edGeo(),F=edF(),p=pt(e),inEye=['L','R'].some(k=>{const r=F[k];return Math.hypot(p.x-edX0(k,r,g,R),p.y-y)<R*r.scale});
      if(inEye&&!ESH)return;ESH=null;if(ETB!=='def'){ETB='def';edStop()}edAll()}};
  edS.addEventListener('pointerup',end);edS.addEventListener('pointercancel',end)}

/* a fast run proves each lesson's steps work end to end; it also checks every check step really passes after its solve */
window.__learn={get CHS(){return CHS},openCM,openED,CH,PROJ,runNode,leave,openLearn,startPlace,chOpen,nOpen,get P(){return P},tEl,pos16,state:()=>RUN&&{ci:RUN.ci,ni:RUN.ni,i:RUN.i,miss:RUN.miss,skips:RUN.skips,do:(CH[RUN.ci].nodes[RUN.ni].steps[RUN.i]||{}).do}};
/* Learn is the app's home screen: it opens on launch (add ?table to the address to start on the table) */
window.__learnPin=()=>{if(PIN&&!scr.hidden){const t=$('#lrbody .sg.cur .sgn');if(t)t.scrollIntoView({block:'center'});else scr.scrollTop=scr.scrollHeight;sgfPick()}};
if(!/[?&]table\b/.test(location.search))openLearn();
})();
