/* Reger: controller (MIDI channels, keys, pads, knobs, recording) */
(()=>{const N=window.__REGER;if(!N)return;const $=s=>document.querySelector(s);{const l=document.createElement('link');l.rel='stylesheet';l.href='controller.css';document.head.append(l)}{const l=document.createElement('link');l.rel='stylesheet';l.href='knobs.css';document.head.append(l);const k=document.createElement('script');k.src='knobs.js';document.body.append(k)}
const {kindOf,subDef,baseOf,midiOf,toast,save,audio,hit,voice,bus,eff,hz,sc,paramsOf,td,nodeT,refreshUI,DRUMS}=N;
const PADD=['kick','snare','clap','rim','ch','oh','tl','crash','tm','th','ride','cow','shk','tamb','conga'];
const GMN={kick:36,rim:37,snare:38,clap:39,ch:42,tl:45,oh:46,tm:47,crash:49,th:50,ride:51,tamb:54,cow:56,conga:63,shk:70};
const NOTE=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],nn=m=>NOTE[m%12]+(Math.floor(m/12)-2);
const C=()=>{const S=N.S;if(!S.ctl)S.ctl={};const c=S.ctl;c.ch=c.ch||{};c.km=c.km||{};if(c.oct==null)c.oct=3;if(c.bank==null)c.bank=0;return c};
let saveT=0;const later=()=>{clearTimeout(saveT);saveT=setTimeout(save,300)};
/* ---------- channels ---------- */
function sources(){const L=[];N.S.nodes.forEach(nd=>{if(!nd.kit)return;const ks=Object.keys(nd.kit);
  if(ks.some(k=>kindOf(k)==='drums'))L.push({id:nd.id+'|drums',nd,drum:true,name:nd.type==='mix'?'Mix drums':'Drums'});
  ks.filter(k=>kindOf(k)!=='drums'&&(nd.placed&&nd.placed[k])).forEach(k=>L.push({id:nd.id+'|'+k,nd,key:k,drum:false,name:nd.kit[k].pn||subDef(k).n}))});
  /* nothing on the table yet: play preview sounds until Record puts real ones there (not in lessons, which bring their own) */
  if(!N.learning&&N.ctlTemp){const T=N.ctlTemp();if(!L.some(s=>s.drum))L.push({id:'tmp|drums',nd:T.d,drum:true,name:'Drums · preview',tmp:1});if(!L.some(s=>!s.drum))L.push({id:'tmp|electric',nd:T.i,key:'electric',drum:false,name:'Electric · preview',tmp:1})}
  return L}
/* c.ch holds only channels picked by hand; the rest are worked out each time, so drums default to channel 10 and instruments to 1 and up */
function chans(){const c=C();if(c.chv!==2){c.ch={};c.chv=2}const L=sources(),used=new Set();L.forEach(s=>{if(c.ch[s.id])used.add(c.ch[s.id])});
  L.forEach(s=>{if(c.ch[s.id]){s.ch=c.ch[s.id];return}const order=s.drum?[10,11,12,13,14,15,16,1,2,3,4,5,6,7,8,9]:[1,2,3,4,5,6,7,8,9,11,12,13,14,15,16];
    s.ch=order.find(x=>!used.has(x))||(s.drum?10:1);used.add(s.ch)});
  const ids=new Set(L.map(s=>s.id));Object.keys(c.ch).forEach(k=>{if(!ids.has(k))delete c.ch[k]});return L}
const onCh=ch=>chans().filter(s=>s.ch===ch);
const chName=ch=>{const L=onCh(ch);return L.length?L.map(s=>s.name).join(' + '):'empty'};
function defCh(kind){const L=chans();if(!L.length)return 1;if(kind==='pads'){const d=L.find(s=>s.drum);return(d||L[0]).ch}const i=L.find(s=>!s.drum);return(i||L[0]).ch}
const secCh=k=>{const c=C();if(!c[k+'Ch']||!onCh(c[k+'Ch']).length)c[k+'Ch']=defCh(k);return c[k+'Ch']};
/* ---------- sound ---------- */
const now=()=>audio().currentTime+.005;
const tickNow=()=>N.tk-(N.nt-N.ac.currentTime)/td();
function drumFor(src,m){const k=Object.keys(GMN).find(x=>GMN[x]===m);if(!k)return null;const keys=Object.keys(src.nd.kit).filter(x=>baseOf(x)===k);return keys.find(x=>src.nd.placed&&src.nd.placed[x])||keys[0]||null}
function trigDrum(src,key,vel){if(!key||!src.nd.kit[key])return;hit(src.nd,key,now(),vel);N.emit&&N.emit('drum',{node:src.nd.id,key,vel});rec({src,key,vel})}
function startNote(src,m,vel){if(kindOf(src.key)==='drums'){hit(src.nd,src.key,now(),vel,m-60);return{vh:null,src,m,vel,t0:N.playing?tickNow():null}}const n0=src.nd.kit[src.key],t=now(),n=eff(n0,src.nd.id+'|'+src.key,t);const vh=voice(n,t,8,hz(m),vel,bus(src.nd.id,src.key,n));return{vh,src,m,vel,t0:N.playing?tickNow():null}}
function endNote(h){if(!h)return;const ac=N.ac;if(h.vh&&h.vh.p){try{const t=ac.currentTime,r=Math.max(.04,Math.min(1.5,(h.src.nd.kit[h.src.key].r)||.15));h.vh.p.cancelScheduledValues(t);h.vh.p.setValueAtTime(h.vh.p.value,t);h.vh.p.setTargetAtTime(0,t,r/4)}catch(e){}}
  if(h.t0!=null)rec({src:h.src,m:h.m,vel:h.vel,t0:h.t0,t1:tickNow()})}
/* ---------- recording ---------- */
let recOn=false;
function rec(e){if(!recOn||!N.playing||e.src.tmp)return;const nd=e.src.nd;const bars=nd.bars||4,NBt=bars*32;
  if(e.key){const k=nd.kit[e.key],div=32/k.res,pt=((tickNow()%NBt)+NBt)%NBt,i=Math.round(pt/div)%(k.res*bars);const deg=degOf(k,60);k.notes=k.notes.filter(o=>!(o.s===i&&o.deg===deg));k.notes.push({id:Math.random().toString(36).slice(2,9),s:i,len:1,deg,vel:e.vel,chance:1});nd.placed=nd.placed||{};if(!nd.placed[e.key])nd.placed[e.key]={auto:1}}
  else{const k=nd.kit[e.src.key],div=32/k.res,NB=k.res*bars,s=Math.round((((e.t0%NBt)+NBt)%NBt)/div)%NB,len=Math.max(1,Math.min(NB,Math.round((e.t1-e.t0)/div))),deg=degOf(k,e.m);if(deg==null)return;
    k.notes=k.notes.filter(o=>!(o.s===s&&o.deg===deg));k.notes.push({id:Math.random().toString(36).slice(2,9),s,len,deg,vel:e.vel,chance:1})}
  later();try{refreshUI()}catch(_){}}
function degOf(k,m){const L=sc(k),base=12*(k.oct+1)+k.key,max=L.length*2;let r=m-base,o=Math.floor(r/12),pc=((r%12)+12)%12;
  let i=L.indexOf(pc);if(i<0){let best=0;L.forEach((v,j)=>{if(Math.abs(v-pc)<Math.abs(L[best]-pc))best=j});i=best}
  let d=o*L.length+i;while(d<0)d+=L.length;while(d>max)d-=L.length;return d}
/* ---------- key highlight: a root note (green) and a scale or chord built on it (amber) ---------- */
const HLN=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const HLS={'Scales':{'Major':[0,2,4,5,7,9,11],'Natural minor':[0,2,3,5,7,8,10],'Harmonic minor':[0,2,3,5,7,8,11],'Melodic minor':[0,2,3,5,7,9,11],'Major pentatonic':[0,2,4,7,9],'Minor pentatonic':[0,3,5,7,10],'Blues':[0,3,5,6,7,10]},
  'Modes':{'Ionian':[0,2,4,5,7,9,11],'Dorian':[0,2,3,5,7,9,10],'Phrygian':[0,1,3,5,7,8,10],'Lydian':[0,2,4,6,7,9,11],'Mixolydian':[0,2,4,5,7,9,10],'Aeolian':[0,2,3,5,7,8,10],'Locrian':[0,1,3,5,6,8,10]},
  'Chords':{'Major chord':[0,4,7],'Minor chord':[0,3,7],'Diminished chord':[0,3,6],'Augmented chord':[0,4,8],'Sus2 chord':[0,2,7],'Sus4 chord':[0,5,7],'Dominant 7th chord':[0,4,7,10],'Major 7th chord':[0,4,7,11],'Minor 7th chord':[0,3,7,10],'Half-diminished chord':[0,3,6,10],'Add9 chord':[0,2,4,7],'Power chord':[0,7]}};
const hlSet=n=>{for(const g in HLS)if(HLS[g][n])return HLS[g][n];return null};
/* the pitch classes to light (none while a lesson drives the keyboard, unless the lesson sets its own: LH.hl) */
function hlNow(){const h=LH.hl||C().hl;if(!h||!hlSet(h.set)||(!LH.hl&&(LH.base!=null||LH.label)))return null;return{root:h.root|0,pcs:new Set(hlSet(h.set).map(v=>(v+(h.root|0))%12))}}
function hlSheet(){const h=C().hl||{root:0,set:''};
  spn.innerHTML=`<h3>Highlight keys</h3><div class="chlf"><label><span>Note</span><select class="chlr" aria-label="Note">${HLN.map((n,i)=>`<option value="${i}"${i===(h.root|0)?' selected':''}>${n}</option>`).join('')}</select></label>
  <label><span>Scale or chord</span><select class="chls" aria-label="Scale or chord"><option value=""${h.set?'':' selected'}>Off</option>${Object.entries(HLS).map(([g,L])=>`<optgroup label="${g}">${Object.keys(L).map(n=>`<option${n===h.set?' selected':''}>${n}</option>`).join('')}</optgroup>`).join('')}</select></label></div>
  <p class="cmt"><i class="chlk g"></i>the note <i class="chlk a"></i>the rest of the scale or chord, in every octave</p><button class="ld cdone">Done</button>`;
  const upd=()=>{const set=spn.querySelector('.chls').value,root=+spn.querySelector('.chlr').value;C().hl=set?{root,set}:null;if(!set&&C().hl===null)delete C().hl;later();render()};
  spn.querySelector('.chlr').onchange=upd;spn.querySelector('.chls').onchange=upd;spn.querySelector('.cdone').onclick=closeSheet;sheet.hidden=false}
/* ---------- UI ---------- */
const el=document.createElement('section');el.id='ctl';el.hidden=true;el.setAttribute('aria-label','Controller');
el.innerHTML=`<div class="ctop"><span class="ctsp"></span><h2 class="cttl">Controller</h2><button class="cgear clayt" aria-pressed="false"></button></div><div class="cbody">
<div class="csec ck"><div class="chd"><b>Knobs</b><button class="cch" data-s="knobs"></button><div class="seg cbank ckpg" role="group" aria-label="Knob row"><button data-k="0" aria-label="Knobs 1 to 4">1–4</button><button data-k="1" aria-label="Knobs 5 to 8">5–8</button></div><span class="cnote"></span></div><div class="knobs"></div></div>
<div class="csec cp"><div class="chd"><b>Pads</b><button class="cch" data-s="pads"></button><div class="seg cbank"><button data-b="0">A</button><button data-b="1">B</button></div><button class="cfull" aria-pressed="false">Full level</button></div><div class="pads"></div></div>
<div class="csec cky"><div class="chd"><b>Keys</b><button class="cch" data-s="keys"></button><button class="chl" aria-pressed="false" aria-label="Highlight a scale or chord" title="Highlight a scale or chord"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19h4v-4h4v-4h4V7h4"/><circle cx="6" cy="19" r="1.6" fill="currentColor"/></svg></button><button class="clock" aria-pressed="false">Scale lock</button><div class="coctb"><button class="coD" aria-label="Octave down">−</button><button class="coU" aria-label="Octave up">+</button></div></div><div class="keysw"><div class="keys k2"></div><div class="keys k1"></div></div></div>
</div>
<div class="bbar cbar" role="toolbar" aria-label="Controller"><button class="bcl cclose" aria-label="Back" title="Back"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button><button class="bcl cplay" aria-label="Play"></button><button class="bcl crec" aria-label="Record" aria-pressed="false"><i></i></button><div class="seg ctabs tabset" role="tablist"><button data-t="keys" role="tab" aria-label="Keys"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16M12 4v16M16 4v16"/><rect x="6.5" y="4" width="3" height="9" rx=".5" fill="currentColor"/><rect x="14.5" y="4" width="3" height="9" rx=".5" fill="currentColor"/></svg></button><button data-t="pads" role="tab" aria-label="Pads"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg></button><button data-t="knobs" role="tab" aria-label="Knobs"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="7"/><path d="M12 13l3.5-3.5"/><path d="M5 20l1.5-1.5M19 20l-1.5-1.5"/></svg></button></div></div>
<div class="csheet" hidden><div class="csbg"></div><div class="cspn"></div></div>`;
document.body.append(el);
/* iOS: a long press on a key, pad or knob must not start text selection or the magnifier; pointer events still fire */
el.addEventListener('touchstart',e=>{if(e.target.closest('.wk,.bk,.pad,.kb'))e.preventDefault()},{passive:false});
const sheet=el.querySelector('.csheet'),spn=el.querySelector('.cspn');
const closeSheet=()=>{sheet.hidden=true};el.querySelector('.csbg').onclick=closeSheet;
const PLAY='<svg viewBox="0 0 20 20" width="20" height="20"><path d="M5 3l12 7-12 7z" fill="currentColor"/></svg>',STOP='<svg viewBox="0 0 20 20" width="20" height="20"><rect x="4" y="4" width="12" height="12" rx="2" fill="currentColor"/></svg>';
function uiT(){const p=el.querySelector('.cplay');p.innerHTML=N.playing?STOP:PLAY;p.setAttribute('aria-label',N.playing?'Stop':'Play');const r=el.querySelector('.crec');r.classList.toggle('on',recOn);r.setAttribute('aria-pressed',recOn)}
setInterval(()=>{if(!el.hidden)uiT()},300);
el.querySelector('.cplay').onclick=()=>{$('#play').click();setTimeout(uiT,50)};
el.querySelector('.crec').onclick=()=>{recOn=!recOn;/* recording into an empty table first puts drums and an instrument there */if(recOn&&!N.learning&&N.ctlFill&&N.ctlFill()){const c=C();delete c.padsCh;delete c.keysCh;delete c.knobsCh;render()}if(recOn&&!N.playing)$('#play').click();toast(recOn?'Recording: what you play goes into the clips':'Recording off');setTimeout(uiT,50)};
el.querySelector('.cclose').onclick=()=>closeCtl();
el.querySelector('.coD').onclick=()=>{const c=C();c.oct=Math.max(-1,c.oct-1);later();render()};
el.querySelector('.coU').onclick=()=>{const c=C();c.oct=Math.min(7,c.oct+1);later();render()};
el.querySelectorAll('.cbank:not(.ckpg) button').forEach(b=>b.onclick=()=>{C().bank=+b.dataset.b;later();render()});
el.querySelectorAll('.ckpg button').forEach(b=>b.onclick=()=>{C().kpg=+b.dataset.k;later();render()});
el.querySelector('.cfull').onclick=e=>{const c=C();c.full=!c.full;later();render()};
el.querySelector('.chl').onclick=()=>hlSheet();
el.querySelector('.clock').onclick=()=>{const c=C();c.lock=!c.lock;later();render()};
el.querySelectorAll('.cch').forEach(b=>b.onclick=()=>chSheet(b.dataset.s));
const vel=()=>C().full?127:100;
const one=()=>C().lay!=='split',tab=()=>C().tab||'pads',full=s=>one()&&tab()===s;
el.querySelectorAll('.ctabs button').forEach(b=>b.onclick=()=>{C().tab=b.dataset.t;later();render()});
/* layout toggle: the icon shows the current layout; tapping switches to the other */
const LAYN={one:'One controller at a time',split:'All controllers in one screen'};
const LAYI={one:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="4.5" width="15" height="15" rx="2.5"/></svg>',
  split:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="3.5" width="15" height="4.5" rx="1.5"/><rect x="4.5" y="9.75" width="15" height="4.5" rx="1.5"/><rect x="4.5" y="16" width="15" height="4.5" rx="1.5"/></svg>'};
function layUI(){const b=el.querySelector('.clayt'),k=one()?'one':'split',o=one()?'split':'one';b.innerHTML=LAYI[k];b.setAttribute('aria-pressed',String(!one()));b.setAttribute('aria-label',`Layout: ${LAYN[k]}. Tap for ${LAYN[o].toLowerCase()}`);b.title=LAYN[k]}
el.querySelector('.clayt').onclick=()=>{const c=C();c.lay=one()?'split':'one';later();render();toast(LAYN[one()?'one':'split'])};
/* channel sheet: pick where a section sends, and set each instrument's channel */
function chSheet(sec){const L=chans(),cur=secCh(sec),lab={knobs:'Knobs',pads:'Pads',keys:'Keys'}[sec];
  const used=[...new Set(L.map(s=>s.ch))].sort((a,b)=>a-b);
  spn.innerHTML=`<h3>${lab} send to</h3><div class="cchs">${used.map(ch=>`<button class="cco${ch===cur?' on':''}" data-c="${ch}"><b>${ch}</b><span>${chName(ch)}</span></button>`).join('')||'<p class="cmt">Add an instrument to the canvas first.</p>'}</div>
  <h3>Instrument channels</h3><div class="cins">${L.map(s=>`<div class="cin"><span>${s.name}</span><button data-i="${s.id}" data-d="-1" aria-label="Lower channel">−</button><b>${s.ch}</b><button data-i="${s.id}" data-d="1" aria-label="Raise channel">+</button></div>`).join('')}</div>
  <p class="cmt">Instruments that share a channel play together.</p><button class="ld cdone">Done</button>`;
  spn.querySelectorAll('.cco').forEach(b=>b.onclick=()=>{C()[sec+'Ch']=+b.dataset.c;later();closeSheet();render()});
  spn.querySelectorAll('.cin button').forEach(b=>b.onclick=()=>{const c=C(),cur=c.ch[b.dataset.i]||(chans().find(x=>x.id===b.dataset.i)||{}).ch||1;c.ch[b.dataset.i]=((cur-1+(+b.dataset.d)+16)%16)+1;later();badges();chSheet(sec)});
  spn.querySelector('.cdone').onclick=()=>{closeSheet();render()};sheet.hidden=false}
/* pads */
function padList(){const ch=secCh('pads'),L=onCh(ch),F=full('pads'),b=F?0:C().bank;const d=L.find(s=>s.drum),ins=L.find(s=>!s.drum);
  return Array.from({length:F?16:8},(_,i)=>{const j=b*8+i;if(d){const base=PADD[j];if(!base)return{lab:'',off:1};const k=drumFor(d,GMN[base]);const pl=k&&d.nd.placed&&d.nd.placed[k];return{lab:subDef(base).s||subDef(base).n,go:v=>trigDrum(d,k,v||vel()),src:d,dim:!pl||!!d.tmp,ic:k||base}}
    if(ins){const k=ins.nd.kit[ins.key],m=midiOf(k,j);return{lab:nn(m),m,src:ins,ic:ins.key}}return{lab:'',off:1}})}
/* keys */
/* lessons can start the keyboard on a given note (LH.base), label keys their own way (LH.label) and leave only some keys playable (LH.only) */
const LH={base:null,label:null,only:null,hl:null};
function keyList(up){const base=(LH.base!=null?LH.base:12*(C().oct+1))+(up?12*Math.round((nKeys()-1)/12):0),ch=secCh('keys'),L=onCh(ch),ins=L.find(s=>!s.drum),k=ins&&ins.nd.kit[ins.key],sca=k?sc(k).map(v=>(v+k.key)%12):null;
  return Array.from({length:nKeys()},(_,i)=>{const m=base+i,bl=[1,3,6,8,10].includes(m%12);return{m,bl,out:!!(LH.only?!LH.only(m):C().lock&&sca&&!sca.includes(m%12))}})}
const held=new Map();
const LS=matchMedia('(orientation:landscape)'),nKeys=()=>LS.matches?25:13;LS.addEventListener('change',()=>{if(!el.hidden)render()});
const heldM=new Map();
function noteDown(ch,m,pid,v){v=v||vel();N.emit&&N.emit('note',{ch,m});heldM.set(pid,{ch,m});const L=onCh(ch),hs=[];L.forEach(s=>{if(s.drum){trigDrum(s,drumFor(s,m),v)}else hs.push(startNote(s,m,v))});held.set(pid,hs)}
function noteUp(pid){const hs=held.get(pid);if(hs)hs.forEach(endNote);held.delete(pid);const k=heldM.get(pid);if(k){heldM.delete(pid);N.emit&&N.emit('noteoff',k)}}
window.addEventListener('pointerup',e=>noteUp(e.pointerId));window.addEventListener('pointercancel',e=>noteUp(e.pointerId));
/* knobs */
function knobSrc(){const L=onCh(secCh('knobs'));const s=L.find(x=>!x.drum)||L[0];if(!s)return null;if(s.drum){const k=Object.keys(s.nd.kit).find(x=>kindOf(x)==='drums'&&s.nd.placed&&s.nd.placed[x])||Object.keys(s.nd.kit).find(x=>kindOf(x)==='drums');return{s,key:k}}return{s,key:s.key}}
function knobParams(){const ks=knobSrc();if(!ks)return null;const tr=ks.s.nd.kit[ks.key],all=paramsOf(tr).filter(p=>!p.tm&&!p.ip&&typeof tr[p.p]==='number');const id=ks.s.nd.id+'|'+ks.key,km=C().km[id];
  const ps=Array.from({length:full('knobs')?16:8},(_,i)=>{const want=km&&km[i];return(want&&all.find(p=>p.p===want))||all[i]||null});return{ks,tr,all,ps,id}}
const fmt=(p,v)=>{const a=Math.abs(v);return(a>=100?Math.round(v):a>=10?v.toFixed(1):v.toFixed(2)).replace(/\.0+$/,'')};
function mapSheet(i){const K=knobParams();if(!K)return;spn.innerHTML=`<h3>Knob K${i+1}</h3><div class="cprm">${K.all.map(p=>`<button class="cpo${K.ps[i]&&K.ps[i].p===p.p?' on':''}" data-p="${p.p}"><small>${p.sec}</small>${p.lab}</button>`).join('')}</div><button class="ld cdone">Done</button>`;
  spn.querySelectorAll('.cpo').forEach(b=>b.onclick=()=>{const c=C();const arr=(c.km[K.id]||K.ps.map(p=>p&&p.p)).slice();arr[i]=b.dataset.p;c.km[K.id]=arr;later();closeSheet();render()});
  spn.querySelector('.cdone').onclick=closeSheet;sheet.hidden=false}
function render(){const c=C();chans();['knobs','pads','keys'].forEach(sx=>{const b=el.querySelector(`.cch[data-s="${sx}"]`),ch=secCh(sx);b.innerHTML=`<i>${ch}</i>${chName(ch)}`});
  el.querySelectorAll('.cbank:not(.ckpg) button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.b===c.bank));el.querySelectorAll('.ckpg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k===(c.kpg||0)));
  el.querySelector('.cfull').setAttribute('aria-pressed',!!c.full);el.querySelector('.clock').setAttribute('aria-pressed',!!c.lock);el.querySelector('.chl').setAttribute('aria-pressed',!!(c.hl&&hlSet(c.hl.set)));
  el.dataset.lay=one()?'one':'split';layUI();el.dataset.tab=tab();el.querySelectorAll('.ctabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===tab()));el.querySelector('.cttl').textContent=one()?{knobs:'Knobs',pads:'Pads',keys:'Keys'}[tab()]:'Controller';
  /* knobs */
  const K=knobParams(),kn=el.querySelector('.knobs');el.querySelector('.cnote').textContent=K?subDef(K.ks.key).n:'';
  /* all controllers in one screen: one row of 4 knobs, paged with the 1–4 / 5–8 tabs */
  kn.innerHTML=Array.from({length:full('knobs')?16:8},(_,i)=>i).filter(i=>full('knobs')||one()||Math.floor(i/4)===(c.kpg||0)).map(i=>{const p=K&&K.ps[i];if(!p)return`<div class="kb off"><span class="kd"></span><em>K${i+1}</em></div>`;const v=K.tr[p.p],f=(v-p.min)/(p.max-p.min||1);
    return`<button class="kb" data-i="${i}" style="--f:${Math.max(0,Math.min(1,f))}" aria-label="K${i+1}: ${p.lab} ${fmt(p,v)}"><span class="kd"><i></i></span><em>${p.lab}</em><small>${fmt(p,v)}</small></button>`}).join('');
  kn.querySelectorAll('.kb[data-i]').forEach(b=>{const i=+b.dataset.i;let st=null;
    b.onpointerdown=e=>{const K2=knobParams();const p=K2.ps[i];st={y:e.clientY,x:e.clientX,v:K2.tr[p.p],p,tr:K2.tr,moved:false};b.setPointerCapture(e.pointerId)};
    b.onpointermove=e=>{if(!st)return;const d=(st.y-e.clientY)+(e.clientX-st.x)*.5;if(Math.abs(d)>4)st.moved=true;if(!st.moved)return;const p=st.p;let v=st.v+d/160*(p.max-p.min);v=Math.max(p.min,Math.min(p.max,v));if(p.st)v=Math.round(v/p.st)*p.st;st.tr[p.p]=+v.toFixed(4);
      const f=(v-p.min)/(p.max-p.min||1);b.style.setProperty('--f',f);b.querySelector('small').textContent=fmt(p,v);later()};
    b.onpointerup=()=>{if(st&&!st.moved)mapSheet(i);st=null}});
  /* pads */
  const P=padList(),pe=el.querySelector('.pads');pe.innerHTML=P.map((p,i)=>`<button class="pad${p.off?' off':''}${p.dim?' dim':''}" data-i="${i}" ${p.off?'disabled':''}><em>${full('pads')?(i<8?'A':'B')+(i%8+1):(c.bank?'B':'A')+(i+1)}</em>${kbPads()&&i<KBL.length?`<i class="kbk">${KBL[i]}</i>`:''}<b>${p.lab}</b>${p.ic&&N.ic?`<span class="pic" title="${subDef(p.ic).n}">${N.ic(p.ic)}</span>`:''}</button>`).join('');
  pe.querySelectorAll('.pad').forEach(b=>{const p=P[+b.dataset.i];b.onpointerdown=e=>{e.preventDefault();N.emit&&N.emit('pad',{i:+b.dataset.i});b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),120);if(p.go)p.go();else if(p.m!=null){held.set(e.pointerId,[startNote(p.src,p.m,vel())])}}});
  /* keys */
  const lane=(ke,KL)=>{const wh=KL.filter(k=>!k.bl).length;let wi=0;
  const HL=hlNow(),kl=m=>{const j=m-kbBase();return!kbPads()&&j>=0&&j<KBL.length?`<i class="kbk">${KBL[j]}</i>`:''};ke.classList.toggle('hlon',!!HL);const hc=m=>!HL?'':((m%12)===HL.root?' hlr':HL.pcs.has(m%12)?' hls':'');ke.innerHTML=KL.map(k=>{const L=LH.label?LH.label(k.m):k.m%12===0?nn(k.m):NOTE[k.m%12];if(!k.bl){const h=`<button class="wk${k.out?' out':''}${hc(k.m)}" data-m="${k.m}" style="left:${wi/wh*100}%;width:${100/wh}%" aria-label="${nn(k.m)}">${kl(k.m)}<em>${L}</em></button>`;wi++;return h}return`<button class="bk${k.out?' out':''}${hc(k.m)}" data-m="${k.m}" style="left:${(wi-.32)/wh*100}%;width:${64/wh}%" aria-label="${nn(k.m)}">${kl(k.m)}<em>${L}</em></button>`}).join('');
  ke.querySelectorAll('button').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();if(b.classList.contains('out'))return;b.classList.add('dn');const pid=e.pointerId;noteDown(secCh('keys'),+b.dataset.m,pid);const up=ev=>{if(ev.pointerId!==pid)return;b.classList.remove('dn');window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up)};window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)}})};
  lane(el.querySelector('.keys.k1'),keyList(false));const k2=el.querySelector('.keys.k2');if(full('keys'))lane(k2,keyList(true));else k2.innerHTML='';
  uiT()}
