import * as T from 'three';
import {painted,tools} from './model';
import {detailedMaterial} from './materials';

type Kit=ReturnType<typeof tools>;

// Transparent letters let the façade finish show through between strokes.
export function inscription(group:T.Group,lines:string[],x:number,y:number,z:number,w:number,h:number,serif=false){
 const texture=painted(1536,256,c=>{
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#201e1c';
  const lineHeight=222/lines.length;
  c.font=(serif?'bold ':'600 ')+Math.floor(lineHeight*.87)+'px '+(serif?'Georgia':'Arial');
  const longest=Math.max(...lines.map(line=>c.measureText(line).width));
  c.translate(768,0);c.scale(1480/longest,1);
  lines.forEach((line,i)=>c.fillText(line,0,17+(i+.5)*lineHeight));
 });
 const letters=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));
 letters.position.set(x,y,z);group.add(letters);
}

function entryGlass(kit:Kit,x:number,z:number,width:number,height:number,bays:number){
 const {group,box}=kit;
 const t=painted(1024,512,c=>{
  const sky=c.createLinearGradient(0,0,0,512);
  sky.addColorStop(0,'#587879');sky.addColorStop(.5,'#435e5c');sky.addColorStop(.78,'#364947');sky.addColorStop(1,'#52635d');
  c.fillStyle=sky;c.fillRect(0,0,1024,512);
  let seed=87;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let j=0;j<220;j++){
   const u=rand()*1024,top=277+44*Math.sin(u*.014)+rand()*24;
   c.fillStyle='rgba(31,48,42,.23)';c.beginPath();c.ellipse(u,top,7+rand()*29,6+rand()*19,0,0,Math.PI*2);c.fill();
  }
  c.fillStyle='rgba(32,43,39,.44)';c.fillRect(0,325,1024,100);
  c.fillStyle='rgba(210,205,168,.2)';c.fillRect(0,423,1024,9);
  for(let i=0;i<bays;i++){c.fillStyle='rgba(195,219,209,'+(rand()*.08)+')';c.fillRect(i*1024/bays,0,1024/bays,512);}
 });
 const glass=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshStandardMaterial({map:t,roughness:.31,metalness:.14}));
 glass.position.set(x,height/2,z);group.add(glass);
 const frame='#acaca2';
 for(let i=0;i<=bays;i++)box(x-width/2+i*width/bays,height/2,z+.045,.065,height,.08,frame,0,'metal');
 for(const y of [.14,2.3,height*.76,height-.04])box(x,y,z+.055,width,.065,.09,frame,0,'metal');
 for(const dx of [-.57,.57]){
  box(x+dx,1.14,z+.074,1.12,2.25,.065,'#526564',0,'glass');
  for(const edge of [-.53,.53])box(x+dx+edge,1.15,z+.119,.05,2.2,.065,frame,0,'metal');
  for(const y of [.18,1.02,2.21])box(x+dx,y,z+.121,1.09,.06,.06,frame,0,'metal');
  box(x+dx-Math.sign(dx)*.29,1.03,z+.18,.34,.042,.075,'#b6b8ab',0,'metal');
 }
}

// A coursed rubble texture with irregular polygonal joints for the tapered piers.
function stonework(){
 return painted(384,384,c=>{
  c.fillStyle='#b8b29e';c.fillRect(0,0,384,384);
  let seed=314;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const rows:number[][]=[];
  for(let j=0;j<8;j++)rows.push(Array.from({length:8},(_,i)=>i*73-80+(j%2)*32+rand()*22));
  const joints=rows.map(row=>row.map(()=>rand()*20-10));
  const tone=['#8c7a60','#a69270','#8b826a','#a79a7d','#b1a082','#9d876a'];
  for(let j=0;j<7;j++)for(let i=0;i<7;i++){
   const pts=[[rows[j][i],j*64-30+joints[j][i]],[rows[j][i+1],j*64-30+joints[j][i+1]],[rows[j+1][i+1],(j+1)*64-30+joints[j+1][i+1]],[rows[j+1][i],(j+1)*64-30+joints[j+1][i]]];
   c.beginPath();pts.forEach(([u,v],k)=>k?c.lineTo(u,v):c.moveTo(u,v));c.closePath();c.fillStyle=tone[Math.floor(rand()*tone.length)];c.fill();c.lineJoin='round';c.lineWidth=3.4;c.strokeStyle='#c2b8a2';c.stroke();
  }
  for(let i=0;i<9000;i++){c.fillStyle=rand()<.5?'rgba(59,43,29,.11)':'rgba(244,237,213,.14)';c.fillRect(rand()*384,rand()*384,2,1);}
 });
}

