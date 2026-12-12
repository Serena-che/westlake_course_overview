import * as T from 'three';
import {painted,tools} from './model';

type Point=[number,number];
type Kit=ReturnType<typeof tools>;
type Route={points:Point[];width:number;kind:'street'|'drive'|'walk';sidewalk?:-1|1};

const asphalt='#35383b';
const sidewalk='#c8c1ae';
const scale=.83;
export const site=(x:number,z:number):Point=>[(x-460)*scale,(z-452)*scale];

const routes:Route[]=[
 {kind:'street',width:10,sidewalk:-1,points:[[-30,451],[155,451],[374,452],[560,451],[655,449],[692,443],[715,431],[742,398],[761,360],[779,313],[807,285]]},
 {kind:'street',width:8,sidewalk:1,points:[[235,451],[231,427],[232,382],[238,353],[251,333],[274,319],[313,303],[333,286],[346,246],[364,201],[385,155],[409,100]]},
 {kind:'street',width:8,points:[[373,452],[374,480],[379,506],[388,551],[393,604],[397,638]]},
 {kind:'street',width:7,points:[[714,432],[712,455],[713,470],[717,502],[717,636]]},
 {kind:'street',width:7,points:[[713,470],[738,471],[769,475],[813,485]]},
 {kind:'drive',width:6,points:[[151,451],[151,419],[129,413],[106,391],[92,360],[76,316],[61,278],[33,245],[13,207],[13,183],[29,157],[51,159],[65,177]]},
 {kind:'drive',width:6,points:[[151,419],[170,408],[178,386],[180,327],[179,277]]},
 {kind:'drive',width:6,points:[[210,451],[211,398],[207,366],[206,344],[222,335],[239,315],[246,277],[246,249],[271,247],[341,247]]},
 {kind:'drive',width:6,points:[[324,451],[325,431],[324,405],[316,381],[316,355],[328,344]]},
 {kind:'drive',width:6,points:[[558,451],[558,475],[555,492]]},
 {kind:'drive',width:6,points:[[658,449],[659,471],[658,495]]},
 {kind:'drive',width:6,points:[[629,427],[650,420],[674,413],[691,414],[700,427],[701,440]]},
 {kind:'drive',width:5.5,points:[[323,420],[315,420],[305,421]]},
 {kind:'drive',width:5.5,points:[[88,350],[79,352],[71,356]]},
 {kind:'walk',width:3,points:[[331,435],[382,439],[429,437],[475,433],[535,427],[598,425],[634,426]]},
 {kind:'walk',width:3,points:[[332,436],[331,417],[328,399],[322,375],[322,356]]},
];

