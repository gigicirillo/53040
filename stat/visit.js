import {endpoint} from './config.js';
if(endpoint && location.origin==='https://53040.it' && !navigator.globalPrivacyControl) init();
function init(){
 const choice='53040.stats',session='53040.visit';
 const box=document.createElement('aside'),pref=document.createElement('button');
 box.style.cssText='position:fixed;bottom:15px;left:3%;z-index:2147483646;background:#242c24;color:white;max-width:min(420px,94vw);padding:19px;font:15px/1.5 system-ui;box-sizing:border-box;box-shadow:0 6px 35px #0004';
 box.textContent='Possiamo misurare le visite? Con il tuo consenso 53040 registra pagine, tempo visibile, dispositivo, zona approssimativa e codice casuale di sessione su Cloudflare per 90 giorni. Puoi cambiare scelta da “Statistiche”.';
 box.append(document.createElement('br'));
 for(const [label,value] of [['Rifiuta','no'],['Accetta','yes']]){
 const b=document.createElement('button');b.textContent=label;b.style.cssText='font:inherit;cursor:pointer;background:#eeeae0;color:#242c24;padding:10px 16px;margin:12px 8px 0 0';
 b.onclick=()=>{localStorage.setItem(choice,value);sessionStorage.removeItem(session);box.hidden=true;stop();if(value==='yes')start()};box.append(b)}
 pref.textContent='Statistiche';pref.style.cssText='position:fixed;z-index:9999;top:50%;right:0;writing-mode:vertical-rl;font:11px system-ui;background:#242c24;color:white;padding:7px 3px;cursor:pointer;border:none';
 pref.onclick=()=>box.hidden=!box.hidden;
 box.hidden=!!localStorage.getItem(choice);document.body.append(box,pref);
 let timer,id,sid,time,last;
 const page=location.pathname.replace(/index\.html$/,'');
 function stop(){clearInterval(timer);id=null}
 function send(){
 if(!id||localStorage.getItem(choice)!=='yes')return stop();
 const now=Date.now(),s=JSON.parse(sessionStorage.getItem(session)||'null');
 if(s&&now-s.when<1800000){sid=s.id}
 else if(sid){id=crypto.randomUUID();time=0;sid=null}
 sid ||= crypto.randomUUID();sessionStorage.setItem(session,JSON.stringify({id:sid,when:now}));
 if(last!=null)time+=Math.max(0,performance.now()-last);
 last=document.hidden?null:performance.now();
 fetch(endpoint+'/visit',{method:'POST',keepalive:true,referrerPolicy:'no-referrer',body:JSON.stringify({id,sid,page,seconds:Math.floor(time/1000)})}).catch(()=>{});
 }
 function start(){if(document.hidden||id||localStorage.getItem(choice)!=='yes')return;
 id=crypto.randomUUID();time=0;last=sid=null;send();timer=setInterval(()=>{if(!document.hidden)send()},30000)}
 document.addEventListener('visibilitychange',()=>id?send():start());
 addEventListener('pagehide',()=>{if(last!=null)send();stop()});addEventListener('pageshow',start);
 addEventListener('storage',e=>{if(e.key===choice){box.hidden=true;stop();start()}});
 start()
}
