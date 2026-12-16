import {endpoint} from './config.js';
const $=s=>document.querySelector(s), status=$('#status');
const add=(parent,tag,value)=>{const el=document.createElement(tag);el.textContent=value;parent.append(el);return el};
const duration=s=>Math.floor(Math.round(s)/60)+'m '+Math.round(s)%60+'s';
let key='',demo=false,map,serial=0;
function sample(n,area){
 const rows=Array.from({length:n},(_,i)=>({label:new Date(Date.now()-(n-1-i)*86400000).toLocaleDateString('it-IT'),n:7+(i*13)%23}));
 const paths=['/','/ristorante/','/boutique-house.html','/ristorante/menu-cetona/','/boutique-house/casa-vacanze-giardino-privato-cetona/'].filter(p=>p.startsWith(area));
 const data=rows.flatMap((r,i)=>Array.from({length:r.n},(_,j)=>({day:r.label,page:paths[(i+j)%paths.length],device:['Mobile','Desktop','Mobile','Tablet','Mobile'][(i+j)%5],zone:['Toscana · IT','Umbria · IT','Lazio · IT'][(i+j)%3],seconds:30+(i+j)*4})));
 function group(k){return [...new Set(data.map(d=>d[k]))].map((label,i)=>{const a=data.filter(d=>d[k]===label);return {label,n:a.length,views:a.length,avg:a.reduce((s,d)=>s+d.seconds,0)/a.length,lat:[43.77,43.11,41.9][i],lon:[11.25,12.39,12.5][i]}}).sort((a,b)=>b.n-a.n)}
 return {total:{n:data.length,views:data.length,seconds:data.reduce((s,d)=>s+d.seconds,0)},days:rows,pages:group('page'),devices:group('device'),zones:group('zone')};
}
function render({total:t,days,pages,devices,zones}){
 $('#panel').hidden=false;$('#exit').hidden=false;$('#login').hidden=$('#demo').hidden=true;
 status.textContent=demo?'Anteprima · Dati simulati, nessuna visita reale.':t.n?'Report aggiornato alle '+new Date().toLocaleTimeString('it-IT'):'Nessuna visita registrata nel periodo.';
 $('#metrics').replaceChildren();
 for(const [name,value] of [['Visite',t.n],['Visualizzazioni',t.views],['Tempo per visita',duration(t.seconds/(t.n||1))],['Pagine per visita',(t.views/(t.n||1)).toLocaleString('it-IT',{maximumFractionDigits:2})]]){
 const box=add($('#metrics'),'section','');add(box,'div',name).className='label';add(box,'strong',value)}
 $('#trend').replaceChildren();$('#date').textContent='Seleziona una barra per leggere il dato giornaliero.';
 const max=Math.max(1,...days.map(d=>d.n));
 for(const d of days){const b=add($('#trend'),'button','');b.style.height=Math.max(1,d.n/max*100)+'%';b.title=d.label+' · '+d.n+' visite';b.setAttribute('aria-label',b.title);b.onclick=b.onfocus=b.onmouseenter=()=>$('#date').textContent=b.title}
 for(const [id,list] of [['#devices',devices],['#regions',zones]]){
 const box=$(id);box.replaceChildren();
 for(const r of list){const line=add(box,'div',r.label+' · '+r.n+' ('+(100*r.n/t.n).toFixed(1)+'%)');const bar=add(line,'progress','');bar.max=t.n;bar.value=r.n;bar.setAttribute('aria-label',r.label)}}
 $('tbody').replaceChildren();
 for(const p of pages){const row=add($('tbody'),'tr','');for(const v of [p.label,p.n,p.views,duration(p.avg)])add(row,'td',v)}
 if(!window.L){$('#map').textContent='Cartina non disponibile. Consulta le zone in elenco.';return}
 map?.remove();map=L.map('map').setView([42.9,12.4],5);
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
 const points=[];
 for(const z of zones){if(z.lat==null||z.lon==null)continue;const pt=[z.lat,z.lon];points.push(pt);const label=document.createElement('span');label.textContent=z.label+' · '+z.n+' visite';L.circleMarker(pt,{radius:5+19*Math.sqrt(z.n/t.n),color:'#344731',fillOpacity:.65}).addTo(map).bindTooltip(label)}
 if(points.length)map.fitBounds(points,{padding:[35,35],maxZoom:8});
}
async function update(){
 const id=++serial,n=Number($('#days').value),area=$('#area').value;
 if(demo)return render(sample(n,area));
 $('#panel').hidden=true;status.textContent='Caricamento…';
 try{const res=await fetch(endpoint+'/report?days='+n+'&area='+encodeURIComponent(area),{headers:{Authorization:key},cache:'no-store'});
 if(res.status===401&&id===serial){
 const saved=key.startsWith('Session ');
 forget();key='';
 throw Error(saved?'Sessione scaduta. Accedi di nuovo.':'Chiave non valida.');
 }
 if(!res.ok)throw Error('Report non disponibile.');
 const data=await res.json();if(id===serial)render(data)
 }catch(e){if(id===serial){status.textContent=e.message;$('#login').hidden=false}}
}
const storageKey='53040.report.session';
function forget(){try{localStorage.removeItem(storageKey)}catch{}}
function savedSession(){try{return JSON.parse(localStorage.getItem(storageKey))}catch{return null}}
$('#login').onsubmit=async e=>{
 e.preventDefault();
 const field=$('input[type=password]'),submit=$('#login button');
 if(submit.disabled)return;
 key='Bearer '+field.value;field.value='';submit.disabled=true;
 try{
 if($('#remember').checked){
 status.textContent='Accesso in corso…';
 const response=await fetch(endpoint+'/session',{method:'POST',headers:{Authorization:key},cache:'no-store'});
 if(!response.ok)throw Error(response.status===401?'Chiave non valida.':'Accesso temporaneamente non disponibile.');
 const session=await response.json();
 if(!session.token||!session.expires)throw Error('Sessione non disponibile.');
 key='Session '+session.token;
 try{localStorage.setItem(storageKey,JSON.stringify(session))}catch{throw Error('Il browser blocca il salvataggio. Deseleziona Ricordami per accedere.')}
 }
 await update();
 }catch(err){key='';status.textContent=err.message}
 finally{submit.disabled=false}
};
$('#days').onchange=$('#area').onchange=$('#refresh').onclick=update;
$('#exit').onclick=async()=>{
 ++serial;$('#panel').hidden=true;$('#exit').hidden=true;
 const auth=key;key='';forget();status.textContent='Uscita in corso…';
 if(auth.startsWith('Session ')){
 try{const r=await fetch(endpoint+'/logout',{method:'POST',headers:{Authorization:auth},keepalive:true});
 if(!r.ok)throw Error()}catch{status.textContent='Accesso rimosso dal browser. Revoca sul server non confermata.';$('#login').hidden=false;return}
 }
 location.reload()
};
addEventListener('storage',e=>{if((e.key===storageKey||e.key===null)&&key.startsWith('Session '))location.reload()});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
$('#demo').onclick=()=>{demo=true;update()};
$('#login').hidden=!endpoint;$('#demo').hidden=!!endpoint;
status.textContent=endpoint?'Accedi al report privato.':'Raccolta non attiva. In attesa del collegamento all’archivio privato.';

const saved=savedSession();
if(endpoint&&saved?.token&&saved.expires>Date.now()){
 key='Session '+saved.token;$('#login').hidden=true;update()
}else if(saved)forget();
setInterval(()=>{if(key.startsWith('Session ')&&!(savedSession()?.expires>Date.now()))location.reload()},30000);
