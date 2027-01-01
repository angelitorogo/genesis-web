import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {colsurfAtmosphere404,colsurfAtmosphereFrames404HF1,lunarOpticalColumn419} from './colsurf-atmosphere-404';
import {aerialPose39,aerialAltitudeMetersHF4i} from './surface-aerial-camera-39';
import {colsurfN2SafeEyeHeight} from './colsurf-n2-free-camera';
import {colsurf4SkyProfile} from './colsurf4-colonial-atmosphere';
import {attachColsurfN1LocalNight,type ColsurfN1Source} from './colsurf-n1-local-night';
import {attachColsurf6LocalClouds} from './colsurf6-local-clouds';
import {colsurfN2CreateStellarHorizonGate,colsurfN2HF7Exposure} from './colsurf-n2-stellar-horizon-occlusion';
import {colsurfN2HF6CloudLightRGB} from './colsurf-n2-hf6-cloud-light';
import {skyAtmosphereFrame404,skyAtmosphereRay404} from '../../simulation/astronomy/sky-atmosphere-404';
import {buildAtmosphereOpticalScienceV1,atmosphereStellarContinuumV1} from '../system/system-scene-atmosphere-optical-science';
import {AtmosphereGas} from '../../domain/planetary/atmosphere-gas';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
import type {EnvironmentFacts396} from '../environment/regional-environment-396';
import {buildSystemScenePlanetSurfacePresentationV1} from '../system/system-scene-planet-surface-presentation';
const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:.2,baseColorHex:'#999999',pressurePascal:101325,temperatureKelvin:288,
  atmospherePresent:true,atmosphereTintHex:'#7aa4d0',function:'RECONSTRUCTION',cloudCoverageFraction01:.8,
  localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS',localCloudCoverageFraction01:.8};
const composition=[{gas:AtmosphereGas.NITROGEN,moleFraction01:.79},{gas:AtmosphereGas.OXYGEN,moleFraction01:.21}];
const surface=buildSystemScenePlanetSurfacePresentationV1({retainedSurfacePressurePascal:101325,meanSurfaceTemperatureKelvin:288,
  retainedGasComposition:composition,waterInventoryIndex01:.7,surfaceLiquidWaterCoverageFraction01:.65,surfaceIceCoverageFraction01:.2,
  waterVaporFraction01:null,retainedAtmosphericWaterVaporMoleFraction01:0,climateStabilityIndex01:null,
  geologicalActivityIndex01:null,volcanismIndex01:null,surfaceWaterRegime:'OCEANS',volcanismRegime:'MODERATE'});
