import {useEffect,useMemo,useRef} from 'react';
import {useThree,type ThreeEvent} from '@react-three/fiber';
import * as T from 'three';
import {bowedModel,playingBowModel} from './stringModels';

const offsets=[-.017,-.006,.006,.017];
const stringFace=.068,raisedBow=.096;

export function BowedInstrument({color,bass,shoulder,scale,string,onStroke,onRest}:{color:string;bass:boolean;shoulder:boolean;scale:number;string:number;onStroke:(speed:number)=>void;onRest:()=>void}){
 const pin=bass?.09:.19;
 const body=useMemo(()=>bowedModel(bass,color,shoulder,false,pin),[bass,color,shoulder,pin]);
 const bow=useMemo(playingBowModel,[]);
 const stroke=useRef<T.Group>(null);
 const drag=useRef<{id:number;x:number;y:number;time:number}|null>(null);
 const travel=useRef(0);
 const bowScale=shoulder?.82:1/Math.max(1,scale*.89);
 const bowAngle=shoulder?.88:0;
 const axisX=Math.cos(bowAngle),axisY=Math.sin(bowAngle);
 const bowY=shoulder?.232:bass?.285:.255;
 const {gl,camera,invalidate}=useThree();
 function pose(contact:boolean){
  if(!stroke.current)return;
  const center=travel.current+(shoulder?.045:0);
  stroke.current.position.set(offsets[string]+center*axisX,bowY+center*axisY,contact?stringFace:raisedBow);
  invalidate();
 }
 function release(e:PointerEvent){if(drag.current?.id===e.pointerId){drag.current=null;pose(false);onRest();}}
 function down(e:ThreeEvent<PointerEvent>){
  if(e.button!==0||drag.current)return;
  drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp};
  gl.domElement.setPointerCapture(e.pointerId);
  pose(true);
 }
 useEffect(()=>{
  function move(e:PointerEvent){
   const active=drag.current,group=stroke.current?.parent;
   if(!group||!active||active.id!==e.pointerId)return;
   const a=group.localToWorld(new T.Vector3()).project(camera),b=group.localToWorld(new T.Vector3(axisX,axisY,0)).project(camera);
   const dx=(b.x-a.x)*gl.domElement.clientWidth/2,dy=(a.y-b.y)*gl.domElement.clientHeight/2;
   const change=((e.clientX-active.x)*dx+(e.clientY-active.y)*dy)/Math.max(1,dx*dx+dy*dy);
   const elapsed=Math.max(8,e.timeStamp-active.time);
   const next=T.MathUtils.clamp(travel.current+change,-.12,shoulder?.16:.20);
   const distance=Math.abs(next-travel.current);
   const speed=distance*1000/elapsed;
   travel.current=next;
   active.x=e.clientX;active.y=e.clientY;active.time=e.timeStamp;
   pose(true);
   if(speed>0)onStroke(speed);
  }
  const canvas=gl.domElement;
  window.addEventListener('pointermove',move);
  window.addEventListener('pointerup',release);
  canvas.addEventListener('lostpointercapture',release);
  return ()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',release);canvas.removeEventListener('lostpointercapture',release);};
 });
 useEffect(()=>{pose(false);},[string]);
 useEffect(()=>()=>{for(const model of [body,bow])model.traverse(node=>{
  if(node instanceof T.Mesh){node.geometry.dispose();node.material.dispose();}
 });},[body,bow]);
 const rotation=new T.Euler(shoulder?0:bass?-.10:-.19,shoulder?1.77:0,shoulder?1.47:bass?-.08:0,'ZYX');
 const endpin=new T.Vector3(0,-pin*scale,0).applyEuler(rotation);
 return <group scale={scale} rotation={rotation} position={shoulder?[0,1.37,0]:[-endpin.x,-endpin.y,-endpin.z]}>
  <primitive object={body} scale-x={shoulder?-1:1}/>
  <object3D name="left-playing-grip" position={[0,shoulder?(scale>1?.40:.45):bass?.53:.48,.046]}/>
  <group ref={stroke} position={[0,bowY,raisedBow]} rotation-z={bowAngle}>
   <group scale={bowScale}>
    <primitive object={bow}/>
    <object3D name="right-playing-grip" position={[-.31,0,.018]}/>
    <mesh name="bow-grip-target" onPointerDown={down}><boxGeometry args={[.84,.16,.14]}/><meshBasicMaterial visible={false}/></mesh>
   </group>
  </group>
 </group>;
}
