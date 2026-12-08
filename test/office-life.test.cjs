'use strict';
const assert=require('node:assert/strict'), test=require('node:test');
const vm=require('node:vm'), fs=require('node:fs');
const source=fs.readFileSync(require.resolve('../public/office.js'),'utf8');
const start=source.indexOf('const crew='), end=source.indexOf('const approvedFrames=');
const geometry=source.slice(source.indexOf('const interiorWalls='),source.indexOf('function furniture()'));
const {lifeSnapshot,lifeDuration,scenes,facing,crew,support,solidFloor,segmentHits,castFeet,blockedRoutes}=vm.runInNewContext(
 "const colors={}; const desk=()=>{},seat=desk,fileCab=desk,plant=desk,printer=desk,conference=desk,register=desk,cooler=desk,couch=desk;"+
 geometry+source.slice(start,end)+'\n({lifeSnapshot,lifeDuration,scenes,facing,crew,support,solidFloor,segmentHits,castFeet,blockedRoutes})'
);
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
test('walks face the direction of travel, and decisions never teleport the cast',()=>{
 let previous=lifeSnapshot(0);
 for(let ms=50;ms<=lifeDuration*3;ms+=50){
  const actors=lifeSnapshot(ms);
  assert.equal(new Set(actors.map(a=>a.name)).size,3);
  actors.forEach((a,i)=>{
   const before=previous[i], shift=distance(before.pos,a.pos);
   assert.ok(shift<.075,`${a.name} jumped at ${ms}: ${shift}`);
   if(a.walk&&before.walk&&a.face===before.face&&Math.abs((a.pos[1]-a.pos[0])-(before.pos[1]-before.pos[0]))>.005)
    assert.equal(a.face,facing(before.pos,a.pos));
  });
  previous=actors;
 }
});
test('conversation partners stop, face each other and take turns with no repeated exchanges for a full rotation',()=>{
 const openings=new Set();
 for(let n=0;n<18;n++){
  const scene=scenes[n%scenes.length], start=n*lifeDuration+scene.chat;
  const [left,right]=scene.pair;
  const first=lifeSnapshot(start+700), pause=lifeSnapshot(start+2700), reply=lifeSnapshot(start+3400), last=lifeSnapshot(start+7000);
  assert.equal(first[left].face,1);assert.equal(first[right].face,-1);
  assert.equal(first[left].walk,false);assert.equal(first[right].walk,false);
  assert.equal(distance(first[left].pos,last[left].pos),0);assert.equal(distance(first[right].pos,last[right].pos),0);
  assert.ok(first[left].line);assert.ok(reply[right].line);assert.ok(last[left].line);
  assert.ok(pause.every(a=>!a.line));
  assert.ok([first,reply,last].every(actors=>actors.filter(a=>a.line).length===1));
  openings.add(first[left].line);
 }
 assert.equal(openings.size,18);
});
test('reduced motion preserves stationary duties with no automatic chatter',()=>{
 for(const offset of [0,5,17])assert.ok(lifeSnapshot(17000,offset,true).every(a=>!a.walk&&!a.line&&distance(a.pos,a.home)===0));
});

test('solid object footprints stop crossings, including diagonals through a corner',()=>{
 const wall=[1,1,.16,3];
 assert.equal(segmentHits([0,2],[3,2],wall),true);
 assert.equal(segmentHits([.7,.7],[2,1.1],wall),true);
 assert.equal(segmentHits([.7,.6],[2,.6],wall),false);
 assert.equal(segmentHits([2,0],[2,5],wall),false);
 const routes=[...scenes.flatMap(s=>s.routes),...crew.map(a=>a.errandRoute)];
 assert.equal(blockedRoutes,false);
 for(const route of routes)for(const {from,to} of route.legs){
  for(const obstacle of solidFloor)assert.equal(segmentHits(castFeet(from),castFeet(to),obstacle),false);
  for(const actor of support){
   const [x,y]=castFeet(actor.pos);
   assert.equal(segmentHits(castFeet(from),castFeet(to),[x-.1,y-.1,.2,.2]),false);
  }
 }
});
test('all six staff start at clear workstations and four have a typing pose',()=>{
 const all=[...lifeSnapshot(0,0,true),...support];
 assert.equal(new Set(all.map(a=>a.name)).size,6);
 assert.equal(all.filter(a=>a.pose==='typing').length,4);
 for(const actor of all)for(const obstacle of solidFloor)
  assert.equal(segmentHits(castFeet(actor.pos),castFeet(actor.pos),obstacle),false,actor.name);
});

test('conversations happen at a desk, printer, or meeting table rather than a fixed midpoint',()=>{
 assert.equal(new Set(scenes.map(s=>s.place)).size,3);
 assert.equal(new Set(scenes.flatMap(s=>s.spots.map(p=>p.join(',')))).size,6);
 assert.deepEqual(Array.from(scenes[2].spots[1]),Array.from(crew[2].home));
});
