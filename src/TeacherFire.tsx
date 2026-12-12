import {useEffect,useMemo,useRef} from 'react';
import {createPortal,useFrame} from '@react-three/fiber';
import * as T from 'three';

function flameTexture(){
 const canvas=document.createElement('canvas');
 canvas.width=64;
 canvas.height=128;
 const ctx=canvas.getContext('2d')!;
 const glow=ctx.createRadialGradient(32,90,3,32,90,32);
 glow.addColorStop(0,'rgba(255,142,26,.85)');
 glow.addColorStop(1,'rgba(255,51,5,0)');
 ctx.fillStyle=glow;
 ctx.fillRect(0,0,64,128);
 function tongue(x:number,y:number,width:number,height:number,color:string){
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(width,height);
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.moveTo(0,0);
  ctx.bezierCurveTo(-.9,-.08,-.38,-.48,-.27,-.65);
  ctx.bezierCurveTo(-.23,-.46,.15,-.52,.18,-1);
  ctx.bezierCurveTo(.9,-.52,.1,-.45,.49,-.27);
  ctx.bezierCurveTo(.65,-.15,.43,0,0,0);
  ctx.fill();
  ctx.restore();
 }
 tongue(32,111,39,105,'#ff551a');
 tongue(31,108,25,63,'#ffbd35');
 tongue(31,105,12,36,'#fff7bd');
 const texture=new T.CanvasTexture(canvas);
 texture.colorSpace=T.SRGBColorSpace;
 return texture;
}

export function TeacherFire({head}:{head:T.Object3D}){
 const texture=useMemo(flameTexture,[]);
 const ring=useRef<T.Group>(null);
 const firelight=useRef<T.PointLight>(null);
 useEffect(()=>()=>texture.dispose(),[texture]);
 useFrame(({clock})=>{
  const t=clock.elapsedTime;
  ring.current?.children.forEach((sprite,i)=>{
   const lift=(i*.618+t*(.7+i%3*.12))%1;
   const angle=i*2.4+lift*.42;
   const radius=.3+.14*Math.sin(lift*Math.PI);
   sprite.position.set(Math.cos(angle)*radius,.06+lift*1.63,Math.sin(angle)*radius);
   const size=.38*Math.sin(Math.PI*lift);
   sprite.scale.set(size,size*1.8,1);
  });
  if(firelight.current)firelight.current.intensity=5+.8*Math.sin(t*8)+.4*Math.sin(t*11);
 });
 return <>
  {createPortal(<group name="flaming-eyes">{[-1,1].map(side=>
   <sprite key={side} position={[side*.035,.177,.106]} scale={[.073,.105,1]}>
    <spriteMaterial map={texture} toneMapped={false} transparent depthWrite={false}/>
   </sprite>)}</group>,head)}
  <group ref={ring} name="fire-aura">{Array.from({length:18},(_,i)=>
   <sprite key={i}><spriteMaterial map={texture} transparent opacity={.85} depthWrite={false} toneMapped={false}/></sprite>)}</group>
  <pointLight ref={firelight} position={[0,.95,.42]} color="#ff792c" distance={4}/>
 </>;
}