export function chapsEntrance(kit:Kit,x:number,z:number){
 const {box,cyl,group}=kit,wallZ=z-1.65,front=z+2.55;
 box(x,.055,z+.6,21,.11,8.9,'#bdbaad');
 box(x,2.48,wallZ-.16,18.1,4.96,.25,'#434c48');
 entryGlass(kit,x,wallZ,17.5,4.94,14);
 box(x,5.08,z+.05,18.8,.40,5.12,'#5f605a',0,'metal');
 for(let i=0;i<12;i++)box(x,4.868,wallZ-.45+i*.4,18.72,.023,.018,'#76756c',0,'metal');
 box(x,5.36,front,18.84,1.15,.19,'#949590',0,'metal');
 box(x,5.96,front,18.94,.09,.29,'#626660',0,'metal');
 inscription(group,['—  HOME OF THE CHAPS  —'],x,5.37,front+.105,13.2,.85);
 const stone=stonework();
 const pierMaterial=detailedMaterial({map:stone,roughness:1,surface:'concrete'});
 for(const dx of [-8.37,-4.7,4.7,8.37]){
  const pier=new T.Mesh(new T.CylinderGeometry(.75,1.03,2.42,4,1,false,Math.PI/4),pierMaterial);
  // Each face carries a complete panel of stonework.
  const uv=pier.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*4);
  stone.wrapS=T.RepeatWrapping;
  pier.position.set(x+dx,1.25,front-.53);pier.castShadow=pier.receiveShadow=true;group.add(pier);
  box(x+dx,2.49,front-.53,1.17,.10,1.17,'#a49780');
  cyl(x+dx,3.68,front-.53,.205,.225,2.36,'#a5a7a3',28,'metal');
 }
 for(const dx of [-5.72,6.04]){
  const binZ=front-.02;
  cyl(x+dx,.48,binZ,.26,.28,.83,'#96382f',20,'metal');
  cyl(x+dx,.92,binZ,.29,.29,.08,'#723329',20,'metal');
  kit.shape(new T.SphereGeometry(.28,20,10,0,Math.PI*2,0,Math.PI/2),x+dx,.96,binZ,'#a54637',[1,.85,1],0,'metal');
  box(x+dx,.98,binZ+.25,.27,.12,.07,'#3b342f');
 }
 box(x+11.25,3.05,wallZ,4.35,6.1,4.1,'#b39570',0,'masonry');
 for(const y of [.47,2.9,5.62])box(x+11.25,y,wallZ+2.07,4.37,.17,.07,'#d9c8a9',0,'masonry');
 box(x+11.25,7.05,wallZ,4.36,2.01,4.08,'#c3c5ba',0,'metal');
 for(let i=0;i<21;i++)box(x+11.25,6.13+i*.092,wallZ+2.07,4.36,.035,.065,'#91988d',0,'metal');
}

