import * as T from 'three';
import {detailedMaterial} from './materials';

// The transparent space between leaves stays open, including in the shadow pass.
function oakSpray(){
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=384;
 const ctx=canvas.getContext('2d')!;
 let seed=31;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 function twig(x:number,y:number,dx:number,dy:number,width:number){
  ctx.strokeStyle='#67573b';ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);
  ctx.quadraticCurveTo(x+dx*.47+3,y+dy*.55,x+dx,y+dy);ctx.stroke();
 }
 function leaf(x:number,y:number,angle:number,length:number){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  const width=length*(.21+random()*.08);
  ctx.fillStyle=['#677a38','#94a956','#738b42','#9bad66','#647e3d','#adba72'][Math.floor(random()*6)];
  ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(width,-length*.18,width*.78,-length*.84,0,-length);
  ctx.bezierCurveTo(-width*.68,-length*.86,-width,-length*.22,0,0);ctx.fill();
  ctx.strokeStyle='#c2c583';ctx.lineWidth=.95;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-length*.87);ctx.stroke();ctx.restore();
 }
 twig(191,377,0,-322,4);
 for(let row=0;row<6;row++)for(const side of [-1,1]){
  const y=350-row*49+random()*10,dx=side*(116-row*10+random()*22),dy=-58-random()*28;
  twig(191,y,dx,dy,2.7);
  for(let j=1;j<=5;j++)for(const dir of [-1,1]){
   const t=j/5,tilt=side*(.92+dir*.55+random()*.25);
   leaf(191+dx*t,y+dy*t,tilt,25+random()*17);
  }
 }
 leaf(191,60,-.12,39);
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}

type TreePart={matrix:T.Matrix4;color:T.Color};
export function treeNursery(group:T.Group,rand:()=>number){
 const stands=new Map<string,{wood:TreePart[];leaves:TreePart[]}>();
 const yAxis=new T.Vector3(0,1,0);
 function plant(x:number,z:number,size=1){
  const key=Math.floor(x/48)+','+Math.floor(z/48);
  let stand=stands.get(key);
  if(!stand){stand={wood:[],leaves:[]};stands.set(key,stand);}
  const {wood,leaves}=stand;
  function limb(from:T.Vector3,to:T.Vector3,radius:number){
   const dir=to.clone().sub(from),length=dir.length();
   wood.push({matrix:new T.Matrix4().compose(from.clone().lerp(to,.5),new T.Quaternion().setFromUnitVectors(yAxis,dir.normalize()),new T.Vector3(radius,length,radius)),color:new T.Color('#776852').multiplyScalar(.8+rand()*.32)});
  }
  const base=new T.Vector3(x,0,z),fork=new T.Vector3(x+size*(rand()-.5)*.33,size*1.34,z);
  limb(base,fork,size*.23);
  const spin=rand()*6.28;
  for(let i=0;i<8;i++){
   const a=spin+i*2.4,spread=(i===7?.38:1.02+rand()*.57)*size;
   const start=base.clone().lerp(fork,.7+rand()*.29);
   const elbow=fork.clone().add(new T.Vector3(Math.cos(a)*spread,.42*size+rand()*size,Math.sin(a)*spread));
   limb(start,elbow,size*(.105+rand()*.045));
   for(const side of [-1,1]){
    const b=a+side*(.35+rand()*.52);
    const tip=elbow.clone().add(new T.Vector3(Math.cos(b)*size*.74,(.45+rand()*.65)*size,Math.sin(b)*size*.74));
    limb(elbow,tip,size*.067);
    for(let j=0;j<5;j++){
     const c=b+(j-2)*.76+rand()*.28;
     const root=elbow.clone().lerp(tip,.28+j*.16);
     const dir=new T.Vector3(Math.cos(c),.18+rand()*1.45,Math.sin(c)).normalize();
     const length=size*(.92+rand()*.69);
     const rot=new T.Quaternion().setFromUnitVectors(yAxis,dir);
     rot.multiply(new T.Quaternion().setFromAxisAngle(yAxis,rand()*Math.PI));
     leaves.push({matrix:new T.Matrix4().compose(root.addScaledVector(dir,length*.48),rot,new T.Vector3(length*.97,length,1)),color:new T.Color().setScalar(.63+rand()*.47)});
    }
   }
  }
 }
 function finish(){
  if(!stands.size)return;
  const bark=new T.CylinderGeometry(.6,1,1,8);
  const woodMat=detailedMaterial({surface:'bark',roughness:1});
  const spray=new T.PlaneGeometry(1,1);
  const leafMat=new T.MeshStandardMaterial({map:oakSpray(),side:T.DoubleSide,alphaTest:.38,roughness:.94});
  function batch(geo:T.BufferGeometry,mat:T.Material,parts:TreePart[]){
   const mesh=new T.InstancedMesh(geo,mat,parts.length);
   parts.forEach((p,i)=>{mesh.setMatrixAt(i,p.matrix);mesh.setColorAt(i,p.color);});
   mesh.castShadow=mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);
  }
  for(const stand of stands.values()){batch(bark,woodMat,stand.wood);batch(spray,leafMat,stand.leaves);}
 }
 return {plant,finish};
}
