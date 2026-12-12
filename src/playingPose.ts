import * as T from 'three';

export const playerPosition:[number,number,number]=[0,0,1.87];
export function isSeated(name:string){return name==='Cello'||name==='Harp';}
export function instrumentPosition(name:string):[number,number,number]{
 if(name==='Violin'||name==='Viola')return [-.025,0,1.52];
 if(name==='Double Bass')return [-.22,0,1.72];
 if(name==='Harp')return [-.29,0,1.30];
 return [0,0,1.44];
}

// Solve the elbow bend in world space, then apply the two joint rotations in their parent frames.
function reach(shoulder:T.Object3D,elbow:T.Object3D,side:number,target:T.Vector3,character:T.Object3D){
 const start=shoulder.getWorldPosition(new T.Vector3());
 const upper=elbow.position.length();
 const grip=new T.Vector3(side*.005,-.214,.048);
 const lower=grip.length();
 const direction=target.clone().sub(start);
 const distance=T.MathUtils.clamp(direction.length(),.07,upper+lower-.002);
 direction.normalize();
 const pole=character.localToWorld(new T.Vector3(side*.66,.91,.25)).sub(start);
 pole.addScaledVector(direction,-pole.dot(direction)).normalize();
 const along=(upper*upper+distance*distance-lower*lower)/(2*distance);
 const bend=start.clone().addScaledVector(direction,along).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-along*along)));
 const hand=start.clone().addScaledVector(direction,distance);
 const shoulderAim=shoulder.parent!.worldToLocal(bend.clone()).sub(shoulder.position).normalize();
 shoulder.quaternion.setFromUnitVectors(elbow.position.clone().normalize(),shoulderAim);
 const elbowAim=elbow.parent!.worldToLocal(hand).sub(elbow.position).normalize();
 elbow.quaternion.setFromUnitVectors(grip.normalize(),elbowAim);
}

export function poseInstrumentPlayer(model:T.Object3D,instrument:T.Object3D,name:string){
 const seated=isSeated(name);
 const shoulderInstrument=name==='Violin'||name==='Viola';
 model.position.y=seated?-.397:0;
 for(const side of [-1,1]){
  const hip=model.getObjectByName('Hip'+side)!;
  const knee=model.getObjectByName('Knee'+side)!;
  const ankle=model.getObjectByName('Ankle'+side)!;
  if(seated){
   hip.rotation.set(-Math.PI/2,0,side*(name==='Cello'?.52:.31));
   knee.rotation.set(Math.PI/2,0,0);
   ankle.rotation.set(0,0,-side*(name==='Cello'?.52:.31));
  }else if(name==='Double Bass'){
   hip.rotation.z=side*.15;
   ankle.rotation.z=-side*.15;
  }
 }
 model.updateWorldMatrix(true,true);
 for(const side of [-1,1]){
  const grip=instrument.getObjectByName((shoulderInstrument?-side:side)===1?'left-playing-grip':'right-playing-grip');
  if(grip)reach(model.getObjectByName('Shoulder'+side)!,model.getObjectByName('Elbow'+side)!,side,
   grip.getWorldPosition(new T.Vector3()),model);
 }
}