export function pacEntrance(kit:Kit,x:number,z:number){
 const {box,cyl,group}=kit;
 // The cream arcade sits below a setback buff-brick stage house.
 box(x+7.1,7.65,z-9.8,18.5,15.3,9.6,'#c5af8e',0,'concrete');
 const brick=painted(384,192,c=>{
  c.fillStyle='#b49c7a';c.fillRect(0,0,384,192);
  let seed=275;const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let j=0;j<24;j++)for(let i=-1;i<17;i++){
   const v=Math.floor(random()*11);c.fillStyle='rgb('+[198+v,176+v,141+v].join(',')+')';
   c.fillRect(i*24+(j%2)*12,j*8,23.6,7.5);
  }
 });
 brick.wrapS=brick.wrapT=T.RepeatWrapping;brick.repeat.set(4.5,7.8);
 const face=new T.Mesh(new T.PlaneGeometry(18.5,15.3),new T.MeshStandardMaterial({map:brick,roughness:.98}));
 face.position.set(x+7.1,7.65,z-4.994);group.add(face);
 box(x+10.6,14.58,z-4.96,.11,.52,.08,'#5c4e40');
 box(x+10.92,14.69,z-4.96,.085,.35,.08,'#5c4e40');
 box(x+7.1,15.37,z-9.8,18.57,.16,9.72,'#7f8178',0,'metal');
 box(x-2.55,7.04,z-10.2,1.32,14.08,7.9,'#a99a84',0,'masonry');
 inscription(group,['WESTLAKE HIGH SCHOOL'],x+8.8,12.62,z-4.98,7.8,.76,true);
 inscription(group,['4100'],x+8.8,11.58,z-4.98,1.64,.59,true);
 box(x,.06,z+.28,30,.13,8.4,'#c4bba5');
 box(x+4.2,1.62,z-2.34,21,3.24,.32,'#ad997d',0,'masonry');
 box(x-5.8,1.61,z-2.05,16.2,3.22,.16,'#48453b');
 entryGlass(kit,x,z-1.86,6.3,3.15,6);
 for(const u of [-11.9,-9.3,-6.7])box(x+u,1.46,z-1.88,2.26,2.83,.07,'#353a36',0,'metal');
 const lip=(u:number)=>2.04+.72*Math.cos(Math.min(1,Math.max(0,(Math.abs(u+.7)-3.4)/7))*Math.PI/2);
 const outline=new T.Shape();outline.moveTo(-15,2.65);outline.lineTo(15,2.65);
 for(let u=15;u>=-15;u-=.5)outline.lineTo(u,-lip(u));
 outline.closePath();
 const canopy=new T.ExtrudeGeometry(outline,{depth:.92,bevelEnabled:false}).rotateX(-Math.PI/2);
 kit.shape(canopy,x,3.29,z,'#e1d4b2',[1,1,1],0,'paint');
 inscription(group,['WESTLAKE COMMUNITY','PERFORMING ARTS CENTER'],x-.7,3.74,z+lip(-.7)+.012,5.2,.70,true);
 for(const dx of [-14,-10,-5.1,-2.2,2.2,6.8,11.4,14.6]){
  cyl(x+dx,1.68,z+lip(dx)-.39,.15,.17,3.29,'#c4bdab',18);
  cyl(x+dx,.17,z+lip(dx)-.39,.21,.21,.23,'#a39b86',16);
 }
 const panelZ=z+lip(8.8)+.15;
 box(x+8.8,3.76,panelZ,2.65,1.03,.18,'#3c413d',0,'metal');
 photoPanel(group,'pac-events-panel.jpg',2.45,.87,x+8.8,3.76,panelZ+.10);
 for(const dx of [-10,-5.1,2.2]){
  box(x+dx,2.75,z+lip(dx)-.22,.11,.34,.06,'#973739');
 }
 // Bronze standing seams run up the visible pitch of the canopy roof.
 const roof=new T.BoxGeometry(17.6,.19,3.82).rotateX(.39);
 kit.shape(roof,x+6.1,4.90,z+.15,'#978572',[1,1,1],0,'metal');
 for(let i=0;i<36;i++){
  const seam=new T.BoxGeometry(.038,.06,3.84).rotateX(.39);
  kit.shape(seam,x-2.54+i*.49,5.02,z+.15,'#675d50',[1,1,1],0,'metal');
 }
 for(const dx of [-12.8,-9.4,8.4,11.8])box(x+dx,.15,z+3.88,2.42,.18,.25,'#c9aa64');
}

