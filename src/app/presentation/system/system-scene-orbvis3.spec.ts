import * as THREE from 'three';
import {describe, expect, it} from 'vitest';
import {compactInspectionReferenceORBVIS3, orbvis1r7Sources, orbvis1r7BodyContributions,
  usesPhysicalMultistellarLightingORBVIS1R7} from './system-scene-multistellar-light-orbvis1r7';
import {compactPreviewStellarSourcesORBVIS3} from '../scientific-body-preview/compact-preview-stellar-light-orbvis3';
import {createV2BodyLightBinding, installV2BodyLightingOnSurfaces} from './system-scene-v2-body-lighting';
import {updateEclipseBindingR8, eclipsePointWeightsR8} from './system-scene-eclipse-binding-orbvis1r8';
import {EclipseIndexR8} from './system-scene-eclipses-orbvis1r8';
import type {SystemSceneBodySnapshot, SystemSceneSnapshot, SystemSceneOrbitalMotionSnapshot} from './system-scene-snapshot';

const kinds=['NEUTRON_STAR','PULSAR','MILLISECOND_PULSAR','MAGNETAR','STELLAR_MASS_BLACK_HOLE'] as const;
const motions: readonly SystemSceneOrbitalMotionSnapshot[]=[{id:'p',semiMajorAxisAu:2,periodDays:800,eccentricity:0,
  rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0}];
const body=Object.freeze({motionContributions:Object.freeze([{motionId:'p',scale:1,linearScenePerAu:4}])});
// Complete renderer star fixture; checked structurally rather than cast.
const star=(kind:typeof kinds[number],visible=true):SystemSceneBodySnapshot=>Object.freeze<SystemSceneBodySnapshot>({
  id:'A',label:'A',title:'A',kind:'star',colorHex:'#BCDFFF',
  radiusScene:1,position:Object.freeze({x:0,y:0,z:0}),orbitId:null,
  surfaceStyle:'emissive',lightIntensity:1,
  compactHostKind:kind,compactHostHasOrbitingPlanets:visible,compactHostInspectionLightFlux:1.1,
  sourceLuminositySolar:null,sourceRadiusSolar:.00002,motionContributions:Object.freeze([]),
  spin:Object.freeze({source:'UNAVAILABLE',rotationPeriodHours:null,axialTiltDegrees:null,
    isRetrograde:null,isSynchronized:false,epochPhaseDegrees:0}),
  surfaceEnvironment:null,giantAtmosphere:null,specialPresentation:null,
});
// Only the fields consumed by R7 and the scientific preview are needed.
type LightingScene = Pick<SystemSceneSnapshot,'stars'|'motions'|'generatorVersionCode'|'orbitalLayoutORBVIS1'|'simulation'>;
const scene=(stars:readonly SystemSceneBodySnapshot[]):LightingScene=>({stars,motions,generatorVersionCode:3,
  orbitalLayoutORBVIS1:{overviewRadiusScene:100,navigationRadiusScene:200},
  simulation:{epochSimulationDay:0,playbackDaysPerRealSecond:1}});

