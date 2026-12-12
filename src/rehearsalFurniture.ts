import * as T from 'three';
import type {tools} from './model';

const steel='#444d59';

export function rehearsalChair(kit:ReturnType<typeof tools>,x:number,z:number,fabric='#293e55'){
 kit.rounded(x,.46,z+.20,.48,.079,.47,.036,fabric,'fabric');
 kit.rounded(x,.73,z+.41,.46,.34,.067,.033,fabric,'fabric');
 for(const dx of [-.17,.17])for(const dz of [0,.37])kit.cyl(x+dx,.225,z+dz,.016,.021,.45,steel,9,'metal');
}

export function musicStand(kit:ReturnType<typeof tools>,x:number,z:number,height:number,score=false){
 const pole=new T.Vector3(x,height-.11,z);
 kit.rod(new T.Vector3(x,.04,z),pole,.019,.016,steel,'metal');
 for(const [dx,dz] of [[-.20,.13],[.20,.13],[0,-.20]])kit.rod(new T.Vector3(x,.10,z),new T.Vector3(x+dx,.027,z+dz),.017,.013,steel,'metal');
 const angle=-.40;
 const panel=(width:number,length:number,thickness:number,dx:number,dy:number,dz:number,color:string)=>{
  const position=new T.Vector3(dx,dy,dz).applyAxisAngle(new T.Vector3(1,0,0),angle);
  kit.shape(new T.BoxGeometry(width,length,thickness).rotateX(angle),
   x+position.x,height+position.y,z+position.z,color,[1,1,1],0,'metal');
 };
 panel(.50,.32,.035,0,0,0,steel);
 if(!score)return;
 panel(.51,.023,.075,0,-.153,.024,steel);
 for(const side of [-1,1]){
  panel(.202,.261,.006,side*.103,.005,.023,'#f3eedf');
  for(let system=0;system<3;system++){
   for(let line=0;line<5;line++)panel(.158,.0018,.002,side*.103,.081-system*.072-line*.008,.027,'#736f66');
   for(let note=0;note<4;note++){
    const step=(note*3+system+Number(side===1))%5;
    panel(.011,.006,.003,side*.103-.060+note*.036,.081-system*.072-step*.008,.028,'#444540');
   }
  }
 }
}
