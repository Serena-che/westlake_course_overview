import * as T from 'three';
import {detailedMaterial} from './materials';
import {campusGrounds,onPavement,parkedCarBlocked,site} from './grounds';
export {site} from './grounds';
import {homePressBox,stadiumFence,stadiumFenceBlocked} from './stadiumExterior';
import {chapsEntrance,commonsEntrance,pacEntrance,pacMarquee} from './entrances';
import {facade,roofSection} from './facilityDetails';
import {gardenBeds} from './gardens';
import {field,painted,plane,tools} from './model';

type MapPoint = [number, number];
export type Point = [number, number];
const mapScale=.83;
export const start = site(325,442);
export const limits = {west:-395,east:273,north:-294,south:149};
const tennisCenter=site(662,579);
export const tennisRotation=.58-Math.PI/2;
const tennisWidth=30,tennisDepth=57;
const tennisBanks=[0,34];
const bankMidpoint=(tennisBanks[0]+tennisBanks[1])/2;
const courtOffsetX=7.35,courtOffsetZ=14.2;
const tennisCos=Math.cos(tennisRotation),tennisSin=Math.sin(tennisRotation);
export function tennisPoint(x:number,z:number):Point{
 return [tennisCenter[0]+(x-bankMidpoint)*tennisCos+z*tennisSin,tennisCenter[1]-(x-bankMidpoint)*tennisSin+z*tennisCos];
}
function tennisLocal(x:number,z:number):Point{
 const dx=x-tennisCenter[0],dz=z-tennisCenter[1];
 return [bankMidpoint+dx*tennisCos-dz*tennisSin,dx*tennisSin+dz*tennisCos];
}
function tennisBlocked(x:number,z:number){
 const [u,v]=tennisLocal(x,z);
 const halfWidth=tennisWidth/2,halfDepth=tennisDepth/2;
 return tennisBanks.some(center=>{
 const bankX=u-center;
 const side=Math.abs(v)>1.55 || (center===tennisBanks[1]&&bankX>0);
 const perimeter=(side&&Math.abs(Math.abs(bankX)-halfWidth)<.22&&Math.abs(v)<halfDepth+.22)||
  (Math.abs(Math.abs(v)-halfDepth)<.22&&Math.abs(bankX)<halfWidth+.22);
 const net=[-courtOffsetZ,courtOffsetZ].some(n=>Math.abs(v-n)<.18)&&
  [-courtOffsetX,courtOffsetX].some(n=>Math.abs(bankX-n)<6.45);
 return perimeter||net;
 });
}
type Door={id:string;at:Point;label:string;heading?:number};
// The annotated Commons arrow points to the main-school frontage east of the PAC.
export const commonsFrontage={id:'commonsHall',at:site(445,418),heading:-.23,label:'Commons'};
export const doors:Door[] = [
 {id:'robotics',at:site(699,285),label:'Robotics'},
 {id:'corridor',at:site(438,323),heading:-2.74,label:'Westlake High School'},
 commonsFrontage,
 {id:'pac',at:site(336,402),heading:-1.69,label:'Performing Arts Center'},
 {id:'ninth',at:site(598,422),label:'Ninth Grade Center'},
 {id:'pe',at:site(519,335),label:'PE Gym'},
 {id:'aquatics',at:site(55,321),label:'Eanes Aquatics Center'},
 {id:'wacc',at:site(149,392),label:'Westlake Athletic & Community Center'},
];
const stadium=site(479,200);
export const stadiumGate:Point=[stadium[0]-58,stadium[1]];
export const landmarks = [
 ...doors,
 {id:'gym',at:site(334,367),label:'Competition Gym'},
 {id:'commons',at:start,label:'Westbank Drive'},
 {id:'stadium',at:stadiumGate,label:'Chaparral Stadium'},
 {id:'baseball',at:site(574,248),label:'Baseball field'},
 {id:'practice',at:site(685,392),label:'Practice fields'},
 {id:'south',at:site(573,551),label:'Softball field'},
 {id:'tennis',at:tennisPoint(-22,0),label:'Chaparral Tennis Complex'},

];
const footprints: {p:MapPoint[],height:number,name?:string,window?:boolean,wall?:string}[] = [
 {p:[[395,321],[412,311],[421,337],[460,320],[473,345],[460,352],[478,374],[493,369],[484,355],[508,346],[517,357],[549,339],[558,334],[564,354],[543,364],[547,378],[519,390],[513,382],[489,394],[498,411],[470,424],[454,419],[452,403],[432,398],[436,382],[408,360],[392,373],[380,369],[390,351]],height:7.6,name:'WESTLAKE HIGH SCHOOL',window:true},
 {p:[[544,341],[616,310],[628,331],[605,340],[627,348],[623,416],[594,415],[595,391],[576,398],[568,389],[552,396],[547,382],[502,418],[497,404],[548,381],[541,363]],height:11.6,name:'NINTH GRADE CENTER',window:true,wall:'#c0b29d'},
 {p:[[338,383],[362,372],[376,382],[394,378],[401,399],[416,399],[423,421],[405,431],[352,432],[342,416]],height:6.1,name:'PERFORMING ARTS CENTER',wall:'#c9bba3'},
 {p:[[328,342],[381,317],[401,355],[396,369],[346,380]],height:11,name:'COMPETITION GYM',wall:'#b2a18a'},
 {p:[[342,306],[392,285],[410,317],[359,339]],height:7,wall:'#ab9e8b'},
 {p:[[476,297],[524,278],[535,303],[524,310],[535,324],[495,338]],height:8,name:'PE GYM'},
 {p:[[130,281],[175,285],[168,387],[124,383]],height:10,name:'WESTLAKE ATHLETIC & COMMUNITY CENTER',wall:'#aca9a0'},
 {p:[[5,295],[49,274],[72,303],[28,325]],height:8,name:'EANES AQUATICS CENTER',window:true,wall:'#b6b4a9'},
 {p:[[187,271],[222,259],[233,282],[197,297]],height:4.5,wall:'#b6a896',window:true},
 {p:[[255,257],[273,257],[273,284],[255,284]],height:4.4},
 {p:[[33,225],[54,209],[73,231],[53,253]],height:4.5,wall:'#a69b86'},
 {p:[[685,253],[710,253],[710,280],[685,280]],height:6,name:'ROBOTICS',wall:'#b0aba0'},
 {p:[[516,533],[539,533],[539,547],[516,547]],height:4.5},
];
const surfaces = [
 {x:stadium[0]-44,z:stadium[1],w:24,d:72,direction:-1,rows:17},
 {x:stadium[0]+37,z:stadium[1],w:12,d:67,direction:1,rows:12},
];
const polygons = footprints.map(({p})=>p.map(([x,z])=>site(x,z)));
function contains(x:number,z:number,p:Point[]){
 let inside=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j];
  if((b>z)!==(d>z) && x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
 }
 return inside;
}
const stairAisles=[-25,0,25];
const inStand=(x:number,z:number,s:typeof surfaces[number])=>Math.abs(x-s.x)<s.w/2&&Math.abs(z-s.z)<s.d/2;
const inAisle=(z:number,s:typeof surfaces[number])=>stairAisles.some(aisle=>Math.abs(z-s.z-aisle)<1.02);
export function exteriorEyeLevel(x:number,z:number){
 const stand=surfaces.find(s=>inStand(x,z,s)&&inAisle(z,s));
 if(!stand)return 1.68;
 const row=Math.floor((.5+(x-stand.x)*stand.direction/stand.w)*stand.rows);
 return 2.02+row*.39;
}
export function exteriorBlocked(x:number,z:number){
 if(x<limits.west||x>limits.east||z<limits.north||z>limits.south)return true;
 return parkedCarBlocked(x,z)||stadiumFenceBlocked(x-stadium[0],z-stadium[1])||tennisBlocked(x,z)||polygons.some(p=>contains(x,z,p))||surfaces.some(p=>inStand(x,z,p)&&!inAisle(z,p));
}

