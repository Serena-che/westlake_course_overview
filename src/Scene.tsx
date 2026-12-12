import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';
import places from '../public/places.json';
import {classroomDecor} from './classroomDecor';
import {boardTexture,interior,painted,plane,tools} from './model';
import {commonsFrontage,exteriorBlocked,exteriorEyeLevel,landmarks,lettering,outdoorCampus,palette,site,stadiumGate,start,tennisPoint,tennisRotation} from './campus';
import {academicHall,hallElevation,isHall,storey} from './halls';
import {parkingLabel} from './grounds';
import {communityCenter,communityBlocked} from './communityCenter';
import {learningSpace,tableBlocked} from './learningSpaces';
import {venue} from './venues';
import {character} from './characters';
import {TeacherFire} from './TeacherFire';
import {walkingSurface} from './walkingSurface';
import {passages,gymVisit,lobbyVisit} from './tourDoors';
import type {Jump,Position,Passage} from './tourDoors';
import {pacHallway} from './pacHallway';
import {commonsInterior,commonsBlocked,commonsElevation,commonsBalconyHeight} from './commons';
import {tourOffice} from './office';
import {classroomSize,deskColumns,deskRows,footprints,lobbyHalfLength,roomFrame,sharesBuilding} from './interiorLayout';
import {playerPosition,poseInstrumentPlayer} from './playingPose';
import {guideAppearance} from './staffAppearance';
import {PlayedInstrument} from './PlayedInstrument';
import {isRehearsalRoom,rehearsalBlocked,rehearsalRoom} from './rehearsalRooms';
import {orchestraBlocked,orchestraRoom,instruments,type Instrument} from './orchestra';
import {QuizLaptop} from './QuizLaptop';
import {stations,type Subject} from './quizStations';
import Sky from './Sky';
import type {Point} from './campus';

export type Board={note:string;points:number[][]};
export type {Position,Jump} from './tourDoors';
export type Action={id:string;at:Point;label:string;run:()=>void};
export type Chaser={name:string;guideId:string};
type Props={
 room:string|null;position:Position;serial:number;board:Board;course:string;staffName?:string;coursePreview?:string;lesson?:string; started:boolean;thirdPerson:boolean;flying:boolean;speaker:string|null;
 heldInstrument:Instrument|null;bowString:number;onInstrumentAudioError:(message:string)=>void;onInstrument:(name:Instrument)=>void;chaser:Chaser|null;onCatch:()=>void;onQuiz:(subject:Subject)=>void;onRoom:(jump:Jump)=>void; onTalk:(id:string,role:'host'|'student',name:string)=>void;
 onAction:(action:Action|null)=>void;onPlace:(name:string)=>void;onLock:(active:boolean)=>void;
};
const roomsWithDesks=['math','science','english','office','csLab'];
const sportRooms=['gym','pac','aquatics','wacc','pe'];
const roomsWithBoards=[...roomsWithDesks,'ninth'];
const spawn:Position={at:[1.85,4.2],yaw:0};
const venueSpawn:Record<string,Position>={
 band:{at:[0,3.2],yaw:0,pitch:-.07},choir:{at:[0,2.35],yaw:0,pitch:-.06},
 orchestra:{at:[0,3],yaw:0,pitch:-.09},pac:{at:[4.32,16.8],yaw:.135,pitch:-.095},gym:{at:[0,7],yaw:0},pe:{at:[0,7],yaw:0},
 robotics:{at:[0,3.65],yaw:0},wacc:{at:[-14,21],yaw:-.36},aquatics:{at:[-11,13],yaw:-.27},
};
function insidePosition(id:string):Position{
 if(roomsWithDesks.includes(id))return {at:[1.85,classroomSize(id)[1]/2-1.15],yaw:0};
 return isHall(id)?{at:[0,8.35],yaw:0}:venueSpawn[id]??spawn;
}
const outsideGuides=[
 {id:'commons',at:[start[0]+2.7,start[1]-7.8],role:'host'},
 {id:'commons',at:site(501,441),role:'student'},
 {id:'stadium',at:site(497,249),role:'host'},
 {id:'stadium',at:site(459,251),role:'student'},
 {id:'tennis',at:tennisPoint(-19,1.95),role:'host'},
] as {id:string;at:Point;role:'host'|'student'}[];
function guides(room:string|null){
 if(!room)return outsideGuides;
 if(room==='commonsHall')return [
  {name:'Casey',at:[-3.55,1.62]},
  {name:'Taylor',at:[-3.83,-2.72]},
  {name:'Robin',at:[-1.48,-2.35]},
  {name:'Jules',at:[2.15,-1.72]},
  {name:'Adrian',at:[3.49,.92]},
  {name:'Parker',at:[3.85,-3.08]},
 ].map(({name,at})=>({id:'commons-'+name,role:'student' as const,at:at as Point,ambient:name}));
 if(room==='pacLobby')return [];
 if(isRehearsalRoom(room)||room==='orchestra'){
  const at:Point=room==='band'?[-1.75,-3.38]:room==='choir'?[1.27,1.15]:[-1.7,.55];
  return [{id:room,at,role:'host' as const}];
 }
 if(room==='office')return [{id:room,at:[-1.6,-1.8] as Point,role:'host' as const},{id:room,at:[2.3,1.4] as Point,role:'student' as const}];
 if(room==='robotics')return [{id:room,at:[-1,.2] as Point,role:'host' as const}];
 if(isHall(room))return [{id:room,at:[-1.8,-6] as Point,role:'host' as const},{id:room,at:[2.4,.4] as Point,role:'student' as const}];
 if(roomsWithDesks.includes(room)){
  const [w,d]=classroomSize(room);
  return [{id:room,at:[-.85,1-d/2] as Point,role:'host' as const},{id:room,at:[.33*w,d/2-.81] as Point,role:'student' as const}];
 }
 const host:Point=room==='pac'?[4.32,12.8]:room==='aquatics'?[-11,7]:[-2.05,-3.2];
 const student:Point=room==='pac'?[-4.32,15.3]:room==='aquatics'?[-10.7,15.5]:[5.8,3.8];
 return [{id:room,at:host,role:'host' as const},{id:room,at:student,role:'student' as const}];
}

