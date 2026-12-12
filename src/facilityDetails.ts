import * as T from 'three';
import {painted,plane} from './model';
import type {tools} from './model';

type Kit=ReturnType<typeof tools>;
type Point=[number,number];

// Roof sections are built in local coordinates so the eaves follow the façade.
export function roofSection(kit:Kit,profile:Point[],depth:number,x:number,y:number,z:number,rotation:number,color:string){
 const s=new T.Shape();profile.forEach(([u,v],i)=>i?s.lineTo(u,v):s.moveTo(u,v));s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false});g.translate(0,0,-depth/2);
 kit.shape(g,x,y,z,color,[1,1,1],rotation,'metal');
}

export function facade(kit:Kit,id:string,p:Point[],height:number){
 const {box}=kit;
 const [a,b]=id==='ninth'?[p[5],p[6]]:[p[2],p[3]];
 const dx=b[0]-a[0],dz=b[1]-a[1],width=Math.hypot(dx,dz),angle=Math.atan2(-dz,dx);
 const cs=Math.cos(angle),sn=Math.sin(angle);
 // Choose the public-facing side of this edge irrespective of vertex winding.
 const midX=(a[0]+b[0])/2,midZ=(a[1]+b[1])/2;
 const side=Math.sign(p.reduce((sum,v)=>sum+(midX-v[0])*sn+(midZ-v[1])*cs,0))||1;
 const point=(u:number,v:number):Point=>[midX+cs*u+sn*v*side,midZ-sn*u+cs*v*side];
 function panel(u:number,y:number,v:number,w:number,h:number,d:number,color:string,surface:Parameters<Kit['box']>[8]='metal'){
  const [x,z]=point(u,v);box(x,y,z,w,h,d,color,angle,surface);
 }
 const depth=id==='ninth'?11:id==='aquatics'?21:15;
 const [cx,cz]=point(0,-depth/2+.9);
 const rise=id==='ninth'?2.35:id==='aquatics'?2.65:1.72;
 roofSection(kit,[[-width*.53,0],[0,rise],[width*.53,0],[width*.53,-.19],[0,rise-.19],[-width*.53,-.19]],depth,cx,height,cz,angle,'#a6afb3');
 const [gx,gz]=point(0,.16);
 roofSection(kit,[[-width/2,0],[0,rise-.12],[width/2,0]],.24,gx,height,gz,angle,'#a6aba8');
 panel(0,height-.34,.58,width+.5,.47,.24,'#67757b');
 if(id==='ninth'){
  panel(0,5.05,.39,width,.17,.12,'#ded2b6');
  for(let u=-width/2+1.8;u<width/2-1.1;u+=3.15){
   for(const y of [2.32,7.05]){
    panel(u,y,.43,2.18,3.05,.16,'#567577','glass');
    for(const h of [-1.4,-.5,.5,1.4])panel(u,y+h,.56,2.22,.06,.06,'#323e3c');
    panel(u,y,.57,.07,3.05,.06,'#303c39');
   }
  }
  panel(0,3.8,2.6,9,.33,5.1,'#424e4a');
  for(const u of [-3.9,3.9])panel(u,1.88,4.7,.61,3.75,.61,'#9a967f','masonry');
 }else{
  const bays=Math.max(3,Math.floor(width/4.1)),bay=width/bays;
  for(let i=0;i<bays;i++){
   const u=(i+.5)*bay-width/2;
   panel(u,2.16,.47,bay-.29,3.6,.16,id==='aquatics'?'#70909b':'#3a645a','glass');
   for(let j=0;j<5;j++)panel(u,.38+j*.89,.59,bay-.17,.07,.07,'#9da5a4');
   for(const s of [-.25,.25])panel(u+s*bay,2.16,.58,.065,3.6,.07,'#98a5a6');
   if(id==='aquatics')panel(u,height-.86,.51,bay-.37,.65,.13,'#567789','glass');
   if(id==='robotics')panel(u,height-.49,1.7,.14,.22,3.3,'#5b6261');
  }
 }
}

