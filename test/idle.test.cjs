'use strict';
const t=require('node:test'),a=require('node:assert/strict');
const {createIdleDesk}=require('../idle.cjs');
const {createHive}=require('../hive.cjs');
t('idle desk waits for a truly idle interval, checks once and stays private',async()=>{
 let now=Date.parse('2026-12-08T08:00:00Z'),checks=0;
 const desk=createIdleDesk({now:()=>now,idleMs:1000,health:async()=>{checks++;return true;}});
 a.equal(await desk.check({live:true,anyWorking:true,jobRunning:false}),false);
 a.equal(await desk.check({live:true,anyWorking:false,jobRunning:false}),false);
 now+=1000;
 a.equal(await desk.check({live:true,anyWorking:false,jobRunning:true}),false);
 a.equal(await desk.check({live:true,anyWorking:false,jobRunning:false}),false);
 now+=1000;
 a.equal(await desk.check({live:true,anyWorking:false,jobRunning:false}),true);
 a.equal(await desk.check({live:true,anyWorking:false,jobRunning:false}),false);
 a.equal(checks,1);
 a.match(JSON.stringify(desk.view(true)),/answered its local health check/);
 a.doesNotMatch(JSON.stringify(desk.view(false)),/answered its local health check|Original private Studio/);
 a.equal(desk.briefFor('health'),null);a.match(desk.briefFor('pitch'),/In this town/);
});
t('history does not expose briefs or outputs to read-only clients',async()=>{
 const h=createHive({runStage:async ({stage})=>({text:stage.role==='qa'?'PASS: owner should still review':'A private test stage reply.'})});
 h.submit('Private material');await h.wait();
 a.equal(h.board(true)[0].brief,'Private material');a.equal(h.board(true)[0].stages.length,3);
 a.doesNotMatch(JSON.stringify(h.board(false)),/Private material|private test stage/);
});
