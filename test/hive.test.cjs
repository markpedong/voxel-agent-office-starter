'use strict';
const assert=require('node:assert/strict'), test=require('node:test');
const {createHive,createPaseoStageRunner}=require('../hive.cjs');
test('serial handoffs pass previous outputs and expose only progress to LAN',async()=>{
 const seen=[];const h=createHive({runStage:async x=>{seen.push(x);return {text:x.stage.role==='qa'?'PASS: ready for human review':'Usable draft for '+x.stage.role};}});
 h.submit('A private original premise');assert.throws(()=>h.submit('Another concept'),{status:409});await h.wait();
 assert.deepEqual(seen.map(x=>x.stage.role),['writer','storyboard','qa']);
 assert.deepEqual(seen.map(x=>x.previous.length),[0,1,2]);assert.equal(h.view(true).job.status,'ready for review');
 const lan=JSON.stringify(h.view(false));assert(!lan.includes('private original')&&!lan.includes('Usable draft'));
});
test('a failure stops pending stages and keeps only a review receipt',async()=>{
 const seen=[];const h=createHive({runStage:async x=>{seen.push(x.stage.role);throw Error('timeout');}});
 h.submit('A private original premise');await h.wait();
 assert.deepEqual(seen,['writer']);assert.equal(h.view(true).job.status,'needs review');
 assert.deepEqual(h.view(true).job.stages.map(x=>x.status),['failed','waiting','waiting']);
});
test('Paseo adapter passes locked workspace and accepts only a completed assistant reply',async()=>{
 const calls=[], agentId='11111111-1111-1111-1111-111111111111';
 const run=createPaseoStageRunner({workspace:'wks_aaaa',call:async(args)=>{calls.push(args);return JSON.stringify(args[0]==='run'?{agentId}:args[0]==='wait'?{status:'idle'}:[{type:'assistant_message',text:'PASS: an original draft'}]);}});
 const r=await run({stage:{label:'Writer',role:'writer',limit:80,task:'Plan only.'},brief:'A short fictional brief',previous:[],jobId:'test-job'});
 assert.equal(r.agentId,agentId);assert.equal(r.text,'PASS: an original draft');assert(calls[0].includes('wks_aaaa'));assert(calls[0].includes('office=stories'));assert(!calls[0].includes('full-access'));
});
test('a QA provider failure preserves the draft and requires human review',async()=>{
 const h=createHive({runStage:async ({stage})=>{
  if(stage.role==='qa')throw Error('QA unavailable');
  return {text:stage.role==='writer'?'In this town, doors remember a promise.':'In this town, 0:00–2:00, a placeholder draft.'};
 }});
 h.submit('An original story topic');await h.wait();
 const j=h.view(true).job;
 assert.equal(j.status,'needs review');
 assert.equal(j.stages[2].status,'manual review');
 assert.match(j.stages[2].output,/QA agent did not finish/);
 assert.match(j.stages[2].output,/Required opening: present/);
 assert.match(j.stages[2].output,/not verified/);
});
test('alternate Paseo providers use their own defaults unless overridden',async()=>{
 const seen=[], agentId='11111111-1111-1111-1111-111111111111';
 const call=async(args)=>{seen.push(args);return JSON.stringify(args[0]==='run'?{agentId}:args[0]==='wait'?{status:'idle'}:[{type:'assistant_message',text:'A completed draft.'}]);};
 const input={stage:{label:'Writer',role:'writer',limit:55,task:'Draft only.'},brief:'An original fable',previous:[],jobId:'test-alt'};
 await createPaseoStageRunner({workspace:'wks_abcd',provider:'claude',call})(input);
 assert.equal(seen[0][seen[0].indexOf('--provider')+1],'claude');
 assert.equal(seen[0].includes('--model'),false);
 assert.equal(seen[0].includes('--mode'),false);
 await createPaseoStageRunner({workspace:'wks_abcd',provider:'opencode',model:'example/model',mode:'plan',call})(input);
 assert.deepEqual(seen[3].slice(2,8),['--provider','opencode','--model','example/model','--mode','plan']);
});