export const palette={sky:'#a8cfee',fog:'#b4cfe5',navy:'#172e60',red:'#a61931'};
const ground='#819572',concrete='#bbb9ac';
export function lettering(title:string, subtitle='',dark=true){
 return painted(1024,224,c=>{
  c.fillStyle=dark?palette.navy:'#d8ccba'; c.fillRect(0,0,1024,224);
  c.fillStyle=dark?'#a61931':'#253a58';c.fillRect(0,0,1024,12);
  c.fillStyle=dark?'#fff8ee':'#1d325c';c.textAlign='center';c.font='800 59px Arial';
  c.fillText(title,512,subtitle?107:141,950);
  if(subtitle){c.font='28px Arial';c.fillText(subtitle,512,167,940);}
 });
}
function buildingRoof(group:T.Group,points:Point[],height:number,color:string){
 const shape=new T.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
 const roof=new T.Mesh(new T.ShapeGeometry(shape),detailedMaterial({color,side:T.DoubleSide,surface:'metal',roughness:.91}));
 roof.rotation.x=-Math.PI/2;roof.position.y=height;roof.receiveShadow=true;group.add(roof);
}
function footballSurface(){
 return painted(720,1440,c=>{
  c.fillStyle='#326840';c.fillRect(0,0,720,1440);
  c.fillStyle='#204982';c.fillRect(0,0,720,120);c.fillRect(0,1320,720,120);
  c.strokeStyle='#f5f3e4';c.lineWidth=4;c.strokeRect(5,4,710,1432);
  c.textAlign='center';c.fillStyle='#fff';c.font='900 58px Arial';
  c.fillText('WESTLAKE',360,84);c.save();c.translate(360,1380);c.rotate(Math.PI);c.fillText('CHAPARRALS',0,21);c.restore();
  for(let i=0;i<=20;i++){
   const y=120+i*60;
   if(i<20){c.fillStyle=i%2?'#35663d':'#3f7146';c.fillRect(7,y,706,60);}
   c.fillStyle='#eeeede';c.fillRect(5,y,710,i%2?2:4);
   if(i%2===0&&i>0&&i<20){c.font='bold 29px Arial';const n=5*Math.min(i,20-i);c.fillText(String(n),92,y-9);c.fillText(String(n),628,y-9);}
   if(i<20)for(let k=1;k<5;k++)for(const x of [30,299,421,690])c.fillRect(x,y+k*12,12,2);
  }
  c.font='italic 900 142px Georgia';c.lineWidth=13;c.strokeStyle='#fff';c.strokeText('W',360,770);c.fillStyle=palette.red;c.fillText('W',360,770);
 });
}
function trackSurface(){
 return painted(1024,1700,c=>{
  const loop=(w:number,h:number,x:number,y:number)=>{c.beginPath();c.roundRect(x,y,w,h,w*.28);};
  loop(1008,1684,8,8);c.fillStyle='#a8574e';c.fill();
  c.strokeStyle='#eedcd2';c.lineWidth=2;
  for(let i=0;i<=8;i++){const inset=10+i*8;loop(1024-inset*2,1700-inset*2,inset,inset);c.stroke();}
  loop(872,1548,76,76);c.fillStyle='#537e48';c.fill();
 });
}
const diamonds=[
 {at:site(589,220),w:94*mapScale,d:98*mapScale},
 {at:site(587.5,593.5),w:57*mapScale,d:59*mapScale},
];
const practiceFields=[
 {at:site(670,344),length:100*mapScale,width:43*mapScale,rotation:Math.PI/2-.032},
 {at:site(715,345),length:100*mapScale,width:43*mapScale,rotation:Math.PI/2-.032},
 {at:site(491,591),length:98*mapScale,width:46*mapScale,rotation:0},
];
function ballDiamond(group:T.Group,diamond:typeof diamonds[number]){
 const tex=painted(640,640,c=>{
  c.beginPath();c.moveTo(22,5);c.lineTo(576,5);c.bezierCurveTo(683,306,598,628,22,633);
  c.lineTo(7,631);c.lineTo(7,26);c.closePath();c.clip();
  c.fillStyle='#527c54';c.fillRect(0,0,640,640);
  const home=61;
  c.fillStyle='#bd986b';c.beginPath();c.moveTo(5,5);c.lineTo(310,5);c.bezierCurveTo(330,185,204,321,5,308);c.closePath();c.fill();
  c.fillStyle='#62865d';c.fillRect(home,home,117,117);
  c.strokeStyle='#f7efdb';c.lineWidth=3;c.beginPath();c.moveTo(620,home);c.lineTo(home,home);c.lineTo(home,618);c.stroke();
  c.fillStyle='#bd986b';c.beginPath();c.arc(119,119,17,0,Math.PI*2);c.fill();
  c.fillStyle='#eee8d3';for(const x of [home,home+117])for(const y of [home,home+117])c.fillRect(x-3,y-3,6,6);
 });
 const surface=new T.Mesh(new T.PlaneGeometry(diamond.w,diamond.d),detailedMaterial({map:tex,alphaTest:.45,surface:'turf',roughness:.91}));
 surface.rotation.x=-Math.PI/2;surface.position.set(diamond.at[0],.108,diamond.at[1]);surface.receiveShadow=true;group.add(surface);
}
export function outdoorCampus(){
 const kit=tools('concrete');
 const {box,cyl,tree,rand,group,finish}=kit;
 box(-58,-.17,-74,710,.3,498,ground);
 const surfaceNoise=painted(256,256,c=>{
  c.fillStyle='#869773';c.fillRect(0,0,256,256);
  c.fillStyle='#80926b';c.fillRect(0,0,128,256);
  for(let i=0;i<5500;i++){const v=80+Math.floor(rand()*90);c.fillStyle='rgba('+v+','+(v+21)+','+(v-4)+',.24)';c.fillRect(rand()*256,rand()*256,2,2);}
 });
 surfaceNoise.wrapS=surfaceNoise.wrapT=T.RepeatWrapping;surfaceNoise.repeat.set(84,61);
 const terrain=new T.Mesh(new T.PlaneGeometry(710,498),detailedMaterial({map:surfaceNoise,surface:'turf',roughness:1}));terrain.rotation.x=-Math.PI/2;terrain.position.set(-58,-.017,-74);terrain.receiveShadow=true;group.add(terrain);
 campusGrounds(kit);
 pacMarquee(kit,...site(338,442));
 footprints.forEach(({height,window:windows,wall='#bdae94'},i)=>{
  const p=polygons[i];buildingRoof(group,p,height,'#777b78');
  p.forEach(([x,z],k)=>{
   const [a,b]=p[(k+1)%p.length];const dx=a-x,dz=b-z,len=Math.hypot(dx,dz),angle=Math.atan2(-dz,dx);
   box((x+a)/2,height/2,(z+b)/2,len+.13,height,.46,wall,angle,'masonry');
   box((x+a)/2,.55,(z+b)/2,len+.2,1.1,.66,'#9d9380',angle);
   box((x+a)/2,height-.16,(z+b)/2,len+.35,.32,.76,'#777b79',angle);
   for(let v=2.2;v<len-1;v+=4.25){
    const px=x+dx*v/len,pz=z+dz*v/len;
    box(px,height/2,pz,.31,height,.64,'#a89e8d',angle);
    if(windows&&len>5 && v+2.6<len)for(let y=2.25;y<height-1;y+=3.4){
      box(px+dx*1.45/len,y,pz+dz*1.45/len,2.15,1.62,.49,'#42566b',angle,'glass');
      box(px+dx*1.45/len,y+.73,pz+dz*1.45/len,2.17,.08,.54,'#a1a6a4',angle);
      box(px+dx*1.45/len,y,pz+dz*1.45/len,.045,1.62,.53,'#90a1a6',angle);
      box(px+dx*1.45/len,y-.56,pz+dz*1.45/len,2.15,.06,.55,'#9aa8a5',angle);
    }
   }
  });
  const style=({1:'ninth',7:'aquatics',11:'robotics'} as Record<number,string>)[i];
  if(style)facade(kit,style,p,height);

 });
 for(const door of doors){
   const [x,z]=door.at;
   if(door.id==='corridor'||door.id==='pac'||door.id==='commonsHall'){
    const facadeKit=tools('concrete');
    if(door.id==='commonsHall')commonsEntrance(facadeKit);
    else (door.id==='pac'?pacEntrance:chapsEntrance)(facadeKit,0,0);
    const frontage=facadeKit.finish();
    frontage.position.set(x,0,z);frontage.rotation.y=door.heading??0;group.add(frontage);
    continue;
   }
   box(x,.075,z,5,.12,6,'#c0bbb0');
   box(x,2.55,z-1.15,5.25,.22,2.4,'#495d72');
   box(x,1.12,z-2.0,2.9,2.25,.14,'#40576b',0,'glass');
   for(const o of [-1.42,0,1.42])box(x+o,1.1,z-1.91,.08,2.2,.1,'#aab1b4');
   plane(group,lettering(door.label.toUpperCase()),Math.min(8,door.label.length*.19+2),1.15,x,3.3,z-1.87,false);
 }
 const [crossX,crossZ]=site(375,451);
 for(let k=-3;k<=3;k++)box(crossX+k*.62,.121,crossZ,.34,.018,9.8,'#dedacc',0,'paint');
 const beds:[number,number,number][]=[
  [...site(308,442),8.8],[...site(353,440),7.2],[...site(582,432),6],[...tennisPoint(-22,6),4]
 ];
 gardenBeds(kit,beds);
 for(const [x,z] of [site(429,440),site(505,438),site(420,286),site(637,434)]){
  cyl(x,2.3,z,.045,.08,4.6,'#4c5a60');box(x,4.59,z,.85,.15,.3,'#37464c');
 }
 const [sx,sz]=stadium;
 stadiumFence(kit,sx,sz);
 const track=new T.Mesh(new T.PlaneGeometry(61,133),detailedMaterial({map:trackSurface(),surface:'track',roughness:.96,alphaTest:.5}));track.rotation.x=-Math.PI/2;track.position.set(sx,.13,sz);group.add(track);
 plane(group,footballSurface(),48.77,109.73,sx,.147,sz,true,'turf');
 for(const [index,stand] of surfaces.entries()){
  const {x,z,w,d,rows:count,direction}=stand;
  for(let r=0;r<count;r++){
   const rise=.34+r*.39;
   const row=x+direction*((r+.5)/count-.5)*w;
   const slab=index===0?.14:rise;
   box(row,rise-slab/2,z,w/count+.04,slab,d,'#a7abad',0,'metal');
   if(index===0&&r%4===0)for(let bay=-32;bay<=32;bay+=8){
    box(row,(rise-slab)/2,z+bay,.17,rise-slab,.19,'#667179',0,'metal');
    if(r>=4)kit.rod(new T.Vector3(row, .12,z+bay),new T.Vector3(row+4*w/count,rise-1.56,z+bay),.073,.073,'#667179','metal');
   }
   let edge=-d/2;
   for(const end of [...stairAisles.map(a=>a-1.12),d/2]){
    const length=end-edge;
    box(row,rise+.10,z+(edge+end)/2,.41,.19,length,index===0&&r<10?'#a32a39':'#bfc2c0',0,'metal');
    if(index===0&&r<10)for(let seat=edge+.28;seat<end-.13;seat+=.51){
     box(row-.19,rise+.30,z+seat,.085,.31,.455,'#983040');
    }
    edge=end+2.24;
   }
  }
  if(index===0)homePressBox(kit,...stadiumGate);
 }
 for(const x of [sx-46,sx+44])for(const z of [sz-58,sz+58]){
  cyl(x,11,z,.16,.32,22,'#879093',16,'metal');
  for(const y of [21.45,22.12]){
   box(x,y,z,4.28,.1,.15,'#6d7576',0,'metal');
   for(let k=-2;k<=2;k++){
    const lamp=new T.CylinderGeometry(.25,.19,.25,12).rotateX(z<sz?Math.PI*.62:-Math.PI*.62);
    kit.shape(lamp,x+k*.83,y,z,'#bec0ab',[1,1,1],0,'metal');
   }
  }
 }
 for(const z of [sz-49,sz+49]){
  cyl(sx,1.5,z,.1,.1,3,'#e6c866');box(sx,3,z,5.64,.15,.14,'#e6c866');
  for(const d of [-2.82,2.82])cyl(sx+d,5.65,z,.075,.075,5.3,'#e6c866');
 }
 box(sx,5.2,sz-75,10,4.5,.6,palette.navy);
 for(const x of [sx-3,sx+3])box(x,2,sz-75,.48,4,.48,'#59626b');
 plane(group,lettering('CHAPARRAL STADIUM','EBBIE NEPTUNE FIELD'),9.7,3.8,sx,5.3,sz-74.64,false);
 for(const diamond of diamonds)ballDiamond(group,diamond);
 for(const {at,length,width,rotation} of practiceFields){
  const pitch=plane(group,field(false),length,width,at[0],.105,at[1],true,'turf');
  pitch.rotateZ(rotation);
 }
 const tennisBox=(x:number,y:number,z:number,w:number,h:number,d:number,color:string)=>{
  const [a,b]=tennisPoint(x,z);box(a,y,b,w,h,d,color,tennisRotation,y<.12?'track':'metal');
 };
 const [signX,signZ]=tennisPoint(-tennisWidth/2-.18,-4.97);
 tennisBox(-20.5,.04,0,10,.12,3.1,concrete);
 tennisBox(bankMidpoint,.025,0,4.4,.09,tennisDepth,'#b6ae98');
 for(const center of tennisBanks)tennisBox(center,.04,0,tennisWidth,.13,tennisDepth,'#54805b');
 const courtW=Math.round(2*courtOffsetX*24),courtH=Math.round(2*courtOffsetZ*24);
 const courtTexture=painted(courtW,courtH,c=>{
  const scale=24;
  c.fillStyle='#598956';c.fillRect(0,0,courtW,courtH);
  c.fillStyle='#315783';c.fillRect(courtW/2-5.485*scale,courtH/2-11.885*scale,10.97*scale,23.77*scale);
  c.translate(courtW/2,courtH/2);c.scale(scale,scale);
  c.lineWidth=.055;c.strokeStyle='#f4f1de';
  c.strokeRect(-5.485,-11.885,10.97,23.77);
  c.strokeRect(-4.115,-11.885,8.23,23.77);
  for(const z of [-6.4,6.4]){
   c.beginPath();c.moveTo(-4.115,z);c.lineTo(4.115,z);c.stroke();
  }
  c.beginPath();c.moveTo(0,-6.4);c.lineTo(0,6.4);c.stroke();
  for(const sign of [-1,1]){c.beginPath();c.moveTo(0,11.885*sign);c.lineTo(0,11.75*sign);c.stroke();}
 });
 const netMaterial=new T.MeshBasicMaterial({
  map:painted(512,128,c=>{
   c.strokeStyle='#29363c';c.lineWidth=1.55;
   for(let i=0;i<512;i+=7){c.beginPath();c.moveTo(i,0);c.lineTo(i,128);c.stroke();}
   for(let j=0;j<128;j+=11){c.beginPath();c.moveTo(0,j);c.lineTo(512,j);c.stroke();}
  }),
  side:T.DoubleSide,transparent:true,alphaTest:.24,
 });
 for(const center of tennisBanks)for(const x of [center-courtOffsetX,center+courtOffsetX])for(const z of [-courtOffsetZ,courtOffsetZ]){
  const [a,b]=tennisPoint(x,z);
  const court=plane(group,courtTexture,courtW/24,courtH/24,a,.112,b,true,'track');court.rotateZ(tennisRotation);
  const net=new T.Mesh(new T.PlaneGeometry(12.8,.88),netMaterial);
  net.position.set(a,.55,b);net.rotation.y=tennisRotation;group.add(net);
  tennisBox(x,1.015,z,12.8,.048,.045,'#efede1');
  for(const u of [x-6.4,x+6.4])tennisBox(u,.63,z,.082,1.04,.082,'#364a48');
 }
 const fenceTexture=painted(128,128,c=>{
  c.strokeStyle='#4a5a5c';c.lineWidth=2.5;
  for(let i=-128;i<256;i+=12){
   c.beginPath();c.moveTo(i,0);c.lineTo(i+128,128);c.moveTo(i,0);c.lineTo(i-128,128);c.stroke();
  }
 });
 fenceTexture.wrapS=T.RepeatWrapping;
 function fence(x1:number,z1:number,x2:number,z2:number){
  const [a,b]=tennisPoint(x1,z1),[d,e]=tennisPoint(x2,z2);
  const span=Math.hypot(d-a,e-b),rotation=Math.atan2(b-e,d-a);
  const texture=fenceTexture.clone();texture.repeat.x=span/2.8;texture.needsUpdate=true;
  const mesh=new T.Mesh(new T.PlaneGeometry(span,3),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,transparent:true,alphaTest:.27}));
  mesh.position.set((a+d)/2,1.61,(b+e)/2);mesh.rotation.y=rotation;group.add(mesh);
  box((a+d)/2,3.11,(b+e)/2,span,.055,.055,'#506165',rotation);
  const divisions=Math.ceil(span/3.3);
  for(let i=0;i<=divisions;i++)cyl(a+(d-a)*i/divisions,1.6,b+(e-b)*i/divisions,.036,.042,3.08,'#526267',8);
 }
 const w=tennisWidth/2,d=tennisDepth/2;
 for(const center of tennisBanks){
  fence(center-w,-d,center+w,-d);fence(center+w,d,center-w,d);
  for(const side of [-1,1]){
   const u=center+side*w;
   const panel=(from:number,to:number)=>{fence(u,from,u,to);tennisBox(u,1.51,(from+to)/2,.055,2.08,to-from-.25,'#304b6a');};
   if(center===tennisBanks[1]&&side===1)panel(-d,d);
   else{panel(-d,-1.7);panel(1.7,d);}
   tennisBox(center,1.5,side*d,tennisWidth-.4,2.12,.06,'#304b6a');
  }
 }
 for(const z of [-14,14]){
  for(const side of [-1,1])for(const end of [-1,1])tennisBox(bankMidpoint+side*1.52,1.45,z+end*3.6,.10,2.9,.10,'#7f8584');
  const [a,b]=tennisPoint(bankMidpoint,z);
  roofSection(kit,[[-1.97,0],[0,.67],[1.97,0],[1.97,-.07],[0,.6],[-1.97,-.07]],8.2,a,2.89,b,tennisRotation,'#284f88');
  tennisBox(bankMidpoint,.48,z,.73,.12,6.5,'#babbb5');
  for(const end of [-1,1])tennisBox(bankMidpoint,.23,z+end*2.7,.51,.46,.13,'#777e7b');
 }
 for(const u of [-w-1.3,tennisBanks[1]+w+1.3])for(const v of [-27,9,27]){
  const [a,b]=tennisPoint(u,v);cyl(a,4.9,b,.096,.17,9.8,'#8d9996',10,'metal');
  tennisBox(u,9.9,v,.28,.20,1.58,'#697675');
  for(const shift of [-.54,.54])tennisBox(u,9.79,v+shift,.48,.12,.46,'#eff0e1');
 }
 fenceTexture.dispose();
 const sign=plane(group,lettering('CHAPARRAL TENNIS COMPLEX','WESTLAKE HIGH SCHOOL'),3.45,.78,signX,2.08,signZ,false);
 sign.rotation.y=tennisRotation-Math.PI/2;
 for(const localZ of [-1.9,2.7]){
  tennisBox(-24,.6,localZ,2.3,.12,.42,'#848e90');
  for(const x of [-24.8,-23.2])tennisBox(x,.28,localZ,.13,.55,.33,'#555f61');
 }
 for(const [a,b] of [[431,441],[503,442],[571,441],[334,432],[368,442],[407,262],[551,272],[413,141],[528,125],[630,145],[92,316],[81,367],[188,384],[215,289],[234,260],[295,225],[658,266],[729,267],[755,362],[737,405],[655,510],[611,574],[556,600],[430,582],[400,535],[339,571]]){
  const [x,z]=site(a,b);if(plantedGround(x,z))tree(x,z,1.45+rand()*1.8);
 }
 function plantedGround(x:number,z:number){
  if(Math.abs(x-stadium[0])<52&&Math.abs(z-stadium[1])<70)return false;
  const [u,v]=tennisLocal(x,z);
  if(u> -27&&u<58&&Math.abs(v)<38)return false;
  if(polygons.some(p=>contains(x,z,p)))return false;
  if(diamonds.some(({at,w,d})=>Math.abs(x-at[0])<w/2+2&&Math.abs(z-at[1])<d/2+2))return false;
  if(practiceFields.some(({at,length,width,rotation})=>{
   const dx=x-at[0],dz=z-at[1],c=Math.cos(rotation),s=Math.sin(rotation);
   return Math.abs(dx*c-dz*s)<length/2+2&&Math.abs(dx*s+dz*c)<width/2+2;
  }))return false;
  return !onPavement(x,z);
 }
 for(let i=0;i<330;i++){
  const x=-385+rand()*648,z=-285+rand()*434;
  if(!plantedGround(x,z))continue;
  if(x< -190||z< -269||x>249||z>136||(z>29&&x<0)||(x>160&&z>12))tree(x,z,1.4+rand()*2.5);
 }
 // The aerial shows dense belts of trees between open lawns and paved areas.
 for(const [mx,mz,rx,rz] of [[279,474,63,13],[450,500,50,28],[500,549,29,11],[610,549,35,7],[681,477,10,28],[212,202,58,30],[654,211,23,26],[203,389,7,29]]){
  for(let i=0;i<11;i++){
   const [x,z]=site(mx+(rand()-.5)*rx*2,mz+(rand()-.5)*rz*2);
   if(!plantedGround(x,z))continue;
   tree(x,z,1.4+rand()*1.65);
   if(i%3===0)for(let j=0;j<4;j++){
    const a=rand()*6.28,r=.9+rand()*1.5;
    kit.shape(new T.IcosahedronGeometry(1,0),x+Math.cos(a)*r,.48,z+Math.sin(a)*r,'#718158',[.8+rand()*.5,.52+rand()*.4,.79],a,'foliage');
   }
  }
 }
 return finish();
}
