const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const fail=(error,status=400)=>reply({ok:false,error},status);
async function hash(text){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function contact(db,req,data,env){
 const message=typeof data.message==='string'?data.message.trim():'';
 const email=String(data.email??data.reply_to??'').trim();
 if(!message||message.length>2000||email.length>254||(email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)))return fail('invalid_message');
 const now=Date.now();
 const sender=await hash((env.SHIPSITE_ENVIRONMENT==='preview'&&req.headers.get('x-shipsite-qa-visit'))||req.headers.get('cf-connecting-ip')||'local');
 const mark=await hash(JSON.stringify([email,message]));
 const id='msg_'+crypto.randomUUID().replaceAll('-','').slice(0,16);
 const results=await db.batch([
 db.prepare('DELETE FROM contact_limits WHERE sent<?').bind(now-86400000),
 db.prepare('INSERT INTO contact_limits(id,sender,fingerprint,sent) SELECT ?,?,?,? WHERE (SELECT count(*) FROM contact_limits WHERE sender=?)<10 AND (SELECT count(*) FROM contact_limits WHERE sender=? AND sent>?)<3 AND NOT EXISTS(SELECT 1 FROM contact_limits WHERE sender=? AND fingerprint=? AND sent>?)').bind(id,sender,mark,now,sender,sender,now-600000,sender,mark,now-60000),
 db.prepare('INSERT INTO shipsite_contact_messages(id,path,payload,created_at) SELECT id,?,?,? FROM contact_limits WHERE id=?').bind('/contact/',JSON.stringify({name:String(data.name||'').slice(0,100),email,message}),new Date(now).toISOString(),id),
 db.prepare('SELECT sent FROM contact_limits WHERE sender=? AND fingerprint=? AND sent>?').bind(sender,mark,now-60000)]);
 return results[3].results.length?reply({ok:true}):fail('rate_limited',429);
}
async function events(db,{name,path,props},req,env){
 if(typeof name!=='string'||!/^(page_view|pageview|click|task_start|task_complete|task_error|cta_click|price_view|export|download|paywall_shown|first_paid_use|form_submit|tool_use)$/.test(name))return fail('invalid_event');
 const clean={};
 for(const [k,v] of Object.entries(props||{}))if(/^(retry|probe|test|operation|capability|tool|reason|code|error|offer|moment|variant|experiment|product|plan|where|format|target|action|tier|funnel|source|duration_ms)$/.test(k)&&(['number','boolean'].includes(typeof v)||typeof v==='string'&&/^[\w.:/-]{1,96}$/.test(v)))clean[k]=v;
 if(req.headers.get('x-shipsite-probe')==='1'||req.headers.has('x-shipsite-qa-visit'))clean.probe=1;
 if(name==='page_view'&&props?.entrance===true){
   clean.entrance=true;
   for(const key of ['referrer','utm_source','utm_medium','utm_campaign','utm_content']){
     if(key.startsWith('utm_')&&key!=='utm_source'&&!clean.utm_source)continue;
     if(key==='utm_content'&&!/^bl_[0-9a-f]{8}-[0-9a-f]{3}$/.test(props[key]))continue;
     const value=props[key];
     if(typeof value==='string'&&/^[a-z0-9._-]{1,120}$/i.test(value))clean[key]=value;
   }
 }
 const now=Date.now(), minute=Math.floor(now/60000);
 // Abuse protection is separate from event storage and expires every minute.
 const visitor=(env.SHIPSITE_ENVIRONMENT==='preview'&&req.headers.get('x-shipsite-qa-visit'))||req.headers.get('cf-connecting-ip')||'local';
 const bucket=await hash(`${minute}:${visitor}`);
 const id='evt_'+crypto.randomUUID().replaceAll('-','').slice(0,16);
 const page=typeof path==='string'&&/^\/(?:[a-z-]+\/)?$/.test(path)?path:'/';
 const results=await db.batch([
   db.prepare('DELETE FROM event_limits WHERE minute<?').bind(minute),
   db.prepare('INSERT INTO event_limits(bucket,minute,hits) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1').bind(bucket,minute),
   db.prepare('DELETE FROM shipsite_events WHERE occurred_at<?').bind(new Date(now-90*86400000).toISOString()),
   db.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) SELECT ?,?,?,?,?,? FROM event_limits WHERE bucket=? AND hits<=240').bind(id,name,page,JSON.stringify(clean),new Date(now).toISOString(),'',bucket)
 ]);
 if(!results[3].meta.changes)return fail('rate_limited',429);
 return reply({ok:true});
}
export async function api(req,env){
 const {pathname:path,origin}=new URL(req.url);
 // A privacy policy can redact Origin on a same-origin beacon. Fetch Metadata
 // still identifies the initiating site without exposing a referrer.
 const source=req.headers.get('Origin');
 const localBeacon=path==='/api/_site/events'&&source==='null'&&req.headers.get('Sec-Fetch-Site')==='same-origin';
 if(source!==null&&source!==origin&&!localBeacon)return fail('invalid_origin',403);
 if(path==='/api/conversion-proof'){
   if(req.method!=='GET')return fail('method_not_allowed',405);
   const now=Date.now();
   // Before the analytics migration runs there is no evidence to display.
   const eventsReady=await env.DB.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='shipsite_events'").first();
   if(!eventsReady)return reply({usage:null});
   const {count}=await env.DB.prepare(`SELECT COUNT(*) AS count FROM shipsite_events
     WHERE occurred_at BETWEEN ? AND ? AND name='task_complete' AND path='/'
     AND json_extract(props,'$.capability')='quarter-check'
     AND json_extract(props,'$.test') IS NULL AND json_extract(props,'$.probe') IS NULL`)
     .bind(new Date(now-7*86400000).toISOString(),new Date(now).toISOString()).first();
   return reply({usage:count});
 }
 if(path==='/api/_site/events'||path==='/api/_site/contact'){
 if(req.method!=='POST')return fail('method_not_allowed',405);
 if(Number(req.headers.get('content-length'))>16384)return fail('payload_too_large',413);
 const text=await req.text();if(text.length>16384)return fail('payload_too_large',413);
 let data;try{data=JSON.parse(text)}catch{return fail('invalid_message')}
 if(!data||typeof data!=='object')return fail('invalid_message');
 return path.endsWith('/events')?events(env.DB,data,req,env):contact(env.DB,req,data,env);
 }
 // Free-first launch: no identity, billing provider or authenticated records.
 const go=to=>Response.redirect(origin+to,302);
 if(path==='/api/auth/config')return reply({sign_in_ready:false});
 if(path==='/api/auth/me')return reply({user:null});
 if(path==='/api/auth/logout'&&req.method==='POST')return reply({ok:true});
 if(path==='/api/auth/google/callback'||path==='/api/auth/google/start'&&req.headers.get('Accept')?.includes('text/html'))return go('/?sign_in=google_auth_not_configured');
 if(path==='/api/auth/google/start')return fail('google_auth_not_configured',409);
 if(path==='/api/pay/status')return reply({keysBound:false,mode:env.SHIPSITE_ENVIRONMENT==='production'?'live':'test',project:env.SHIPSITE_PROJECT_ID,products:[]});
 if(path==='/api/pay/plan')return reply({tier:'free',limits:{active_checklists:1,saved_checklists:0,archive_uses_per_month:0,handoff_exports_per_month:0},used:{archive:0,handoff:0,saved:0},remaining:{archive:0,handoff:0,saved:0},reset_at:null,expires_at:null,order:null});
 if(path==='/api/pay/checkout'){
   const q=new URL(req.url).searchParams;
   const tier=q.get('tier')||q.get('plan');
   if(!/^(archive|handoff)(-y)?$/.test(tier))return go('/pricing/');
   return go('/api/auth/google/start?return_to='+encodeURIComponent(path+'?tier='+tier));
 }
 if(path==='/api/pay/portal')return go('/pricing/?portal=buyer_not_found');
 if(path==='/api/pay/return')return go('/?payment=order_unavailable');
 if(path==='/api/pay/webhook')return fail('waffo_not_connected',503);
 if(path.startsWith('/api/checklists'))return fail('sign_in_required',401);
 return fail('not_found',404);
}
