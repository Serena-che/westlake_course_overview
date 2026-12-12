import * as T from 'three';
import {tools} from './model';
import {footwear} from './footwear';
import {animateCharacter} from './characterMotion';
import type {Limb} from './characterMotion';
import {portraitDetails} from './portrait';
import type {StaffAppearance} from './staffAppearance';
import type {Surface} from './materials';

// Default designs for visitors and guides without a reference portrait.
const styles=[
 {skin:'#b78162',shade:'#9c634c',hair:'#34241d',top:'#314c79',pants:'#494b55',accent:'#b9bac2'},
 {skin:'#98674f',shade:'#754739',hair:'#261f20',top:'#6b493d',pants:'#4a4c50',accent:'#e0c9aa'},
 {skin:'#d8a685',shade:'#b97e69',hair:'#4b3a2b',top:'#285d63',pants:'#454e5c',accent:'#c9d3ca'},
 {skin:'#c28d6e',shade:'#985d4c',hair:'#211e24',top:'#793e50',pants:'#454851',accent:'#e0cbd2'},
 {skin:'#815443',shade:'#654034',hair:'#21191b',top:'#4f6857',pants:'#3c4648',accent:'#cad3bb'},
] as const;

export function character(name:string,student:boolean,player=false,appearance?:StaffAppearance){
 const rig=new T.Group(),hips=new T.Group();
 rig.add(hips);
 const seed=Array.from(name).reduce((n,c)=>((n*31+c.charCodeAt(0))>>>0),0);
 const style=player?{skin:'#d09b83',shade:'#a86c5a',hair:'#211c21',top:'#29272d',pants:'#41434f',accent:'#37343c'}:styles[(seed+Number(student))%styles.length];
 const h=player?1:student?.94+(seed%6)*.007:appearance?.stature??(.98+(seed%8)*.007);
 const {skin,shade,hair,top,pants,accent}={...style,...appearance};
 const cloth:Surface=player?'knit':student?'twill':'plaid';
 const sleeve=student&&!player?'#c1b8a6':top;
 let part=tools();
 const oval=(x:number,y:number,z:number,w:number,height:number,depth:number,color:string,surface:Surface='skin')=>{
  part.shape(new T.SphereGeometry(1,20,14),x,y,z,color,[w,height,depth],0,surface);
 };
 type Point=[number,number,number];
 function seam(points:Point[],radius:number,color:string,surface:Surface='fabric'){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  part.shape(new T.TubeGeometry(path,Math.max(5,points.length*3),radius,5,false),0,0,0,color,[1,1,1],0,surface);
 }
 // Each cross section follows the cut of the garment. Offset rings give cuffs and knees soft creases.
 type Ring=[y:number,x:number,z:number,width:number,depth:number];
 function garment(rings:Ring[],color:string,surface:Surface,fold=.02,vNeck=false){
  const verts:number[]=[],indices:number[]=[],n=32;
  rings.forEach(([y,x,z,w,d],row)=>{
   for(let i=0;i<n;i++){
    const angle=2*Math.PI*i/n,wrinkle=1+fold*(Math.cos(angle*5+y*8)+.45*Math.sin(angle*8-y*16));
    const front=Math.max(0,Math.cos(angle));
    const neckDrop=vNeck?.071*Math.pow(front,8)*T.MathUtils.smoothstep(y,1.255,1.342):0;
    verts.push(x+w*Math.sin(angle)*wrinkle,y-neckDrop,z+d*Math.cos(angle)*wrinkle);
    if(row){
     const a=(row-1)*n+i,b=(row-1)*n+(i+1)%n;
     indices.push(a,b,a+n,b,b+n,a+n);
    }
   }
  });
  const last=(rings.length-1)*n;
  for(let i=1;i<n-1;i++)indices.push(0,i+1,i,last,last+i,last+i+1);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
  part.shape(geo,0,0,0,color,[1,1,1],0,surface);
 }
 function patch(points:Point[],color:string,surface:Surface='twill'){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
  const indices:number[]=[];
  for(let i=1;i<points.length-1;i++)indices.push(0,i,i+1);
  if((points[1][0]-points[0][0])*(points[2][1]-points[0][1])<(points[1][1]-points[0][1])*(points[2][0]-points[0][0]))indices.reverse();
  geo.setIndex(indices);geo.computeVertexNormals();part.shape(geo,0,0,0,color,[1,1,1],0,surface);
 }
 // Parts are authored together in standing coordinates; attach preserves their bind pose at each joint.
 function joint(label:string,x:number,y:number,z:number,parent:T.Group){
  const pivot=new T.Group();pivot.name=label;pivot.position.set(x,y,z);
  const mesh=part.finish();mesh.position.set(-x,-y,-z);pivot.add(mesh);
  hips.add(pivot);parent.attach(pivot);part=tools();return pivot;
 }
 garment([[.82,0,0,.197,.134],[.835,0,0,.20,.138],[.867,0,0,.197,.131],[.88,0,.001,.188,.125],
  [.902,0,-.003,.182,.122],[.921,.003,0,.177,.116],[.951,0,.001,.174,.113],[1.02,0,0,.154,.109],
  [1.12,0,0,.161,.119],[1.215,0,.005,.187,.127],[1.255,0,.002,.190,.12],
  [1.29,0,0,.168,.102],[1.316,0,0,.132,.087],[1.34,0,.002,.066,.057],[1.342,0,.004,.036,.037]],top,cloth,.021,player);
 garment([[.823,0,0,.199,.136],[.83,0,0,.202,.14],[.852,0,0,.201,.136],[.86,0,0,.199,.133]],player?accent:top,'knit',.012);
 oval(0,1.365,.009,.055,.068,.048,skin);
 for(const side of [-1,1]){
  seam([[side*.15,.936,.07],[side*.17,.956,.052],[side*.165,1.03,.024],[side*.172,1.15,.038]],.0018,accent);
 }
 if(player){
  oval(0,1.311,.018,.079,.063,.051,skin);
  patch([[-.054,1.338,.05],[0,1.27,.107],[.054,1.338,.05]],skin,'skin');
  seam([[-.058,1.338,.044],[-.044,1.305,.077],[0,1.268,.111],[.044,1.305,.077],[.058,1.338,.044]],.004,'#49454d','knit');
  for(const side of [-1,1])seam([[side*.06,1.327,-.07],[side*.118,1.307,-.077],[side*.166,1.278,-.062]],.0022,'#423f46');
 }else if(student){
  seam([[0,.859,.127],[0,.99,.116],[0,1.12,.124],[0,1.235,.136],[0,1.329,.069]],.006,'#afb1a9','metal');
  part.rounded(.006,1.251,.14,.011,.032,.007,.003,'#b1b4af','metal');
  for(const side of [-1,1])seam([[side*.088,.915,.108],[side*.125,.96,.083],[side*.143,.99,.055]],.006,'#aca394');
  const letter:Point[]=[[.046,1.232,.132],[.059,1.19,.131],[.073,1.218,.125],[.082,1.186,.124],[.10,1.223,.117]];
  seam(letter,.006,'#e4ddd0');seam(letter.map(([x,y,z])=>[x,y,z+.004]),.003,'#a33c48');
  part.rounded(0,1.104,-.131,.264,.347,.15,.041,'#34434c','twill');
  part.rounded(0,1.045,-.205,.214,.166,.047,.021,'#536476','denim');
  seam([[-.1,.997,-.227],[-.101,1.088,-.225],[-.073,1.119,-.225],[.075,1.119,-.225],[.101,1.085,-.225]],.0035,'#aba69a');
  part.rounded(.072,1.104,-.232,.011,.031,.006,.003,'#c1bdad','metal');
  for(const side of [-1,1])seam([[side*.108,1.25,-.146],[side*.124,1.307,-.043],[side*.118,1.29,.077],[side*.132,1.17,.103],[side*.123,1.04,.081]],.016,'#41505c','twill');
 }else{
  for(const side of [-1,1]){
   patch([[side*.045,1.347,.047],[side*.098,1.315,.069],[side*.077,1.249,.119],[side*.014,1.294,.108]],appearance?.collar??top,'twill');
  }
  seam([[0,.868,.126],[0,1.01,.116],[0,1.17,.133],[0,1.264,.131]],.008,top,'twill');
  for(let i=0;i<5;i++)oval(0,1.235-i*.083,.137-i*.003,.005,.005,.0025,'#c5b99d','metal');
  patch([[.049,1.215,.133],[.122,1.207,.108],[.113,1.151,.102],[.077,1.138,.12],[.049,1.152,.13]],top,'twill');
  seam([[.05,1.205,.135],[.078,1.202,.129],[.119,1.196,.11]],.002,'#ad9d87');
  seam([[-.05,1.327,.059],[-.031,1.213,.137],[.004,1.108,.143],[.053,1.235,.131],[.048,1.327,.061]],.004,appearance?.tie??'#7c283e');
  if(!appearance){
   part.rounded(.004,1.076,.143,.058,.078,.008,.004,'#e0ddcd');
   part.box(.004,1.096,.149,.049,.013,.002,'#792f40');
   part.box(-.009,1.069,.149,.017,.021,.002,'#818f95');
   for(let i=0;i<2;i++)part.box(.013,1.075-i*.009,.149,.018,.002,.002,'#697078');
  }
 }
 const chest=joint('Chest',0,.917,0,hips);
 oval(0,.844,-.005,.171,.095,.098,pants,'denim');
 for(const side of [-1,1]){
  seam([[side*.043,.843,-.105],[side*.047,.789,-.101],[side*.088,.771,-.109],[side*.126,.788,-.104],[side*.127,.84,-.099]],.0024,'#8f8177');
 }
 hips.add(part.finish());part=tools();
 const limbs:Limb[]=[];
 for(const side of [-1,1]){
  const x=side*.096;
  garment([[.45,x,.014,.071,.074],[.49,x,.013,.081,.082],[.54,x,.002,.081,.077],
   [.64,x,-.002,.088,.087],[.75,x,-.008,.101,.096],[.83,side*.09,-.008,.108,.103],[.894,side*.087,-.003,.099,.089]],pants,'denim',.026);
  seam([[side*.18,.76,.049],[side*.169,.71,.06],[side*.144,.684,.072]],.0018,'#817972');
  seam([[side*.196,.809,0],[side*.187,.70,.002],[side*.176,.59,.004],[side*.173,.499,.017]],.002,'#77717a');
  oval(x,.487,.012,.077,.069,.073,pants,'denim');
  const hip=joint('Hip'+side,x,.895,0,hips);
  garment([[.087,x,-.014,.044,.045],[.134,x,-.013,.049,.048],[.181,x,-.012,.051,.05],[.206,x,-.01,.05,.049]],
   student?'#b3aea5':'#4c4545','knit',.008);
  garment([[.165,x,-.012,.060,.061],[.170,x,-.012,.065,.064],[.182,x,-.011,.064,.063],
   [.193,x+.002,-.012,.061,.061],[.214,x,-.013,.065,.067],[.279,x,-.021,.067,.074],[.363,x,-.012,.079,.085],
   [.43,x,.001,.074,.073],[.468,x,.018,.081,.079],[.497,x,.015,.08,.079],[.515,x,.012,.073,.071]],pants,'denim',.028);
  seam([[side*.157,.17,-.013],[side*.163,.24,-.018],[side*.176,.36,-.01],[side*.171,.45,.01]],.0019,'#79737b');
  const knee=joint('Knee'+side,x,.49,0,hip);
  footwear(part,x,side,player?'player':student?'student':'guide');
  const ankle=joint('Ankle'+side,x,.10,0,knee);
  const sx=side*.175,ex=side*.221,hx=side*.226;
  garment([[1.064,ex,.011,.055,.052],[1.10,ex,.003,.061,.059],[1.18,side*.205,-.001,.066,.073],[1.249,sx,0,.072,.083],[1.281,sx,0,.063,.071],[1.303,side*.167,0,.031,.046]],sleeve,cloth);
  oval(sx,1.251,.001,.072,.066,.081,sleeve,cloth);
  oval(ex,1.081,.007,.057,.056,.054,sleeve,cloth);
  const shoulder=joint('Shoulder'+side,sx,1.262,0,chest);
  garment([[.897,hx,.053,.041,.042],[.928,hx,.05,.045,.046],[.947,hx,.048,.051,.05],
   [.959,hx+.002,.045,.047,.044],[1.012,hx,.033,.056,.056],[1.073,ex,.012,.058,.059],[1.098,ex,.005,.055,.054]],sleeve,cloth);
  garment([[.899,hx,.052,.044,.044],[.904,hx,.052,.046,.046],[.932,hx,.05,.047,.047]],student?accent:sleeve,'knit');
  oval(hx,.866,.058,.037,.052,.024,skin);
  oval(hx-side*.028,.864,.079,.012,.029,.013,skin);
  for(let i=0;i<4;i++)oval(hx+side*(i-1.5)*.014,.831+Math.abs(i-1)*.004,.062,.008,.028-Math.abs(i-1)*.003,.012,skin);
  const elbow=joint('Elbow'+side,ex,1.08,.01,shoulder);
  limbs.push({side,hip,knee,ankle,shoulder,elbow});
 }
 // Shape the facial planes into the head so cheekbones, brow and chin share one silhouette.
 const skull=new T.SphereGeometry(1,44,32),pos=skull.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),ax=Math.abs(x);
  const bump=(u:number,v:number,w:number,d:number)=>Math.exp(-((ax-u)**2/w+(y-v)**2/d));
  const contour=.088*bump(.5,-.07,.085,.064)-.10*bump(.37,.19,.044,.022)
   +.060*bump(.35,.37,.09,.019)+.08*bump(0,-.59,.09,.048);
  pos.setXYZ(i,x*(y<0?1+.24*y:1),y,z+contour*Math.max(0,z));
 }
 skull.computeVertexNormals();
 part.shape(skull,0,1.509,.008,skin,[.096*(appearance?.faceWidth??1),.127,.093],0,'skin');
 for(const side of [-1,1]){
  oval(side*.09,1.501,.002,.018,.029,.012,skin);
  seam([[side*.098,1.519,.013],[side*.105,1.508,.013],[side*.099,1.491,.014]],.003,shade,'skin');
  seam([[side*.016,1.552,.094],[side*.034,1.555,.091],[side*.049,1.554,.085],[side*.062,1.55,.077]],.0027,hair,'hair');
  seam([[side*.018,1.534,.099],[side*.032,1.54,.102],[side*.05,1.537,.095]],.0018,shade,'skin');
 }
 oval(0,1.519,.095,.011,.025,.014,skin);
 oval(0,1.501,.105,.013,.011,.014,skin);
 for(const side of [-1,1]){
  oval(side*.011,1.499,.102,.008,.007,.009,skin);
  oval(side*.009,1.495,.11,.004,.002,.003,shade);
 }
 const lip=player?'#b76870':new T.Color(skin).lerp(new T.Color('#965956'),.58).getStyle();
 seam([[-.024,1.472,.095],[-.01,1.475,.099],[0,1.473,.1],[.01,1.475,.099],[.024,1.473,.095]],.003,lip,'skin');
 seam([[-.021,1.471,.096],[0,1.467,.1],[.021,1.472,.096]],.0036,lip,'skin');
 if(player)portraitDetails(part);
 else{
  const haircut=appearance?.haircut;
  // Sweep a side part over the crown. The hairline rises at the temples and falls at the nape.
  const point=(angle:number,t:number):Point=>{
   const front=Math.cos(angle);
   const temple=.22*Math.exp(-((Math.abs(Math.sin(angle))-.96)**2)/.012);
   const edge=haircut==='cropped'?1.39-.42*front:
    haircut==='short'?1.49-.50*front:
    haircut==='swept'?1.85-.51*front+.19*Math.sin(angle*2+.7):
    haircut==='bob'?1.93-.59*front:
    haircut==='ponytail'?1.61-.63*front:
    1.69-.59*front+.10*Math.sin(angle*3+.6)+temple+.025*Math.sin(angle*9+1);
   const phi=.018+edge*t,swirl=angle+.80*(1-t);
   return [(.104+.005*Math.sin(swirl))*Math.sin(phi)*Math.sin(swirl),1.537+(haircut==='cropped'?.105:.12)*Math.cos(phi),-.004+.105*Math.sin(phi)*Math.cos(swirl)];
  };
  const geo=new T.SphereGeometry(1,40,22);
  const p=geo.attributes.position;
  for(let j=0;j<=22;j++)for(let i=0;i<=40;i++)p.setXYZ(j*41+i,...point(i/40*Math.PI*2,j/22));
  geo.computeVertexNormals();part.shape(geo,0,0,0,hair,[1,1,1],0,'hair');
  const shine=new T.Color(hair).lerp(new T.Color('#887063'),.14).getStyle();
  for(let i=0;i<32;i++){
   const angle=i*Math.PI/16;
   seam(Array.from({length:7},(_,j)=>point(angle,.11+j*.143)),.0015,i%4===0?shine:hair,'hair');
  }
  if(haircut==='bob'){
   for(const side of [-1,1]){
    oval(side*.079,1.485,-.036,.033,.089,.068,hair,'hair');
    for(let i=0;i<6;i++)seam([[side*.081,1.55,-.074+i*.017],[side*.107,1.492,-.073+i*.017],[side*.092,1.419,-.065+i*.017]],.002,shine,'hair');
   }
   oval(0,1.478,-.055,.088,.080,.045,hair,'hair');
  }
  if(haircut==='ponytail'){
   oval(0,1.506,-.118,.041,.036,.037,'#534b58','fabric');
   oval(0,1.437,-.142,.048,.099,.046,hair,'hair');
   oval(.012,1.365,-.129,.037,.062,.037,shine,'hair');
  }
  if(appearance?.haircut==='curly'){
   for(const side of [-1,1])for(let i=0;i<16;i++){
    const angle=i*2.39;
    oval(side*(.085+.032*Math.cos(angle)),1.53-i*.015,-.030+.044*Math.sin(angle),.031,.039,.039,i%3===0?shine:hair,'hair');
   }
  }
  const beard=appearance?.beard;
  if(beard){
   for(const side of [-1,1]){
    seam([[side*.084,1.485,.038],[side*.068,1.454,.057],[side*.037,1.422,.073],[0,1.413,.077]],.011,beard,'hair');
    seam([[side*.037,1.474,.095],[side*.024,1.484,.104],[side*.006,1.482,.111]],.005,beard,'hair');
    oval(side*.040,1.438,.064,.030,.021,.026,beard,'hair');
   }
   oval(0,1.432,.076,.039,.032,.016,beard,'hair');
  }
  if(appearance?appearance.glasses:!student&&seed%3===0){
   for(const side of [-1,1]){
    seam([[side*.013,1.547,.107],[side*.037,1.55,.107],[side*.062,1.545,.093],[side*.055,1.528,.099],[side*.031,1.525,.107],[side*.015,1.531,.108],[side*.013,1.547,.107]],.0025,'#433a40','metal');
   }
   seam([[-.014,1.54,.108],[0,1.544,.109],[.014,1.54,.108]],.0024,'#433a40','metal');
  }
 }
 const head=joint('Head',0,1.384,.008,chest);
 for(const side of [-1,1]){
  oval(side*.035,1.535,.093,.019,.006,.009,'#e1d4c9');
  oval(side*.035,1.535,.101,.006,.0055,.0023,'#594538');
  oval(side*.035,1.535,.103,.0033,.004,.0016,'#292222');
  oval(side*.034,1.538,.1045,.0016,.0014,.001,'#e7dbcd');
 }
 const eyes=joint('Eyes',0,1.535,.094,head);
 rig.scale.setScalar(h);
 function stride(phase:number,weight:number,run:number,time:number,conversation=0){
  animateCharacter(limbs,chest,head,eyes,hips,phase,weight,run,time+(seed%731)*.071,conversation);
 }
 return {model:rig,height:1.78*h,stride};
}
