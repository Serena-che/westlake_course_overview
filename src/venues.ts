import * as T from 'three';
import {auditorium} from './auditorium';
import {field,painted,plane,tools} from './model';
import {poolHall,roofSection} from './facilityDetails';
import {footprints} from './interiorLayout';
import {lettering,palette} from './campus';

export function venue(id:string){
 const kit=tools();
 const {box,cyl,group,finish,shape,rounded,rod}=kit;
 const shell=(w:number,d:number,h:number,wall:string,floor:string)=>{
  box(0,-.13,0,w,.25,d,floor);
  if(id!=='aquatics')box(0,h,0,w,.24,d,'#4f5156');
  for(const s of [-1,1]){box(s*w/2,h/2,0,.24,h,d,wall);box(0,h/2,s*d/2,w,h,.24,wall);}
 };
 if(id==='pac'){
  shell(...footprints.pac,10,'#b69b73','#423937');
  auditorium(kit);
 } else if(id==='aquatics'){
  shell(27,41,6.99,'#d4d6cf','#b9b8b1');
  for(const side of [-1,1])roofSection(kit,[[-13.5,0],[0,3.34],[13.5,0]],.16,0,6.96,side*20.5,0,'#d9dbd4');
  poolHall(kit);
  const pool=painted(600,950,c=>{
   c.fillStyle='#2083af';c.fillRect(0,0,600,950);
   for(let i=0;i<8;i++){const x=37+i*75;c.fillStyle='#26527c';c.fillRect(x-4,25,8,621);for(const y of [62,608])c.fillRect(x-21,y,42,7);}
   for(let i=1;i<8;i++)for(let y=0;y<660;y+=9){c.fillStyle=y<120||y>542?'#bd3e3d':Math.floor(y/9)%5?'#415997':'#ad4844';c.fillRect(i*75-4,y,8,8);}
  });
  plane(group,pool,18,36,0,.02,0,true,'water');
  box(0,.16,7.92,18,.3,1.83,'#d3d7cf',0,'metal');
  for(let x=-8.7;x<9;x+=.33)box(x,.318,7.92,.035,.009,1.62,'#718783');
  for(let i=0;i<8;i++){
   const x=-7.86+i*2.24;
   rounded(x,.26,-18.6,.32,.46,.35,.025,'#a9b5bb','metal');
   rounded(x,.53,-18.46,.65,.11,.71,.025,'#ecede5');
   box(x,.595,-18.47,.54,.024,.57,palette.navy,0,'concrete');
  }
  for(const [x,h] of [[-5,1],[0,3],[5,1]]){
   for(const off of [-.32,.32]){
    cyl(x+off,h/2,18.72,.065,.08,h,'#8e9ca2',10,'metal');
    cyl(x+off,h/2+.34,19.36,.034,.034,h+.68,'#a6afb0',8,'metal');
   }
   for(let y=.25;y<h;y+=.28)box(x,y,19.33,.66,.06,.13,'#b9c1bd',0,'metal');
   box(x,h,17.13,.58,.11,4.67,'#8db8ab');
   box(x,h-.13,18.48,.9,.21,1.08,'#596e79',0,'metal');
  }
  for(const z of [-12,8])for(const side of [-1,1]){
   cyl(-9.38+side*.30,.42,z,.026,.026,.85,'#9eacb3',14,'metal');
   shape(new T.TorusGeometry(.26,.026,8,16,Math.PI).rotateY(Math.PI/2),-9.15+side*.30,.81,z,'#a9b6bc',[1,1,1],0,'metal');
  }

 } else {
  shell(...(id==='pe'?footprints.pe:footprints.gym),9,'#c4c2bb','#ab825b');
  plane(group,field(true),34,18.2,0,.015,0,true,'timber');
  for(let r=0;r<7;r++)for(const s of [-1,1]){
   const y=.23+r*.34;
   box(0,y/2,s*(10.8+r*.72),31,y,.73,'#888b8b');
   box(0,y+.06,s*(10.8+r*.72),31,.12,.38,id==='gym'?'#345a97':s===1?palette.red:palette.navy);
  }
  for(const s of [-1,1]){
   box(s*16,3.7,0,.10,1.09,1.9,'#ccdbe3',0,'glass');
   for(const y of [3.14,4.25])box(s*15.94,y,0,.048,.035,1.93,'#e4ebeb',0,'metal');
   for(const z of [-.94,.94])box(s*15.94,3.7,z,.048,1.11,.038,'#e8eeee',0,'metal');
   for(const z of [-.296,.296])box(s*15.935,3.541,z,.046,.43,.02,'#717e87');
   for(const y of [3.33,3.75])box(s*15.935,y,0,.046,.022,.592,'#717e87');
   box(s*16.77,4.3,0,.23,5.4,.23,'#516074');
   shape(new T.TorusGeometry(.236,.021,8,32).rotateX(Math.PI/2),s*15.64,3.1,0,'#c04c2e',[1,1,1],0,'metal');
   const points:T.Vector3[]=[];
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6,b=a+Math.PI/6;
    const top=new T.Vector3(s*15.64+.216*Math.cos(a),3.09,.216*Math.sin(a));
    points.push(top,new T.Vector3(s*15.64+.135*Math.cos(b),2.73,.135*Math.sin(b)));
   }
   group.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:'#d9d4c1'})));
   rounded(s*16.63,.67,0,.36,1.34,.40,.073,palette.navy,'fabric');
  }
  if(id==='gym'){
   for(const side of [-1,1]){
    for(let j=0;j<14;j++)box(side*16.8,.96,-15.5+j*2.36,.12,1.91,2.27,'#294d86',0,'fabric');
    for(let j=0;j<6;j++)box(side*16.78,5.7,-15+j*6,.14,2.8,.32,'#354f7b',0,'metal');
   }
   const motto=painted(960,256,c=>{
    c.fillStyle='#e5dfd2';c.fillRect(0,0,960,256);c.fillStyle='#233d71';c.font='italic bold 64px Georgia';c.textAlign='center';
    c.fillText('In Pursuit of Excellence',480,111,890);c.font='25px Georgia';c.fillText('School Motto',480,163);
    c.fillStyle='#ab3143';c.font='bold 36px Georgia';c.fillText('W  '.repeat(17),480,237,950);
   });
   const wall=plane(group,motto,7.5,2,16.69,3.48,0,false);wall.rotation.y=-Math.PI/2;
   for(const z of [-15,-7,1,9,17])for(let x=-15;x<15;x+=3){
    rod(new T.Vector3(x,8.63,z),new T.Vector3(x+1.5,7.82,z),.063,.063,'#465e83','metal');
    rod(new T.Vector3(x+1.5,7.82,z),new T.Vector3(x+3,8.63,z),.063,.063,'#465e83','metal');
    box(x+1.5,7.82,z,3,.11,.12,'#425d85',0,'metal');
   }
  }
  plane(group,lettering('WESTLAKE CHAPARRALS'),14,3,0,5.8,-19.84,false);
  for(const z of [-16,-8,0,8,16]){box(0,8.65,z,33,.25,.35,'#576979',0,'metal');for(const x of [-10,0,10])box(x,8.49,z,2,.15,.30,'#fff4df');}
 }
 return finish();
}
