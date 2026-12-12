// A fictional interior, measured in metres. A doorway is a point on a shared
// wall. Each room keeps its own modelling axes within this one building frame.
export type XZ=[number,number];
export type Frame={x:number;z:number;y:number;yaw:number};
const half=Math.PI/2;
export const identity:Frame={x:0,z:0,y:0,yaw:0};
export function toBuilding(f:Frame,[x,z]:XZ):XZ{
 const c=Math.cos(f.yaw),s=Math.sin(f.yaw);
 return [f.x+c*x+s*z,f.z-s*x+c*z];
}
export function toLocal(f:Frame,[x,z]:XZ):XZ{
 const c=Math.cos(f.yaw),s=Math.sin(f.yaw),dx=x-f.x,dz=z-f.z;
 return [c*dx-s*dz,s*dx+c*dz];
}
// Place the specified point of a model onto a building-space wall datum.
function attach(at:XZ,local:XZ,yaw:number,y=0):Frame{
 const f={...identity,yaw,y};
 const [dx,dz]=toBuilding(f,local);
 return {...f,x:at[0]-dx,z:at[1]-dz};
}
export const hallHalf=3.8,lobbyHalfLength=21;
export const footprints={
 csLab:[10.4,9],band:[9.3,9.4],choir:[6,8.2],orchestra:[13,9],commonsHall:[18,12],math:[9.6,9],science:[11.8,10],english:[9.6,9],office:[6,5.4],
 gym:[34,40],pe:[34,40],pac:[42,39],pacLobby:[2*hallHalf,2*lobbyHalfLength],
} satisfies Record<string,XZ>;
export const classroomIds=['math','science','english','office','orchestra','csLab'] as const;
export function classroomSize(room:string):XZ{
 return footprints[classroomIds.find(id=>id===room)??'math'];
}
export function deskColumns(room:string){
 const spacing=classroomSize(room)[0]*.31;
 return [-spacing,0,spacing];
}
export const deskRows=[-1.4,1.3];
const frames:Record<string,Frame>={corridor:identity};
export const classroomBays:Record<string,number>={};
let bayStart=10;
for(const room of classroomIds){
 const [width,depth]=footprints[room];
 const frame=attach([-hallHalf,bayStart+width/2],[0,depth/2],half);
 frames[room]=frame;
 classroomBays[room]=toBuilding(frame,[1.85,depth/2])[1];
 bayStart+=width+1.4;
}
export const gymBay=11+footprints.gym[1]/2+6.3;
export const peBay=gymBay+footprints.gym[1]/2+1.4+footprints.pe[1]/2;
export const hallEnd=peBay-6.3+footprints.pe[1]/2+4;
for(const [room,bay] of [['gym',gymBay],['pe',peBay]] as const)
 frames[room]=attach([hallHalf,bay],[-footprints[room][0]/2,6.3],0);
export const lobbyBay=-10,auditoriumBay=11;
frames.pacLobby=attach([hallHalf,lobbyBay],[0,-lobbyHalfLength],half);
frames.pac=attach(toBuilding(frames.pacLobby,[hallHalf,auditoriumBay]),[4.32,footprints.pac[1]/2],0,-2.14);
export const rehearsalBays={band:-11.4,choir:-3.25} as const;
for(const room of ['band','choir'] as const){
 frames[room]=attach(toBuilding(frames.pacLobby,[-hallHalf,rehearsalBays[room]]),[0,footprints[room][1]/2],Math.PI);
}
frames.commonsHall=attach(toBuilding(frames.pacLobby,[-hallHalf,9]),[0,-6],0);
frames.ninth=attach([0,hallEnd],[-hallHalf,-7],-half);
export function roomFrame(room:string|null){return frames[room??'']??identity;}
export function sharesBuilding(a:string|null,b:string|null){return !!a&&!!b&&a in frames&&b in frames;}
