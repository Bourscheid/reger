/* Reger: export (MIDI, Ableton Live Set, DAWproject) */
(()=>{const N=window.__REGER,$=s=>document.querySelector(s),{clipK,kindOf,subDef,baseOf,midiOf,pjFlush,toast}=N;
/* ---------- export the open project: MIDI, Ableton Live Set, DAWproject ---------- */

const GM={kick:36,rim:37,snare:38,clap:39,ch:42,tl:45,oh:46,tm:47,crash:49,th:50,ride:51,tamb:54,cow:56,conga:63,shk:70};
const xEsc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
const xFmt=x=>Number.isInteger(x)?String(x):String(+x.toFixed(6));
const pjName=()=>{const p=N.PJ.find(p=>p.id===N.PJCURID);return(p&&p.n)||'Reger'};
const fileBase=()=>pjName().replace(/[^\p{L}\p{N} ._-]+/gu,' ').replace(/\s+/g,' ').trim()||'Reger';
/* the tracks: every instrument sound is a track; each node's drums share one track (GM drum notes, like a Drum Rack) */
function expTracks(){const S=N.S,T=[];
  S.nodes.forEach(nd=>{if(!nd.kit)return;const keys=Object.keys(nd.kit).filter(k=>nd.placed&&nd.placed[k]),bars=nd.bars||4;
    const dk=keys.filter(k=>clipK(nd.kit[k])==='steps'&&nd.kit[k].steps&&nd.kit[k].steps.some(Boolean));
    if(dk.length)T.push({nd,keys:dk,drum:true,bars,name:dk.length===1?subDef(dk[0]).n:(nd.type==='mix'?'Mix drums':'Drums')});
    keys.filter(k=>clipK(nd.kit[k])==='notes'&&nd.kit[k].notes.length).forEach(k=>T.push({nd,keys:[k],drum:false,bars,name:nd.kit[k].pn||subDef(k).n}))});
  return T}
/* notes of one loop, in beats; on(key) says whether that sound plays */
function loopNotes(t,on){const out=[];t.keys.forEach(k=>{if(!on(k))return;const n=t.nd.kit[k],st=4/n.res,N=n.res*t.bars;
    if(t.drum){const p=kindOf(k)==='drums'?(GM[baseOf(k)]??36):60+(n.tune||0);for(let i=0;i<N;i++){const v=n.steps[i];if(v)out.push({p,t:i*st,d:st,v:Math.max(1,Math.min(127,Math.round(v)))})}}
    else n.notes.forEach(o=>{if(o.s>=N)return;const p=midiOf(n,o.deg);if(p<0||p>127)return;out.push({p,t:o.s*st,d:Math.max(.05,Math.min(o.len,N-o.s)*st),v:Math.max(1,Math.min(127,Math.round(o.vel??100)))})})});
  return out}
const keyOn=(t,st)=>k=>st?!(st.p)&&!(st.m&&st.m[k]):!t.nd.paused&&!t.nd.kit[k].mute;
/* the song: scenes in order (or the canvas as it is), each as long as its follow action or its longest loop */
function expSong(){const S=N.S,T=expTracks(),base=S.scenes.length?(S.scenes[0].tempo&&S.scenes[0].bpm)||S.bpm:S.bpm;
  const rows=S.scenes.length?S.scenes.map((s,i)=>({name:String(i+1),st:s.state,bpm:s.tempo&&s.bpm?s.bpm:null,fa:s.fa})):[{name:'1',st:null,bpm:null}];
  const scOn=(t,r)=>keyOn(t,r.st?(r.st[t.nd.id]||{p:true}):null);
  let at=0;const sec=rows.map(r=>{const act=T.filter(t=>t.keys.some(scOn(t,r)));
    const bars=r.fa&&r.fa.on&&r.fa.bars?r.fa.bars:Math.max(1,...act.map(t=>t.bars));const o={...r,at,len:bars*4};at+=bars*4;return o});
  const tracks=T.map(t=>{const slots=sec.map(r=>{const ns=loopNotes(t,scOn(t,r));return ns.length?{notes:ns,len:t.bars*4}:null});
    const song=[];sec.forEach(r=>{const ns=loopNotes(t,scOn(t,r));if(!ns.length)return;const L=t.bars*4;for(let s0=Math.floor(r.at/L)*L;s0<r.at+r.len;s0+=L)ns.forEach(n=>{const tt=s0+n.t;if(tt>=r.at&&tt<r.at+r.len)song.push({...n,t:tt,d:Math.min(n.d,r.at+r.len-tt)})})});
    return{...t,slots,song}}).filter(t=>t.song.length||t.slots.some(Boolean));
  const tempos=[];let cur=base;sec.forEach(r=>{if(r.bpm&&r.bpm!==cur){tempos.push([r.at,r.bpm]);cur=r.bpm}});
  return{name:pjName(),bpm:base,tempos,sec,tracks,len:at}}
/* ---- Standard MIDI File, type 1 ---- */
function toMidi(G){const PPQ=480,vlq=n=>{const b=[n&127];while(n>>=7)b.unshift((n&127)|128);return b},str=s=>[...new TextEncoder().encode(s)];
  const chunk=(id,d)=>[...str(id),d.length>>>24&255,d.length>>16&255,d.length>>8&255,d.length&255,...d];
  const trk=ev=>{ev.sort((a,b)=>a.t-b.t||a.o-b.o);let last=0,d=[];ev.forEach(e=>{d.push(...vlq(e.t-last),...e.b);last=e.t});d.push(0,255,47,0);return chunk('MTrk',d)};
  const tempo=bpm=>{const u=Math.round(6e7/bpm);return[255,81,3,u>>16&255,u>>8&255,u&255]},nm=(ty,s)=>{const b=str(s);return[255,ty,...vlq(b.length),...b]};
  const t0=[{t:0,o:0,b:nm(3,G.name)},{t:0,o:0,b:[255,88,4,4,2,24,8]},{t:0,o:0,b:tempo(G.bpm)},...G.tempos.map(([b,bpm])=>({t:Math.round(b*PPQ),o:0,b:tempo(bpm)}))];
  let ch=0;const out=[trk(t0)],nextCh=()=>{const c=ch;ch=(ch+1)%16;if(ch===9)ch=10;return c};
  G.tracks.forEach(t=>{const c=t.drum?9:nextCh();const ev=[{t:0,o:0,b:nm(3,t.name)}];
    t.song.forEach(n=>{const a=Math.round(n.t*PPQ),e=Math.max(a+1,Math.round((n.t+n.d)*PPQ));ev.push({t:a,o:2,b:[144|c,n.p,n.v]},{t:e,o:1,b:[128|c,n.p,0]})});out.push(trk(ev))});
  return new Uint8Array([...chunk('MThd',[0,1,0,out.length,PPQ>>8,PPQ&255]),...out.flat()])}
/* ---- gzip / zip helpers ---- */
const streamBytes=async(data,T)=>new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(T)).arrayBuffer());
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^c>>>1:c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=~0;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^c>>>8;return~c>>>0};
function zipStore(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;const u16=v=>[v&255,v>>8&255],u32=v=>[v&255,v>>8&255,v>>16&255,v>>>24&255];
  files.forEach(([name,data])=>{const nb=enc.encode(name),d=typeof data==='string'?enc.encode(data):data,c=crc32(d);
    const h=[...u32(0x04034b50),...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(33),...u32(c),...u32(d.length),...u32(d.length),...u16(nb.length),...u16(0)];
    parts.push(new Uint8Array(h),nb,d);cen.push(new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(33),...u32(c),...u32(d.length),...u32(d.length),...u16(nb.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nb);off+=h.length+nb.length+d.length});
  const cs=cen.reduce((a,b)=>a+b.length,0);return new Blob([...parts,...cen,new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cs),...u32(off),...u16(0)])])}
