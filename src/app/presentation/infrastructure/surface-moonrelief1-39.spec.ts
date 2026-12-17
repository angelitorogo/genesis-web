import {describe,it,expect} from 'vitest';
import {moonRelief1Shape39,moonRelief1Tint39} from './surface-moonrelief1-39';
import {lunarPrimaryImpactProfile39,sampleSurfaceGeology39,surfaceGeologyProfile39,surfaceGeologyVisualGain39} from './surface-global-geology-39';
import {createLunarOrbitalSampler39} from '../scientific-body-preview/surface-lunar-orbital-39';
import {buildMoonSurfaceMorphologyD,moonTextureDirectionD,sampleMoonTerrainD} from '../system/system-scene-moon-geomorphology';
import {buildSystemSceneMoonPresentationV1} from '../system/system-scene-moon-presentation';
const moon=buildSystemSceneMoonPresentationV1({
 moonIdentity:'MOONRELIEF-catalogue',hostPlanetType:'TERRESTRIAL',radiusEarth:.27,massEarth:.012,
 meanDensityGramsPerCubicCentimeter:3.2,surfaceGravityEarth:.16,atmosphereRetentionIndex01:0,atmosphereRegime:'NONE',
 atmosphereScenarioPressurePascal:null,atmosphereScenarioSpecies:[],waterInventoryIndex01:.03,inferredIceRichnessIndex01:.02,
 subsurfaceOceanPotentialIndex01:0,surfaceLiquidWaterPotentialIndex01:0,waterRegime:'NONE',estimatedSurfaceTemperatureKelvin:195,
 geologicalActivityIndex01:.02,tidalHeatingIndex01:0,geologyRegime:'INERT',overallHabitabilityIndex01:0,isPotentiallyHabitable:false,
 giantHostSpecialization:false,giantCompositionRegime:'ROCK_RICH',isLargeGiantMoon:false,isTidallyActiveGiantMoon:false,isOceanBearingGiantMoonCandidate:false,
});
describe('GENESIS 39.5-MOONRELIEF.1 — canonical crater geometry and local colour',()=>{
 it('reshapes only existing walls without increasing their maximum depth or lip height',()=>{
  for(const a of [0,.5,1])for(const radius of [.018,.03,.08,.2]){
   const old=(d:number)=>lunarPrimaryImpactProfile39(d,radius,.8,a,false);
   const next=(d:number)=>lunarPrimaryImpactProfile39(d,radius,.8,a,true);
   expect(next(0)).toEqual(old(0));expect(next(1.02)).toEqual(old(1.02));
   expect(next(1.24)).toEqual({bowl:0,rim:0,peak:0});
   for(let i=0;i<=124;i++){
    const d=i/100,p=next(d);expect(p.bowl).toBeLessThanOrEqual(next(0).bowl);expect(p.rim).toBeLessThanOrEqual(next(1.02).rim);
    expect(p.peak).toBe(old(d).peak);
   }
  }
  expect(moonRelief1Shape39(.65,.12,0,true).floor).toBeGreaterThan(moonRelief1Shape39(.65,.12,0,false).floor);
  expect(moonRelief1Shape39(.9,.12,0,true).rim).toBeLessThan(moonRelief1Shape39(.9,.12,0,false).rim);
 });
 it('keeps canonical field and geography identical while actually changing the dry lunar sampler',()=>{
  const dry={...moon,presentationLiquidCoverage01:0},wet={...dry,presentationLiquidCoverage01:.1};
  const d=createLunarOrbitalSampler39(dry,1024,512,true),w=createLunarOrbitalSampler39(wet,1024,512,true);
  const catalogue=buildMoonSurfaceMorphologyD(dry);const before=JSON.stringify(catalogue);
  const inputs={identity:'MR1-catalogue',variant:123,radiusEarth:.27,style:'ROCKY',moon:true,liquid01:0};
  const p=surfaceGeologyProfile39({...inputs,lunarOrbitalSampler39:d})!,old=surfaceGeologyProfile39({...inputs,lunarOrbitalSampler39:w})!;
  let differences=0,heightDifferences=0;
  for(let i=0;i<64;i++)for(let j=0;j<32;j++){
   const direction=moonTextureDirectionD(i,j,64,32),x=-direction.x,y=direction.y,z=direction.z;
   const sample=d(x,y,z),legacy=w(x,y,z),orbital=sampleMoonTerrainD(direction,dry,catalogue);
   expect(sample.crater01).toBeCloseTo(orbital.crater01,8);
   expect(sample.crater01).toBeCloseTo(legacy.crater01,8);
   if(Math.abs(sample.impactRelief01!-legacy.impactRelief01!)>1e-6)differences++;
   const elevation=sampleSurfaceGeology39(p,x,y,z)!,oldElevation=sampleSurfaceGeology39(old,x,y,z)!;
   if(Math.abs(elevation.elevationMeters-oldElevation.elevationMeters)>1e-4)heightDifferences++;
   expect(elevation.elevationMeters).toBeGreaterThanOrEqual(0);
   expect(elevation.elevationMeters).toBeLessThanOrEqual(1.25*p.reliefMeters);
   if(sample.crater01===0&&sample.impactRelief01===0&&legacy.impactRelief01===0){
    expect(moonRelief1Tint39(0)).toBe(1);expect(elevation.elevationMeters).toBe(oldElevation.elevationMeters);
   }
  }
  expect(differences).toBeGreaterThan(0);expect(heightDifferences).toBeGreaterThan(0);expect(JSON.stringify(catalogue)).toBe(before);
 });
 it('exposes only the existing orbital crater to vertex colours and leaves planets/fallback terrain neutral',()=>{
  const inputs={identity:'MR1',variant:123,radiusEarth:.27,style:'ROCKY',moon:true,liquid01:0};
  const orbital=()=>({crater01:.5,relief01:.5,terrain01:.5,province01:.5,renewed01:0,fracture01:0,scarp01:0,ejecta01:0,iceMask01:0,impactRelief01:-.2});
  const p=surfaceGeologyProfile39({...inputs,lunarOrbitalSampler39:orbital})!;
  expect(sampleSurfaceGeology39(p,1,0,0)?.primaryCrater01).toBe(-.5);
  expect(sampleSurfaceGeology39(surfaceGeologyProfile39(inputs)!,1,0,0)?.primaryCrater01).toBeUndefined();
  expect(sampleSurfaceGeology39(surfaceGeologyProfile39({...inputs,moon:false,lunarOrbitalSampler39:orbital})!,1,0,0)?.primaryCrater01).toBeUndefined();
  expect(surfaceGeologyVisualGain39(p)).toBeLessThanOrEqual(1.75);
  expect(moonRelief1Tint39(0)).toBe(1);expect(moonRelief1Tint39(-.5,0)).toBe(1);
  expect(moonRelief1Tint39(-.5)).toBeLessThan(1);expect(moonRelief1Tint39(.3)).toBeGreaterThan(1);
  for(let i=-100;i<=100;i++){
   const tint=moonRelief1Tint39(i/100);
   expect(tint).toBeGreaterThanOrEqual(.74);expect(tint).toBeLessThanOrEqual(1.16);
  }
 });
});

 describe('MOONRELIEF.1-HF2 · moderate additional crater definition',()=>{
 it('strengthens HF1 only inside the existing impact profile, with unchanged endpoints and legacy shape',()=>{
  const unit=(v:number)=>Math.max(0,Math.min(1,v));
  const smooth=(a:number,b:number,x:number)=>{const t=unit((x-a)/(b-a));return t*t*(3-2*t);};
  for(const age of [0,.25,.5,.75,1])for(const radius of [.005,.018,.03,.055,.12,.2]){
   const focus=smooth(.018,.055,radius)*(1-.55*age);
   let changed=0;
   for(let i=0;i<=1240;i++){
    const d=i/1000;
    const oldFloor=1-smooth(.23+.14*age+focus*.20,.96,d);
    const oldRim=smooth(.72-.12*age+focus*.10,1.02,d)*(1-smooth(1.02,1.24,d));
    const next=moonRelief1Shape39(d,radius,age,true);
    const legacy=moonRelief1Shape39(d,radius,age,false);
    expect(next.floor).toBeGreaterThanOrEqual(oldFloor-1e-12);
    expect(next.rim).toBeLessThanOrEqual(oldRim+1e-12);
    expect(next.floor).toBeLessThanOrEqual(1);expect(next.rim).toBeLessThanOrEqual(1);
    expect(next.floor).toBeGreaterThanOrEqual(0);expect(next.rim).toBeGreaterThanOrEqual(0);
    expect(legacy.floor).toBeCloseTo(1-smooth(.23+.14*age,.96,d),12);
    expect(legacy.rim).toBeCloseTo(smooth(.72-.12*age,1.02,d)*(1-smooth(1.02,1.24,d)),12);
    if(Math.abs(next.floor-oldFloor)+Math.abs(next.rim-oldRim)>1e-8)changed++;
   }
   if(focus===0)expect(changed).toBe(0);else expect(changed).toBeGreaterThan(0);
   expect(moonRelief1Shape39(0,radius,age,true)).toEqual({floor:1,rim:0});
   expect(moonRelief1Shape39(1.02,radius,age,true)).toEqual({floor:0,rim:1});
   expect(moonRelief1Shape39(1.24,radius,age,true)).toEqual({floor:0,rim:0});
  }
 });
 it('increases mineral contrast without affecting neutral samples or faded boundaries',()=>{
  expect(moonRelief1Tint39(-1)).toBe(.74);
  expect(moonRelief1Tint39(1)).toBe(1.16);
  expect(moonRelief1Tint39(-.55,.5)).toBeCloseTo(.87,12);
  expect(moonRelief1Tint39(.3,.5)).toBeCloseTo(1.08,12);
  expect(moonRelief1Tint39(0)).toBe(1);
  expect(moonRelief1Tint39(1,0)).toBe(1);
 });
});
