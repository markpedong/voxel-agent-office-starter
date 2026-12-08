(() => {
'use strict';
const desk=document.getElementById('desk'), board=document.getElementById('desk-board'), filter=document.getElementById('desk-filter'), responseText=document.getElementById('desk-receipt');
let last=null, hash='', submitting=false;const opened=new Set();
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
const groups=[['queue','Standby'],['doing','In progress'],['review','Needs review'],['done','Ready']];
function bucket(s){return s==='running'?'doing':s==='ready for review'?'done':'review';}
function cardDetails(card,idx){
 const d=el('details','desk-card'),key=card.id||String(idx);
 d.open=opened.has(key);d.addEventListener('toggle',()=>d.open?opened.add(key):opened.delete(key));
 const sum=el('summary',null,card.brief?card.brief.slice(0,110):'Studio draft');d.append(sum,el('span','desk-state',card.status));
 const path=el('div','desk-stages');for(const s of card.stages||[])path.append(el('span',null,s.label+' · '+s.status));d.append(path);
 if(card.error)d.append(el('p','desk-error',card.error));
 if(card.brief)d.append(el('p','desk-text',card.brief));
 for(const s of card.stages||[])if(s.output){const part=el('section','desk-handoff');part.append(el('strong',null,s.label),el('pre',null,s.output));d.append(part);}
 return d;
}
function standbyCard(item,data){
 const prepared=data.standby.result?.items?.find(x=>x.id===item.id);
 const c=el('article','desk-card');c.append(el('strong',null,item.title),el('span','desk-state',item.owner+(prepared?' · prepared':' · standby')));
 if(prepared)c.append(el('p','desk-text',prepared.text));
 if(item.id==='pitch'&&data.canSubmit){
  const btn=el('button','desk-run','Run one draft');btn.type='button';btn.disabled=submitting||data.cards.some(c=>c.status==='running');btn.addEventListener('click',runStandby);c.append(btn);
 }
 return c;
}
function paint(data){
 if(!data)return;desk.hidden=!data.available;if(!data.available)return;
 filter.disabled=false;const query=filter.value.trim().toLowerCase();
 board.replaceChildren();
 for(const [key,title] of groups){
  const col=el('section','desk-column');col.setAttribute('aria-label',title);col.append(el('h3',null,title));
  const items=key==='queue'?data.standby.items:data.cards.filter(x=>bucket(x.status)===key);
  let count=0;
  for(const row of items){
   const tokens=[row.title,row.owner,row.brief,row.status,...(row.stages||[]).map(s=>s.label)].filter(Boolean).join(' ').toLowerCase();
   if(query&&!tokens.includes(query))continue;
   col.append(key==='queue'?standbyCard(row,data):cardDetails(row,count));count++;
  }
  if(!count)col.append(el('p','desk-empty','Nothing here.'));
  board.append(col);
 }
}
async function loadDesk(force=false){
 try{const r=await fetch('/api/desk');if(!r.ok)return;const data=await r.json();const key=JSON.stringify(data);if(!force&&hash===key)return;last=data;hash=key;paint(last);}catch{/* Keep the latest known board. */}
}
async function runStandby(){
 if(submitting)return;submitting=true;paint(last);responseText.textContent='Queueing the private practice draft…';
 try{
  const r=await fetch('/api/draft',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({template:'pitch'})});
  const j=await r.json();responseText.textContent=j.id?'Queued. Follow its handoffs under In progress.':j.error;
 }catch{responseText.textContent='Receipt unconfirmed. Check the board before retrying.';}
 finally{submitting=false;await loadDesk(true);paint(last);}
}
filter.addEventListener('input',()=>paint(last));
loadDesk();setInterval(loadDesk,4200);
})();