const optics=colsurfAtmosphere404(env,6371000,surface,9.80665,1,5772);
const source=(x:number,y:number,weight01:number,id:string):ColsurfN1Source=>({x,y,z:0,weight01,sourceStarId:id,sourceStarColorHex:'#ffffff',physicallyResolved:true});
describe('GENESIS 40.4 · consumidores atmosféricos compartidos',()=>{
  it('41.9: una luna usa solo su columna gaseosa física y no la del planeta',()=>{
    const facts:EnvironmentFacts396={
      pressureBasis:'MODELED',pressurePa:20000,temperatureK:250,gravity:2,
      radiusEarth:1700/6371,referenceInsolationEarth:null,tiltDegrees:null,
      redistribution01:null,eccentricity:null,spinHours:null,seasonalK:null,diurnalK:null,
      waterVapor01:null,persistentWater:null,liquidCoverage01:null,tidalHeating01:null,
      tides:[],rotation:'LOCK_UNRESOLVED',sourceCount:1,biology:null,surfaceLife:null,
      subsurfacePotential:null,lunarMolecularGases419:[{gas:AtmosphereGas.NITROGEN,moleFraction01:1}],
    };
    const column=lunarOpticalColumn419(facts)!;
    expect(colsurfAtmosphere404({...env,moon:true,pressurePascal:20000,temperatureKelvin:250},1700000,column,2).column.status).toBe('MOLECULAR');
    expect(colsurfAtmosphere404({...env,moon:true,pressurePascal:101325},1700000,column,2).column.status).toBe('UNRESOLVED');
    expect(lunarOpticalColumn419({...facts,pressureBasis:'UNKNOWN'})).toBeNull();
    expect(lunarOpticalColumn419({...facts,lunarMolecularGases419:undefined})).toBeNull();
    expect(lunarOpticalColumn419({...facts,pressurePa:10})).toBeNull();
  });

  it('reutiliza exactamente ATM-VIS y mantiene el tinte explícito',()=>{
    const science=buildAtmosphereOpticalScienceV1({columnKind:'SOLID_SURFACE',retainedGasComposition:composition,retainedSurfacePressurePascal:101325,
      meanSurfaceTemperatureKelvin:288,surfaceGravityMetersPerSecondSquared:9.80665,referenceBolometricFluxEarth:1,stellarEffectiveTemperatureKelvin:5772});
    expect(optics.column.rayleigh).toEqual(science.estimatedRayleighOpticalDepth);
    expect(optics.column.scaleHeightMeters).toBeCloseTo(science.approximateScaleHeightKilometers!*1000,10);
    expect(colsurf4SkyProfile(env,optics.molecularTintHex)).toEqual(colsurf4SkyProfile(env));
    expect(atmosphereStellarContinuumV1(5772)).toEqual(science.stellarContinuumRelativeTo550Nm);
    expect(colsurf4SkyProfile({...env,pressurePascal:1}).hasAtmosphere).toBe(true);
    expect(colsurfAtmosphere404({...env,moon:true,pressurePascal:null},6371000,null).column.status).toBe('UNRESOLVED');
  });
  it('aplica cada transmisión una sola vez en las luces sin renormalizar las otras',()=>{
    const frame=skyAtmosphereFrame404(optics.column,0,1),ray=skyAtmosphereRay404(frame,Math.PI/2,atmosphereStellarContinuumV1(5772));
    const a={...source(0,1,.7,'A'),horizonTransmissionHF16:1,directTransmissionHF14:.4,diffuseTransmissionHF16:.4,horizonDiffuseHF16:1,
      atmosphereDirect404:ray.directGain01,atmosphereColor404:ray.colorFilter};
    const b={...source(0,1,.3,'B'),horizonTransmissionHF16:1,directTransmissionHF14:1,diffuseTransmissionHF16:1,horizonDiffuseHF16:1};
    const l1=new THREE.DirectionalLight('#ffffff',.7),l2=new THREE.DirectionalLight('#ffffff',.3);
    const gate=colsurfN2CreateStellarHorizonGate([l1,l2],[a,b]);
    const up=new THREE.Vector3(0,1,0);gate.update(up,[a,b]);
    expect(l1.intensity).toBeCloseTo(.7*.4*ray.directGain01,10);expect(l2.intensity).toBe(.3);
    expect(l1.color.b).toBeCloseTo(ray.colorFilter[2],10);
    expect(colsurfN2HF7Exposure(up,[a,b])).toBeCloseTo(.58,10); // artificial night switch keeps its old exposure
    gate.update(null);expect(l1.intensity).toBe(.7);expect(l1.color.b).toBe(1);
    const cloud=colsurfN2HF6CloudLightRGB([{weight01:.7,direct01:.4,diffuse01:.4,r:1,g:1,b:1,atmosphereDirect404:ray.directGain01,atmosphereColor404:ray.colorFilter}]);
    expect(cloud.b).toBeCloseTo(.0025+.9975*(.82*.7*.4*ray.directGain01*ray.colorFilter[2]+.18*.7*.4),10);
  });
  it('el visor real actualiza columna, cielo y bruma sin congelar estrellas ni variar las nubes al ascender',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.00001,10);
    scene.add(site);scene.background=new THREE.Color('#7aa4d0');const fog=new THREE.Fog('#7aa4d0',.2,2);scene.fog=fog;
    const clouds=attachColsurf6LocalClouds(site,42,.0001,env)!;
    const bank=site.children.find(c=>c.name.includes('bancos nubosos'))!;
    const material=(bank.children[0] as THREE.Sprite).material,opacity=material.opacity;
    const night=attachColsurfN1LocalNight(scene,site,.0001,42,env,true,undefined,undefined,optics)!;
    const stars=[source(0,1,.7,'A'),source(Math.sqrt(.99),.1,.3,'B')];
    const update=(height:number)=>night.update(camera,stars,[],720,undefined,[],undefined,[],undefined,undefined,[],height,new THREE.Vector3(0,1,0));
    try{
      update(0);const initial=night.localSourcesHF11R4().map(s=>s.atmosphereRay404!.opticalTransmission01);
      expect(initial[0]!).toBeGreaterThan(initial[1]!);
      const before=(scene.background as THREE.Color).clone(),cloudColor=material.color.clone();
      const far=fog.far,prior=night.dayState401?.()?.night01;
      update(optics.column.scaleHeightMeters!*10);
      expect(night.atmosphereFrame404?.().molecularFraction!).toBeLessThan(.001);
      expect((scene.background as THREE.Color).r).toBeLessThan(before.r);expect(fog.far).toBeGreaterThan(far);
      expect(night.localSourcesHF11R4()[0]!.atmosphereRay404!.opticalTransmission01).toBeGreaterThan(initial[0]!);
      expect(night.dayState401?.()?.night01).toBe(prior);expect(material.opacity).toBe(opacity);expect(material.color.equals(cloudColor)).toBe(true);
      update(0);expect(night.localSourcesHF11R4().map(s=>s.atmosphereRay404!.opticalTransmission01)).toEqual(initial);
      camera.rotateY(1);update(0);expect(night.localSourcesHF11R4().map(s=>s.atmosphereRay404!.opticalTransmission01)).toEqual(initial);
    }finally{night.dispose();clouds.dispose();}
    expect(fog.near).toBe(.2);expect(fog.far).toBe(2);
  });
  it('HF1: una misma escala óptica para ambas cámaras, sin alterar la altura científica',()=>{
    const footprint=.00015,radius=1,eye=colsurfN2SafeEyeHeight(0,footprint)!;
    const height=(y:number)=>aerialAltitudeMetersHF4i(y,0,radius,1)!;
    const free=colsurfAtmosphereFrames404HF1(optics.column,height(eye),1,footprint,radius,eye);
    const pose=aerialPose39({x:0,y:0,z:0},footprint,radius,1,0,.82,()=>0,0);
    const aerial=colsurfAtmosphereFrames404HF1(optics.column,height(pose.eye.y),1,footprint,radius,eye);
    expect(aerial.physical).toEqual(skyAtmosphereFrame404(optics.column,height(pose.eye.y),1));
    expect(aerial.physical.molecularFraction!).toBeLessThan(.001);
    expect(aerial.inspection.skyFraction).toBeGreaterThan(free.inspection.skyFraction*.91);
    expect(aerial.inspection.heightMeters!).toBeGreaterThan(free.inspection.heightMeters!);
    expect(colsurfAtmosphereFrames404HF1(optics.column,height(eye),1,footprint,radius,eye)).toEqual(free);
    const high=colsurfAtmosphereFrames404HF1(optics.column,height(aerialPose39({x:0,y:0,z:0},footprint,radius,4,0,.82,()=>0,0).eye.y),1,footprint,radius,eye);
    expect(high.inspection.skyFraction).toBeLessThan(aerial.inspection.skyFraction);
    expect(high.inspection.skyFraction).toBeGreaterThan(0.5);
    for(const column of [colsurfAtmosphere404({...env,pressurePascal:0},6371000).column,
      colsurfAtmosphere404({...env,pressurePascal:null},6371000).column]){
      const frames=colsurfAtmosphereFrames404HF1(column,height(pose.eye.y),1,footprint,radius,eye);
      expect(frames.physical).toBe(frames.inspection);
    }
    expect(colsurfAtmosphereFrames404HF1(optics.column,null,1,footprint,radius,eye).inspection.heightMeters).toBeNull();
  });
  it('HF1: el consumidor real conserva el cielo diurno al alternar mirada libre y vista aérea',()=>{
    const footprint=.00015,radius=1,scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.00001,10);
    scene.add(site);scene.background=new THREE.Color('#7aa4d0');const fog=new THREE.Fog('#7aa4d0',.2,2);scene.fog=fog;
    const clouds=attachColsurf6LocalClouds(site,42,footprint,env)!;
    const bank=site.children.find(c=>c.name.includes('bancos nubosos'))!;
    const material=(bank.children[0] as THREE.Sprite).material,opacity=material.opacity;
    const night=attachColsurfN1LocalNight(scene,site,footprint,42,env,true,undefined,undefined,optics,radius)!;
    const stars=[source(0,1,.7,'A'),source(Math.sqrt(.99),.1,.3,'B')],up=new THREE.Vector3(0,1,0);
    const eye=colsurfN2SafeEyeHeight(0,footprint)!;
    const free={x:0,y:eye,z:0},aerial=aerialPose39({x:0,y:0,z:0},footprint,radius,1,0,.82,()=>0,0).eye;
    const update=(p:{x:number;y:number;z:number})=>{
      camera.position.set(p.x,p.y,p.z);camera.lookAt(0,0,-1);camera.updateMatrixWorld(true);
      night.update(camera,stars,[],720,undefined,[],undefined,[],undefined,undefined,[],aerialAltitudeMetersHF4i(p.y,0,radius,1),up);
    };
    try{
      update(free);const sky=(scene.background as THREE.Color).clone(),cloud=material.color.clone();
      const before=night.inspectionAtmosphereFrame404HF1?.(),state=night.dayState401?.()?.night01;
      update(aerial);const physical=night.atmosphereFrame404?.(),inspection=night.inspectionAtmosphereFrame404HF1?.();
      expect(physical?.heightMeters).toBe(aerialAltitudeMetersHF4i(aerial.y,0,radius,1));
      expect(physical!.molecularFraction!).toBeLessThan(.001);
      expect(inspection!.skyFraction).toBeGreaterThan(before!.skyFraction*.91);
      expect((scene.background as THREE.Color).b).toBeGreaterThan(sky.b*.85);
      expect(night.dayState401?.()?.night01).toBe(state);
      const star=night.localSourcesHF11R4()[0]!;
      expect(night.physicalAtmosphereRay404HF1?.(star).estimatedTransmission01!).toBeGreaterThan(star.atmosphereRay404!.estimatedTransmission01!);
      expect(material.opacity).toBe(opacity);expect(material.color.equals(cloud)).toBe(true);
      const sameFrame=night.inspectionAtmosphereFrame404HF1?.();camera.rotateY(.6);
      night.update(camera,stars,[],720,undefined,[],undefined,[],undefined,undefined,[],physical!.heightMeters,up);
      expect(night.inspectionAtmosphereFrame404HF1?.()).toBe(sameFrame);
      update(free);expect(night.inspectionAtmosphereFrame404HF1?.()).toEqual(before);
      expect((scene.background as THREE.Color).equals(sky)).toBe(true);
    }finally{night.dispose();clouds.dispose();}
    expect(fog.near).toBe(.2);expect(fog.far).toBe(2);
  });
});
