import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import {
 colsurfN2ClampPitch,colsurfN2WrapYaw,colsurfN2LocalForward,
 colsurfN2LookAngles,colsurfN2SafeEyeHeight,
} from './colsurf-n2-free-camera';

describe('GENESIS COLSURF.N2 · mirada libre y protección geológica',()=>{
 it('360° horizontal: vuelta completa retorna al mismo rumbo',()=>{
   const first=colsurfN2LocalForward(.37,.12);
   const last=colsurfN2LocalForward(.37+Math.PI*2,.12);
   expect(first.distanceTo(last)).toBeLessThan(1e-12);
   expect(colsurfN2WrapYaw(12*Math.PI+.37)).toBeCloseTo(.37,10);
 });
 it('el cenit y el nadir son alcanzables sin singularidades',()=>{
   const zenith=colsurfN2LocalForward(.7,Math.PI/2);
   const nadir=colsurfN2LocalForward(.7,-Math.PI/2);
   expect(zenith.y).toBeGreaterThan(.99999999);
   expect(nadir.y).toBeLessThan(-.99999999);
   expect(colsurfN2ClampPitch(Math.PI)).toBeLessThan(Math.PI/2);
 });
 it('permite mirar exactamente en sentido opuesto al asentamiento',()=>{
   const north=colsurfN2LocalForward(0,0);
   const south=colsurfN2LocalForward(Math.PI,0);
   expect(north.dot(south)).toBeCloseTo(-1,12);
 });
 it('los ángulos se reconstruyen desde una dirección local',()=>{
   const forward=colsurfN2LocalForward(-1.53,.44);
   const angles=colsurfN2LookAngles(forward);
   expect(colsurfN2LocalForward(angles.yaw,angles.pitch).distanceTo(forward)).toBeLessThan(1e-12);
 });
 it('un cambio del marco planetario rota la mirada pero no su rumbo local',()=>{
   const local=colsurfN2LocalForward(.3,.5);
   const spin=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),1.2);
   const world=local.clone().applyQuaternion(spin);
   expect(world.clone().applyQuaternion(spin.clone().invert()).distanceTo(local)).toBeLessThan(1e-12);
 });
 it('muestrea el globo real y mantiene una cota válida tras girar el anfitrión',()=>{
   const root=new THREE.Group();
   const surface=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),
     new THREE.MeshStandardMaterial({color:0x868f9d}));
   const site=new THREE.Group();site.position.set(0,1,0);
   root.add(surface,site);root.updateMatrixWorld(true);
   const terrain=attachColvis3NativeTerrainT7i(surface,site,1918,true,.0002,1)!;
   const originalGround=terrain.sampleGroundAt(0,0);
   expect(originalGround).not.toBeNull();
   const safe=colsurfN2SafeEyeHeight(originalGround!, .0002)!;
   expect(safe).toBeGreaterThan(originalGround!);
   root.rotation.set(.18,.82,-.23);root.updateMatrixWorld(true);
   const rotatedGround=terrain.sampleGroundAt(0,0);
   expect(rotatedGround).not.toBeNull();
   expect(rotatedGround).toBeCloseTo(originalGround!,5);
   terrain.dispose();surface.geometry.dispose();(surface.material as THREE.Material).dispose();
 });
 it('la altura siempre supera el triángulo renderizado con margen físico',()=>{
   expect(colsurfN2SafeEyeHeight(.032,.004)).toBeCloseTo(.0394,12);
   expect(colsurfN2SafeEyeHeight(-.023,.004)).toBeGreaterThan(-.023);
   expect(colsurfN2SafeEyeHeight(Number.NaN,.004)).toBeNull();
   expect(colsurfN2SafeEyeHeight(.1,0)).toBeNull();
 });
});