export function quickVisit(id:string):Jump{
 if(id==='commonsBalcony')return {room:'commonsHall',position:{at:[0,4.54],yaw:0,pitch:-.50,elevation:commonsBalconyHeight}};
 if(id==='commonsHall'){
  const {at,heading}=commonsFrontage,sin=Math.sin(heading),cos=Math.cos(heading);
  return {room:null,position:{at:[at[0]+21*sin-6*cos,at[1]+21*cos+6*sin],yaw:heading-.17,pitch:.08}};
 }
 if(id==='pac')return lobbyVisit();
 if(id==='gym')return gymVisit();
 if(id==='tennis')return {room:null,position:{at:tennisPoint(-22,0),yaw:tennisRotation-Math.PI/2}};
 if(places.some(p=>p.id===id)&&!['commons','stadium'].includes(id))return {room:id,position:insidePosition(id)};
 const point=landmarks.find(p=>p.id===id)?.at??start;
 return {room:null,position:id==='stadium'?{at:[stadiumGate[0]-28,stadiumGate[1]],yaw:-Math.PI/2,pitch:.15}:{at:point,yaw:id==='commons'?-.26:0}};
}
function roomBlocked(room:string,x:number,z:number){
 if(isRehearsalRoom(room))return rehearsalBlocked(room,x,z);
 if(room==='orchestra')return orchestraBlocked(x,z);
 if(room==='pacLobby')return Math.abs(x)>3.43||Math.abs(z)>lobbyHalfLength-.34;
 if(room==='commonsHall')return commonsBlocked(x,z);
 if(room==='wacc')return communityBlocked(x,z);
 if(room==='robotics')return Math.abs(x)>5.68||Math.abs(z)>4.72||tableBlocked(x,z);
 if(room==='pac'){
  if(Math.abs(x)>20.55||Math.abs(z)>18.9||z<-10.1)return true;
  if(z>-7.5&&z<13.4 && Math.abs(x)<10.9&&Math.abs(Math.abs(x)-4.32)>.66)return true;
  return z>4&&z<16.9&&Math.abs(x)>12.6&&Math.abs(x)<19.1;
 }
 if(room==='aquatics')return Math.abs(x)>13||Math.abs(z)>19.8||(Math.abs(x)<9.4&&Math.abs(z)<18.2);
 if(sportRooms.includes(room))return Math.abs(x)>16.4||Math.abs(z)>10.4;
 if(room==='office')return Math.abs(x)>footprints.office[0]/2-.27||Math.abs(z)>footprints.office[1]/2-.27||
  (Math.abs(x)<1.32&&z>-1.60&&z<-.06)||(Math.abs(x)<.4&&Math.abs(z+1.73)<.48)||
  (Math.abs(Math.abs(x)-.6)<.4&&Math.abs(z-.49)<.45)||(x<.92-footprints.office[0]/2&&Math.abs(z+1.1)<1.5);
 const [width,depth]=classroomSize(room);
 if(Math.abs(x)>width/2-.26||Math.abs(z)>depth/2-.26)return true;
 if(x>width/2-.93&&Math.abs(z+2)<1.55)return true;
 return deskColumns(room).some(a=>Math.abs(a-x)<1.24&&deskRows.some(b=>z>b-.7&&z<b+1.42));
}

function useScenery(room:string|null){
 const model=useMemo(()=>{
  if(!room)return outdoorCampus();
  if(room==='orchestra')return orchestraRoom();
  if(isRehearsalRoom(room))return rehearsalRoom(room);
  if(room==='commonsHall')return commonsInterior();
  if(isHall(room))return academicHall(room);
  if(room==='wacc')return communityCenter();
  if(room==='robotics')return learningSpace('robotics');
  if(sportRooms.includes(room))return venue(room);
  if(room==='pacLobby')return pacHallway();
  if(room==='office')return tourOffice();
  return interior(room);
 },[room]);
 useEffect(()=>()=>model.traverse(n=>{if(n instanceof T.Mesh||n instanceof T.LineSegments){if(n instanceof T.InstancedMesh)n.dispose();n.geometry.dispose();n.material.map?.dispose();n.material.dispose();}}),[model]);
 const surface=useMemo(()=>walkingSurface(model),[model]);
 return {model,surface};
}

// A visible door and its pointer target use the same local frame.
function DoorPanel({passage}:{passage:Passage}){
 const {face}=passage;
 const panel=useMemo(()=>{
  if(!face.draw)return null;
  const {box,group,finish}=tools();
  const width=face.width;
  box(0,1.17,-.08,width,2.34,.13,'#596469',0,'metal');
  for(const sign of [-1,1]){
   const x=sign*width*.241;
   box(x,1.15,0,width*.467,2.25,.09,'#956f53',0,'timber');
   box(x,1.62,.059,width*.30,.68,.024,'#6a8689',0,'glass');
   box(x,1,.082,width*.36,.063,.067,'#d0cec2',0,'metal');
   box(x,.22,.052,width*.45,.31,.02,'#858987',0,'metal');
  }
  plane(group,lettering(face.label.toUpperCase()),width,.39,0,2.55,.085,false);
  return finish();
 },[face]);
 useEffect(()=>()=>panel?.traverse(n=>{if(n instanceof T.Mesh){n.geometry.dispose();n.material.map?.dispose();n.material.dispose();}}),[panel]);
 return <group position={[face.at[0],face.base,face.at[1]]} rotation-y={face.yaw}>
  {panel&&<primitive object={panel}/>}
  <mesh name={'target-'+passage.id} position={[0,1.39,.16]} userData={{passage}} visible={false}>
   <planeGeometry args={[face.width,2.78]}/><meshBasicMaterial/>
  </mesh>
 </group>;
}

