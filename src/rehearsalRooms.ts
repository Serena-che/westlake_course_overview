import * as T from 'three';
import {musicStand,rehearsalChair} from './rehearsalFurniture';
import {tools,plane} from './model';
import {lettering} from './campus';
import {footprints} from './interiorLayout';

export type RehearsalRoom='band'|'choir';
export function isRehearsalRoom(room:string|null):room is RehearsalRoom{
 return room==='band'||room==='choir';
}

const bandSeats=[-3.45,-2.05,-.75,.75,2.05,3.45].flatMap(x=>[-1.8,-.32,1.18].map(z=>({x,z:z-Math.abs(x)*.12})));
const risers=[
 {z:-1.03,y:.12,width:3.9},
 {z:-2.02,y:.24,width:4.2},
 {z:-3.01,y:.36,width:4.5},
];
export function rehearsalBlocked(room:RehearsalRoom,x:number,z:number){
 const [width,depth]=footprints[room];
 if(Math.abs(x)>width/2-.27||Math.abs(z)>depth/2-.27)return true;
 if(room==='band')return bandSeats.some(seat=>Math.abs(x-seat.x)<.37&&Math.abs(z-seat.z)<.56)||
  (Math.abs(x)>1.25&&Math.abs(x)<4.32&&z>3.72)||(x>3.68&&z<-2.02);
 return (Math.abs(x+1.75)<.97&&Math.abs(z+.16)<.70)||(Math.abs(x)<2.39&&z<-3.58);
}

export function rehearsalRoom(room:RehearsalRoom){
 const k=tools(),[width,depth]=footprints[room];
 const band=room==='band',end=depth/2;
 const trim=band?'#264b72':'#744655';
 const steel='#444d59',oak='#b5936c';
 k.group.name=room+'-rehearsal';
 k.box(0,-.10,0,width,.20,depth,band?'#aaa79c':oak,0,band?'concrete':'timber');
 k.box(0,4.35,0,width,.17,depth,'#efeadc',0,'acoustic');
 for(const side of [-1,1]){
  k.box(side*width/2,2.15,0,.14,4.3,depth,'#dfd5c3');
  k.box(0,2.15,side*end,width,4.3,.14,'#e0d7c8');
  for(let i=-3;i<=3;i++){
   const z=i*depth/8;
   k.box(side*(width/2-.14),2.55,z,.13,1.87,.67,i%2===0?trim:'#928972',0,'acoustic');
  }
 }
 for(const z of [-depth*.27,0,depth*.27])for(const x of [-width*.28,width*.28]){
  k.box(x,4.16,z,1.8,.085,.48,'#838483',0,'metal');
  k.box(x,4.108,z,1.68,.045,.40,'#fff2cd');
 }
 const sign=plane(k.group,lettering(band?'WESTLAKE BAND':'WESTLAKE CHOIR',band?'CONCERT REHEARSAL':'CHORAL REHEARSAL'),4.1,.85,0,3.15,-end+.105,false);
 sign.name=room+'-rehearsal-sign';
 // Chair and stand geometry share the same seat positions used by collision checks.
 if(band){
  for(const {x,z} of bandSeats){
   rehearsalChair(k,x,z);
   musicStand(k,x,z-.24,1.03);
  }
  k.rounded(0,.09,-3.22,1.45,.18,.85,.055,oak,'timber');
  musicStand(k,0,-3.04,1.22);
  for(const x of [-3.73,-2.97,-2.21,-1.45,1.45,2.21,2.97,3.73]){
   k.box(x,.93,end-.43,.72,1.79,.60,'#b7aa97',0,'timber');
   k.box(x,.94,end-.745,.62,1.67,.035,trim,0,'metal');
   k.box(x+.21,1.03,end-.77,.06,.16,.035,'#c4c7c6',0,'metal');
  }
  // Suspended cymbal, concert bass drum and snare.
  k.cyl(4.32,.72,-3.55,.018,.023,1.36,steel,12,'metal');
  k.shape(new T.SphereGeometry(1,24,12),4.32,1.39,-3.55,'#c6a458',[.32,.042,.32],0,'metal');
  k.shape(new T.CylinderGeometry(.46,.46,.34,36).rotateX(Math.PI/2),4.32,.61,-2.56,'#864a39',[1,1,1],0,'timber');
  k.shape(new T.CylinderGeometry(.455,.455,.02,36).rotateX(Math.PI/2),4.32,.61,-2.38,'#e4dcc7');
  for(const x of [4,4.64])k.rod(new T.Vector3(x,.02,-2.36),new T.Vector3(x,.55,-2.52),.025,.018,steel,'metal');
  k.cyl(3.94,.75,-3.12,.17,.17,.15,'#bcc4c2',24,'metal');
  k.cyl(3.94,.833,-3.12,.175,.175,.016,'#eee5cf',24);
  k.cyl(3.94,.34,-3.12,.02,.02,.68,steel,12,'metal');
 }else{
  for(const {z,y,width} of risers){
   k.box(0,y/2,z,width,y,1.025,'#514e57',0,'fabric');
   k.box(0,y-.025,z+.498,width,.035,.044,'#a4a6aa',0,'metal');
  }
  k.box(0,.89,-3.56,4.5,.061,.06,steel,0,'metal');
  for(const x of [-2.22,-1.11,0,1.11,2.22])k.cyl(x,.61,-3.56,.024,.024,.53,steel,12,'metal');
  k.rounded(-1.75,.60,-.47,1.63,1.18,.61,.035,'#352f2c','timber');
  k.rounded(-1.75,.78,-.04,1.60,.09,.34,.02,'#423836','timber');
  for(let i=0;i<27;i++){
   const x=-2.45+i*.052;
   k.box(x,.837,-.038,.049,.024,.264,'#ece8da');
   if([0,1,3,4,5].includes(i%7))k.box(x+.023,.86,-.085,.026,.034,.154,'#29282c');
  }
  k.rounded(-1.75,.47,.33,.74,.077,.35,.032,'#363035','fabric');
  for(const x of [-2.03,-1.47])for(const z of [.20,.45])k.box(x,.215,z,.049,.43,.049,'#453a34',0,'timber');
  musicStand(k,.65,.38,1.22);
  const board=plane(k.group,lettering('CHAPARRAL CHOIR','BREATH  ·  BLEND  ·  DICTION'),2.68,.55,1.49,1.88,-end+.12,false);
  board.name='choir-warmup-board';
 }
 return k.finish();
}
