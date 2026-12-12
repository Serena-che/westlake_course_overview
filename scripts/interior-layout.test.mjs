import assert from 'node:assert/strict';
import test from 'node:test';
import {footprints,roomFrame,toBuilding,hallEnd,hallHalf,classroomBays,classroomIds,gymBay,peBay,lobbyBay,lobbyHalfLength,auditoriumBay,rehearsalBays} from '../src/interiorLayout.ts';

const pieces=[];
function rectangle(room,x1,z1,x2,z2){
 const corners=[[x1,z1],[x1,z2],[x2,z1],[x2,z2]].map(p=>toBuilding(roomFrame(room),p));
 const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1]);
 pieces.push({room,x1:Math.min(...xs),x2:Math.max(...xs),z1:Math.min(...zs),z2:Math.max(...zs)});
}
for(const [room,[w,d]] of Object.entries(footprints))rectangle(room,-w/2,-d/2,w/2,d/2);
for(const hall of ['corridor','ninth']){
 rectangle(hall,-hallHalf,-16,hallHalf,hall==='corridor'?hallEnd:10);
 rectangle(hall,-6,-26,6,-16);
 rectangle(hall,hallHalf,-4,8.6,7);
}
test('room interiors, learning annexes and stairwells never occupy the same floor area',()=>{
 for(const [i,a] of pieces.entries())for(const b of pieces.slice(i+1)){
  const w=Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1);
  const d=Math.min(a.z2,b.z2)-Math.max(a.z1,b.z1);
  assert.ok(w<1e-8||d<1e-8,`${a.room} overlaps ${b.room} by ${w} × ${d} m`);
 }
});
test('the two sides of each interior doorway meet at one building-space point and elevation',()=>{
 function aligned(a,ap,b,bp,level=0){
  const p=toBuilding(roomFrame(a),ap),q=toBuilding(roomFrame(b),bp);
  assert.ok(Math.hypot(p[0]-q[0],p[1]-q[1])<1e-8,`${a} to ${b}`);
  assert.equal(roomFrame(a).y,roomFrame(b).y+level);
 }
 for(const id of classroomIds)aligned('corridor',[-hallHalf,classroomBays[id]],id,[1.85,footprints[id][1]/2]);
 for(const [id,z] of [['gym',gymBay],['pe',peBay]])aligned('corridor',[hallHalf,z],id,[-footprints[id][0]/2,6.3]);
 aligned('corridor',[hallHalf,lobbyBay],'pacLobby',[0,-lobbyHalfLength]);
 for(const id of ['band','choir'])aligned('pacLobby',[-hallHalf,rehearsalBays[id]],id,[0,footprints[id][1]/2]);
 aligned('pacLobby',[hallHalf,auditoriumBay],'pac',[4.32,footprints.pac[1]/2],2.14);
 aligned('corridor',[0,hallEnd],'ninth',[-hallHalf,-7]);
});
