import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {aerialEnvelopeFromMeshes39,aerialWorldClearance39} from './surface-aerial-envelope-three-39';
import {aerialPose39,aerialNear39} from './surface-aerial-camera-39';
describe('39.3-HF1 — actual Three.js geometry in the local reference frame',()=>{
 it('retains the indexed water/terrain envelope under spin, tilt and nonuniform ancestor scale',()=>{
  const body=new THREE.Group(),site=new THREE.Group();body.add(site);
  body.scale.set(1.2,.7,1.4);body.rotation.set(.7,-1.2,.8);site.rotation.set(.4,.6,-.2);site.position.set(.03,.85,-.12);
  const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-1,1,0,-1,0,0,1,0,99,0],3)).setIndex([0,1,2]);
  const ground=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial());site.add(ground);
  const water=new THREE.Mesh(geometry.clone(),new THREE.MeshBasicMaterial());water.position.y=.2;site.add(water);
  try{
   body.updateMatrixWorld(true);
   const envelope=aerialEnvelopeFromMeshes39(site,[ground,water]);
   expect(envelope.maximumY).toBeCloseTo(.2,12);
   const pose=aerialPose39({x:0,y:.2,z:0},.00015,1,.002,0,.3,envelope.upperAt,envelope.maximumY);
   const clearance=aerialWorldClearance39(site,pose.clearance);
   const camera=new THREE.PerspectiveCamera(54,2.2,aerialNear39(.001,clearance,54,2.2),20);
   camera.position.copy(site.localToWorld(new THREE.Vector3(pose.eye.x,pose.eye.y,pose.eye.z)));
   camera.up.set(0,1,0).transformDirection(site.matrixWorld);camera.lookAt(site.localToWorld(new THREE.Vector3(0,.2,0)));camera.updateMatrixWorld(true);
   for(const x of [-1,1])for(const y of [-1,1]){
    const corner=site.worldToLocal(new THREE.Vector3(x,y,-1).unproject(camera));
    expect(corner.y).toBeGreaterThan(.2);
   }
   body.rotation.set(-.3,1.8,-1.1);body.updateMatrixWorld(true);
   const second=aerialEnvelopeFromMeshes39(site,[ground,water]);
   expect(second.upperAt(0,0,.01)).toBeCloseTo(envelope.upperAt(0,0,.01),12);
  }finally{geometry.dispose();water.geometry.dispose();ground.material.dispose();water.material.dispose();}
 });
});