function openCtl(){audio();chans();badges();el.hidden=false;document.body.classList.add('ctlo');render()}
function closeCtl(){kbAllUp();el.hidden=true;document.body.classList.remove('ctlo');held.forEach((_,k)=>noteUp(k));later()}
/* channel pips on canvas nodes were removed: channels are set in group and instrument settings */
function badges(){}
/* toolbar button, after play */
{const tb=$('#tbar'),pl=$('#play');if(tb){const cb=document.createElement('button');cb.id='ctlb';cb.setAttribute('aria-label','Controller');
  cb.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 20v-6M11 20v-6M15 20v-6M19 20v-6M6.5 8h2M10.5 8h2"/><circle cx="16.5" cy="8" r="1.2"/></svg>';
  tb.prepend(cb);cb.onclick=openCtl}}

/* channel items for the long-press menus on nodes and on sounds inside a group */
const ctx=$('#ctx');if(ctx)new MutationObserver(()=>{if(ctx.hidden)ctx.classList.remove('chg')}).observe(ctx,{attributes:true,attributeFilter:['hidden']});
window.__chItems=(nid,key,anchor)=>{const L=chans().filter(s=>s.nd.id===nid&&(!key||(kindOf(key)==='drums'?s.drum:s.key===key)));
  return L.map(s=>({l:(L.length>1||key?s.name+' · ':'')+'Channel '+s.ch+' ▾',f:()=>setTimeout(()=>{const r=anchor.getBoundingClientRect();
    const used=new Set(chans().filter(x=>x.id!==s.id).map(x=>x.ch));const items=Array.from({length:16},(_,i)=>({l:`<span class="${i+1===s.ch?'on':''}${used.has(i+1)?' u':''}">${i+1}</span>`,f:()=>{C().ch[s.id]=i+1;later();badges();toast(`${s.name} → channel ${i+1}`)}}));
    ctx.classList.add('chg');N.menu(r.left+r.width/2,r.top,items);ctx.querySelectorAll('button>span').forEach(sp=>{sp.className.split(' ').filter(Boolean).forEach(c=>sp.parentNode.classList.add('c'+c))})},0)}))};
