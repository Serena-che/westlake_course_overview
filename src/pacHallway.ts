import {tools,plane} from './model';
import {lobbyHalfLength} from './interiorLayout';
import {lettering} from './campus';

export function pacHallway(){
 const {box,group,finish}=tools();
 box(0,-.09,0,7.6,.18,2*lobbyHalfLength,'#c6bfae',0,'concrete');
 box(0,3.85,0,7.65,.17,2*lobbyHalfLength,'#dbd9ce',0,'acoustic');
 for(const s of [-1,1]){
  box(s*3.82,1.92,0,.16,3.84,2*lobbyHalfLength,'#ddd5c6',0,'masonry');
  box(0,1.92,s*lobbyHalfLength,7.74,3.84,.16,'#d9d0be',0,'masonry');
  box(s*3.72,.17,0,.055,.32,2*lobbyHalfLength,'#6e7777');
  box(s*2.87,.016,0,.07,.025,2*lobbyHalfLength-.01,'#944353');
 }
 for(let z=1-lobbyHalfLength;z<lobbyHalfLength;z+=1.5){
  box(0,.011,z,7.57,.012,.012,'#aa9f8c');
  box(0,3.754,z,7.55,.015,.026,'#a8a99e');
 }
 for(let z=2-lobbyHalfLength;z<lobbyHalfLength;z+=4){
  box(0,3.66,z,1.95,.12,.52,'#87918d',0,'metal');
  box(0,3.58,z,1.82,.05,.42,'#fff4ce');
 }
 for(const [i,z] of [-16.5,.5,4.5].entries()){
  box(-3.64,1.63,z,.11,1.40,1.20,'#8b7157',0,'timber');
  const poster=plane(group,lettering(['THEATRE','MUSIC','DANCE'][i],'PERFORMING ARTS'),1.07,1.27,-3.56,1.63,z,false);
  poster.rotation.y=Math.PI/2;
 }
 const sign=plane(group,lettering('AUDITORIUM  →','ACADEMIC HALL STRAIGHT AHEAD'),2.64,.55,0,2.97,14.5,false);
 for(const x of [-.98,.98])box(x,3.49,sign.position.z,.022,.49,.022,'#727a79',0,'metal');
 return finish();
}
