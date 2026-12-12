import * as T from 'three';

type Triangle={x:number;z:number;ux:number;uz:number;vx:number;vz:number;area:number;y:number};
const tileSize=6;
const tile=(v:number)=>Math.floor(v/tileSize);
const key=(x:number,z:number)=>x+z*65536;

// Collect flat faces once in room coordinates. This includes raised paving and stair treads.
export function walkingSurface(model:T.Object3D){
 const tiles=new Map<number,Triangle[]>();
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 model.updateMatrixWorld(true);
 model.traverse(node=>{
  if(!(node instanceof T.Mesh)||node instanceof T.InstancedMesh||!node.visible)return;
  const pos=node.geometry.attributes.position,index=node.geometry.index,matrix=node.matrixWorld;
  const count=index?index.count:pos.count;
  for(let i=0;i<count;i+=3){
   a.fromBufferAttribute(pos,index?index.getX(i):i).applyMatrix4(matrix);
   b.fromBufferAttribute(pos,index?index.getX(i+1):i+1).applyMatrix4(matrix);
   if(Math.abs(a.y-b.y)>.001)continue;
   c.fromBufferAttribute(pos,index?index.getX(i+2):i+2).applyMatrix4(matrix);
   if(Math.abs(a.y-c.y)>.001)continue;
   const ux=b.x-a.x,uz=b.z-a.z,vx=c.x-a.x,vz=c.z-a.z,area=uz*vx-ux*vz;
   if(area<.025)continue;
   const face={x:a.x,z:a.z,ux,uz,vx,vz,area,y:a.y};
   for(let x=tile(Math.min(a.x,b.x,c.x));x<=tile(Math.max(a.x,b.x,c.x));x++){
    for(let z=tile(Math.min(a.z,b.z,c.z));z<=tile(Math.max(a.z,b.z,c.z));z++){
     const id=key(x,z),bucket=tiles.get(id);
     if(bucket)bucket.push(face);else tiles.set(id,[face]);
    }
   }
  }
 });
 return (x:number,z:number,floor:number)=>{
  let highest=-Infinity;
  const bucket=tiles.get(key(tile(x),tile(z)));
  if(bucket)for(const face of bucket){
   if(face.y<=highest||face.y>floor+.26||face.y<floor-.22)continue;
   const dx=x-face.x,dz=z-face.z;
   const u=dz*face.vx-dx*face.vz,v=face.uz*dx-face.ux*dz;
   if(u>=-.000001&&v>=-.000001&&u+v<=face.area+.000001)highest=face.y;
  }
  return Number.isFinite(highest)?highest:floor;
 };
}
