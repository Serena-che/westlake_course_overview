import * as T from 'three';
import {tools,plane,painted} from './model';

export type LearningSpace='commons'|'design'|'robotics';
const tablesX=[-3,3],tablesZ=[-2.35,1.85];
export function tableBlocked(x:number,z:number){
 return tablesX.some(tx=>Math.abs(x-tx)<1.58)&&tablesZ.some(tz=>Math.abs(z-tz)<1.6);
}

export function learningSpace(kind:LearningSpace){
 const {box,cyl,group,rounded,finish}=tools();
 const dining=kind==='commons',robot=kind==='robotics',steel='#919a9b';
 box(0,-.095,0,12,.18,10,dining?'#e4e1d9':robot?'#c2c4bf':'#b38d69',0,dining||robot?'concrete':'timber');
 box(0,3.96,0,12,.16,10,'#e5e3d9',0,'acoustic');
 for(const side of [-1,1]){
  box(side*6,2,0,.17,4,10,'#e4e2da');
  box(side*3.87,2,5,4.26,4,.16,'#d9d6cc');
 }
 box(0,2,-5,12,4,.16,robot?'#af302e':'#d8d7cc');
 box(0,3.49,5,3.48,1.02,.16,'#d9d6cc');
 if(robot){
  box(0,1.27,4.97,3.48,2.54,.13,'#67797b');
  box(0,1.6,4.84,2.81,1.02,.08,'#99adaf',0,'glass');
 }
 for(let x=-5.4;x<6;x+=1.2)box(x,3.83,0,.018,.035,9.9,'#9a9e98');
 for(let z=-4.5;z<5;z+=.92)box(0,3.83,z,11.9,.035,.019,'#9a9e98');
 for(const x of [-3.6,0,3.6])for(const z of [-2.72,.05,2.83]){
  box(x,3.82,z,1.18,.07,.82,'#acb1ad');box(x,3.77,z,1.09,.032,.74,'#fffbe8');
 }
 for(const x of tablesX)for(const z of tablesZ){
  if(dining)cyl(x,.78,z,.94,.94,.084,'#e4d7c7',36,'timber');
  else rounded(x,.78,z,2.05,.085,1.02,.035,'#eeeae0');
  for(const u of [-.73,.73])for(const v of [-.36,.36])cyl(x+u,.37,z+v,.025,.029,.74,steel,8,'metal');
  for(const offset of [-1,1])for(const pos of [-.47,.47]){
   const cz=z+offset*(dining?.88:.82),cx=x+pos;
   rounded(cx,.47,cz,.42,.065,.41,.045,dining||robot?'#506c93':'#95b945');
   if(!dining)rounded(cx,.68,cz+offset*.18,.42,.41,.06,.042,robot?'#48618a':'#95b945');
   for(const u of [-.16,.16])for(const v of [-.14,.14])cyl(cx+u,.225,cz+v,.014,.019,.45,steel,6,'metal');
  }
 }
 if(dining){
  for(const s of [-1,1])box(s*5.39,.01,0,.5,.014,9.88,'#637e99');
  const trees=painted(720,246,c=>{
   const sky=c.createLinearGradient(0,0,0,246);sky.addColorStop(0,'#96bdc7');sky.addColorStop(1,'#f3e8ce');
   c.fillStyle=sky;c.fillRect(0,0,720,246);c.fillStyle='#86957e';c.fillRect(0,173,720,73);
   let seed=71;const random=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let i=0;i<41;i++){const x=random()*720,y=94+random()*79;c.fillStyle='#716f60';c.fillRect(x,y,3,82);
    for(let j=0;j<14;j++){c.fillStyle=['#849177','#8fa084','#718777'][j%3];c.beginPath();c.arc(x+random()*45-22,y+random()*39-20,9+random()*14,0,Math.PI*2);c.fill();}}
   c.fillStyle='#d3ceb8';c.fillRect(0,208,720,38);
  });
  plane(group,trees,11.27,2.75,0,2.04,-4.73,false);
  for(let i=0;i<6;i++){
   const x=-4.75+i*1.9;box(x,2.04,-4.85,1.84,2.81,.15,'#a7bfc5',0,'glass');
   box(x,2.32,-4.68,1.86,.056,.055,steel);box(x-.93,2.04,-4.69,.052,2.81,.075,steel);
  }
 }else if(robot){
  for(const x of [-3.77,-1.2,1.38]){
   box(x,2.11,-4.85,2.56,1.47,.11,'#dddcd3');
   box(x,2.11,-4.76,2.41,1.35,.06,'#909e9d',0,'glass');
  }
  // A tabletop drive base for the workshop vignette.
  box(3,.94,-2.35,.66,.18,.43,'#b9c2c4',0,'metal');
  for(const u of [-.24,.24])for(const v of [-.23,.23]){
   const wheel=new T.Mesh(new T.CylinderGeometry(.095,.095,.064,16),new T.MeshStandardMaterial({color:'#303637'}));
   wheel.rotation.x=Math.PI/2;wheel.position.set(3+u,.91,-2.35+v);group.add(wheel);
  }
  box(3,1.08,-2.34,.25,.11,.18,'#50665a');
 }else{
  for(const x of [-3.45,1.68]){
   box(x,2.03,-4.84,3.31,1.19,.11,'#afb5ae',0,'metal');
   box(x,2.03,-4.75,3.19,1.09,.05,'#eeeee5');
  }
  for(const x of [-5.84,5.84])for(const z of [-1.85,2.18]){
   box(x,2.1,z,.11,1.13,1.91,'#383e43');
   box(x*.994,2.1,z,.08,.98,1.77,'#47637b',0,'glass');
  }
 }
 if(!dining){
  const lesson=painted(760,380,c=>{
   c.fillStyle='#f3f0df';c.fillRect(0,0,760,380);
   c.fillStyle='#244252';c.font='bold 47px sans-serif';
   c.fillText(robot?'Differential drive':'The design process',39,71);
   c.font='32px sans-serif';
   const labels=robot?['Same wheel speed → straight','Different wheel speeds → turn','Opposite wheel directions → pivot']:
    ['Define the problem and constraints','Sketch, then build a prototype','Test it and revise your design'];
   labels.forEach((line,i)=>{
    c.fillStyle=robot?'#aa4042':'#527557';c.fillRect(42,120+i*76,8,39);
    c.fillStyle='#244252';c.fillText(line,72,150+i*76,645);
   });
  });
  plane(group,lesson,robot?2.32:3.09,robot?1.13:1.02,robot?-3.77:-3.45,2.07,-4.70,false);
 }
 const sign=painted(720,170,c=>{
  c.fillStyle='#263c4a';c.fillRect(0,0,720,170);c.fillStyle='#f5f2e7';c.font='bold 60px Arial';c.textAlign='center';
  c.fillText(dining?'Dining commons':robot?'Robotics workshop':'Design lab',360,108);
 });
 plane(group,sign,2.8,.55,0,3.48,-4.61,false);
 return finish();
}
