import * as T from 'three';
import {painted,plane,tools} from './model';
import {lettering} from './campus';

export function communityCenter(){
 const {box,rod,shape,group,finish}=tools();
 const dark='#434a48',tan='#c8ab86';
 box(-15,-.12,0,91,.24,53,'#c79b69',0,'timber');
 box(-15,11.6,0,91,.18,53,'#6c6d65',0,'metal');
 for(const side of [-1,1]){
  box(-15+side*45.5,5.8,0,.24,11.6,53,'#d7d7cb');
  box(-15+side*45.35,1.18,0,.19,2.36,53,tan,0,'masonry');
  box(-15,5.8,side*26.5,91,11.6,.22,'#d3d3c9');
  box(-15,1.18,side*26.36,91,2.36,.17,tan,0,'masonry');
 }
 const court=painted(1200,680,c=>{
  c.fillStyle='#bc936d';c.fillRect(0,0,1200,680);
  let seed=33;const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let y=0;y<680;y+=7)for(let x=-random()*89;x<1200;){
   const w=49+random()*130;c.fillStyle='rgba(255,217,151,'+(.22+random()*.29)+')';c.fillRect(x,y,w-.65,6.65);x+=w;
  }
  c.strokeStyle='#3a403d';c.lineWidth=3;c.strokeRect(29,29,1142,622);c.beginPath();c.moveTo(600,29);c.lineTo(600,651);c.stroke();
  c.beginPath();c.arc(600,340,78,0,2*Math.PI);c.stroke();
  for(const right of [false,true]){
   c.save();if(right){c.translate(1200,0);c.scale(-1,1);}
   c.strokeRect(29,263,208,154);c.beginPath();c.arc(237,340,77,-Math.PI/2,Math.PI/2);c.stroke();
   c.beginPath();c.arc(71,340,244,-Math.PI/2,Math.PI/2);c.stroke();c.restore();
  }
  c.lineWidth=2;c.strokeStyle='#9c5549';c.strokeRect(211,106,778,468);
 });
 for(const [courtX,z] of [[-15,-17.2],[-15,0],[-15,17.2],[-45,-11],[-45,11]]){
  plane(group,court,28.8,16.8,courtX,.018,z,true,'timber');
  for(const side of [-1,1]){
   const x=courtX+side*13.51;
   box(x,3.67,z,.11,1.03,1.78,'#c0d1cd',0,'glass');
   box(x-side*.28,3.07,z,.43,.065,.076,'#9c4c2f',0,'metal');
   shape(new T.TorusGeometry(.23,.02,8,24).rotateX(Math.PI/2),x-side*.43,3.07,z,'#ad5837',[1,1,1],0,'metal');
   for(const off of [-.5,.5])rod(new T.Vector3(x+side*1.07,10.5,z+off),new T.Vector3(x,3.75,z),.057,.057,dark,'metal');
  }
 }
 const turf=painted(620,1000,c=>{
  c.fillStyle='#54804d';c.fillRect(0,0,620,1000);c.strokeStyle='#f1efda';c.lineWidth=4;c.strokeRect(14,14,592,972);
  for(let j=1;j<10;j++){const y=14+j*97.2;c.fillStyle='#eeeada';c.fillRect(14,y,592,j%2?2:4);
   if(j%2===0){c.font='bold 35px Arial';for(const x of [64,508])c.fillText(String(j*5),x,y-6);}
  }
 });
 plane(group,turf,27,45.72,15.4,.019,0,true,'turf');
 for(const x of [1.65,29.15])for(const side of [-1,1])box(x,.48,side*12.15,.12,.96,21.7,'#eeeede');
 for(const z of [-23,23])box(15.4,.48,z,27.6,.96,.14,'#eeeede');
 for(const z of [-10,10]){
  box(.55,4.15,z,.09,8.3,13.5,'#e4e4d8',0,'fabric');
  box(.55,1.66,z,.11,1.36,13.5,'#405d83',0,'fabric');
 }
 for(let z=-22;z<23;z+=5.5){
  box(-15,10.92,z,90.8,.59,.31,dark,0,'metal');
  for(const side of [-1,1]){
   box(-15+side*45.13,5.42,z,.35,10.83,.38,dark,0,'metal');
   box(-15+side*45.09,6.19,z+2.55,.13,1.83,3.56,'#9fb8bc',0,'glass');
   box(-15+side*44.99,6.19,z+2.55,.09,1.85,.06,dark,0,'metal');
  }
  for(const x of [-54,-43,-33,-24,-13,-3,9,21])box(x,10.54,z,1.82,.09,.78,'#fff4d5');
 }
 box(0,1.16,26.17,2.73,2.32,.12,'#647675',0,'metal');
 const exit=plane(group,lettering('EXIT'),1.25,.35,0,2.66,26.08,false);exit.rotation.y=Math.PI;
 return finish();
}
export function communityBlocked(x:number,z:number){
 if(x< -59.78||x>29.78||Math.abs(z)>25.95)return true;
 if(Math.abs(x-.55)<.30 && Math.abs(Math.abs(z)-10)<6.95)return true;
 if(Math.abs(Math.abs(z)-23)<.23 && x>1.4&&x<29.45)return true;
 return (Math.abs(x-1.65)<.25||Math.abs(x-29.15)<.25)&&Math.abs(z)<23.2 && Math.abs(z)>1.15;
}
