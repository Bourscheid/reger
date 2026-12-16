/* Node music canvas: device controls that are knobs in Ableton Live become knobs */
(()=>{const SEL='#bsnd,#dsA,#dsB',SKIP=new Set(['root']);
const fmtN=(i)=>{const o=i.nextElementSibling;return o?o.textContent:''};
function enhance(box){box.querySelectorAll('.row>input[type=range][data-k]').forEach(inp=>{const row=inp.parentNode;if(row.classList.contains('krow')||SKIP.has(inp.dataset.k))return;
  row.classList.add('krow');const lab=row.querySelector('label'),out=row.querySelector('output');
  const k=document.createElement('div');k.className='kn';k.setAttribute('role','slider');k.setAttribute('tabindex','0');k.setAttribute('aria-label',lab?lab.textContent:inp.dataset.k);
  const mn=+inp.min,mx=+inp.max,bip=mn<0&&mx>0;k.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><path class="ka" d=""/><path class="kv" d=""/><circle class="kc" cx="24" cy="24" r="14"/><line class="kp" x1="24" y1="24" x2="24" y2="13"/></svg>';
  row.insertBefore(k,inp);
  const arc=(a0,a1)=>{const r=19,p=a=>[24+r*Math.sin(a),24-r*Math.cos(a)],[x0,y0]=p(a0),[x1,y1]=p(a1),big=Math.abs(a1-a0)>Math.PI?1:0,sw=a1>a0?1:0;return`M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${big} ${sw} ${x1.toFixed(2)} ${y1.toFixed(2)}`};
  const A0=-0.75*Math.PI,A1=0.75*Math.PI;k.querySelector('.ka').setAttribute('d',arc(A0,A1));
  const draw=()=>{const f=(+inp.value-mn)/((mx-mn)||1),a=A0+f*(A1-A0),c=bip?A0+(-mn/(mx-mn))*(A1-A0):A0;
    k.querySelector('.kv').setAttribute('d',Math.abs(a-c)<.01?'':arc(Math.min(a,c),Math.max(a,c)));k.querySelector('.kp').setAttribute('transform',`rotate(${a*180/Math.PI} 24 24)`);
    k.setAttribute('aria-valuetext',out?out.textContent:inp.value)};
  draw();inp._kdraw=draw;
  let st=null;
  k.addEventListener('pointerdown',e=>{e.preventDefault();k.setPointerCapture(e.pointerId);st={y:e.clientY,x:e.clientX,v:+inp.value};k.classList.add('on')});
  k.addEventListener('pointermove',e=>{if(!st)return;const d=(st.y-e.clientY)+(e.clientX-st.x)*.4,step=+inp.step||((mx-mn)/100);let v=st.v+d/170*(mx-mn);v=Math.max(mn,Math.min(mx,Math.round(v/step)*step));
    if(+inp.value!==v){inp.value=v;inp.dispatchEvent(new Event('input',{bubbles:true}));draw()}});
  const end=()=>{if(!st)return;st=null;k.classList.remove('on');inp.dispatchEvent(new Event('change',{bubbles:true}))};
  k.addEventListener('pointerup',end);k.addEventListener('pointercancel',end);
  k.addEventListener('dblclick',()=>{});
  k.addEventListener('keydown',e=>{const step=+inp.step||((mx-mn)/100),d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();inp.value=Math.max(mn,Math.min(mx,+inp.value+d*step));inp.dispatchEvent(new Event('input',{bubbles:true}));draw()});
  inp.addEventListener('input',draw)})}
function scan(){document.querySelectorAll(SEL).forEach(enhance)}
const mo=new MutationObserver(scan);document.querySelectorAll(SEL).forEach(b=>mo.observe(b,{childList:true,subtree:true}));scan();
})();
