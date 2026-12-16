// Widerruf und Kündigung: 1. ausfüllen, 2. prüfen und bestätigen (§ 13a FAGG)
document.querySelectorAll('form.vf').forEach(f=>{const z=q=>f.querySelector(q),felder=()=>[...z('.vf-1').querySelectorAll('input:not([type=hidden]),select,textarea')].filter(x=>x.name!=='webseite'&&!x.closest('[hidden]'));
const w=z('[name=wann]'),g=z('[data-grund]');if(w&&g){const en=z('[data-ende]'),[frage,erg]=en.children,bd=z('[name=bestellt]'),h=new Date(),heute=Date.UTC(h.getFullYear(),h.getMonth(),h.getDate());
// Vertragsende: nach dem laufenden Zeitraum (28 Tage ab Beginn) noch 1 weiterer, mindestens 3 (AGB Punkt 8). Der Beginn darf bis 30 Tage in der Zukunft liegen
bd.max=new Date(heute+30*864e5).toISOString().slice(0,10);const ende=()=>{const b=Date.parse(bd.value),n=(heute-b)/864e5,gut=n>=-30;frage.hidden=gut;erg.hidden=!gut;
if(gut)erg.querySelector('b').textContent='am '+new Date(b+(Math.max(Math.floor(n/28)+2,3)*28-1)*864e5).toISOString().slice(0,10).split('-').reverse().join('.');};bd.addEventListener('input',ende);bd.addEventListener('change',ende);ende();
const um=()=>{const an=w.value.startsWith('Sofort');g.hidden=!an;en.hidden=an;g.querySelector('textarea').required=an;};w.addEventListener('change',um);um();}
const wert=x=>x.type==='date'&&x.value?x.value.split('-').reverse().join('.'):x.value.trim();
const eins=!z('.vf-2'),schritt=n=>{z('.vf-1').hidden=n!==1;z('.vf-2').hidden=n!==2;};
const gut=()=>{const bad=felder().find(x=>(x.required&&!x.value.trim())||!x.checkValidity());z('.kf-err').hidden=!bad;z('.kf-fail').hidden=true;if(bad)bad.focus();return !bad;};
const weiter=()=>{if(!gut())return;
const l=z('.vf-liste');l.textContent='';const zeile=(a,b)=>{const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=a;d.textContent=b;l.append(t,d);};
const fest=f.querySelector('input[type=hidden][name=vertrag]');if(fest)zeile('Vertrag',fest.value);
felder().filter(x=>x.value.trim()).forEach(x=>zeile(f.querySelector('label[for="'+x.id+'"]').textContent.replace(' (freiwillig)','').replace('Welcher Vertrag?','Vertrag').replace('Wann soll der Vertrag enden?','Vertragsende'),wert(x)));schritt(2);z('.vf-kopf').focus();};
if(!eins){z('[data-weiter]').addEventListener('click',weiter);z('[data-zurueck]').addEventListener('click',()=>{schritt(1);felder()[0].focus();});}
f.addEventListener('submit',e=>{e.preventDefault();if(eins){if(!gut())return;}else if(z('.vf-2').hidden){weiter();return;}const k=z('button[type=submit]');k.disabled=true;z('.kf-fail').hidden=true;
const d=new URLSearchParams(new FormData(f)),b=z('[name=bestellt]');if(b)d.set('bestellt',wert(b));if(g&&g.hidden)d.delete('grund');
fetch(f.action,{method:'POST',credentials:'omit',body:d}).then(r=>r.json()).then(r=>{if(!r.ok)throw 0;z('.vf-1').hidden=z('.kf-note').hidden=true;if(!eins)z('.vf-2').hidden=true;z('.kf-ok').hidden=false;})
.catch(()=>{k.disabled=false;z('.kf-fail').hidden=false;});});});
// Aufgeklapptes beginnt am Handy und Tablet oben am Bildschirm, wie auf den anderen Seiten (seite.js)
document.querySelectorAll('details.kl').forEach(d=>d.addEventListener('toggle',()=>{if(d.open&&(innerWidth<1100||matchMedia('(pointer:coarse)').matches))
requestAnimationFrame(()=>d.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}));}));
