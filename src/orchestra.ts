import {musicStand,rehearsalChair} from './rehearsalFurniture';
import {bowedModel,harpModel} from './stringModels';
import {tools,plane} from './model';
import {lettering} from './campus';
import {footprints} from './interiorLayout';

export const instruments=[
 {name:'Violin',x:-4.8,z:-1.2,octave:4,sample:'violin',roots:[60,67],scale:.86,color:'#bd733c'},
 {name:'Viola',x:-2.4,z:-2,octave:3,sample:'viola',roots:[48,55],scale:1.02,color:'#a65d35'},
 {name:'Cello',x:0,z:-2.45,octave:3,sample:'cello',roots:[50,57],scale:1.69,color:'#a85e30'},
 {name:'Double Bass',x:2.4,z:-2,octave:2,sample:'bass',roots:[36,44],scale:2.38,color:'#96592d'},
 {name:'Harp',x:4.8,z:-1.2,octave:4,sample:'harp',roots:[62,69,28,48,93],scale:1,color:'#ba924f'},
] as const;
export type Instrument=typeof instruments[number]['name'];

const ensembleSeats=[1.95,3.37].flatMap(row=>
 [-5,-3.85,-2.7,2.7,3.85,5].map(x=>({x,z:row+(Math.abs(x)-2.7)*.105})));

export function orchestraBlocked(x:number,z:number){
 const [width,depth]=footprints.orchestra;
 return Math.abs(x)>width/2-.26||Math.abs(z)>depth/2-.26||
  instruments.some(i=>Math.abs(x-i.x)<1&&Math.abs(z-i.z)<.67)||
  ensembleSeats.some(seat=>Math.abs(x-seat.x)<.37&&z>seat.z-.69&&z<seat.z+.60);
}

export function orchestraRoom(){
 const kit=tools(),[width,depth]=footprints.orchestra;
 kit.group.name='orchestra-scenery';
 kit.box(0,-.08,0,width,.16,depth,'#b59170',0,'timber');
 kit.box(0,4.2,0,width,.15,depth,'#ebe5da');
 for(const x of [-width/2,width/2])kit.box(x,2.1,0,.14,4.2,depth,'#dbd0be');
 for(const z of [-depth/2,depth/2])kit.box(0,2.1,z,width,4.2,.14,'#dbd0be');
 for(let i=-5;i<=5;i++)kit.box(i,2.35,-depth/2+.15,.72,2.6,.16,i%2?'#5d6867':'#776656',0,'fabric');
 for(const x of [-3,0,3])kit.box(x,4.08,0,.28,.08,4,'#fff3cf');
 plane(kit.group,lettering('ORCHESTRA','REHEARSAL ROOM'),4.5,1,0,2.9,-depth/2+.27,false);
 const ensemble=tools();
 ensemble.group.name='orchestra-ensemble-seating';
 for(const {x,z} of ensembleSeats){
  rehearsalChair(ensemble,x,z,'#3e5166');
  musicStand(ensemble,x,z-.36,1.00,true);
 }
 kit.group.add(ensemble.finish());
 for(const {name,x,z,scale,color} of instruments){
  const k=tools();
  k.rounded(0,.37,0,1.55,.74,.94,.045,'#53463e','timber');
  k.box(0,.76,0,1.62,.05,1,'#394047',0,'fabric');
  plane(k.group,lettering(name.toUpperCase(),'PLAY'),1.15,.30,0,.48,.48,false);
  const model=k.finish();
  const instrument=name==='Harp'?harpModel():bowedModel(name==='Double Bass',color,name==='Violin'||name==='Viola');
  instrument.name='held-'+name;
  instrument.scale.setScalar(scale);
  instrument.position.y=.79+(name==='Double Bass'||name==='Cello'?.078*scale:0);
  model.add(instrument);
  model.position.set(x,0,z);
  model.name='instrument-'+name;
  model.traverse(node=>{node.userData.instrument=name;});
  kit.group.add(model);
 }
 return kit.finish();
}