/* ---- Ableton Live Set (.als): a real Live 12.4 empty set as the base (from expressive-liveset, MIT), our tracks cloned into it ---- */
let alsBase=null;
async function alsTemplate(){if(!alsBase){const r=await fetch('alstpl.b64');if(!r.ok)throw new Error('template');const b=Uint8Array.from(atob((await r.text()).trim()),c=>c.charCodeAt(0));alsBase=new TextDecoder().decode(await streamBytes(b,new DecompressionStream('gzip')))}return alsBase}
const mapIds=(s,f)=>s.replace(/ Id="(\d+)"/g,(m,n)=>` Id="${f(+n)}"`);
const maxId=s=>{let m=0;s.replace(/ Id="(\d+)"/g,(_,n)=>{m=Math.max(m,+n)});return m};
const setAfter=(s,anchor,v,open)=>{const a=s.indexOf(anchor);if(a<0)return s;let vs=a+anchor.length;if(open){const r=s.indexOf(open,a);if(r<0)return s;vs=r+open.length}const ve=s.indexOf('"',vs);return s.slice(0,vs)+v+s.slice(ve)};
function alsClip(c,id,name,loop){const L=Math.max(1,c.len),ps=[...new Set(c.notes.map(n=>n.p))].sort((a,b)=>a-b);let nid=1;
  const kt=ps.map((p,k)=>`<KeyTrack Id="${id+1+k}"><Notes>${c.notes.filter(n=>n.p===p).map(n=>`<MidiNoteEvent Time="${xFmt(n.t)}" Duration="${xFmt(n.d)}" Velocity="${n.v}" OffVelocity="64" NoteId="${nid++}" />`).join('')}</Notes><MidiKey Value="${p}" /></KeyTrack>`).join('');
  const s=xFmt(c.at||0),e=xFmt((c.at||0)+L),l0=xFmt(0),l1=xFmt(L);
  return`<MidiClip Id="${id}" Time="${s}"><LomId Value="0" /><LomIdView Value="0" /><CurrentStart Value="${s}" /><CurrentEnd Value="${e}" /><Loop><LoopStart Value="${l0}" /><LoopEnd Value="${l1}" /><StartRelative Value="0" /><LoopOn Value="${loop}" /><OutMarker Value="${l1}" /><HiddenLoopStart Value="${l0}" /><HiddenLoopEnd Value="${l1}" /></Loop><Name Value="${xEsc(name)}" /><Annotation Value="" /><Color Value="-1" /><LaunchMode Value="0" /><LaunchQuantisation Value="0" /><TimeSignature><TimeSignatures><RemoteableTimeSignature Id="0"><Numerator Value="4" /><Denominator Value="4" /><Time Value="0" /></RemoteableTimeSignature></TimeSignatures></TimeSignature><Envelopes><Envelopes /></Envelopes><ScrollerTimePreserver><LeftTime Value="${l0}" /><RightTime Value="${l1}" /></ScrollerTimePreserver><TimeSelection><AnchorTime Value="0" /><OtherTime Value="0" /></TimeSelection><Legato Value="false" /><Ram Value="false" /><GrooveSettings><GrooveId Value="-1" /></GrooveSettings><Disabled Value="false" /><VelocityAmount Value="0" /><FollowAction><FollowTime Value="4" /><IsLinked Value="true" /><LoopIterations Value="1" /><FollowActionA Value="4" /><FollowActionB Value="0" /><FollowChanceA Value="100" /><FollowChanceB Value="0" /><JumpIndexA Value="2" /><JumpIndexB Value="2" /><FollowActionEnabled Value="false" /></FollowAction><Grid><FixedNumerator Value="1" /><FixedDenominator Value="16" /><GridIntervalPixel Value="20" /><Ntoles Value="2" /><SnapToGrid Value="true" /><Fixed Value="false" /></Grid><FreezeStart Value="0" /><FreezeEnd Value="0" /><IsWarped Value="true" /><TakeId Value="0" /><IsInKey Value="false" /><ScaleInformation><Root Value="0" /><Name Value="0" /></ScaleInformation><Notes><KeyTracks>${kt}</KeyTracks><PerNoteEventStore><EventLists /></PerNoteEventStore><NoteProbabilityGroups /><ProbabilityGroupIdGenerator><NextId Value="1" /></ProbabilityGroupIdGenerator><NoteIdGenerator><NextId Value="${nid}" /></NoteIdGenerator></Notes><BankSelectCoarse Value="-1" /><BankSelectFine Value="-1" /><ProgramChange Value="-1" /><NoteEditorFoldInZoom Value="-1" /><NoteEditorFoldInScroll Value="0" /><NoteEditorFoldOutZoom Value="0" /><NoteEditorFoldOutScroll Value="0" /><NoteEditorFoldScaleZoom Value="-1" /><NoteEditorFoldScaleScroll Value="0" /><NoteSpellingPreference Value="0" /><AccidentalSpellingPreference Value="3" /><PreferFlatRootNote Value="false" /><ExpressionGrid><FixedNumerator Value="1" /><FixedDenominator Value="16" /><GridIntervalPixel Value="20" /><Ntoles Value="2" /><SnapToGrid Value="false" /><Fixed Value="false" /></ExpressionGrid></MidiClip>`}
