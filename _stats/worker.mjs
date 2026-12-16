import pages from './pages.json';
const site='https://53040.it';
const date=offset=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(Date.now()-86400000*offset);
const uuid=s=>typeof s==='string'&&/^[a-f0-9-]{36}$/.test(s);
const ensureSessions=db=>db.prepare('CREATE TABLE IF NOT EXISTS report_sessions (digest TEXT PRIMARY KEY, expires INTEGER NOT NULL)').run();
async function digest(token,secret){
 const data=new TextEncoder().encode(token+'|'+secret);
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
}
export default {
 async scheduled(event,env){await ensureSessions(env.DB);await env.DB.prepare('DELETE FROM report_sessions WHERE expires<=?').bind(Date.now()).run();await env.DB.prepare('DELETE FROM views WHERE day < ?').bind(date(89)).run()},
 async fetch(r,env){
 const url=new URL(r.url),h={'Access-Control-Allow-Origin':site,'Access-Control-Allow-Headers':'Authorization','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Cache-Control':'no-store'};
 const reply=(status,data=null)=>new Response(data?JSON.stringify(data):null,{status,headers:{...h,'Content-Type':'application/json'}});
 if(url.pathname==='/health'&&r.method==='GET'){await env.DB.prepare('SELECT id FROM views LIMIT 1').run();return reply(200,{database:true,configured:!!env.REPORT_KEY&&env.REPORT_KEY.length>=32})}
 if(r.headers.get('Origin')!==site)return reply(403);
 if(r.method==='OPTIONS')return reply(204);
 if(!env.REPORT_KEY||env.REPORT_KEY.length<32)return reply(503);
 if(url.pathname==='/visit'&&r.method==='POST'){
 const ua=r.headers.get('User-Agent')||'';
 if(/bot|crawler|spider|headless/i.test(ua))return reply(204);
 const {id,sid,page,seconds}=await r.json().catch(()=>null)||{};
 if(!uuid(id)||!uuid(sid)||!pages.includes(page)||!Number.isInteger(seconds)||seconds<0||seconds>604800)return reply(400);
 const device=/ipad|tablet|android(?!.*mobile)/i.test(ua)?'Tablet':/mobile|iphone/i.test(ua)?'Mobile':'Desktop';
 const cf=r.cf||{},zone=[cf.region,cf.country].filter(Boolean).join(' · ')||'Sconosciuta';
 const coord=v=>v==null?null:Math.round(Number(v)*2)/2;
 await env.DB.prepare(`INSERT INTO views VALUES (?,?,?,?,?,?,?,?,?)
 ON CONFLICT(id) DO UPDATE SET seconds=max(views.seconds,excluded.seconds)
 WHERE views.sid=excluded.sid AND views.page=excluded.page`).bind(id,sid,date(0),page,seconds,device,zone,coord(cf.latitude),coord(cf.longitude)).run();
 return reply(204)
 }
 const auth=r.headers.get('Authorization')||'';
 const password=auth==='Bearer '+env.REPORT_KEY;
 if(url.pathname==='/session'&&r.method==='POST'){
   if(!password)return reply(401);
   await ensureSessions(env.DB);
   const token=crypto.randomUUID()+crypto.randomUUID(),expires=Date.now()+30*86400000;
   await env.DB.prepare('INSERT INTO report_sessions VALUES (?,?)').bind(await digest(token,env.REPORT_KEY),expires).run();
   return reply(200,{token,expires});
 }
 const session=/^Session ([a-f0-9-]{72})$/.exec(auth);
 if(url.pathname==='/logout'&&r.method==='POST'){
   if(session)await env.DB.prepare('DELETE FROM report_sessions WHERE digest=?').bind(await digest(session[1],env.REPORT_KEY)).run();
   return reply(204);
 }
 if(url.pathname!=='/report'||r.method!=='GET')return reply(404);
 if(!password){
   if(!session)return reply(401);
   await ensureSessions(env.DB);
   if(!await env.DB.prepare('SELECT 1 FROM report_sessions WHERE digest=? AND expires>?').bind(await digest(session[1],env.REPORT_KEY),Date.now()).first())return reply(401);
 }
 const n=Number(url.searchParams.get('days')),area=url.searchParams.get('area');
 if(![1,7,30,90].includes(n)||!['/','/ristorante/','/boutique-house'].includes(area))return reply(400);
 const dates=Array.from({length:n},(_,i)=>date(n-1-i));
 const query=(fields,end='')=>env.DB.prepare('SELECT count(distinct sid) AS n, '+fields+' FROM views WHERE day>=? AND page LIKE ? '+end).bind(dates[0],area+'%');
 const [total,days,pagesResult,devices,zones]=await env.DB.batch([
 query('count(*) AS views,coalesce(sum(seconds),0) AS seconds'),
 query('day AS label','GROUP BY day'),
 query('page AS label,count(*) AS views,avg(seconds) AS avg','GROUP BY page ORDER BY views DESC'),
 query('device AS label','GROUP BY device ORDER BY n DESC'),
 query('zone AS label,avg(lat) AS lat,avg(lon) AS lon','GROUP BY zone ORDER BY n DESC')]);
 return reply(200,{total:total.results[0],days:dates.map(d=>({label:d.split('-').reverse().join('/'),n:days.results.find(v=>v.label===d)?.n||0})),pages:pagesResult.results,devices:devices.results,zones:zones.results})
 }
}
