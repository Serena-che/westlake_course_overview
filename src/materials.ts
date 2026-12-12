import * as T from 'three';

export const surfaces={
 paint:0, concrete:1, masonry:2, metal:3, glass:4, timber:5, fabric:6, foliage:7,
 bark:8, asphalt:9, turf:10, track:11, textile:12, skin:13, water:14, acoustic:15, paving:16, denim:17, knit:18, plaid:19, twill:20, hair:21,
} as const;
export type Surface=keyof typeof surfaces;

type DetailOptions=T.MeshStandardMaterialParameters & {surface?:Surface;batched?:boolean};
export function detailedMaterial({surface='paint',batched=false,...options}:DetailOptions={}){
 const material=new T.MeshStandardMaterial(options);
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
   varying vec3 detailPosition;
   varying vec3 detailNormal;
   varying float detailSurface;
   ${batched?'attribute float surfaceId;':''}
  `).replace('#include <begin_vertex>',`#include <begin_vertex>
   detailPosition=position;
   detailNormal=normal;
   detailSurface=${batched?'surfaceId':surfaces[surface].toFixed(1)};
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 detailPosition;
   varying vec3 detailNormal;
   varying float detailSurface;
   float detailHash(vec2 p) {
    vec3 q=fract(vec3(p.xyx)*0.1031);
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
   }
   float detailNoise(vec2 p) {
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.0-2.0*f);
    return mix(mix(detailHash(i),detailHash(i+vec2(1,0)),f.x),mix(detailHash(i+vec2(0,1)),detailHash(i+1.0),f.x),f.y);
   }
  `).replace('#include <color_fragment>',`#include <color_fragment>
   vec3 n=abs(detailNormal);
   vec3 p=detailPosition;
   vec2 uv=n.y>max(n.x,n.z)?p.xz:n.x>n.z?p.zy:p.xy;
   float footprint=max(length(dFdx(uv)),length(dFdy(uv)));
   float fine=1.0-smoothstep(0.011,0.07,footprint);
   float medium=1.0-smoothstep(0.04,0.32,footprint);
   float clouds=detailNoise(uv*2.7);
   float grain=(detailNoise(uv*105.0)-0.5)*fine;
   float surfaceTint=1.0+(clouds-0.5)*0.1+grain*0.12;
   float surfaceRelief=grain*0.00035;
   float roughnessDelta=0.0;
   int kind=int(detailSurface+0.5);
   if(kind==1||kind==9||kind==11||kind==16){
    float scatter=detailNoise(uv*31.0)-0.5;
    surfaceTint=1.0+(clouds-0.5)*0.23+scatter*medium*0.21+grain*0.32;
    surfaceRelief=(grain*0.002+scatter*medium*0.0015);
    if(kind==16){
     vec2 slab=uv/5.4;
     vec2 edge=min(fract(slab),1.0-fract(slab))*5.4;
     float joint=1.0-smoothstep(0.006,0.022+footprint*0.4,min(edge.x,edge.y));
     float slabTone=detailHash(floor(slab))-0.5;
     surfaceTint+=slabTone*0.063-joint*0.28*medium;
     surfaceRelief-=joint*0.002;
    }
   }else if(kind==2){
    float row=floor(uv.y/0.185);
    vec2 block=vec2(uv.x/0.39+mod(row,2.0)*0.5,uv.y/0.185);
    vec2 joint=min(fract(block),1.0-fract(block));
    float seam=(1.0-smoothstep(0.007,0.034,min(joint.x,joint.y)))*medium;
    float stone=detailHash(floor(block));
    surfaceTint=1.0+(stone-0.5)*0.23+grain*0.32-seam*0.32;
    surfaceRelief=grain*0.002-seam*0.002;
   }else if(kind==3){
    float brushed=detailNoise(uv*vec2(6.0,95.0))-0.5;
    surfaceTint=1.0+brushed*fine*0.19+(clouds-0.5)*0.09;
    roughnessDelta=-0.36+brushed*0.12;
   }else if(kind==4){
    // A grazing sheen and a soft sky reflection make window panes read as glass.
    float band=(n.y>0.55?0.26:clamp(0.18+detailPosition.y*0.11,0.19,0.63));
    float reflection=detailNoise(vec2(uv.x*0.39,detailPosition.y*0.67));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.24,0.38,0.49),band*(0.52+0.4*reflection));
    surfaceTint=1.0+(clouds-0.5)*0.08;
    roughnessDelta=-0.65;
   }else if(kind==5){
    float lines=detailNoise(vec2(uv.x*2.1+sin(uv.y*7.0)*0.3,uv.y*41.0));
    surfaceTint=1.0+(lines-0.5)*0.31*medium+(clouds-0.5)*0.21+grain*0.13;
    surfaceRelief=lines*medium*0.00055;
    roughnessDelta=-0.18;
   }else if(kind==6||kind==12||kind==15){
    vec2 weaveUV=uv*(kind==12?370.0:150.0);
    float weave=sin(weaveUV.x)*sin(weaveUV.y)*fine;
    surfaceTint=1.0+(clouds-0.5)*0.17+weave*0.062+grain*0.19;
    surfaceRelief=weave*0.00019;
   }else if(kind==7||kind==10){
    float blade=detailNoise(uv*vec2(63.0,48.0))-0.5;
    float patches=detailNoise(uv*9.0)-0.5;
    surfaceTint=1.0+blade*medium*0.44+patches*0.23+grain*0.26;
    surfaceRelief=blade*medium*0.0013;
   }else if(kind==8){
    float ribs=detailNoise(vec2(uv.x*56.0,uv.y*4.0))-0.5;
    surfaceTint=1.0+ribs*medium*0.48+(clouds-0.5)*0.29;
    surfaceRelief=ribs*medium*0.0016;
   }else if(kind>=17){
    // Fade thread-scale patterns individually before they can alias at walking distance.
    float threads=1.0-smoothstep(.0008,.0035,footprint);
    float yarn=sin(uv.x*1250.0+uv.y*920.0)*threads;
    float slub=(detailNoise(uv*vec2(140.0,38.0))-.5)*fine;
    if(kind==17||kind==20){
     surfaceTint=1.0+slub*.24+yarn*.14+(detailNoise(uv*14.0)-.5)*.19;
     surfaceRelief=yarn*.00012+slub*.00022;
    }else if(kind==18){
     float rib=cos(uv.x*720.0+.55*sin(uv.y*1100.0))*(1.0-smoothstep(.001,.006,footprint));
     surfaceTint=1.0+.22*rib+.22*slub;
     surfaceRelief=rib*.00028;
    }else if(kind==19){
     vec2 band=abs(fract(uv/.063+.5)-.5);
     vec2 stripe=(1.0-smoothstep(vec2(.085),vec2(.15+min(footprint/.063,.4)),band))*(1.0-smoothstep(.009,.04,footprint));
     diffuseColor.rgb*=1.0-.33*stripe.x-.26*stripe.y;
     float check=(1.0-smoothstep(.03,.075,abs(band.x-.34)))*(1.0-smoothstep(.003,.022,footprint));
     diffuseColor.rgb+=vec3(.037,.028,.020)*check;
     surfaceTint=1.0+.12*yarn+.19*slub;
    }else{
     float strands=detailNoise(uv*vec2(480.0,23.0))-.5;
     surfaceTint=1.0+strands*.57*fine;
     roughnessDelta=-.33;
    }
   }else if(kind==13){
    surfaceTint=1.0+grain*0.065;
    roughnessDelta=-0.14;
   }else if(kind==14){
    float wave=sin(uv.x*17.0+sin(uv.y*8.0)*1.9)*sin(uv.y*19.0+sin(uv.x*10.0));
    surfaceTint=1.0+wave*medium*0.095+(clouds-0.5)*0.15;
    surfaceRelief=wave*medium*0.004;
    roughnessDelta=-0.61;
   }
   diffuseColor.rgb*=surfaceTint;
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+roughnessDelta,0.13,1.0);
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 r1=cross(dFdy(-vViewPosition),normal);
   vec3 r2=cross(normal,dFdx(-vViewPosition));
   float area=dot(dFdx(-vViewPosition),r1);
   vec3 bump=(dFdx(surfaceRelief)*r1+dFdy(surfaceRelief)*r2);
   if(abs(area)>0.00000002) normal=normalize(abs(area)*normal-sign(area)*bump);
  `);
 };
 material.customProgramCacheKey=()=>batched?'surface-batch-v1':'surface-'+surface+'-v1';
 return material;
}
