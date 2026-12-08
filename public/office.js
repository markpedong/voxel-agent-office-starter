'use strict';
const cv=document.getElementById('map');
let cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;
const colors={drama:'#b8545b',automation:'#3e9d87',stories:'#b26c8e'};
const floors=[['#ce8643','#eea653','#f6b85b'],['#75a344','#8fba50','#a8ce63'],['#cd8a51','#da9d5d','#f0b973']];
const skin=['#ecad83','#a7644f','#d98b69','#f4c490'],shoes=['#242639','#313145','#37314b'];
const roles={drama:'Camera, scripts and edits',automation:'Workflows and handoffs',stories:'Original short stories'};
let agents=[], now=0, enabled=false;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const P=(x,y,z)=>[Math.round(330+(y-x)*16),Math.round(52+(x+y)*8-z*15)];
const pos=(x,y,z)=>P(x,y,z).map((v,i)=>Math.round(v));
function shape(a,color){
 cx.fillStyle=color;cx.beginPath();cx.moveTo(a[0][0],a[0][1]);
 for(let i=1;i<a.length;i++)cx.lineTo(a[i][0],a[i][1]);
 cx.closePath();cx.fill();
}
function box(x,y,z,w,d,h,t,l,r,outline=true){
 const a=pos(x,y,z+h),b=pos(x+w,y,z+h),c=pos(x+w,y+d,z+h),e=pos(x,y+d,z+h);
 const q=pos(x+w,y+d,z), u=pos(x,y+d,z), v=pos(x+w,y,z);
 shape([e,c,q,u],l);
 shape([b,c,q,v],r);
 shape([a,b,c,e],t);
 if(outline&&h>=.13&&w>=.12&&d>=.10){
  edge([u,q,v],'#542e3c');edge([c,q],'#653b3b');edge([a,b,c,e,a],'#704338');
  if(w>.5&&d>.24){edge([pos(x+.06,y+.04,z+h),pos(x+w-.07,y+.04,z+h)],'#ffe294');}
 }
}
function edge(points,color){for(let i=1;i<points.length;i++){let [a,b]=points[i-1],[x,y]=points[i],dx=Math.abs(x-a),dy=-Math.abs(y-b),sx=a<x?1:-1,sy=b<y?1:-1,err=dx+dy;for(;;){rect(a,b,1,1,color);if(a===x&&b===y)break;const t=err*2;if(t>=dy){err+=dy;a+=sx;}if(t<=dx){err+=dx;b+=sy;}}}}
function flat(x,y,z,w,d,color){shape([pos(x,y,z),pos(x+w,y,z),pos(x+w,y+d,z),pos(x,y+d,z)],color);}
function rect(x,y,w,h,color){cx.fillStyle=color;cx.fillRect(Math.round(x),Math.round(y),w,h);}
const stack=[];
function icon(x,y,z,small,palette){
 const [a,b]=P(x,y,z), p=small?2:3;
 rect(a-p,b-p,p*2,p*2,palette);rect(a-p*2,b,p*4,p,'#1c2533');
}
function monitor(x,y,z,c,i){
 box(x+.14,y+.04,z,.24,.19,.09,'#73717d','#4c495d','#393951');
 box(x+.23,y+.11,z+.07,.064,.067,.19,'#56546d','#49475d','#333850');
 box(x,y,z+.24,.54,.115,.34,'#514768','#27354b','#38364d');
 const m=P(x+.25,y+.118,z+.39);
 rect(m[0]-3,m[1]-2,7,4,'#314762');
 if(i%2===0){rect(m[0]-3,m[1]-2,7,1,c);rect(m[0]-2,m[1],5,1,'#e8d28e');rect(m[0]-2,m[1]+2,3,1,'#79c8a3');}
 else{rect(m[0]-3,m[1]-1,2,2,c);rect(m[0],m[1]+1,4,1,'#dfa873');rect(m[0]+2,m[1]-2,2,2,'#a7d2bd');}
 rect(m[0]+2,m[1]+3,1,1,'#bcd499');
}
function deskFolder(x,y,z,c){
 box(x,y,z,.34,.22,.046,c,'#a67859','#7f5f55');
 box(x+.025,y+.021,z+.046,.26,.16,.018,'#fff0c3','#bd9c75','#a98967');
 box(x+.035,y+.02,z+.066,.10,.18,.024,c,'#ba8764','#92705b');
}
function mug(x,y,z,c){
 box(x,y,z,.16,.17,.16,c,'#aa7366','#80575d');
 flat(x+.032,y+.031,z+.163,.103,.106,'#613f42');
 const p=P(x+.14,y+.09,z+.10);rect(p[0]-1,p[1]-2,3,3,c);rect(p[0],p[1]-1,1,1,'#806262');
}
function desk(x,y,c,wide=false){
 const w=wide?2.05:1.62;
 box(x+.08,y+.1,0,.15,.14,1.04,'#675577','#372d45','#45354b');
 box(x+w-.23,y+.1,0,.15,.14,1.04,'#675577','#372d45','#45354b');
 box(x+.08,y+.71,0,.15,.14,1.04,'#675577','#372d45','#45354b');
 box(x+w-.23,y+.71,0,.15,.14,1.04,'#675577','#372d45','#45354b');
 box(x,y,.87,w,.93,.14,'#d6ad76','#946443','#6e503d');
 flat(x+.05,y+.18,1.014,w-.10,.019,'#b57c50');flat(x+.06,y+.72,1.014,w-.12,.02,'#e9c08a');
 monitor(x+.24,y+.17,1.015,c,0);
 if(wide)monitor(x+.9,y+.2,1.015,c,1);
 box(x+.52,y+.58,1.01,.55,.15,.04,'#ead8ad','#ad997f','#876f5d');
 for(let i=0;i<5;i++)flat(x+.56+i*.083,y+.627,1.054,.042,.041,'#80748a');
 box(x+1.15,y+.59,1.01,.11,.12,.055,'#867589','#604f66','#554657');
 if(wide){
  mug(x+1.66,y+.5,1.01,'#fff0a6');
  deskFolder(x+1.50,y+.15,1.01,'#b0cf92');
  deskFolder(x+.08,y+.57,1.01,'#f2c480');
 }else deskFolder(x+1.08,y+.16,1.01,'#cd9aab');
}
function seat(x,y,c){
 box(x,y,0,.48,.48,.44,'#77738d','#40364d','#363043');
 box(x-.02,y-.02,.40,.54,.54,.15,c,'#635074','#473c65');
 box(x-.02,y-.02,.51,.54,.13,.47,c,'#635074','#473c65');
}
function plant(x,y){
 box(x,y,0,.44,.43,.36,'#cc8763','#a4634f','#704a40');box(x+.1,y+.05,.33,.26,.26,.55,'#8fa66c','#4f815f','#3d6555');
 box(x-.03,y+.08,.61,.23,.22,.21,'#bec989','#759863','#507651');box(x+.20,y+.11,.74,.24,.25,.19,'#9db476','#608454','#496b56');
}
function person(x,y,index,role,activity){
 let n=index%4, c=['#f6b333','#34c7a0','#a66de2','#fc687d'][n], dc=['#bc7225','#1b8c7e','#7848a2','#bc4161'][n];
 let walking=activity==='working'&&!reduced&&Math.floor(now/280)%2===0;
 let bob=walking?.045:0;
 flat(x-.16,y-.14,.013,.79,.72,'rgba(30,24,45,.32)');
 box(x+.03,y+.04,0,.18,.33,.25,shoes[n%3],'#252539','#1d2336');
 box(x+.32,y+.03,0,.18,.33,.25+bob,shoes[n%3],'#252539','#1d2336');
 box(x+.03,y+.02,.23,.46,.36,.42,c,dc,'#42405c');
 box(x-.09,y+.10,.30,.14,.16,.36,c,dc,'#42405c');
 box(x+.49,y+.14,.36,.14,.17,.28+bob,c,dc,'#42405c');
 box(x-.02,y-.02,.63,.54,.42,.39,skin[n],'#bc7b69','#86586a');
 box(x-.04,y-.03,.96,.58,.45,.16,['#744c42','#333046','#62465e','#3c324b'][n],'#554151','#3a3047');
 let [a,b]=P(x+.1,y+.425,.78);rect(a,b,2,2,'#362235');rect(a-4,b+2,2,2,'#362235');
 rect(a-2,b+4,2,1,'#9f4a4d');rect(a-6,b+3,2,1,'#ee946f');rect(a+3,b+2,1,1,'#f6a783'); const h=P(x+.18,y+.08,1.13);rect(h[0]-3,h[1],3,2,['#c48842','#82638b','#a56965','#667185'][n]);
 if(activity==='working'||activity==='needs input')icon(x+.2,y+.2,1.42,true,activity==='working'?'#75dfa6':'#ffb973');
}
function sign(x,y,z,color){
 const q=P(x,y,z);rect(q[0]-3,q[1]-6,6,5,'#51353b');rect(q[0]-2,q[1]-5,4,3,color);
}
function bigWindow(x,y,alongX){
 const glass=(a,b,h0,h1,color)=>shape(alongX?[P(x+a,y,h1),P(x+b,y,h1),P(x+b,y,h0),P(x+a,y,h0)]:[P(x,y+a,h1),P(x,y+b,h1),P(x,y+b,h0),P(x,y+a,h0)],color);
 glass(0,2.3,.92,2.32,'#774229');glass(.12,2.18,1.03,2.19,'#408aaa');
 glass(.12,2.18,1.03,1.32,'#98d4d7');glass(.12,2.18,1.29,1.36,'#e2eeee');
 glass(1.09,1.19,1.02,2.21,'#945636');
}
function rear(){
 // Two far sides enclose the roofless office; the corridor remains open.
 for(const [x,y,w,d] of shellWalls){
  box(x,y,0,w,d,2.80,'#e3ac60','#d39051','#a75e3e');
  box(x,y,0,w,d,.30,'#b87942','#955230','#6e3c32');
  box(x,y,2.74,w,d,.12,'#f2c979','#af703e','#8c4d37');
 }
 for(const x of [1.26,5.04,9.26,13.08])bigWindow(x,.205,true);
 for(const [a,b,tint] of [[3.94,.24,'#ed6b54'],[7.66,.24,'#63a85d'],[11.93,.24,'#ea9c46'],[15.50,.24,'#e06477']]){
  const p=P(a,b,1.98);rect(p[0]-5,p[1]-4,10,9,'#743f3a');rect(p[0]-4,p[1]-3,8,6,'#f5d389');rect(p[0]-3,p[1]-2,3,3,tint);rect(p[0]+1,p[1]-1,2,2,'#c17d50');
 }
 for(let i=1;i<16;i++){let p=P(i,.21,2.54);rect(p[0],p[1],2,1,'#f9c976');p=P(.21,i,2.54);rect(p[0],p[1],2,1,'#ffe098');}
 for(const y of [1.26,5.04,9.26,13.08])bigWindow(.205,y,false);
 conferenceBoard(.235,11.58);
}
function fileCab(x,y){
 box(x,y,0,.66,.57,1.11,'#edc48d','#a77c65','#755650');
 for(let i=0;i<3;i++){const p=P(x+.30,y+.58,.26+i*.25);rect(p[0]-3,p[1],7,2,'#785b48');rect(p[0]-1,p[1]-2,4,2,'#ebc77e');}
}
function printer(x,y){
 box(x,y,0,.86,.74,.72,'#d3a775','#967253','#735440');
 box(x+.10,y+.11,.69,.63,.53,.33,'#e6e4c7','#aeb395','#7b8d84');
 box(x+.17,y+.20,1,.41,.34,.035,'#cccbb3','#a6af9d','#768983');
 box(x+.22,y+.25,1.034,.32,.25,.028,'#fff0ca','#dacca7','#9aa896');
 const p=P(x+.28,y+.66,.87);rect(p[0]-3,p[1]-1,8,2,'#37565b');rect(p[0]-3,p[1],6,1,'#627d77');rect(p[0]+4,p[1]-4,1,1,'#65bc86');
 box(x+.21,y+.61,.73,.39,.24,.04,'#657773','#566a64','#4c5d56');
 box(x+.25,y+.67,.773,.28,.16,.021,'#fff2ca','#d7c7a2','#aea192');
}
function cooler(x,y){
 box(x,y,0,.52,.45,.78,'#e6e0c0','#a4bdae','#7eabb0');
 box(x+.06,y+.05,.75,.35,.34,.48,'#7dd6e6','#4bb9d2','#3b8fb4');
 const p=P(x+.21,y+.46,.52);rect(p[0]-1,p[1],3,2,'#d76c58');
}
function conference(x,y){
 box(x+.15,y+.14,0,.14,.13,.89,'#85593f','#72412e','#59372c');
 box(x+2.37,y+.15,0,.14,.15,.89,'#85593f','#72412e','#59372c');
 box(x,y,.78,2.64,1.03,.17,'#e5af69','#ad774d','#8f573d');
 box(x+.47,y+.35,.93,.5,.36,.03,'#fff0b5','#d9ae77','#9d794f');
 box(x+1.55,y+.39,.94,.55,.36,.03,'#e5e9b7','#cfb292','#9c8168');
 mug(x+2.21,y+.49,.95,'#eea37d');mug(x+.16,y+.63,.95,'#b7d9a2');
 deskFolder(x+1.05,y+.47,.95,'#d69ba3');
}
function couch(x,y){
 box(x,y,0,1.60,.60,.35,'#e3a56b','#b97458','#875043');
 box(x+.10,y+.10,.26,1.38,.53,.18,'#c06b5b','#945247','#713b3b');
 box(x,y,.30,1.60,.14,.57,'#e09a6a','#b46655','#88514a');
 box(x,y,.32,.19,.66,.39,'#e09a6a','#b46655','#88514a');
 box(x+1.41,y,.32,.19,.66,.39,'#e09a6a','#b46655','#88514a');
}
function register(x,y){box(x,y,0,1.63,.68,.97,'#f0bb76','#a36941','#844f34');box(x+.58,y+.30,.94,.55,.17,.32,'#51695d','#86b5a0','#455248');}
const interiorWalls=[[7.1,.25,.16,4.60],[.25,7.1,4.60,.16],[7.1,8.95,.16,4.30],[8.95,7.1,4.30,.16]];
const shellWalls=[[0,0,16,.19],[0,0,.19,16]];
const furnishings=[
 [1.25,2.05,2.05,.93,desk,colors.drama,true],[4.1,2.45,2.05,.93,desk,colors.drama,true],
 [2.08,3.62,.54,.54,seat,colors.drama],[4.93,3.90,.54,.54,seat,colors.drama],
 [1.22,5.65,.66,.57,fileCab],[5.72,5.40,.44,.43,plant],
 [9.45,2.19,2.05,.93,desk,colors.automation,true],[12.54,2.54,2.05,.93,desk,colors.automation,true],
 [10.18,3.63,.54,.54,seat,colors.automation],[13.18,4.01,.54,.54,seat,colors.automation],
 [10.0,5.62,.86,.74,printer],[14.25,4.90,.66,.57,fileCab],
 [1.29,10.02,2.64,1.03,conference],[2.08,11.58,.54,.54,seat,colors.stories],
 [3.12,11.68,.54,.54,seat,colors.stories],[4.75,9.83,2.05,.93,desk,colors.stories,true],
 [5.46,11.24,.54,.54,seat,colors.stories],[.61,13.68,.66,.57,fileCab],
 [6.11,13.9,.44,.43,plant],[9.35,10.42,1.63,.68,register],
 [10.07,11.50,.54,.54,seat,'#e6b567'],[11.5,9.51,.52,.45,cooler],
 [13.08,13.28,1.60,.98,couch],[11.19,13.65,.93,.58,(x,y)=>box(x,y,0,.93,.58,.38,'#e4a965','#aa7248','#85523d')],
 [14.87,11.38,.44,.43,plant],[9.19,14.25,.44,.43,plant],[12.99,15.01,.44,.43,plant],
];
const castFeet=([x,y])=>[x+.2,y+.26];
const solidFloor=[...shellWalls,...interiorWalls,...furnishings];
const clearance=.19;
function segmentHits(from,to,[x,y,w,d]){
 // Clip the full segment against the expanded footprint, not just its endpoints.
 let enter=0,exit=1;
 for(const [axis,low,high] of [[0,x-clearance,x+w+clearance],[1,y-clearance,y+d+clearance]]){
  const delta=to[axis]-from[axis];
  if(!delta){if(from[axis]<low||from[axis]>high)return false;continue;}
  const a=(low-from[axis])/delta,b=(high-from[axis])/delta;
  enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b));
  if(enter>exit)return false;
 }
 return true;
}
function furniture(){
 for(const [x,y,w,d,draw,...args] of furnishings){
  const inset=draw===seat?.02:draw===plant?.03:0;
  stack.push([x+w,y+d,()=>{draw(x+inset,y+(draw===seat?.02:0),...args);officeDetail(x,y);}]);
 }
 // Small wall sections can be painted in front of people on the far side.
 for(const [x,y,w,d] of interiorWalls){
  const n=Math.ceil(Math.max(w,d)/.46);
  for(let i=0;i<n;i++){
   const sw=w>d?w/n:w, sd=d>w?d/n:d, a=x+(w>d?i*sw:0),b=y+(d>w?i*sd:0);
   stack.push([a+sw,b+sd,()=>{
    box(a,b,0,sw,sd,1.29,'#b67443','#926047','#744438',false);
    box(a,b,1.27,sw,sd,.13,'#edbd77','#bc8554','#8e5b40',false);
   }]);
  }
 }
}
function tree(x,y){
 const p=P(x+.15,y+.15,.36);
 rect(p[0]-3,p[1]-6,6,10,'#663f2a');rect(p[0]-2,p[1]-6,2,9,'#b96f31');
 const grid=['       xxx       ','     xxxxxxx     ','   xxxxxxxxxxx   ','  xxxxxxxxxxxxx  ',' xxxxxxxxxxxxxxx ',' xxxxxxxxxxxxxxx ','xxxxxxxxxxxxxxxxx','xxxxxxxxxxxxxxxxx',' xxxxxxxxxxxxxxx ','  xxxxxxxxxxxxx  ','   xxxxxxxxxxx   ','     xxxxxxx     ','       xxx       '];
 const shades=['#245835','#376f2d','#508329','#71a22b','#94bd38','#bcce48'];
 grid.forEach((line,j)=>{for(let i=0;i<line.length;i++)if(line[i]==='x'){
  const boundary=line[i-1]!=='x'||line[i+1]!=='x'||grid[j+1]?.[i]!=='x'||grid[j-1]?.[i]!=='x';
  const noise=(i*3+j*7+i*j)%5;
  let shade=Math.max(1,Math.min(5,5-Math.floor(j/3)-Math.floor(i/9)+(noise===0?1:noise===1?-1:0)));
  rect(p[0]-17+i*2,p[1]-32+j*2,2,2,shades[boundary?0:shade]);
 }});
}
function flowers(x,y,index){
 const p=P(x,y,.04);const c=['#ffea66','#ff8199','#fff0be','#ba92e8'][index%4];
 rect(p[0]-2,p[1],5,2,'#4d8d2e');rect(p[0],p[1]-3,1,4,'#347238');rect(p[0]-1,p[1]-4,3,2,c);rect(p[0],p[1]-5,1,1,c);
}
// Original hand-drawn-style office sprites and a local, scripted vignette.
const lifeWardrobe=[
 {shirt:'#d7813e',shade:'#a65038',light:'#f1bb70',hair:'#583c34',hi:'#9b6248',pants:'#42646a',skin:'#edaa76',tone:'#c6795e',type:'glasses'},
 {shirt:'#5a986d',shade:'#397058',light:'#94bf7e',hair:'#4d382f',hi:'#8c5c40',pants:'#534b6d',skin:'#b97b58',tone:'#925743',type:'bun'},
 {shirt:'#5a82af',shade:'#385d91',light:'#86b6c5',hair:'#433340',hi:'#726078',pants:'#484d64',skin:'#e2a47a',tone:'#b6765b',type:'part'},
 {shirt:'#b86d7a',shade:'#924b62',light:'#e89d91',hair:'#593932',hi:'#ac6a49',pants:'#53684f',skin:'#cf8b66',tone:'#9e594b',type:'bob'},
 {shirt:'#7e70a5',shade:'#5c4d87',light:'#b295c3',hair:'#3f384a',hi:'#7290a2',pants:'#4c4c67',skin:'#e6af84',tone:'#bf775f',type:'part'},
 {shirt:'#b09c4b',shade:'#887035',light:'#e2bd66',hair:'#4e3631',hi:'#916049',pants:'#3c6561',skin:'#a96a50',tone:'#814c43',type:'glasses'}
];
// Nico notices story beats, Pia deadpans, and Mina keeps the team moving.
const crew=[
 {name:'Nico',kit:0,home:[2.65,3.32],pose:'typing',duty:'nagsusulat sa desk',look:[2.37,2.65],
  aisle:[[3.46,3.54],[3.51,4.35],[4.25,5.42],[5.42,5.83],[6.50,6.24],[7.53,6.78]],
  errand:[[3.46,3.54],[3.48,4.61],[2.28,5.87],[1.87,5.92]],errandPose:'file',errandDuty:'kumukuha ng notes sa cabinet',errandLook:[1.31,5.87]},
 {name:'Pia',kit:2,home:[10.89,3.41],pose:'typing',duty:'nag-aayos ng workflow',look:[10.52,2.79],
  aisle:[[11.49,3.57],[11.39,4.61],[10.86,5.03],[9.00,5.10],[8.40,5.61],[8.52,6.81]],
  errand:[[11.49,3.57],[11.38,4.67],[11.11,5.67],[10.93,5.89]],errandPose:'print',errandDuty:'kinukuha ang printout',errandLook:[10.20,5.86]},
 {name:'Mina',kit:1,home:[2.77,11.16],pose:'notes',duty:'nagre-review sa meeting table',look:[2.40,10.61],
  aisle:[[3.88,11.15],[4.19,10.67],[4.22,9.32],[5.51,9.21],[6.72,8.42]],
  errand:[[3.88,11.15],[4.26,12.15],[3.35,12.64],[2.63,13.63],[1.31,13.90]],errandPose:'file',errandDuty:'nagbabalik ng folder sa cabinet',errandLook:[.67,13.86]},
];
const support=[
 {name:'Dani',kit:3,pos:[4.34,3.54],look:[4.95,3.02],pose:'typing',duty:'nag-e-edit ng video'},
 {name:'Gio',kit:4,pos:[12.47,3.77],look:[13.15,3.12],pose:'typing',duty:'nagmo-monitor ng system'},
 {name:'Luz',kit:5,pos:[10.83,11.20],look:[10.40,10.86],pose:'notes',duty:'nag-aayos sa reception'},
];
const typingDesk={Nico:[1.25,2.05],Pia:[9.45,2.19],Dani:[4.1,2.45],Gio:[12.54,2.54]};
const scenes=[
 {pair:[1,0],place:'sa desk ni Nico',spots:[[4.51,4.10],[3.36,4.59]],
  paths:[[...crew[1].aisle,[7.53,6.78],[6.50,6.24],[5.42,5.83],[4.25,5.42]],crew[0].aisle.slice(0,2)],talk:[
  ['Gumana na yung workflow.','Parang may twist pa.','Meron. Hindi nag-error.'],
  ['May draft ka na?','Dalawang ending. Wala akong mapili.','I-send mo yung mas maikli.'],
  ['Anong pangalan ng file?','Final na talaga.','Nico, pang-apat na yan.'],
  ['May typo sa unang linya.','Akala ko character choice.','Sa “tehcnology”? Hindi.'],
  ['Nag-backup ka ba?','Oo. Pati yung ending na ayaw mo.','Sige, backup lang ha.'],
  ['Tahimik ang printer ngayon.','Foreshadowing yan.','Unplugged lang, Nico.'],
 ]},
 {pair:[1,2],place:'sa printer',spots:[[10.93,5.89],[10.10,6.54]],
  paths:[crew[1].errand.slice(0,-1),[...crew[2].aisle,[7.38,8.38],[8.45,7.64],[8.50,6.58],[9.53,6.55]]],talk:[
  ['Nandito na yung printout.','Salamat. Na-check mo na yung dates?','Oo. Pati yung nag-print.'],
  ['Tatlong check, lahat green.','Good. Kain ka muna bago yung pang-apat.','Best instruction today.'],
  ['May problema sa printer.','Paper jam ba?','Walang papel. Relatable.'],
  ['Maaga natapos yung run.','Nice. Huwag mo munang dagdagan.','Naka-close na yung tab.'],
  ['May sticky note sa monitor ko.','Ako yun. Reminder na magpahinga.','Akala ko incident report.'],
  ['Ready na yung handoff.','Good. Isang sentence lang sa update.','Ready na yung handoff.'],
 ]},
 {pair:[0,2],place:'sa meeting table',spots:[[3.91,11.13],crew[2].home],
  paths:[[...crew[0].aisle,[7.60,7.54],[7.55,8.39],[6.72,8.42],[5.51,9.21],[4.22,9.32],[4.19,10.67]],[]],talk:[
  ['Paano kung may sekreto yung elevator?','Mamaya na. Ano muna ang ending?','Ayun nga yung sekreto.'],
  ['May opening line na ako.','Basahin mo. Wag mo munang i-explain.','Sige. Three… two…'],
  ['Kailangan ba talaga ng ulan?','Kung walang silbi, hindi.','Okay. Basang payong na lang.'],
  ['Mina, mukhang malungkot yung scene.','Hayaan mong tumahimik siya sandali.','Oo nga. Wag ko nang lagyan ng linya.'],
  ['May bagong idea ako sa lunch.','Isulat mo, tapos ubusin mo yung kanin.','Grabe, pati pacing ng lunch.'],
  ['Title: Ang Huling Kape.','Okay. Sino ang uminom?','Pwede bang iyon yung cliffhanger?'],
 ]},
];
const lifeActive=()=>location.hash!=='#quiet-office';
const lifeOffset=Math.floor(Math.random()*18);
const speed=1.48, lifeDuration=41000;
const facing=(from,to)=>to[1]-from[1]-(to[0]-from[0])<0?-1:1;
function lifeRoute(points){
 const legs=points.slice(1).map((to,i)=>({from:points[i],to,length:Math.hypot(to[0]-points[i][0],to[1]-points[i][1]),face:facing(points[i],to)})).filter(leg=>leg.length>0);
 const distance=legs.reduce((total,leg)=>total+leg.length,0);
 return {legs,distance,duration:1000*distance/speed,
  blocked:legs.some(({from,to})=>solidFloor.some(obstacle=>segmentHits(castFeet(from),castFeet(to),obstacle)))};
}
function lifeWalk(route,ms,back=false){
 let remaining=Math.min(route.distance,Math.max(0,(back?route.duration-ms:ms)*speed/1000));
 for(const [i,leg] of route.legs.entries()){
  if(remaining<=leg.length||i===route.legs.length-1){
   const f=Math.min(1,remaining/leg.length);
   return {pos:leg.from.map((v,j)=>v+(leg.to[j]-v)*f),face:back?-leg.face:leg.face,walk:true};
  }
  remaining-=leg.length;
 }
}
for(const scene of scenes){
 scene.routes=scene.pair.map((index,side)=>lifeRoute([crew[index].home,...scene.paths[side],scene.spots[side]]));
 const rendezvous=1800+Math.max(...scene.routes.map(route=>route.duration));
 scene.starts=scene.routes.map((route,i)=>rendezvous-route.duration+(i===0?0:450));
 scene.chat=Math.ceil(rendezvous)+1000;
}
for(const actor of crew)actor.errandRoute=lifeRoute([actor.home,...actor.errand]);
const blockedRoutes=scenes.some(scene=>scene.routes.some(route=>route.blocked))||crew.some(actor=>actor.errandRoute.blocked);
if(blockedRoutes)console.warn('Office Life walking paused: a route intersects a solid object.');
function lifeSnapshot(ms,offset=0,still=false){
 const elapsed=Math.max(0,ms), round=Math.floor(elapsed/lifeDuration)+offset, local=elapsed%lifeDuration;
 const scene=scenes[round%scenes.length], since=local-scene.chat;
 // Leave a response beat between lines; neither speaker walks during the exchange.
 const slots=[[0,2400],[3000,5700],[6350,9000]];
 const turn=still?-1:slots.findIndex(([start,end])=>since>=start&&since<end);
 const line=scene.talk[Math.floor(round/scenes.length)%scene.talk.length][turn];
 const speaker=turn===-1?null:scene.pair[turn%2];
 return crew.map((actor,index)=>{
  const side=scene.pair.indexOf(index);
  const state={...actor,pos:actor.home,face:facing(actor.home,actor.look),walk:false,beat:still?0:local};
  if(still||blockedRoutes)return state;
  if(side===-1){
   const route=actor.errandRoute, began=scene.chat+1500, reached=began+route.duration, leave=reached+5300;
   if(local>=began&&local<reached)return {...state,...lifeWalk(route,local-began),pose:null,duty:'papunta sa '+(actor.errandPose==='print'?'printer':'cabinet')};
   if(local>=reached&&local<leave){const pos=actor.errand.at(-1);return {...state,pos,face:facing(pos,actor.errandLook),pose:actor.errandPose,duty:actor.errandDuty};}
   if(local>=leave&&local<leave+route.duration)return {...state,...lifeWalk(route,local-leave,true),pose:actor.errandPose,duty:'bumabalik sa desk'};
   return state;
  }
  const route=scene.routes[side], went=scene.starts[side], arrived=went+route.duration, leave=scene.chat+9550+side*600;
  if(local<went)return state;
  if(local<arrived)return {...state,...lifeWalk(route,local-went),pose:null,duty:'papunta '+scene.place};
  const pos=scene.spots[side], partner=scene.spots[1-side];
  if(local<leave)return {...state,pos,face:facing(pos,partner),pose:null,duty:(since<0?'naghihintay ':'nakikipagkuwentuhan ')+scene.place,line:index===speaker?line:null};
  if(local<leave+route.duration)return {...state,...lifeWalk(route,local-leave,true),pose:null,duty:'bumabalik sa desk'};
  return state;
 });
}
const approvedFrames=[
 {height:37,rects:[[700,5,240,325],[973,5,250,325]]},
 {height:42,rects:[[716,342,226,352],[980,342,243,352]]},
 {height:36,rects:[[681,702,247,322],[967,702,254,322]]}
];
let castAtlas=null;
const castSheet=new Image();
castSheet.onload=()=>{
 try{
  const out=approvedFrames.map(({height,rects})=>rects.map(([sx,sy,sw,sh])=>{
   const canvas=document.createElement('canvas');canvas.width=sw;canvas.height=sh;
   const g=canvas.getContext('2d',{willReadFrequently:true});g.drawImage(castSheet,sx,sy,sw,sh,0,0,sw,sh);
   const was=g.getImageData(0,0,sw,sh),pixels=was.data,seen=new Uint8Array(sw*sh),queue=new Int32Array(sw*sh);
   let read=0,write=0;
   function bg(i){
    if(seen[i])return;seen[i]=1;const n=i*4,r=pixels[n],c=pixels[n+1],b=pixels[n+2];
    if(r>=227&&c>=209&&b>=172&&r-c<=36&&c-b<=66){queue[write++]=i;pixels[n+3]=0;}
   }
   for(let x=0;x<sw;x++){bg(x);bg((sh-1)*sw+x);}
   for(let y=0;y<sh;y++){bg(y*sw);bg(y*sw+sw-1);}
   while(read<write){const i=queue[read++],x=i%sw;if(x)bg(i-1);if(x<sw-1)bg(i+1);if(i>=sw)bg(i-sw);if(i<sw*(sh-1))bg(i+sw);}
   // Also remove same-colored cream islands inside the walking stride.
   for(let i=0;i<pixels.length;i+=4)if(pixels[i]>=244&&pixels[i+1]>=232&&pixels[i+2]>=206&&pixels[i]-pixels[i+1]<22&&pixels[i+1]-pixels[i+2]<37)pixels[i+3]=0;
   let l=sw,t=sh,r=-1,b=-1;
   for(let y=0;y<sh;y++)for(let x=0;x<sw;x++)if(pixels[(y*sw+x)*4+3]>0){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
   if(r-l<80||b-t<170)throw Error('Incomplete approved sprite.');
   g.putImageData(was,0,0);
   const fw=r-l+1,fh=b-t+1,display=document.createElement('canvas');display.width=Math.round(fw*height/fh);display.height=height;
   const d=display.getContext('2d');d.imageSmoothingEnabled=true;d.imageSmoothingQuality='high';d.drawImage(canvas,l,t,fw,fh,0,0,display.width,height);
   return display;
  }));
  castAtlas=out;document.body.dataset.officeCast='approved';frame();
 }catch(e){console.warn('Approved cast unavailable; keeping original rendered avatars.');}
};
castSheet.src='/approved-office-cast.png';
function approvedSprite(x,y,kit,opt){
 if(!castAtlas||kit>=castAtlas.length)return false;
 const roster=[1,0,2,1,0,2],family=roster[kit%roster.length];const [px,py]=P(x+.2,y+.26,0);
 const [standing,stride]=castAtlas[family],w=standing.width,h=standing.height;
 flat(x-.18,y-.12,.019,.92,.63,'rgba(66,43,36,.22)');
 cx.save();cx.translate(px,py);cx.scale(opt.face,1);
 const top=Math.round(h*.69), stepping=opt.walk&&Math.floor(opt.beat/170)%2===0;
 const foot=stepping?stride:standing,d=foot.width;
 // Keep the same torso and anchor. Only legs change frames, not the whole sprite.
 const sitting=opt.pose==='typing';
 if(sitting){
  // Lower the torso into the chair without moving the sprite's floor contact.
  cx.drawImage(standing,0,0,w,top,-Math.round(w/2),-h+6,w,top);
  cx.drawImage(standing,0,top,w,h-top,-Math.round(w/2),top-h+6,w,h-top-6);
 }else{
  cx.drawImage(standing,0,0,w,top,-Math.round(w/2),-h,w,top);
  cx.drawImage(foot,0,top,d,h-top,-Math.round(d/2),top-h,d,h-top);
 }
 const motion=Math.floor(opt.beat/360)%3;
 if(opt.pose==='file'||opt.pose==='notes'||opt.pose==='print'){
  const hand=Math.round(w*.27), lift=motion===1?-1:0;
  rect(hand,-16+lift,5,5,'#72513d');rect(hand+1,-16+lift,3,4,opt.pose==='file'?'#e9a956':'#fff3cb');
 }

 cx.restore();
 return true;
}


function lifeSprite(x,y,palette,{face=1,walk=false,beat=0,gesture=false,pose=null}={}){
 if(approvedSprite(x,y,palette,{face,walk,beat,gesture,pose}))return;
 const [px,py0]=P(...castFeet([x,y]),0), py=py0+(pose==='typing'?3:0), v=lifeWardrobe[palette%lifeWardrobe.length], ink='#45313a';
 const foot=walk?Math.floor(beat/145)%4:0, blink=gesture&&Math.floor(beat/440)%4===0;
 flat(x-.09,y-.08,.018,.68,.49,'rgba(69,49,40,.19)');
 function dot(a,b,w,h,c){rect(px+(face===1?a:-a-w),py+b,w,h,c);}
 // Taller silhouette with narrower head; highlights placed as small colored clusters.
 const l=foot===1?1:foot===3?-1:0, r=-l;
 dot(-4+l,-6,3,5,ink);dot(1+r,-6,3,5,ink);
 dot(-3+l,-7,2,5,v.pants);dot(1+r,-7,2,5,v.pants);
 dot(-4+l,-2,4,2,'#55433a');dot(1+r,-2,4,2,'#55433a');
 dot(-6,-15,12,9,ink);dot(-5,-15,10,8,v.shade);dot(-4,-15,8,5,v.shirt);
 dot(-3,-14,2,5,v.light);dot(3,-12,1,3,v.light);dot(-1,-13,1,7,v.shade);
 dot(-6,-10,2,3,v.tone);dot(4,-10-(gesture?2:0),2,3,v.skin);
 dot(-3,-25,6,2,ink);dot(-5,-23,10,6,ink);dot(-4,-23,9,5,v.hair);
 dot(-3,-24,5,2,v.hi);dot(-4,-22,3,2,v.hi);
 if(v.type==='bun'){dot(-6,-24,3,4,ink);dot(-6,-24,2,2,v.hi);}
 if(v.type==='bob'){dot(-6,-22,3,6,v.hair);dot(3,-21,3,6,v.hair);}
 if(palette===4){dot(-4,-24,8,2,'#72628e');dot(-5,-22,10,2,'#9f83b5');dot(4,-21,3,1,'#796a9d');}
 if(palette===5){dot(-5,-22,2,7,v.hair);dot(-6,-18,2,5,v.hair);dot(4,-18,1,2,'#f0c571');}
 dot(-3,-20,7,5,v.tone);dot(-3,-20,6,4,v.skin);dot(3,-19,1,2,v.skin);
 dot(-2,-20,3,1,v.hair);dot(1,-20,2,1,v.hi);dot(-1,-16,3,2,v.skin);
 dot(v.type==='glasses'?-2:-1,-18,v.type==='glasses'?2:1,1,ink);
 dot(2,-18,blink?0:1,1,ink);if(v.type==='glasses')dot(0,-18,1,1,'#805854');
 dot(0,-16,2,1,'#a05e56');
 const hand=Math.floor(beat/460)%2;

 if(pose==='file'||pose==='notes'||pose==='print'){
  const vshift=pose==='print'?hand:0;dot(3,-10-vshift,6,7,'#6e5040');dot(4,-10-vshift,4,5,pose==='file'?'#f1bb69':'#fff0c7');dot(5,-8-vshift,2,1,'#a7896d');dot(6,-5-vshift,2,1,v.skin);
 }
 if(pose==='mug'){
  const lift=hand===0?0:4;dot(3,-9-lift,5,4,'#305c61');dot(4,-9-lift,3,3,'#7dd0d1');dot(8,-8-lift,1,2,'#71b9b9');
 }
}
function localBubble(x,y,message){
 const p=P(x+.20,y+.24,0);
 cx.font='bold 9px monospace'; cx.textAlign='left';cx.textBaseline='alphabetic';
 const w=Math.ceil(cx.measureText(message).width)+10, h=16, a=Math.max(5,Math.min(654-w,p[0]-w/2)), b=Math.max(10,p[1]-(castAtlas?62:48));
 rect(a+1,b+2,w,h,'#b07c54');rect(a+1,b,w-2,h,'#6d4739');rect(a,b+2,w,h-4,'#6d4739');
 rect(a+2,b+1,w-4,h-2,'#fff3cb');rect(a+1,b+3,w-2,h-6,'#fff3cb');
 const tip=Math.max(a+6,Math.min(a+w-6,p[0]));
 shape([[tip-3,b+h-1],[tip+4,b+h-1],[tip,b+h+5]],'#6d4739');
 shape([[tip-2,b+h-2],[tip+3,b+h-2],[tip,b+h+3]],'#fff3cb');
 cx.fillStyle='#563a32';cx.fillText(message,Math.round(a+5),Math.round(b+11));
}
let lifeEpoch=performance.now(),lastLifeLine='';

function deskActivity(actor){
 const desk=typingDesk[actor.name];
 if(desk==null||actor.pose!=='typing')return;
 const [x,y]=desk, beat=Math.floor(actor.beat/210), [kx,ky]=P(x+.75,y+.68,1.07), [mx,my]=P(x+.49,y+.288,1.405);
 const [px,py]=P(...castFeet(actor.pos),0), skinColor=lifeWardrobe[actor.kit].skin;
 // The hands strike alternating keys and the screen updates at the same cadence.
 rect(mx-1,my-1,3,1,'#92dad1');if(beat%4!==3)rect(mx+1,my+1,3,1,'#b7e0aa');
 const reach=(Math.abs(kx-px)<=13);
 for(const side of [-1,1]){
  const hand=[kx+side*2,ky+(side===1?beat%2:1-beat%2)];
  if(reach)edge([[px+side*2,py-13],[Math.round((px+hand[0])/2),hand[1]+3],hand],skinColor);
  rect(hand[0],hand[1],2,2,skinColor);
 }
}
function officeLifeActors(){
 const local=performance.now()-lifeEpoch, actors=lifeSnapshot(local,lifeOffset,reduced), bubbles=[];
 const staff=actors.concat(support.map((actor,i)=>({...actor,face:facing(actor.pos,actor.look),beat:reduced?0:local+275*i})));
 for(const actor of staff){
  const [x,y]=actor.pos, [fx,fy]=castFeet(actor.pos);
  stack.push([fx,fy,()=>{
   lifeSprite(x,y,actor.kit,{face:actor.face,walk:actor.walk,beat:actor.beat,gesture:!!actor.line,pose:actor.pose});
   deskActivity(actor);
  }]);
  if(actor.line)bubbles.push([x,y,actor.name+': '+actor.line]);
 }
 const text=bubbles[0]?.[2]||actors.map(({name,duty})=>name+' '+duty).join(' · ');
 if(lastLifeLine!==text){const label=document.getElementById('life-line');if(label)label.textContent=text;lastLifeLine=text;}
 return bubbles;
}

function prepareLife(){
 const scene=document.querySelector('.scene');
 if(!scene)return;
 let note=document.getElementById('life-preview');
 if(lifeActive()&&!note){
  note=document.createElement('div');note.id='life-preview';
  const tag=document.createElement('strong');tag.textContent='Office Life';
  const line=document.createElement('span');line.id='life-line';line.textContent='Walking, taking a break, or waiting.';
  const more=document.createElement('small');more.textContent='Six scripted coworkers. Real Paseo tasks are shown below.';
  const quiet=document.createElement('a');quiet.href='#quiet-office';quiet.textContent='Quiet view';note.append(tag,line,more,quiet);scene.after(note);
 }else if(!lifeActive()&&note){note.remove();lastLifeLine='';}
 let restore=document.getElementById('life-restore');
 if(!lifeActive()&&!restore){restore=document.createElement('a');restore.id='life-restore';restore.href='#office-life';restore.textContent='Show Office Life';scene.after(restore);}
 if(lifeActive()&&restore)restore.remove();
 document.body.classList.toggle('life-draft',lifeActive());
}


function cityBlock(x,baseline,w,h,kind){
 const d=10+(kind%3)*2, top=baseline-h;
 const fill=['#7f9691','#969589','#80929c','#8b929e','#a19c8d'][kind%5], shade=['#6d827c','#7b8178','#667c85','#707e88','#84877b'][kind%5];
 shape([[x,top],[x+d,top-d/2],[x+w+d,top-d/2],[x+w,top]],'#a7b3a6');
 shape([[x+w,top],[x+w+d,top-d/2],[x+w+d,baseline-d/2],[x+w,baseline]],shade);
 rect(x,top,w,h,fill);
 rect(x,top,w,2,'#aeb5a1');rect(x,baseline-2,w,2,shade);
 for(let i=7;i<w-4;i+=10)for(let row=6;row<h-6;row+=8){
  const lit=(i*7+row+kind*3)%13<5;
  rect(x+i,top+row,4,4,lit?'#d1c6a3':'#a2aaa6');rect(x+i,top+row+3,4,1,'#7d8880');
 }
 for(let row=8;row<h-6;row+=9){
  const c=(row+kind)%3===0?'#bbba9d':'#91a09a';
  shape([[x+w+3,top+row],[x+w+7,top+row-2],[x+w+7,top+row+1],[x+w+3,top+row+3]],c);
 }
 if(kind%3===0){rect(x+w-13,top-8,7,6,'#899d96');rect(x+w-11,top-9,7,2,'#aab9ac');}
 if(kind%3===1){rect(x+5,top-9,2,9,'#778e87');rect(x+3,top-9,6,1,'#9aa99b');}
}
function cityLamp(x,y){
 rect(x-3,y-1,7,2,'#7e8d7d');rect(x,y-20,2,21,'#576b64');
 rect(x+1,y-22,6,2,'#576b64');rect(x+5,y-21,4,4,'#dfc88f');
 rect(x+4,y-22,6,1,'#5e746b');
}
function cityPlanter(x,y){
 rect(x-7,y,15,4,'#778474');rect(x-6,y-2,13,2,'#babc9b');
 rect(x-5,y-6,11,4,'#719569');rect(x-3,y-8,6,3,'#8bae71');rect(x+2,y-6,2,2,'#b8c178');
}
function cityBackdrop(){
 for(let y=0;y<108;y+=10)rect(0,y,660,11,['#a7bdba','#aac1bb','#b1c5be','#b7c8c0','#bdc9c0','#c1cabf','#bec7b7','#bbc5b0','#b8c1aa','#b4bea5','#afba9c'][Math.floor(y/10)]);
 const skyline=[[-18,58,42,49,1],[31,59,42,44,3],[83,65,51,37,0],[144,64,32,54,2],[187,64,43,37,4],[240,63,44,47,0],[294,56,47,32,1],[349,62,44,48,3],[404,66,41,35,0],[454,60,39,50,4],[503,62,40,35,2],[552,65,46,42,0],[608,62,48,54,3]];
 for(const b of skyline)cityBlock(...b);
 shape([[0,65],[660,61],[660,103],[0,111]],'#b8b8a3');
 shape([[0,71],[660,67],[660,96],[0,103]],'#969d92');
 edge([[0,70],[660,66]],'#ced0b8');edge([[0,105],[660,98]],'#bec3a6');
 for(let x=13;x<660;x+=29){const y=86-Math.floor(x/94);rect(x,y,13,1,'#cbc6a4');}
 for(const x of [104,536]){
  const y=72-Math.floor(x/105);
  for(let i=0;i<6;i++)shape([[x+i*4,y],[x+i*4+2,y],[x+i*4+1,y+23],[x+i*4-1,y+23]],'#c9c9b2');
 }
 for(const x of [28,153,496,636])cityLamp(x,107-Math.floor(x/138));
 for(const x of [61,197,460,590])cityPlanter(x,112-Math.floor(x/143));
}
function conferenceBoard(x,y){
 const z=1.54, w=1.83, h=.72, p=dx=>P(x,y+dx,z);
 const corners=[P(x,y,z+h),P(x,y+w,z+h),p(w),p(0)];
 shape(corners,'#805d43');
 shape([P(x,y+.06,z+h-.05),P(x,y+w-.07,z+h-.05),P(x,y+w-.07,z+.065),P(x,y+.06,z+.065)],'#f4e8cd');
 for(let i=0;i<3;i++){const q=P(x,y+.23+i*.49,z+.37+(i%2)*.1);rect(q[0]-2,q[1]-1,4,3,['#c87788','#76a899','#d5a66b'][i]);if(i<2)edge([q,P(x,y+.51+i*.49,z+.39)],'#887a75');}
 const m=P(x,y+1.31,z+.11);rect(m[0],m[1],3,1,'#327d77');
}
function courtyard(){
 cx.clearRect(0,0,660,376);
 rect(0,0,660,376,'#8bb76d');
 // Fully grounded landscaping rather than a floating board in front of a painted sky.
 for(let y=0;y<376;y+=3)for(let x=0;x<660;x+=4){
  const n=(x*127+y*53+x*y*17)%47;
  if(n<13)rect(x,y,n%3===0?4:2,n%7===0?2:1,['#779f5b','#90bb70','#70a058','#a0bf76','#80ad65'][n%5]);
 }
 cityBackdrop();
 const park=[[0,282],[131,240],[336,334],[564,234],[660,276]];
 edge(park,'#b3bb73');
 shape([[250,376],[323,331],[348,332],[443,376]],'#b99668');
 shape([[259,376],[326,335],[352,336],[432,376]],'#e3caa1');
 for(let i=0;i<9;i++){
  const d=i*5,ys=374-d,xs=268+i*7;
  edge([[xs,ys],[421-i*6,ys]],i%2?'#cfad83':'#e8d4aa');
 }
 const p=X=>P(...X);
 for(const [x,y] of [[-2,1.7],[1.4,-1.7],[16.7,3.0],[3.5,16.8],[18.3,9.0],[9.8,18.1],[-1.9,9.8],[10.5,-1.8]]){
  const [a,b]=p([x,y,0]);rect(a-12,b-1,26,4,'#729d5d');
 }
}
function gardenBorders(){
 const plots=[[-.70,3.8],[-.68,9.6], [3.3,16.38],[9.55,16.40], [16.43,3.05],[16.38,10.0]];
 for(const [x,y] of plots){
  flat(x-.12,y-.15,.002,.75,1.18,'#c4a66b');flat(x-.05,y-.08,.014,.60,1.04,'#876244');
  for(let i=0;i<4;i++)flowers(x+.19+(i%2)*.24,y+.08+i*.21,i*3+Math.round(x));
 }
 for(const [x,y] of [[-1,12.65],[12.65,-1],[15.95,2.8],[3.25,15.96]]){
  const q=P(x,y,0);
  rect(q[0]-10,q[1]-1,23,4,'#6d994e');tree(x,y);
 }
}
function roomCarpet(x,y,w,d,base,border){
 flat(x,y,.024,w,d,border);
 flat(x+.09,y+.09,.026,w-.18,d-.18,base);
 for(let j=0;j<Math.floor(w/.32)-1;j++)for(let k=0;k<Math.floor(d/.31)-1;k++){
  if(k!==0&&k!==Math.floor(d/.31)-2&&j!==0&&j!==Math.floor(w/.32)-2&&((j+k)%4)) continue;
  flat(x+.18+j*.32,y+.16+k*.31,.028,.08,.08,border);
 }
}
function officeDetail(x,y){
 if(x===1.25&&y===2.05){box(1.31,2.46,.98,.21,.23,.26,'#dbe7bf','#73ab91','#507468');box(1.35,2.52,1.22,.12,.13,.10,'#aedd6d','#5e9959','#477b51');}
 if(x===1.29&&y===10.02){box(2.28,10.36,.95,.35,.27,.10,'#fbcb76','#cd7770','#9e565d');box(2.37,10.61,.96,.30,.32,.06,'#b8d6bc','#8bad99','#607d75');}
 if(x===11.19&&y===13.65){box(11.36,13.86,.37,.16,.16,.17,'#a9dbdc','#5295a3','#37727a');box(11.69,13.75,.37,.18,.21,.18,'#fbe7c9','#d77562','#a85a53');}
 if(x===13.08&&y===13.28)box(13.66,13.29,.48,.43,.28,.17,'#fff1ba','#ecbb78','#a47162');
}

function drawOfficeBackdrop(building,art){
 if(building){building.backdrop(art);building.facade(art);}else{courtyard();}
 if(!building)box(-.94,-.94,-.55,17.88,17.88,.49,'#82b43f','#886444','#704b3c');
 for(let x=0;x<16;x++)for(let y=0;y<16;y++){
  const steps=((x*31+y*13+x*y*7)%3), hallway=(x===7||x===8||y===7||y===8);
  const room=x<8?(y<8?0:2):(y<8?1:3);
  let c=hallway?['#e5ba82','#e9c28d','#efca99'][steps]:(floors[room]||['#c9ac78','#cfb585','#d8c091'])[steps];
  flat(x,y,0,1,1,c);
  for(let k=0;k<8;k++){const px=((x*17+y*31+k*59)%83)/100+.045,py=((x*37+y*13+k*41)%83)/100+.05;
   flat(x+px,y+py,.012,k%3===0?.10:.044,.045,room===1&&!hallway?(k%2?'#a8c661':'#759d4b'):(k%2?'#f6ce8a':'#c38b5a'));}
  if(hallway){flat(x+.035,y+.90,.012,.93,.035,'#bb9265');if(steps===0)flat(x+.78,y+.075,.012,.12,.12,'#f2d8a7');}
  else if(room!==1){for(let i=0;i<3;i++)flat(x+.04,y+.19+i*.28,.011,.92,.021,steps===0?'#ab7044':'#b77f52');}
  else {flat(x+.057,y+.90,.011,.86,.027,'#77965e');flat(x+.92,y+.073,.011,.026,.85,'#77965e');}
 }
 roomCarpet(.83,4.25,4.81,2.37,'#a95357','#edca85');
 roomCarpet(9.32,4.35,4.92,2.32,'#428d7c','#c1ddac');
 roomCarpet(.91,11.62,5.85,2.11,'#a26484','#f6cd95');
 roomCarpet(10.62,12.44,4.64,2.86,'#d79453','#ffdda0');
 if(!building)for(let i=1;i<=15;i+=2)for(const [x,y] of [[i,16.30],[16.30,i]])flowers(x,y,i);
 rear();
 sign(6.89,6.26,1.04,colors.drama);sign(10.42,7.32,1.21,colors.automation);sign(7.34,10.38,1.09,colors.stories);
 if(!building)gardenBorders();
}
let backdrop=null, backdropBuilding;
function frame(){
 const building=window.OfficeBuilding, art={rect,shape,edge,P,box,flat};
 if(!backdrop||backdropBuilding!==building){
  backdrop=document.createElement('canvas');backdrop.width=cv.width;backdrop.height=cv.height;
  backdropBuilding=building;
  const screen=cx;cx=backdrop.getContext('2d');cx.imageSmoothingEnabled=false;
  try{drawOfficeBackdrop(building,art);}finally{cx=screen;}
 }
 cx.drawImage(backdrop,0,0);
 const cityTime=performance.now();
 building?.sky?.(art,cityTime,reduced);
 building?.street?.(art,cityTime,reduced);
 stack.length=0;furniture();
 const draft=lifeActive(), bubbles=draft?officeLifeActors():[];
 const groups={drama:0,automation:0,stories:0}, bases={drama:[1.2,4.06],automation:[9.49,4.18],stories:[1.09,12.12]};
 for(const [idx,a] of agents.entries()){
  if(draft&&a.status!=='working')continue;
  const base=bases[a.room];if(!base)continue; const i=groups[a.room]++;if(i>=6)continue;
  let x=base[0]+(i%3)*1.54,y=base[1]+Math.floor(i/3)*1.04;
  if(a.status==='working'&&!reduced&&!draft){x+=Math.max(0,(Math.sin(now/1200+i)+1)/5);y+=.12;}
  stack.push([x,y,()=>person(x,y,idx,a.role,a.status)]);
 }
 stack.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1])).forEach(o=>o[2]());
 if(building?.trim)building.trim(art);
 for(const bubble of bubbles)localBubble(...bubble);
}


