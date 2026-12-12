import {useEffect,useMemo,useRef} from 'react';
import {useFrame,useThree,type ThreeEvent} from '@react-three/fiber';
import * as T from 'three';
import {harpModel,harpStrings} from './stringModels';

export function Harp({onPluck}:{onPluck:(string:number)=>void}){
 const model=useMemo(()=>harpModel(false),[]);
 const hits=useRef(harpStrings.map(()=>-Infinity));
 const strings=useRef<T.Group>(null);
 const previous=useRef<number|null>(null);
 useEffect(()=>()=>model.traverse(node=>{
  if(node instanceof T.Mesh){node.geometry.dispose();node.material.dispose();}
 }),[model]);
 useFrame(({invalidate})=>{
  strings.current?.children.forEach((mesh,i)=>{
   const elapsed=(performance.now()-hits.current[i])/1000;
   if(elapsed<.55)invalidate();
   mesh.position.x=harpStrings[i].x+(elapsed<.55 ? .014*Math.sin(elapsed*147)*Math.exp(-elapsed*8):0);
  });
 });
 const invalidate=useThree(state=>state.invalidate);
 function pluck(e:ThreeEvent<PointerEvent>){
  const local=e.object.worldToLocal(e.point.clone());
  const index=Math.round((local.x-harpStrings[0].x)/(harpStrings[1].x-harpStrings[0].x));
  const string=harpStrings[index];
  const y=local.y+1;
  if(!string||y<string.bottom||y>string.top){previous.current=null;return;}
  const first=previous.current??index;
  previous.current=index;
  for(let i=Math.min(first,index);i<=Math.max(first,index);i++){
   if(i===first&&first!==index||performance.now()-hits.current[i]<95)continue;
   hits.current[i]=performance.now();
   onPluck(i);invalidate();
  }
 }
 return <>
  <group>
   <primitive object={model}/>
   <group ref={strings}>{harpStrings.map(({x,top,bottom,color})=>
    <mesh key={x} position={[x,(top+bottom)/2,.047]}>
     <cylinderGeometry args={[.0028,.0028,top-bottom,6]}/>
     <meshBasicMaterial color={color}/>
    </mesh>)}</group>
  </group>
  <mesh name="harp-string-target" position={[0,1,.075]}
   onPointerDown={e=>{if(e.button===0){previous.current=null;pluck(e);}}}
   onPointerMove={e=>{if(e.buttons&1)pluck(e);else previous.current=null;}}
   onPointerOut={()=>{previous.current=null;}}>
   <planeGeometry args={[1.25,2]}/><meshBasicMaterial visible={false}/>
  </mesh>
 </>;
}
