import * as THREE from 'three';
import { projectDysonShipMarker, type DysonShipMarker } from './system-scene-dyson-ship-markers';

describe('DYSON.3 — localizadores de naves',()=>{
  it('projects both travelling and docked ships, following the scene and camera transforms',()=>{
    const root=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,2,.1,1000);
    camera.position.set(6,4,30);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
    const marker:DysonShipMarker={x:2,y:1,z:0,visible:true,docked:false};
    const width=1440,height=720;
    for(const docked of [false,true]){
      marker.docked=docked;
      for(const x of [0,5,-4]){
        root.position.x=x;root.rotation.y=x*.07;root.updateWorldMatrix(true,false);
        const expected=root.localToWorld(new THREE.Vector3(marker.x,marker.y,marker.z)).project(camera);
        const actual=projectDysonShipMarker(marker,root.matrixWorld.elements,camera.matrixWorldInverse.elements,camera.projectionMatrix.elements,width,height)!;
        expect(actual.x).toBeCloseTo((expected.x+1)*width/2,8);
        expect(actual.y).toBeCloseTo((1-expected.y)*height/2,8);
        expect(actual.docked).toBe(docked);
      }
    }
  });
  it('rejects hidden routes, non-finite coordinates and points outside the view',()=>{
    const identity=new THREE.Matrix4().elements,camera=new THREE.PerspectiveCamera(60,1,.1,100);
    const marker:DysonShipMarker={x:0,y:0,z:-10,visible:true,docked:false};
    const project=(m:DysonShipMarker,w=390,h=844)=>projectDysonShipMarker(m,identity,identity,camera.projectionMatrix.elements,w,h);
    expect(project(marker)).toEqual({x:195,y:422,docked:false});
    for(const m of [{...marker,visible:false},{...marker,z:10},{...marker,z:-.01},{...marker,z:-101},{...marker,x:100},{...marker,y:100},{...marker,x:NaN}])expect(project(m)).toBeNull();
    expect(project(marker,0)).toBeNull();expect(project(marker,390,0)).toBeNull();
  });
});

it('HF9: keeps partial markers visible and pickable until the whole locator leaves the canvas',()=>{
  const identity=new THREE.Matrix4().elements,camera=new THREE.PerspectiveCamera(60,1,.1,100);
  const edge=10*Math.tan(Math.PI/6),width=1000,height=1000;
  const marker:DysonShipMarker={x:edge*1.01,y:0,z:-10,visible:true,docked:false};
  expect(projectDysonShipMarker(marker,identity,identity,camera.projectionMatrix.elements,width,height)).toBeNull();
  expect(projectDysonShipMarker(marker,identity,identity,camera.projectionMatrix.elements,width,height,12)?.x).toBeCloseTo(1005,5);
  expect(projectDysonShipMarker({...marker,x:edge*1.1},identity,identity,camera.projectionMatrix.elements,width,height,12)).toBeNull();
});
