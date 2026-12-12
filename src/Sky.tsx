import * as T from 'three';
const uniforms={
 high:{value:new T.Color('#71acd7')},
 horizon:{value:new T.Color('#c4ddec')},
 cloud:{value:new T.Color('#edf0ed')},
};
const vertexShader=`
 varying vec3 direction;
 void main(){
  direction=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
 }
`;
const fragmentShader=`
 uniform vec3 high;
 uniform vec3 horizon;
 uniform vec3 cloud;
 varying vec3 direction;
 float hash(vec2 p){
  return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);
 }
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.0),f.x),f.y);
 }
 void main(){
  vec3 ray=normalize(direction);
  float elevation=max(ray.y,0.0);
  vec3 color=mix(horizon,high,smoothstep(0.0,0.68,elevation));
  vec2 plane=ray.xz/(0.35+elevation);
  vec2 p=plane*vec2(2.4,5.7)+vec2(7.4,2.1);
  float cover=noise(p)*0.54+noise(p*2.03)*0.28+noise(p*4.1)*0.12+noise(p*8.3)*0.06;
  color=mix(color,cloud,smoothstep(0.61,0.79,cover)*smoothstep(0.018,0.23,elevation)*0.91);
  gl_FragColor=vec4(color,1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;
export default function Sky(){
 return <mesh frustumCulled={false} position={[0,0,-90]} renderOrder={-100}>
  <sphereGeometry args={[490,24,14]}/>
  <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} side={T.BackSide} depthWrite={false}/>
 </mesh>;
}
