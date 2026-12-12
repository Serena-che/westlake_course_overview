import {useEffect} from 'react';
import {instrumentPosition,isSeated,playerPosition} from './playingPose';
import {useInstrumentAudio} from './InstrumentPlayer';
import {BowedInstrument} from './BowingView';
import {Harp} from './HarpView';
import {instruments,type Instrument} from './orchestra';

export function PlayedInstrument({name,string,onAudioError}:{name:Instrument;string:number;onAudioError:(message:string)=>void}){
 const {stroke,silence,pluck,playKey,error}=useInstrumentAudio(name);
 const model=instruments.find(i=>i.name===name)!;
 const shoulder=name==='Violin'||name==='Viola';
 useEffect(()=>{onAudioError(error);},[error,onAudioError]);
 useEffect(()=>{
  function keydown(e:KeyboardEvent){
   if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return;
   const index='asdfghjk'.indexOf(e.key.toLowerCase());
   if(e.key.length===1&&index>=0){e.preventDefault();playKey(index);}
  }
  window.addEventListener('keydown',keydown);
  return ()=>window.removeEventListener('keydown',keydown);
 });
 return <>
  {isSeated(name)&&<group position={playerPosition}>
   <mesh position={[0,.457,.035]}><boxGeometry args={[.47,.065,.42]}/><meshStandardMaterial color="#282d31"/></mesh>
   {[-.19,.19].flatMap(x=>[-.13,.20].map(z=><mesh key={x+','+z} position={[x,.22,z]}>
    <boxGeometry args={[.032,.44,.032]}/><meshStandardMaterial color="#383a3a"/>
   </mesh>))}
  </group>}
  <group name="playing-instrument" rotation-y={name==='Harp'?Math.PI-.72:Math.PI} position={instrumentPosition(name)}>
  {name==='Harp'?<>
   <group rotation-x={-.07}><Harp onPluck={pluck}/></group>
   <object3D name="left-playing-grip" position={[.10,1.03,-.13]}/>
   <object3D name="right-playing-grip" position={[-.09,.89,-.12]}/>
  </>:<BowedInstrument color={model.color} scale={model.scale} bass={name==='Double Bass'}
   shoulder={shoulder} string={string} onRest={silence} onStroke={speed=>void stroke(string,speed)}/>}
 </group>
 </>;
}
