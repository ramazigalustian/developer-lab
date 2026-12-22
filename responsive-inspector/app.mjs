import {inspectOverflow, summarizeInspection} from './overflow.mjs';
const $ = id => document.getElementById(id);
const frame = $('frame'), width = $('width'), height = $('height');
const fault = $('fault'), highlight = $('highlight'), stage = $('stage'), canvas = $('canvas');
const presets = [...document.querySelectorAll('[data-width]')];
let fit = true, report = null, pending = 0;
let celebrateScan = false;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const effects = new Map();
function motionEnabled() {
  return !reducedMotion.matches && document.documentElement.dataset.motion !== 'off';
}
function cancelEffects() {
  for (const effect of effects.values()) effect.cancel();
  effects.clear();
}
function playEffect(key, element, frames, options) {
  effects.get(key)?.cancel();
  if (document.hidden || !motionEnabled() || !element.animate) return;
  const effect = element.animate(frames, options);
  effects.set(key, effect);
  effect.onfinish = () => { if (effects.get(key) === effect) effects.delete(key); };
}
function syncMotion() {
  const enabled = motionEnabled();
  $('motion').textContent = enabled ? 'Motion: On' : reducedMotion.matches ? 'Motion: Reduced' : 'Motion: Off';
  $('motion').setAttribute('aria-pressed', String(enabled));
  $('motion').disabled = reducedMotion.matches;
  if (!enabled) cancelEffects();
}
function deviceReveal() {
  playEffect('device', canvas, [
    {opacity:.4, transform:'translateY(15px) scale(.94)'},
    {opacity:1, transform:'translateY(0) scale(1)'}
  ], {duration:620,easing:'cubic-bezier(.16,1,.3,1)'});
}
function scanReveal(hasOverflow) {
  const overlay = $('scan-overlay');
  overlay.dataset.result = hasOverflow ? 'warning' : 'pass';
  const flash = $('stage-flash');
  flash.dataset.result = overlay.dataset.result;
  playEffect('stage-flash', flash, [{opacity:0},{opacity:1,offset:.24},{opacity:.65,offset:.58},{opacity:0}], {duration:1250,easing:'ease-in-out'});
  playEffect('beam', overlay, [
    {opacity:0, backgroundPosition:'0 -160px'},
    {opacity:1, offset:.16},
    {opacity:.95, offset:.78},
    {opacity:0, backgroundPosition:'0 calc(100% + 160px)'}
  ], {duration:1100,easing:'cubic-bezier(.35,.05,.35,1)'});
  playEffect('status', $('status-box'), [
    {opacity:.55, transform:'translateY(5px)'},
    {opacity:1, transform:'translateY(0)'}
  ], {duration:380,easing:'cubic-bezier(.16,1,.3,1)'});
  playEffect('confirmation', $('status-icon'), [
    {transform:'scale(.84)',boxShadow:'0 0 0 0 currentColor'},
    {transform:'scale(1.09)',boxShadow:'0 0 0 5px transparent',offset:.48},
    {transform:'scale(1)',boxShadow:'0 0 0 13px transparent'}
  ], {duration:620,easing:'cubic-bezier(.16,1,.3,1)'});
  playEffect('metrics', document.querySelector('.metrics'), [
    {opacity:.6, transform:'translateY(7px)'},
    {opacity:1, transform:'translateY(0)'}
  ], {duration:450,easing:'cubic-bezier(.16,1,.3,1)'});
  [...$('results').children].slice(0,8).forEach((row,index)=>{
    playEffect(`row-${index}`,row,[{opacity:.3,transform:'translateX(9px)'},{opacity:1,transform:'translateX(0)'}],{duration:280,delay:index*38,easing:'cubic-bezier(.16,1,.3,1)'});
  });
}

