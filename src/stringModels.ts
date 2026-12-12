import * as T from 'three';
import {tools} from './model';

const vec=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
type Kit=ReturnType<typeof tools>;
function ellipse(k:Kit,x:number,y:number,z:number,w:number,h:number,d:number,color:string){
 k.shape(new T.SphereGeometry(1,20,14),x,y,z,color,[w,h,d],0,'timber');
}
function plate(k:Kit,path:T.Shape,z:number,depth:number,color:string,bevel=.005){
 k.shape(new T.ExtrudeGeometry(path,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:16}),0,0,z,color,[1,1,1],0,'timber');
}
function tube(k:Kit,points:T.Vector3[],radius:number,color:string){
 k.shape(new T.TubeGeometry(new T.CatmullRomCurve3(points),32,radius,6,false),0,0,0,color);
}
export function bowedModel(bass:boolean,varnish:string,chinrest:boolean,displayBow=true,endpin=.078){
 const k=tools(),outline=new T.Shape();
 // Trace from the lower seam up one side and down its mirror, retaining the C-bout corners.
 const segments=[
  [.10,-.008,.166,.032,.162,.112],[.16,.16,.145,.188,.15,.202],
  [.111,.193,.096,.26,.132,.271],[.12,.285,.139,.301,.133,.342],
  bass?[.13,.38,.047,.40,.032,.46]:[.13,.415,.072,.438,.032,.433],
  [.02,bass?.46:.433,.008,bass?.46:.433,0,bass?.46:.433]];
 const points=[[0,0],...segments.map(a=>a.slice(4))];
 outline.moveTo(0,0);
 segments.forEach(([a,b,c,d,e,f])=>outline.bezierCurveTo(a,b,c,d,e,f));
 for(let i=segments.length-1;i>=0;i--){
  const [a,b,c,d]=segments[i];outline.bezierCurveTo(-c,d,-a,b,-points[i][0],points[i][1]);
 }
 plate(k,outline,-.030,.046,'#683921');
 plate(k,outline,.018,.009,varnish);
 const border=outline.getPoints(12).map(p=>vec(p.x*.969,(p.y-.215)*.974+.215,.033));
 tube(k,border,.0017,'#553322');
 for(const side of [-1,1]){
  const f=(x:number,y:number)=>vec(side*x,y,.035);
  tube(k,[f(.085,.266),f(.077,.268),f(.078,.251),f(.087,.225),f(.093,.20),f(.088,.187),f(.08,.192)],.0028,'#39261c');
  ellipse(k,side*.085,.267,.035,.006,.006,.002,'#39261c');
 }
 k.rod(vec(0,.385,.023),vec(0,.647,.034),.021,.014,'#a16a3d','timber');
 const fingerboard=new T.Shape();
 fingerboard.moveTo(-.014,.641);fingerboard.lineTo(.014,.641);fingerboard.lineTo(.022,.29);fingerboard.lineTo(-.022,.29);fingerboard.closePath();
 plate(k,fingerboard,.046,.009,'#312a27',.0015);
 ellipse(k,0,.097,.045,.026,.062,.009,'#332b27');
 k.box(0,.215,.056,.073,.018,.012,'#e4bd80');
 for(const dx of [-.025,.025])k.box(dx,.207,.046,.012,.021,.023,'#d4a76a');
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.009;
  k.rod(vec(x,.137,.055),vec(1.35*x,.224,.065),.0012,.001,'#ded5ba','metal');
  k.rod(vec(1.35*x,.224,.065),vec(.76*x,.642,.059),.001,.001,'#dfd9c8','metal');
  const y=.65+i*.012,side=i%2?1:-1;
  k.rod(vec(0,y,.028),vec(side*.032,y,.028),.003,.003,'#3e3027','timber');
  ellipse(k,side*.035,y,.028,.009,.007,.005,'#3e3027');
 }
 k.box(0,.675,.029,.023,.084,.028,varnish);
 ellipse(k,0,.719,.027,.022,.025,.021,varnish);
 ellipse(k,0,.719,.048,.012,.014,.005,'#95572b');
 if(chinrest)ellipse(k,-.073,.044,.042,.057,.027,.014,'#352a23');
 else k.rod(vec(0,-endpin,0),vec(0,0,0),.004,.006,'#988d7b','metal');
 const model=k.finish();
 if(displayBow)model.add(bowModel());
 return model;
}

export function bowModel(){
 const k=tools();
 const tip=vec(.27,.72,.046),heel=vec(.202,.01,.046);
 tube(k,[heel,vec(.232,.36,.046),tip],.0048,'#6a3926');
 k.rod(vec(.215,.065,.046),vec(.276,.716,.046),.0027,.002,'#f4e2bd','fabric');
 k.box(.212,.063,.046,.021,.028,.014,'#302b26');
 return k.finish();
}

// In playing position, the hair is on the string plane and the stick arches above it.
export function playingBowModel(){
 const k=tools();
 tube(k,[vec(-.35,0,.019),vec(-.13,0,.012),vec(.13,0,.010),vec(.34,0,.018)],.005,'#6a3926');
 k.rod(vec(-.30,0,0),vec(.33,0,0),.0024,.002,'#f4e2bd','fabric');
 k.box(-.31,0,.011,.039,.019,.023,'#302b26');
 k.box(.334,0,.01,.014,.012,.021,'#6a3926');
 return k.finish();
}

const harpNeck=(t:number)=>1.79-.33*t+.13*Math.sin(2*Math.PI*t);
const harpX=(t:number)=>-.49+t*.99;
export const harpStrings=Array.from({length:38},(_,i)=>{
 const t=.13+i*.0215,x=harpX(t);
 return {x,bottom:.17+(x+.40)/.91*1.32,top:harpNeck(t),
  color:i%7===0?'#bf4537':i%7===3?'#5c83ac':'#eee0bc'};
});

export function harpModel(showStrings=true){
 const k=tools(),gold='#ba924f';
 k.rounded(0,.072,0,1.17,.14,.52,.045,'#724327','timber');
 const neck=harpNeck,x=harpX;
 const column=vec(x(0),1.79,0);
 k.rod(vec(-.49,.13,0),column,.065,.047,gold,'metal');
 for(const y of [.16,.24,1.65,1.73,1.81])k.cyl(-.49,y,0,.076,.076,.034,'#dec285',24,'metal');
 k.rod(vec(-.40,.17,0),vec(.51,1.49,0),.14,.046,'#a76c41','timber');
 for(let i=0;i<28;i++){
  const t=i/28,next=(i+1)/28;
  k.rod(vec(x(t),neck(t),0),vec(x(next),neck(next),0),.061,.061,gold,'metal');
 }
 for(const {x,bottom,top,color} of harpStrings){
  if(showStrings)k.rod(vec(x,bottom,.047),vec(x,top,.047),.0025,.002,color,'metal');
  ellipse(k,x,top,.065,.006,.006,.007,'#674c31');
 }
 for(let i=0;i<7;i++)k.box(-.36+i*.114,.065,.27,.034,.025,.16,'#d0aa68',0,'metal');
 return k.finish();
}
