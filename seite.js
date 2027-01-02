(()=>{
const H=document.documentElement,layer=document.querySelector('.layer'),viewer=document.querySelector('.viewer');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,EASE='cubic-bezier(.2,.8,.2,1)';
let cur=null,org=null,vOpen=false,navTo=null,navHref=null,navAnker='',still=0;
// X, Hintergrund und Esc schließen sofort selbst und räumen erst danach den Verlauf auf: Ein eingebettetes Video oder der Kalender
// kann den Schritt zurück schlucken, dann blieb das Fenster offen (Sofia, 16.12.2026: „der zurück button funktioniert nicht wirklich“)
const schliessen=()=>{if(vOpen){viewer.classList.remove('on','single');vOpen=false;if(!cur)H.classList.remove('lock');}else if(cur)close();},
zu=()=>{if(!vOpen&&!cur)return;schliessen();clearTimeout(still);still=setTimeout(()=>{still=0;weiter();},600);history.back();},
weiter=()=>{if(navHref){const u=navHref;navHref=null;location.href=u;}
// Suchtreffer auf derselben Seite: erst springen, wenn das Fenster zu ist, sonst stellt der Browser die alte Stelle wieder her
else if(navAnker){const h=navAnker;navAnker='';setTimeout(()=>{if(h.length>1){history.replaceState(history.state,'',h);zuAnker();}else scrollTo({top:0,behavior:'instant'});},reduce?60:460);}};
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
w.querySelector('.book-close').addEventListener('click',()=>{op.hidden=true;fr.textContent='';ld.hidden=false;w.classList.remove('loaded');b.setAttribute('aria-expanded','false');});});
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
const von=her.lies()[pfad(location.pathname)],ziel=von&&(von.includes('#')||pfad(von)!==pfad(a.pathname))?von:a.href;let ref='';try{const r=new URL(document.referrer);if(r.origin===location.origin)ref=r.pathname;}catch(err){}
if(von&&ref&&pfad(ref)===pfad(von.split('#')[0])&&history.length>1){let weg=false;addEventListener('pagehide',()=>{weg=true;},{once:true});
history.back();setTimeout(()=>{if(!weg)location.href=ziel;},700);}else location.href=ziel;}));
// Sprungmarken: zugeklappte Ordner an der Zielstelle aufklappen; währenddessen rückt kein aufgeklappter Ordner ins Bild, sondern das Ziel
document.querySelectorAll('.reiter').forEach(r=>{const t=[...r.querySelectorAll('[role=tab]')],fe=t.map(b=>document.getElementById(b.getAttribute('aria-controls')));
const zeig=(i,fokus)=>{t.forEach((b,k)=>{const an=k===i;b.setAttribute('aria-selected',an?'true':'false');b.tabIndex=an?0:-1;fe[k].hidden=!an;if(!an)fe[k].querySelectorAll('video').forEach(v=>v.pause());});if(fokus)t[i].focus();};
t.forEach((b,i)=>{b.addEventListener('click',()=>{zeig(i);});b.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();zeig((i+d+t.length)%t.length,true);}});});
r.zeigFeld=el=>{const i=fe.findIndex(x=>x.contains(el));if(i>=0)zeig(i);};});
const da=()=>H.classList.remove('anker');
function zuAnker(ev){const id=decodeURIComponent(location.hash.slice(1));if(!id)return;let el=document.getElementById(id),fen=false;if(!el){da();return;}
// #sh-… (Suchtreffer für ein Album, einen Kanal oder ein Profil): zur Karte springen, die das Fenster öffnet, und sie antippen
if(el.classList.contains('sheet')){fen=true;el=[...document.querySelectorAll('main [data-open="'+id.slice(3)+'"]')].find(b=>!b.closest('.wk-liste'));
history.replaceState(history.state,'',location.pathname+location.search);if(!el){da();return;}}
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
hin(!!ev);da();(ev?[1500,2500]:[300,1000,2200]).forEach(z=>setTimeout(()=>hin(false),z));if(fen)setTimeout(()=>{if(!cur&&!hand)el.click();},reduce?0:500);},ev?80:0);}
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
// Eingebettete Profile laden erst nach Antippen von „Profil hier anzeigen“ oder „Videos hier anzeigen“ (Einwilligung, Hinweis gleich wie beim Kalender, 01.01.2027)
// und werden beim Schließen entfernt. Hinter dem Knopf steht bei YouTube das Vorschaubild des neuesten Videos aus der Liste im selben Fenster
document.querySelectorAll('.emb[data-src]').forEach(w=>{const b=w.querySelector('.emb-btn'),n=w.nextElementSibling,vor=n.innerHTML,s=w.closest('.sheet');
if(w.matches('.emb-yt')){const t=[...s.querySelectorAll('.sec-title')].find(x=>x.textContent.startsWith('Neueste')),im=t&&t.nextElementSibling.querySelector('img');if(im)w.style.setProperty('--bild','url("'+im.src+'")');}
b.addEventListener('click',()=>{const f=document.createElement('iframe');f.src=w.dataset.src;f.title=w.dataset.title;
f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.setAttribute('allowfullscreen','');b.hidden=true;w.classList.add('an');w.appendChild(f);n.textContent='Inhalt von '+w.dataset.quelle;f.focus({preventScroll:true});});
new MutationObserver(()=>{const f=w.querySelector('iframe');if(!f||s.classList.contains('on'))return;f.remove();w.classList.remove('an');b.hidden=false;n.innerHTML=vor;}).observe(s,{attributes:true,attributeFilter:['class']});});
// Kalender lädt erst nach Antippen von „Termine anzeigen“ (Sofia, 14.12.2026) und ist nach „Einklappen“ wieder weg, damit man die Einwilligung so einfach widerrufen kann, wie man sie gibt (Art. 7 Abs. 3 DSGVO, 01.01.2027)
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
// Suche im Menü (Sofia, 26.12.2026). Alles läuft hier im Browser, nichts wird verschickt. Die Liste baut eine_seite.py aus den fertigen Seiten:
// [Titel, Zeile darunter, Ziel, unsichtbare Suchwörter, unsichtbare Suchwörter, die wie der Titel zählen]
{const f=document.querySelector('.su');if(f){const LISTE=/*SUCHLISTE*/[["Startseite","gummybaerli.com","./","start home anfang hauptseite",""],["Zusammenarbeit","Meine Angebote und Termin buchen","zusammenarbeit","preis preise kosten kostet geld bezahlen kaufen shop angebot angebote leistungen coaching training trainingsplan betreuung hilfe",""],["1:1-Coaching","Angebot, 129 € alle 4 Wochen","zusammenarbeit#ang-coaching","preis preise kosten kostet geld bezahlen kaufen shop angebot angebote 1zu1 einzelcoaching onlinecoaching online coach coachen betreuung betreuen training trainer trainerin trainieren powerlifting mindestlaufzeit laufzeit abo",""],["Individualisierter Trainingsplan","Angebot, 79 €","zusammenarbeit#ang-plan","preis preise kosten kostet geld bezahlen kaufen shop angebot angebote plan pläne trainingspläne programm trainingsprogramm individuell persönlich powerlifting kraftdreikampf anfänger fragebogen google tabelle",""],["Technik-Analyse","Angebot, ab 29 €","zusammenarbeit#ang-technik","preis preise kosten kostet geld bezahlen kaufen shop angebot angebote technikanalyse technikcheck formcheck form ausführung video videos feedback analysieren press","kniebeuge squat bankdrücken bench kreuzheben deadlift"],["Plananpassung","Angebot, 39 €","zusammenarbeit#ang-anpassung","preis preise kosten kostet geld bezahlen kaufen shop angebot angebote anpassen anpassung trainingsplan plan ändern übung austauschen",""],["Termin buchen","Kostenloses Gespräch, 25 Minuten","zusammenarbeit#termin","termine kalender erstgespräch telefonat telefonieren call beratung kennenlernen buchung gratis unverbindlich",""],["Wettkämpfe","Über mich","ueber-mich#wettkaempfe","meisterschaft meisterschaften teilgenommen podium podiumsplätze medaille medaillen goldmedaillen platzierung ergebnisse","wettkampf"],["Gratis-Goldnuggets","Trainingspläne, Checklisten, Regelbuch und Klassen","gratis","gratis kostenlos umsonst material freebie freebies goldnugget download pdf wissen",""],["Kraft-Rechner","Wie stark bist du?","rechner","kraftrechner ausrechnen berechnen kraftwerte standards kraft vergleich durchschnitt anfänger fortgeschritten profi elite 1rm maximum total kniebeuge bankdrücken kreuzheben gratis","rechner stark"],["Punkte & Limits","DOTS, IPF GL und Limits für Meisterschaften","rechner#punkte-limits","points goodlift ipf rechner norm normen qualifikation staatsmeisterschaft staats deutsche schweizer meisterschaft kader nationalkader nationalteam österreich deutschland schweiz total","punkte dots gl wilks limit limits"],["Trainingsplan: 3 Tage pro Woche","Gratis-PDF","gratis#pdf-trainingsplan-3","trainingspläne plan pläne programm trainingsprogramm pdf download downloaden herunterladen gratis kostenlos drei 3er split powerlifting kraftdreikampf rir",""],["Trainingsplan: 4 Tage pro Woche","Gratis-PDF","gratis#pdf-trainingsplan-4","trainingspläne plan pläne programm trainingsprogramm pdf download downloaden herunterladen gratis kostenlos vier 4er split powerlifting kraftdreikampf rir",""],["Wettkampf-Checkliste: Bankdrücken","Gratis-PDF","gratis#pdf-bankdruecken","checklisten packliste liste pdf pdfs download downloads downloaden herunterladen gratis kostenlos vorbereitung wettkampfvorbereitung wettkampftag tasche mitnehmen einpacken equipment bench press only wettkampf",""],["Wettkampf-Checkliste: Kraftdreikampf","Gratis-PDF","gratis#pdf-kraftdreikampf","checklisten packliste liste pdf pdfs download downloads downloaden herunterladen gratis kostenlos vorbereitung wettkampfvorbereitung wettkampftag tasche mitnehmen einpacken equipment powerlifting kdk sbd wettkampf",""],["Gewichtsklassen","IPF-Wissensbereich","gratis#gewichtsklassen","klasse klassen körpergewicht gewicht kilo limit frauen männer damen herren","ipf gewichtsklasse kg 43 47 52 57 63 69 76 84 53 59 66 74 83 93 105 120"],["Altersklassen","IPF-Wissensbereich","gratis#altersklassen","klasse klassen alter jahrgang subjunioren sub junior junioren open master masters","ipf altersklasse"],["IPF-Regelbuch 2026","IPF-Wissensbereich","gratis#regelbuch","regel regeln regelwerk rulebook technical rules wettkampfregeln vorschriften englisch",""],["Blog","Gratis-Goldnuggets, coming soon","gratis#blog","blogartikel artikel lesen beiträge",""],["Podcast","Gratis-Goldnuggets, coming soon","gratis#podcast","folge folgen hören spotify apple",""],["Gym-Playlists","Gratis-Goldnuggets, coming soon","gratis#playlists","playlist musik songs lieder spotify hören",""],["Buch: Powerlifting Basics","Startseite, coming soon","./#ebook","ebook buch lesen grundlagen anfänger einstieg",""],["Über mich","PRs, Wettkämpfe & Mein Weg","ueber-mich","sofia sofía fallend gummybaerli wer person athletin powerlifterin vorstellung",""],["PRs","Meine persönlichen Bestleistungen","ueber-mich#prs","personal record bestleistung bestleistungen rekord rekorde maximum max 1rm stark kraft total","pr kniebeuge squat bankdrücken bench kreuzheben deadlift"],["Meine größten Erfolge","Über mich, Wettkämpfe","ueber-mich#erfolge","erfolg titel meisterin sieg gewonnen medaille medaillen gold",""],["Mein Wettkampf-Archiv","Fotos und Videos von meinen Wettkämpfen","ueber-mich#wettkampf-archiv","foto bild clips alben wettkämpfe","fotos bilder galerie album"],["Staatsmeisterschaft Bankdrücken 2026","4. Platz, bis 57 kg","ueber-mich#sh-g-sm-bd","wettkampf wettkämpfe fotos bilder album clips videos bench",""],["Salzburger Landesmeisterschaft Bankdrücken 2026","1. Platz und Landesrekord, bis 57 kg","ueber-mich#sh-g-lm-bd","wettkampf wettkämpfe fotos bilder album clips videos bench","landesrekord rekord"],["Österreichische Meisterschaft Bankdrücken 2026","1. Platz Junioren, bis 57 kg","ueber-mich#sh-g-oem-bd","wettkampf wettkämpfe fotos bilder album clips videos bench",""],["Österreichische Meisterschaft Kraftdreikampf 2026","Gebombt in der Kniebeuge, bis 57 kg","ueber-mich#sh-g-oem-kdk","wettkampf wettkämpfe fotos bilder album clips videos kdk",""],["Salzburger Landesmeisterschaft Kraftdreikampf 2026","3. Platz, bis 57 kg","ueber-mich#sh-g-lm-kdk","wettkampf wettkämpfe fotos bilder album clips videos kdk",""],["Staatsmeisterschaft Bankdrücken 2025","2. Platz, bis 57 kg","ueber-mich#sh-g-sm-bd-2025","wettkampf wettkämpfe fotos bilder album clips videos bench",""],["Salzburger Landesmeisterschaft Bankdrücken 2025","1. Platz, bis 57 kg","ueber-mich#sh-g-lm-bd-2025","wettkampf wettkämpfe fotos bilder album clips videos bench",""],["Leistungen verifizieren","Alle Ergebnisse auf OpenPowerlifting","ueber-mich#verifizieren","ergebnis nachweis nachweise beweis landesrekord rekord rekordliste urkunde",""],["Urkunden","Über mich, Wettkämpfe","ueber-mich#urkunden","urkunde nachweis",""],["Mein Weg","Über mich","ueber-mich#mein-weg","geschichte werdegang lebenslauf story geboren salzburg mexiko mexikanerin krafttraining gymrat schule selbstständigkeit marketing",""],["Schwarzer Gürtel","Mein Weg, 1. Dan im Taekwondo","ueber-mich#taekwondo","taekwondo kampfsport",""],["Übungsleiterin & erste Jobs","Mein Weg","ueber-mich#uebungsleiterin","ausbildung sportunion nachhilfe job",""],["Meine Ziele","Mein Weg","ueber-mich#ziele","ziel zukunft 2027",""],["YouTube","Mein Kanal und meine Videos","ueber-mich#youtube","youtubekanal channel video clips abonnieren","yt"],["Beliebte Videos","Über mich, YouTube","ueber-mich#beliebte-videos","video youtube meistgesehen",""],["Neueste Videos","Über mich, YouTube","ueber-mich#neueste-videos","video youtube neue neu aktuell",""],["Weitere YouTube-Channels","Über mich, YouTube","ueber-mich#weitere-kanaele","kanal kanäle channel empfehlung empfehlungen",""],["Pascal Su","YouTube-Kanal (Deutsch)","ueber-mich#sh-ch-pascal-su","channel empfehlung SascalPu",""],["Kübler Zwillinge","YouTube-Kanal (Deutsch)","ueber-mich#sh-ch-kuebler","channel empfehlung Powerliftingtwins",""],["Austin Perkins","YouTube-Kanal (Englisch)","ueber-mich#sh-ch-austin-perkins","channel empfehlung Perkthe74kg",""],["Jesus Olivares","YouTube-Kanal (Englisch)","ueber-mich#sh-ch-jesus-olivares","channel empfehlung mega.gojira",""],["Pana","YouTube-Kanal (Englisch)","ueber-mich#sh-ch-pana","channel empfehlung panagiotistarinidis5004",""],["Socials","Instagram, YouTube, TikTok und Spotify","ueber-mich#socials","social media folgen profil profile",""],["Instagram","@gummybaerli","ueber-mich#sh-instagram","insta ig folgen reels",""],["TikTok","@gummybaerli","ueber-mich#sh-tiktok","tik tok folgen",""],["Deals & Support","Rabattcodes und Support","deals","deal rabatt rabatte code codes gutschein sparen unterstützen",""],["Thronos","Rabattcode, Werbung","deals#thronos","rabatt rabattcodes code baerli15 gutschein gutscheincode prozent sparen app fitness challenge jahresabo deal",""],["PayPal","Hier kannst du mich unterstützen :)","deals#paypal","spende spenden donation unterstützung support trinkgeld geld",""],["Kontakt","Kontaktformular, E-Mail und Termin","kontakt","kontaktieren melden erreichen telefon telefonnummer anrufen anfrage kooperation kooperationen sponsor sponsoring",""],["Kontaktformular","Schreib mir eine Nachricht","kontakt#formular","schreiben anfrage frage fragen hilfe formular",""],["E-Mail","Kontakt","kontakt#email","email emailadresse mail adresse schreiben kooperation anfrage",""],["Powerlifting Insights","Newsletter per E-Mail","kontakt#newsletter","insight anmelden eintragen abonnieren email",""],["🏋️‍♀️ Staatsmeisterschaft im Bankdrücken 2026: So war's wirklich","Video auf YouTube, 14:06","https://www.youtube.com/watch?v=rXHwI5enDkg","wettkampf staatsmeisterschaften",""],["🥇 Ich hatte schon Silber, jetzt habe ich Gold im Bankdrücken","Video auf YouTube, 12:15","https://www.youtube.com/watch?v=aIkJZdT_Taw","wettkampf meisterschaft",""],["😬 Was in meiner Wettkampfvorbereitung alles schiefging","Video auf YouTube, 11:35","https://www.youtube.com/watch?v=BotIlxvUKi0","prep peaking vorbereitung",""],["🎒 Das habe ich bei jeder Meisterschaft im Bankdrücken dabei","Video auf YouTube, 15:26","https://www.youtube.com/watch?v=86baVOiZc40","packliste checkliste tasche equipment einpacken",""],["🥇 Ich habe jetzt den Landesrekord im Bankdrücken","Video auf YouTube, 11:50","https://www.youtube.com/watch?v=KuCbcS-J-rw","rekord landesmeisterschaft",""],["🤒 Krank ins Gym oder Pause? In 12 Tagen ist Wettkampf","Video auf YouTube, 10:49","https://www.youtube.com/watch?v=tAO-zDWoG6Y","krank erkältung prep",""],["⚖️ Wer bestimmt im Kraftdreikampf, gegen wen man antritt?","Video auf YouTube, 8:58","https://www.youtube.com/watch?v=mAKV3iAXKAI","gewichtsklasse klasse kg körpergewicht",""],["😳 Ich werde beim Powerlifting älter gezählt, als ich bin","Video auf YouTube, 10:50","https://www.youtube.com/watch?v=TyBt1QneomQ","alter altersklassen junioren masters",""],["🙅 Ich will nicht nach meinem Aussehen beurteilt werden","Video auf YouTube, 10:06","https://www.youtube.com/watch?v=wQ8qD9ue65w","anfänger anfangen beginnen einstieg start motivation",""],["🐻 Warum nehmen die meisten Gummibärchen zum Wettkampf mit?","Video auf YouTube, 8:18","https://www.youtube.com/watch?v=-IRWyF1zZMQ","ernährung zucker kohlenhydrate studie studien gummybärchen",""],["🤔 Wird man durch Abfälschen stark? Hat Markus Rühl recht?","Video auf YouTube, 9:55","https://www.youtube.com/watch?v=uKq37Kd_tis","ego lifting egolifting technik abfälschen muskelversagen maximum verletzung verletzungsrisiko bodybuilding kniebeuge kreuzheben",""],["😩 Warum schaffen im Gym alle mehr beim Bankdrücken als ich?","Video auf YouTube, 7:53","https://www.youtube.com/watch?v=uMw6qMJc9uU","",""],["AGB","Allgemeine Geschäftsbedingungen","agb","rechtliches bedingungen vertrag",""],["Vertrag widerrufen","Rechtliches","widerruf","widerruf widerrufsrecht rückgabe rücktritt storno stornieren zurück geld",""],["Vertrag kündigen","Rechtliches","kuendigen","kündigung coaching beenden abo aufhören",""],["Datenschutz","Rechtliches","datenschutz","datenschutzerklärung dsgvo daten cookies",""],["Impressum","Rechtliches","impressum","anbieter inhaberin medieninhaberin",""]]/*SUCHLISTE-ENDE*/;
const fenster=f.closest('.sheet'),q=x=>fenster.querySelector(x),feld=q('input'),leer=q('.su-x'),treffer=q('.su-liste'),nix=q('.su-nix'),menue=q('.menu'),stand=q('.su-stand');
const glatt=x=>x.toLowerCase().normalize('NFC').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\be (?=mail|book)/g,'e');
const worte=x=>[...new Set(glatt(x).split(' ').filter(Boolean))],daten=LISTE.map(([t,u,h,w,z],i)=>({t,u,h,i,T:worte(t+' '+z),U:worte(u),W:worte(w)}));
const fuell=new Set(worte('der die das den dem des ein eine einen einer eines und oder mit für von zu zum zur im in am an auf bei wie was wo wer wann welche welcher welches ist sind kann kannst ich du mir mich dir dich mein meine meinen dein deine gibt es man viel hat hast habe haben nach über will möchte suche suchen brauche bitte'));
// Tippfehler: höchstens m falsche, fehlende, doppelte oder vertauschte Buchstaben
const fast=(a,b,m)=>{let v2=[],v1=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const v=[i];for(let j=1;j<=b.length;j++){
let x=Math.min(v1[j]+1,v[j-1]+1,v1[j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])x=Math.min(x,v2[j-2]+1);v.push(x);}v2=v1;v1=v;}return v1[b.length]<=m;};
const nah=(a,w)=>{const m=a.length>7?2:a.length>3?1:0;if(m)for(let l=Math.max(3,a.length-m);l<=Math.min(w.length,a.length+m);l++)if(fast(a,w.slice(0,l),m))return true;return false;};
const punkte=(a,d,un)=>{const p=(L,ganz,vorne,drin)=>Math.max(0,...L.map(w=>w===a?ganz:w.startsWith(a)?vorne:a.length>2&&w.includes(a)?drin:un&&nah(a,w)?drin*.6:0));
return Math.max(p(d.T,10,8,6),p(d.W,5,4,2.5),p(d.U,4,3,2));};
const suche=x=>{let a=worte(x);const ohne=a.filter(w=>!fuell.has(w));if(ohne.length)a=ohne;const e=daten.map(d=>({d,n:0,p:0}));
a.forEach(w=>{let p=daten.map(d=>punkte(w,d,false));if(!p.some(Boolean))p=daten.map(d=>punkte(w,d,true));p.forEach((z,i)=>{if(z){e[i].n++;e[i].p+=z;}});});
const best=Math.max(...e.map(z=>z.n));if(!best)return [];const s=(n)=>e.filter(z=>z.n===n).sort((a,b)=>b.p-a.p||a.d.i-b.d.i);
let l=s(best);if(l.length<3&&best>1)l=l.concat(s(best-1)).slice(0,5);return l.slice(0,8).map(z=>z.d);};
const zeig=()=>{const an=glatt(feld.value).length>1,l=an?suche(feld.value):[];leer.hidden=!feld.value;menue.hidden=an;treffer.hidden=!l.length;nix.hidden=!an||!!l.length;
stand.textContent=an?(l.length?l.length+' Treffer':'Keine Treffer'):'';treffer.textContent='';fenster.querySelector('.sheet-scroll').scrollTop=0;
l.forEach(d=>{const li=document.createElement('li'),a=document.createElement('a'),t=document.createElement('span'),b=document.createElement('b'),k=document.createElement('small'),aus=d.h.startsWith('https:');
a.className='su-l';a.href=d.h;b.textContent=d.t;k.textContent=d.u;t.append(b,k);a.append(t);a.insertAdjacentHTML('beforeend',aus?'<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>':'<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>');if(aus){a.target='_blank';a.rel='noopener';}li.append(a);treffer.append(li);});};
feld.addEventListener('input',zeig);leer.addEventListener('click',()=>{feld.value='';zeig();feld.focus();});
f.addEventListener('submit',e=>{e.preventDefault();const a=treffer.querySelector('a');if(a)a.click();});
fenster.addEventListener('click',e=>{const a=e.target.closest('.su-l,.su-nix a');if(!a||a.target||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();feld.blur();
if(pfad(a.pathname)===pfad(location.pathname))navAnker=a.hash||'#';else navHref=a.href;zu();});
fenster.addEventListener('keydown',e=>{const r=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0,l=[feld,...treffer.querySelectorAll('a')],i=l.indexOf(document.activeElement);if(!r||i<0||l.length<2)return;e.preventDefault();l[(i+r+l.length)%l.length].focus();});
// Am Computer steht der Cursor gleich im Feld, am Handy würde die Tastatur das Menü verdecken
document.querySelectorAll('[data-open=menu]').forEach(b=>b.addEventListener('click',()=>{feld.value='';zeig();if(matchMedia('(hover:hover) and (pointer:fine)').matches)feld.focus({preventScroll:true});}));
// Bildschirmtastatur: unten so viel Platz lassen, dass auch der letzte Treffer darüber passt
if(window.visualViewport)visualViewport.addEventListener('resize',()=>fenster.style.setProperty('--tast',Math.max(0,Math.round(innerHeight-visualViewport.height*visualViewport.scale))+'px'));
f.hidden=false;}}
})();
