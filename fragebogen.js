// Fragebogen nach dem Bezahlen: zeigt nur die Fragen zum gebuchten Angebot
(()=>{const f=document.getElementById('fb'),z=q=>f.querySelector(q),p=new URLSearchParams(location.search),s=z('[name=angebot]'),nr=p.get('s')||'';
if(/^cs_[A-Za-z0-9_]{10,200}$/.test(nr)){z('[name=bestellung]').value=nr;document.querySelector('[data-danke]').hidden=false;}
if([...s.options].some(o=>o.value&&o.value===p.get('a')))s.value=p.get('a');
const zeig=()=>{z('.fb-rest').hidden=!s.value;f.querySelectorAll('.fb-teil').forEach(t=>{const an=t.dataset.fuer.split(' ').includes(s.value);t.hidden=!an;t.querySelectorAll('input,textarea').forEach(x=>x.disabled=!an);});einw();};
const g=[z('[name=gesundheit]'),z('[name=schlaf]')],e=z('[data-einw]'),ec=z('[name=einwilligung]');
const einw=()=>{const an=g.some(x=>!x.disabled&&!!x.value.trim());e.hidden=!an;ec.required=an;if(!an)ec.checked=false;};
g.forEach(x=>x.addEventListener('input',einw));s.addEventListener('change',zeig);
const al=z('[name=alter]');al.addEventListener('input',()=>{const n=Number(al.value);z('[data-u18]').hidden=!(n>=10&&n<18);});
zeig();
const err=z('.kf-err'),meld=x=>x===ec?'Bitte setz das Häkchen bei der Einwilligung oder lösch deine Angaben zu Verletzungen, Schmerzen, Schlaf und Stress wieder.':x.name==='start'?'Bitte wähl aus, wann ich anfangen soll.':x.type==='email'?'Bitte gib eine gültige E-Mail-Adresse ein.':x.type==='number'?'Bitte gib dein Alter als Zahl ein.':'Bitte füll alle Pflichtfelder aus.';
f.addEventListener('submit',ev=>{ev.preventDefault();z('.kf-fail').hidden=true;
const bad=[...f.querySelectorAll('input,textarea,select')].find(x=>!x.disabled&&x.name!=='webseite'&&((x.required&&!['radio','checkbox'].includes(x.type)&&!x.value.trim())||!x.checkValidity()));
err.hidden=!bad;if(bad){err.textContent=meld(bad);bad.focus();return;}
const k=z('button[type=submit]');k.disabled=true;
// Videos noch nicht da: In der Mail steht dann, dass der Link nachkommt
const d=new URLSearchParams(new FormData(f));if(d.has('videos')&&!d.get('videos').trim())d.set('videos','Kommt später per E-Mail');
if(ec.checked&&(d.get('schlaf')||'').trim())d.set('schlaf','(mit Einwilligung) '+d.get('schlaf').trim());
fetch(f.action,{method:'POST',credentials:'omit',body:d}).then(r=>r.json()).then(r=>{if(!r.ok)throw 0;
z('.fb-rest').hidden=z('[data-wahl]').hidden=z('.kf-note').hidden=true;z('.kf-ok').hidden=false;z('.kf-ok').scrollIntoView({block:'center'});})
.catch(()=>{k.disabled=false;z('.kf-fail').hidden=false;});});})();
