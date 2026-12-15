(()=>{
const H=document.documentElement,layer=document.querySelector('.layer'),viewer=document.querySelector('.viewer');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,EASE='cubic-bezier(.2,.8,.2,1)';
let cur=null,org=null,vOpen=false,navTo=null,navHref=null;
function clip(el,s){const r=el.getBoundingClientRect(),b=s.getBoundingClientRect();
return 'inset('+Math.max(0,r.top-b.top)+'px '+Math.max(0,b.right-r.right)+'px '+Math.max(0,b.bottom-r.bottom)+'px '+Math.max(0,r.left-b.left)+'px round 24px)';}
function open(name,el){const s=document.getElementById('sh-'+name);if(!s||cur||!layer)return;
cur=s;org=el;layer.classList.add('on');s.classList.add('on');H.classList.add('lock');s.querySelector('.sheet-scroll').scrollTop=0;
if(!reduce&&el){s.style.transition='none';s.style.clipPath=clip(el,s);s.getBoundingClientRect();
s.style.transition='clip-path .55s '+EASE;s.style.clipPath='inset(0px 0px 0px 0px round var(--r))';}
requestAnimationFrame(()=>layer.classList.add('open'));
s.querySelector('.x').focus({preventScroll:true});history.pushState({sheet:name},'');}
function done(s,el){if(!s.classList.contains('on'))return;s.classList.remove('on');s.style.clipPath='';s.style.transition='';
if(!cur){layer.classList.remove('on');H.classList.remove('lock');}if(el&&el.focus)el.focus({preventScroll:true});
if(navTo&&!cur){const t=navTo;navTo=null;t.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});}}
function close(){if(!cur)return;const s=cur,el=org;cur=null;s.querySelectorAll('video').forEach(v=>v.pause());layer.classList.remove('open');
if(!reduce&&el){s.style.transition='clip-path .4s '+EASE;s.style.clipPath=clip(el,s);setTimeout(()=>done(s,el),420);}else done(s,el);}
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.open,b)));
document.querySelectorAll('.sheet .x').forEach(x=>x.addEventListener('click',()=>history.back()));
if(layer)layer.querySelector('.backdrop').addEventListener('click',()=>history.back());
// Menü: Sprung auf der Seite oder auf eine Unterseite; das Fenster wird vorher aus dem Verlauf genommen
document.querySelectorAll('.menu a').forEach(a=>a.addEventListener('click',e=>{const h=a.getAttribute('href');
if(h.charAt(0)==='#'){e.preventDefault();navTo=document.querySelector(h);history.back();return;}
if(cur){e.preventDefault();navHref=a.href;history.back();}}));
let ph=[],vx=0;const vi=viewer?viewer.querySelector('img'):null,vc=viewer?viewer.querySelector('p'):null;
function show(i){if(!viewer||viewer.classList.contains('single')||!ph.length)return;vx=(i+ph.length)%ph.length;const b=ph[vx];vi.src=b.dataset.src;vi.alt=b.querySelector('img').alt;
const c=b.querySelector('.cap');vc.innerHTML='<b>'+c.querySelector('b').innerHTML+'</b>'+(c.querySelector('small')?c.querySelector('small').innerHTML:'');}
function zeig(){viewer.classList.add('on');vOpen=true;H.classList.add('lock');history.pushState({viewer:1},'');viewer.querySelector('.x').focus({preventScroll:true});}
if(viewer){
document.querySelectorAll('.gallery button').forEach(b=>b.addEventListener('click',()=>{ph=[...b.closest('.gallery').querySelectorAll('button')];show(ph.indexOf(b));zeig();}));
viewer.querySelector('.x').addEventListener('click',()=>history.back());
viewer.querySelector('.l').addEventListener('click',()=>show(vx-1));
viewer.querySelector('.r').addEventListener('click',()=>show(vx+1));
document.querySelectorAll('[data-full]').forEach(ab=>ab.addEventListener('click',()=>{vi.src=ab.dataset.full;vi.alt=ab.dataset.alt||'';vc.innerHTML=ab.dataset.cap||'';viewer.classList.add('single');zeig();}));
let t0=null;viewer.addEventListener('touchstart',e=>{t0=e.touches[0].clientX},{passive:true});
viewer.addEventListener('touchend',e=>{if(t0===null)return;const d=e.changedTouches[0].clientX-t0;if(Math.abs(d)>50)show(vx+(d<0?1:-1));t0=null;});
}
document.querySelectorAll('.folder').forEach(f=>{const h=f.querySelector(':scope>.folder-head'),b=f.querySelector(':scope>.folder-body');
const set=o=>{h.setAttribute('aria-expanded',o?'true':'false');b.hidden=!o;f.classList.toggle('open',o);};
h.addEventListener('click',()=>set(h.getAttribute('aria-expanded')!=='true'));
f.querySelector(':scope>.folder-body>.folder-close').addEventListener('click',()=>{set(false);h.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});});});
document.querySelectorAll('.book').forEach(w=>{const b=w.querySelector('.book-btn'),ld=w.querySelector('.book-load'),op=w.querySelector('.book-open'),fr=w.querySelector('.book-frame');
b.addEventListener('click',()=>{if(!fr.firstChild){const f=document.createElement('iframe');f.src=w.dataset.src;f.title='Termin für ein kostenloses Gespräch buchen';fr.appendChild(f);}
ld.hidden=true;op.hidden=false;w.classList.add('loaded');b.setAttribute('aria-expanded','true');});
w.querySelector('.book-close').addEventListener('click',()=>{op.hidden=true;ld.hidden=false;w.classList.remove('loaded');b.setAttribute('aria-expanded','false');w.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});});});
document.querySelectorAll('form.nl:not(.nl-steps)').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const c=f.closest('.nl-card'),i=f.querySelector('input'),k=f.querySelector('button');
const zeige=(sel,an)=>{c.querySelector(sel).hidden=!an;};zeige('.nl-fail',false);
if(!i.value.trim()||!i.checkValidity()){zeige('.nl-err',true);i.focus();return;}zeige('.nl-err',false);k.disabled=true;
fetch(f.action,{method:'POST',mode:'no-cors',credentials:'omit',body:new URLSearchParams(new FormData(f))})
.then(()=>{f.hidden=true;zeige('.nl-ok',true);}).catch(()=>{k.disabled=false;zeige('.nl-fail',true);});}));
addEventListener('popstate',()=>{if(navHref){const u=navHref;navHref=null;location.href=u;return;}
if(vOpen){viewer.classList.remove('on','single');vOpen=false;if(!cur)H.classList.remove('lock');return;}if(cur)close();});
// Zurück aus einer Unterseite (Seite aus dem Zwischenspeicher): offene Fenster schließen
addEventListener('pageshow',e=>{if(!e.persisted)return;document.querySelectorAll('.sheet.on').forEach(s=>{s.classList.remove('on');s.style.clipPath='';s.style.transition='';});
if(layer)layer.classList.remove('on','open');if(viewer)viewer.classList.remove('on','single');cur=null;org=null;vOpen=false;navHref=null;H.classList.remove('lock');});
addEventListener('keydown',e=>{if(e.key==='Escape'&&(vOpen||cur))history.back();if(vOpen&&e.key==='ArrowLeft')show(vx-1);if(vOpen&&e.key==='ArrowRight')show(vx+1);});
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{const t=b.dataset.copy;
try{await navigator.clipboard.writeText(t);}catch(err){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();}
const l=b.querySelector('span'),o=l.textContent;l.textContent='Kopiert';b.classList.add('ok');setTimeout(()=>{l.textContent=o;b.classList.remove('ok');},1800);}));
document.querySelectorAll('video.clip').forEach(v=>{const w=v.parentNode,b=w.querySelector('.clip-play');b&&b.addEventListener('click',()=>{w.classList.add('spielt');v.controls=true;const p=v.play();p&&p.catch(()=>{});});v.addEventListener('play',()=>{document.querySelectorAll('video.clip').forEach(o=>{if(o!==v)o.pause();});w.classList.add('spielt');v.controls=true;});v.addEventListener('ended',()=>{w.classList.remove('spielt');v.controls=false;v.load();});});
document.addEventListener('error',e=>{const t=e.target;if(t.tagName==='IMG'&&t.closest('.th,.yt-prev'))t.style.visibility='hidden';},true);
// Zurück an dieselbe Stelle: aus der Seite selbst gekommen, dann einen Schritt im Verlauf zurück (Sofia, 13.12.2026)
document.querySelectorAll('a.back').forEach(a=>a.addEventListener('click',e=>{try{const r=document.referrer?new URL(document.referrer):null;
if(r&&r.origin===location.origin&&history.length>1){e.preventDefault();history.back();}}catch(err){}}));
// Sprungmarken: zugeklappte Ordner an der Zielstelle aufklappen; währenddessen rückt kein aufgeklappter Ordner ins Bild, sondern das Ziel
function zuAnker(ev){const id=decodeURIComponent(location.hash.slice(1));if(!id)return;const el=document.getElementById(id);if(!el)return;
const auf=f=>{const h=f.querySelector(':scope>.folder-head');if(h&&h.getAttribute('aria-expanded')!=='true')h.click();};
const kette=[];let a=el.classList.contains('folder')?el:el.closest('.folder');while(a){kette.unshift(a);a=a.parentElement?a.parentElement.closest('.folder'):null;}
window.ankerLauf=Date.now();kette.forEach(auf);if(!el.classList.contains('folder')){const fs=el.querySelectorAll('.folder');if(fs.length===1&&!fs[0].hasAttribute('data-kein-anker'))auf(fs[0]);else{const z=el.querySelector('.folder[data-anker-auf]');if(z)auf(z);}}
const dt=el.matches('details')?el:(el.closest('details')||(el.matches('li')?el.querySelector(':scope>details'):null));if(dt)dt.open=true;
setTimeout(()=>{const r=document.documentElement,b=r.style.scrollBehavior;for(let x=el;x;x=x.parentElement)x.classList.remove('rv'); // ohne Einblenden, sonst verschiebt es das Ziel um 26px
if(!ev)r.style.scrollBehavior='auto';el.scrollIntoView({block:'start'});if(!ev)r.style.scrollBehavior=b;},80);}
addEventListener('hashchange',zuAnker);if(location.hash)setTimeout(zuAnker,60);
// Weiches Scrollen erst nach dem Laden: Safari startet beim Öffnen mit #… sonst selbst einen weichen Sprung, in den zuAnker mitten hineinspringt (15.12.2026)
addEventListener('load',()=>setTimeout(()=>H.classList.add('sanft'),600));
// Sprungmarken auf derselben Seite ersetzen den Eintrag im Verlauf, damit „Zurück“ gleich zur vorigen Seite führt
document.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
const a=e.target.closest('a[href^="#"]');if(!a||a.closest('.sheet,.layer'))return;const h=a.getAttribute('href');if(h.length<2)return;
let el=null;try{el=document.getElementById(decodeURIComponent(h.slice(1)));}catch(err){}if(!el)return;
e.preventDefault();history.replaceState(history.state,'',h);zuAnker();});
// Geburtstag: kein Datum nach heute
{const d=new Date(),t=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
document.querySelectorAll('input[type=date][autocomplete=bday]').forEach(i=>{i.max=t;});}
// Listen mit gleicher Gruppe (deals.html): immer nur ein Bereich offen, auch über mehrere Abschnitte
{const gr={};document.querySelectorAll('[data-gruppe]').forEach(l=>{(gr[l.dataset.gruppe]=gr[l.dataset.gruppe]||[]).push(...l.querySelectorAll(':scope>.folder'));});
Object.values(gr).forEach(fs=>fs.forEach(f=>{const h=f.querySelector(':scope>.folder-head');h.addEventListener('click',()=>{if(h.getAttribute('aria-expanded')!=='true')return;
fs.forEach(o=>{if(o!==f){const oh=o.querySelector(':scope>.folder-head');if(oh.getAttribute('aria-expanded')==='true')oh.click();}});});}));}
// Angebote: immer nur eines offen (Sofia, 14.12.2026: „dass man draufklicken kann“)
document.querySelectorAll('.angebote').forEach(l=>{const fs=[...l.querySelectorAll(':scope>.folder')];fs.forEach(f=>{const h=f.querySelector(':scope>.folder-head');h.addEventListener('click',()=>{if(h.getAttribute('aria-expanded')!=='true')return;fs.forEach(o=>{if(o!==f){const oh=o.querySelector(':scope>.folder-head');if(oh.getAttribute('aria-expanded')==='true')oh.click();}});});});});
// Goldnuggets: immer nur ein Bereich offen (Sofia, 13.12.2026 abends: „dass die dann so einzeln angezeigt werden“)
document.querySelectorAll('.gn-list,.gsecs,.ue-klapp').forEach(l=>{const fs=[...l.querySelectorAll(':scope>.folder')];fs.forEach(f=>{const h=f.querySelector(':scope>.folder-head');
h.addEventListener('click',()=>{if(h.getAttribute('aria-expanded')!=='true')return;fs.forEach(o=>{if(o!==f){const oh=o.querySelector(':scope>.folder-head');if(oh.getAttribute('aria-expanded')==='true')oh.click();}});
if(Date.now()-(window.ankerLauf||0)>600)requestAnimationFrame(()=>f.scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'}));});});});
// Galerie: Teile eines Albums (Sofia, 13.12.2026 abends); beim Zuklappen halten die Clips an, beim Schließen des Fensters klappt alles zu
document.querySelectorAll('.gsec').forEach(f=>{const b=f.querySelector(':scope>.folder-body'),stop=()=>{if(b.hidden)b.querySelectorAll('video').forEach(v=>v.pause());};
f.querySelector(':scope>.folder-head').addEventListener('click',stop);f.querySelector(':scope>.folder-body>.folder-close').addEventListener('click',stop);});
document.querySelectorAll('.sheet').forEach(s=>{if(!s.querySelector('.gsec'))return;new MutationObserver(()=>{if(!s.classList.contains('on'))s.querySelectorAll('.gsec.open>.folder-head').forEach(h=>h.click());}).observe(s,{attributes:true,attributeFilter:['class']});});
// E-Book: „Jetzt eintragen“ klappt das Formular auf, der Cursor steht im ersten Feld
document.querySelectorAll('.eb-fold').forEach(f=>{const h=f.querySelector(':scope>.folder-head');h.addEventListener('click',()=>{if(h.getAttribute('aria-expanded')!=='true')return;
const i=f.querySelector('input:not([type=hidden])');if(i)i.focus({preventScroll:true});});});
// Newsletter in 3 Schritten: E-Mail, Name, Geburtstag (Sofia, 13.12.2026)
document.querySelectorAll('form.nl-steps').forEach(f=>{const c=f.closest('.nl-card'),st=[...f.querySelectorAll('.nl-step')],dots=[...f.querySelectorAll('.nl-dots i')],err=c.querySelector('.nl-err');let s=0;
const msg=['Bitte gib eine gültige E-Mail-Adresse ein.','Bitte gib deinen Namen ein.','Bitte gib deinen Geburtstag vollständig ein oder lass das Feld leer.'];
const feld=i=>st[i].querySelector('input:not([type=hidden])');
const zeig=i=>{st.forEach((x,k)=>x.hidden=k!==i);dots.forEach((d,k)=>d.classList.toggle('on',k<=i));s=i;feld(i).focus({preventScroll:true});};
const ok=i=>{const x=feld(i),g=(!x.required||!!x.value.trim())&&x.checkValidity();err.textContent=msg[i];err.hidden=g;if(!g)x.focus();return g;};
f.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>{if(ok(s))zeig(s+1);}));
f.querySelectorAll('[data-prev]').forEach(b=>b.addEventListener('click',()=>{err.hidden=true;zeig(s-1);}));
f.addEventListener('keydown',e=>{if(e.key==='Enter'&&s<st.length-1){e.preventDefault();if(ok(s))zeig(s+1);}});
f.addEventListener('submit',e=>{e.preventDefault();if(s<st.length-1){if(ok(s))zeig(s+1);return;}if(!ok(s))return;
const d=f.querySelector('input[type=date]'),h=f.querySelector('input[type=hidden]');if(d&&h){const p=d.value.split('-');h.value=p.length===3?p[2]+'.'+p[1]+'.'+p[0]:d.value;h.disabled=!h.value;}
const k=f.querySelector('button[type=submit]');k.disabled=true;c.querySelector('.nl-fail').hidden=true;
fetch(f.action,{method:'POST',mode:'no-cors',credentials:'omit',body:new URLSearchParams(new FormData(f))})
.then(()=>{f.hidden=true;c.querySelector('.nl-ok').hidden=false;}).catch(()=>{k.disabled=false;c.querySelector('.nl-fail').hidden=false;});});});
// Kontaktformular (Google Formular „gummybaerli Kontakt“ von office@, neue Nachrichten kommen per Mail)
document.querySelectorAll('form.kf').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const z=q=>f.querySelector(q);z('.kf-fail').hidden=true;
const bad=[...f.querySelectorAll('input,textarea')].find(x=>!x.value.trim()||!x.checkValidity());
if(bad){z('.kf-err').hidden=false;bad.focus();return;}z('.kf-err').hidden=true;const k=z('button[type=submit]');k.disabled=true;
fetch(f.action,{method:'POST',mode:'no-cors',credentials:'omit',body:new URLSearchParams(new FormData(f))})
.then(()=>{f.querySelectorAll('.kf-f,.kf-note,button[type=submit]').forEach(x=>x.hidden=true);z('.kf-ok').hidden=false;})
.catch(()=>{k.disabled=false;z('.kf-fail').hidden=false;});}));
// Eingebettete Profile laden erst beim Öffnen des Fensters und werden beim Schließen entfernt
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>{const s=document.getElementById('sh-'+b.dataset.open);if(!s)return;
s.querySelectorAll('.emb[data-src]').forEach(w=>{if(w.firstChild)return;const f=document.createElement('iframe');f.src=w.dataset.src;f.title=w.dataset.title||'';
f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.setAttribute('allowfullscreen','');w.appendChild(f);});}));
document.querySelectorAll('.sheet').forEach(s=>{if(!s.querySelector('.emb'))return;new MutationObserver(()=>{if(!s.classList.contains('on'))s.querySelectorAll('.emb').forEach(w=>{w.innerHTML='';});}).observe(s,{attributes:true,attributeFilter:['class']});});
// Kalender lädt erst nach Antippen von „Termine anzeigen“ (Sofia, 14.12.2026), kein automatisches Laden mehr
// E-Mail-Adressen: Antippen kopiert die Adresse (Sofia, 13.12.2026 abends)
document.querySelectorAll('.mcard[data-mail]').forEach(b=>b.addEventListener('click',async()=>{const t=b.dataset.mail,l=b.querySelector('.lbl-t');let ok=false;
try{await navigator.clipboard.writeText(t);ok=true;}catch(e){const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.position='fixed';a.style.opacity='0';
document.body.appendChild(a);a.select();try{ok=document.execCommand('copy');}catch(e2){}a.remove();}
if(!ok){location.href='mailto:'+t;return;}if(!b.dataset.lbl)b.dataset.lbl=l.textContent;l.textContent='Kopiert!';b.classList.add('ok');
clearTimeout(b._t);b._t=setTimeout(()=>{l.textContent=b.dataset.lbl;b.classList.remove('ok');},1800);}));
// Einblenden beim Scrollen, Zahlen hochzählen, Zeitstrahl füllt sich (Sofia: „grafisch ansprechender … dass mehr passiert“)
const rvSel='.tz,.aff,.home-sec>h2,.home-sec>*:not(h2),.lp-sec>h2,.lp-sec>*:not(h2),.tl li,.cta-band,.toc';
const rv=[...document.querySelectorAll(rvSel)].filter(x=>!x.closest('.sheet,.layer'));
const zaehl=c=>{const z=c.dataset.n,v=parseFloat(z.replace(/\./g,'').replace(',','.')),t0=performance.now(),D=1300;
const st=t=>{const p=Math.min(1,(t-t0)/D),e=1-Math.pow(1-p,3);c.textContent=p<1?Math.round(v*e).toLocaleString('de-DE'):z;if(p<1)requestAnimationFrame(st);};requestAnimationFrame(st);};
const cnt=[...document.querySelectorAll('.cnt[data-n]')];
if(reduce||!('IntersectionObserver' in window)){rv.forEach(x=>x.classList.add('in'));}
else{rv.forEach(x=>{x.classList.add('rv');const g=x.parentElement?[...x.parentElement.children].filter(y=>y.classList.contains('rv')):[];
x.style.setProperty('--d',Math.min(g.indexOf(x),4)*70+'ms');});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.08,rootMargin:'0px 0px -6% 0px'});
rv.forEach(x=>io.observe(x));
cnt.forEach(c=>c.textContent='0');
const ic=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){ic.unobserve(e.target);zaehl(e.target);}}),{threshold:.6});cnt.forEach(c=>ic.observe(c));
const tl=document.querySelector('.tl');if(tl){const up=()=>{const r=tl.getBoundingClientRect(),h=innerHeight;
tl.style.setProperty('--p',Math.max(0,Math.min(1,(h*.7-r.top)/Math.max(1,r.height))).toFixed(3));};addEventListener('scroll',up,{passive:true});addEventListener('resize',up);up();}}
})();
