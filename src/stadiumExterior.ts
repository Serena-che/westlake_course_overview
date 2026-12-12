import * as T from 'three';
import {painted,tools} from './model';

type Point=[number,number];
type Kit=ReturnType<typeof tools>;

// A representative enclosure for the tour. Render and collision share its polyline.
const outline:Point[]=[
 [-58,3.2],[-58,44],[-33,69],[28,69],[46,50],[46,-49],[31,-78],[-31,-78],[-58,-45],[-58,-3.2],
];
const runs=outline.slice(1).map(([bx,bz],i)=>{
 const [ax,az]=outline[i],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
 return {ax,az,dx,dz,len,heading:Math.atan2(-dz,dx)};
});
export function stadiumFenceBlocked(u:number,v:number){
 if(u< -58.32||u>46.32||v< -78.32||v>69.32)return false;
 return runs.some(({ax,az,dx,dz,len})=>{
  const t=T.MathUtils.clamp(((u-ax)*dx+(v-az)*dz)/(len*len),0,1);
  return Math.hypot(u-ax-t*dx,v-az-t*dz)<.32;
 });
}
export function stadiumFence(kit:Kit,x:number,z:number){
 const {box,cyl,group}=kit;
 const meshMap=painted(64,64,c=>{
  // Periodic chain-link tile with a lit wire edge and clear openings.
  for(const [width,color] of [[2.6,'#35403c'],[1,'#818982']] as const){
   c.strokeStyle=color;c.lineWidth=width;c.beginPath();
   for(let i=-64;i<=64;i+=32){
    c.moveTo(i,0);c.lineTo(i+64,64);c.moveTo(i,64);c.lineTo(i+64,0);
   }
   c.stroke();
  }
 });
 meshMap.wrapS=meshMap.wrapT=T.RepeatWrapping;
 const mat=new T.MeshStandardMaterial({map:meshMap,side:T.DoubleSide,transparent:true,depthWrite:false,alphaTest:.025,roughness:.83});
 const height=2.05;
 for(const {ax,az,dx,dz,len,heading} of runs){
  const cx=x+ax+dx/2,cz=z+az+dz/2;
  const geo=new T.PlaneGeometry(len,height-.12),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*len*3.1,uv.getY(i)*(height-.12)*3.1);
  const mesh=new T.Mesh(geo,mat);mesh.position.set(cx,height/2+.05,cz);mesh.rotation.y=heading;group.add(mesh);
  box(cx,height+.02,cz,len,.065,.065,'#51615b',heading,'metal');
  box(cx,.14,cz,len,.048,.047,'#58655e',heading,'metal');
  const posts=Math.ceil(len/3.25);
  for(let i=0;i<posts;i++)cyl(x+ax+dx*i/posts,height/2,z+az+dz*i/posts,.045,.056,height+.14,'#4d5954',10,'metal');
 }
 for(const u of [-3.2,3.2]){
  cyl(x-58,1.12,z+u,.10,.12,2.26,'#46534e',14,'metal');
  cyl(x-58,2.29,z+u,.06,.12,.09,'#647067',14,'metal');
 }
}

export function homePressBox(kit:Kit,x:number,z:number){
 const front=tools(),{box,rod,shape,group}=front;
 const stucco='#bb9e78',band='#d4c9b6',roof='#686d65',steel='#515954',red='#91444e';
 function beam(a:number[],b:number[],radius:number,color:string){
  rod(new T.Vector3(...a),new T.Vector3(...b),radius,radius,color,'metal');
 }
 function cap(u:number,y:number,depth:number,width:number,length:number){
  shape(new T.BoxGeometry(width,.18,length).rotateX(-.048),u,y,depth,roof,[1,1,1],0,'metal');
 }
 for(const side of [-1,1]){
  const u=side*6.6;
  box(u,7.35,-.65,5.35,14.7,4.7,stucco,0,'concrete');
  box(u,1.5,-.65,5.40,3,4.75,'#cec3aa',0,'masonry');
  for(const h of [3.05,5.95,9.52])box(u,h,-.65,5.43,h===3.05?.23:.29,4.78,band);
  cap(u,14.89,-.68,6.23,5.7);
  for(const offset of [-1.85,-.62,.62,1.85]){
   box(u+offset,14.06,1.72,.91,.91,.05,'#c8b59b');
   beam([u+offset-.48,13.95,1.75],[u+offset-.48,14.84,2.13],.052,steel);
  }
  const wing=side*12.45;
  box(wing,10.88,-1.80,6.37,3.7,4.06,stucco,0,'concrete');
  cap(wing,12.83,-1.80,6.7,4.83);
  box(wing,9.12,-1.80,6.47,.28,4.16,band);
  for(const offset of [-2,0,2]){
   box(wing+offset,11.18,.25,.99,.92,.06,band);
   box(wing+offset,11.20,.30,.87,.78,.05,'#586166',0,'glass');
  }
  const post=side*14.3;
  box(post,4.5,-.85,1.20,9,1.35,stucco);
  box(post,1.5,-.85,1.29,3,1.43,'#cbbfa8',0,'masonry');
  box(post,5.95,-.85,1.24,.26,1.4,band);
  box(side*16.38,9.02,-1.55,1.65,.23,3.25,steel,0,'metal');
  for(const depth of [-3,-1.5,0])box(side*17.13,9.62,depth,.045,1.1,.045,steel);
  beam([side*17.13,10.16,-3],[side*17.13,10.16,0],.04,steel);
  box(u-side*2,9.85,1.81,.33,.18,.31,'#454843',0,'metal');
 }
 box(0,11.12,-1.23,8.1,3.13,4.1,'#234c7c',0,'metal');
 for(let a=-3.9;a<=3.9;a+=.14)box(a,11.12,.835,.026,3.1,.039,'#30547d',0,'metal');
 cap(0,12.76,-1.23,8.25,4.4);
 const arch=(u:number)=>7.83-.48*(u/4)**2;
 box(0,9.52,.96,8.05,.11,.14,red,0,'metal');
 for(let i=0;i<8;i++){
  const u=i-4,v=u+1;
  beam([u,arch(u),.96],[v,arch(v),.96],.068,red);
  beam([u,i%2?arch(u):9.52,.96],[v,i%2?9.52:arch(v),.96],.055,red);
  if(i%2===0)beam([u,arch(u),.96],[u,9.52,.96],.043,red);
 }
 const signTexture=new T.TextureLoader().load(import.meta.env.BASE_URL+'chaparral-entry-sign.png');
 signTexture.colorSpace=T.SRGBColorSpace;
 const sign=new T.Mesh(new T.PlaneGeometry(7.82,1.94),new T.MeshBasicMaterial({map:signTexture,transparent:true,alphaTest:.35}));
 sign.position.set(0,6.80,1.03);group.add(sign);
 // Recessed gable visible below the hanging sign.
 box(0,1.47,-3.9,4.7,2.94,1.85,stucco);
 const gable=new T.Shape();gable.moveTo(-2.35,0);gable.lineTo(2.35,0);gable.lineTo(0,1.65);gable.closePath();
 shape(new T.ShapeGeometry(gable),0,2.94,-2.96,stucco);
 for(const side of [-1,1]){
  shape(new T.BoxGeometry(3.08,.12,2.18).rotateZ(-side*.612),side*1.17,3.78,-3.88,roof,[1,1,1],0,'metal');
 }
 for(const u of [-.68,0,.68])box(u,2.98,-2.91,.37,.46,.06,'#344761',0,'metal');
 const facade=front.finish();facade.rotation.y=-Math.PI/2;facade.position.set(x,0,z);kit.group.add(facade);
}
