import * as T from 'three';
import {classroomSize} from './interiorLayout';
import {painted,plane,tools} from './model';

type Chart={
 title:string;caption:string;color:string;reference:string;
 rows:[string,string][];diagram:(c:CanvasRenderingContext2D)=>void;
};

function axes(c:CanvasRenderingContext2D,plot:(x:number)=>number){
 c.save();c.translate(256,295);
 c.strokeStyle='#d3dad7';c.lineWidth=1;
 for(let i=-5;i<=5;i++){
  c.beginPath();c.moveTo(i*34,-145);c.lineTo(i*34,145);c.stroke();
  c.beginPath();c.moveTo(-170,i*28);c.lineTo(170,i*28);c.stroke();
 }
 c.strokeStyle='#293c45';c.lineWidth=3;
 c.beginPath();c.moveTo(-181,0);c.lineTo(181,0);c.moveTo(0,-155);c.lineTo(0,155);c.stroke();
 c.strokeStyle='#a54243';c.lineWidth=6;c.beginPath();
 for(let i=-160;i<=160;i++)c.lineTo(i,-plot(i/34)*28);
 c.stroke();c.restore();
}
function polygon(c:CanvasRenderingContext2D,points:number[][],fill:string){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();
 c.fillStyle=fill;c.fill();c.strokeStyle='#304c50';c.lineWidth=4;c.stroke();
}
function label(c:CanvasRenderingContext2D,text:string,x:number,y:number,size=24){
 c.fillStyle='#293c45';c.font=size+'px sans-serif';c.fillText(text,x,y,438);
}

function codeCard(c:CanvasRenderingContext2D,lines:string[]){
 c.fillStyle='#192f43';c.beginPath();c.roundRect(35,158,442,275,16);c.fill();
 for(const [i,line] of lines.entries()){
  c.font='22px monospace';
  c.fillStyle=i===0?'#a3d3f2':'#f1e3b5';
  c.fillText(line,59,215+i*45,394);
 }
}