describe('ORBVIS.3 — compact inspection sources, reflection and eclipses',()=>{
  it.each(kinds)('shares AU inspection weights for %s without changing physical flux',kind=>{
    const input=scene([star(kind)]);
    expect(usesPhysicalMultistellarLightingORBVIS1R7(input)).toBe(true);
    const sources=orbvis1r7Sources(input,0);
    const rows=orbvis1r7BodyContributions(body.motionContributions,motions,sources,0);
    expect(rows[0]!.fluxEarth).toBe(0);
    expect(rows[0]!.visualWeight).toBeGreaterThan(0);
    expect(rows[0]!.inspectionFluxORBVIS3).toBeGreaterThan(0);
    expect(orbvis1r7BodyContributions(body.motionContributions.map(p=>({...p,linearScenePerAu:400})),motions,sources,0)).toEqual(rows);
    const preview=compactPreviewStellarSourcesORBVIS3(input,body)!;
    expect(preview[0]!.weight01).toBeCloseTo(rows[0]!.visualWeight,10);
    expect(preview[0]!.sourceLuminositySolar).toBeNull();
    expect(preview[0]!.presentationOnlyORBVIS3).toBe(true);
    expect(preview[0]!.distanceAuHF14).toBeCloseTo(2,10);
  });
  it('does not illuminate an isolated black hole or replace conventional single-star rendering',()=>{
    const dark=star('STELLAR_MASS_BLACK_HOLE',false);
    expect(compactInspectionReferenceORBVIS3(dark)).toBe(0);
    expect(compactPreviewStellarSourcesORBVIS3(scene([dark]),body)![0]!.weight01).toBe(0);
    const normal={...dark,compactHostKind:undefined,sourceLuminositySolar:1};
    expect(usesPhysicalMultistellarLightingORBVIS1R7(scene([normal]))).toBe(false);
    expect(compactPreviewStellarSourcesORBVIS3(scene([normal]),body)).toBeUndefined();
  });
  it('preserves legacy previews with no stellar inventory',()=>{
    const legacy={...scene([])};
    Reflect.deleteProperty(legacy,'stars');
    expect(compactPreviewStellarSourcesORBVIS3(legacy,body)).toBeUndefined();
    expect(compactPreviewStellarSourcesORBVIS3(scene([]),body)).toBeUndefined();
  });
  it('does not fabricate compact illumination from incomplete orbital projections',()=>{
    const compact=star('NEUTRON_STAR');
    const noStarMotion={...compact}; Reflect.deleteProperty(noStarMotion,'motionContributions');
    const noBodyMotion={...body}; Reflect.deleteProperty(noBodyMotion,'motionContributions');
    const noMotions={...scene([compact])}; Reflect.deleteProperty(noMotions,'motions');
    const noSimulation={...scene([compact])}; Reflect.deleteProperty(noSimulation,'simulation');
    const noEpoch={...scene([compact]),simulation:{...scene([compact]).simulation,epochSimulationDay:NaN}};
    const unknownMotion={...scene([compact]),motions:[]};
    for (const [input,target] of [
      [scene([noStarMotion]),body], [scene([compact]),noBodyMotion],
      [noMotions,body], [noSimulation,body], [noEpoch,body], [unknownMotion,body],
      [scene([{...noStarMotion,compactHostKind:'STELLAR_MASS_BLACK_HOLE' as const,compactHostHasOrbitingPlanets:false}]),body],
    ] as const) {
      const before=JSON.stringify([input,target]);
      const sources=compactPreviewStellarSourcesORBVIS3(input,target)!;
      expect(sources).toHaveLength(1);
      expect(sources[0]).toMatchObject({sourceStarId:'A',weight01:0,compactFieldORBVIS3:true,
        physicallyResolved:false,presentationOnlyORBVIS3:false,sourceLuminositySolar:null});
      expect(sources[0]!.distanceAuHF14).toBeUndefined();
      expect(sources[0]!.angularRadiusRadians).toBeUndefined();
      expect(JSON.stringify([input,target])).toBe(before);
    }
    // An explicitly empty stellar motion list is a valid stationary origin.
    expect(compactPreviewStellarSourcesORBVIS3(scene([compact]),body)![0]!.weight01).toBeGreaterThan(0);
  });
  it('uses the white dwarf physical luminosity without inventing inspection emission',()=>{
    const white={...star('NEUTRON_STAR'),compactHostKind:undefined,starvisFamily:'WHITE_DWARF' as const,sourceLuminositySolar:.001};
    const input=scene([white]);
    expect(usesPhysicalMultistellarLightingORBVIS1R7(input)).toBe(true);
    const row=orbvis1r7BodyContributions(body.motionContributions,motions,orbvis1r7Sources(input,0),0)[0]!;
    expect(row.fluxEarth).toBeCloseTo(.001/4,12);
    expect(row.inspectionFluxORBVIS3).toBeUndefined();
    expect(compactPreviewStellarSourcesORBVIS3(input,body)![0]!.presentationOnlyORBVIS3).toBe(false);
  });
  it('attenuates the same reflected compact source in R8 without changing maps or self-emission',()=>{
    const binding=createV2BodyLightBinding(true,true);
    binding.lightWeightsView.set(1,.2,0);
    const a={id:'A',center:[100,0,0] as const,radius:1};
    const b={id:'B',center:[0,100,0] as const,radius:1};
    const p={id:'p',center:[50,0,0] as const,radius:3};
    const m={id:'m',center:[0,0,0] as const,radius:1};
    updateEclipseBindingR8(binding.eclipseORBVIS1R8!,m,[a,b],new EclipseIndexR8([a,b,p,m]),new THREE.Matrix4(),['A']);
    const weights=eclipsePointWeightsR8(binding.eclipseORBVIS1R8!,new THREE.Vector3(),binding.lightWeightsView,new THREE.Vector3());
    expect(weights.toArray()).toEqual([0,.2,0]);
    expect(binding.lightWeightsView.toArray()).toEqual([1,.2,0]);
    const map=new THREE.Texture(), material=new THREE.MeshStandardMaterial({map,roughness:.7,emissive:0x122334,emissiveIntensity:.3});
    const geo=new THREE.SphereGeometry(1,8,8), root=new THREE.Group(), lamp=new THREE.MeshBasicMaterial();
    root.add(new THREE.Mesh(geo,material),new THREE.Mesh(geo,lamp));
    expect(installV2BodyLightingOnSurfaces(root,binding)).toBe(1);
    const shader={uniforms:{},vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader} as unknown as Parameters<typeof material.onBeforeCompile>[0];
    material.onBeforeCompile(shader,{} as THREE.WebGLRenderer);
    expect(shader.fragmentShader).toContain('weight *= genesisR8T[genesisR7Index]');
    expect(material.map).toBe(map);expect(material.roughness).toBe(.7);expect(material.emissiveIntensity).toBe(.3);
    expect(lamp.userData['genesisDayNightPipeline']).toBeUndefined();
    map.dispose();material.dispose();geo.dispose();lamp.dispose();
  });
});