function labels(s){
 const root=document.getElementById('rooms');root.replaceChildren();agents=s.agents||[];enabled=s.canAssign;
 for(const k of Object.keys(colors)){
  const el=document.createElement('div');el.className='room';el.style.setProperty('--accent',colors[k]);const h=document.createElement('h2');h.textContent=s.rooms[k];el.append(h);
  const group=agents.filter(a=>a.room===k);
  if(group.length){const list=document.createElement('ul');for(const a of group){const li=document.createElement('li');li.className=a.status.replace(' ','-');const name=document.createElement('span');name.textContent=a.name;const st=document.createElement('small');st.textContent=a.status;li.append(name,st);list.append(li);}el.append(list);}
  else{const txt=document.createElement('p');txt.className='empty';txt.textContent=roles[k]+' · No active agents';el.append(txt);}
  root.append(el);
 }
 document.getElementById('assign').hidden=!enabled;
 document.getElementById('connection').textContent=s.connection==='live'?'Paseo live':s.connection==='demo'?'Demo data':s.connection==='offline'?'Paseo offline':'Connecting';
 frame();
}
async function refresh(){try{const r=await fetch('/api/office');if(!r.ok)throw Error('failed');labels(await r.json());}catch{document.getElementById('connection').textContent='Connection lost';}}
const form=document.getElementById('brief-form'), receipt=document.getElementById('receipt'), brief=document.getElementById('brief');
form.addEventListener('submit',async e=>{e.preventDefault();if(!enabled)return;const btn=form.querySelector('button');btn.disabled=true;receipt.textContent='Sending…';try{const r=await fetch('/api/assign',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({brief:brief.value})});const j=await r.json();receipt.textContent=j.accepted?'Queued for Producer in Paseo.':j.error;if(j.accepted)form.reset();}catch{receipt.textContent='Receipt unconfirmed. Check Paseo before retrying.';}finally{btn.disabled=false;}});
prepareLife();frame();refresh();setInterval(refresh,4200);
let wasLifeActive=lifeActive();
window.addEventListener('hashchange',()=>{
 if(wasLifeActive===lifeActive())return;
 wasLifeActive=lifeActive();lifeEpoch=performance.now();prepareLife();frame();
});
if(!reduced){
 const animate=(mode)=>{if(document.hidden||!['','#office','#quiet-office','#office-life'].includes(location.hash)||lifeActive()!==mode)return;now=performance.now();frame();};
 setInterval(()=>animate(false),240);setInterval(()=>animate(true),50);
}
