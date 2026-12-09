import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {buildSystemSceneMoonPresentationV1} from '../system/system-scene-moon-presentation';
import {buildMoonSurfaceMorphologyD,sampleMoonTerrainD} from '../system/system-scene-moon-geomorphology';
import {createLunarOrbitalSampler39} from './surface-lunar-orbital-39';
import {sampleSurfaceGeology39,surfaceGeologyProfile39,surfaceGeologyVisualGain39,lunarPrimaryImpactProfile39,lunarSphereTop39,lunarFossilImpact39,geologyHeightScene39} from '../infrastructure/surface-global-geology-39';
import {attachColsurf6NativePatch} from '../infrastructure/colsurf6-native-patch';
import type {Colsurf3Environment} from '../infrastructure/colsurf3-colonial-geology';
function moonFixture(){return buildSystemSceneMoonPresentationV1({
 moonIdentity:'HF2-real-catalogue',hostPlanetType:'TERRESTRIAL',radiusEarth:.27,massEarth:.012,
 meanDensityGramsPerCubicCentimeter:3.2,surfaceGravityEarth:.16,atmosphereRetentionIndex01:0,atmosphereRegime:'NONE',
 atmosphereScenarioPressurePascal:null,atmosphereScenarioSpecies:[],waterInventoryIndex01:.03,inferredIceRichnessIndex01:.02,
 subsurfaceOceanPotentialIndex01:0,surfaceLiquidWaterPotentialIndex01:0,waterRegime:'NONE',estimatedSurfaceTemperatureKelvin:195,
 geologicalActivityIndex01:.02,tidalHeatingIndex01:0,geologyRegime:'INERT',overallHabitabilityIndex01:0,isPotentiallyHabitable:false,
 giantHostSpecialization:false,giantCompositionRegime:'ROCK_RICH',isLargeGiantMoon:false,isTidallyActiveGiantMoon:false,isOceanBearingGiantMoonCandidate:false,
});}
function lunarFixture(){
 const moon=moonFixture(),catalogue=buildMoonSurfaceMorphologyD(moon),sampler=createLunarOrbitalSampler39(moon,1024,512,true);
 const profile=surfaceGeologyProfile39({identity:moon.sourceMoonIdentity,variant:moon.presentationSeedUint32,radiusEarth:moon.sourceRadiusEarth,
 gravityMps2:moon.sourceSurfaceGravityEarth*9.80665,activity01:moon.sourceGeologicalActivityIndex01,volcanism01:moon.presentationVolcanicCoverage01,
 ice01:moon.presentationIceCoverage01,liquid01:moon.presentationLiquidCoverage01,temperatureK:moon.sourceEstimatedSurfaceTemperatureKelvin,pressurePa:0,
 style:moon.surfaceStyle,moon:true,lunarOrbitalSampler39:sampler})!;
 return {moon,catalogue,sampler,profile};
}
describe('GENESIS 39.3-HF2 — lunar geography reconciled with orbital D.3',()=>{
 it('samples the exact existing catalogue in the correct native UV orientation at all resolutions',()=>{
  const {moon,catalogue,sampler,profile}=lunarFixture(),low=createLunarOrbitalSampler39(moon,192,96,true),before=JSON.stringify(catalogue);
  expect(surfaceGeologyVisualGain39(profile)).toBeLessThanOrEqual(1.75);
  for(const impact of catalogue.impactCenters){
   const d=impact.center,s=sampler(-d.x,d.y,d.z),original=sampleMoonTerrainD(d,moon,catalogue);
   expect(s.crater01).toBeCloseTo(original.crater01,9);expect(s.relief01).toBeCloseTo(original.relief01,9);
   expect(s.impactRelief01!).toBeLessThan(0);expect(low(-d.x,d.y,d.z).impactRelief01!).toBeCloseTo(s.impactRelief01!,9);
   expect(sampleSurfaceGeology39(profile,-d.x,d.y,d.z)?.elevationMeters).toBeCloseTo(sampleSurfaceGeology39(profile,-2*d.x,2*d.y,2*d.z)!.elevationMeters,6);
  }
  expect(JSON.stringify(catalogue)).toBe(before);
 });
 it('keeps fresh rims taller than eroded ones and does not create discontinuous impact walls',()=>{
  expect(lunarPrimaryImpactProfile39(1.02,.1,.8,0).rim).toBeGreaterThan(lunarPrimaryImpactProfile39(1.02,.1,.8,1).rim);
  expect(lunarPrimaryImpactProfile39(0,.1,.8,0).bowl).toBeGreaterThan(lunarPrimaryImpactProfile39(0,.1,.8,1).bowl);
  expect(lunarPrimaryImpactProfile39(1.24,.1,.8,0)).toEqual({bowl:0,rim:0,peak:0});
 });
 it('HF2R1 adds rounded fossil relief and bounds the stronger lunar amplification',()=>{
  const {profile}=lunarFixture();
  const gain=surfaceGeologyVisualGain39(profile);
  expect(gain).toBeGreaterThan(1.25);
  expect(gain).toBeLessThanOrEqual(1.75);
  expect(geologyHeightScene39(profile.reliefMeters*1.65,profile,1)*gain).toBeLessThanOrEqual(.0175+1e-12);
  let bowls=0,rims=0;
  for(let i=-4;i<=4;i++){
   for(let j=0;j<=40;j++){
    const x=i+j*.0125,relief=lunarFossilImpact39(x,.01,.02,918273,1);
    expect(relief).toBe(lunarFossilImpact39(x,.01,.02,918273,1));
    if(relief<-.05)bowls++;if(relief>.02)rims++;
   }
   expect(lunarFossilImpact39(i+.5-1e-8,.01,.02,918273,1)).toBeCloseTo(lunarFossilImpact39(i+.5+1e-8,.01,.02,918273,1),8);
  }
  expect(bowls).toBeGreaterThan(0);expect(rims).toBeGreaterThan(0);
  expect(lunarFossilImpact39(0,0,0,918273,0)).toBe(0);
 });
 it('keeps the existing native spherical base contact and reconstructs the same lunar patch for both region seeds',()=>{
  const {moon,profile}=lunarFixture();
  const env:Colsurf3Environment={moon:true,surfaceStyle:moon.surfaceStyle,iceCoverage01:moon.presentationIceCoverage01,
   baseColorHex:moon.presentationBaseColorHex,temperatureKelvin:moon.sourceEstimatedSurfaceTemperatureKelvin,pressurePascal:0,function:'RECONSTRUCTION',globalGeology39:profile};
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,36,24),new THREE.MeshStandardMaterial());
  const site=new THREE.Group(),root=new THREE.Group();site.position.set(1,0,0);site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(1,0,0));root.add(mesh,site);root.updateMatrixWorld(true);
  const a=attachColsurf6NativePatch(mesh,site,.00015,1,15,env,true,true);
  const b=attachColsurf6NativePatch(mesh,site,.00015,1,99,env,true,true);
  try{
   expect(a).not.toBeNull();expect(b).not.toBeNull();
   expect(a!.terrain.geometry.getAttribute('position').array).toEqual(b!.terrain.geometry.getAttribute('position').array);
   const normals=a!.terrain.geometry.getAttribute('normal');for(let i=0;i<normals.count;i+=19){const v=new THREE.Vector3(normals.getX(i),normals.getY(i),normals.getZ(i));expect(v.length()).toBeCloseTo(1,5);}
   const matrix=mesh.matrixWorld.clone().invert().multiply(site.matrixWorld);expect(lunarSphereTop39(matrix.elements,1,0,0)).toBeCloseTo(0,10);
   // HF2R2: the native cut permits negative terrain offsets relative to the
   // shared lunar datum. A real triangle contact is still mandatory.
   expect(Number.isFinite(a!.sampleSurfaceAt(0,0)?.height)).toBe(true);
  }finally{a?.dispose();b?.dispose();mesh.geometry.dispose();mesh.material.dispose();}
 },15_000);
});
