import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {attachColsurf6NativePatch} from './colsurf6-native-patch';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
import {lunarBodyDatum39,lunarLocalDatum39,lunarDryDatumEnabled39,lunarSignedHeightScene39,
 lunarUnresolvedImpactScale39,surfaceGeologyProfile39,surfaceGeologySettlementBlend39,
 sampleSurfaceGeology39,type SurfaceGeologyInputs39} from './surface-global-geology-39';
const input:SurfaceGeologyInputs39={identity:'HF2R2-dry-test',variant:145632,radiusEarth:.27,gravityMps2:1.6,
 activity01:.05,volcanism01:0,ice01:0,liquid01:0,pressurePa:0,temperatureK:190,style:'ROCKY',moon:true};
const profile=surfaceGeologyProfile39(input)!;
const anchor={x:1,y:0,z:0,footprintAngle:.00015};
const direction=(n:number):[number,number,number]=>[Math.cos(n*anchor.footprintAngle),0,Math.sin(n*anchor.footprintAngle)];
describe('GENESIS 39.3-HF2R2: fine lunar geographic parity',()=>{
 it('does not turn a flat high-altitude site into a false circular crater',()=>{
  const elevation=profile.reliefMeters*.83,sites=[{...anchor,elevationMeters:elevation}];
  const datum=lunarBodyDatum39(profile,sites);
  expect(datum).toBe(elevation);
  for(let n=0;n<=250;n++){
   const d=direction(n),grade=surfaceGeologySettlementBlend39(...d,sites);
   expect(lunarSignedHeightScene39(elevation,lunarLocalDatum39(...d,datum,sites),profile,1)*grade).toBeCloseTo(0,12);
  }
  expect(lunarSignedHeightScene39(elevation-200,datum,profile,1)).toBeLessThan(0);
  expect(lunarSignedHeightScene39(elevation+200,datum,profile,1)).toBeGreaterThan(0);
 });
 it('retains the water reference and does not infer a dry surface from unknown data',()=>{
  expect(lunarDryDatumEnabled39(profile)).toBe(true);
  for(const liquid01 of [.01,.8,null,undefined]){
   const other=surfaceGeologyProfile39({...input,...(liquid01===undefined?{liquid01:null}:{liquid01})})!;
   expect(lunarDryDatumEnabled39(other)).toBe(false);
  }
  expect(lunarDryDatumEnabled39(surfaceGeologyProfile39({...input,moon:false})!)).toBe(false);
 });
 it('bounds local-only impacts independently of region, LOD and body radius',()=>{
  for(const radius of [.01,6.371,250,1737,4000]){
   const maxCell=lunarUnresolvedImpactScale39(radius);
   // secondary: 2 * .33 * 1.20; fossil: 2 * .305 * 1.30
   expect(.793*maxCell/radius).toBeLessThan(2*Math.PI/1024);
  }
 });
 it('shares a smooth datum across confirmed sites without modifying the natural catalogue',()=>{
  const sites=[{...anchor,elevationMeters:1000},{x:0,y:0,z:1,footprintAngle:.00015,elevationMeters:1800}];
  const datum=lunarBodyDatum39(profile,sites),reversed=[...sites].reverse();
  expect(datum).toBe(1400);expect(lunarBodyDatum39(profile,reversed)).toBe(datum);
  expect(lunarLocalDatum39(1,0,0,datum,sites)).toBe(1000);
  expect(lunarLocalDatum39(0,0,1,datum,sites)).toBe(1800);
  expect(lunarLocalDatum39(0,1,0,datum,sites)).toBe(datum);
  for(let n=0;n<=250;n++){
   const d=direction(n);
   expect(lunarLocalDatum39(...d,datum,sites)).toBeCloseTo(lunarLocalDatum39(...d,datum,reversed),10);
   expect(lunarLocalDatum39(...d,datum,sites)).toBeCloseTo(lunarLocalDatum39(...(d.map(v=>v*3) as [number,number,number]),datum,sites),10);
  }
 });
 it('uses the same body-fixed ground outside the built footprint in colony and region modes',()=>{
  const env:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',iceCoverage01:0,baseColorHex:'#a19b90',
   temperatureKelvin:190,pressurePascal:0,function:'RECONSTRUCTION',globalGeology39:profile,
   globalGeologySettlements39:[anchor]};
  const root=new THREE.Group(),site=new THREE.Group();
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),new THREE.MeshStandardMaterial());
  site.position.set(1,0,0);site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(1,0,0));
  root.add(mesh,site);root.updateMatrixWorld(true);
  const natural=attachColsurf6NativePatch(mesh,site,.00015,1,781,env,true,true);
  const colony=attachColsurf6NativePatch(mesh,site,.00015,1,123,env,false,true);
  try{
   expect(natural).not.toBeNull();expect(colony).not.toBeNull();
   // The support-only near rings extend to 115 footprints. Outside the
   // preserved built support mask, both modes must return the same surface.
   for(const r of [56,65,80,100])for(let a=0;a<8;a++){
    const x=r*.00015*Math.cos(a*Math.PI/4),z=r*.00015*Math.sin(a*Math.PI/4);
    const n=natural!.sampleSurfaceAt(x,z),c=colony!.sampleSurfaceAt(x,z);
    expect(n).not.toBeNull();expect(c).not.toBeNull();
    expect(n!.height).toBeCloseTo(c!.height,8);
   }
   const ground=colony!.sampleSurfaceAt(0,0);expect(ground).not.toBeNull();
   expect(Math.abs(ground!.height)).toBeLessThan(.00015*.1);
   expect(sampleSurfaceGeology39(profile,1,0,0)).toEqual(sampleSurfaceGeology39(profile,2,0,0));
  }finally{natural?.dispose();colony?.dispose();mesh.geometry.dispose();mesh.material.dispose();}
 },15_000);
});