// The schematic supplies the paved outlines. Parking rows and island spacing
// are illustrative and use a common scale across the site.
type Lot={outline:Point[];angle:number;trees:boolean;label?:string};
const lots:Lot[]=[
 {outline:[[242,435],[239,409],[241,371],[249,349],[266,332],[289,322],[310,316],[323,318],[325,332],[312,346],[309,370],[316,399],[322,435]],angle:.10,trees:true,label:'Performing arts parking'},
 {outline:[[523,530],[524,487],[541,487],[540,465],[651,464],[653,487],[668,487],[669,529],[640,529],[628,518],[603,518],[602,537],[567,537],[566,530]],angle:0,trees:true,label:'Tennis and softball parking'},
 {outline:[[23,380],[29,347],[46,326],[67,315],[80,339],[95,377],[83,382],[74,405],[53,409],[30,406]],angle:-.32,trees:true},
 {outline:[[351,283],[355,251],[367,230],[393,230],[398,251],[406,267],[421,280],[422,294],[394,287],[371,294]],angle:.23,trees:false},
 {outline:[[178,271],[139,269],[138,261],[181,261],[182,248],[237,248],[237,256],[181,258]],angle:0,trees:false},
 {outline:[[364,212],[373,183],[391,139],[404,119],[437,119],[422,149],[406,171],[398,205],[382,208]],angle:.36,trees:false},
 {outline:[[644,281],[659,273],[684,274],[684,281],[715,281],[738,290],[748,299],[734,297],[716,290],[648,290]],angle:0,trees:false},
];
function inside(x:number,z:number,outline:Point[]){
 let hit=false;
 for(let i=0,j=outline.length-1;i<outline.length;j=i++){
  const [ax,az]=outline[i],[bx,bz]=outline[j];
  if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)hit=!hit;
 }
 return hit;
}
function polygon(kit:Kit,p:Point[],color:string,y:number,surface:'concrete'|'asphalt'|'paint'|'paving'){
 const shape=new T.Shape();
 p.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));
 shape.closePath();
 kit.shape(new T.ShapeGeometry(shape).rotateX(-Math.PI/2),0,y,0,color,[1,1,1],0,surface);
}
function smoothPath(points:Point[]){
 const anchors=points.map(([a,b])=>{const [x,z]=site(a,b);return new T.Vector3(x,0,z);});
 const curve=new T.CatmullRomCurve3(anchors,false,'centripetal');
 return curve.getSpacedPoints(Math.ceil(curve.getLength()/2.8)).map((p):Point=>[p.x,p.z]);
}
const roads=routes.map(r=>({...r,line:smoothPath(r.points)}));
function distance(x:number,z:number,line:Point[]){
 let nearest=Infinity;
 for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[c,d]=line[i],dx=c-a,dz=d-b;
  const t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
  nearest=Math.min(nearest,Math.hypot(x-a-t*dx,z-b-t*dz));
 }
 return nearest;
}
// Broad paved forecourts around the spectator venues and the main building.
const courts:Point[][]=[
 [[359,299],[369,281],[391,268],[416,279],[439,283],[473,282],[483,290],[474,299],[464,320],[425,337],[414,315],[396,303],[385,287]],
 [[322,436],[321,405],[315,379],[320,371],[331,383],[341,414],[345,433]],
 [[622,412],[629,365],[628,314],[641,302],[645,303],[641,378],[639,404],[654,411],[663,419],[640,423]],
].map(points=>points.map(([x,z])=>site(x,z)));
const paved=lots.map(l=>({...l,outline:l.outline.map(([a,b])=>site(a,b))}));
export function parkingLabel(x:number,z:number){
 return paved.find(lot=>lot.label&&inside(x,z,lot.outline))?.label;
}
export function onPavement(x:number,z:number){
 return courts.some(p=>inside(x,z,p))||paved.some(l=>inside(x,z,l.outline))||roads.some(r=>distance(x,z,r.line)<r.width/2+1.8);
}

