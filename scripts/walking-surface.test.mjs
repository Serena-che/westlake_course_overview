import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {walkingSurface} from '../src/walkingSurface.ts';

test('shoes rest on raised paving and use the current floor on stacked walkways',()=>{
 const model=new T.Group(),slabs=new T.Group();
 slabs.position.set(-8,0,13);slabs.rotation.y=.7;model.add(slabs);
 for(const y of [.10,4.03]){
  const mesh=new T.Mesh(new T.BoxGeometry(2,.10,2));
  mesh.position.y=y-.05;slabs.add(mesh);
 }
 const ground=walkingSurface(model);
 assert.ok(Math.abs(ground(-8,13,0)-.10)<1e-5);
 assert.ok(Math.abs(ground(-8,13,4)-4.03)<1e-5);
 assert.equal(ground(-5,13,0),0);
});
