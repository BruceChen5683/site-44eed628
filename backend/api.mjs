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
async function events(db,{name,path,props}){
 if(typeof name!=='string'||!/^(page_view|pageview|click|task_start|task_complete|task_error|cta_click|price_view|export|download|paywall_shown|first_paid_use|form_submit|tool_use)$/.test(name))return fail('invalid_event');
 const clean={};
 for(const [k,v] of Object.entries(props||{}))if(/^(retry|probe|test|operation|capability|tool|reason|code|error|offer|moment|variant|experiment|product|plan|where|format|target|action|tier|funnel|source|duration_ms)$/.test(k)&&(['number','boolean'].includes(typeof v)||typeof v==='string'&&/^[\w.:/-]{1,96}$/.test(v)))clean[k]=v;
 await db.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),name,typeof path==='string'&&/^\/(?:[a-z-]+\/)?$/.test(path)?path:'/',JSON.stringify(clean),new Date().toISOString(),'').run();
 return reply({ok:true});
}
export async function api(req,env){
 const {pathname:path,origin}=new URL(req.url);
 if(req.headers.has('Origin')&&req.headers.get('Origin')!==origin)return fail('invalid_origin',403);
 if(path==='/api/_site/events'||path==='/api/_site/contact'){
 if(req.method!=='POST')return fail('method_not_allowed',405);
 if(Number(req.headers.get('content-length'))>16384)return fail('payload_too_large',413);
 const text=await req.text();if(text.length>16384)return fail('payload_too_large',413);
 let data;try{data=JSON.parse(text)}catch{return fail('invalid_message')}
 if(!data||typeof data!=='object')return fail('invalid_message');
 return path.endsWith('/events')?events(env.DB,data):contact(env.DB,req,data,env);
 }
 // Free-first launch: no identity, billing provider or authenticated records.
 if(path==='/api/auth/config')return reply({enabled:false,google:false});
 if(path==='/api/auth/me')return reply({user:null,authenticated:false,plan:'free'});
 if(path==='/api/auth/logout'&&req.method==='POST')return reply({ok:true});
 if(path==='/api/pay/status')return reply({keysBound:false,mode:env.SHIPSITE_ENVIRONMENT==='production'?'live':'test',project:env.SHIPSITE_PROJECT_ID,products:[]});
 if(path==='/api/pay/plan')return reply({plan:'free',active:false});
 if(/^\/api\/(auth\/google\/(start|callback)|pay\/(portal|return|checkout))$/.test(path))return req.headers.get('Accept')?.includes('text/html')?Response.redirect(origin+'/pricing/',303):fail('api_key_missing',503);
 if(path==='/api/pay/webhook')return fail('api_key_missing',503);
 if(path.startsWith('/api/checklists'))return fail('unauthorized',401);
 return fail('not_found',404);
}
