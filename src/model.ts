import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {detailedMaterial,surfaces} from './materials';
import type {Surface} from './materials';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import {classroomSize,deskColumns,deskRows} from './interiorLayout';
import {treeNursery} from './trees';
export function tools(defaultSurface:Surface='paint'){
  const geos:T.BufferGeometry[]=[];
  const group=new T.Group();
  function shape(g:T.BufferGeometry,x:number,y:number,z:number,c:string,s=[1,1,1],r=0,surface:Surface=defaultSurface){
    const geo=g.index?g.toNonIndexed():g;
    if(geo!==g)g.dispose();
    geo.scale(s[0],s[1],s[2]).rotateY(r).translate(x,y,z);
    const color=new T.Color(c), data=new Float32Array(geo.attributes.position.count*3);
    for(let i=0;i<data.length;i+=3) color.toArray(data,i);
    geo.setAttribute('color',new T.BufferAttribute(data,3)); geo.deleteAttribute('uv');
    if(geo.hasAttribute('tangent'))geo.deleteAttribute('tangent');
    const ids=new Float32Array(geo.attributes.position.count).fill(surfaces[surface]);
    geo.setAttribute('surfaceId',new T.BufferAttribute(ids,1));geos.push(geo);
  }
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,c:string,r=0,surface:Surface=defaultSurface)=>shape(new T.BoxGeometry(w,h,d),x,y,z,c,[1,1,1],r,surface);
  const cyl=(x:number,y:number,z:number,a:number,b:number,h:number,c:string,n=12,surface:Surface=defaultSurface)=>shape(new T.CylinderGeometry(a,b,h,n),x,y,z,c,[1,1,1],0,surface);
  let seed=157;
  const rand=()=>((seed=(seed*16807)%2147483647)/2147483647);
  const rounded=(x:number,y:number,z:number,w:number,h:number,d:number,radius:number,c:string,surface:Surface=defaultSurface)=>
    shape(new RoundedBoxGeometry(w,h,d,1,radius),x,y,z,c,[1,1,1],0,surface);
  function rod(a:T.Vector3,b:T.Vector3,r1:number,r2:number,c:string,surface:Surface){
    const direction=b.clone().sub(a),mid=a.clone().lerp(b,.5);
    const geometry=new T.CylinderGeometry(r2,r1,direction.length(),7);
    geometry.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize()));
    shape(geometry,mid.x,mid.y,mid.z,c,[1,1,1],0,surface);
  }
  const nursery=treeNursery(group,rand);
  const tree=nursery.plant;
  function finish(){
    nursery.finish();
    const mesh=new T.Mesh(mergeGeometries(geos),detailedMaterial({batched:true,vertexColors:true,roughness:.91}));
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);geos.forEach(g=>g.dispose());return group;
  }
  return {group,shape,box,cyl,rounded,rod,tree,rand,finish};
}
export function painted(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void){
 const el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d')!);
 const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
export function field(gym:boolean){
 return painted(960,520,c=>{
 c.fillStyle=gym?'#cd9e70':'#588351';c.fillRect(0,0,960,520);
 c.strokeStyle='#fff2d2';c.lineWidth=4;c.strokeRect(30,25,900,470);
 if(gym){c.strokeRect(30,200,165,120);c.strokeRect(765,200,165,120);c.beginPath();c.arc(480,260,64,0,Math.PI*2);c.stroke();c.fillRect(478,25,4,470);}
 else{for(let i=0;i<=10;i++){const x=100+i*76;c.fillStyle=i%2?'#639059':'#5b8753';if(i<10)c.fillRect(x,29,76,462);c.fillStyle='#eeeece';c.fillRect(x,29,3,461);if(i>0&&i<10){c.font='bold 24px Georgia';c.fillText(String(Math.min(i,10-i)*10),x+6,85);}for(let k=1;k<5;k++)for(const y of [173,342])c.fillRect(x+15*k,y,2,9);}}
 c.save();c.translate(480,260);c.fillStyle='#f9ecd2';c.font='bold italic 94px Georgia';c.textAlign='center';c.fillText('W',0,28);c.restore();
 });
}
export function plane(group:T.Group,t:T.Texture,w:number,h:number,x:number,y:number,z:number,horizontal=true,surface?:Surface){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),surface?detailedMaterial({map:t,surface,roughness:.86}):new T.MeshBasicMaterial({map:t}));
 if(surface)m.receiveShadow=true;if(horizontal)m.rotation.x=-Math.PI/2;m.position.set(x,y,z);group.add(m);return m;
}
export function boardTexture(title:string,note:string,points:number[][]){
 return painted(960,440,c=>{
 c.fillStyle='#f5f2dc';c.fillRect(0,0,960,440);c.fillStyle='#254f43';c.font='bold 42px Georgia';c.fillText(title.slice(0,40),38,74,884);
 c.fillStyle='#4c5d52';c.font='29px sans-serif';let line='',y=140;
 for(const word of note.split(/\s+/)){if(c.measureText(line+' '+word).width>(points.length?475:850)){c.fillText(line,38,y);y+=40;line='';}line+=word+' ';}c.fillText(line,38,y);
 if(points.length>1){const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);const a=Math.min(...xs,0),b=Math.max(...xs,1),d=Math.min(...ys,0),e=Math.max(...ys,1);const X=(v:number)=>565+(v-a)/(b-a)*335,Y=(v:number)=>360-(v-d)/(e-d)*230;
 c.lineWidth=3;c.strokeStyle='#919e8a';c.beginPath();c.moveTo(550,Y(0));c.lineTo(926,Y(0));c.moveTo(X(0),115);c.lineTo(X(0),372);c.stroke();
 c.strokeStyle='#c56436';c.lineWidth=6;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));c.stroke();c.font='20px sans-serif';c.fillText(String(a),550,402);c.fillText(String(b),891,402);c.fillText(String(e),528,123);c.fillText(String(d),528,365);}
 });
}
export function interior(id:string){
 const {box,cyl,group,tree,shape,rounded,finish,rand}=tools();
 const outside=id==='commons'||id==='stadium',sports=id==='gym'||id==='stadium';
 const [width,depth]=classroomSize(id),side=width/2,end=depth/2;
 box(0,-.16,0,width,.32,depth,outside?'#a2b17d':sports?'#bf976b':'#c7b692');
 if(!outside){
 const flooring=painted(512,512,c=>{
  c.fillStyle='#b9b3a4';c.fillRect(0,0,512,512);
  for(let i=0;i<13000;i++){const t=rand()<.5?'#d4d2c8':'#938f82';c.fillStyle=t;c.globalAlpha=.32;c.fillRect(rand()*512,rand()*512,1.2,1);}
  c.globalAlpha=1;c.strokeStyle='#a6a298';c.lineWidth=2;c.strokeRect(0,0,512,512);
 });
 flooring.wrapS=flooring.wrapT=T.RepeatWrapping;flooring.repeat.set(width,depth);
 const floor=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshStandardMaterial({map:flooring}));
 floor.rotation.x=-Math.PI/2;floor.position.y=.009;floor.receiveShadow=true;group.add(floor);
 box(0,4.65,0,width,.2,depth,'#d8d6ce');box(width/2,2.3,0,.21,4.6,depth,'#d8cebb');box(0,2.3,depth/2,width,4.6,.21,'#d6c7b0');box(0,2.45,-depth/2,width,4.9,.26,'#d1c6ae');
 for(const x of deskColumns(id))for(const z of [-depth*.26,depth*.26]){
  box(x,4.56,z,1.7,.09,.61,'#777d80',0,'metal');
  box(x,4.49,z,1.6,.064,.52,'#fff6d9');
  for(let i=0;i<5;i++)box(x-.63+i*.314,4.451,z,.016,.014,.52,'#d2d4c9',0,'metal');
 }
 for(let x=-side+.2;x<side;x+=.61)box(x,4.54,0,.016,.028,depth-.2,'#a4a69d',0,'metal');
 for(let z=-end+.3;z<end;z+=1.22)box(0,4.537,z,width-.23,.026,.016,'#a6a69a',0,'metal');
 box(-side+1,4.48,-end+1,.9,.074,.62,'#aeafa2',0,'metal');
 for(let i=0;i<9;i++)box(-side+.64+i*.09,4.435,-end+1,.033,.022,.56,'#717670',0,'metal');
 for(const x of [.2-side,side-.2])box(x,.12,0,.08,.24,depth,'#665a51');
 box(0,.12,.19-end,width,.24,.07,'#665a51');box(-width/2,2.45,0,.26,4.9,depth,'#d6cbb6');
 // Clerestory glazing faces away from the corridor, above the teaching wall.
 for(const x of [-width*.30,0,width*.30]){
  box(x,3.91,.15-end,width*.25,.77,.08,'#91b8bc',0,'glass');
  box(x,3.52,.21-end,width*.25+.08,.07,.12,'#e1ded0');
  box(x,3.91,.20-end,.045,.77,.05,'#dadbd2');
 }
 }
 if(sports){plane(group,field(id==='gym'),14,9,0,.02,0);for(let k=0;k<4;k++)box(0,k*.24+.24,-4.7-k*.42,13,.4+k*.42,.52,'#aaa898');}
 else if(id==='commons'){box(0,.01,0,4,.05,12,'#dac7a5');for(const x of [-5,5])for(const z of [-3,3])tree(x,z,1.2);}
 else {for(const x of deskColumns(id))for(const z of deskRows){
 const topColor=id==='science'?'#4c6668':id==='csLab'?'#596677':'#a67a56';
 rounded(x,1,z,2.15,.098,1.02,.034,topColor,id==='science'?'concrete':'timber');
 box(x,.88,z,1.94,.115,.83,'#464b4a',0,'metal');
 for(const dx of [-.87,.87])for(const dz of [-.37,.37]){
  cyl(x+dx,.438,z+dz,.029,.027,.885,'#687777',10,'metal');
  cyl(x+dx,.036,z+dz,.041,.053,.037,'#383b3c');
 }
 for(const dx of [-.32,.32])for(const dz of [.68,1.16])
  cyl(x+dx,.229,z+dz,.022,.023,.456,'#818d8e',9,'metal');
 rounded(x,.464,z+.935,.71,.101,.58,.042,'#516e70');
 rounded(x,.779,z+1.197,.736,.34,.086,.039,'#516e70');
 for(const dx of [-.268,.268])box(x+dx,.65,z+1.192,.025,.42,.024,'#657576',0,'metal');
 if(x===0&&z===deskRows[1])continue; // This desk holds the interactive quiz laptop.
 if(id==='csLab'){
  box(x,1.10,z-.24,.44,.074,.24,'#333b45',0,'metal');
  box(x,1.26,z-.28,.073,.26,.057,'#3d4851',0,'metal');
  box(x,1.48,z-.29,.69,.40,.062,'#29323a',0,'metal');
  box(x,1.49,z-.252,.626,.335,.014,'#435870',0,'glass');
  for(let line=0;line<5;line++)box(x-.20+line*.02,1.60-line*.043,z-.241,.21+line*.025,.013,.004,
   ['#a1c1b7','#e4c99a','#a7bde0'][line%3]);
  rounded(x-.09,1.067,z+.15,.46,.033,.16,.014,'#333d49','metal');
  for(let row=0;row<3;row++)for(let col=0;col<12;col++)box(x-.286+col*.035,1.086,z+.103+row*.043,.029,.008,.033,'#687986');
  rounded(x+.27,1.069,z+.146,.08,.039,.127,.015,'#333d49');
 }else if(id==='science'){
  rounded(x-.34,1.085,z,.46,.083,.35,.03,'#303b3e','metal');
  rounded(x-.46,1.26,z,.072,.36,.13,.029,'#a9bbbf','metal');
  box(x-.295,1.282,z,.33,.028,.239,'#384143',0,'metal');
  shape(new T.CylinderGeometry(.032,.049,.246,14).rotateZ(.28),x-.33,1.45,z,'#c6caca',[1,1,1],0,'metal');
  cyl(x-.36,1.56,z,.043,.043,.067,'#384048',13,'metal');
  cyl(x+.47,1.095,z,.069,.083,.09,'#aab9b8',14,'glass');
  shape(new T.CylinderGeometry(.033,.080,.18,20),x+.72,1.16,z-.09,'#8aacad',[1,1,1],0,'glass');
  cyl(x+.72,1.268,z-.09,.034,.034,.083,'#93bdc4',16,'glass');
 }else{
  for(let k=0;k<(id==='math'?1:3);k++){
   const color=['#7c554d','#566f67','#a58e58'][k];
   const h=1.073+k*.054,r=(k-1)*.11;
   box(x+.42,h,z,.51,.047,.36,'#e1d6b5',r,'fabric');
   for(const side of [-1,1])box(x+.42,h+side*.024,z,.522,.009,.382,color,r,'textile');
  }
  if(id==='math'){
   rounded(x-.49,1.067,z+.079,.244,.037,.426,.019,'#3b4d56');
   box(x-.49,1.09,z-.033,.164,.009,.124,'#aabab0',0,'glass');
   for(let row=0;row<4;row++)for(let column=0;column<4;column++)
    rounded(x-.556+column*.042,1.089,z+.037+row*.052,.027,.008,.033,.003,row===0?'#89969b':'#626e73');
  }
 }
 }
 if(id!=='science'){
 for(const y of [.34,.77,1.23])box(width/2-.41,y,-2,.65,.078,2.75,'#986f51',0,'timber');
 box(width/2-.16,.74,-2,.06,1.2,2.75,'#6e5847',0,'timber');
 for(const side of [-1,1])box(width/2-.41,.73,-2+side*1.34,.68,1.18,.064,'#986f51',0,'timber');
 for(let i=0;i<13;i++){
  const h=.21+rand()*.20;
  box(width/2-.38,.816+h*.5,-3.12+i*.169,.30,h,.13,['#645e69','#877557','#42676c','#985e50'][i%4],0,'fabric');
 }

 }
 }
 if(id==='gym'){box(5,3,-4,.99,.74,.12,'#eee7d7');shape(new T.TorusGeometry(.35,.04,8,20).rotateX(Math.PI/2),5,2.7,-3.6,'#bb673e');}
 return finish();
}