/* lessons play keys and pads themselves to show an answer: the sound of the channel, and the key or pad lights amber while it sounds */
function keySrc(){return onCh(secCh('keys')).find(s=>!s.drum)}
function padSrc(){return onCh(secCh('pads')).find(s=>s.drum)}
const lightEl=(e,ms)=>{if(!e)return;e.classList.add('lshow');clearTimeout(e._ls);e._ls=setTimeout(()=>e.classList.remove('lshow'),ms)};
function demoKey(m,dur=.45,light=true){audio();const s=keySrc();if(s){const h=startNote(s,m,96);setTimeout(()=>endNote(h),dur*1000)}if(light)lightEl(el.querySelector(`.keys [data-m="${m}"]`),dur*1000)}
function demoPad(key,light=true){audio();const s=padSrc();if(s){const k=Object.keys(s.nd.kit).find(x=>baseOf(x)===key);if(k)hit(s.nd,k,now(),100)}if(light){const d=DRUMS.find(x=>x.id===key);const ic=d&&[...el.querySelectorAll('.pad .pic')].find(x=>x.title===d.n);lightEl(ic&&ic.closest('.pad'),180)}}

/* ---------- hardware MIDI input (Web MIDI), set up in Settings ----------
   Notes from a keyboard or pad controller play the sounds on their MIDI channel (channel 1 is the first instrument, 10 the drums), or all go to the
   controller's Keys channel. Velocity comes from the device, the sustain pedal (CC 64) holds notes, and while the controller records they are recorded too.
   Saved per browser in reger.midi, since the device belongs to the computer, not the project */