function ribbon(kit:Kit,line:Point[],left:number,right:number,y:number,color:string,surface:'asphalt'|'concrete'|'paint',omit?:(x:number,z:number)=>boolean){
 const verts:number[]=[],indices:number[]=[];
 line.forEach(([x,z],i)=>{
  const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  for(const offset of [left,right])verts.push(x-dz/len*offset,y,z+dx/len*offset);
  if(!i)return;
  const prev=line[i-1];
  if(omit?.((x+prev[0])/2,(z+prev[1])/2))return;
  const k=i*2;indices.push(k-2,k-1,k,k,k-1,k+1);
 });
 if(!indices.length)return;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
 kit.shape(geo,0,0,0,color,[1,1,1],0,surface);
}
function streetSign(kit:Kit,mx:number,mz:number,names:[string,string],angles:[number,number]){
 const [x,z]=site(mx,mz);
 kit.cyl(x,1.44,z,.052,.069,2.88,'#919995',12,'metal');
 names.forEach((name,index)=>{
  const texture=painted(640,114,c=>{
   c.fillStyle='#235940';c.fillRect(0,0,640,114);
   c.strokeStyle='#e5ecdb';c.lineWidth=4;c.strokeRect(6,6,628,102);
   c.fillStyle='#fffaf0';c.font='600 70px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(name,320,60,590);
  });
  const mat=new T.MeshBasicMaterial({map:texture}),heading=angles[index],height=3.34-index*.4;
  kit.box(x,height,z,2.45,.40,.052,'#89958c',heading,'metal');
  for(const side of [-1,1]){
   const face=new T.Mesh(new T.PlaneGeometry(2.43,.395),mat);
   face.position.set(x+.031*side*Math.sin(heading),height,z+.031*side*Math.cos(heading));face.rotation.y=heading+(side<0?Math.PI:0);kit.group.add(face);
  }
 });
}
function vehicle(kit:Kit,x:number,z:number,heading:number,color:string,suv:boolean){
 const sin=Math.sin(heading),cos=Math.cos(heading);
 function part(u:number,y:number,v:number,w:number,h:number,d:number,c:string){
  kit.box(x+u*cos+v*sin,y,z-u*sin+v*cos,w,h,d,c,heading,'metal');
 }
 const body=new T.Shape();
 body.moveTo(-2.03,.41);body.lineTo(-2.07,.71);body.lineTo(-1.89,.91);body.lineTo(-1.46,.99);
 body.lineTo(1.20,.94);body.lineTo(1.94,.82);body.lineTo(2.07,.67);body.lineTo(2.02,.42);
 for(const axle of [1.28,-1.28]){
  body.lineTo(axle+.35,.40);body.absarc(axle,.40,.35,0,Math.PI,false);
 }
 body.closePath();
 const shell=new T.ExtrudeGeometry(body,{depth:1.63,bevelEnabled:true,bevelThickness:.055,bevelSize:.045,bevelSegments:1})
  .translate(0,0,-.815).rotateY(-Math.PI/2);
 kit.shape(shell,x,0,z,color,[1,1,1],heading,'metal');
 function strut(a:[number,number,number],b:[number,number,number],radius:number,tint:string){
  const world=([u,y,v]:[number,number,number])=>new T.Vector3(x+u*cos+v*sin,y,z-u*sin+v*cos);
  kit.rod(world(a),world(b),radius,radius,tint,'metal');
 }
 // Recessed grille, bumper inserts and a plate surround at each end.
 part(0,.63,2.088,.88,.175,.032,'#252e32');
 for(const y of [.575,.622,.672])part(0,y,2.112,.82,.015,.014,'#969d9b');
 part(0,.46,2.054,1.44,.086,.068,'#393e40');
 part(0,.51,-2.050,1.55,.095,.065,'#383b3b');
 part(0,.715,-2.081,.36,.169,.03,'#454d51');
 part(0,.716,-2.103,.30,.129,.015,'#d3d3ba');
 part(0,.757,-2.114,.27,.021,.012,'#647f93');
 const roof=suv?1.52:1.43;
 const rear=suv?-1.38:-.94;
 // Longitudinal sections narrow toward the crown and sweep the windshield back.
 const cabin:number[]=[];
 const section=(y:number,w:number,back:number,front:number)=>[
  [-w,y,back+.09],[-w+.12,y,back],[w-.12,y,back],[w,y,back+.09],
  [w,y,front-.10],[w-.12,y,front],[-w+.12,y,front],[-w,y,front-.10],
 ];
 function skin(lower:number[][],upper:number[][],tint:string,surface:'glass'|'metal'){
  cabin.length=0;
  for(let i=0;i<lower.length;i++){
   const j=(i+1)%lower.length;
   cabin.push(...lower[i],...upper[i],...lower[j],...lower[j],...upper[i],...upper[j]);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(cabin,3));g.computeVertexNormals();
  kit.shape(g,x,0,z,tint,[1,1,1],heading,surface);
 }
 const belt=section(.92,.813,-1.56,1.29),upperGlass=section(roof-.035,.66,rear,.57);
 skin(belt,upperGlass,'#3c5159','glass');
 const rim=section(roof+.026,.62,rear+.025,.53);
 skin(upperGlass,rim,color,'metal');
 const roofCenter=[0,roof+.074,(rear+.53)/2],panels:number[]=[];
 for(let i=0;i<rim.length;i++)panels.push(...roofCenter,...rim[(i+1)%rim.length],...rim[i]);
 const roofPanel=new T.BufferGeometry();
 roofPanel.setAttribute('position',new T.Float32BufferAttribute(panels,3));roofPanel.computeVertexNormals();
 kit.shape(roofPanel,x,0,z,color,[1,1,1],heading,'metal');
 for(const s of [-1,1]){
  strut([s*.803,.936,-1.45],[s*.652,roof-.012,rear+.09],suv?.041:.063,color);
  strut([s*.806,.933,-.18],[s*.658,roof-.032,-.26],.046,'#2f393e');
  // Door shuts, sill trim, handles and two-tone mirrors.
  for(const v of [-.89,.26]){
   part(s*.871,.725,v,.018,.36,.017,'#596365');
   part(s*.897,.856,v+.11,.052,.041,.17,'#b5b8b2');
  }
  part(s*.867,.924,-.12,.033,.026,2.48,'#b4b6ae');
  part(s*.875,.48,-.01,.04,.055,1.73,'#4c5456');
  strut([s*.73,1.016,.75],[s*.925,1.075,.77],.033,'#263036');
  part(s*.984,1.095,.77,.196,.118,.17,color);
  part(s*.984,1.092,.677,.154,.081,.014,'#99b2bc');
  strut([s*.803,.932,1.20],[s*.653,roof-.019,.50],.035,color);
  strut([s*.66,.949,1.255],[s*.19,1.041,1.13],.012,'#263036');
  if(suv){
   for(const v of [-1.07,.35])part(s*.54,roof+.071,v,.07,.085,.1,'#515758');
   part(s*.54,roof+.132,-.36,.068,.063,1.68,'#747c7e');
  }
  for(const end of [-1,1]){
   const g=new T.CylinderGeometry(.315,.315,.165,12).rotateZ(Math.PI/2);
   kit.shape(g,x+s*.84*cos+end*1.28*sin,.365,z-s*.84*sin+end*1.28*cos,'#303432',[1,1,1],heading);
   const hub=new T.CylinderGeometry(.195,.195,.022,18).rotateZ(Math.PI/2);
   kit.shape(hub,x+s*.924*cos+end*1.28*sin,.365,z-s*.924*sin+end*1.28*cos,'#495154',[1,1,1],heading,'metal');
   for(let spoke=0;spoke<5;spoke++){
    const angle=spoke*Math.PI*2/5;
    strut([s*.942,.365,end*1.28],[s*.943,.365+.167*Math.cos(angle),end*1.28+.167*Math.sin(angle)],.022,'#b3b9b9');
   }
  }
  part(s*.61,.726,2.063,.39,.13,.065,'#4c565c');
  part(s*.61,.739,2.102,.35,.079,.022,'#dbe1df');
  part(s*.795,.723,2.086,.06,.075,.028,'#ce9345');
  part(s*.62,.762,-2.052,.35,.145,.075,'#943d43');
  part(s*.62,.766,-2.095,.23,.027,.018,'#e3a399');
 }
}
type Bay={x:number;z:number;side:number;island:boolean;car?:{heading:number;color:string;suv:boolean}};
function arrangeLot(lot:typeof paved[number],index:number){
 let seed=179+index;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const bays:Bay[]=[];
 const {outline,angle}=lot;
 const c=Math.cos(angle),s=Math.sin(angle);
 const at=(u:number,v:number):Point=>[u*c+v*s,-u*s+v*c];
 const corners=outline.map(([x,z])=>[x*c-z*s,x*s+z*c]);
 const us=corners.map(p=>p[0]),vs=corners.map(p=>p[1]);
 const minU=Math.min(...us),maxU=Math.max(...us),minV=Math.min(...vs),maxV=Math.max(...vs);
 const fits=(u:number,v:number,w:number,d:number)=>[-w,w].every(dx=>[-d,d].every(dz=>inside(...at(u+dx,v+dz),outline)));
 const colors=['#b8bdb9','#394451','#816258','#b4aaa0','#546b79','#8a3d3e','#e1dfd3'];
 for(let v=minV+4;v<maxV-2;v+=15.7){
  for(let seat=0,u=minU+4;u<maxU-2;seat++,u+=2.85){
   // Two rows share a head line and leave a driving aisle between banks.
   for(const side of [-1,1]){
    const row=v+side*2.38;
    if(!fits(u,row,1.43,2.5))continue;
    const [x,z]=at(u,row);
    if(roads.some(r=>r.kind==='drive'&&distance(x,z,r.line)<r.width/2+2.85))continue;
    const island=lot.trees&&seat%11===4;
    const car=!island&&lot.trees&&random()<.25?{
     heading:angle+(side===1?Math.PI:0),color:colors[Math.floor(random()*colors.length)],suv:random()<.42
    }:undefined;
    bays.push({x,z,side,island,car});
   }
  }
 }
 return {...lot,bays};
}
const stripedLots=paved.map(arrangeLot);
const parkedCars=stripedLots.flatMap(lot=>lot.bays.filter(b=>b.car).map(b=>({x:b.x,z:b.z,c:Math.cos(lot.angle),s:Math.sin(lot.angle)})));
export function parkedCarBlocked(x:number,z:number){
 return parkedCars.some(car=>{
  const dx=x-car.x,dz=z-car.z;
  return Math.abs(dx*car.c-dz*car.s)<1.04&&Math.abs(dx*car.s+dz*car.c)<2.2;
 });
}
function parking(kit:Kit,lot:typeof stripedLots[number]){
 const {angle}=lot,c=Math.cos(angle),s=Math.sin(angle);
 polygon(kit,lot.outline,asphalt,.047,'asphalt');
 let planted=0;
 for(const {x,z,side,island,car} of lot.bays){
  if(island){
   kit.box(x,.105,z,2.64,.12,4.60,'#c9c5b5',angle);
   kit.box(x,.174,z,2.36,.045,4.28,'#776c52',angle,'bark');
   if(side===1){
    if(planted++%5===2){
     kit.cyl(x,3.45,z,.07,.14,6.7,'#737b79',10,'metal');
     kit.box(x,6.8,z,2.25,.13,.25,'#545e60',angle,'metal');
     for(const sign of [-1,1])kit.box(x+sign*c,6.69,z-sign*s,.58,.12,.40,'#d9d8c5',angle);
    }else kit.tree(x,z,1.18+kit.rand()*.62);
   }
   continue;
  }
  kit.box(x-1.42*c,.061,z+1.42*s,.10,.013,4.79,'#f2edd9',angle,'paint');
  kit.box(x-side*2.28*s,.062,z-side*2.28*c,2.83,.013,.085,'#e8e3d4',angle,'paint');
  if(car)vehicle(kit,x,z,car.heading,car.color,car.suv);
 }
}
export function campusGrounds(kit:Kit){
 for(const p of courts)polygon(kit,p,asphalt,.038,'asphalt');
 for(const lot of stripedLots)parking(kit,lot);
 for(const r of roads){
  const street=r.kind==='street',walk=r.kind==='walk',half=r.width/2;
  const material=walk?'concrete':'asphalt';
  // Draw the vehicle surface above the sidewalk wherever their footprints cross.
  const y=street?.101:walk?.075:.095;
  ribbon(kit,r.line,-half,half,y,walk?sidewalk:asphalt,material);
  if(!street)continue;
  const junctions=roads.filter(other=>other!==r&&other.kind!=='walk');
  const atJunction=(x:number,z:number)=>junctions.some(j=>distance(x,z,j.line)<j.width/2+1.6);
  if(r.sidewalk){
   const outside=r.sidewalk,near=outside*half,far=outside*(half+1.85);
   ribbon(kit,r.line,Math.min(near,far),Math.max(near,far),.076,sidewalk,'concrete');
   ribbon(kit,r.line,Math.min(near,near+outside*.19),Math.max(near,near+outside*.19),.083,'#d0cabb','concrete');
  }
  for(const side of [-1,1]){
   const edge=side*(half-.27);
   ribbon(kit,r.line,edge-.055,edge+.055,y+.009,'#e6e3d3','paint',atJunction);
   const mustard=side*.12;
   ribbon(kit,r.line,mustard-.055,mustard+.055,y+.009,'#d9ad4f','paint',atJunction);
  }
 }
 streetSign(kit,382,461,['Westbank Dr','Camp Craft Rd'],[0,1.44]);
 streetSign(kit,225,442,['Westbank Dr','Camp Craft Rd'],[0,1.55]);
 streetSign(kit,723,463,['Pinnacle Rd','Allen Rd'],[-.12,1.55]);
}