function setStatus(state, title, detail) {
  $('status-box').dataset.state = state;
  stage.dataset.state = state;
  $('status-icon').textContent = {loading:'…', warning:'!', pass:'✓', error:'!'}[state];
  $('status').textContent = title;
  $('status-detail').textContent = detail;
}
function setExportEnabled(enabled) {
  $('copy').disabled = $('export').disabled = !enabled;
}
function clearReport() {
  report = null;
  setExportEnabled(false);
  for (const id of ['overflow','count','requested','viewport','document-width']) $(id).textContent = '—';
  $('results').replaceChildren();
}
function scalePreview() {
  const w = Number(width.value), h = Number(height.value);
  const device = $('device');
  const kind = w <= 480 || (h <= 480 && w <= 1000) ? 'phone' : w < 1000 ? 'tablet' : 'desktop';
  const landscape = w > h;
  const bezel = kind === 'phone' ? {x: 12, top: 28, bottom: 23} : kind === 'tablet' ? {x: 18, top: 26, bottom: 26} : {x: 12, top: 29, bottom: 18};
  if (kind === 'phone' && landscape) {bezel.x = 28; bezel.top = 12; bezel.bottom = 12;}
  const outerW = w + bezel.x * 2, outerH = h + bezel.top + bezel.bottom;
  device.dataset.kind = kind;
  device.dataset.orientation = landscape ? 'landscape' : 'portrait';
  Object.assign(device.style, {width:`${outerW}px`,height:`${outerH}px`});
  Object.assign(frame.style,{left:`${bezel.x}px`,top:`${bezel.top}px`});
  Object.assign($('scan-overlay').style,{left:`${bezel.x}px`,top:`${bezel.top}px`,width:`${w}px`,height:`${h}px`,borderRadius:getComputedStyle(frame).borderRadius});
  const style = getComputedStyle(stage);
  const aw = Math.max(1,stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
  const ah = Math.max(1,stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom));
  const scale = fit ? Math.min(1, aw/outerW, ah/outerH) : 1;
  canvas.style.width = `${Math.ceil(outerW*scale)}px`;
  canvas.style.height = `${Math.ceil(outerH*scale)}px`;
  device.style.transform = `scale(${scale})`;
  $('dimensions').textContent = `${w} × ${h} · ${kind === 'phone' ? 'Phone' : kind === 'tablet' ? 'Tablet' : 'Desktop'} · ${fit ? 'Fit' : 'Actual size'}`;
  $('scale').textContent = `${Math.round(scale*100)}% scale`;
}
function scan() {
  try {
    const doc = frame.contentDocument;
    if (!doc?.body || doc.location.pathname !== new URL('./demo.html', import.meta.url).pathname) throw new Error('Sample page unavailable');
    frame.contentWindow.scrollTo(0,0);
    doc.body.classList.toggle('fault',fault.checked);
    for (const el of doc.querySelectorAll('[data-ri-overflow]')) el.removeAttribute('data-ri-overflow');
    if (!doc.getElementById('ri-highlight-style')) {
      const style = doc.createElement('style');
      style.id = 'ri-highlight-style';
      style.textContent = '[data-ri-overflow]{outline:2px solid #c33b25!important;outline-offset:-2px!important}';
      doc.head.append(style);
    }
    const root = doc.documentElement;
    const viewport = root.clientWidth;
    const elements = [...doc.body.querySelectorAll('*')].filter(el => el.getClientRects().length && frame.contentWindow.getComputedStyle(el).visibility !== 'hidden');
    const items = elements.map((el,index) => {
      const {left,right} = el.getBoundingClientRect();
      return {name: `${el.localName}${el.id ? '#'+el.id : ''} [${index+1}]`,left,right};
    });
    const findings = inspectOverflow(items,viewport);
    if (highlight.checked) {
      const names = new Set(findings.map(item=>item.name));
      elements.forEach((el,index)=>{if(names.has(items[index].name)) el.setAttribute('data-ri-overflow','');});
    }
    const summary = summarizeInspection(viewport,root.scrollWidth,findings);
    report = {version:'0.6.0',source:'bundled demo',requested:{width:Number(width.value),height:Number(height.value)},available:{width:viewport,height:root.clientHeight},documentWidth:root.scrollWidth,demoOverflow:fault.checked,...summary,findings};
    $('requested').textContent = `${width.value} × ${height.value}`;
    $('viewport').textContent = `${viewport} px`;
    $('document-width').textContent = `${root.scrollWidth} px`;
    $('count').textContent = String(summary.elementCount);
    $('overflow').textContent = `${summary.overflowPx} px`;
    setStatus(summary.hasOverflow?'warning':'pass',summary.hasOverflow?'Potential overflow':'No overflow detected',summary.hasOverflow?'Review elements outside the available width.':'No horizontal geometry issues found.');
    const rows = findings.map(({name,left,right})=>{
      const li=document.createElement('li'), label=document.createElement('span'), value=document.createElement('span');
      label.textContent=name;
      value.textContent=[left>0?`${Math.ceil(left)} px left`:'',right>0?`${Math.ceil(right)} px right`:''].filter(Boolean).join(' / ');
      li.append(label,value);return li;
    });
    if (!rows.length) {const li=document.createElement('li');li.className='empty';li.textContent=summary.hasOverflow?'Document exceeds viewport; no individual element identified.':'No flagged elements.';rows.push(li);}
    $('results').replaceChildren(...rows);
    setExportEnabled(true);
    if (celebrateScan) scanReveal(summary.hasOverflow);
  } catch {
    clearReport();setStatus('error','Preview unavailable','Only the bundled same-origin demo is supported.');
  } finally { celebrateScan = false; }
}
function scheduleScan(animate = false) {
  cancelEffects();
  celebrateScan = animate === true;
  clearReport();$('feedback').textContent='';
  setStatus('loading','Inspecting layout','Measuring available width.');
  cancelAnimationFrame(pending);
  pending=requestAnimationFrame(()=>{pending=requestAnimationFrame(scan);});
}
function resize(animate = false) {
  frame.style.width=`${width.value}px`;frame.style.height=`${height.value}px`;
  $('width-value').textContent=`${width.value} px`;$('height-value').textContent=`${height.value} px`;
  presets.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.width===width.value && button.dataset.height===height.value)));
  scalePreview();scheduleScan(animate);
  if (animate === true) deviceReveal();
}
function setFit(value) {
  fit=value;$('fit').setAttribute('aria-pressed',String(fit));$('actual').setAttribute('aria-pressed',String(!fit));scalePreview();
}
function setTheme(theme) {
  document.documentElement.dataset.theme=theme;
  $('theme').textContent=theme==='dark'?'Light theme':'Dark theme';
  $('theme').setAttribute('aria-pressed',String(theme==='light'));
  try {localStorage.setItem('ri-theme',theme);} catch { /* Storage is optional. */ }
}
function json() {return JSON.stringify(report,null,2);}
for(const el of [width,height]) el.addEventListener('input',resize);
for(const el of [fault,highlight]) el.addEventListener('change',()=>scheduleScan(true));
for(const button of presets) button.addEventListener('click',()=>{width.value=button.dataset.width;height.value=button.dataset.height;resize(true);});
$('scan').addEventListener('click',()=>scheduleScan(true));
$('fit').addEventListener('click',()=>setFit(true));$('actual').addEventListener('click',()=>setFit(false));
$('motion').addEventListener('click',()=>{
  const next=motionEnabled()?'off':'on';
  document.documentElement.dataset.motion=next;
  try {localStorage.setItem('ri-motion',next);} catch {}
  syncMotion();
});
reducedMotion.addEventListener('change',syncMotion);
function syncVisibility() {
  document.documentElement.dataset.visibility = document.hidden ? 'hidden' : 'visible';
  if (document.hidden) cancelEffects();
}
document.addEventListener('visibilitychange',syncVisibility);
syncVisibility();
syncMotion();
$('theme').addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
$('copy').addEventListener('click',async()=>{if(!report)return;try{await navigator.clipboard.writeText(json());$('feedback').textContent='JSON copied.';}catch{$('feedback').textContent='Clipboard unavailable. Use Export JSON instead.';}});
$('export').addEventListener('click',()=>{if(!report)return;const url=URL.createObjectURL(new Blob([json()],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='responsive-inspection.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('feedback').textContent='Report download requested.';});
frame.addEventListener('load',resize);new ResizeObserver(scalePreview).observe(stage);
try {if(localStorage.getItem('ri-theme')==='light')setTheme('light');}catch { /* Storage is optional. */ }
resize();
