import * as T from 'three';
import type {tools} from './model';
import type {Surface} from './materials';

export const shoeToe=.205,shoeHeel=.091;
type Kit=ReturnType<typeof tools>;
type Section=[z:number,halfWidth:number,crown:number,offset:number];
// Horizontal sections of the last, from the back of the heel to the rounded toe box.
const last:Section[]=[
 [-shoeHeel,.016,.119,0],[-.085,.044,.143,0],[-.070,.060,.151,0],[-.044,.067,.145,.001],
 [-.012,.067,.148,.003],[.018,.064,.153,.005],[.050,.065,.145,.005],[.081,.073,.126,.004],
 [.118,.078,.109,.001],[.149,.075,.097,-.003],[.176,.063,.086,-.008],[.194,.045,.076,-.012],[shoeToe,.014,.061,-.014],
];
function section(z:number){
 const end=last.findIndex(row=>row[0]>=z);
 if(end<=0)return end===0?last[0]:last[last.length-1];
 const a=last[end-1],b=last[end],t=(z-a[0])/(b[0]-a[0]);
 return a.map((v,i)=>T.MathUtils.lerp(v,b[i],t)) as Section;
}
export function footwear(kit:Kit,x:number,side:number,style:'player'|'student'|'guide'){
 const guide=style==='guide';
 const upper=guide?'#74472f':style==='player'?'#e2dbca':'#62798a';
 const trim=guide?'#553425':style==='player'?'#6b3547':'#224058';
 const rim=guide?'#ba9670':'#f5efe0',rubber=guide?'#332d2a':'#524c48';
 const lace=guide?'#d3b188':'#fff6df';
 const rocker=(z:number)=>.014*T.MathUtils.smoothstep(z,.13,shoeToe)+.006*(1-T.MathUtils.smoothstep(z,-shoeHeel,-.065));
 const welt=(z:number)=>.034+rocker(z);
 // The same last defines the outsole, upper, stitched overlays and eyelet positions.
 function surface(z:number,angle:number,raise=0){
  const [,w,top,shift]=section(z);
  return new T.Vector3(x+side*(shift+(w-.003+raise)*Math.sin(angle)),
   welt(z)+(top-welt(z)+raise)*Math.cos(angle)+raise*.35,z);
 }
 function panel(zs:number[],across:number,point:(z:number,t:number)=>T.Vector3,color:string,material:Surface){
  const vertices:number[]=[],indices:number[]=[];
  zs.forEach((z,row)=>{
   for(let i=0;i<=across;i++){
    vertices.push(...point(z,i/across).toArray());
    if(!row||!i)continue;
    const d=row*(across+1)+i,b=d-across-1;
    if(side===1)indices.push(b-1,d-1,b,b,d-1,d);
    else indices.push(b-1,b,d-1,b,d,d-1);
   }
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  kit.shape(geo,0,0,0,color,[1,1,1],0,material);
 }
 function cord(points:T.Vector3[],radius:number,color:string,material:Surface='fabric'){
  const geometry=new T.TubeGeometry(new T.CatmullRomCurve3(points),Math.max(6,points.length*2),radius,6,false);
  kit.shape(geometry,0,0,0,color,[1,1,1],0,material);
 }
 const lengths=last.map(row=>row[0]);
 function sole(bottom:number,top:number,color:string){
  // Extrude the asymmetric footprint and roll the rubber up at the toe and heel.
  const path=new T.Shape();
  const outline=last.map(([z,w,,shift])=>[side*(shift+w),-z]).concat(last.slice().reverse().map(([z,w,,shift])=>[side*(shift-w),-z]));
  outline.forEach(([u,v],i)=>i?path.lineTo(u,v):path.moveTo(u,v));path.closePath();
  const geo=new T.ExtrudeGeometry(path,{depth:top-bottom,bevelEnabled:false}).rotateX(-Math.PI/2);
  const positions=geo.attributes.position;
  for(let i=0;i<positions.count;i++)positions.setY(i,positions.getY(i)+bottom+rocker(positions.getZ(i)));
  geo.computeVertexNormals();kit.shape(geo,x,0,0,color);
 }
 sole(.002,.012,rubber);sole(.012,.031,rim);sole(.031,.036,guide?'#644934':'#aaa492');
 const heelEnd=lengths.indexOf(-.044);
 const arch=(z:number,t:number)=>surface(z,(t-.5)*Math.PI);
 panel(lengths.slice(0,heelEnd+1),20,arch,trim,'twill');
 panel(lengths.slice(heelEnd),20,arch,upper,guide?'paint':'twill');
 // Round off the ends of the upper where it meets the vertical sole wall.
 for(const [z,end] of [[-shoeHeel,-1],[shoeToe,1]]){
  panel([0,1],16,(row,t)=>{
   const angle=(end===1?.5-t:t-.5)*Math.PI,v=surface(z,angle);
   if(!row)v.y=welt(z);
   return v;
  },end<0?trim:upper,'twill');
 }
 for(const flank of [-1,1]){
  panel([-.044,-.026,-.012],7,(z,t)=>{
   const angle=.28+.71*T.MathUtils.smoothstep(z,-.078,-.012);
   return surface(z,flank*(angle+(1.55-angle)*(flank===1?t:1-t)),.002);
  },trim,'twill');
  // A contrasting quarter panel sweeps from the heel toward the eye stays.
  panel([-.042,-.015,.018,.050,.078],4,(z,t)=>{
   const u=(z+.042)/.12;
   return surface(z,flank*(1.18-.50*u+.18*(flank===1?t:1-t)),.003);
  },guide?'#966949':style==='player'?'#ab8185':'#c5c6b7','twill');
  cord([-.061,-.031,.003,.041,.081,.122,.161,.19].map(z=>surface(z,flank*1.48,.002)),.0014,rim);
 }
 panel([.127,.151,.175,.193,shoeToe],14,(z,t)=>surface(z,(t-.5)*2.98,.002),guide?'#80523a':style==='player'?'#c6bfb2':'#506978','twill');
 cord(Array.from({length:13},(_,i)=>surface(.13,(i/12-.5)*2.86,.003)),.0018,guide?'#aa8260':rim);
 panel([-.003,.022,.05,.083,.11],8,(z,t)=>surface(z,(t-.5)*1.17,.004),guide?'#623e2e':'#858079','twill');
 for(let i=0;i<4;i++){
  const z=.011+i*.023;
  for(const flank of [-1,1]){
   const eye=surface(z,flank*.57,.006);
   kit.shape(new T.SphereGeometry(1,8,6),eye.x,eye.y,eye.z,guide?'#b99e77':'#787674',[.005,.002,.005],0,'metal');
   cord([eye,surface(z+.01,0,.010),surface(z+.018,-flank*.53,.006)],guide?.0026:.0033,lace);
  }
 }
 const collar=Array.from({length:25},(_,i)=>{
  const angle=i*Math.PI/12,z=-.015+.048*Math.cos(angle),[,w,,shift]=section(z);
  return surface(z,Math.asin((.047*Math.sin(angle)-shift)/(w-.003)),.003);
 });
 cord(collar,.0038,trim,'knit');
 // A stitched rear tab and light heel band stay visible from the chase camera.
 kit.rounded(x,.098,-.088,.063,.063,.012,.005,trim,guide?'twill':'knit');
 kit.rounded(x,.094,-.095,.046,.014,.004,.002,guide?'#bd9269':'#efe4d0','fabric');
 for(const z of [-.065,-.036,.077,.109,.14]){
  const [,w,,shift]=section(z);
  kit.rounded(x+side*shift,.003+rocker(z),z,w*1.55,.006,.011,.002,rubber);
 }
}
