import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {
  attachColsurfN1LocalNight,
  colsurfN1IsDirectionInFrustum,
  colsurfN1SkyDistance,
  colsurfN1SkyPoint,
  type ColsurfN1Source,
} from './colsurf-n1-local-night';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const environment:Colsurf3Environment={moon:false,surfaceStyle:'rocky',
  iceCoverage01:0,baseColorHex:'#957055',pressurePascal:101325,
  temperatureKelvin:280,function:'HABITATION',cloudCoverageFraction01:0};
const star=(x:number,y:number,z:number):ColsurfN1Source=>({
  x,y,z,weight01:1,sourceStarId:'sol-real',physicallyResolved:true,
  sourceStarColorHex:'#ffeac4',angularRadiusRadians:.005,
});
function cameraAt(position:THREE.Vector3):THREE.PerspectiveCamera{
  const camera=new THREE.PerspectiveCamera(50,16/9,.0001,.3);
  camera.position.copy(position);
  camera.lookAt(position.clone().add(new THREE.Vector3(1,0,0)));
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();
  return camera;
}

describe('GENESIS COLSURF.N1R2 · proyección astronómica verificable',()=>{
  it('proyecta las direcciones dentro del far real de la cámara de inspección',()=>{
    const camera=cameraAt(new THREE.Vector3(.1,2,-3));
    const distance=colsurfN1SkyDistance(camera);
    expect(distance).toBeGreaterThan(camera.near);
    expect(distance).toBeLessThan(camera.far);
    const onHorizon=colsurfN1SkyPoint(camera,new THREE.Vector3(1,0,0));
    expect(onHorizon.distanceTo(camera.position)).toBeCloseTo(distance,9);
    expect(colsurfN1IsDirectionInFrustum(camera,new THREE.Vector3(1,0,0))).toBe(true);
    expect(colsurfN1IsDirectionInFrustum(camera,new THREE.Vector3(-1,0,0))).toBe(false);
    expect(colsurfN1IsDirectionInFrustum(camera,new THREE.Vector3(0,1,0))).toBe(false);
  });

  it('los astros carecen de paralaje al desplazar el observador sin rotar su mirada',()=>{
    const first=cameraAt(new THREE.Vector3(0,0,0));
    const second=cameraAt(new THREE.Vector3(7,2,-4));
    const dir=new THREE.Vector3(1,.08,.03).normalize();
    const firstNdc=colsurfN1SkyPoint(first,dir).project(first);
    const secondNdc=colsurfN1SkyPoint(second,dir).project(second);
    expect(firstNdc.x).toBeCloseTo(secondNdc.x,10);
    expect(firstNdc.y).toBeCloseTo(secondNdc.y,10);
    expect(firstNdc.z).toBeCloseTo(secondNdc.z,10);
  });

  it('el sol real, la luna sobre horizonte y las estrellas comparten el mismo cielo proyectado',()=>{
    const scene=new THREE.Scene();
    const site=new THREE.Group();scene.add(site);
    const camera=cameraAt(new THREE.Vector3(0,.035,0));
    const binding=attachColsurfN1LocalNight(scene,site,.0001,701,environment)!;
    // Una estrella exactamente tangente sigue parcialmente visible al invertir la normal.
    const light=star(1,.12,0);
    binding.update(camera,[light],[{
      id:'luna-real',directionWorld:new THREE.Vector3(1,.12,0).normalize(),
      angularRadiusRadians:.006,colorHex:'#c2c2b8',
    }]);
    const sun=scene.getObjectByName('COLSURF.N1R1 disco estelar 0:sol-real') as THREE.Sprite;
    const moon=scene.getObjectByName('COLSURF.N1 luna orbital luna-real') as THREE.Object3D;
    const background=scene.getObjectByName('COLSURF.N1 cielo estelar de reconstrucción') as THREE.Points;
    expect(sun).toBeInstanceOf(THREE.Sprite);
    expect(sun.visible).toBe(true);
    expect(moon).toBeInstanceOf(THREE.Object3D);
    expect(moon.visible).toBe(true);
    expect(colsurfN1IsDirectionInFrustum(camera,new THREE.Vector3(1,0,0))).toBe(true);
    expect(colsurfN1IsDirectionInFrustum(camera,new THREE.Vector3(1,.12,0))).toBe(true);
    expect(sun.position.distanceTo(camera.position)).toBeCloseTo(colsurfN1SkyDistance(camera),6);
    expect(moon.position.distanceTo(camera.position)).toBeCloseTo(colsurfN1SkyDistance(camera),6);
    expect(background.position.distanceTo(camera.position)).toBeLessThan(1e-10);
    expect(background.scale.x).toBeCloseTo(colsurfN1SkyDistance(camera));
    const before=sun.position.clone();
    site.rotation.z=Math.PI;
    binding.update(camera,[light],[{
      id:'luna-real',directionWorld:new THREE.Vector3(1,.12,0).normalize(),
      angularRadiusRadians:.006,colorHex:'#c2c2b8',
    }]);
    expect(sun.visible).toBe(false);
    expect(sun.position.distanceTo(before)).toBeLessThan(1e-10);
    binding.dispose();
    expect(scene.getObjectByName('COLSURF.N1R1 disco estelar 0:sol-real')).toBeUndefined();
  });

  it('no crea soles de respaldo sin identidad física y no altera la cámara',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group();scene.add(site);
    const camera=cameraAt(new THREE.Vector3(.1,.04,0));
    const start=camera.position.clone(),zoom=camera.zoom,near=camera.near,far=camera.far;
    const binding=attachColsurfN1LocalNight(scene,site,.001,11,environment)!;
    binding.update(camera,[{...star(1,0,0),physicallyResolved:false}],[]);
    expect(scene.children.filter(o=>o.name.includes('disco estelar'))).toHaveLength(0);
    expect(camera.position.equals(start)).toBe(true);
    expect(camera.near).toBe(near);
    expect(camera.far).toBe(far);
    expect(camera.zoom).toBe(zoom);
    binding.dispose();
  });
});