const MI=(()=>{let o={};try{o=JSON.parse(localStorage.getItem('reger.midi')||'{}')||{}}catch(e){}return Object.assign({on:false,dev:'all',route:'ch'},o)})();
const miSave=()=>{try{localStorage.setItem('reger.midi',JSON.stringify(MI))}catch(e){}};
let MA=null,miErr='',miLast='',sus=false;const susQ=new Set(),miKeys=new Map();
const miHas=()=>!!navigator.requestMIDIAccess;
const miIns=()=>MA?[...MA.inputs.values()]:[];
function miBind(){miIns().forEach(i=>{i.onmidimessage=MI.on&&(MI.dev==='all'||MI.dev===i.id)?miMsg:null})}
function miOff(){miKeys.forEach((_,pid)=>miUp(pid));susQ.clear();sus=false}
function miUp(pid){noteUp(pid);miKeys.delete(pid);const b=el.querySelector(`.keys [data-m="${pid.split(':')[1]}"]`);if(b&&![...miKeys.keys()].some(k=>k.split(':')[1]===pid.split(':')[1]))b.classList.remove('dn')}
function miMsg(e){const d=e.data;if(!d||d.length<2)return;const st=d[0]&0xf0,ch0=(d[0]&15)+1,m=d[1],v=d.length>2?d[2]:0;
  if(st===0xb0){if(m===64){sus=v>=64;if(!sus){susQ.forEach(miUp);susQ.clear()}}else if(m===120||m===123){miOff()}return}
  if(st!==0x90&&st!==0x80)return;const ch=MI.route==='keys'?secCh('keys'):ch0,pid='midi'+ch+':'+m;
  if(st===0x90&&v>0){audio();if(miKeys.has(pid))miUp(pid);susQ.delete(pid);miKeys.set(pid,1);noteDown(ch,m,pid,v);const b=el.hidden?null:el.querySelector(`.keys [data-m="${m}"]`);if(b)b.classList.add('dn');
    miLast=`${nn(m)} · channel ${ch0}${MI.route==='keys'?' → Keys':''} · velocity ${v}`;const L=document.querySelector('#mmidi .milast');if(L)L.textContent=miLast}
  else if(miKeys.has(pid)){if(sus)susQ.add(pid);else miUp(pid)}}
