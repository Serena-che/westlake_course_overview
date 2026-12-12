import {doors,stadiumGate,tennisPoint,tennisRotation} from './campus';
import {commonsPorticoPose} from './entrances';
import places from '../public/places.json';
import type {Point} from './campus';
import {auditoriumBay,classroomBays,classroomIds,gymBay,hallEnd,hallHalf,lobbyBay,lobbyHalfLength,peBay,rehearsalBays,roomFrame,toBuilding,toLocal} from './interiorLayout';

export type Position={at:Point;yaw:number;pitch?:number;elevation?:number};
export type Jump={room:string|null;position:Position};

// Each side describes the doorway as seen from within its own tour scene.
type Side={room:string|null;at:Point;yaw:number;label:string;width:number;base:number;draw:boolean};
function side(room:string|null,x:number,z:number,yaw:number,label:string,draw=false,width=2.24,base=0):Side{
 return {room,at:[x,z],yaw,label,width,base,draw};
}
function offset(d:Side,distance:number):Point{
 return [d.at[0]+Math.sin(d.yaw)*distance,d.at[1]+Math.cos(d.yaw)*distance];
}
export type Passage={id:string;face:Side;at:Point;destination:Jump};
const half=Math.PI/2,back=Math.PI;

const lobbyEntry=side('pacLobby',0,lobbyHalfLength-.22,back,'Go outside',true);
// Project both door faces from a single threshold, inset slightly to clear the rendered wall.
function join(room:string,wall:Point,yaw:number,target:string,label:string,returnLabel:string,width=2.24){
 const f=roomFrame(room),other=roomFrame(target);
 const reverse=toLocal(other,toBuilding(f,wall));
 const otherYaw=f.yaw+yaw+back-other.yaw;
 function face(id:string,p:Point,angle:number,text:string){
  const d=side(id,...p,angle,text,true,width,-roomFrame(id).y);
  d.at=offset(d,.27);return d;
 }
 return [face(room,wall,yaw,label),face(target,reverse,otherYaw,returnLabel)] as [Side,Side];
}
const gymDoors=join('corridor',[hallHalf,gymBay],-half,'gym','Competition Gym','Classroom corridor');
const gymHallDoor=gymDoors[0];
const connections:[Side,Side][]=[
 join('pacLobby',[-hallHalf,rehearsalBays.band],half,'band','Band Room','PAC hallway',1.7),
 join('pacLobby',[-hallHalf,rehearsalBays.choir],half,'choir','Choir Room','PAC hallway',1.7),
 join('pacLobby',[-hallHalf,9],half,'commonsHall','Commons','PAC hallway'),
 join('pacLobby',[hallHalf,auditoriumBay],-half,'pac','PAC auditorium','PAC hallway',1.65),
 join('corridor',[hallHalf,lobbyBay],-half,'pacLobby','PAC hallway','Classroom corridor'),
 gymDoors,
 join('corridor',[0,hallEnd],back,'ninth','Ninth Grade Center','Classroom corridor'),
 join('corridor',[hallHalf,peBay],-half,'pe','PE Gym','Classroom corridor'),
 ...classroomIds.map(id=>join('corridor',[-hallHalf,classroomBays[id]],half,id,'Enter '+places.find(p=>p.id===id)!.name,'Return to classroom corridor',1.55)),
];
const indoorEntry:Record<string,Side>={
 commonsHall:side('commonsHall',0,5.8,back,'Go outside',true),pac:lobbyEntry,corridor:side('corridor',-hallHalf+.27,2,half,'Go outside',true),ninth:side('ninth',0,9.64,back,'Go outside'),
 pe:side('pe',16.53,6.3,-half,'Go outside',true),aquatics:side('aquatics',-11,20.24,back,'Go outside',true),
 robotics:side('robotics',0,4.78,back,'Go outside',false,3.3),wacc:side('wacc',0,26.03,back,'Go outside',false,2.75),
};
for(const d of doors){
 const yaw=d.heading??0,depth=d.id==='pac'?1.62:d.id==='corridor'?1.41:1.76;
 const porch=d.id==='commonsHall'?commonsPorticoPose:{x:0,z:0,yaw:0};
 const doorYaw=yaw+porch.yaw;
 const x=d.at[0]+Math.cos(yaw)*porch.x+Math.sin(yaw)*porch.z-Math.sin(doorYaw)*depth;
 const z=d.at[1]-Math.sin(yaw)*porch.x+Math.cos(yaw)*porch.z-Math.cos(doorYaw)*depth;
 const outer=side(null,x,z,doorYaw,'Enter '+d.label,false,d.heading===undefined?2.95:2.35);
 connections.push([outer,indoorEntry[d.id]]);
}
// These openings are already walkable. Clicking crosses the same threshold.
for(const [at,yaw,width,name] of [
 [stadiumGate,-half,6.3,'stadium'],
 [tennisPoint(-15,0),tennisRotation-half,3.3,'tennis courts'],
] as const){
 connections.push([side(null,...at,yaw,'Enter '+name,false,width),side(null,...at,yaw+back,'Leave '+name,false,width)]);
}
function arrive(d:Side,distance=d.room?1.05:3.8):Jump{
 return {room:d.room,position:{at:offset(d,distance),yaw:d.yaw+Math.PI}};
}
export function lobbyVisit(){return arrive(lobbyEntry,2.8);}
export function gymVisit():Jump{
 return {room:'corridor',position:{at:offset(gymHallDoor,2.6),yaw:gymHallDoor.yaw}};
}
export function passages(room:string|null){
 const result:Passage[]=[];
 function add(face:Side,to:Side,destination=arrive(to)){
  result.push({id:'door-'+face.label,face,at:offset(face,room?0.32:1.55),destination});
 }
 for(const [a,b] of connections){
  if(a.room===room)add(a,b);
  if(b.room===room)add(b,a);
 }
 return result;
}
