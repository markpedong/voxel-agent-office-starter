'use strict';
(() => {
 const root=document.documentElement, media=window.matchMedia('(prefers-color-scheme: dark)');
 const key='voxel-office-theme';
 let button, override=null;
 try {
  const saved=localStorage.getItem(key);
  if(saved==='light'||saved==='dark')override=saved;
 } catch {}
 function apply(){
  const mode=override??(media.matches?'dark':'light');
  root.dataset.theme=mode;
  if(button){
   button.setAttribute('aria-pressed',String(mode==='dark'));
   button.setAttribute('title',mode==='dark'?'Switch to light mode':'Switch to dark mode');
  }
 }
 function bind(){
  button=document.getElementById('theme-toggle');
  apply();
  button?.addEventListener('click',()=>{
   override=root.dataset.theme==='dark'?'light':'dark';
   try{localStorage.setItem(key,override);}catch{}
   apply();
  });
 }
 apply();media.addEventListener?.('change',apply);
 window.addEventListener('storage',event=>{
  if(event.key!==key&&event.key!==null)return;
  override=event.newValue==='dark'||event.newValue==='light'?event.newValue:null;
  apply();
 });
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});
 else bind();
})();
