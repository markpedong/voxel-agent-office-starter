'use strict';
window.OfficeBuilding=(()=>{
 const ground=-3.26, band=-1.60, front=16, canvasW=660, canvasH=376;
 const wallPalettes={
  x:{wall:'#a96b55',brick:'#9b5d4d',corner:'#794b42',bottom:'#64564a',light:'#d39570',beam:'#dda17a',shadow:'#7f5547',glass:'#55747d',glassDark:'#425b66',glassLight:'#a1b6a7'},
  y:{wall:'#ca8865',brick:'#b77758',corner:'#995f4c',bottom:'#81705b',light:'#dda383',beam:'#e9b391',shadow:'#a46c51',glass:'#63868b',glassDark:'#507478',glassLight:'#bdcaaf'}
 };
 function plane({shape,P}, face,a,b,z0,z1,color){
  const p=(n,z)=>face==='x'?P(front,n,z):P(n,front,z);
  shape([p(a,z1),p(b,z1),p(b,z0),p(a,z0)],color);
 }
 function line({edge,P},face,a,b,z,color){
  const p=(n)=>face==='x'?P(front,n,z):P(n,front,z);
  edge([p(a),p(b)],color);
 }
 function cityFrame({rect,shape,edge},x,base,w,h,n){
  const depth=10+(n%3)*3, y=base-h, visible=['#8da49e','#a29d87','#91a3a6','#8c9ba3'][n%4], shadow=['#788f8b','#8c897a','#7b9196','#748891'][n%4];
  shape([[x,y],[x+depth,y-6],[x+w+depth,y-6],[x+w,y]],'#b6beb0');
  shape([[x+w,y],[x+w+depth,y-6],[x+w+depth,base-6],[x+w,base]],shadow);
  rect(x,y,w,h,visible);
  rect(x,y,w,2,'#c0c4aa');rect(x,base-2,w,2,shadow);
  for(let i=5;i<w-4;i+=10)for(let j=6;j<h-4;j+=8){
   rect(x+i,y+j,4,4,((i*3+j+n)%9<3)?'#d2c6a4':'#a8b4af');
   rect(x+i,y+j+4,4,1,shadow);
  }
  if(n%3===0){rect(x+6,y-8,9,6,'#8d9d93');edge([[x+5,y-8],[x+16,y-8]],'#adbaaa');}
 }
 function streetlamp({rect,P},x,y){
  const q=P(x,y,ground);rect(q[0]-2,q[1]-1,6,3,'#807d6c');
  rect(q[0],q[1]-19,2,18,'#59635c');rect(q[0]+1,q[1]-21,8,2,'#59635c');
  rect(q[0]+6,q[1]-19,5,3,'#e8d7a5');rect(q[0]+5,q[1]-20,7,1,'#788474');
 }
 function planter({box},x,y){
  box(x,y,ground,.63,.52,.23,'#b4a08b','#9b8b79','#8b7c68');
  box(x+.07,y+.07,ground+.20,.48,.40,.24,'#87a361','#668856','#57734b');
  box(x+.15,y+.10,ground+.40,.26,.22,.11,'#9ab575','#789959','#668450');
 }
 function backdrop(api){
  const {rect,shape,edge,P,flat}=api;
  for(let sy=0;sy<canvasH;sy+=16){
   const c=sy<90?(sy<45?'#adc6c9':'#b8cbca'):(sy<230?'#b7bcab':'#b5b5a0');
   rect(0,sy,canvasW,16,c);
  }
  const blocks=[[-17,106,52,74,0],[44,108,43,62,1],[99,104,51,72,2],[167,101,38,74,3],[213,102,52,62,0],[277,98,41,63,1],[330,98,44,54,3],[385,103,48,74,2],[444,108,58,68,0],[523,106,40,76,1],[577,107,43,59,2],[634,102,46,69,3]];
  for(const b of blocks)cityFrame(api,...b);
  shape([[0,105],[660,99],[660,129],[0,138]],'#9b9f92');
  edge([[0,105],[660,99]],'#cdcfb8');edge([[0,138],[660,129]],'#d0ccb5');
  for(let x=6;x<canvasW;x+=30)rect(x,119-Math.floor(x/78),14,1,'#d0ccb2');
  // City road shoulders cross below the building. The footprint masks their middle.
  flat(-4,-4,ground-.07,24,24,'#989a8e');
  flat(-1,-1,ground-.045,18,18,'#cec0a1');
  for(const k of [-.89,16.91]){
   for(let i=-1;i<17;i++){
    const shade=i%2?'#c5b69a':'#d1c3a5';
    flat(k,i,ground-.03,.26,.98,shade);flat(i,k,ground-.03,.98,.26,shade);
   }
  }
  for(let i=-2;i<19;i+=2){
   flat(i,18.0,ground-.03,1.15,.08,'#d0c79c');flat(18.0,i,ground-.03,.08,1.15,'#d0c79c');
  }
  for(let j=0;j<6;j++){
   flat(13.2+j*.33,17.04,ground-.02,.16,1.4,'#ddd9b4');
   flat(17.04,3.2+j*.33,ground-.02,1.4,.16,'#ddd9b4');
  }
  for(const [x,y] of [[.5,16.45],[16.45,.5],[7.2,16.55],[16.54,7.2],[13.2,16.45],[16.45,13.2]])planter(api,x,y);
  for(const [x,y] of [[2.5,16.7],[16.7,2.5],[11.4,16.7],[16.7,11.4]])streetlamp(api,x,y);
  // Near buildings visible at the corners, not behind or on top of the studio map.
  cityFrame(api,-22,190,45,60,2);cityFrame(api,614,198,54,73,1);
  for(const [x,y,c] of [[4,18.8,'#a2867c'],[18.6,4,'#879e94']]){
   const p=P(x,y,ground);
   shape([[p[0]-11,p[1]],[p[0],p[1]-6],[p[0]+12,p[1]],[p[0]+1,p[1]+6]],c);
   rect(p[0]-2,p[1]-4,6,2,'#bdc5b3');rect(p[0]+4,p[1]+2,2,2,'#5c615d');
  }
 }
 function facade(api){
  for(const face of ['x','y']){
   const c=wallPalettes[face];
   plane(api,face,0,front,ground,-.055,c.wall);
   for(let n=1;n<front;n+=.62)line(api,face,n,n+.38,ground+.69+((Math.floor(n*10)%7)*.17),c.brick);
   for(const z of [ground+.24, band,-.19]){
    plane(api,face,0,front,z-.045,z+.07,c.shadow);
    line(api,face,0,front,z+.056,c.beam);
   }
   for(const start of [1.15,3.69,6.24,8.78,11.32,13.85]){
    for(const low of [ground+.42,band+.29]){
     const a=start,b=start+1.03;
     plane(api,face,a-.07,b+.07,low-.05,low+.75,c.shadow);
     plane(api,face,a,b,low+.02,low+.66,c.glassDark);
     plane(api,face,a+.09,b-.07,low+.08,low+.58,c.glass);
     plane(api,face,a+.13,a+.23,low+.25,low+.55,c.glassLight);
     plane(api,face,a+.46,a+.52,low+.04,low+.62,c.shadow);
     plane(api,face,a-.09,b+.09,low-.07,low,c.beam);
    }
   }
   for(const n of [0,7.75,15.79]){
    plane(api,face,n,n+.20,ground,-.12,c.corner);
    line(api,face,n+.04,n+.15,-.13,c.light);
   }
  }
  // Readable entrance across the lower corner, with front steps.
  const side='y', c=wallPalettes.y;
  plane(api,side,7.12,8.47,ground,ground+1.31,c.shadow);
  plane(api,side,7.25,8.32,ground+.02,ground+1.18,'#52716c');
  plane(api,side,7.34,8.22,ground+.58,ground+1.08,'#8ca69c');
  plane(api,side,7.75,7.82,ground+.10,ground+1.12,'#486660');
  line(api,side,7.3,8.3,ground+1.19,c.beam);
  api.box(7.11,16,ground-.03,1.41,.28,.11,'#d0ab84','#a7866c','#94816a');
 }
 function trim(api){
  const c=wallPalettes;
  for(const face of ['x','y']){
   plane(api,face,0,front,-.15,-.013,c[face].shadow);
   line(api,face,0,front,-.035,c[face].beam);
  }
 }
 function laneCar({P,rect,box,flat},axis,place,tint){
  const alongX=axis==='x';
  const x=alongX?place:19.20,y=alongX?19.20:place;
  const z=ground+.018,length=1.12,width=.44,w=alongX?length:width,d=alongX?width:length;
  const local=(a,b,h=0)=>alongX?P(x+a,y+b,z+h):P(x+b,y+a,z+h);
  flat(x-.045,y-.045,z,w+.11,d+.115,'#808b7b');
  for(const at of [.23,.88]){
   const q=local(at,width,.018);rect(q[0]-1,q[1]-2,3,3,'#455755');rect(q[0],q[1]-1,1,1,'#8b9383');
  }
  box(x,y,z+.045,w,d,.14,...tint);
  box(x+(alongX?.27:.035),y+(alongX?.035:.27),z+.182,alongX?.51:.37,alongX?.37:.51,.113,'#b2c8be','#7f9b95','#6d8d86');
  box(x+(alongX?.33:.055),y+(alongX?.055:.33),z+.294,alongX?.36:.33,alongX?.33:.36,.047,...tint);
  const nose=local(alongX?.035:1.07,.24,.112),tail=local(alongX?1.07:.035,.24,.110);
  rect(nose[0]-1,nose[1],3,1,'#efe0aa');rect(tail[0],tail[1],2,1,'#be7866');
 }
 function street(api,elapsedMs=0,reduced=false){
  const t=Number.isFinite(elapsedMs)?Math.max(0,elapsedMs):0;
  // The lane centers stay outside x=16 and y=16. Entry/exit margins are off-canvas;
  // the cars don't teleport into view when the loop advances to another pass.
  const run=24.75;
  const lineA=reduced?7.8:-4.5+((t*.00175+8.3)%run);
  const lineB=reduced?9.6:20.25-((t*.00153+15.8)%run);
  laneCar(api,'y',lineA,['#b98470','#ab7668','#956656']);
  laneCar(api,'x',lineB,['#709c90','#60887f','#52766f']);
 }
 function sky({rect},elapsedMs=0,reduced=false){
  const t=Number.isFinite(elapsedMs)?Math.max(0,elapsedMs):0;
  const x=reduced?103:-22+((t*.018+125)%704);
  for(let i=0;i<3;i++){
   const dx=i*9,dy=i===1?2:0;
   const height=(reduced||Math.floor(t/230+i)%4<2)?1:0;
   const xx=Math.round(x)-dx,yy=9+dy+(reduced?0:Math.round(Math.sin(t*.0014+i)*2));
   rect(xx,yy,2,1,'#627e80');
   rect(xx-2,yy-height,2,1,'#6f8b88');
   rect(xx+2,yy-height,2,1,'#6f8b88');
   rect(xx-3,yy+(height?0:1),1,1,'#839994');
   rect(xx+4,yy+(height?0:1),1,1,'#839994');
  }
 }
 return {backdrop,facade,trim,street,sky};
})();