const charts:Record<string,Chart>={
 apcsa:{title:'Java loop trace',caption:'The loop prints 0, 1, and 2.',color:'#284d76',reference:'Java building blocks',
  rows:[['Variables','Store a value with a declared type'],['Arrays','The first element is at index 0'],['Objects','A constructor initializes an instance']],
  diagram:c=>codeCard(c,['for (int i = 0; i < 3; i++) {','  System.out.println(i);','}','Output: 0, 1, 2'])},
 apcsp:{title:'Binary place values',caption:'1010 in binary is 10 in decimal.',color:'#2c6662',reference:'Computational thinking',
  rows:[['Decomposition','Break a large problem into smaller parts'],['Abstraction','Keep details that matter for the task'],['Algorithms','Write an ordered set of steps']],
  diagram:c=>codeCard(c,['Place:  8   4   2   1','Bit:    1   0   1   0','Sum:    8 + 2 = 10'])},
 cs2:{title:'Stacks and queues',caption:'The order of removal depends on the structure.',color:'#424d79',reference:'Data structures',
  rows:[['Stack','Last in, first out'],['Queue','First in, first out'],['Map','Retrieve a value by its key']],
  diagram:c=>codeCard(c,['Add A, then B, then C.','Stack removes:  C B A','Queue removes:  A B C'])},
 cs3:{title:'Program structure',caption:'Test the rules separately from the display.',color:'#3d5b5d',reference:'Building larger programs',
  rows:[['State','Track the data that can change'],['Logic','Decide when and how to update it'],['Rendering','Draw the current state on screen']],
  diagram:c=>codeCard(c,['1. Read player input','2. Update game state','3. Draw the new frame'])},
 csStudy:{title:'The prototype cycle',caption:'Use each test to guide the next revision.',color:'#594a77',reference:'Project checkpoints',
  rows:[['Scope','Define one outcome you can test'],['Prototype','Build the smallest working version'],['Evaluate','Observe a user and record what happens']],
  diagram:c=>codeCard(c,['Plan → Build → Test','               ↓','       Revise ← Feedback'])},
 apCyber:{title:'The CIA triad',caption:'Three goals for protecting information.',color:'#674656',reference:'Defensive security',
  rows:[['Confidentiality','Limit who can see sensitive data'],['Integrity','Protect data from unauthorized changes'],['Availability','Keep systems accessible when needed']],
  diagram:c=>codeCard(c,['C  Confidentiality','I  Integrity','A  Availability'])},
 math:{title:'Lines & slope',caption:'y = ½x + 1',color:'#244c70',reference:'Linear equations',
  rows:[['Slope','m = change in y ÷ change in x'],['Intercept','b is the value of y when x = 0'],['Slope-intercept form','y = mx + b']],
  diagram:c=>axes(c,x=>.5*x+1)},
 algebra2:{title:'Quadratic functions',caption:'y = ½x² − 3',color:'#604779',reference:'Reading a parabola',
  rows:[['Vertex','The turning point of the graph'],['Axis of symmetry','A vertical line through the vertex'],['Roots','The x-values where the graph meets y = 0']],
  diagram:c=>axes(c,x=>.5*x*x-3)},
 geometry:{title:'Similar triangles',caption:'Side lengths scale. Angles stay equal.',color:'#305b66',reference:'Triangle relationships',
  rows:[['Angle sum','180° in any Euclidean triangle'],['Right triangles','a² + b² = c²'],['Area scale factor','Multiply area by the square of the length factor']],
  diagram:c=>{polygon(c,[[72,388],[284,388],[72,176]],'#97ceca');polygon(c,[[315,388],[435,388],[315,268]],'#dfb394');label(c,'45°',207,371);label(c,'45°',378,371);}},
 precalculus:{title:'The unit circle',caption:'(cos θ, sin θ) gives the endpoint.',color:'#383e79',reference:'Trigonometry',
  rows:[['Coordinates','cos θ is x and sin θ is y'],['Radians','One full rotation equals 2π radians'],['Sine and cosine','Both repeat every 2π']],
  diagram:c=>{c.beginPath();c.arc(256,294,132,0,Math.PI*2);c.strokeStyle='#47727d';c.lineWidth=4;c.stroke();
   c.beginPath();c.moveTo(94,294);c.lineTo(418,294);c.moveTo(256,142);c.lineTo(256,446);c.stroke();
   c.beginPath();c.moveTo(256,294);c.lineTo(349,201);c.strokeStyle='#a54243';c.stroke();label(c,'θ',289,284);label(c,'(1, 0)',390,319);}},
 science:{title:'Plant cell structure',caption:'Compare the labeled structures under a microscope.',color:'#316448',reference:'Microscope bench',
  rows:[['Start low','Use the lowest-power objective first'],['Center the sample','Position the specimen over the light'],['Refine focus','Use the fine-focus knob on higher power']],
  diagram:c=>{c.beginPath();c.roundRect(69,163,375,260,48);c.fillStyle='#a2be8a';c.fill();c.strokeStyle='#406745';c.lineWidth=9;c.stroke();
   for(const [x,y] of [[120,245],[159,347],[185,222],[282,200],[333,343],[392,298]]){c.beginPath();c.ellipse(x,y,19,11,-.4,0,Math.PI*2);c.fillStyle='#55843c';c.fill();}
   c.beginPath();c.ellipse(249,285,53,41,0,0,Math.PI*2);c.fillStyle='#8b7494';c.fill();label(c,'Nucleus',208,293);label(c,'Cell wall',74,155);}},
 english:{title:'Close reading',caption:'Support interpretations with details from the text.',color:'#743c4b',reference:'From draft to revision',
  rows:[['Claim','State what you think the passage suggests'],['Evidence','Choose a detail or short quotation'],['Reasoning','Explain how the evidence supports the claim']],
  diagram:c=>{polygon(c,[[75,187],[247,210],[247,416],[75,393]],'#f1d6a0');polygon(c,[[247,210],[437,185],[437,392],[247,416]],'#f8e1b5');
   label(c,'Detail',103,256);label(c,'Inference',278,254);
   for(let i=0;i<5;i++){c.fillStyle=i===2?'#9a494f':'#aca58e';c.fillRect(103,282+i*19,111,4);c.fillRect(278,282+i*19,117,4);}}},
 humanGeography:{title:'Migration flows',caption:'Example network. Wider arrows mean more people.',color:'#31625d',reference:'Reading thematic maps',
  rows:[['Flow maps','Show movements between places'],['Choropleth maps','Shade areas by a rate or percentage'],['Population density','Divide population by land area']],
  diagram:c=>{polygon(c,[[70,220],[181,168],[272,190],[309,146],[439,201],[403,304],[427,394],[317,418],[205,364],[111,382]],'#a6c7a6');
   for(const [x,y,weight] of [[138,254,7],[207,357,11],[367,220,15]]){const endX=x+(274-x)*.83,endY=y+(281-y)*.83,angle=Math.atan2(endY-y,endX-x);c.strokeStyle='#965149';c.lineWidth=weight;c.beginPath();c.moveTo(x,y);c.lineTo(endX,endY);c.stroke();
    c.save();c.translate(endX,endY);c.rotate(angle);polygon(c,[[0,-10],[17,0],[0,10]],'#965149');c.restore();}}},
 chinese:{title:'Mandarin tones',caption:'Follow the pitch contour as you say each syllable.',color:'#983e39',reference:'Everyday Mandarin',
  rows:[['你好  nǐ hǎo','Hello'],['谢谢  xièxie','Thank you'],['再见  zàijiàn','Goodbye']],
  diagram:c=>{const paths=[[[165,198],[419,198]],[[165,276],[419,228]],[[165,319],[283,347],[419,295]],[[165,362],[419,421]]];
   paths.forEach((points,i)=>{label(c,['mā','má','mǎ','mà'][i],73,points[0][1]+7,32);c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.strokeStyle=['#38718a','#518053','#927034','#a64749'][i];c.lineWidth=7;c.stroke();});}},
};

