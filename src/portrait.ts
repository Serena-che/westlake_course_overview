import * as T from 'three';
import type {tools} from './model';

type Kit=ReturnType<typeof tools>;

// The hair parts at the forehead, sweeps past the temples and falls onto the shoulders.
export function portraitDetails(body:Kit){
 const {shape}=body;
 function curve(points:T.Vector3[],radius:number,color:string,surface:'hair'|'metal'){
  const path=new T.CatmullRomCurve3(points);
  shape(new T.TubeGeometry(path,Math.max(10,points.length*2),radius,5,false),0,0,0,color,[1,1,1],0,surface);
 }
 function hairPoint(angle:number,t:number){
  const a=Math.abs(angle),side=Math.sign(angle);
  const fringe=T.MathUtils.smoothstep(a,.52,1.43);
  const bend=T.MathUtils.smoothstep(t,.44,1),wave=Math.sin(3*angle+6*t);
  const tip=1.584-.29*fringe-.022*Math.sin(4*a)*fringe-.018*Math.cos(8*a)*fringe;
  const y=1.655+(tip-1.655)*t;
  const crown=Math.sqrt(Math.max(0,1-((Math.max(y,1.535)-1.535)/.12)**2));
  const radius=(.102+.010*Math.sin(Math.PI*t)+bend*.024*fringe)*crown;
  const sweep=angle+side*.18*Math.sin(Math.PI*t);
  return new T.Vector3(Math.sin(sweep)*radius+side*.012*bend*wave*fringe,y,
   -.007+Math.cos(sweep)*radius+.008*bend*wave-.013*bend*fringe);
 }
 for(const side of [-1,1]){
  const points:number[]=[],indices:number[]=[];
  const slices=48,rows=26;
  for(let i=0;i<=slices;i++)for(let j=0;j<=rows;j++){
   points.push(...hairPoint(side*Math.PI*i/slices,j/rows).toArray());
   if(i&&j){
    const d=i*(rows+1)+j,c=d-1,b=d-rows-1,a=b-1;
    if(side===-1)indices.push(a,c,b,c,d,b);else indices.push(a,b,c,c,b,d);
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(indices);geo.computeVertexNormals();
  // The inner curtain is visible between the neck and the shoulder-length ends.
  const lining=geo.clone();
  const reversed=[...indices].reverse();
  lining.setIndex(reversed);lining.computeVertexNormals();
  shape(lining,0,0,0,'#211c20',[.97,1,.97],0,'hair');
  shape(geo,0,0,0,'#211d22',[1,1,1],0,'hair');
  for(let i=0;i<30;i++){
   const angle=side*(.08+i*.103);
   const strand=Array.from({length:15},(_,j)=>hairPoint(angle,.07+j*.065));
   curve(strand,.0012,i%5===0?'#4d4145':i%2?'#302a30':'#382f33','hair');
  }
  const point=(x:number,y:number,z:number)=>new T.Vector3(side*x,y,z);
  const rim=[[.011,1.548,.104],[.031,1.553,.106],[.061,1.554,.098],[.079,1.551,.082],
   [.073,1.531,.092],[.057,1.519,.103],[.034,1.517,.109],[.019,1.523,.110],[.011,1.537,.107],[.011,1.548,.104]];
  curve(rim.map(([x,y,z])=>point(x,y,z)),.0021,'#dbbca2','metal');
  curve(rim.slice(0,4).map(([x,y,z])=>point(x,y,z)),.0034,'#f2e1ce','metal');
  curve([point(.078,1.549,.082),point(.096,1.543,.045),point(.100,1.535,-.005)],.0024,'#d5b89b','metal');
 }
 curve([new T.Vector3(-.011,1.542,.105),new T.Vector3(0,1.546,.108),new T.Vector3(.011,1.542,.105)],.0022,'#ddbea2','metal');
}
