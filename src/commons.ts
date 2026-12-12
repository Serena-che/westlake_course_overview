import * as T from 'three';
import {painted,plane,tools} from './model';
import {inscription} from './entrances';

export const commonsBalconyHeight=3.24;
const edge=5.25,bridge=4.23;
const stair={left:6.62,right:8.66,bottom:3.78,top:-3.73,steps:20};
const stairRun=(stair.bottom-stair.top)/stair.steps;
const benchLocations=[[-4.73,-2.08],[-4.73,1.98],[4.73,-2.08],[4.73,1.98]];

export function commonsElevation(x:number,z:number,previous:number):number|undefined{
 if(Math.abs(x)>8.72||Math.abs(z)>5.73)return;
 if(x>=stair.left+.12&&x<=stair.right-.12&&z>=stair.top&&z<=stair.bottom){
  const height=Math.max(0,Math.ceil((stair.bottom-z)/stairRun)*commonsBalconyHeight/stair.steps);
  if(Math.abs(height-previous)<.235)return height;
  return;
 }
 if(x>stair.left-.14&&z>=stair.top&&z<=stair.bottom)return;
 if(previous>commonsBalconyHeight-.24){
  if(Math.abs(x)>edge+.18||Math.abs(z)>bridge+.18)return commonsBalconyHeight;
  return;
 }
 if(previous>.24)return;
 if(benchLocations.some(([bx,bz])=>Math.abs(x-bx)<.42&&Math.abs(z-bz)<1.05))return;
 if(Math.abs(Math.abs(x)-5.6)<.33&&Math.abs(Math.abs(z)-4.03)<.33)return;
 if(x<-6.58&&Math.abs(z+.60)<.84)return;
 return 0;
}

export function commonsBlocked(x:number,z:number){
 return commonsElevation(x,z,0)!==0;
}

