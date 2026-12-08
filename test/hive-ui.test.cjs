'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
test('a refresh preserves open, focused evidence for the same draft, but not for a new draft',async()=>{
 class Node{
  constructor(tag){this.tag=tag;this.dataset={};this.children=[];this.textContent='';this.open=false;}
  addEventListener(){}
  append(...children){this.children.push(...children);}
  replaceChildren(){this.children=[];}
  querySelectorAll(tag){return this.children.filter(n=>n.tag===tag);}
  querySelector(){return this;}
  get firstElementChild(){return this.children[0];}
  focus(){document.activeElement=this;}
 }
 const ids=new Map(),document={createElement:tag=>new Node(tag),getElementById:id=>{if(!ids.has(id))ids.set(id,new Node(id));return ids.get(id);},body:{classList:{toggle(){}}}};
 const stage=(label)=>({label,status:'done',output:label+' output'});
 let job={id:'draft-1',status:'running',stages:[stage('Writer')]},initial;
 const fetch=async()=>({ok:true,json:async()=>({enabled:true,canSubmit:true,job})});
 const src=fs.readFileSync(require.resolve('../public/hive.js'),'utf8').replace('hiveRefresh();setInterval(hiveRefresh,3200);','initial(hiveRefresh());');
 const refresh=vm.runInNewContext(src+'\nhiveRefresh',{document,fetch,AbortSignal,initial(p){initial=p;}});
 await initial;
 const list=ids.get('hive-output');
 list.children[0].open=true;list.children[0].firstElementChild.focus();
 job={...job,stages:[...job.stages,stage('Storyboard')]};
 await refresh();
 assert.equal(list.children.length,2);
 assert.equal(list.children[0].open,true);
 assert.equal(list.children[1].open,false);
 assert.equal(document.activeElement,list.children[0].firstElementChild);
 job={...job,id:'draft-2'};
 await refresh();
 assert.equal(list.children[0].open,false);
});
