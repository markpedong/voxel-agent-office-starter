'use strict';
const section=document.getElementById('hive'),form2=document.getElementById('draft-form'),receipt2=document.getElementById('draft-receipt'),hstatus=document.getElementById('hive-state'),flow=document.getElementById('hive-flow'),outputs=document.getElementById('hive-output'),input2=document.getElementById('draft-brief');
let summary='',lastState='',renderedJob=null,submitting=false,polling=false;
async function hiveRefresh(){
 if(polling)return;polling=true;
 try{
  const res=await fetch('/api/hive',{signal:AbortSignal.timeout(4500)});if(!res.ok)return;const data=await res.json();
  section.hidden=!data.enabled;document.body.classList.toggle('hive-enabled',Boolean(data.enabled));if(!data.enabled)return;
  form2.hidden=!data.canSubmit;const j=data.job;
  hstatus.textContent=j?j.status:'No drafts submitted';
  form2.querySelector('button').disabled=submitting||j?.status==='running';
  if(j?.status!=='running'&&lastState==='running'&&receipt2.textContent.startsWith('Draft queued'))receipt2.textContent='Draft '+j.status+'.';
  lastState=j?.status??'';
  const hash=JSON.stringify(j);if(hash===summary)return;summary=hash;
  const sameDraft=renderedJob===j?.id, opened=new Set();
  let focused=null;
  if(sameDraft)for(const d of outputs.querySelectorAll('details')){
   if(d.open)opened.add(d.dataset.stage);
   if(document.activeElement===d.firstElementChild)focused=d.dataset.stage;
  }
  renderedJob=j?.id;
  flow.replaceChildren();outputs.replaceChildren();
  for(const s of j?.stages??[{label:'Writer',status:'waiting'},{label:'Storyboard',status:'waiting'},{label:'QA',status:'waiting'}]){
   const p=document.createElement('li');p.className=s.status;p.textContent=s.label+' · '+s.status;flow.append(p);
   if(s.output){const details=document.createElement('details');const sum=document.createElement('summary');sum.textContent=s.label+' output';const pre=document.createElement('pre');pre.textContent=s.output;details.dataset.stage=s.label;details.open=opened.has(s.label);details.append(sum,pre);outputs.append(details);if(focused===s.label)sum.focus({preventScroll:true});}
  }
  if(j?.error){const p=document.createElement('p');p.className='hive-error';p.textContent=j.error;outputs.append(p);}
 }catch{/* current state remains visible until the next poll */}
 finally{polling=false;}
}
form2.addEventListener('submit',async e=>{
 e.preventDefault();if(submitting)return;submitting=true;const button=form2.querySelector('button');button.disabled=true;receipt2.textContent='Queueing draft…';
 try{const r=await fetch('/api/draft',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({brief:input2.value})});const x=await r.json();receipt2.textContent=x.id?'Draft queued. Follow each stage above.':x.error;if(x.id)form2.reset();}
 catch{receipt2.textContent='Receipt unconfirmed. Check the status before retrying.';}
 finally{submitting=false;await hiveRefresh();}
});
hiveRefresh();setInterval(hiveRefresh,3200);
