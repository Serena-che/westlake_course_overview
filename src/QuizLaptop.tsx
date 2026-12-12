import {useEffect,useMemo} from 'react';
import * as T from 'three';
import {painted,plane,tools} from './model';
import {subjects,type Subject,type stations} from './quizStations';

export function QuizLaptop({station,course,previewTitle}:{station:(typeof stations)[string];course:string;previewTitle?:string}){
 const laptop=useMemo(()=>{
  const kit=tools();
  kit.rounded(0,.023,0,.68,.046,.44,.014,'#78848c','metal');
  kit.box(0,.053,-.035,.55,.014,.19,'#313941');
  for(let row=0;row<4;row++)for(let col=0;col<11;col++)
   kit.box((col-5)*.047,.064,-.108+row*.044,.038,.009,.032,'#58616a');
  kit.box(0,.049,.136,.19,.008,.093,'#a1a8aa');
  kit.rounded(0,.258,-.19,.68,.43,.035,.014,'#242d37');
  const display=painted(700,420,c=>{
   c.fillStyle='#172e50';c.fillRect(0,0,700,420);c.fillStyle='#af324b';c.fillRect(0,0,700,20);
   c.fillStyle='#fff';c.textAlign='center';c.font='bold 52px sans-serif';c.fillText(previewTitle??subjects[course as Subject]??subjects[station.subject],350,165,660);
   c.font='40px sans-serif';c.fillText(previewTitle?'Course details':'Start quiz',350,278);
  });
  plane(kit.group,display,.624,.369,0,.258,-.17,false);
  return kit.finish();
 },[station,course,previewTitle]);
 useEffect(()=>()=>laptop.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}}),[laptop]);
 return <group position={[station.x,station.y,station.z]}>
  {station.cart&&<><mesh position-y={-.045}><boxGeometry args={[1.02,.09,.66]}/><meshStandardMaterial color="#71828e"/></mesh>
   <mesh position-y={-.47}><cylinderGeometry args={[.07,.10,.85,12]}/><meshStandardMaterial color="#575e64"/></mesh>
   <mesh position-y={-.90}><boxGeometry args={[.75,.07,.54]}/><meshStandardMaterial color="#575e64"/></mesh></>}
  <primitive object={laptop} name="quiz-laptop"/>
 </group>;
}