export function classroomDecor(room:string,course:string){
 const chart=charts[course];
 if(!chart)return null;
 const k=tools();
 const [width,depth]=classroomSize(room);
 const wall=.19-depth/2;
 k.group.name='classroom-decor-'+course;
 function poster(title:string,x:number,y:number,z:number,rotation:number,w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void){
  const frame=new T.Group();frame.position.set(x,y,z);frame.rotation.y=rotation;
  const texture=painted(512,576,c=>{
   c.fillStyle='#f4efdd';c.fillRect(0,0,512,576);
   c.fillStyle=chart.color;c.fillRect(0,0,512,111);
   c.fillStyle='#fff8ea';c.font='bold 42px sans-serif';c.fillText(title,36,70,440);
   c.strokeStyle=chart.color;c.lineWidth=6;c.strokeRect(3,3,506,570);
   draw(c);
  });
  const panel=plane(frame,texture,w,h,0,0,0,false);
  panel.name=title;
  k.group.add(frame);
 }
 poster(chart.title,width*.375,2.46,wall,0,1.56,1.76,c=>{chart.diagram(c);label(c,chart.caption,36,518,24);});
 poster(chart.reference,.18-width/2,2.54,-1.62,Math.PI/2,2.15,2.23,c=>{
  chart.rows.forEach(([title,description],i)=>{const y=178+i*121;label(c,title,38,y,31);label(c,description,38,y+48,24);});
 });
 k.box(width*.375,2.46,wall-.038,1.62,1.82,.045,chart.color);
 k.box(.15-width/2,2.54,-1.62,.045,2.29,2.21,chart.color);

 if(room==='csLab'){
  poster('Debugging checklist',width/2-.15,2.48,-.8,-Math.PI/2,1.8,1.98,c=>{
   const steps=['Reproduce the issue','Inspect the inputs and state','Test one change at a time','Rerun the original test'];
   steps.forEach((step,i)=>{
    const y=188+i*96;
    c.strokeStyle=chart.color;c.lineWidth=4;c.strokeRect(41,y-25,24,24);
    label(c,step,88,y,28);
   });
  });
 }
 if(course==='chinese'){
  const posters=[
   {title:'Welcome · 欢迎',x:-width*.39,y:2.45,z:wall,rotation:0,w:1.22,h:1.78,
    rows:[['你好','nǐ hǎo','Hello'],['早上好','zǎoshang hǎo','Good morning'],['再见','zàijiàn','Goodbye']]},
   {title:'Numbers · 数字',x:width/2-.14,y:2.42,z:-.95,rotation:-Math.PI/2,w:1.47,h:1.86,
    rows:[['一 二 三','yī · èr · sān','one · two · three'],['四 五 六','sì · wǔ · liù','four · five · six'],['七 八 九 十','qī · bā · jiǔ · shí','seven · eight · nine · ten']]},
   {title:'In class · 课堂',x:width/2-.14,y:2.42,z:1.13,rotation:-Math.PI/2,w:1.47,h:1.86,
    rows:[['请再说一遍','qǐng zài shuō yí biàn','Please say it again'],['我明白了','wǒ míngbai le','I understand now'],['我有一个问题','wǒ yǒu yí ge wèntí','I have a question']]},
  ];
  for(const {title,x,y,z,rotation,w,h,rows} of posters){
   poster(title,x,y,z,rotation,w,h,c=>{
    for(const [i,[characters,pinyin,meaning]] of rows.entries()){
     const baseline=189+i*140;
     c.fillStyle='#983e39';
     c.font='bold 47px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
     c.fillText(characters,42,baseline,428);
     label(c,pinyin,43,baseline+40,28);
     label(c,meaning,43,baseline+73,24);
     if(i<rows.length-1){c.fillStyle='#dcc9a9';c.fillRect(42,baseline+91,428,2);}
    }
   });
  }
 }

 if(room==='science'){
  const x=width/2-.40;
  k.box(x,1.18,-2,.68,.12,2.75,'#354c4f',0,'concrete');
  k.box(x,.57,-2,.64,1.08,2.66,'#c1bba7');
  for(const z of [-2.94,-2.15,-1.37]){
   k.box(x-.335,.64,z,.035,.77,.69,'#d8d1bd');
   k.box(x-.36,.86,z,.04,.034,.23,'#676d67',0,'metal');
  }
  k.rounded(x,1.252,-2.94,.43,.035,.58,.015,'#637c78');
  k.rod(new T.Vector3(x+.19,1.23,-2.94),new T.Vector3(x+.19,1.61,-2.94),.023,.019,'#a1aeb0','metal');
  k.rod(new T.Vector3(x+.19,1.61,-2.94),new T.Vector3(x-.018,1.61,-2.94),.019,.018,'#a1aeb0','metal');
  k.box(x,1.34,-2.05,.40,.17,.54,'#a77c56',0,'timber');
  for(let i=0;i<5;i++){
   const z=-2.23+i*.09;
   k.cyl(x,1.48,z,.026,.026,.29,'#a3cbd0',16,'glass');
   k.cyl(x,1.40,z,.018,.018,.10,['#9774a1','#739f78','#76a6bc'][i%3],12,'glass');
  }
  for(const z of [-1.55,-1.26,-.97]){
   k.shape(new T.CylinderGeometry(.035,.082,.16,20),x,1.318,z,'#8db5ba',[1,1,1],0,'glass');
   k.cyl(x,1.425,z,.036,.036,.058,'#b3d2d5',16,'glass');
  }
 }else if(room==='math'){
  const x=-width/2+.16;
  k.box(x,1.10,-1.62,.14,.07,2.15,'#808b94',0,'metal');
  for(const [i,color] of ['#315784','#a34350','#42685d'].entries())k.box(x,1.15,-1.2+i*.18,.04,.044,.14,color);
  k.box(x,1.52,1.35,.08,.09,1.25,'#b3955d',0,'timber');
  for(let i=0;i<13;i++)k.box(x+.045,1.552,.8+i*.09,.01,.025,.008,'#473a27');
 }
 return k.finish();
}
