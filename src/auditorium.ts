import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {painted,tools} from './model';

type Kit=ReturnType<typeof tools>;
type Seat={x:number;y:number;z:number;angle:number;number:number};
function repeat(texture:T.Texture){
 texture.wrapS=texture.wrapT=T.RepeatWrapping;
 return texture;
}

// A small, repeating swatch. Irregular yarns keep the seat backs from reading as flat red plastic.
function upholstery(){
 return repeat(painted(256,256,c=>{
  c.fillStyle='#a5393d';c.fillRect(0,0,256,256);
  let seed=932;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let y=0;y<256;y+=4){
   c.fillStyle='rgba(63,13,25,.28)';c.fillRect(0,y,256,1);
   for(let x=(y%8)/2-4;x<256;x+=5){
    c.fillStyle=rand()<.53?'rgba(255,177,135,.23)':'rgba(88,20,31,.28)';
    c.fillRect(x,y+1,1.5,2.5);
   }
  }
  for(let i=0;i<4700;i++){
   c.fillStyle=rand()<.5?'rgba(243,173,154,.17)':'rgba(67,17,24,.19)';
   c.fillRect(rand()*256,rand()*256,1+rand()*4,1);
  }
 }));
}
function chairs(kit:Kit,seats:Seat[]){
 const frame=tools('metal');
 frame.rounded(0,.57,.206,.461,.476,.080,.032,'#713b40','paint');
 frame.box(0,.22,.01,.11,.42,.15,'#373538');
 frame.box(0,.031,.015,.27,.045,.29,'#484546');
 for(const side of [-1,1]){
  frame.box(side*.227,.30,.057,.028,.48,.22,'#484244');
  frame.rounded(side*.224,.515,.022,.054,.051,.383,.014,'#60494a','timber');
 }
 const prototype=frame.finish().children[0] as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
 const cushion=new RoundedBoxGeometry(.418,.126,.412,1,.045).rotateX(-.065).translate(0,.354,-.014);
 const back=new RoundedBoxGeometry(.430,.441,.120,1,.052).rotateX(.115).translate(0,.586,.169);
 const rearPad=new RoundedBoxGeometry(.426,.425,.065,1,.031).translate(0,.589,.236);
 const fabric=mergeGeometries([cushion,back,rearPad]);
 cushion.dispose();back.dispose();rearPad.dispose();
 const {position,normal,uv}=fabric.attributes;
 for(let i=0;i<uv.count;i++){
  const side=Math.abs(normal.getX(i))>.72,top=Math.abs(normal.getY(i))>.72;
  uv.setXY(i,(side?position.getZ(i):position.getX(i))/.20,(top?position.getZ(i):position.getY(i))/.20);
 }
 const padding=new T.InstancedMesh(fabric,new T.MeshStandardMaterial({map:upholstery(),roughness:.98}),seats.length);
 const frames=new T.InstancedMesh(prototype.geometry,prototype.material,seats.length);
 const stamp=new T.Object3D(),tint=new T.Color();
 const positions:number[]=[],uvs:number[]=[],indices:number[]=[];
 // One shared atlas supplies readable seat numbers without a draw call per chair.
 const labels=painted(1024,256,c=>{
  c.textAlign='center';c.textBaseline='middle';c.font='bold 36px Arial';
  for(let n=0;n<64;n++){
   const u=n%16*64,v=Math.floor(n/16)*64;
   c.fillStyle='#c6af86';c.fillRect(u,v,64,64);c.fillStyle='#332d29';c.fillText(String(n+1),u+32,v+34,55);
  }
 });
 for(const [i,seat] of seats.entries()){
  stamp.position.set(seat.x,seat.y,seat.z);stamp.rotation.y=seat.angle;stamp.updateMatrix();
  frames.setMatrixAt(i,stamp.matrix);padding.setMatrixAt(i,stamp.matrix);
  padding.setColorAt(i,tint.setScalar(.86+((i*37)%19)/100));
  const n=seat.number-1,u=n%16/16,v=1-Math.floor(n/16)/4,k=positions.length/3;
  for(const [dx,dy] of [[-.030,0],[.030,0],[-.030,.028],[.030,.028]]){
   const corner=new T.Vector3(dx,.728+dy,.270).applyMatrix4(stamp.matrix);positions.push(corner.x,corner.y,corner.z);
  }
  uvs.push(u+.001,v-.246,u+.061,v-.246,u+.001,v-.003,u+.061,v-.003);
  indices.push(k,k+1,k+2,k+2,k+1,k+3);
 }
 for(const mesh of [frames,padding]){mesh.receiveShadow=true;mesh.computeBoundingSphere();kit.group.add(mesh);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex(indices);
 kit.group.add(new T.Mesh(geo,new T.MeshBasicMaterial({map:labels,color:'#bfb29d'})));
}
function houseWalls(kit:Kit){
 const {box,cyl,group}=kit;
 // One bay of golden veneer with bookmatched leaves and baked wall-wash light.
 const veneer=repeat(painted(768,768,c=>{
  let seed=813;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  c.fillStyle='#ac8460';c.fillRect(0,0,768,768);
  for(let x=0;x<768;x+=96){
   c.fillStyle='rgba(235,201,152,'+(rand()*.15)+')';c.fillRect(x,0,96,768);
   for(let j=0;j<155;j++){
    const u=x+rand()*96,amp=rand()*3.6,phase=rand()*6.28;
    c.beginPath();for(let y=0;y<=768;y+=24){const dx=amp*Math.sin(y/111+phase);if(y)c.lineTo(u+dx,y);else c.moveTo(u+dx,y);}
    c.lineWidth=.45+rand()*.8;c.strokeStyle=rand()<.56?'rgba(80,45,26,.16)':'rgba(250,227,179,.17)';c.stroke();
   }
   c.fillStyle='#765f4b';c.fillRect(x,0,1.8,768);
  }
  // The pool widens toward the floor and fades at its edges.
  for(let y=0;y<768;y+=3){
   const t=y/768,spread=48+300*t;
   const glow=c.createRadialGradient(384,y,0,384,y,spread);
   glow.addColorStop(0,'rgba(255,227,166,'+(.78*(1-t*.88))+')');glow.addColorStop(1,'rgba(255,230,180,0)');
   c.fillStyle=glow;c.fillRect(384-spread,y,spread*2,3);
  }
  c.fillStyle='#7e6954';for(const y of [255,511,765])c.fillRect(0,y,768,2);
 }));
 function wall(width:number,x:number,z:number,yaw:number){
  const geo=new T.PlaneGeometry(width,6.45),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*width/5.25);
  const panel=new T.Mesh(geo,new T.MeshStandardMaterial({map:veneer,roughness:.84}));
  panel.position.set(x,6.18,z);panel.rotation.y=yaw;group.add(panel);
 }
 for(const side of [-1,1]){
  wall(37.6,side*20.80,0,-side*Math.PI/2);
  box(side*20.77,2.64,0,.16,.23,38,'#68503e',0,'timber');
  for(let z=-17;z<18;z+=1.09)box(side*20.81,1.34,z,.14,2.49,1.06,'#8b6a54',0,'timber');
  for(let z=-15.7;z<=16;z+=5.25){
   box(side*20.18,9.40,z,.66,.15,.49,'#443e37',0,'metal');
   cyl(side*20.30,9.30,z,.115,.145,.055,'#ffe4ab',16);
  }
 }
 // The booth sits above the rear cross-aisle. Keep the doorway below it clear.
 wall(41.3,0,19.30,Math.PI);
 box(0,5.63,19.13,14.18,1.92,.18,'#615347',0,'timber');
 const booth=painted(512,256,c=>{
  const glass=c.createLinearGradient(0,0,100,256);glass.addColorStop(0,'#504d46');glass.addColorStop(.55,'#333431');glass.addColorStop(1,'#514f45');c.fillStyle=glass;c.fillRect(0,0,512,256);
  for(let y=22;y<90;y+=6){c.fillStyle='rgba(24,25,23,.3)';c.fillRect(0,y,512,2);}
  c.fillStyle='#222829';c.fillRect(77,138,95,53);c.fillStyle='#52676a';c.fillRect(82,142,85,43);
  c.fillStyle='#252a2b';c.fillRect(287,156,137,36);
  for(let i=0;i<15;i++){c.fillStyle=i%5===0?'#cb9e68':'#748f89';c.fillRect(293+i*8,166+(i%3)*3,3,3);}
  c.fillStyle='#2c2a27';c.fillRect(25,197,461,8);
  c.fillStyle='rgba(206,212,197,.075)';c.beginPath();c.moveTo(190,0);c.lineTo(237,0);c.lineTo(142,256);c.lineTo(99,256);c.fill();
 });
 for(let j=-2;j<=2;j++){
  box(j*2.70,5.62,18.98,2.53,1.46,.12,'#3c4a50',0,'glass');
  const pane=new T.Mesh(new T.PlaneGeometry(2.47,1.39),new T.MeshStandardMaterial({map:booth,roughness:.38}));
  pane.rotation.y=Math.PI;pane.position.set(j*2.70,5.63,18.905);group.add(pane);
  box(j*2.70,5.0,18.89,2.48,.046,.05,'#7e807b',0,'metal');
 }
 box(0,4.65,18.95,14.48,.15,.54,'#997656',0,'timber');
}
function velvet(kit:Kit,x:number,z:number,width:number,height:number,base:number,color:string){
 const geo=new T.PlaneGeometry(width,height,Math.ceil(width/.055),8),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
  const u=pos.getX(i),v=pos.getY(i),t=.5-v/height;
  const fold=(u/width+.5)*Math.round(width/.42)*Math.PI*2;
  pos.setXYZ(i,u,v+.018*t*t*Math.cos(fold),(.105+.069*t)*Math.cos(fold+.24*t)+.033*Math.cos(2*fold));
 }
 geo.computeVertexNormals();kit.shape(geo,x,base+height/2,z,color,[1,1,1],0,'textile');
}
function stage(kit:Kit){
 const {box,shape,group}=kit;
 box(0,.39,-14.7,31,.8,9,'#815e43',0,'timber');
 const deck=painted(1536,512,c=>{
  let seed=134;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let y=0;y<512;y+=11){
   for(let x=-rand()*150;x<1536;){
    const w=115+rand()*145;c.fillStyle=['#ae8056','#b1855c','#ac8057','#bd9065'][Math.floor(rand()*4)];
    c.fillRect(x,y,w,11);c.fillStyle='rgba(53,33,19,.42)';c.fillRect(x,y,1,11);c.fillRect(x,y,w,.8);
    for(let j=0;j<15;j++){c.fillStyle='rgba(81,48,29,.14)';c.fillRect(x+rand()*w,y+rand()*9,rand()*w*.36,.6);}
    x+=w;
   }
  }
 });
 const floor=new T.Mesh(new T.PlaneGeometry(31,9),new T.MeshStandardMaterial({map:deck,roughness:.65}));
 floor.rotation.x=-Math.PI/2;floor.position.set(0,.796,-14.7);group.add(floor);
 box(0,.76,-10.18,31,.085,.09,'#c29969',0,'timber');
 for(let x=-15;x<15.1;x+=1.0)box(x,.36,-10.19,.016,.62,.035,'#694b38');
 velvet(kit,0,-18.65,27.3,6.45,.83,'#722e34');
 for(const side of [-1,1]){
  for(const z of [-16.4,-13.8,-11.6])velvet(kit,side*12.72,z,2.68,6.65,.82,'#683039');
  box(side*15.38,4.2,-11,1.15,8.4,2.0,'#976d4e',0,'timber');
  for(const u of [-.36,0,.36])box(side*15.38+u,4.22,-9.96,.08,8.32,.10,'#c39c71',0,'timber');
 }
 box(0,8.15,-10.24,31.98,.88,1.34,'#a57d58',0,'timber');
 box(0,7.69,-10.07,30.34,.13,.92,'#594337');
 velvet(kit,0,-11.34,28,.84,6.92,'#59272e');
 // A concert grand gives the stage a human scale in this recital setting.
 const p=tools('timber');
 const outline=new T.Shape();outline.moveTo(-.75,.85);outline.lineTo(.75,.85);outline.lineTo(.75,.27);
 outline.bezierCurveTo(.74,-.36,.10,-.26,.06,-1.19);outline.bezierCurveTo(.02,-1.66,-.72,-1.63,-.75,-1.24);outline.closePath();
 const rim=new T.ExtrudeGeometry(outline,{depth:.34,bevelEnabled:true,bevelThickness:.018,bevelSize:.019,bevelSegments:1}).rotateX(-Math.PI/2);
 p.shape(rim,0,.69,0,'#242426');p.box(0,.72,-.99,1.53,.13,.36,'#232427');
 for(let j=0;j<52;j++)p.box((j-25.5)*.027,.805,-.99,.025,.034,.23,'#ddd9c8');
 for(let j=0;j<51;j++)if(![2,6].includes((j+5)%7))p.box((j-25)*.027,.845,-.922,.015,.052,.113,'#25262a');
 for(const [x,z] of [[-.59,-.67],[.59,-.67],[-.33,1.12]]){
  p.cyl(x,.35,z,.077,.051,.69,'#252428',12);p.cyl(x,.066,z,.074,.079,.09,'#a78c55',10,'metal');
 }
 const lid=new T.ExtrudeGeometry(outline,{depth:.035,bevelEnabled:false}).rotateX(-Math.PI/2);
 lid.translate(.75,0,0).rotateZ(.45).translate(-.75,0,0);p.shape(lid,0,1.04,0,'#302e30');
 p.rod(new T.Vector3(.44,1.01,-.32),new T.Vector3(.40,1.59,-.32),.017,.018,'#ac915f','timber');
 p.rounded(0,.47,-1.61,.84,.13,.37,.032,'#302d2d','fabric');
 for(const x of [-.33,.33])for(const z of [-1.74,-1.48])p.box(x,.21,z,.045,.43,.045,'#29282a');
 const piano=p.finish();piano.position.set(-2.5,.80,-13.7);piano.rotation.y=-1.15;group.add(piano);
 // Lamp barrels, forked yokes and warm lenses on a front-of-house bar.
 box(0,8.52,-7.52,24,.095,.12,'#383938',0,'metal');
 for(const x of [-10,-7,-3.9,-1.1,1.1,3.9,7,10]){
  for(const side of [-1,1])box(x+side*.16,8.22,-7.52,.036,.53,.045,'#383a38',0,'metal');
  const angle=-Math.PI*.73;
  shape(new T.CylinderGeometry(.15,.17,.48,16).rotateX(angle),x,7.99,-7.52,'#363637',[1,1,1],0,'metal');
  shape(new T.CylinderGeometry(.126,.126,.018,16).rotateX(angle),x,7.99+Math.cos(angle)*.25,-7.52+Math.sin(angle)*.25,'#ffdb97');
 }
}
function seatingDeck(kit:Kit){
 const {box,rod}=kit,seats:Seat[]=[];
 const positions:number[]=[],uvs:number[]=[],indices:number[]=[];
 const carpet=repeat(painted(256,256,c=>{
  c.fillStyle='#61534a';c.fillRect(0,0,256,256);
  let seed=521;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<18000;i++){
   c.fillStyle=['#75665a','#8a7561','#534940','#5e4b45'][i%4];
   c.fillRect(rand()*256,rand()*256,1+rand()*2,1+rand());
  }
  c.strokeStyle='rgba(58,45,41,.26)';c.lineWidth=2;
  for(let k=-256;k<256;k+=32){c.beginPath();c.moveTo(k,0);c.lineTo(k+256,256);c.stroke();}
 }));
 function platform(xs:number[],front:(x:number)=>number,rear:(x:number)=>number,y:number){
  for(let i=1;i<xs.length;i++){
   const a=xs[i-1],b=xs[i],k=positions.length/3;
   for(const [x,z] of [[a,front(a)],[a,rear(a)],[b,front(b)],[b,rear(b)]]){
    positions.push(x,y,z);uvs.push(x/.53,z/.53);
   }
   indices.push(k,k+1,k+2,k+2,k+1,k+3);
   const az=front(a),bz=front(b),length=Math.hypot(b-a,bz-az);
   box((a+b)/2,y/2,(az+bz)/2,length,y,.044,'#5c4943',Math.atan2(az-bz,b-a),'timber');
  }
 }
 const orchestra=Array.from({length:33},(_,i)=>-11.1+22.2*i/32);
 for(let row=0;row<20;row++){
  const z=-7+row*.92,y=.11+row*.105,count=row<10?34:33;
  platform(orchestra,x=>z-.43+.010*x*x,x=>row===19?13:z+.49+.010*x*x,y);
  for(let k=0;k<count;k++){
   const n=k-(count-1)/2,x=n*.58+(n< -6?-1.1:n>6?1.1:0);
   seats.push({x,z:z+.010*x*x,y,angle:-Math.atan(.020*x),number:k+1});
  }
  for(const x of [-4.32,4.32]){
   const edge=z-.43+.010*x*x,angle=-Math.atan(.020*x);
   box(x,y+.017,edge+.041,1.06,.029,.092,'#b69d6d',angle,'metal');
   box(x,y+.034,edge+.052,.99,.012,.041,'#ffe8b2',angle,'paint');
  }
 }
 for(const side of [-1,1])for(let row=0;row<14;row++){
  const z=5.2+row*.86,y=.6+row*.12,cx=side*(15.65-row*.085),count=side===1&&row>9?14:15;
  const bend=(x:number)=>side*(x-cx)*.19+(x-cx)**2*.018;
  const xs=Array.from({length:11},(_,i)=>cx-4.22+i*.844);
  platform(xs,x=>z-.41+bend(x),x=>z+.47+bend(x),y);
  for(const x of [xs[0],xs[xs.length-1]])box(x,y/2,z+bend(x),.09,y,.88,'#866c58',0,'timber');
  for(let k=0;k<count;k++){
   const x=cx+(k-(count-1)/2)*.51;
   seats.push({x,y,z:z+bend(x),angle:-Math.atan(side*.19+(x-cx)*.036),number:k+1});
  }
 }
 // Rails follow the inner edge of each aisle in short flights, leaving row ends accessible.
 for(const side of [-1,1])for(const row of [1,6,11,16]){
  const x=side*3.73,z=-7+row*.92+.010*x*x,y=.11+row*.105,run=1.65,rise=.105*run/.92;
  for(const dz of [0,run])rod(new T.Vector3(x,y+dz*.105/.92,z+dz),new T.Vector3(x,y+.80+dz*.105/.92,z+dz),.024,.024,'#55524c','metal');
  rod(new T.Vector3(x,y+.80,z),new T.Vector3(x,y+.80+rise,z+run),.032,.032,'#767169','metal');
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();
 const decks=new T.Mesh(geo,new T.MeshStandardMaterial({map:carpet,roughness:1}));decks.receiveShadow=true;kit.group.add(decks);
 box(0,1.07,15.85,22.6,2.14,6.5,'#635446',0,'textile');
 const landing=new T.Mesh(new T.PlaneGeometry(22.6,6.5),new T.MeshStandardMaterial({map:carpet,roughness:1}));
 const uv=landing.geometry.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*22.6/.53,uv.getY(i)*6.5/.53);
 landing.rotation.x=-Math.PI/2;landing.position.set(0,2.148,15.85);kit.group.add(landing);
 chairs(kit,seats);
}
function ceiling(kit:Kit){
 const {box,cyl,shape}=kit;
 for(const side of [-1,1]){
  const x=side*15.0,z=6.4;
  for(const [height,y,width,depth,color] of [[.34,8.93,5.68,11.1,'#51463d'],[.21,8.70,5.51,10.96,'#a48461'],[.11,8.54,5.32,10.73,'#ccb38a']] as const)
   shape(new T.CylinderGeometry(1,1,height,64),x,y,z,color,[width,1,depth],0,'timber');
  for(let i=0;i<18;i++){
   const a=i*Math.PI/9,px=x+4.44*Math.sin(a),pz=z+9.34*Math.cos(a);
   cyl(px,8.47,pz,.159,.159,.04,'#6a5e4e',16,'metal');
   cyl(px,8.44,pz,.115,.115,.022,'#fff0cd',16);
  }
 }
 for(let i=0;i<8;i++){
  const z=-13.6+i*4.15,angle=i<4?-.045:.045;
  shape(new T.BoxGeometry(18.2,.18,3.47).rotateX(angle),0,9.11,z,'#bea17e',[1,1,1],0,'acoustic');
  for(const seam of [-6,-3,0,3,6])box(seam,9.008,z,.017,.022,3.36,'#937c63');
  for(const x of [-7.2,-2.4,2.4,7.2]){
   cyl(x,8.97,z,.17,.17,.08,'#766753',16,'metal');cyl(x,8.918,z,.118,.118,.025,'#fff1cf',16);
  }
 }
}
export function auditorium(kit:Kit){
 houseWalls(kit);stage(kit);seatingDeck(kit);ceiling(kit);
}