type Walker={id:string;role:'host'|'student';home:Point;at:Point;ambient?:string};
function canWalk(room:string|null,x:number,z:number){
 if(!room)return !exteriorBlocked(x,z);
 return isHall(room)?hallElevation(room,x,z,0)===0:!roomBlocked(room,x,z);
}
function chooseDestination(walker:Walker,room:string|null,random:()=>number):Point{
 const [x,z]=walker.at,radius=room?3.7:8;
 for(let attempt=0;attempt<20;attempt++){
  const angle=random()*2*Math.PI,length=radius*(.35+.65*random());
  const tx=walker.home[0]+Math.sin(angle)*length,tz=walker.home[1]+Math.cos(angle)*length;
  const steps=Math.ceil(Math.hypot(tx-x,tz-z)/.32);
  if(steps<3)continue;
  let clear=true;
  for(let i=1;i<=steps;i++){
   if(!canWalk(room,x+(tx-x)*i/steps,z+(tz-z)*i/steps)){clear=false;break;}
  }
  if(clear)return [tx,tz];
 }
 return [x,z];
}
function Guide({walker,room,name,staffName,appearanceKey,started,speaking,eye,surface}:{surface:ReturnType<typeof walkingSurface>;eye:T.Vector3;walker:Walker;room:string|null;name:string;staffName?:string;appearanceKey?:string;started:boolean;speaking:boolean}){
 const student=walker.role==='student';
 const tag=useMemo(()=>lettering(staffName??name,staffName?'WESTLAKE STAFF · VIRTUAL GUIDE':''),[name,staffName]);
 const identity=staffName??appearanceKey;
 const appearance=useMemo(()=>identity?guideAppearance(identity):undefined,[identity]);
 const {model,height,stride}=useMemo(()=>character(name,student,false,appearance),[name,student,appearance]);
 const root=useRef<T.Group>(null),figure=useRef<T.Group>(null),label=useRef<T.Sprite>(null);
 const motion=useMemo(()=>{
  let seed=Array.from(walker.id+name).reduce((n,c)=>(n*31+c.charCodeAt(0))%2147483647,13);
  return {target:walker.at.slice() as Point,wait:.25+(seed%170)/100,phase:0,weight:0,speed:0,gesture:0,
   random:()=>((seed=seed*16807%2147483647)/2147483647)};
 },[walker,name]);
 useEffect(()=>()=>tag.dispose(),[tag]);
 useEffect(()=>()=>model.traverse(node=>{
  if(node instanceof T.Mesh){node.geometry.dispose();node.material.dispose();}
 }),[model]);
 useFrame(({invalidate,clock},delta)=>{
  if(!root.current||!figure.current)return;
  const at=walker.at,dx=eye.x-at[0],dz=eye.z-at[1],distance=Math.hypot(dx,dz);
  if(label.current)label.current.visible=distance>(staffName?.8:2.65)&&distance<37&&!speaking;
  const dt=Math.min(delta,.1);
  const stop=speaking||(distance<2.45&&Math.abs(eye.y-root.current.position.y-1.68)<1.4);
  let heading=stop?Math.atan2(dx,dz):figure.current.rotation.y;
  let travel=0;
  if(started&&distance<65&&!stop){
   if(motion.wait>0)motion.wait-=dt;
   else{
    const ax=motion.target[0]-at[0],az=motion.target[1]-at[1],remaining=Math.hypot(ax,az);
    if(remaining<.025){
     motion.target=chooseDestination(walker,room,motion.random);
     motion.wait=.55+motion.random()*1.9;
     motion.speed=0;
    }else{
     heading=Math.atan2(ax,az);
     const alignment=Math.max(0,Math.cos(heading-figure.current.rotation.y));
     const cruise=student?1.22:1.05;
     const target=Math.min(cruise,Math.sqrt(2*1.9*remaining))*alignment;
     motion.speed=T.MathUtils.damp(motion.speed,target,5,dt);
     travel=Math.min(remaining,dt*motion.speed);
     at[0]+=ax/remaining*travel;at[1]+=az/remaining*travel;
     motion.phase+=travel*Math.PI*2/1.04;
    }
   }
  }else motion.speed=0;
  const turn=Math.atan2(Math.sin(heading-figure.current.rotation.y),Math.cos(heading-figure.current.rotation.y));
  figure.current.rotation.y+=turn*Math.min(1,dt*6);
  motion.weight=T.MathUtils.damp(motion.weight,travel>0?Math.min(1,motion.speed/.7):0,8,dt);
  motion.gesture=T.MathUtils.damp(motion.gesture,speaking?1:0,4,dt);
  if(distance<65)stride(motion.phase,motion.weight,0,clock.elapsedTime,motion.gesture);
  const floor=room==='pac'?T.MathUtils.clamp((at[1]+6.5)*.114,0,2.14):room?0:exteriorEyeLevel(...at)-1.68;
  root.current.position.set(at[0],surface(at[0],at[1],floor),at[1]);
  if(started&&distance<65)invalidate();
 },-1);
 return <group ref={root} name={'walker-'+walker.id+'-'+walker.role} userData={{walker}}>
  {!walker.ambient&&<sprite ref={label} name={staffName??name} position={[0,height+.125,0]} scale={staffName?[1.78,.39,1]:[1.22,.265,1]}><spriteMaterial map={tag} fog/></sprite>}
  <group ref={figure}><primitive object={model}/></group>
 </group>;
}

const headStartSeconds=3;