async function toAls(G){const tpl=await alsTemplate(),a=tpl.indexOf('<MidiTrack '),b=tpl.lastIndexOf('</MidiTrack>')+12,trk=tpl.slice(a,b),head=tpl.slice(0,a);let tail=tpl.slice(b);
  const STR=1e7,CB=5e6,nS=G.sec.length,on=G.tempos.length;
  tail=setAfter(tail,'<Tempo>',xFmt(G.bpm),'<Manual Value="');
  {const p=tail.indexOf('<PointeeId Value="8" />'),es=tail.indexOf('<Events>',p)+8,ee=tail.indexOf('</Events>',es);if(p>=0&&es>7){let ev=`<FloatEvent Id="0" Time="-63072000" Value="${xFmt(G.bpm)}" />`,id=1,bf=G.bpm;G.tempos.forEach(([bt,bpm])=>{[bf,bpm].forEach(v=>{ev+=`<FloatEvent Id="${id++}" Time="${xFmt(bt)}" Value="${xFmt(v)}" />`});bf=bpm});tail=tail.slice(0,es)+ev+tail.slice(ee)}}
  {const sa=tail.indexOf('<Scenes>'),sb=tail.indexOf('</Scenes>')+9,s0=tail.slice(tail.indexOf('<Scene ',sa),tail.indexOf('</Scene>',sa)+8),oid=(s0.match(/Id="(\d+)"/)||[0,'0'])[1];
    const sc=G.sec.map((r,i)=>{let x=s0.replace(`<Scene Id="${oid}">`,`<Scene Id="${i}">`).replace('<Name Value="" />',`<Name Value="${xEsc(r.name)}" />`);if(r.bpm){x=setAfter(x,'<Tempo Value="',xFmt(r.bpm));x=x.replace('<IsTempoEnabled Value="false" />','<IsTempoEnabled Value="true" />')}return x}).join('');
    tail=tail.slice(0,sa)+'<Scenes>'+sc+'</Scenes>'+tail.slice(sb)}
  const empty=`<ClipSlotList>${G.sec.map((_,i)=>`<ClipSlot Id="${i}"><LomId Value="0" /><ClipSlot><Value /></ClipSlot><HasStop Value="true" /></ClipSlot>`).join('')}</ClipSlotList>`;
  const body=G.tracks.map((t,ix)=>{const old=(trk.match(/<EffectiveName Value="([^"]*)" \/>/)||[0,''])[1];
    let x=trk.replace(`<EffectiveName Value="${old}" />`,`<EffectiveName Value="${xEsc(t.name)}" />`).replace(`<UserName Value="${old}" />`,`<UserName Value="${xEsc(t.name)}" />`);
    x=mapIds(x,n=>n+ix*STR);
    const main=`<ClipSlotList>${t.slots.map((c,si)=>`<ClipSlot Id="${si}"><LomId Value="0" />${c?`<ClipSlot><Value>${alsClip(c,CB+ix*STR+si*1000,t.name,true)}</Value></ClipSlot>`:'<ClipSlot><Value /></ClipSlot>'}<HasStop Value="true" /></ClipSlot>`).join('')}</ClipSlotList>`;
    const a1=x.indexOf('<ClipSlotList>'),a1e=x.indexOf('</ClipSlotList>',a1)+15,a2=x.indexOf('<ClipSlotList>',a1e),a2e=x.indexOf('</ClipSlotList>',a2)+15;
    x=a2>=0?x.slice(0,a1)+main+x.slice(a1e,a2)+empty+x.slice(a2e):x.slice(0,a1)+main+x.slice(a1e);
    const ev=t.song.length?`<Events>${alsClip({notes:t.song,len:G.len,at:0},CB+ix*STR+900000,t.name,false)}</Events>`:'<Events />';
    return x.replace('<Events />',ev)}).join('');
  let out=head+body+tail;out=setAfter(out,'<NextPointeeId Value="',String(maxId(out)+1));
  return streamBytes(new TextEncoder().encode(out),new CompressionStream('gzip'))}