function photoPanel(group:T.Group,file:string,w:number,h:number,x:number,y:number,z:number){
 const map=new T.TextureLoader().load(import.meta.env.BASE_URL+file);map.colorSpace=T.SRGBColorSpace;
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
 mesh.position.set(x,y,z);group.add(mesh);
}

export function pacMarquee(kit:Kit,x:number,z:number){
 const sign=tools();
 sign.box(0,.11,0,3.25,.22,2.0,'#aa9675',0,'masonry');
 sign.box(0,.23,0,2.95,.08,1.72,'#78674d',0,'bark');
 const stone=stonework();stone.wrapS=T.RepeatWrapping;
 const pier=new T.Mesh(new T.CylinderGeometry(.61,1.02,3.66,4,1,false,Math.PI/4),
  detailedMaterial({map:stone,surface:'concrete',roughness:1}));
 const uv=pier.geometry.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*4);
 pier.position.y=2.05;pier.castShadow=true;sign.group.add(pier);
 sign.box(0,3.95,0,2.92,.13,.59,'#565951',0,'metal');
 sign.box(0,5,0,3,2.05,.50,'#323635',0,'metal');
 photoPanel(sign.group,'pac-marquee.jpg',2.95,2.00,0,5,.26);
 const back=new T.Group();photoPanel(back,'pac-marquee.jpg',2.95,2,0,5,.26);back.rotation.y=Math.PI;sign.group.add(back);
 const model=sign.finish();model.rotation.y=-1.05;model.position.set(x,0,z);kit.group.add(model);
}

function commonsFlag(kit:Kit,x:number,texas:boolean){
 const top=7.55,z=-.15;
 kit.cyl(x,top/2,z,.035,.073,top,'#b1b4b2',16,'metal');
 kit.cyl(x,.10,z,.17,.21,.20,'#777d78',16,'metal');
 kit.shape(new T.SphereGeometry(.085,12,8),x,top+.045,z,'#bdab75',[1,1,1],0,'metal');
 const map=painted(380,200,c=>{
  function star(cx:number,cy:number,r:number){
   c.beginPath();
   for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.382:r;
    c.lineTo(cx+d*Math.cos(a),cy+d*Math.sin(a));}
   c.closePath();c.fill();
  }
  c.fillStyle='#f4f0df';c.fillRect(0,0,380,200);
  c.fillStyle='#a82e41';
  if(texas)c.fillRect(0,100,380,100);
  else for(let i=0;i<13;i+=2)c.fillRect(0,i*200/13,380,200/13);
  c.fillStyle='#273b68';c.fillRect(0,0,texas?127:152,texas?200:200*7/13);
  c.fillStyle='#fff9e9';
  if(texas)star(63,100,43);
  else for(let j=0;j<9;j++)for(let i=0;i<(j%2?5:6);i++)star(12.6+(i+(j%2)*.5)*25.3,7+j*11.6,5.5);
 });
 const geo=new T.PlaneGeometry(1.62,.93,20,6),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
  const t=geo.attributes.uv.getX(i);
  pos.setXYZ(i,-1.53*t,pos.getY(i)-.39*t*t,.24*t+.115*Math.sin(9*t)*t);
 }
 geo.computeVertexNormals();
 const flag=new T.Mesh(geo,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.95}));
 flag.position.set(x,top-.57,z);kit.group.add(flag);
}

export function commonsEntrance(kit:Kit){
 const {box,group,shape,cyl}=kit;
 commonsFlag(kit,-7.4,false);commonsFlag(kit,-4.45,true);
 box(0,.017,8.3,19,.05,17,'#35383b',0,'asphalt');
 box(-1.1,.018,21.4,7.5,.05,9.4,'#35383b',0,'asphalt');
 const wing=commonsPortico();
 wing.rotation.y=commonsPorticoPose.yaw;
 wing.position.set(commonsPorticoPose.x,0,commonsPorticoPose.z);
 group.add(wing);
 cyl(-10,.25,6,2.5,2.5,.46,'#bcae92',36,'masonry');
 cyl(-10,.49,6,2.33,2.33,.05,'#685b43',36,'bark');
 box(-10,1.52,6,3.65,2.1,.52,'#c6b499',0,'concrete');
 inscription(group,['WESTLAKE','HIGH SCHOOL','FOUNDED 1969','4100'],-10,1.55,6.27,3.04,1.55,true);
 for(const x of [-11.6,-8.35])for(let i=0;i<12;i++){
  const a=i*2.4,blade=new T.ConeGeometry(.09,.74,4).rotateZ(.62).rotateY(a);
  shape(blade,x+.17*Math.cos(a),.77,6.45+.17*Math.sin(a),'#677644');
 }
}