async function miStart(){if(!miHas()){miErr='nosupport';miRender();return}
  try{MA=MA||await navigator.requestMIDIAccess({sysex:false});miErr='';MA.onstatechange=()=>{miBind();miRender()};miBind()}catch(e){miErr='denied';MI.on=false;miSave()}miRender()}
function miRender(){const box=document.getElementById('mmidi');if(!box)return;const ins=miIns(),seg=(k,opts)=>`<div class="seg" data-mi="${k}">${opts.map(([v,l])=>`<button data-v="${v}" aria-pressed="${MI[k]===v}">${l}</button>`).join('')}</div>`;
  let h=`<h3 class="sh">MIDI controller</h3>`;
  if(!miHas()){box.innerHTML=h+`<p class="note">This browser can't use MIDI devices. Safari on iPhone, iPad and Mac doesn't support Web MIDI; Chrome or Edge on a computer or Android do.</p>`;return}
  h+=`<div class="row"><span class="lab">MIDI input</span>${seg('on',[[false,'Off'],[true,'On']])}</div>`;
  if(miErr==='denied')h+=`<p class="note">MIDI access was blocked. Allow MIDI devices for this site in the browser's settings, then turn it on again.</p>`;
  if(MI.on&&MA){const cn=ins.filter(i=>i.state!=='disconnected');
    h+=`<div class="row"><label for="midev">Device</label><select id="midev"><option value="all"${MI.dev==='all'?' selected':''}>All devices</option>${ins.map(i=>`<option value="${i.id}"${MI.dev===i.id?' selected':''}>${(i.name||'MIDI device').replace(/</g,'&lt;')}</option>`).join('')}</select></div>`;
    h+=`<div class="row"><span class="lab">Notes play</span>${seg('route',[['ch','By channel'],['keys','Keys channel']])}</div>`;
    h+=`<p class="note">${cn.length?`${cn.length} device${cn.length>1?'s':''} connected.`:'No device found: plug one in and it shows up here.'} ${MI.route==='keys'?'Every note plays the sounds on the controller\u2019s Keys channel, whatever channel the device sends on.':'Each note plays the sounds on its MIDI channel: channel 1 is the first instrument and 10 the drums (General MIDI drum notes, like kick on C1). Change a sound\u2019s channel in its settings or the controller.'} Velocity and the sustain pedal work, and notes record into clips while the controller records.</p>`;
    h+=`<p class="note milast" aria-live="polite">${miLast||'Play a note to test it.'}</p>`}
  box.innerHTML=h;
  box.querySelectorAll('.seg[data-mi] button').forEach(b=>b.onclick=()=>{const k=b.parentElement.dataset.mi;let v=b.dataset.v;if(k==='on')v=v==='true';if(MI[k]===v)return;MI[k]=v;miSave();if(k==='on'){if(v)miStart();else{miOff();miBind();miRender()}}else{miOff();miRender()}});
  const sel=box.querySelector('#midev');if(sel)sel.onchange=()=>{MI.dev=sel.value;miSave();miOff();miBind()}}
{const mst=document.getElementById('mst'),mb=document.getElementById('mbody');if(mst&&mb){let box=document.getElementById('mmidi');if(!box){box=document.createElement('div');box.id='mmidi';box.style.cssText='display:grid;gap:14px;margin:14px 0';mb.before(box)}
  new MutationObserver(()=>{if(!mst.hidden)miRender()}).observe(mst,{attributes:true,attributeFilter:['hidden']});miRender()}}