/* ---- DAWproject (.dawproject): open zip of project.xml + metadata.xml ---- */
function toDawproject(G){let n=0;const id=()=>'id'+(n++),vel=v=>(v/127).toFixed(6),nts=ns=>ns.map(o=>`<Note time="${xFmt(o.t)}" duration="${xFmt(o.d)}" channel="0" key="${o.p}" vel="${vel(o.v)}" rel="${vel(o.v)}"/>`).join('');
  const tid=G.tracks.map(()=>id()),cid=G.tracks.map(()=>id()),mT=id(),mC=id();
  const chan=(i,dest)=>`<Channel audioChannels="2" ${dest?`destination="${mC}" role="regular"`:'role="master"'} solo="false" id="${i}"><Mute value="false" id="${id()}" name="Mute"/><Pan max="1.000000" min="0.000000" unit="normalized" value="0.500000" id="${id()}" name="Pan"/><Volume max="2.000000" min="0.000000" unit="linear" value="1.000000" id="${id()}" name="Volume"/></Channel>`;
  const struct=G.tracks.map((t,i)=>`<Track contentType="notes" loaded="true" id="${tid[i]}" name="${xEsc(t.name)}">${chan(cid[i],1)}</Track>`).join('')+`<Track contentType="audio notes" loaded="true" id="${mT}" name="Master">${chan(mC,0)}</Track>`;
  const arr=`<Arrangement id="${id()}"><Lanes timeUnit="beats" id="${id()}">${G.tracks.map((t,i)=>`<Lanes track="${tid[i]}" id="${id()}"><Clips id="${id()}">${t.song.length?`<Clip time="0.0" duration="${xFmt(G.len)}" playStart="0.0" name="${xEsc(t.name)}"><Notes id="${id()}">${nts(t.song)}</Notes></Clip>`:''}</Clips></Lanes>`).join('')}</Lanes></Arrangement>`;
  const scn=`<Scenes>${G.sec.map(r=>`<Scene id="${id()}" name="${xEsc(r.name)}"><Lanes id="${id()}">${G.tracks.map((t,i)=>{const c=t.slots[G.sec.indexOf(r)];return`<ClipSlot track="${tid[i]}" hasStop="true" id="${id()}">${c?`<Clip time="0.0" duration="${xFmt(c.len)}" playStart="0.0" loopStart="0.0" loopEnd="${xFmt(c.len)}" name="${xEsc(t.name)}"><Notes id="${id()}">${nts(c.notes)}</Notes></Clip>`:''}</ClipSlot>`}).join('')}</Lanes></Scene>`).join('')}</Scenes>`;
  const proj=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Project version="1.0"><Application name="Reger" version="1.0"/><Transport><Tempo max="666.000000" min="20.000000" unit="bpm" value="${G.bpm.toFixed(6)}" id="${id()}" name="Tempo"/><TimeSignature denominator="4" numerator="4" id="${id()}"/></Transport><Structure>${struct}</Structure>${arr}${scn}</Project>`;
  const meta=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<MetaData><Title>${xEsc(G.name)}</Title><Comment>Made with Reger</Comment></MetaData>`;
  return zipStore([['project.xml',proj],['metadata.xml',meta]])}
