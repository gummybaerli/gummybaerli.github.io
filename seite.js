(()=>{
const H=document.documentElement,layer=document.querySelector('.layer'),viewer=document.querySelector('.viewer');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,EASE='cubic-bezier(.2,.8,.2,1)';
let cur=null,org=null,vOpen=false,navTo=null,navHref=null,still=0;
// X, Hintergrund und Esc schließen sofort selbst und räumen erst danach den Verlauf auf: Ein eingebettetes Video oder der Kalender
// kann den Schritt zurück schlucken, dann blieb das Fenster offen (Sofia, 16.12.2026: „der zurück button funktioniert nicht wirklich“)
const schliessen=()=>{if(vOpen){viewer.classList.remove('on','single');vOpen=false;if(!cur)H.classList.remove('lock');}else if(cur)close();},
zu=()=>{if(!vOpen&&!cur)return;schliessen();clearTimeout(still);still=setTimeout(()=>{still=0;weiter();},600);history.back();},
weiter=()=>{if(navHref){const u=navHref;navHref=null;location.href=u;}};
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
document.querySelectorAll('.sheet .x').forEach(x=>x.addEventListener('click',zu));
if(layer)layer.querySelector('.backdrop').addEventListener('click',zu);
// Menü: Sprung auf der Seite oder auf eine Unterseite; das Fenster wird vorher aus dem Verlauf genommen
document.querySelectorAll('.menu a').forEach(a=>a.addEventListener('click',e=>{const h=a.getAttribute('href');
if(h.charAt(0)==='#'){e.preventDefault();navTo=document.querySelector(h);zu();return;}
if(cur){e.preventDefault();navHref=a.href;zu();}}));
let ph=[],vx=0;const vi=viewer?viewer.querySelector('img'):null,vc=viewer?viewer.querySelector('p'):null;
function show(i){if(!viewer||viewer.classList.contains('single')||!ph.length)return;vx=(i+ph.length)%ph.length;const b=ph[vx];vi.src=b.dataset.src;vi.alt=b.querySelector('img').alt;
const c=b.querySelector('.cap');vc.innerHTML='<b>'+c.querySelector('b').innerHTML+'</b>'+(c.querySelector('small')?c.querySelector('small').innerHTML:'');}
function zeig(){viewer.classList.add('on');vOpen=true;H.classList.add('lock');history.pushState({viewer:1},'');viewer.querySelector('.x').focus({preventScroll:true});}
if(viewer){
document.querySelectorAll('.gallery button').forEach(b=>b.addEventListener('click',()=>{ph=[...b.closest('.gallery').querySelectorAll('button')];show(ph.indexOf(b));zeig();}));
viewer.querySelector('.x').addEventListener('click',zu);
viewer.querySelector('.l').addEventListener('click',()=>show(vx-1));
viewer.querySelector('.r').addEventListener('click',()=>show(vx+1));
document.querySelectorAll('[data-full]').forEach(ab=>ab.addEventListener('click',()=>{vi.src=ab.dataset.full;vi.alt=ab.dataset.alt||'';vc.innerHTML=ab.dataset.cap||'';viewer.classList.add('single');zeig();}));
let t0=null;viewer.addEventListener('touchstart',e=>{t0=e.touches[0].clientX},{passive:true});
viewer.addEventListener('touchend',e=>{if(t0===null)return;const d=e.changedTouches[0].clientX-t0;if(Math.abs(d)>50)show(vx+(d<0?1:-1));t0=null;});
}
document.querySelectorAll('.folder').forEach(f=>{const h=f.querySelector(':scope>.folder-head'),b=f.querySelector(':scope>.folder-body');
const set=o=>{h.setAttribute('aria-expanded',o?'true':'false');b.hidden=!o;f.classList.toggle('open',o);};
h.addEventListener('click',()=>set(h.getAttribute('aria-expanded')!=='true'));
f.querySelector(':scope>.folder-body>.folder-close').addEventListener('click',()=>{set(false);});});
document.querySelectorAll('.book').forEach(w=>{const b=w.querySelector('.book-btn'),ld=w.querySelector('.book-load'),op=w.querySelector('.book-open'),fr=w.querySelector('.book-frame');
b.addEventListener('click',()=>{if(!fr.firstChild){const f=document.createElement('iframe');f.src=w.dataset.src;f.title='Termin für ein kostenloses Gespräch buchen';fr.appendChild(f);}
ld.hidden=true;op.hidden=false;w.classList.add('loaded');b.setAttribute('aria-expanded','true');});
w.querySelector('.book-close').addEventListener('click',()=>{op.hidden=true;ld.hidden=false;w.classList.remove('loaded');b.setAttribute('aria-expanded','false');});});
document.querySelectorAll('form.nl:not(.nl-steps)').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const c=f.closest('.nl-card'),i=f.querySelector('[name=mail]'),k=f.querySelector('button');
const zeige=(sel,an)=>{c.querySelector(sel).hidden=!an;};zeige('.nl-fail',false);
if(!i.value.trim()||!i.checkValidity()){zeige('.nl-err',true);i.focus();return;}zeige('.nl-err',false);k.disabled=true;
const d=new URLSearchParams(new FormData(f));d.set('art','eintragen');
fetch(f.action,{method:'POST',credentials:'omit',body:d}).then(r=>r.json()).then(r=>{if(!r.ok)throw 0;f.hidden=true;zeige('.nl-ok',true);}).catch(()=>{k.disabled=false;zeige('.nl-fail',true);});}));
addEventListener('popstate',()=>{if(still){clearTimeout(still);still=0;weiter();return;}schliessen();});
// Zurück aus einer Unterseite (Seite aus dem Zwischenspeicher): offene Fenster schließen
addEventListener('pageshow',e=>{if(!e.persisted)return;document.querySelectorAll('.sheet.on').forEach(s=>{s.classList.remove('on');s.style.clipPath='';s.style.transition='';});
if(layer)layer.classList.remove('on','open');if(viewer)viewer.classList.remove('on','single');cur=null;org=null;vOpen=false;navHref=null;H.classList.remove('lock');});
addEventListener('keydown',e=>{if(e.key==='Escape')zu();if(vOpen&&e.key==='ArrowLeft')show(vx-1);if(vOpen&&e.key==='ArrowRight')show(vx+1);});
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{const t=b.dataset.copy;
try{await navigator.clipboard.writeText(t);}catch(err){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();}
const l=b.querySelector('span'),o=l.textContent;l.textContent='Kopiert';b.classList.add('ok');setTimeout(()=>{l.textContent=o;b.classList.remove('ok');},1800);}));
document.querySelectorAll('video.clip').forEach(v=>{const w=v.parentNode,b=w.querySelector('.clip-play');b&&b.addEventListener('click',()=>{w.classList.add('spielt');v.controls=true;const p=v.play();p&&p.catch(()=>{});});v.addEventListener('play',()=>{document.querySelectorAll('video.clip').forEach(o=>{if(o!==v)o.pause();});w.classList.add('spielt');v.controls=true;});v.addEventListener('ended',()=>{w.classList.remove('spielt');v.controls=false;v.load();});});
document.addEventListener('error',e=>{const t=e.target;if(t.tagName==='IMG'&&t.closest('.th,.yt-prev'))t.style.visibility='hidden';},true);
// Zurück dorthin, wo man hergekommen ist. Jeder Klick auf eine andere Seite merkt sich, von wo er kam. Führt der Schritt zurück im
// Verlauf ins Leere (Kalender und Videos legen dort eigene Einträge an), geht es nach kurzer Zeit direkt zur gemerkten Seite (16.12.2026)
const pfad=p=>p.replace(/(index)?(\.html)?$/,''),her={lies(){try{return JSON.parse(sessionStorage.getItem('her')||'{}');}catch(err){return {};}},
setz(ziel){try{const h=this.lies();h[pfad(ziel)]=location.pathname+location.hash;sessionStorage.setItem('her',JSON.stringify(h));}catch(err){}}};
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.matches('a.back')||a.target==='_blank'||a.origin!==location.origin||pfad(a.pathname)===pfad(location.pathname))return;her.setz(a.pathname);},true);
document.querySelectorAll('a.back').forEach(a=>a.addEventListener('click',e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();
const von=her.lies()[pfad(location.pathname)],ziel=von||a.href;let ref='';try{const r=new URL(document.referrer);if(r.origin===location.origin)ref=r.pathname;}catch(err){}
if(von&&ref&&pfad(ref)===pfad(von.split('#')[0])&&history.length>1){let weg=false;addEventListener('pagehide',()=>{weg=true;},{once:true});
history.back();setTimeout(()=>{if(!weg)location.href=ziel;},700);}else location.href=ziel;}));
// Sprungmarken: zugeklappte Ordner an der Zielstelle aufklappen; währenddessen rückt kein aufgeklappter Ordner ins Bild, sondern das Ziel
document.querySelectorAll('.reiter').forEach(r=>{const t=[...r.querySelectorAll('[role=tab]')],fe=t.map(b=>document.getElementById(b.getAttribute('aria-controls')));
const zeig=(i,fokus)=>{t.forEach((b,k)=>{const an=k===i;b.setAttribute('aria-selected',an?'true':'false');b.tabIndex=an?0:-1;fe[k].hidden=!an;if(!an)fe[k].querySelectorAll('video').forEach(v=>v.pause());});if(fokus)t[i].focus();};
t.forEach((b,i)=>{b.addEventListener('click',()=>{zeig(i);});b.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();zeig((i+d+t.length)%t.length,true);}});});
r.zeigFeld=el=>{const i=fe.findIndex(x=>x.contains(el));if(i>=0)zeig(i);};});
const da=()=>H.classList.remove('anker');
function zuAnker(ev){const id=decodeURIComponent(location.hash.slice(1));if(!id)return;const el=document.getElementById(id);if(!el){da();return;}
const rt=el.closest('.reiter');if(rt&&rt.zeigFeld)rt.zeigFeld(el);
const auf=f=>{const h=f.querySelector(':scope>.folder-head');if(h&&h.getAttribute('aria-expanded')!=='true')h.click();};
const kette=[];let a=el.classList.contains('folder')?el:el.closest('.folder');while(a){kette.unshift(a);a=a.parentElement?a.parentElement.closest('.folder'):null;}
window.ankerLauf=Date.now();kette.forEach(auf);if(!el.classList.contains('folder')){const fs=el.querySelectorAll('.folder');if(fs.length===1&&!fs[0].hasAttribute('data-kein-anker'))auf(fs[0]);else{const z=el.querySelector('.folder[data-anker-auf]');if(z)auf(z);}}
const dt=el.matches('details')?el:(el.closest('details')||(el.matches('li')?el.querySelector(':scope>details'):null));if(dt)dt.open=true;
const ziel=el.classList.contains('rt-feld')?el.closest('section'):el,m=document.querySelector('main'),r=document.documentElement,nr=window.ankerNr=(window.ankerNr||0)+1;
let hand=false,zuletzt=null;const stopp=()=>{hand=true;};['wheel','touchstart','keydown','pointerdown'].forEach(n=>addEventListener(n,stopp,{once:true,passive:true}));
// Springt zum Ziel und korrigiert nach, wenn Schrift oder Adressleiste die Seite danach noch verschieben, außer man scrollt schon selbst (16.12.2026)
const hin=weich=>{if(hand||nr!==window.ankerNr||!ziel.getClientRects().length||(zuletzt!==null&&Math.abs(scrollY-zuletzt)>150))return;
const ab=()=>ziel.getBoundingClientRect().top-parseFloat(getComputedStyle(ziel).scrollMarginTop);
// Kurze Seite: unten so viel Platz schaffen, dass das Ziel ganz nach oben kommt, gemessen an der Höhe ohne Adressleiste (Deals, PayPal-Bereich)
if(m){const p=document.createElement('div');p.style.cssText='position:fixed;top:0;width:0;height:100lvh;visibility:hidden';document.body.append(p);const hoch=Math.max(innerHeight,p.offsetHeight);p.remove();
const fehlt=Math.ceil(ab()+scrollY+hoch-r.scrollHeight);if(fehlt>0)m.style.paddingBottom=parseFloat(getComputedStyle(m).paddingBottom)+fehlt+'px';}
if(Math.abs(ab())>1){const b=r.style.scrollBehavior;if(!weich)r.style.scrollBehavior='auto';ziel.scrollIntoView({block:'start'});if(!weich)r.style.scrollBehavior=b;}
zuletzt=weich?null:scrollY;};
setTimeout(()=>{for(let x=el;x;x=x.parentElement)x.classList.remove('rv'); // ohne Einblenden, sonst verschiebt es das Ziel um 26px
hin(!!ev);da();(ev?[1500,2500]:[300,1000,2200]).forEach(z=>setTimeout(()=>hin(false),z));},ev?80:0);}
addEventListener('hashchange',zuAnker);if(location.hash)setTimeout(zuAnker,0);
// Weiches Scrollen erst nach dem Laden: Safari startet beim Öffnen mit #… sonst selbst einen weichen Sprung, in den zuAnker mitten hineinspringt (15.12.2026)
addEventListener('load',()=>setTimeout(()=>H.classList.add('sanft'),600));
// Sprungmarken auf derselben Seite ersetzen den Eintrag im Verlauf, damit „Zurück“ gleich zur vorigen Seite führt
document.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
const a=e.target.closest('a[href^="#"]');if(!a||a.closest('.sheet,.layer'))return;const h=a.getAttribute('href');if(h.length<2)return;
let el=null;try{el=document.getElementById(decodeURIComponent(h.slice(1)));}catch(err){}if(!el)return;
e.preventDefault();history.replaceState(history.state,'',h);zuAnker();});
// Lichtpunkt folgt der Maus über Karten und Knöpfe (Sofia, 16.12.2026: „ich will so sachen auch haben z.b. so kleine effekte“)
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reduce)document.addEventListener('pointermove',e=>{const k=e.target.closest&&e.target.closest('.tz,.btn-main,.card,.mcard,.ang');if(!k)return;
const b=k.getBoundingClientRect();k.style.setProperty('--mx',(e.clientX-b.left).toFixed(0)+'px');k.style.setProperty('--my',(e.clientY-b.top).toFixed(0)+'px');},{passive:true});
// Geburtstag: kein Datum nach heute
{const d=new Date(),t=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
document.querySelectorAll('input[type=date][autocomplete=bday]').forEach(i=>{i.max=t;});}
// Öffnet man einen Bereich, gehen die anderen der Gruppe zu. Einer darüber bleibt offen, wenn die Seite sonst nach oben rutschen würde (16.12.2026)
function andereZu(fs,f){let platz=(f.closest('.sheet-scroll')||document.documentElement).scrollTop;
fs.forEach(o=>{const h=o.querySelector(':scope>.folder-head');if(o===f||h.getAttribute('aria-expanded')!=='true')return;
if(o.compareDocumentPosition(f)&4){const hoch=o.offsetHeight-h.offsetHeight;if(hoch>platz)return;platz-=hoch;}h.click();});}
// Listen mit gleicher Gruppe (deals.html): immer nur ein Bereich offen, auch über mehrere Abschnitte
{const gr={};document.querySelectorAll('[data-gruppe]').forEach(l=>{(gr[l.dataset.gruppe]=gr[l.dataset.gruppe]||[]).push(...l.querySelectorAll(':scope>.folder'));});
Object.values(gr).forEach(fs=>fs.forEach(f=>{const h=f.querySelector(':scope>.folder-head');h.addEventListener('click',()=>{if(h.getAttribute('aria-expanded')!=='true')return;
andereZu(fs,f);});}));}
// Angebote: immer nur eines offen (Sofia, 14.12.2026: „dass man draufklicken kann“)
document.querySelectorAll('.angebote').forEach(l=>{const fs=[...l.querySelectorAll(':scope>.folder')];fs.forEach(f=>{const h=f.querySelector(':scope>.folder-head');h.addEventListener('click',()=>{if(h.getAttribute('aria-expanded')!=='true')return;andereZu(fs,f);});});});
// Goldnuggets: immer nur ein Bereich offen (Sofia, 13.12.2026 abends: „dass die dann so einzeln angezeigt werden“)
document.querySelectorAll('.gn-list,.gsecs').forEach(l=>{const fs=[...l.querySelectorAll(':scope>.folder')];fs.forEach(f=>{const h=f.querySelector(':scope>.folder-head');
h.addEventListener('click',()=>{if(h.getAttribute('aria-expanded')!=='true')return;andereZu(fs,f);});});});
// Beim Aufklappen verschiebt sich nichts: Was man antippt, bleibt genau dort stehen, auch wenn sich darüber etwas anderes schließt
// (Sofia, 16.12.2026: „ich will nicht dass sich da etwas verschiebt und einfach sich aufklappt“). Nur beim Einklappen von unten kommt der Kopf ins Bild.
{let akt=null;const roll=el=>el.closest('.sheet-scroll')||H;
document.addEventListener('click',e=>{if(akt||Date.now()-(window.ankerLauf||0)<600)return;
const zu=e.target.closest('.folder-close,.book-close'),el=zu?(zu.matches('.book-close')?zu.closest('.book'):zu.closest('.folder').querySelector(':scope>.folder-head')):e.target.closest('.folder-head,[role=tab],.wk-zahl');
if(!el)return;akt={e,el,zu,oben:el.getBoundingClientRect().top,r:roll(el)};akt.r.style.overflowAnchor='none';},true);
addEventListener('click',e=>{if(!akt||akt.e!==e)return;const {el,zu,oben,r}=akt;akt=null;const t=el.getBoundingClientRect().top,rand=r===H?84:24;
const d=zu?(t<rand?t-rand:0):t-oben;if(Math.abs(d)>.5)r.scrollBy({top:d,behavior:'instant'});
requestAnimationFrame(()=>requestAnimationFrame(()=>{r.style.overflowAnchor='';}));});}
// Zahlen über dem Wettkampf-Archiv: Antippen zeigt die passenden Wettkämpfe, immer nur eine Liste offen (Sofia, 16.12.2026)
{const z=[...document.querySelectorAll('.wk-zahl')];z.forEach(b=>b.addEventListener('click',()=>{const auf=b.getAttribute('aria-expanded')!=='true';
z.forEach(o=>{const an=o===b&&auf;o.setAttribute('aria-expanded',an?'true':'false');document.getElementById(o.getAttribute('aria-controls')).hidden=!an;});}));}
// Galerie: Teile eines Albums (Sofia, 13.12.2026 abends); beim Zuklappen halten die Clips an, beim Schließen des Fensters klappt alles zu
document.querySelectorAll('.gsec').forEach(f=>{const b=f.querySelector(':scope>.folder-body'),stop=()=>{if(b.hidden)b.querySelectorAll('video').forEach(v=>v.pause());};
f.querySelector(':scope>.folder-head').addEventListener('click',stop);f.querySelector(':scope>.folder-body>.folder-close').addEventListener('click',stop);});
document.querySelectorAll('.sheet').forEach(s=>{if(!s.querySelector('.gsec'))return;new MutationObserver(()=>{if(!s.classList.contains('on'))s.querySelectorAll('.gsec.open>.folder-head').forEach(h=>h.click());}).observe(s,{attributes:true,attributeFilter:['class']});});
// E-Book: „Jetzt eintragen“ klappt das Formular auf, der Cursor steht am Computer im ersten Feld, am Handy würde die Tastatur alles verschieben
document.querySelectorAll('.eb-fold').forEach(f=>{const h=f.querySelector(':scope>.folder-head');h.addEventListener('click',()=>{if(h.getAttribute('aria-expanded')!=='true')return;
const i=f.querySelector('[name=mail]');if(i&&matchMedia('(hover:hover) and (pointer:fine)').matches)i.focus({preventScroll:true});});});
// Newsletter: mit der E-Mail-Adresse ist man eingetragen, Name und Geburtstag danach freiwillig (Sofia, 15.12.2026)
document.querySelectorAll('form.nl-steps').forEach(f=>{const c=f.closest('.nl-card'),[eins,zwei]=f.querySelectorAll('.nl-step'),err=c.querySelector('.nl-err'),fail=c.querySelector('.nl-fail');
const mail=eins.querySelector('input'),name=zwei.querySelector('input[type=text]'),geb=zwei.querySelector('input[type=date]');let schein='';
f.addEventListener('submit',e=>{e.preventDefault();const erst=zwei.hidden,feld=erst?mail:geb;fail.hidden=true;
const gut=erst?!!mail.value.trim()&&mail.checkValidity():geb.checkValidity();err.hidden=gut;
if(!gut){err.textContent=erst?'Bitte gib eine gültige E-Mail-Adresse ein.':'Bitte gib deinen Geburtstag vollständig ein oder lass das Feld leer.';feld.focus();return;}
const ende=()=>{f.hidden=true;c.querySelector('.nl-ok').hidden=false;};if(!erst&&!name.value.trim()&&!geb.value){ende();return;}
const t=geb.value.split('-'),d=new URLSearchParams(erst?new FormData(f):{});d.set('art',erst?'eintragen':'angaben');
if(!erst){d.set('k',schein);d.set('name',name.value.trim());d.set('geburtstag',t.length===3?t[2]+'.'+t[1]+'.'+t[0]:'');}
const k=(erst?eins:zwei).querySelector('button');k.disabled=true;
fetch(f.action,{method:'POST',credentials:'omit',body:d}).then(r=>r.json()).then(r=>{if(!r.ok)throw 0;if(!erst){ende();return;}schein=r.k||'';
eins.hidden=true;zwei.hidden=false;c.querySelectorAll('.nl-text,.soon').forEach(x=>x.hidden=true);zwei.querySelector('.nl-da').focus({preventScroll:true});})
.catch(()=>{k.disabled=false;fail.hidden=false;});});});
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
// Das Ziel eines Links mit #… blendet nicht ein, sonst springt der Browser beim Laden 26px daneben (16.12.2026)
let anker=null;try{anker=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1)));}catch(err){}
const rv=[...document.querySelectorAll(rvSel)].filter(x=>!x.closest('.sheet,.layer')&&!(anker&&x.contains(anker)));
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
