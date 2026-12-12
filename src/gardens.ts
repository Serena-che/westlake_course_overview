import * as T from 'three';
import type {tools} from './model';

export function gardenBeds(kit:ReturnType<typeof tools>,beds:[number,number,number][]){
 const {box,group,rand,cyl}=kit;
 const positions:number[]=[],colors:number[]=[];
 const color=new T.Color();
 function tri(a:number[],b:number[],c:number[],tone:string){
  positions.push(...a,...b,...c);color.set(tone);for(let k=0;k<3;k++)colors.push(color.r,color.g,color.b);
 }
 const grasses=['#72834a','#87984d','#9aa755','#637942','#abb068'];
 function tuft(x:number,z:number,h:number,n:number,y:number){
  for(let i=0;i<n;i++){
   const a=rand()*Math.PI*2,dx=Math.cos(a),dz=Math.sin(a),l=h*(.45+rand()*.65),w=.026+l*.018;
   const rootX=x+dx*rand()*h*.13,rootZ=z+dz*rand()*h*.13;
   const b=[rootX-dz*w,y,rootZ+dx*w],c=[rootX+dz*w,y,rootZ-dx*w];
   const k=[rootX+dx*l*.24,y+l*.79,rootZ+dz*l*.24],tip=[rootX+dx*l*.66,y+l,rootZ+dz*l*.66];
   const edge=[k[0]-dz*w*.72,k[1],k[2]+dx*w*.72],g=grasses[Math.floor(rand()*grasses.length)];
   tri(b,c,k,g);tri(b,k,edge,g);tri(edge,k,tip,g);
  }
 }
 function blooms(x:number,z:number,violet:boolean){
  for(let j=0;j<7;j++){
   const a=rand()*6.28,r=rand()*.23,dx=Math.cos(a),dz=Math.sin(a),h=.46+rand()*.28;
   const px=x+r*dx,pz=z+r*dz;
   tri([x-.015,.18,z],[x+.015,.18,z],[px,h,pz],'#577243');
   if(violet){
    for(let k=0;k<6;k++)for(let p=0;p<3;p++){
     const angle=p*2.094+k,rad=.042-k*.004,y=h+k*.026;
     tri([px,y-.023,pz],[px+Math.cos(angle)*rad,y+.016,pz+Math.sin(angle)*rad],[px+Math.cos(angle+1.7)*rad,y+.025,pz+Math.sin(angle+1.7)*rad],k%2?'#8864ac':'#a78dbe');
    }
   }else{
    for(let p=0;p<9;p++){
     const angle=p*.698;
     tri([px,h,pz],[px+.076*Math.cos(angle-.25),h-.026,pz+.076*Math.sin(angle-.25)],[px+.074*Math.cos(angle+.25),h-.019,pz+.074*Math.sin(angle+.25)],p%2?'#f3bb42':'#e7a72a');
     tri([px,h+.019,pz],[px+.025*Math.cos(angle),h,pz+.025*Math.sin(angle)],[px+.025*Math.cos(angle+.7),h,pz+.025*Math.sin(angle+.7)],'#754732');
    }
   }
  }
 }
 for(const [x,z,w] of beds){
  // A clipped lawn surrounds a mulched border. The longer blades follow the edging.
  box(x,.065,z,w+1.6,.15,3.15,'#788b54',0,'turf');
  box(x,.15,z,w,.12,1.8,'#64503d',0,'bark');
  for(const side of [-1,1]){
   box(x,.17,z+side*.93,w+.16,.18,.11,'#bfb397',0,'masonry');
   box(x+side*(w/2+.04),.17,z,.11,.18,1.86,'#bfb397',0,'masonry');
  }
  for(let i=0;i<w*48;i++)tuft(x+(rand()-.5)*(w+1.35),z+(rand()>.5?1:-1)*(1.03+rand()*.49),.045+rand()*.09,4,.145);
  for(let i=0;i<w*3;i++){
   const bx=x+(rand()-.5)*(w-.33),bz=z+(rand()-.5)*1.3;
   tuft(bx,bz,.34+rand()*.32,26,.2);
   if(i%2===0)blooms(bx,bz,i%4===0);
  }
  for(let i=0;i<w*4;i++){const r=.035+rand()*.05;cyl(x+(rand()-.5)*(w-.2),.22,z+(rand()-.5)*1.56,r*.76,r,.04,'#aa9980',6);}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 const plants=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));plants.receiveShadow=true;group.add(plants);
}