if(MI.on)miStart();
/* ---------- the computer keyboard plays the controller, like a MIDI keyboard in Ableton ----------
   A W S E D F T G Y H U J K O L P ; ' play notes up from the keyboard's first C (white keys on A S D F G H J K L ; ', black keys on W E T Y U O P);
   Z / X move the octave down and up, C / V lower and raise the velocity. On the Pads tab the same keys play the pads in order (A pad 1, W pad 2, S pad 3 …).
   Works while the controller is open and no text field has focus; a letter on each key and pad shows its computer key on devices with a mouse */
const KBC=['KeyA','KeyW','KeyS','KeyE','KeyD','KeyF','KeyT','KeyG','KeyY','KeyH','KeyU','KeyJ','KeyK','KeyO','KeyL','KeyP','Semicolon','Quote'];
const KBL=['A','W','S','E','D','F','T','G','Y','H','U','J','K','O','L','P',';',"'"];
let kbVel=100;const kbHeld=new Map();
function kbPads(){return full('pads')}
function kbBase(){return LH.base!=null?LH.base:12*(C().oct+1)}
function kbOn(code,i){const pid='kb:'+code;
  if(kbPads()){const p=padList()[i],b=el.querySelector(`.pads .pad[data-i="${i}"]`);if(!p||p.off)return;N.emit&&N.emit('pad',{i});if(b){b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),120)}
    if(p.go){p.go(kbVel);kbHeld.set(code,{})}else if(p.m!=null){held.set(pid,[startNote(p.src,p.m,kbVel)]);kbHeld.set(code,{pid})}return}
  const m=kbBase()+i,b=el.querySelector(`.keys [data-m="${m}"]`);if((b&&b.classList.contains('out'))||(LH.only&&!LH.only(m)))return;
  noteDown(secCh('keys'),m,pid,kbVel);kbHeld.set(code,{pid,m});el.querySelectorAll(`.keys [data-m="${m}"]`).forEach(x=>x.classList.add('dn'))}
