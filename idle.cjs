'use strict';
const fs=require('node:fs'),path=require('node:path');
const topics=[
 'A museum intern finds that an exhibit label describes a tool nobody has invented.',
 'Two neighbors build very different kites for the same wind festival.',
 'A bike repair apprentice fixes a bell and discovers which bridge it came from.',
 'A librarian creates a map to the quietest sunny bench in the neighborhood.',
 'An aquarium volunteer finds a set of postcards in an old display cabinet.',
 'A costume designer must make three outfits from a single bolt of cloth.',
 'A village choir learns to perform a song without agreeing on the melody.',
];
function standbyTemplate(key,day=''){
 let index=[...day].reduce((n,s)=>n+s.charCodeAt(0),0)%topics.length;
 const t={
  pitch:{id:'pitch',title:'Prepare an Studio pitch',owner:'Writer',brief:'Original private Studio pitch. '+topics[index]+' Use three purposeful characters, one physical clue and a warm twist. Open with exactly “In this town”. No rendering or publishing.'},
  qc:{id:'qc',title:'Prepare a production QA checklist',owner:'Continuity',note:'Private checklist: check voice-to-mouth sync; verify age and tone fit the face; keep lighting direction consistent; confirm cuts serve the moment; flag dead air and visible continuity errors. No project files edited.'},
  health:{id:'health',title:'Check n8n readiness',owner:'Automation',note:'Read the local n8n health status only. No workflows will run, restart, or publish.'},
 };
 return key?t[key]??null:Object.values(t);
}
const utcDay=(now)=>new Intl.DateTimeFormat('en-CA',{timeZone:'UTC',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
function createIdleDesk({dir=null,now=()=>Date.now(),health=async()=>null,idleMs=30000}={}){
 let result=null,idleAt=null,busy=false;
 const filename=dir?path.join(dir,'idle-desk.json'):null;
 if(filename)try{result=JSON.parse(fs.readFileSync(filename,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
 function view(owner){
  const state={lastPreparedAt:result?.at??null,items:standbyTemplate(null,utcDay(now())).map(({id,title,owner})=>({id,title,owner}))};
  return owner?{...state,result}:state;
 }
 async function check({live,anyWorking,jobRunning}){
  const time=now();if(!live||anyWorking||jobRunning){idleAt=null;return false;}
  if(idleAt===null)idleAt=time;
  const day=utcDay(time);if(busy||time-idleAt<idleMs||result?.day===day)return false;
  busy=true;
  try{
   let alive=null;try{alive=await health();}catch{alive=null;}
   const drafted=standbyTemplate(null,day);
   result={day,at:new Date(time).toISOString(),items:drafted.map(({id,title,owner,brief,note})=>({id,title,owner,text:id==='health'?(alive===true?'n8n answered its local health check. No workflows were run.':'n8n did not answer its local health check. No changes were made.'):(note??brief)}))};
   if(filename){const dest=filename+'.tmp';fs.writeFileSync(dest,JSON.stringify(result,null,2)+'\n',{mode:0o600});fs.renameSync(dest,filename);}
   return true;
  }finally{busy=false;}
 }
 return {check,view,briefFor:key=>standbyTemplate(key,utcDay(now()))?.brief??null};
}
module.exports={createIdleDesk,standbyTemplate};
