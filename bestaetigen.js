// Bestätigt die E-Mail-Adresse. Der Schlüssel steht hinter dem # im Link, so landet er nie beim Anbieter der Website.
(()=>{const z=i=>document.getElementById(i),k=z('be-nochmal'),s=location.hash.slice(1);
const zeig=(t,x,n)=>{z('be-titel').textContent=t;z('be-text').textContent=x;k.hidden=!n;};
const falsch=()=>zeig('Dieser Link geht nicht mehr','Trag dich bitte auf der Website noch einmal ein, dann bekommst du einen neuen.',false);
const los=()=>{if(!/^[0-9a-f-]{36}$/.test(s)){falsch();return;}zeig('Einen Moment …','Deine E-Mail-Adresse wird gerade bestätigt.',false);
fetch(document.querySelector('main').dataset.skript,{method:'POST',credentials:'omit',body:new URLSearchParams({art:'bestaetigen',schluessel:s})}).then(r=>r.json())
.then(r=>{if(r.ok)zeig('Danke, das war’s schon!','Deine E-Mail-Adresse ist bestätigt. Du hörst von mir, sobald es so weit ist.',false);else if(r.grund==='link')falsch();else throw 0;})
.catch(()=>zeig('Das hat nicht geklappt','Versuch es bitte gleich noch einmal.',true));};
k.addEventListener('click',los);los();})();