window.__exp={expSong,toMidi,toAls,toDawproject};
/* ---- export sheet ---- */
const EXPF=[{k:'mid',t:'MIDI',ext:'.mid',mime:'audio/midi',d:'Works in every DAW, including Live. One track per instrument; each node’s drums share one track on General MIDI drum notes (kick on C1), ready for a Drum Rack. Scenes play one after another, with their tempo changes.',w:'Only notes, velocity and tempo travel. Left behind: sounds and presets, audio effects, filters, envelopes, modulators, MIDI effects (arpeggiator, chords), groove and swing, volume and pan. Notes with a chance below 100% are always written.'},
  {k:'als',t:'Ableton Live Set',ext:'.als',mime:'application/octet-stream',d:'Opens straight in Live: one MIDI track per instrument, our scenes as Session scenes with looping clips, and the whole song laid out in the Arrangement with its tempo changes.',w:'Needs Live 12.4 or later. Tracks arrive empty: add an instrument or Drum Rack to hear them. The same things as MIDI are left behind. Experimental: Ableton doesn’t publish this format.'},
  {k:'json',t:'Reger project (JSON)',ext:'.json',mime:'application/json',d:'Everything in this project as plain JSON text: tempo, groups, sounds and their settings, clips, effects, modulators, macros and scenes. Download it as a file, or copy the text to paste anywhere.',w:'A backup and a readable record of the project, not a DAW format. Reger can’t open it again yet.'},
  {k:'dawp',t:'DAWproject',ext:'.dawproject',mime:'application/zip',d:'The open exchange format for Bitwig Studio, Studio One and Cubase 14 or later. Tracks, scenes with clips, and the arrangement.',w:'Ableton Live can’t open it. Tracks arrive without instruments, and the same things as MIDI are left behind.'}];