function kbOff(code){const h=kbHeld.get(code);if(!h)return;kbHeld.delete(code);if(h.pid)noteUp(h.pid);if(h.m!=null&&![...kbHeld.values()].some(x=>x.m===h.m))el.querySelectorAll(`.keys [data-m="${h.m}"]`).forEach(x=>x.classList.remove('dn'))}
function kbAllUp(){[...kbHeld.keys()].forEach(kbOff)}
addEventListener('keydown',e=>{if(el.hidden||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||!sheet.hidden)return;
  const i=KBC.indexOf(e.code);if(i>=0){e.preventDefault();if(!e.repeat&&!kbHeld.has(e.code)){audio();kbOn(e.code,i)}return}
  if(e.code==='KeyZ'||e.code==='KeyX'){e.preventDefault();if(e.repeat||LH.base!=null)return;kbAllUp();const c=C();c.oct=Math.max(-1,Math.min(7,c.oct+(e.code==='KeyX'?1:-1)));later();render();toast('Keys from C'+c.oct);return}
  if(e.code==='KeyC'||e.code==='KeyV'){e.preventDefault();if(e.repeat)return;const L=[1,20,40,60,80,100,127],j=L.indexOf(kbVel);kbVel=e.code==='KeyV'?L[Math.min(L.length-1,j+1)]:L[Math.max(0,j-1)];toast('Velocity '+kbVel)}});
addEventListener('keyup',e=>kbOff(e.code));addEventListener('blur',kbAllUp);document.addEventListener('visibilitychange',()=>{if(document.hidden)kbAllUp()});
window.__ctl={openCtl,closeCtl,chans,render,demoKey,demoPad,lesson:o=>{Object.assign(LH,{base:null,label:null,only:null,hl:null},o||{});if(!el.hidden)render()},setTab:t=>{C().tab=t;later();render()},setOct:o=>{C().oct=o;later();render()},isOpen:()=>!el.hidden,setCh:(id,ch)=>{C().ch[id]=ch;later()}};
})();