export function commonsInterior(){
 const kit=tools(),{box,cyl,group,rand}=kit;
 const navy='#233a58',cream='#ede9d7',trim='#566376',wood='#81573e',red='#873341';
 const deck=commonsBalconyHeight;
 box(0,-.11,0,18,.22,12,cream,0,'paving');
 box(0,6.43,0,18,.17,12,'#e9e7d9',0,'acoustic');

 const floor=painted(1024,944,c=>{
  c.fillStyle='#172c4d';c.fillRect(0,0,1024,944);
  c.fillStyle='#9a3543';c.fillRect(185,170,654,604);
  c.fillStyle='#203c61';c.fillRect(237,221,550,502);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#a43b49';
  c.font='bold 565px Georgia';c.fillText('W',512,484,503);
  for(let i=0;i<38500;i++){
   const x=rand()*1024,y=rand()*944,shade=rand();
   c.fillStyle=shade>.5?'rgba(236,235,232,.20)':'rgba(5,8,21,.24)';
   c.fillRect(x,y,shade*2+.4,shade*2+.4);
  }
  c.strokeStyle='#b6bac020';c.lineWidth=.9;
  for(let x=0;x<=1024;x+=128){c.beginPath();c.moveTo(x,0);c.lineTo(x,944);c.stroke();}
  for(let y=0;y<=944;y+=118){c.beginPath();c.moveTo(0,y);c.lineTo(1024,y);c.stroke();}
 });
 const inset=plane(group,floor,10.57,8.39,0,.008,0,true,'paving');
 inset.name='commons-terrazzo-w';
 if(inset.material instanceof T.MeshStandardMaterial)inset.material.roughness=.38;

 for(const side of [-1,1]){
  box(side*9,3.18,0,.16,6.36,12,cream,0,'masonry');
  box(0,3.18,side*6,18,6.36,.16,cream,0,'masonry');
  box(side*8.89,5.95,0,.09,.48,11.87,trim,0,'masonry');
  box(0,5.95,side*5.88,17.85,.48,.09,trim,0,'masonry');
  if(side<0)box(-7.125,deck-.17,0,3.75,.34,12,cream,0,'paving');
  for(const x of [-5.6,5.6])box(x,deck/2,side*4.03,.38,deck,.39,'#f6f2e5');
  box(0,deck-.17,side*(bridge+6)/2,10.51,.34,6-bridge,cream,0,'paving');
  box(side*edge,deck+.17,0,.16,.92,2*bridge,'#f5f0e2');
  box(side*edge,deck+.66,0,.22,.10,2*bridge,wood,0,'timber');
  box(0,deck+.16,side*bridge,10.5,.90,.17,'#f5f0e2');
  box(0,deck+.65,side*bridge,10.5,.11,.22,wood,0,'timber');
  for(const z of [-3.55,-1.78,0,1.78,3.55])box(side*(edge-.105),deck-.08,z,.12,1.46,.10,navy,0,'metal');
  for(const x of [-4.45,-2.23,0,2.23,4.45])box(x,deck-.07,side*(bridge-.105),.10,1.43,.12,navy,0,'metal');
 }
 const strip=stair.left-edge;
 box(edge+strip/2,deck-.17,0,strip,.34,12,cream,0,'paving');
 for(const [start,end] of [[-6,stair.top],[stair.bottom,6]]){
  box((stair.left+9)/2,deck-.17,(start+end)/2,9-stair.left,.34,end-start,cream,0,'paving');
 }
 for(const x of [stair.left,stair.right]){
  kit.rod(new T.Vector3(x,.94,stair.bottom),new T.Vector3(x,deck+.94,stair.top),.038,.038,wood,'timber');
  for(let i=0;i<=stair.steps;i+=4){
   const y=i*deck/stair.steps,z=stair.bottom-i*stairRun;
   cyl(x,y+.45,z,.027,.027,.90,navy,12,'metal');
  }
 }
 for(const z of [-4.74,-3.14,-1.57,0,1.57,3.14,4.74]){
  for(const x of [-6.9,0,6.9]){
   box(x,6.30,z,1.95,.085,.60,'#9ca8ab',0,'metal');
   box(x,6.246,z,1.84,.046,.49,'#fffde8');
  }
 }
 for(const z of [-3.1,-.15,2.8])for(const x of [-6.42,6.13]){
  box(x,deck-.39,z,1.16,.075,.42,'#fff8e1');
 }
 const glazing=painted(512,380,c=>{
  const glass=c.createLinearGradient(0,0,200,380);
  glass.addColorStop(0,'#e4f0ed');glass.addColorStop(.55,'#aac2cc');glass.addColorStop(1,'#7c98ac');
  c.fillStyle=glass;c.fillRect(0,0,512,380);
  c.fillStyle='#e4f4f0';c.beginPath();c.moveTo(40,0);c.lineTo(215,0);c.lineTo(118,380);c.lineTo(0,380);c.fill();
  c.fillStyle='#2e4053';
  c.fillRect(0,0,512,13);c.fillRect(0,367,512,13);
  for(const x of [0,166,334,499])c.fillRect(x,0,13,380);
  c.fillRect(0,237,512,9);
 });
 for(const x of [-4.15,4.15]){
  box(x,4.74,-5.88,2.45,1.89,.10,trim,0,'metal');
  plane(group,glazing.clone(),2.33,1.78,x,4.74,-5.819,false);
 }
 glazing.dispose();
 for(const [x,z] of benchLocations){
  const face=x<0?1:-1;
  for(let i=0;i<5;i++)box(x+(i-2)*.093,.45,z,.074,.065,1.8,red,0,'metal');
  for(let i=0;i<4;i++)box(x-face*.235,.57+i*.079,z,.05,.052,1.8,red,0,'metal');
  for(const dz of [-.71,.71])box(x,.217,z+dz,.47,.427,.065,navy,0,'metal');
 }
 for(const z of [-3.1,3.37]){
  cyl(-6.03,.37,z,.25,.22,.74,'#454b54',20,'metal');
  cyl(-6.03,.743,z,.264,.264,.045,'#242b35',20,'metal');
  cyl(-6.03,.77,z,.175,.175,.018,'#151c25',20);
 }
 box(-7.42,.71,-.60,.76,.11,1.56,'#a13743',0,'fabric');
 for(const z of [-1.28,.08])box(-7.42,.34,z,.57,.64,.043,trim,0,'metal');
 box(-7.44,.78,-.74,.46,.022,.35,'#e9e4d0');
 box(-7.37,.79,-.24,.27,.036,.25,'#e9e4d0');
 inscription(group,['WESTLAKE COMMONS'],0,2.7,-5.86,4.2,.36);

 box(0,4.84,-5.82,5.4,1.45,.09,navy,0,'fabric');
 const emblem=painted(384,224,c=>{
  c.clearRect(0,0,384,224);c.font='bold 205px Georgia';c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#fff2df';c.lineWidth=10;
  c.strokeText('W',192,126);c.fillStyle='#b83143';c.fillText('W',192,126);
 });
 plane(group,emblem,2.37,1.38,0,4.88,-5.763,false).material.transparent=true;

 // Visible stair treads match the elevation increments used by movement.
 for(let i=0;i<stair.steps;i++){
  const y=(i+1)*deck/stair.steps;
  const z=stair.bottom-(i+.5)*stairRun;
  box((stair.left+stair.right)/2,y/2,z,stair.right-stair.left,y,stairRun+.006,'#c2bbaa',0,'concrete');
  box((stair.left+stair.right)/2,y-.013,z+stairRun/2,stair.right-stair.left,.023,.033,navy,0,'metal');
 }
 return kit.finish();
}