EXPF.push(EXPF.splice(EXPF.findIndex(f=>f.k==='json'),1)[0]);
let expBlobs={},expJson='';
const expEl=document.createElement('div');expEl.id='exps';expEl.hidden=true;expEl.setAttribute('role','dialog');expEl.setAttribute('aria-label','Export');
expEl.innerHTML=`<div class="exbg"></div><div class="expn"><div class="exh"><h3>Export</h3><small></small></div>${EXPF.map(f=>`<div class="exo"><div class="ext"><b>${f.t}</b><code>${f.ext}</code></div><p>${f.d}</p><p class="exw">${f.w}</p><div class="exbs"><button class="ld exdl" data-x="${f.k}">Download ${f.ext}</button>${f.k==='json'?'<button class="ld excp">Copy JSON</button>':''}</div>${f.k==='json'?'<textarea class="exjt" readonly hidden aria-label="Project JSON"></textarea>':''}</div>`).join('')}<button class="ld excl">Close</button></div>`;
document.body.append(expEl);
const expClose=()=>{expEl.hidden=true};expEl.querySelector('.exbg').onclick=expClose;expEl.querySelector('.excl').onclick=expClose;
async function expOpen(){pjFlush&&pjFlush();const G=expSong();expEl.querySelector('.exh small').textContent=`${pjName()} · ${G.tracks.length} track${G.tracks.length===1?'':'s'} · ${G.sec.length} scene${G.sec.length===1?'':'s'}`;
  expEl.hidden=false;expBlobs={};const btn=[...expEl.querySelectorAll('.exdl')];
  /* the project JSON is always ready, even with nothing to play */
  expJson=JSON.stringify({app:'Reger',format:1,name:pjName(),saved:new Date().toISOString(),project:N.capturePreset()},null,2);expBlobs.json=new Blob([expJson],{type:'application/json'});
  const jt=expEl.querySelector('.exjt');jt.hidden=true;jt.value='';const cp=expEl.querySelector('.excp');cp.textContent='Copy JSON';{const jb=btn.find(x=>x.dataset.x==='json');jb.disabled=false;jb.textContent='Download .json'}
  if(!G.tracks.length){btn.forEach(b=>{if(b.dataset.x!=='json'){b.disabled=true;b.textContent='Nothing to export yet'}});return}
  btn.forEach(b=>{if(b.dataset.x!=='json'){b.disabled=true;b.textContent='Preparing…'}});
  const mk={mid:async()=>new Blob([toMidi(G)],{type:'audio/midi'}),als:async()=>new Blob([await toAls(G)],{type:'application/octet-stream'}),dawp:async()=>toDawproject(G)};
  for(const f of EXPF){if(f.k==='json')continue;const b=btn.find(x=>x.dataset.x===f.k);try{expBlobs[f.k]=await mk[f.k]();b.disabled=false;b.textContent='Download '+f.ext}catch(e){b.textContent='Not available on this device';console.error(e)}}}
/* copy the JSON text; where the clipboard isn't allowed, show it selected in a box to copy by hand */
expEl.addEventListener('click',async e=>{const c=e.target.closest('.excp');if(!c)return;const jt=expEl.querySelector('.exjt');
  try{await navigator.clipboard.writeText(expJson);c.textContent='Copied';toast('Project JSON copied');setTimeout(()=>{c.textContent='Copy JSON'},1600)}
  catch(_){jt.value=expJson;jt.hidden=false;jt.focus();jt.select();toast('Select all and copy the text below')}});
expEl.addEventListener('click',e=>{const b=e.target.closest('.exdl');if(!b||b.disabled)return;const f=EXPF.find(x=>x.k===b.dataset.x),bl=expBlobs[f.k];if(!bl)return;
  const name=fileBase()+f.ext,file=new File([bl],name,{type:f.mime});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&/iP(hone|ad|od)|Android/.test(navigator.userAgent)){navigator.share({files:[file]}).catch(()=>{});return}
  const u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast(`Downloaded ${name}`)});
{const bar=$('#pres .bbar'),nb=bar&&bar.querySelector('.pjnewb');if(bar){const db=document.createElement('button');db.className='bcl pjdl';db.setAttribute('aria-label','Download music');
  db.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
  if(nb)bar.insertBefore(db,nb);else bar.append(db);db.onclick=expOpen}}

})();
