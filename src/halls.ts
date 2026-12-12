import * as T from 'three';
import {painted,plane,tools} from './model';
import {lettering} from './campus';
import {hallEnd,hallHalf,lobbyBay} from './interiorLayout';
import {learningSpace,tableBlocked} from './learningSpaces';


export const storey=4;
const hallWidth=2*hallHalf,wall=hallHalf,stairEnd=8.6,divide=6.2;
const lower=3,upper=-2,steps=12;
export const isHall=(id:string|null)=>id==='ninth'||id==='corridor';
export const floorCount=(id:string)=>id==='ninth'?3:2;
export function hallElevation(id:string,x:number,z:number,previous:number):number|undefined{
 const floor=Math.round(previous/storey),levels=floorCount(id);
 if(id==='corridor'&&floor===0&&z>9.55)return z<hallEnd-.22&&Math.abs(x)<wall-.27?0:undefined;
 const accept=(h:number)=>Math.abs(previous-h)<.28?h:undefined;
 if(z < -15.38){
  if(z < -25.22 || Math.abs(x)>5.74 || (z> -16.34 && Math.abs(x)>1.5))return;
  if(floor===0)return tableBlocked(x,z+21)?undefined:accept(0);
  const theater=id==='ninth'&&floor===2,library=id==='ninth'&&floor===1;
  if(library && ((Math.abs(x)>4.96&&z<-17.3)||(Math.abs(Math.abs(x)-2.9)<1.11&&Math.abs(z+21.2)<1.7)))return;
  if(theater && Math.abs(x)>1.18 && Math.abs(x)<4.63 && z> -21.4 && z< -17.6)return;
  const stage=theater?T.MathUtils.clamp((-z-22.65)*.48,0,.42):0;
  return accept(floor*storey+stage);
 }
 if(z < -15.6 || z>9.6 || x< -3.36 || x>stairEnd-.22)return;
 if(x<wall-.20){
  if(x>wall-.45&&(z<lower+.17||z>6.8))return;
  if(z < -5 && floor>0 && Math.abs(x)>2.25)return;
  if(x>3.05 && z < -5.6)return;
  return accept(floor*storey);
 }
 if(z<upper-1.77 || z>6.8 || (x<wall+.20&&z<lower+.17))return;
 if(z>=lower)return accept(floor*storey);
 const middle=z<=upper;
 if(!middle&&Math.abs(x-divide)<.15)return;
 const t=(lower-z)/(lower-upper);
 const delta=middle?storey/2:(x<divide?t:2-t)*storey/2;
 const base=Math.round((previous-delta)/storey);
 if(base<0||base>=levels-1)return;
 return accept(base*storey+delta);
}

function artwork(index:number){
 return painted(320,410,c=>{
  const skies=['#d6b898','#afc2be','#d9ac93'],hills=['#61796e','#878b70','#5d7477'];
  c.fillStyle='#ede8d7';c.fillRect(0,0,320,410);c.fillStyle=skies[index%3];c.fillRect(16,16,288,345);
  c.fillStyle='#f7d79b';c.beginPath();c.arc(87+index%3*48,110,42,0,Math.PI*2);c.fill();
  for(let i=0;i<4;i++){
   c.fillStyle=i===3?'#435952':hills[(i+index)%3];c.beginPath();c.moveTo(16,362);
   for(let x=16;x<=304;x+=3)c.lineTo(x,200+i*31+Math.sin(x*.018+index+i*1.3)*(33-i*4)+Math.cos(x*.041)*7);
   c.lineTo(304,362);c.fill();
  }
  c.fillStyle='#514f47';c.font='15px Georgia';c.fillText(['Hill Country','After the Rain','Afternoon Light'][index%3],20,390);
 });
}