function FlyingTeacher({chaser,eye,air,yaw,onCatch}:{chaser:Chaser;eye:T.Vector3;air:{current:{height:number}};yaw:{current:number};onCatch:()=>void}){
 const root=useRef<T.Group>(null),elapsed=useRef(0),caught=useRef(false),initialized=useRef(false);
 const avatarName=places.find(place=>place.id===chaser.guideId)?.host??'Your teacher';
 const actor=useMemo(()=>character(avatarName,false),[avatarName]);
 const head=useMemo(()=>actor.model.getObjectByName('Head')!,[actor]);
 const expression=useMemo(()=>lettering(chaser.name,'VIRTUAL GUIDE · BACK TO PRACTICE'),[chaser.name]);
 const goal=useMemo(()=>new T.Vector3(),[]);
 useEffect(()=>()=>{expression.dispose();actor.model.traverse(node=>{if(node instanceof T.Mesh){node.geometry.dispose();node.material.dispose();}});},[actor,expression]);
 useFrame(({invalidate},delta)=>{
  if(!root.current||caught.current)return;
  const obj=root.current;
  const dt=Math.min(delta,.10);
  const initializedThisFrame=!initialized.current;
  if(initializedThisFrame){
   obj.position.set(eye.x-3.5*Math.sin(yaw.current),eye.y-1.68+air.current.height,eye.z-3.5*Math.cos(yaw.current));
   initialized.current=true;
  }
  invalidate();
  if(document.querySelector('dialog[open]')||document.hidden)return;
  if(!initializedThisFrame)elapsed.current+=delta;
  const t=elapsed.current;
  goal.set(eye.x,eye.y-1.68+air.current.height+.68+.09*Math.sin(t*5),eye.z);
  const gap=obj.position.distanceTo(goal);
  if(t<headStartSeconds)obj.position.y=T.MathUtils.damp(obj.position.y,goal.y,3,dt);
  else if(gap<.85){caught.current=true;onCatch();return;}
  else obj.position.lerp(goal,Math.min(1,(5.7+Math.min(2,(t-headStartSeconds)*.32))*.8835*dt/gap));
  obj.rotation.y=Math.atan2(eye.x-obj.position.x,eye.z-obj.position.z);
  actor.stride(t*4,.16,0,t,1);
  actor.model.rotation.x=.18;
 });
 return <group ref={root} name="flying-teacher"><primitive object={actor.model}/>
  <TeacherFire head={head}/>
  <sprite name={chaser.name} position={[0,actor.height+.26,0]} scale={[1.7,.38,1]}><spriteMaterial map={expression} color="#ffb3a6"/></sprite>
 </group>;
}

function Whiteboard({lesson,board}:{lesson:string;board:Board}){
 const tex=useMemo(()=>boardTexture(lesson,board.note,board.points),[lesson,board.note,board.points]);
 useEffect(()=>()=>tex.dispose(),[tex]);
 return <group position={[0,2.65,-5.81]}>
  <mesh position-z={-.06}><boxGeometry args={[7.62,3.52,.06]}/><meshStandardMaterial color="#79786e"/></mesh>
  <mesh><planeGeometry args={[7.5,3.4]}/><meshBasicMaterial map={tex}/></mesh>
 </group>;
}

const moveCodes=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'];
const facing=new T.Euler(0,0,0,'YXZ');
function Sun(){
 const sunlight=useRef<T.DirectionalLight>(null);
 const target=useMemo(()=>new T.Object3D(),[]);
 useFrame(({camera})=>{
  if(!sunlight.current)return;
  const x=Math.round(camera.position.x/26)*26,z=Math.round(camera.position.z/26)*26;
  if(target.position.x===x&&target.position.z===z)return;
  target.position.set(x,0,z);target.updateMatrixWorld();
  sunlight.current.position.set(x-38,65,z+42);
  sunlight.current.shadow.needsUpdate=true;
 });
 return <>
  <primitive object={target}/>
  <directionalLight ref={sunlight} target={target} position={[-38,65,42]} intensity={2.22} castShadow
   shadow-mapSize={[2048,2048]} shadow-autoUpdate={false} shadow-needsUpdate shadow-camera-left={-52} shadow-camera-right={52}
   shadow-camera-top={52} shadow-camera-bottom={-52} shadow-camera-far={179} shadow-normalBias={.065}/>
 </>;
}

