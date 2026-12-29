(()=>{
// Zurück dorthin, wo man hergekommen ist. Jeder Klick auf eine andere Seite merkt sich, von wo er kam. Führt der Schritt zurück im
// Verlauf ins Leere (Kalender und Videos legen dort eigene Einträge an), geht es nach kurzer Zeit direkt zur gemerkten Seite (16.12.2026)
const pfad=p=>p.replace(/(index)?(\.html)?$/,''),her={lies(){try{return JSON.parse(sessionStorage.getItem('her')||'{}');}catch(err){return {};}},
setz(ziel){try{const h=this.lies();h[pfad(ziel)]=location.pathname+location.hash;sessionStorage.setItem('her',JSON.stringify(h));}catch(err){}}};
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.matches('a.back')||a.target==='_blank'||a.origin!==location.origin||pfad(a.pathname)===pfad(location.pathname))return;her.setz(a.pathname);},true);
document.querySelectorAll('a.back').forEach(a=>a.addEventListener('click',e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();
const von=her.lies()[pfad(location.pathname)],ziel=von&&(von.includes('#')||pfad(von)!==pfad(a.pathname))?von:a.href;let ref='';try{const r=new URL(document.referrer);if(r.origin===location.origin)ref=r.pathname;}catch(err){}
if(von&&ref&&pfad(ref)===pfad(von.split('#')[0])&&history.length>1){let weg=false;addEventListener('pagehide',()=>{weg=true;},{once:true});
history.back();setTimeout(()=>{if(!weg)location.href=ziel;},700);}else location.href=ziel;}));
})();