export function academicHall(id:string){
 const {group,box,rod,rand,finish}=tools();
 const view=painted(512,512,c=>{
  const sky=c.createLinearGradient(0,0,0,512);sky.addColorStop(0,'#93bed3');sky.addColorStop(.72,'#e2ece4');sky.addColorStop(1,'#c8d1b8');
  c.fillStyle=sky;c.fillRect(0,0,512,512);
  for(let j=0;j<3;j++){c.fillStyle=['#90a4a1','#81978b','#77866d'][j];c.beginPath();c.moveTo(0,512);
   for(let x=0;x<=512;x+=2)c.lineTo(x,320+j*48+Math.sin(x*.01227+j)*17+Math.cos(x*.036815+j)*6-rand()*6);
   c.lineTo(512,512);c.fill();}
 });
 const levels=floorCount(id),isNinth=id==='ninth';
 const label=(title:string,sub:string,w:number,h:number,x:number,y:number,z:number,yaw=0)=>{
  const panel=plane(group,lettering(title,sub),w,h,x,y,z,false);panel.rotation.y=yaw;
 };
 const timber='#a47b53',steel='#5d6c70',rail='#8d785a',navy='#34536a';
 const railBetween=(x:number,y:number,z:number,bx:number,by:number,bz:number,r=.045)=>
  rod(new T.Vector3(x,y,z),new T.Vector3(bx,by,bz),r,r,rail,'metal');
 function readingShelves(x:number,y:number,z:number){
  for(const side of [-1,1])box(x,y+.85,z+side*.96,.55,1.7,.06,timber,0,'timber');
  for(let row=0;row<4;row++){
   box(x,y+.12+row*.46,z,.57,.055,2,timber,0,'timber');
   for(let i=0;i<14;i++){
    const h=.23+rand()*.15;
    box(x,y+.15+row*.46+h/2,z-.86+i*.125,.39,h,.09+rand()*.025,['#677d72','#9c6450','#37566b','#bda776','#745d69'][Math.floor(rand()*5)],0,'fabric');
   }
  }
 }
 for(let f=0;f<levels;f++){
  const y=f*storey,theme=f===0?(isNinth?'NINTH GRADE CENTER':'ACADEMIC HALL'):isNinth?(f===1?'LIBRARY':'PERFORMING ARTS'):'STUDENT GALLERY';
  box(0,y-.10,-3,hallWidth,.2,26,'#cfc8b8',0,'concrete');
  box(0,y+storey-.1,-3,hallWidth,.16,26,'#e3dfd1',0,'acoustic');
  for(const x of [-2.87,2.87])box(x,y+.007,-3,.14,.013,26,f%2?'#826658':navy);
  for(let z=-14;z<10;z+=1.3)box(0,y+.006,z,7.53,.009,.014,'#aaa997');
  for(const x of [-1.44,0,1.44])box(x,y+.006,-3,.013,.01,26,'#b9b5a6');
  if(f>0||isNinth)box(0,y+2,10,7.66,4,.17,'#d8cbb8',0,'masonry');
  {
   for(const side of [-1,1])box(side*2.78,y+2,-16,2.08,4,.2,'#d8cbb8',0,'masonry');
   box(0,y+3.51,-16,3.5,.98,.2,'#d8cbb8',0,'masonry');
  }
  box(-wall,y+2,-3,.19,4,26,'#d4cbbb',0,'masonry');
  box(-wall+.1,y+.13,-3,.09,.26,26,navy);
  for(const z of [-12,-8,-4,0,4,8]){
   box(0,y+3.71,z,2.33,.12,.51,'#778181',0,'metal');
   box(0,y+3.63,z,2.19,.055,.43,'#fff7da');
   box(0,y+3.79,z-1.45,7.6,.045,.055,'#b6b4a9',0,'metal');
  }
  for(const x of [-2.5,-1.25,1.25,2.5])box(x,y+3.8,-3,.025,.04,26,'#bcbcb0');
  box(wall,y+2,-10, .18,4,12,'#d3c9b6',0,'masonry');
  box(wall,y+2,8.55,.18,4,2.9,'#d3c9b6',0,'masonry');
  // Open at the landing. Balusters keep the rest of the stair volume visible.
  for(let z=-3.85;z<3;z+=.32)box(wall,y+.54,z,.04,1.08,.04,steel,0,'metal');
  box(wall,y+1.1,-.5,.09,.08,7,rail,0,'timber');
  box((wall+stairEnd)/2,y-.09,5,(stairEnd-wall),.18,4,'#bebbad',0,'concrete');
  for(const h of [.50,3.73])box(stairEnd,y+h,1.5,.18,h<1?1:.54,11,'#d9ccba',0,'masonry');
  for(const z of [-3.88,-1.25,1.25,3.75,6.88])box(stairEnd,y+2.18,z,.17,2.46,.18,steel);
  box(divide,y+2,-4,4.8,4,.17,'#d6cbb9',0,'masonry');
  box(divide,y+2,7,4.8,4,.17,'#dad4c5',0,'masonry');
  for(const z of [-2.5,0,2.5,5]){
   const window=plane(group,view,2.56,2.48,stairEnd-.1,y+2.22,z,false);window.rotation.y=-Math.PI/2;
   box(stairEnd-.16,y+2.15,z,.075,.055,2.56,steel);
   box(stairEnd-.16,y+2.22,z,.075,2.5,.04,steel);
  }
  label('LEVEL '+(f+1),theme,2.72,.64,divide,y+2.18,6.88,Math.PI);
  label(theme,f===0?(isNinth?'DINING COMMONS':'DESIGN LAB'):'WESTLAKE HIGH SCHOOL',3.8,.69,0,y+3.27,-15.88);
  for(const x of [2.04,3.2])box(x,y+3.42,2.96,.018,.61,.018,steel,0,'metal');
  label('STAIRS  →','LEVEL '+(f+1)+' OF '+levels,1.5,.4,2.62,y+2.94,2.96);
  if(f===0){
   const room=learningSpace(isNinth?'commons':'design');room.position.z=-21;group.add(room);
   if(isNinth){
    box(0,1.13,9.86,2.35,2.26,.1,navy);
    for(const x of [-.54,.54]){box(x,1.4,9.76,.89,1,.07,'#95adb0',0,'glass');box(x,1,9.68,.83,.06,.09,steel);}
    label('EXIT','',1.12,.3,0,2.48,9.76,Math.PI);
   }else{
    const depth=hallEnd-10,mid=(hallEnd+10)/2;
    box(0,-.1,mid,hallWidth,.2,depth,'#cfc8b8',0,'concrete');
    box(0,3.90,mid,hallWidth,.2,depth,'#e3dfd1',0,'acoustic');
    for(const side of [-1,1]){
     box(side*wall,2,mid,.19,4,depth,'#d4cbbb',0,'masonry');
     box(side*(wall-.12),.13,mid,.08,.26,depth,navy);
     box(side*2.87,.007,mid,.14,.013,depth,navy);
    }
    box(0,2,hallEnd,hallWidth,4,.18,'#d4cbbb',0,'masonry');
    for(let z=12;z<hallEnd;z+=4){
     box(0,3.72,z,2.35,.1,.52,steel,0,'metal');box(0,3.65,z,2.24,.05,.44,'#fff7de');
     box(0,.01,z,hallWidth-.1,.012,.018,'#b4ac9d');
    }
    label('ACADEMIC & ATHLETIC WING','CLASSROOMS LEFT  ·  GYMS RIGHT',3.25,.48,0,3.13,13.8,Math.PI);
   }
   for(let k=0;k<17;k++){
    const z=-15.45+k*.56;
    if(!isNinth&&Math.abs(z-lobbyBay)<1.6)continue;
    box(3.53,1.04,z,.43,2.08,.54,navy,0,'metal');
    box(3.292,1.03,z,.04,1.99,.50,'#587184',0,'metal');
    for(let j=0;j<3;j++)box(3.261,1.77+j*.061,z,.018,.021,.29,'#293d4d');
    box(3.254,1.12,z+.15,.04,.15,.047,'#cad0c7',0,'metal');
   }
  }else{
   for(let i=0;i<4;i++){
    const z=-13.7+i*2.28;
    if(isNinth&&f===1){readingShelves(-3.2,y,z);}
    else{
     const art=plane(group,artwork(i),1.05,1.36,-3.65,y+1.82,z,false);art.rotation.y=Math.PI/2;
    }
    box(3.21,y+.46,z,.78,.14,1.68,timber,0,'timber');
    box(3.51,y+.72,z,.15,.47,1.68,navy,0,'fabric');
    for(const side of [-.59,.59])box(3.2,y+.2,z+side,.5,.4,.09,steel,0,'metal');
   }
   const theater=isNinth&&f===2,library=isNinth&&f===1;
   const wallColor=theater?'#3c4046':'#dad2c1';
   box(0,y-.085,-21,12,.17,10,theater?'#585154':'#c8b99c',0,theater?'textile':'timber');
   box(0,y+3.96,-21,12,.15,10,theater?'#37393c':'#e1dfd4',0,'acoustic');
   box(0,y+2,-26,12,4,.18,wallColor);
   for(const side of [-1,1]){
    box(side*6,y+2,-21,.18,4,10,wallColor);
    box(side*4.02,y+2,-16,4,4,.18,wallColor);
   }
   if(theater){
    box(0,y+.21,-24.76,11.8,.42,2.48,'#604d42',0,'timber');
    for(let k=0;k<3;k++)box(0,y+(k+1)*.0525,-22.81-k*.3,11.8,(k+1)*.105,.32,'#735e4c',0,'timber');
    for(const side of [-1,1])for(let i=0;i<16;i++)box(side*(2.42+i*.22),y+1.94,-25.60+Math.cos(i)*.095,.24,3.18,.24,'#553745',0,'fabric');
    for(let row=0;row<3;row++)for(const side of [-1,1])for(let k=0;k<3;k++){
     const x=side*(1.65+k*1.06),z=-18.1-row*1.35;
     box(x,y+.45,z,.82,.14,.55,'#77565c',0,'fabric');
     box(x,y+.68,z+.22,.82,.55,.12,'#76535c',0,'fabric');
     for(const off of [-.31,.31])box(x+off,y+.2,z,.08,.4,.42,steel,0,'metal');
    }
    for(const z of [-20,-23]){
     box(0,y+3.53,z,11.8,.09,.09,'#5d6263',0,'metal');
     for(const x of [-4,-2,0,2,4]){box(x,y+3.31,z,.27,.32,.37,'#333333');box(x,y+3.17,z-.06,.2,.035,.22,'#ffd9a2');}
    }
   }else{
    for(const side of [-1,1]){
     if(library){
      for(const z of [-18.7,-21,-23.3])readingShelves(side*5.59,y,z);
      const tx=side*2.9;
      box(tx,y+.78,-21.2,1.48,.09,1.62,timber,0,'timber');
      for(const sx of [-.61,.61])for(const sz of [-.67,.67])box(tx+sx,y+.37,-21.2+sz,.07,.74,.07,steel);
      for(const sz of [-1.14,1.14]){
       box(tx,y+.24,-21.2+sz,.3,.48,.29,steel);
       box(tx,y+.49,-21.2+sz,.62,.1,.52,navy,0,'fabric');
       box(tx,y+.68,-21.2+sz*1.18,.62,.36,.09,navy,0,'fabric');
      }
      box(tx+.26,y+.86,-21.1,.3,.06,.39,'#8b634c',.25);
     }else for(let i=0;i<3;i++){
      const image=plane(group,artwork(i+1),1.29,1.66,side*5.85,y+1.77,-18.4-i*2.8,false);
      image.rotation.y=-side*Math.PI/2;
     }
    }
    for(const z of [-18.4,-21.2,-24])box(0,y+3.79,z,5.7,.11,.15,'#fff5d6');
    if(library){
     for(let i=0;i<28;i++)box(-5.72+i*.422,y+1.95,-25.83,.32,3.88,.075,timber,0,'timber');
     for(const side of [-1,1]){
      const x=side*3.25;
      box(x,y+2.25,-25.72,4.32,2.14,.12,steel,0,'metal');
      plane(group,view,4.13,1.96,x,y+2.25,-25.64,false);
      for(const off of [-1.03,0,1.03])box(x+off,y+2.25,-25.61,.04,1.98,.04,steel,0,'metal');
      box(x,y+.44,-25.48,4.3,.84,.72,timber,0,'timber');
      box(x,y+.91,-25.46,4.32,.13,.79,'#75918a',0,'fabric');
      box(x,y+1.12,-25.69,4.3,.4,.15,'#749189',0,'fabric');
     }
     label('LIBRARY','READING ROOM',1.87,.48,0,y+2.25,-25.68);
    }else{
     for(let i=0;i<3;i++)plane(group,artwork(i),1.38,1.82,(i-1)*2.04,y+1.82,-25.83,false);
     label('HILL COUNTRY STUDIES','STUDENT ART',2.64,.53,0,y+3.25,-25.82);
    }
   }
  }
  if(f===levels-1){box(divide,y+3.91,1.5,4.8,.18,11,'#e5e1d4');continue;}
  box(divide,y+storey/2-.09,-3,4.8,.18,2,'#b8b8ad',0,'concrete');
  for(let run=0;run<2;run++){
   const x=wall+1.2+run*2.4,from=run?upper:lower,to=run?lower:upper;
   const startY=y+run*storey/2,h=storey/(2*steps);
   for(let k=0;k<steps;k++){
    const z=from+(to-from)*(k+.5)/steps,top=startY+(k+1)*h;
    box(x,top-.13,z,2.39,.26,5/steps+.012,'#b8b7ac',0,'concrete');
    box(x,top+.003,z-(to-from)/steps*.43,2.37,.012,.043,'#766f60');
   }
   for(const side of [-1,1]){
    const rx=x+side*1.13;
    railBetween(rx,startY+.97,from,rx,startY+2.97,to);
    for(let k=0;k<=6;k++)box(rx,startY+2*k/6+.47,from+(to-from)*k/6,.042,.94,.042,steel,0,'metal');
   }
  }
 }
 return finish();
}
