'use strict';
const http=require('node:http'), fs=require('node:fs'), path=require('node:path'), {execFile}=require('node:child_process');
const ROOT=__dirname;
const {createHive,createPaseoStageRunner}=require('./hive.cjs');
const {createIdleDesk}=require('./idle.cjs');
const PORT=Number(process.env.OFFICE_PORT||3103), AIR_PORT=Number(process.env.OFFICE_AIR_PORT||3104);
const OWNER_HOST='127.0.0.1:'+PORT, AIR_BIND=process.env.OFFICE_AIR_BIND||'', AIR_CLIENT=process.env.OFFICE_AIR_CLIENT||'';
const PASEO=process.env.OFFICE_PASEO_BIN||path.join(process.env.HOME||'','.local/bin/paseo');
const PRODUCER=process.env.OFFICE_PRODUCER_ID||'';
const demo=process.env.OFFICE_DEMO==='1';
const workspace=process.env.OFFICE_DRAFT_WORKSPACE||'';
const hasHive=!demo&&/^wks_[a-f0-9]+$/.test(workspace);
const hive=createHive({runStage:createPaseoStageRunner({call,workspace,provider:process.env.OFFICE_DRAFT_PROVIDER||undefined,model:process.env.OFFICE_DRAFT_MODEL||undefined,mode:process.env.OFFICE_DRAFT_MODE||undefined}),dir:hasHive?path.join(ROOT,'.local'):null,enabled:hasHive});
const ROOMS=['drama','automation','stories'];
let roomNames={drama:'Drama Studio',automation:'Automation Lab',stories:'Stories Studio'};
if(process.env.OFFICE_ROOM_NAMES){
 const o=JSON.parse(process.env.OFFICE_ROOM_NAMES);
 for(const k of ROOMS)if(typeof o[k]==='string'&&o[k].trim())roomNames[k]=o[k].trim().slice(0,55);
}
const idleDesk=createIdleDesk({dir:hasHive?path.join(ROOT,'.local'):null,health:async()=>{const r=await fetch('http://127.0.0.1:5678/healthz',{signal:AbortSignal.timeout(1900),redirect:'error'});return r.ok&&((await r.json()).status==='ok');}});
const assets=new Map([['/', ['index.html','text/html']],['/office.js',['office.js','application/javascript']],['/navigation.js',['.ui/navigation.js','application/javascript']],['/navigation.css',['.ui/navigation.css','text/css']],['/office.css',['office.css','text/css']],['/hive.css',['hive.css','text/css']],['/desk.css',['desk.css','text/css']],['/desk.js',['desk.js','application/javascript']],['/theme.js',['theme.js','application/javascript']],['/building-art.js',['building-art.js','application/javascript']],['/hive.js',['hive.js','application/javascript']],['/approved-office-cast.png',['approved-office-cast.png','image/png']]]);
const clean=(x,n)=>String(x??'').replace(/[\x00-\x1f\x7f]/g,'').trim().slice(0,n);
const ip=(s)=>String(s||'').replace(/^::ffff:/,'');
const CHANNELS={drama:'drama',automation:'automation',stories:'stories'};
function sanitizeAgents(input){
 if(!Array.isArray(input))return [];
 const result=[];
 for(const a of input){
   if(!a||typeof a.id!=='string'||a.archivedAt||a.archived===true||a.status==='archived')continue;
   if(/(^|\/)(?:restricted|work)(?:\/|$)/i.test(a.cwd||''))continue;
   const room=CHANNELS[clean(a.labels?.office,30)];
   if(!ROOMS.includes(room))continue;
   const name=clean(a.name||a.title||a.labels?.role||'Agent',64);
   if(!name)continue;
   const status=['running','working','active','starting'].includes(a.status)?'working':['error','permission','needs_input','needs_approval','waiting_for_approval'].includes(a.status)?'needs input':a.status==='closed'?'closed':'idle';
   result.push({id:clean(a.id,64),name,room,status,role:clean(a.labels?.role,32)});
   if(result.length===36)break;
 }
 return result;
}
function mayView(readOnly,host,peer){
 if(readOnly)return Boolean(AIR_BIND&&AIR_CLIENT&&host===AIR_BIND+':'+AIR_PORT&&ip(peer)===AIR_CLIENT);
 return host===OWNER_HOST && ip(peer)==='127.0.0.1';
}
function mayAssign({origin,site,contentType,readOnly}){
 return !readOnly&&origin==='http://'+OWNER_HOST&&(!site||site==='same-origin')&&contentType==='application/json';
}
const json=(r,c,b)=>{r.writeHead(c,{'Content-Type':'application/json; charset=utf-8'});r.end(JSON.stringify(b));};
function call(args,timeout=8000){return new Promise((resolve,reject)=>execFile(PASEO,args,{cwd:ROOT,timeout,maxBuffer:2*1024*1024},(e,out)=>e?reject(e):resolve(out)));}
let state={agents:[],connection:'connecting'}, running=false, failed=0, dispatch=false, sentAt=0;
async function refresh(){
 if(running)return; running=true;
 try{
   if(demo){
     state={connection:'demo',agents:[{id:'d',name:'Director',room:'drama',status:'working',role:'director'},{id:'w',name:'Writer',room:'drama',status:'idle',role:'writer'},{id:'a',name:'Builder',room:'automation',status:'working',role:'builder'},{id:'p',name:'Producer',room:'stories',status:'idle',role:'producer'}]};
   }else {const parsed=JSON.parse(await call(['ls','-g','--json']));if(!Array.isArray(parsed))throw Error('unexpected Paseo response');state={connection:'live',agents:sanitizeAgents(parsed)}; if(hasHive){const anyWorking=parsed.some(a=>['queued','working','running','active','starting','permission','needs_input','needs_approval','waiting_for_approval'].includes(a?.status));idleDesk.check({live:true,anyWorking,jobRunning:hive.view(false).job?.status==='running'}).catch(()=>{});}}
   failed=0;
 }catch{failed++;state={connection:'offline',agents:failed<3?state.agents:[]}; if(hasHive)idleDesk.check({live:false,anyWorking:false,jobRunning:false}).catch(()=>{});}
 finally{running=false;}
}
function serve(readOnly){
 return http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; frame-ancestors 'none'; form-action 'none'; base-uri 'none'");
  const url=req.url||'';
  if(!mayView(readOnly,req.headers.host,req.socket.remoteAddress))return json(res,403,{error:'Office is private.'});
  if(req.method==='GET'&&assets.has(url)){
   const [name,mime]=assets.get(url);
   try{
    const handle=await fs.promises.open(path.join(ROOT,'public',name),'r');
    res.writeHead(200,{'Content-Type':mime.startsWith('image/')?mime:mime+'; charset=utf-8'});
    const stream=handle.createReadStream();stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);return;
   }catch{return json(res,404,{error:'Asset not found.'});}
  }
  if(req.method==='GET'&&url==='/api/office')return json(res,200,{...state,rooms:roomNames,canAssign:!readOnly&&!demo&&/^[0-9a-f-]{36}$/.test(PRODUCER)});
  if(req.method==='GET'&&url==='/api/desk')return json(res,200,{available:hasHive,canSubmit:!readOnly&&hasHive,standby:idleDesk.view(!readOnly),cards:hive.board(!readOnly)});
  if(req.method==='GET'&&url==='/api/hive')return json(res,200,{...hive.view(!readOnly),canSubmit:!readOnly&&hasHive});
  if(req.method==='POST'&&url==='/api/draft'){
   if(!mayAssign({origin:req.headers.origin,site:req.headers['sec-fetch-site'],contentType:req.headers['content-type'],readOnly}))return json(res,403,{error:'Use the task box on the host Mac.'});
   try{let raw='';for await(const c of req){raw+=c;if(Buffer.byteLength(raw)>8192)return json(res,413,{error:'Brief is too long.'});}
    let params;try{params=JSON.parse(raw);}catch{return json(res,400,{error:'Invalid JSON.'});}
    const brief=params?.template!==undefined?idleDesk.briefFor(params.template):params?.brief;
    if(params?.template!==undefined&&typeof brief!=='string')return json(res,400,{error:'This standby card is a check, not an agent brief.'});
    return json(res,202,hive.submit(brief));
   }catch(e){return json(res,e.status||503,{error:e.status?e.message:'Could not queue this draft.'});}
  }
  if(req.method!=='POST'||url!=='/api/assign')return json(res,404,{error:'Not found.'});
  if(!mayAssign({origin:req.headers.origin,site:req.headers['sec-fetch-site'],contentType:req.headers['content-type'],readOnly}))return json(res,403,{error:'Use the task box on the host Mac.'});
  if(demo||!/^[0-9a-f-]{36}$/.test(PRODUCER))return json(res,503,{error:'No Producer is configured.'});
  if(dispatch||Date.now()-sentAt<2000)return json(res,429,{error:'Wait before sending another brief.'});
  try{
   let s='';for await(const c of req){s+=c;if(Buffer.byteLength(s)>8192)return json(res,413,{error:'Brief is too long.'});}
   let o;try{o=JSON.parse(s);}catch{return json(res,400,{error:'Invalid JSON.'});}
   if(typeof o.brief!=='string'||o.brief.trim().length<4||o.brief.trim().length>1200)return json(res,400,{error:'Enter 4–1200 characters.'});
   if(dispatch||Date.now()-sentAt<2000)return json(res,429,{error:'Wait before sending another brief.'});
   dispatch=true;
   try{
    const prompt='Intake only. Summarize the following story brief in one short line and acknowledge receipt. Do not start production, write the full story, read or change files, open tools, contact anyone, render or publish. Brief: '+o.brief.trim();
    const answer=JSON.parse(await call(['send',PRODUCER,'--prompt',prompt,'--behavior','queue','--no-wait','--json']));
    if(answer.error)throw Error('Paseo rejected task');
    sentAt=Date.now();return json(res,202,{accepted:true});
   } finally{dispatch=false;}
  }catch{return json(res,503,{error:'Paseo did not confirm receipt. Check the Producer chat before retrying.'});}
 });
}
if(require.main===module){
 refresh();setInterval(refresh,4000).unref();
 serve(false).listen(PORT,'127.0.0.1',()=>console.log('Owner office listening on loopback port '+PORT));
 if(AIR_BIND&&AIR_CLIENT)serve(true).listen(AIR_PORT,AIR_BIND,()=>console.log('IP-restricted read-only viewer listening on '+AIR_PORT));
}
module.exports={sanitizeAgents,mayView,mayAssign};
