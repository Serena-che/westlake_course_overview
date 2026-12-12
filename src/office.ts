import {tools} from './model';
import {footprints} from './interiorLayout';

export function tourOffice(){
 const {box,cyl,finish,rounded}=tools(),[width,depth]=footprints.office;
 box(0,-.09,0,width,.18,depth,'#c8bdac',0,'concrete');
 box(0,3.36,0,width,.18,depth,'#e2ddd2',0,'acoustic');
 for(const side of [-1,1]){
  box(side*width/2,1.65,0,.16,3.3,depth,'#d7ccba');
  box(0,1.65,side*depth/2,width,3.3,.16,'#ded5c7');
  box(side*width*.26,3.23,0,1.26,.09,.49,'#fff6db');
 }
 rounded(0,.81,-.82,2.25,.11,1.04,.035,'#a57b54','timber');
 for(const x of [-.95,.95])box(x,.39,-.82,.22,.77,.86,'#665b51',0,'timber');
 box(-.47,1.19,-.92,.61,.37,.055,'#303e46');box(-.47,.96,-.92,.08,.18,.08,'#797b77');
 for(const [x,z,dir] of [[0,-1.73,-1],[-.58,.49,1],[.63,.49,1]]){
  rounded(x,.47,z,.53,.10,.5,.04,'#536d70','textile');
  rounded(x,.77,z+dir*.22,.52,.56,.085,.045,'#597777','textile');
  for(const a of [-.2,.2])for(const b of [-.18,.18])cyl(x+a,.22,z+b,.025,.025,.44,'#878984',8,'metal');
 }
 for(const y of [.3,.73,1.16,1.59])box(.41-width/2,y,-1.1,.53,.06,2.61,'#90765b',0,'timber');
 for(let i=0;i<17;i++)box(.41-width/2,.94,-2.25+i*.13,.38,.33,.10,['#785c50','#476478','#718268'][i%3],0,'fabric');
 return finish();
}
