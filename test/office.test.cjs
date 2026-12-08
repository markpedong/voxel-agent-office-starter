'use strict';
const assert=require('node:assert/strict'), test=require('node:test');
process.env.OFFICE_AIR_BIND='192.0.2.2';process.env.OFFICE_AIR_CLIENT='192.0.2.3';
const {sanitizeAgents,mayView,mayAssign}=require('../server.cjs');
test('only labeled, unprotected agents appear; private fields stay private',()=>{
 const a={id:'one',name:'Test',cwd:'/home/MAIN/Test',labels:{office:'stories',role:'producer'},status:'running',secret:'do not emit'};
 const r=sanitizeAgents([a,{...a,id:'two',cwd:'/home/WORK/any'},{...a,id:'three',cwd:'/home/x/restricted'},{...a,id:'four',labels:{}},{...a,id:'five',archivedAt:'date'}]);
 assert.deepEqual(r,[{id:'one',name:'Test',room:'stories',status:'working',role:'producer'}]);});
test('host and exact peer required for LAN view',()=>{
 assert.equal(mayView(true,'192.0.2.2:3104','::ffff:192.0.2.3'),true);
 assert.equal(mayView(true,'192.0.2.2:3104','192.0.2.4'),false);
 assert.equal(mayView(true,'evil.test','192.0.2.3'),false);
 assert.equal(mayView(false,'127.0.0.1:3103','127.0.0.1'),true);
 assert.equal(mayView(false,'localhost:3103','127.0.0.1'),false);});
test('assignment needs same-origin host Mac and JSON; LAN cannot dispatch',()=>{
 const q={origin:'http://127.0.0.1:3103',site:'same-origin',contentType:'application/json',readOnly:false};
 assert.equal(mayAssign(q),true);assert.equal(mayAssign({...q,readOnly:true}),false);
 assert.equal(mayAssign({...q,origin:'https://evil.test'}),false);
 assert.equal(mayAssign({...q,contentType:'text/plain'}),false);});
