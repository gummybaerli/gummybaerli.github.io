/* Kraft-Rechner für gummybaerli.com. Quelle und Prüfung: Recherche/goldnuggets-nachfrage.md, Abschnitt „Kraft-Rechner“.
   Vergleich: Isenmann et al. 2026, Scientific Reports, doi 10.1038/s41598-026-60646-z (CC BY 4.0), reduziertes Modell:
   ln(Maximum) = c0 + c1*(Größe-172)/10 + c2*A + c3*A² + c4*M + c5*M², A = (Alter-35)/10, M = ln(Gewicht)-4.3, 2. Zahl = Streuung */
const MODELL={
F:{KB:[[4.38813,-.2513,-.15155,-.06804,.92148,-2.01595],.2756],BD:[[3.93239,-.19388,-.08267,-.07339,.61965,-2.45529],.2667],KH:[[4.66575,-.16444,-.11351,-.09237,.60351,-2.1179],.2683]},
M:{KB:[[4.71887,-.24072,-.11723,-.0151,2.39086,-1.55386],.2302],BD:[[4.49656,-.15809,-.06842,-.01796,1.94808,-1.35632],.1926],KH:[[4.94957,-.1969,-.08925,-.01656,2.11413,-1.79893],.2185]}};
const UEBUNG={KB:'Kniebeuge',BD:'Bankdrücken',KH:'Kreuzheben'},IDS=['KB','BD','KH'];
const STUFEN=['Anfänger','Fortgeschritten','Profi','Elite'],GRENZEN=[-.5,1,2];
const mitte=(g,u,p)=>{const c=MODELL[g][u][0],A=(p.alter-35)/10,M=Math.log(p.kg)-4.3;return c[0]+c[1]*(p.cm-172)/10+c[2]*A+c[3]*A*A+c[4]*M+c[5]*M*M};
const phi=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.3989422804*Math.exp(-z*z/2),q=d*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-q:q};
const von100=z=>Math.min(99,Math.max(1,Math.round(phi(z)*100)));
const beiZ=(g,u,p,z)=>Math.exp(mitte(g,u,p)+z*MODELL[g][u][1]);
const summe=(g,p,z)=>IDS.reduce((s,u)=>s+beiZ(g,u,p,z),0);
function einordnen(r,last,z){r.last=last;r.z=z;r.stufe=r.ab.filter(k=>last>=k).length;r.von100=von100(z);return r}
function werte(g,u,p,last){const r={schnitt:beiZ(g,u,p,0),ab:GRENZEN.map(z=>Math.ceil(beiZ(g,u,p,z)-1e-9))};
return last?einordnen(r,last,(Math.log(last)-mitte(g,u,p))/MODELL[g][u][1]):r}
// Total: dieselbe Lage z in allen 3 Übungen, bei der die Summe genau das Total ergibt. „passt“ = Gewicht je Übung an dieser Stelle
function total(g,p,L){const T=Math.round(IDS.reduce((s,u)=>s+L[u],0)*100)/100;let a=-60,b=60;for(let i=0;i<80;i++){const m=(a+b)/2;summe(g,p,m)<T?a=m:b=m}
const r=einordnen({schnitt:summe(g,p,0),ab:GRENZEN.map(z=>Math.ceil(summe(g,p,z)-1e-9))},T,(a+b)/2);
r.teile=IDS.map(u=>{const passt=beiZ(g,u,p,r.z),ab=L[u]/passt-1;return{u,last:L[u],passt,anteil:L[u]/T*100,ueblich:passt/T*100,lage:ab>=.05?1:ab<=-.05?-1:0,mehr:Math.max(2.5,Math.round((passt-L[u])/2.5)*2.5)}});return r}
// Ganze Prozent, die zusammen 100 ergeben
function prozent(x){const f=x.map(Math.floor);let r=100-f.reduce((a,b)=>a+b,0);x.map((v,i)=>[v-f[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(r-->0)f[i]++});return f}

/* Punkte. IPF GL: IPF_GL_Coefficients-2020.pdf. DOTS, Wilks, Wilks 2020: wie OpenPowerlifting */
const GL={KDK:{CL:{M:[1199.72839,1025.18162,.00921],F:[610.32796,1045.59282,.03048]},EQ:{M:[1236.25115,1449.21864,.01644],F:[758.63878,949.31382,.02435]}},
BD:{CL:{M:[320.98041,281.40258,.01008],F:[142.40398,442.52671,.04724]},EQ:{M:[381.22073,733.79378,.02398],F:[221.82209,357.00377,.02937]}}};
const POLY={dots:[500,{M:[40,210,-307.75076,24.0900756,-.1918759221,.0007391293,-.000001093],F:[40,150,-57.96288,13.6175032,-.1126655495,.0005158568,-.0000010706]}],
wilks:[500,{M:[40,201.9,-216.0475144,16.2606339,-.002388645,-.00113732,7.01863e-6,-1.291e-8],F:[26.51,154.53,594.31747775582,-27.23842536447,.82112226871,-.00930733913,.00004731582,-9.054e-8]}],
wilks20:[600,{M:[40,200.95,47.4617885411949,8.47206137941125,.073694103462609,-.00139583381094385,.00000707665973070743,-1.20804336482315e-8],F:[40,150.95,-125.425539779509,13.7121941940668,-.0330725063103405,-.0010504000506583,.00000938773881462799,-2.3334613884954e-8]}]};
function gl(g,art,aus,kg,t){if(kg<(g=='F'?35:40))return 0;const[a,b,c]=GL[art][aus][g];return t*Math.round(100/(a-b*Math.exp(-c*kg))*1e6)/1e6}
function poly(n,g,kg,t){const[f,o]=POLY[n],[a,b,...k]=o[g],x=Math.min(b,Math.max(a,kg));return t*f/k.reduce((s,c,i)=>s+c*x**i,0)}

/* Limits, alle an der Quelle gelesen am 29.12.2026. O = offene Klasse (8 Gewichtsklassen), J = Junioren 19 bis 23 (9, mit 43 und 53 kg) */
const KL={F:[43,47,52,57,63,69,76,84,999],M:[53,59,66,74,83,93,105,120,999]};
const AT_SM={F:[235,265,312.5,370,380,390,395,400],M:[420,495,532.5,625,700,710,715,720]},AT_SB={F:[37.5,42.5,45,47.5,50,55,57.5,65],M:[92.5,102.5,112.5,120,127.5,135,140,150]},
AT_SBE={F:[45,50,52.5,57.5,60,65,67.5,72.5],M:[117.5,127.5,140,150,160,170,180,190]},CH_SM={F:[252.5,272.5,290,310,327.5,345,365,382.5],M:[425,465,507.5,545,580,615,650,670]};
const LAND=[
{id:'at',name:'Österreich',sm:'Staatsmeisterschaft',jun:'die Staatsmeisterschaft',
 limit:{KDK:{CL:{O:AT_SM,J:AT_SM}},BD:{CL:{O:AT_SB,J:AT_SB},EQ:{O:AT_SBE,J:AT_SBE}}},
 kader:[{name:'Nationalkader',limit:{
  KDK:{CL:{O:{F:[315,387.5,427.5,467.5,505,520,525,540],M:[537.5,610,692.5,752.5,800,850,875,892.5]},J:{F:[245,262.5,345,417.5,445,460,467.5,472.5,477.5],M:[395,490,595,675,740,785,815,827.5,840]}},
   EQ:{O:{F:[335,392.5,500,510,530,540,570,590],M:[577.5,637.5,705,780,835,880,940,950]},J:{F:[280,297.5,362.5,440,467.5,485,492.5,497.5,502.5],M:[437.5,515,625,710,777.5,825,857.5,870,882.5]}}},
  BD:{CL:{O:{F:[75,87.5,97.5,105,110,115,117.5,132.5],M:[142.5,157.5,177.5,197.5,202.5,217.5,222.5,237.5]},J:{F:[55,60,72.5,80,82.5,87.5,90,92.5,100],M:[102.5,115,142.5,165,175,180,192.5,197.5,202.5]}},
   EQ:{O:{F:[90,105,117.5,122.5,132.5,150,155,160],M:[185,205,222.5,240,255,270,280,290]},J:{F:[67.5,70,77.5,82.5,87.5,95,100,107.5,115],M:[130,145,160,175,187.5,200,210,217.5,227.5]}}}}}]},
{id:'de',name:'Deutschland',sm:'Deutsche Meisterschaft',
 limit:{KDK:{CL:{O:{F:[265,320,355,385,420,430,440,450],M:[450,520,590,670,730,760,785,790]},J:{F:[215,235,265,300,330,345,355,365,375],M:[370,415,470,530,595,640,665,670,680]}}},
  BD:{CL:{O:{F:[55,60,65,72.5,77.5,80,82.5,85],M:[117.5,130,142.5,157.5,170,180,185,190]},J:{F:[42.5,47.5,55,60,65,70,72.5,75,77.5],M:[90,102.5,115,127.5,137.5,145,152.5,157.5,165]}}}},kader:[]},
{id:'ch',name:'Schweiz',sm:'Schweizer Meisterschaft',jun:'die offene Schweizer Meisterschaft',
 limit:{KDK:{CL:{O:CH_SM,J:CH_SM}}},
 kader:[{name:'B-Kader',limit:{KDK:{CL:{O:{F:[295,317.5,337.5,360,380,400,425,445],M:[495,540,590,635,675,715,755,780]},J:{F:[245,260,285,310,340,370,390,410,440],M:[390,465,510,550,600,645,675,705,735]}}},
   BD:{CL:{O:{F:[65,70,77.5,85,90,95,100,105],M:[130,150,160,170,180,190,200,210]},J:{F:[50,55,60,65,70,75,82.5,90,95],M:[110,120,130,140,150,160,170,180,190]}}}}},
  {name:'A-Kader',limit:{KDK:{CL:{O:{F:[342.5,370,392.5,417.5,442.5,465,490,527.5],M:[555,605,657.5,705,747.5,787.5,827.5,877.5]},J:{F:[295,325,352.5,372.5,395,420,442.5,465,500],M:[470,527.5,575,625,670,710,747.5,785,835]}}}}}]}];
const klasse=(g,kg,ak)=>{let i=KL[g].findIndex(k=>kg<=k);return ak=='O'?Math.max(1,i):i};
// i zählt immer in KL (9 Klassen). Listen mit 8 Werten beginnen erst bei der 2. Klasse
const holLimit=(o,art,aus,ak,g,i)=>{const l=o&&o[art]&&o[art][aus]&&o[art][aus][ak]&&o[art][aus][ak][g];return l?l[l.length==8?i-1:i]||0:0};
if(typeof module!='undefined')module.exports={werte,total,prozent,gl,poly,klasse,holLimit,LAND,KL,summe};
else(()=>{
const D=document,feldKR=D.getElementById('kraft-rechner'),feldPL=D.getElementById('punkte-limits');if(!feldKR||!feldPL)return;
const kg=(x,n=1)=>x.toLocaleString('de-DE',{maximumFractionDigits:n})+'&nbsp;kg',wer=g=>g=='F'?'Frauen':'Männern';
const zahl=s=>{s=String(s).trim().replace(',','.');return/^\d+(\.\d+)?$/.test(s)?+s:s?NaN:null};
const S={g:'',alter:null,cm:null,kg:null,L:{KB:null,BD:null,KH:null},schritt:1,sicht:'T',ak:'O',kl:null},Q={g:'',art:'KDK',aus:'CL',kg:null,t:null,ak:'O',kl:null};
const FLAGGE={at:'<svg viewBox="0 0 24 16" aria-hidden="true"><path fill="#fff" d="M0 0h24v16H0z"/><path fill="#d8232a" d="M0 0h24v5.33H0zM0 10.67h24V16H0z"/></svg>',
de:'<svg viewBox="0 0 24 16" aria-hidden="true"><path d="M0 0h24v5.33H0z"/><path fill="#d00" d="M0 5.33h24v5.34H0z"/><path fill="#ffce00" d="M0 10.67h24V16H0z"/></svg>',
ch:'<svg viewBox="0 0 24 16" aria-hidden="true"><path fill="#d8232a" d="M0 0h24v16H0z"/><path fill="#fff" d="M10.4 3h3.2v3.4H17v3.2h-3.4V13h-3.2V9.6H7V6.4h3.4z"/></svg>'};
const eingabe=(id,t,v,e)=>`<label class="kr-f" for="${id}"><span>${t}</span><span class="kr-i"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" maxlength="6" enterkeyhint="done" value="${v==null?'':String(v).replace('.',',')}"><em>${e}</em></span></label>`;
const wahl=(name,liste,an)=>`<div class="kr-seg" role="group" aria-label="${name}">${liste.map(([w,t])=>`<button type="button" class="kr-w" data-wahl="${name}" data-wert="${w}" aria-pressed="${w===an}">${t}</button>`).join('')}</div>`;
const lage=(r,x)=>{const m=r.ab,s=m.filter(k=>x>=k).length,u=s?m[s-1]:m[0]*.55,o=s<3?m[s]:m[2]*1.3;return Math.min(97,Math.max(3,(s+Math.min(1,Math.max(0,(x-u)/(o-u))))*25))};
const leiter=(r,g)=>`${r.last?`<div class="kr-st">${STUFEN[r.stufe]}</div><div class="kr-v">Stärker als ${r.von100} von 100 ${wer(g)}</div>`:''}<div class="kr-l${r.last?'':' leer'}">${r.last?`<span class="kr-m" style="left:${lage(r,r.last)}%">Du</span>`:''}<div class="s">${STUFEN.map((_,i)=>`<i${r.last&&i==r.stufe?' class="on"':''}></i>`).join('')}</div><div class="n">${STUFEN.map((n,i)=>`<span${r.last&&i==r.stufe?' class="on"':''}><b>${n=='Fortgeschritten'?'Fortgeschr.':n}</b>${i?'ab '+r.ab[i-1]:'unter '+r.ab[0]}&nbsp;kg</span>`).join('')}</div></div><div class="kr-d"><span>Durchschnitt</span><b>${kg(r.schnitt,0)}</b></div>`;
const karte=(titel,rechts,inhalt)=>`<section class="kr-k"><div class="kr-top"><h2>${titel}</h2>${rechts?`<span>${rechts}</span>`:''}</div>${inhalt}</section>`;
const namen={KB:['bei der Kniebeuge'],BD:['beim Bankdrücken'],KH:['beim Kreuzheben']},und=l=>l.join(' und ');
function tipp(r){const s=r.teile.filter(t=>t.lage<0),st=r.teile.filter(t=>t.lage>0),gross=x=>x[0].toUpperCase()+x.slice(1);
if(!s.length&&!st.length)return'Deine 3 Übungen passen gut zusammen, keine fällt zurück.';
const stark=st.length?`${gross(und(st.map(t=>namen[t.u][0])))} bist du verhältnismäßig stark.`:'';
return s.length?`Du könntest versuchen, ${und(s.map(t=>`${namen[t.u][0]} ${kg(t.mehr)}`))} rauszuholen. ${stark||'Der Rest passt gut zusammen.'}`:`${stark} Die anderen Übungen liegen nur knapp darunter.`}
function aufteilung(r){const p=prozent(r.teile.map(t=>t.anteil)),n=prozent(r.teile.map(t=>t.ueblich)),W=['Luft nach oben','passt gut','verhältnismäßig stark'];
return karte('So teilt sich dein Total auf','',r.teile.map((t,i)=>`<div class="kr-t"><div class="kr-top"><b>${UEBUNG[t.u]}</b><span>${kg(t.last)}</span></div><div class="kr-b"><i style="width:${t.anteil*2}%"></i><u style="left:${Math.min(100,t.ueblich*2)}%"></u></div><div class="kr-tz"><span><b>${p[i]}&nbsp;%</b>, üblich sind ${n[i]}&nbsp;%</span><em class="l${t.lage+1}">${W[t.lage+1]}</em></div></div>`).join('')
+`<p class="kr-tipp">${tipp(r)}</p><p class="kr-klein">Der weiße Strich zeigt, was bei deinem Total üblich ist. Jeder Körper ist anders gebaut, also nimm das als groben Tipp.</p>`)}
function punkte(g,art,aus,k,t){const z=x=>x.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2}),zeile=(n,x,s)=>`<div class="kr-p"><div><b>${n}</b><small>${s}</small></div><strong>${z(x)}</strong></div>`,ip=gl(g,art,aus,k,t);
return karte('Deine Punkte','',`<p class="kr-u">Mit Punkten kannst du dich mit Leuten vergleichen, die mehr oder weniger wiegen als du.</p>`+(ip?`<div class="kr-gl"><strong>${z(ip)}</strong><b>IPF GL Points</b><small>Die offizielle Formel vom Weltverband IPF. Rund 100 Punkte sind internationales Elite-Niveau.</small></div>`:'')
+zeile('DOTS',poly('dots',g,k,t),'Formel aus Deutschland, damit kannst du auch Frauen mit Männern vergleichen')+zeile('Wilks',poly('wilks',g,k,t),'Die frühere Formel')+zeile('Wilks 2020',poly('wilks20',g,k,t),'Die überarbeitete Wilks-Formel'))}
const kname=(g,i)=>i==8?`über ${KL[g][7]} kg`:`bis ${KL[g][i]} kg`;
function stand(l,t,klein){const f=Math.round((l-t)*100)/100;return f>0?`<b>noch ${kg(f,2)}</b>`:`<b class="ok">✓ geschafft</b>`}
function limits(z,g,art,aus,k,t){const auto=klasse(g,k,z.ak);let i=z.kl==null?auto:z.kl;if(z.ak=='O'&&i<1)i=1;
const opt=KL[g].map((_,n)=>n).filter(n=>z.ak=='J'||n>0).map(n=>`<option value="${n}"${n==i?' selected':''}>${kname(g,n)}</option>`).join('');
const reihe=L=>{const l=holLimit(L.limit,art,aus,z.ak,g,i),kein=art=='BD'&&aus=='CL'&&L.id=='ch'?'Fürs Bankdrücken habe ich kein Limit gefunden.':aus=='EQ'?'Für Equipped habe ich kein Limit gefunden.':'Für diese Klasse habe ich kein Limit gefunden.';
const kd=L.kader.map(q=>[q.name,holLimit(q.limit,art,aus,z.ak,g,i)]).filter(q=>q[1]);
return`<div class="kr-land"><div class="kr-lh">${FLAGGE[L.id]}<b>${L.name}</b></div><div class="kr-ls"><span>${L.sm}${l?`<small>Limit ${kg(l)}</small>`:''}</span>${l?stand(l,t):''}</div>${l?`<div class="kr-b"><i${t>=l?' class="ok"':''} style="width:${Math.min(100,t/l*100)}%"></i></div>${z.ak=='J'&&L.jun?`<p class="kr-klein">Das Limit gilt für ${L.jun}. Junioren haben zusätzlich eine eigene Meisterschaft.</p>`:''}`:`<p class="kr-klein">${kein}</p>`}${kd.length?kd.map(q=>`<div class="kr-kd"><span>${q[0]}, ${kg(q[1])}</span>${stand(q[1],t)}</div>`).join(''):aus=='CL'?'<div class="kr-kd"><span>Für den Kader habe ich kein Limit gefunden.</span></div>':''}</div>`};
return karte('Wie viel dir noch fehlt','',`<div class="kr-kopf"><label><span>Gewichtsklasse</span><select data-sel="kl">${opt}</select></label><label><span>Altersklasse</span><select data-sel="ak"><option value="O"${z.ak=='O'?' selected':''}>Offene Klasse</option><option value="J"${z.ak=='J'?' selected':''}>Junioren (19 bis 23)</option></select></label></div>${LAND.map(reihe).join('')}
<p class="kr-klein">In der Regel zählt nur, was du auf einem Wettkampf geschafft hast, und auch mit dem Kader-Limit ist dir ein Platz im Kader nicht immer sicher. Für den Schweizer Kader musst du das Limit auf einer Schweizer Meisterschaft schaffen. Für Jugend und Masters gelten teilweise andere Limits. Schau vor deiner Anmeldung immer beim Verband nach, dort stehen auch die Fristen.</p><p class="kr-klein">Stand 29. Dezember 2026, Quellen: <a href="https://kraftdreikampf.at/wp-content/uploads/2025/12/Limits-SM-2026.pdf" target="_blank" rel="noopener">Staatsmeisterschaft 2026</a>, <a href="https://kraftdreikampf.at/wp-content/uploads/2026/03/Kaderlimits-2027.pdf" target="_blank" rel="noopener">Kader Österreich 2027</a>, <a href="https://bvdk.de/normen" target="_blank" rel="noopener">Deutschland</a>, <a href="https://kraftdreikampf.ch/images/Dokumente/Qualifikationsnormen_Open_2027_DE.pdf" target="_blank" rel="noopener">Schweiz 2027</a>, <a href="https://kraftdreikampf.ch/images/Dokumente/Kadernormen_V1-1_2027_DE.pdf" target="_blank" rel="noopener">Kader Schweiz 2027</a>. Für die Staatsmeisterschaft 2027 habe ich noch keine neuen Limits gefunden.</p>`)}
const STUDIE=`<p class="kr-note">Durchschnitt heißt: Die Hälfte hebt mehr, die Hälfte weniger. Die Zahlen kommen aus einer Studie von 2026 mit 393 Leuten, darunter Anfänger und Elite-Powerlifter. Das Total habe ich selbst aus den 3 Übungen berechnet. Die Studie hat 7 Stufen, hier sind es 4, als grobe Orientierung.<br><a href="https://doi.org/10.1038/s41598-026-60646-z" target="_blank" rel="noopener">Studie von Isenmann und anderen</a>, Lizenz <a href="https://creativecommons.org/licenses/by/4.0/deed.de" target="_blank" rel="noopener">CC BY 4.0</a>, von mir vereinfacht.</p>`;
const balken=n=>`<div class="kr-bar" role="img" aria-label="Frage ${n} von 4">${[1,2,3,4].map(i=>`<i${i<=n?' class="on"':''}></i>`).join('')}</div>`,zurueck='<button type="button" class="kr-zur" data-zur>← Vorige Frage</button>';
const frage=(n,t,inhalt,knopf)=>`<form class="kr-k kr-q" novalidate>${balken(n)}<h2 tabindex="-1">${t}</h2>${inhalt}<p class="kr-err" role="alert"></p>${knopf?`<button class="btn btn-main" type="submit">${knopf}</button>`:''}${n>1?zurueck:'<p class="kr-klein kr-mit">Deine Angaben bleiben auf deinem Gerät.</p>'}</form>`;
function geht(){const b=S.kg/(S.cm/100)**2;if(S.alter<16||S.alter>64||S.cm<150||S.cm>206||S.kg<46||S.kg>124)return'In der Studie waren Leute von 16 bis 64 Jahren, mit 150 bis 206 cm und 46 bis 124 kg. Außerhalb davon kann ich dich nicht fair vergleichen.';
if(b<18.5||b>33)return'Bei deiner Kombination aus Größe und Gewicht wäre der Vergleich zu unsicher, darum zeige ich ihn dir nicht an.';return''}
function ungenau(){const b=S.kg/(S.cm/100)**2,[a,c]=S.g=='F'?[48,87]:[63,108];return S.alter>=45||S.kg<a||S.kg>c||b>30}
// gerundet, sonst stünde bei 40 + 20,7 + 54,1 im 2. Reiter 114,80000000000001
const meinTotal=()=>Math.round(IDS.reduce((s,u)=>s+(S.L[u]||0),0)*100)/100;
function ergebnis(){const alle=IDS.every(u=>S.L[u]),nein=geht(),T=meinTotal();let h='';
if(nein)h+=`<div class="kr-k"><p class="kr-u">${nein}${alle?' Deine Punkte und Limits siehst du trotzdem.':' Trag alle 3 Übungen ein, dann siehst du trotzdem deine Punkte und Limits.'}</p></div>`;
else h+=`<p class="kr-wer">Du wirst mit ${wer(S.g)} in deinem Alter, mit deiner Größe und deinem Gewicht verglichen.${ungenau()?' Bei deinen Angaben kann der Vergleich ungenauer sein.':''}</p>`;
if(alle&&!nein)h+=wahl('sicht',[['T','Total'],['E','Einzeln']],S.sicht);
if(alle&&(nein||S.sicht=='T')){const r=nein?null:total(S.g,S,S.L);
h+=(r?karte('Dein Total',kg(T),leiter(r,S.g))+aufteilung(r):'')+limits(S,S.g,'KDK','CL',S.kg,T)+punkte(S.g,'KDK','CL',S.kg,T)}
else if(!nein){h+=IDS.map(u=>karte(UEBUNG[u],S.L[u]?kg(S.L[u]):'',leiter(werte(S.g,u,S,S.L[u]),S.g))).join('');
if(!alle)h+='<div class="kr-k"><p class="kr-u">Trag alle 3 Übungen ein, dann siehst du auch dein Total, deine Punkte und wie viel dir bis zu den Limits fehlt.</p></div>'}
return h+`<button type="button" class="btn btn-sec kr-neu" data-neu>Werte ändern</button><a class="btn btn-main" href="gratis#pdfs">Gratis-Trainingspläne holen</a>${nein?'':STUDIE}`}
const fragen={1:()=>frage(1,'Bist du eine Frau oder ein Mann?',wahl('g',[['F','Frau'],['M','Mann']],S.g)),
2:()=>frage(2,'Wie alt bist du?',eingabe('kr-alter','Alter',S.alter,'Jahre'),'Weiter'),
3:()=>frage(3,'Wie groß und schwer bist du?',eingabe('kr-cm','Größe',S.cm,'cm')+eingabe('kr-kg','Gewicht',S.kg,'kg'),'Weiter'),
4:()=>frage(4,'Wie viel hebst du?','<p class="kr-u">Trag das schwerste Gewicht ein, das du <span class="kr-nw">1-mal</span> geschafft hast. Was du nicht weißt, lässt du frei.</p>'+IDS.map(u=>eingabe('kr-'+u,UEBUNG[u],S.L[u],'kg')).join(''),'Ergebnis zeigen')};
// 110 = Platz für „Zurück“ und die Überschrift darunter, sonst deckt der Knopf sie am Handy zu
function hoch(){const o=feldKR.closest('.reiter').getBoundingClientRect().top;if(o<110||o>innerHeight*.6)scrollTo({top:scrollY+o-110,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
function zeichneKR(neu){feldKR.innerHTML='<div class="kr">'+(S.schritt>4?ergebnis():fragen[S.schritt]())+'</div>';if(neu){const h=feldKR.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}hoch()}}
const GR={'kr-alter':[10,99,'Dein Alter'],'kr-cm':[120,230,'Deine Größe in cm'],'kr-kg':[30,250,'Dein Gewicht'],'kr-KB':[1,600,'Kniebeuge'],'kr-BD':[1,500,'Bankdrücken'],'kr-KH':[1,600,'Kreuzheben']};
function pruefe(f){let ok=true;const e=f.querySelector('.kr-err');e.textContent='';for(const i of f.querySelectorAll('input')){const v=zahl(i.value),[a,b,n]=GR[i.id],frei=/KB|BD|KH/.test(i.id),gut=v==null?frei:v>=a&&v<=b;i.setAttribute('aria-invalid',!gut);
if(!gut&&ok){ok=false;e.textContent=v==null?`${n} fehlt noch.`:`${n}: Bitte eine Zahl von ${a} bis ${b} eintragen.`;i.focus()}
if(gut){const k=i.id.slice(3);frei?S.L[k]=v:S[k]=v}}return ok}
feldKR.addEventListener('submit',e=>{e.preventDefault();if(pruefe(e.target)){if(S.schritt==3)S.kl=null;S.schritt++;if(S.schritt==5){S.sicht='T';uebernehmen()}if(document.activeElement)document.activeElement.blur();zeichneKR(true)}});
feldKR.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.wahl=='g'){if(S.g!=b.dataset.wert)S.kl=null;S.g=b.dataset.wert;feldKR.querySelectorAll('[data-wahl=g]').forEach(x=>x.setAttribute('aria-pressed',x==b));setTimeout(()=>{if(S.schritt==1){S.schritt=2;zeichneKR(true)}},260)}
else if(b.dataset.wahl=='sicht'){S.sicht=b.dataset.wert;zeichneKR();feldKR.querySelector(`[data-wert=${S.sicht}]`).focus({preventScroll:true})}
else if('zur'in b.dataset){S.schritt--;zeichneKR(true)}else if('neu'in b.dataset){S.schritt=1;zeichneKR(true)}});
const waehle=(z,zeichne,feld)=>e=>{const n=e.target.dataset.sel;if(!n)return;if(n=='kl')z.kl=+e.target.value;else z.ak=e.target.value;zeichne();const s=feld.querySelector(`[data-sel=${n}]`);if(s)s.focus({preventScroll:true})};
feldKR.addEventListener('change',waehle(S,()=>zeichneKR(),feldKR));
/* 2. Reiter: gleich Punkte und Limits ausrechnen */
function uebernehmen(){Q.g=S.g;Q.kg=S.kg;Q.kl=null;const T=meinTotal();if(IDS.every(u=>S.L[u])){Q.art='KDK';Q.aus='CL';Q.t=T}zeichnePL()}
const tn=()=>Q.art=='BD'?'Dein Bankdrücken':'Dein Total';
function zeichnePL(){feldPL.innerHTML=`<div class="kr"><form class="kr-k kr-q" novalidate>${wahl('g',[['F','Frau'],['M','Mann']],Q.g)}${wahl('art',[['KDK','Kraftdreikampf'],['BD','Bankdrücken']],Q.art)}${wahl('aus',[['CL','Classic'],['EQ','Equipped']],Q.aus)}<p class="kr-klein kr-mit">Equipped heißt: mit Anzug, Bankdrückshirt oder Kniebandagen, die beim Heben helfen.</p><div class="kr-zwei">${eingabe('pl-kg','Dein Gewicht',Q.kg,'kg')}${eingabe('pl-t',tn(),Q.t,'kg')}</div><p class="kr-klein kr-mit" data-tot>${Q.art=='BD'?'Trag dein schwerstes Bankdrücken ein.':'Das Total ist die Summe aus deiner schwersten Kniebeuge, deinem schwersten Bankdrücken und deinem schwersten Kreuzheben.'}</p></form><div id="pl-erg"></div></div>`;ergPL()}
function ergPL(){const o=D.getElementById('pl-erg'),a=Q.g&&Q.kg>=30&&Q.kg<=250&&Q.t>=1&&Q.t<=1500;o.innerHTML=a?limits(Q,Q.g,Q.art,Q.aus,Q.kg,Q.t)+punkte(Q.g,Q.art,Q.aus,Q.kg,Q.t):`<div class="kr-k"><p class="kr-u">${Q.kg!=null&&!(Q.kg>=30&&Q.kg<=250)?'Beim Gewicht geht eine Zahl von 30 bis 250.':Q.t!=null&&!(Q.t>=1&&Q.t<=1500)?`Bei ${Q.art=='BD'?'deinem Bankdrücken':'deinem Total'} geht eine Zahl von 1 bis 1500.`:'Füll oben alles aus, dann siehst du hier, wie viel dir bis zu den Limits fehlt und wie viele Punkte du hast.'}</p></div>`}
feldPL.addEventListener('submit',e=>{e.preventDefault();document.activeElement.blur()});
feldPL.addEventListener('input',e=>{if(e.target.id=='pl-kg'){Q.kg=zahl(e.target.value);Q.kl=null}else if(e.target.id=='pl-t')Q.t=zahl(e.target.value);else return;ergPL()});
feldPL.addEventListener('click',e=>{const b=e.target.closest('[data-wahl]');if(!b)return;const n=b.dataset.wahl;if(n=='g'&&Q.g!=b.dataset.wert)Q.kl=null;if(n=='art'&&Q.art!=b.dataset.wert)Q.t=null;Q[n]=b.dataset.wert;zeichnePL();feldPL.querySelector(`[data-wahl=${n}][data-wert=${b.dataset.wert}]`).focus({preventScroll:true})});
feldPL.addEventListener('change',waehle(Q,ergPL,feldPL));
zeichneKR();zeichnePL();
})();