function World(p:Props){
 const {camera,gl,invalidate}=useThree();
 const frame=roomFrame(p.room);
 const scenery=useScenery(p.room);
 const decor=useMemo(()=>p.room?classroomDecor(p.room,p.course):null,[p.room,p.course]);
 useEffect(()=>()=>decor?.traverse(node=>{
  if(node instanceof T.Mesh){node.geometry.dispose();node.material.map?.dispose();node.material.dispose();}
 }),[decor]);
 useLayoutEffect(()=>{
  if(!p.heldInstrument)return;
  const displayed=scenery.model.getObjectByName('held-'+p.heldInstrument);
  if(!displayed)return;
  displayed.visible=false;
  return ()=>{displayed.visible=true;};
 },[scenery.model,p.heldInstrument]);
 const station=stations[p.room??''];
 const computer=useRef<T.Group>(null);
 const eye=useMemo(()=>new T.Vector3(),[]);
 const avatar=useRef<T.Group>(null);
 const wasThirdPerson=useRef(false);
 const wasFlying=useRef(false);
 const jump=useRef({height:0,velocity:0});
 const visitor=useMemo(()=>{
  const actor=character('Visitor',true,true);
  actor.model.traverse(node=>{if(node instanceof T.Mesh)node.castShadow=false;});
  return actor;
 },[]);
 const footShadow=useMemo(()=>painted(64,64,ctx=>{
  const fade=ctx.createRadialGradient(32,32,0,32,32,32);
  fade.addColorStop(0,'rgba(42,32,35,.46)');fade.addColorStop(.6,'rgba(42,32,35,.18)');fade.addColorStop(1,'rgba(42,32,35,0)');
  ctx.fillStyle=fade;ctx.fillRect(0,0,64,64);
 }),[]);
 useEffect(()=>()=>footShadow.dispose(),[footShadow]);
 const gait=useRef({heading:0,phase:0,weight:0,run:0,speed:0});
 useEffect(()=>()=>visitor.model.traverse(node=>{
  if(node instanceof T.Mesh){node.geometry.dispose();node.material.dispose();}
 }),[visitor]);
 const lightTarget=useMemo(()=>new T.Object3D(),[]);
 const crowd=useRef<T.Group>(null),doorGroup=useRef<T.Group>(null);
 const yaw=useRef(0),pitch=useRef(0),keys=useRef(new Set<string>()),current=useRef<Action|null>(null),lastZone=useRef('');
 const callbacks=useRef(p);
 useLayoutEffect(()=>{callbacks.current=p;});
 useLayoutEffect(()=>{
  const {at,yaw:angle,pitch:tilt=0,elevation=0}=p.position;
  jump.current={height:0,velocity:0};
  eye.set(at[0],p.room==='pac'?3.82:1.68+elevation,at[1]);camera.position.copy(eye);
  gait.current={heading:angle+Math.PI,phase:0,weight:0,run:0,speed:0};yaw.current=angle;pitch.current=tilt;
  camera.quaternion.setFromEuler(facing.set(tilt,angle,0));keys.current.clear();current.current=null;invalidate();
 },[camera,eye,invalidate,p.serial,p.position,p.room]);

 const people=useMemo<Walker[]>(()=>guides(p.room).filter(g=>!p.chaser||g.role!=='host'||g.id!==p.chaser.guideId).map(g=>({...g,home:g.at,at:[...g.at]})),[p.room,p.chaser]);
 useEffect(()=>{
  const partner=people.find(g=>g.id+'/'+g.role===p.speaker);
  if(!partner)return;
  keys.current.clear();
  const dx=partner.at[0]-eye.x,dz=partner.at[1]-eye.z;
  const distance=Math.hypot(dx,dz);
  if(distance>.25){
   yaw.current=Math.atan2(-dx,-dz);
   pitch.current=-Math.atan2(.15,distance);
   gait.current.heading=yaw.current+Math.PI;
   camera.quaternion.setFromEuler(facing.set(pitch.current,yaw.current,0));invalidate();
  }
 },[p.speaker,people,camera,eye,invalidate]);
 const exits=useMemo(()=>passages(p.room),[p.room]);
 function cross(door:Passage){
  const {room,position}=door.destination;
  if(!sharesBuilding(p.room,room)){callbacks.current.onRoom(door.destination);return;}
  const targetFrame=roomFrame(room),angle=door.face.yaw;
  const dx=eye.x-door.face.at[0],dz=eye.z-door.face.at[1];
  const lateral=T.MathUtils.clamp(dx*Math.cos(angle)-dz*Math.sin(angle),-.43,.43);
  const localAngle=angle+frame.yaw-targetFrame.yaw;
  callbacks.current.onRoom({room,position:{
   at:[position.at[0]+lateral*Math.cos(localAngle),position.at[1]-lateral*Math.sin(localAngle)],
   yaw:yaw.current+frame.yaw-targetFrame.yaw,pitch:pitch.current,
  }});
 }
 const crossing=useRef(cross);
 useLayoutEffect(()=>{crossing.current=cross;});
 function guideStaffName(guide:Walker){
  if(guide.role!=='host')return;
  if(guide.id===p.room)return p.staffName;
  if(guide.id==='tennis')return places.find(place=>place.id===guide.id)?.teacher?.name;
 }
 function guideName(guide:Walker){
  return guide.ambient??(guide.role==='student'?'Sam':places.find(place=>place.id===guide.id)!.host);
 }
 const actions=useMemo(()=>{
  const result:Action[]=people.filter(guide=>!guide.ambient).map(guide=>{
   const name=guideName(guide),staffName=guideStaffName(guide);
   return {id:guide.id+'-'+guide.role,at:guide.at,label:staffName?'Talk to virtual guide':'Talk to '+name,run:()=>callbacks.current.onTalk(guide.id,guide.role,staffName??name)};
  });
  if(station&&!p.chaser)result.push({id:'quiz',at:[station.x,station.z],label:p.coursePreview?'View course details':'Open subject quiz',run:()=>{keys.current.clear();callbacks.current.onQuiz(station.subject);}});
  if(p.room==='orchestra'&&!p.chaser)for(const i of instruments)result.push({id:'instrument-'+i.name,at:[i.x,i.z],label:'Play '+i.name,run:()=>{keys.current.clear();callbacks.current.onInstrument(i.name);}});
  for(const d of exits)result.push({id:d.id,at:d.at,label:d.face.label,run:()=>crossing.current(d)});
  return result;
 },[exits,people,station,p.chaser,p.room,p.coursePreview,p.staffName]);
 useEffect(()=>{
  const canvas=gl.domElement;
  const clear=()=>keys.current.clear();
  const lock=()=>{clear();callbacks.current.onLock(document.pointerLockElement===canvas);};
  const applyLook=(x:number,y:number)=>{
   yaw.current-=x*.0027;
   pitch.current=T.MathUtils.clamp(pitch.current-y*.0027,-1.43,1.43);
   camera.quaternion.setFromEuler(facing.set(pitch.current,yaw.current,0));invalidate();
  };
  const ray=new T.Raycaster(),pointer=new T.Vector2();
  function useClickedTarget(e:PointerEvent){
   const actors=crowd.current;
   if(!actors||!callbacks.current.started)return;
   const rect=canvas.getBoundingClientRect();
   if(document.pointerLockElement===canvas)pointer.set(0,0);
   else pointer.set((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height);
   ray.far=camera.far;ray.setFromCamera(pointer,camera);
   const person=ray.intersectObject(actors,true).find(h=>h.object.visible);
   const gates=doorGroup.current;
   const gate=gates&&ray.intersectObject(gates,true).find(h=>h.object.userData.passage);
   const device=computer.current?.getObjectByName('quiz-laptop');
   const laptopHit=device&&ray.intersectObject(device,true)[0];
   if(callbacks.current.room==='orchestra'){
    const target=actors.parent?.getObjectByName('orchestra-scenery');
    const hit=target&&ray.intersectObject(target,true)[0];
    if(hit?.object.userData.instrument&&(!gate||hit.distance<gate.distance)){
     clear();callbacks.current.onInstrument(hit.object.userData.instrument);return true;
    }
   }
   const nearest=person&&(!gate||person.distance<gate.distance)?person:gate;
   const hit=laptopHit&&(!nearest||laptopHit.distance<nearest.distance)?laptopHit:nearest;
   if(!hit)return false;
   ray.far=hit.distance-.012;
   const scenery=actors.parent?.children.filter(child=>child!==actors&&child!==avatar.current&&(hit!==laptopHit||child!==computer.current)&&child.visible)??[];
   if(ray.intersectObjects(scenery,true).some(h=>h.object.visible))return false;
   if(hit===laptopHit){
    const active=stations[callbacks.current.room??''];
    if(active&&!callbacks.current.chaser){clear();callbacks.current.onQuiz(active.subject);}
   }else if(hit.object.userData.passage){
    const door:Passage=hit.object.userData.passage;
    crossing.current(door);
   }else{
    let part:T.Object3D|null=hit.object;
    while(part&&part.parent!==actors)part=part.parent;
    const walker:Walker|undefined=part?.userData.walker;
    if(!walker||walker.ambient)return false;
    callbacks.current.onTalk(walker.id,walker.role,guideStaffName(walker)??guideName(walker));
   }
   return true;
  }
  let drag:{id:number;x:number;y:number;travel:number}|null=null;
  const down=(e:PointerEvent)=>{
   if(callbacks.current.heldInstrument||e.button!==0||!e.isPrimary)return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0};
   if(document.pointerLockElement!==canvas)canvas.setPointerCapture(e.pointerId);
  };
  const cancel=()=>{drag=null;};
  const up=(e:PointerEvent)=>{
   if(!drag||drag.id!==e.pointerId)return;
   const tap=drag.travel+Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7;
   drag=null;
   if(!tap||document.querySelector('dialog[open]'))return;
   if(useClickedTarget(e))return;
   if(e.pointerType==='mouse'&&document.pointerLockElement!==canvas){
    try{void canvas.requestPointerLock?.()?.catch(()=>undefined);}catch{/* Drag look remains available. */}
   }
  };
  const mouse=(e:PointerEvent)=>{
   const locked=document.pointerLockElement===canvas;
   if(callbacks.current.heldInstrument)return;
   if(drag?.id===e.pointerId){
    const dx=locked?e.movementX:e.clientX-drag.x,dy=locked?e.movementY:e.clientY-drag.y;
    drag.travel+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;
    if(!locked&&drag.travel>=7)applyLook(dx,dy);
   }
   if(locked)applyLook(e.movementX,e.movementY);
  };
  const keydown=(e:KeyboardEvent)=>{
   if(callbacks.current.heldInstrument||document.querySelector('dialog[open]')||e.metaKey||e.ctrlKey||e.altKey)return;
   if(callbacks.current.flying&&(e.code==='Space'||e.code==='KeyQ')){
    if(!document.pointerLockElement&&e.target instanceof Element&&e.target.closest('button,input,textarea,[contenteditable=true]'))return;
    e.preventDefault();keys.current.add(e.code);invalidate();return;
   }
   if(e.code==='Space'&&callbacks.current.started){
    if(!document.pointerLockElement&&e.target instanceof Element&&e.target.closest('button,input,textarea,[contenteditable=true]'))return;
    e.preventDefault();
    if(!e.repeat&&jump.current.height===0&&jump.current.velocity===0){
     jump.current.velocity=4.8;invalidate();
    }
    return;
   }
   if(e.code==='KeyE'&&!e.repeat&&current.current){e.preventDefault();current.current.run();return;}
   if(moveCodes.includes(e.code)){e.preventDefault();keys.current.add(e.code);invalidate();}
  };
  const keyup=(e:KeyboardEvent)=>{keys.current.delete(e.code);};
  canvas.addEventListener('pointerdown',down);window.addEventListener('pointermove',mouse);
  window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancel);
  window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);
  window.addEventListener('blur',clear);document.addEventListener('pointerlockchange',lock);
  return ()=>{
   canvas.removeEventListener('pointerdown',down);window.removeEventListener('pointermove',mouse);
   window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',cancel);
   window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);
   window.removeEventListener('blur',clear);document.removeEventListener('pointerlockchange',lock);
  };
 },[camera,gl,invalidate,p.staffName,p.room]);
 const performanceView=useMemo(()=>{
  const up=new T.Vector3(0,1,0);
  const wide=new T.Vector3(1.62,1.65,-.77),close=new T.Vector3(1.33,1.68,-.19);
  return {wide,close,wideAngle:new T.Matrix4().lookAt(wide,new T.Vector3(0,1.02,1.33),up),
   closeAngle:new T.Matrix4().lookAt(close,new T.Vector3(.1,1.24,1.63),up)};
 },[]);
 useLayoutEffect(()=>{
  keys.current.clear();invalidate();
  if(!p.heldInstrument)return;
  return ()=>{
   visitor.model.getObjectByName('Shoulder1')?.scale.setScalar(1);
   visitor.model.getObjectByName('Shoulder-1')?.scale.setScalar(1);
  };
 },[p.heldInstrument,invalidate,visitor]);
 useFrame(({clock},dt)=>{
  if(p.heldInstrument&&avatar.current){
   const player=avatar.current;
   player.visible=true;
   player.position.set(...playerPosition);
   player.rotation.y=Math.PI;
   visitor.model.position.y=0;
   visitor.stride(0,0,0,0);
   const raised=p.heldInstrument==='Violin'||p.heldInstrument==='Viola';
   const instrument=player.parent?.getObjectByName('playing-instrument');
   if(instrument)poseInstrumentPlayer(visitor.model,instrument,p.heldInstrument);
   camera.position.copy(raised?performanceView.close:performanceView.wide);
   camera.quaternion.setFromRotationMatrix(raised?performanceView.closeAngle:performanceView.wideAngle);
   wasThirdPerson.current=true;
   return;
  }
  const d=keys.current,running=d.has('ShiftLeft')||d.has('ShiftRight');
  const strafe=Number(d.has('KeyD')||d.has('ArrowRight'))-Number(d.has('KeyA')||d.has('ArrowLeft'));
  const forward=Number(d.has('KeyW')||d.has('ArrowUp'))-Number(d.has('KeyS')||d.has('ArrowDown'));
  const air=jump.current;
  if(!wasThirdPerson.current){eye.copy(camera.position);eye.y-=air.height;}
  if(p.flying){
   const step=Math.min(dt,.08);
   if(!wasFlying.current)air.velocity=air.height<.5?3.6:0;
   const vertical=Number(d.has('Space'))-Number(d.has('KeyQ'));
   air.height=T.MathUtils.clamp(air.height+(vertical*(running?8:4)+air.velocity)*step,0,p.room?1.2:45);
   air.velocity=Math.max(0,air.velocity-8*step);
   if(vertical||air.velocity)invalidate();
  }else if(air.velocity!==0||air.height>0){
   const step=Math.min(dt,.08),gravity=16;
   air.height=Math.max(0,air.height+air.velocity*step-.5*gravity*step*step);
   air.velocity-=gravity*step;
   if(air.height===0&&air.velocity<0)air.velocity=0;
   invalidate();
  }
  wasFlying.current=p.flying;
  const position=eye,oldX=eye.x,oldZ=eye.z;
  const pose=gait.current,delta=Math.min(dt,.045);
  const moving=Boolean(forward||strafe);
  const desiredSpeed=running?3.4:1.55;
  pose.speed=moving?T.MathUtils.damp(pose.speed,desiredSpeed,8,delta):0;
  const speed=p.flying?(running?11:5):p.thirdPerson?pose.speed:running?9.2:4.6;
  if(moving){
   const step=Math.min(dt,.045)*speed/Math.hypot(strafe,forward), sin=Math.sin(yaw.current),cos=Math.cos(yaw.current);
   const x=position.x+(strafe*cos-forward*sin)*step,z=position.z-(forward*cos+strafe*sin)*step;
   // A step into an interior threshold uses the same passage as click or E.
   for(const door of exits){
    if(air.height>.75||!sharesBuilding(p.room,door.destination.room)||Math.abs(position.y-1.68-door.face.base)>.3)continue;
    const {at,yaw:normal,width}=door.face,s=Math.sin(normal),c=Math.cos(normal);
    const distance=(x-at[0])*s+(z-at[1])*c,lateral=(x-at[0])*c-(z-at[1])*s;
    if(distance<.29&&distance>-.25&&Math.abs(lateral)<width/2-.16&&(x-position.x)*s+(z-position.z)*c<-.0001){
     crossing.current(door);return;
    }
   }
   if(p.room&&(isHall(p.room)||p.room==='commonsHall')){
    const move=(a:number,b:number)=>{
     const h=p.room==='commonsHall'?commonsElevation(a,b,position.y-1.68):hallElevation(p.room!,a,b,position.y-1.68);
     if(h!==undefined)position.set(a,1.68+h,b);
    };
    move(x,position.z);move(position.x,z);
   }else{
    const blocked=(a:number,b:number)=>p.room?roomBlocked(p.room,a,b):exteriorBlocked(a,b);
    if(!blocked(x,position.z))position.x=x;
    if(!blocked(position.x,z))position.z=z;
   }
   if(p.room==='pac'){
    const stepHeight=Math.max(0,Math.min(2.14,(position.z+6.5)*.114));
    const inOrchestra=Math.abs(position.x)<11.3;
    position.y=1.68+(inOrchestra?stepHeight:0);
   }
   invalidate();
  }
  if(!p.room){
   const target=exteriorEyeLevel(position.x,position.z);
   if(Math.abs(target-position.y)>.001){position.y=T.MathUtils.lerp(position.y,target,Math.min(1,dt*12));invalidate();}
  }
  const movedX=eye.x-oldX,movedZ=eye.z-oldZ,travel=Math.hypot(movedX,movedZ);
  pose.run=T.MathUtils.damp(pose.run,moving&&running?1:0,6,delta);
  if(travel>.0001){
   const turn=Math.atan2(movedX,movedZ)-pose.heading;
   pose.heading+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*16);
   pose.phase+=travel*2*Math.PI/T.MathUtils.lerp(1.04,1.74,pose.run);
  }
  if(p.thirdPerson&&avatar.current){
   pose.weight=T.MathUtils.damp(pose.weight,travel>.0001?1:0,16,Math.min(dt,.1));
   visitor.stride(pose.phase,p.flying?0:pose.weight,pose.run,clock.elapsedTime);
   visitor.model.position.y=air.height;
   avatar.current.rotation.y=pose.heading;
   avatar.current.position.set(eye.x,scenery.surface(eye.x,eye.z,eye.y-1.68),eye.z);
   // Sample the chase arm against the same walkable space as the player.
   const tilt=T.MathUtils.clamp(pitch.current-.15,-.82,.75);
   const sin=Math.sin(yaw.current),cos=Math.cos(yaw.current);
   let distance=0,floor=eye.y-1.68;
   const back=Math.cos(tilt),up=-Math.sin(tilt);
   const dx=sin*back+.17*cos,dz=cos*back-.17*sin;
   for(let step=1;step<=16;step++){
    const len=step*.20,x=eye.x+dx*len,z=eye.z+dz*len;
    const base=p.room==='commonsHall'?commonsElevation(x,z,floor):p.room&&isHall(p.room)?hallElevation(p.room,x,z,floor):
     p.room?(roomBlocked(p.room,x,z)?undefined:floor):
     exteriorBlocked(x,z)?undefined:exteriorEyeLevel(x,z)-1.68;
    if(base===undefined||eye.y-.31+up*len<base+.18)break;
    if(p.room&&eye.y+air.height-.31+up*len>base+3.05)break;
    floor=base;distance=len;
   }
   avatar.current.visible=distance>=.60;
   if(avatar.current.visible){
    camera.position.set(eye.x+dx*distance,eye.y-.31+up*distance,eye.z+dz*distance);
    camera.quaternion.setFromEuler(facing.set(tilt,yaw.current,0));
   }else{
    camera.position.copy(eye);camera.quaternion.setFromEuler(facing.set(pitch.current,yaw.current,0));
   }
   if(p.started&&avatar.current.visible)invalidate();
  }else{
   if(avatar.current)avatar.current.visible=false;
   camera.position.copy(eye);
   if(wasThirdPerson.current)camera.quaternion.setFromEuler(facing.set(pitch.current,yaw.current,0));
  }
  camera.position.y+=air.height;
  wasThirdPerson.current=p.thirdPerson;
  let best:Action|null=null,score=Infinity;
  for(const action of actions){
   if(p.room==='commonsHall'&&position.y>2.10)continue;
   if(isHall(p.room)){
    if(action.id==='quiz'&&station){if(Math.abs(position.y-station.y) > 1.5)continue;}
    else if(position.y>2.18)continue;
   }
   const x=action.at[0]-position.x,z=action.at[1]-position.z;
   const distance=Math.hypot(x,z),dot=(-Math.sin(yaw.current)*x-Math.cos(yaw.current)*z)/Math.max(.01,distance);
   if(distance<3.9&&(distance<(action.id.endsWith('-host')||action.id.endsWith('-student')?1.6:.35)||dot>.45)&&distance-dot<score){best=action;score=distance-dot;}
  }
  if(best!==current.current){current.current=best;callbacks.current.onAction(best);}
  const floor=p.room==='commonsHall'?Number(position.y>commonsBalconyHeight+1.4):isHall(p.room)?Math.round((position.y-1.68)/storey):0;
  const zone=p.room?(p.room==='pacLobby'?'PAC hallway':p.room==='commonsHall'?'Commons':places.find(place=>place.id===p.room)!.name)+(floor?' · Level '+(floor+1):''):parkingLabel(position.x,position.z)??landmarks.reduce((best,next)=>
   Math.hypot(next.at[0]-position.x,next.at[1]-position.z)<Math.hypot(best.at[0]-position.x,best.at[1]-position.z)?next:best).label;
  if(zone!==lastZone.current){lastZone.current=zone;callbacks.current.onPlace(zone);}
 });
 const place=places.find(o=>o.id===p.room);
 const indoors=!!p.room;
 const boardScale=p.room==='ninth'?.29:p.room==='office'?.50:.70;
 const boardAt:[number,number,number]=p.room==='ninth'?[-2.75,.90,-14.1]:
  [-.35,.58,.22-classroomSize(p.room??'')[1]/2+5.81*boardScale];
 return <>
  <color attach="background" args={[indoors?'#bbb3a3':palette.sky]}/>
  {!indoors&&<><fog attach="fog" args={[palette.fog,135,430]}/><Sky/></>}
  <hemisphereLight args={[p.room==='pac'?'#fff1dc':'#fff7e7',p.room==='pac'?'#cfb9af':indoors?'#c0aaa0':'#9ba883',p.room==='pac'?1.85:indoors?1.48:1.85]}/>
  {!indoors&&<Sun/>}
  <group name="active-room-frame" position={[frame.x,frame.y,frame.z]} rotation-y={frame.yaw}>
  <primitive object={camera}/>
  <group ref={avatar} name="tour-player">
   <mesh rotation-x={-Math.PI/2} position-y={.003}><planeGeometry args={[.67,.44]}/><meshBasicMaterial map={footShadow} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-1}/></mesh>
   <primitive object={visitor.model}/>
  </group>
  <primitive object={lightTarget} position={[0,0,-2]}/>
  {p.room&&roomsWithBoards.includes(p.room)&&<>
   <spotLight target={lightTarget} position={[3.4,4.32,3.3]} angle={1.09} penumbra={.85} intensity={32} distance={14} color="#fff4df" castShadow
    shadow-mapSize={[1024,1024]} shadow-bias={-.001} shadow-normalBias={.022}/>
   <pointLight position={[-3,4,-3]} intensity={14} distance={10} color="#e3ebf9"/>
  </>}
  {p.room&&!isHall(p.room)&&!roomsWithBoards.includes(p.room)&&p.room!=='pac'&&<pointLight position={[0,7.5,0]} intensity={75} distance={30} color="#fff3db"/>}
  {p.room==='commonsHall'&&<>
   <pointLight position={[-2,5.8,-2.7]} intensity={62} color="#fff5dc" distance={13}/>
   <pointLight position={[2,5.8,2.7]} intensity={62} color="#fff5dc" distance={13}/>
  </>}
  {p.room==='pac'&&<>
   <pointLight position={[-4,6.7,-12.0]} intensity={135} color="#ffe3bb" distance={20}/>
   <pointLight position={[4.5,5.6,-15.8]} intensity={80} color="#ffcc9e" distance={16}/>
   <pointLight position={[0,7.9,8]} intensity={105} color="#fff1da" distance={27}/>
   {[-16,16].map(x=><pointLight key={x} position={[x,6,4]} intensity={40} color="#ffdca6" distance={16}/>)}
  </>}
  {isHall(p.room)&&<directionalLight target={lightTarget} position={[8,13,6]} intensity={1.05} color="#fff4df"/>}
  {p.chaser&&<FlyingTeacher key={p.serial} chaser={p.chaser} eye={eye} air={jump} yaw={yaw} onCatch={()=>{keys.current.clear();p.onCatch();}}/>}
  <primitive object={scenery.model}/>
  {decor&&<primitive object={decor}/>}
  {p.heldInstrument&&<PlayedInstrument key={p.heldInstrument} name={p.heldInstrument} string={p.bowString} onAudioError={p.onInstrumentAudioError}/>}
  {station&&<group ref={computer}><QuizLaptop station={station} course={p.course} previewTitle={p.coursePreview}/></group>}
  <group ref={doorGroup}>{exits.map(d=><DoorPanel key={d.id} passage={d}/>)}</group>
  <group ref={crowd}>{people.map(g=><Guide key={g.id+g.role} walker={g} eye={eye} surface={scenery.surface} room={p.room} started={p.started}
   speaking={p.speaker===g.id+'/'+g.role}
   staffName={guideStaffName(g)}
   appearanceKey={g.role==='host'&&g.id===p.room&&roomsWithBoards.includes(g.id)?p.course:undefined}
   name={guideName(g)}/>)}</group>
  {place&&roomsWithBoards.includes(place.id)&&<group position={boardAt} scale={boardScale}><Whiteboard lesson={p.lesson??place.lesson} board={p.board}/></group>}
  </group>
 </>;
}
export default function Scene(props:Props){
 return <Canvas shadows={{type:T.PCFShadowMap}} frameloop="demand" dpr={[1,1.75]} camera={{position:[start[0],1.68,start[1]],fov:68,near:.055,far:570}} fallback={<p className="fallback">This tour needs a WebGL 2 browser.</p>}><World {...props}/></Canvas>;
}