// Position relative to the driveway; used for both the facade and its clickable door.
export const commonsPorticoPose={x:7.1,z:5.7,yaw:-Math.PI*.26};
function commonsPortico(){
 const kit=tools(),{box,group,shape}=kit;
 box(0,2.6,-4.57,18,5.2,5.1,'#a9977e',0,'concrete');
 // Deep shaded bays sit below the clerestory and the projecting roof.
 box(0,2.08,-1.99,17.65,4.16,.045,'#292d2b');
 entryGlass(kit,0,-1.89,6.15,3.48,6);
 for(const x of [-7,-4.15,4.15,7]){
  box(x,1.85,-1.93,2.58,3.7,.07,'#363c39');
  box(x,3.78,-1.89,2.55,.08,.09,'#6c675e',0,'metal');
 }
 box(-1,4.55,-4.25,12.6,5.9,4.3,'#909696',0,'metal');
 box(-1,7.08,-2.075,12.4,.72,.08,'#497473',0,'glass');
 for(let x=-7.1;x<=5.2;x+=.61)box(x,7.08,-2.01,.048,.77,.08,'#707977',0,'metal');
 shape(new T.BoxGeometry(13.45,.19,5.2).rotateZ(.035),-1,7.64,-4.15,'#959d99',[1,1,1],0,'metal');
 for(const side of [-1,1])box(side*5.9,.10,4.43,6.2,.12,.16,'#a64e46');
 box(0,.05,1,18,.10,7,'#c6c0b1');
 // A swept metal awning curves down toward the stone columns.
 const roofY=(z:number)=>6.48-.087*(z+2)**2;
 const roofShape=new T.Shape();
 roofShape.moveTo(-2,roofY(-2));
 for(let i=1;i<=24;i++){const z=-2+i*.22;roofShape.lineTo(z,roofY(z));}
 for(let i=24;i>=0;i--){const z=-2+i*.22;roofShape.lineTo(z,roofY(z)-.15);}
 roofShape.closePath();
 const roof=new T.ExtrudeGeometry(roofShape,{depth:17.8,bevelEnabled:false}).rotateY(-Math.PI/2);
 shape(roof,8.9,0,0,'#949c9a',[1,1,1],0,'metal');
 for(let x=-8.8;x<8.9;x+=.28)for(let i=0;i<5;i++){
  const z=-2+i*1.056,next=z+1.056;
  kit.rod(new T.Vector3(x,roofY(z)+.022,z),new T.Vector3(x,roofY(next)+.022,next),.017,.017,'#737976','metal');
 }
 const stone=stonework();stone.wrapS=T.RepeatWrapping;
 const stoneMat=detailedMaterial({map:stone,surface:'concrete'});
 for(const x of [-6.3,-2.9,2.9,6.3]){
  const pier=new T.Mesh(new T.CylinderGeometry(.63,1.14,6.40,4,1,false,Math.PI/4),stoneMat);
  const uv=pier.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*4);
  pier.position.set(x,3.25,1.65);pier.castShadow=true;group.add(pier);
  shape(new T.ConeGeometry(.64,.46,4).rotateY(Math.PI/4),x,6.67,1.65,'#958a75');
  shape(new T.SphereGeometry(.39,20,14),x+1.2,.43,2.98,'#d8d4c9');
 }
 inscription(group,['COMMONS'],0,3.62,-1.96,2.3,.34);
 return kit.finish();
}