export function poolHall(kit:Kit){
 const {group,box,shape,rod}=kit;
 const beam=(x:number,y:number,z:number,bx:number,by:number,bz:number,r:number)=>
  rod(new T.Vector3(x,y,z),new T.Vector3(bx,by,bz),r,r,'#ecebe3','metal');
 const pitch=(x:number)=>9.98-Math.abs(x)*.235;
 for(const s of [-1,1]){
  const geo=new T.BoxGeometry(13.99,.18,41.2).rotateZ(-s*Math.atan(.235));
  shape(geo,s*6.75,pitch(6.75)+.36,0,'#d4d6d2',[1,1,1],0,'metal');
 }
 for(let x=-13;x<14;x+=1.1)box(x,pitch(x)+.18,0,.10,.15,41,'#b9c3c1',0,'metal');
 for(let z=-19;z<20;z+=3.8){
  for(let x=-13.5;x<13.4;x+=2.7){
   beam(x,pitch(x),z,x+2.7,pitch(x+2.7),z,.082);
   beam(x,pitch(x)-.64,z,x+2.7,pitch(x+2.7)-.64,z,.066);
   beam(x,pitch(x)-.64,z,x+1.35,pitch(x+1.35),z,.048);
   beam(x+1.35,pitch(x+1.35),z,x+2.7,pitch(x+2.7)-.64,z,.048);
  }
  for(const x of [-8,8])box(x,pitch(x)-.81,z,2.15,.09,.26,'#fff9da');
 }
 for(const s of [-1,1])for(let j=0;j<7;j++){
  const z=-17.1+j*5.7;
  box(s*13.32,2.35,z,.11,3.95,4.94,'#9eb6bb',0,'glass');
  for(let k=0;k<=4;k++)box(s*13.22,.43+k*.97,z,.10,.073,4.96,'#d2d6cf',0,'metal');
  for(const offset of [-2.43,-.81,.81,2.43])box(s*13.21,2.36,z+offset,.11,3.93,.064,'#c4cbc6',0,'metal');
 }
 const tile=painted(256,256,c=>{
  let state=53;for(let i=0;i<16;i++)for(let j=0;j<16;j++){state=state*16807%2147483647;
   c.fillStyle='#a9aaa2';c.fillRect(i*16,j*16,16,16);c.fillStyle=['#555957','#81847f','#d5d4ca','#f2efe3','#a7a79e'][state%5];c.fillRect(i*16+1,j*16+1,15,15);}
 });tile.wrapS=tile.wrapT=T.RepeatWrapping;
 for(const s of [-1,1]){
  const edge=tile.clone();edge.repeat.set(.72,31);plane(group,edge,.74,36.05,s*9.38,.039,0,true,'concrete');
  const end=tile.clone();end.repeat.set(16,.65);plane(group,end,19.5,.65,0,.039,s*18.34,true,'concrete');
 }
 tile.dispose();
 for(const z of [-13,2.2]){
  beam(-10,2.58,z,10,2.58,z,.012);
  for(let k=0;k<38;k++){
   const flag=new T.BufferGeometry();
   flag.setAttribute('position',new T.Float32BufferAttribute([-.21,0,0,0,-.36,.045,.21,0,0,.21,0,0,0,-.36,.045,-.21,0,0],3));
   flag.computeVertexNormals();shape(flag,-9.6+k*.52,2.57,z,k%2?'#365e99':'#eeeee4',[1,1,1],0,'fabric');
  }
 }
 const display=painted(720,280,c=>{
  c.fillStyle='#191d20';c.fillRect(0,0,720,280);c.fillStyle='#d7d6ca';c.font='bold 26px Arial';c.fillText('EVENT       HEAT         HOME       GUEST',30,44);
  c.fillText('LANE      PLACE                TIME',30,101);
  c.fillStyle='#fb633d';c.font='40px monospace';for(let i=0;i<3;i++)c.fillText('0'+(i+1)+'         –          – – . – –',44,155+49*i);
 });
 plane(group,display,5.5,2.12,0,5.25,-20.35,false);
}
