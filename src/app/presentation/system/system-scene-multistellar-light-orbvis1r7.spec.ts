import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  orbvis1r7BodyContributions, orbvis1r7Sources, orbvis1r7VisualWeight,
  physicalLuminosityORBVIS1R7, usesPhysicalMultistellarLightingORBVIS1R7,
} from './system-scene-multistellar-light-orbvis1r7';
import { installSystemSceneDayNightMaterialV1, ORBVIS1R7_DIRECT_IRRADIANCE } from './system-scene-atmosphere-material';
import { createV2BodyLightBinding, installV2BodyLightingOnSurfaces, installV2MoonAtmosphereLighting, v2SmallBodyDayNightProfile } from './system-scene-v2-body-lighting';
import { MOON_ATMOSPHERE_FRAGMENT_SHADER_V1 } from './system-scene-moon-renderable';
import { patchOrbitalSurfaceShadowShaderVISCIV6n } from './system-scene-orbital-surface-shadow-visciv6n';
import type { SystemSceneBodySnapshot, SystemSceneMotionContributionSnapshot, SystemSceneOrbitalMotionSnapshot } from './system-scene-snapshot';

const motion=(id:string,a:number,periodDays:number):SystemSceneOrbitalMotionSnapshot => ({id,semiMajorAxisAu:a,periodDays,eccentricity:0,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0});
const motions=[motion('AB',600,1e6),motion('planet',2,800),motion('moon',.002,3)];
const part=(motionId:string,scale:number,linearScenePerAu:number):SystemSceneMotionContributionSnapshot=>({motionId,scale,linearScenePerAu});
const star=(id:string,parts:readonly SystemSceneMotionContributionSnapshot[],luminosity:number):SystemSceneBodySnapshot=>({id,sourceLuminositySolar:luminosity,sourceRadiusSolar:1,sourceEffectiveTemperatureKelvin:5772,motionContributions:parts} as SystemSceneBodySnapshot);
const A=part('AB',-.5,.2), B=part('AB',.5,.2), local=part('planet',1,5);
const stars=[star('A',[A],1),star('B',[B],1)];
const makeShader=(material:THREE.MeshStandardMaterial)=>{
  const shader={ uniforms:{}, vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader } as unknown as Parameters<typeof material.onBeforeCompile>[0];
  material.onBeforeCompile(shader,{} as THREE.WebGLRenderer);
  return shader;
};

describe('ORBVIS.1R7 — physical AU and independent PBR directions',()=>{
  it('uses the binary physical distance and does not change it when projection changes',()=>{
    const source={stars,motions};
    const original=orbvis1r7BodyContributions([A,local],motions,orbvis1r7Sources(source,0),0);
    expect(original[0]!.distanceAu).toBeCloseTo(2,9);
    expect(original[1]!.distanceAu).toBeCloseTo(598,9);
    expect(original[1]!.visualWeight).toBeGreaterThan(.05);
    expect(original[1]!.visualWeight).toBeLessThan(.10);
    for(const factor of [.25,.5,1,2,5,10,100]){
      const stretch=(p:SystemSceneMotionContributionSnapshot)=>({...p,linearScenePerAu:(p.linearScenePerAu??1)*factor,postProjectionScale:factor});
      const changed={...source,stars:stars.map(s=>({...s,motionContributions:s.motionContributions.map(stretch)}))};
      expect(orbvis1r7BodyContributions([A,local].map(stretch),motions,orbvis1r7Sources(changed,0),0)).toEqual(original);
    }
    const moon=orbvis1r7BodyContributions([A,local,part('moon',1,50)],motions,orbvis1r7Sources(source,0),0);
    expect(moon[0]!.distanceAu).toBeCloseTo(2.002,8);
  });
  it('retains the original shader outside the disclosed scientific multi-host projection',()=>{
    const input={generatorVersionCode:3,stars,orbitalLayoutORBVIS1:{overviewRadiusScene:100,navigationRadiusScene:200}};
    expect(usesPhysicalMultistellarLightingORBVIS1R7(input)).toBe(true);
    expect(usesPhysicalMultistellarLightingORBVIS1R7({...input,stars:[stars[0]!]})).toBe(false);
    expect(usesPhysicalMultistellarLightingORBVIS1R7({...input,orbitalLayoutORBVIS1:undefined})).toBe(false);
    expect(orbvis1r7VisualWeight(0,1)).toBe(0);
    const blackHole={...stars[0]!,compactHostKind:'STELLAR_MASS_BLACK_HOLE' as const,compactHostInspectionLightFlux:12};
    expect(physicalLuminosityORBVIS1R7(blackHole)).toBe(0);
    expect(physicalLuminosityORBVIS1R7({...blackHole,compactHostAccretionLuminositySolar:2})).toBe(2);
  });
  it('injects per-body direct light into the actual Three.js standard and physical material shaders',()=>{
    const binding=createV2BodyLightBinding(true);
    binding.lightWeightsView.set(1,.08,.04);
    binding.lightDirectionsView[0].set(-1,0,0);
    binding.lightDirectionsView[1].set(1,0,0);
    binding.lightDirectionsView[2].set(0,1,0);
    const materials=[new THREE.MeshStandardMaterial(),new THREE.MeshPhysicalMaterial({clearcoat:.4}),new THREE.MeshStandardMaterial({transparent:true,side:THREE.DoubleSide})];
    for(const material of materials){
      installSystemSceneDayNightMaterialV1(material,v2SmallBodyDayNightProfile(true),binding);
      const shader=makeShader(material);
      expect(shader.uniforms['uGenesisLightWeights']!.value).toBe(binding.lightWeightsView);
      expect(shader.uniforms['uGenesisLightColors']!.value).toBe(binding.lightColorsView);
      expect(shader.fragmentShader).toContain('#if 0 // ORBVIS.1R7');
      expect(shader.fragmentShader).toContain('RE_Direct(genesisR7Light');
      expect(shader.fragmentShader).toContain(`weight * ${ORBVIS1R7_DIRECT_IRRADIANCE.toFixed(2)} * horizon`);
      expect(shader.fragmentShader).toContain('reflectedLight.indirectDiffuse *= genesisR7Indirect');
      expect(shader.fragmentShader).toContain('genesisNightVisibility = 1.0;');
      expect(shader.fragmentShader).toContain('#include <normal_fragment_maps>');
      expect(shader.fragmentShader).toContain('#include <emissivemap_fragment>');
      expect(material.customProgramCacheKey()).toContain('ORBVIS1R7-PBR');
      material.dispose();
    }
    const legacy=new THREE.MeshStandardMaterial();
    installSystemSceneDayNightMaterialV1(legacy,v2SmallBodyDayNightProfile(),createV2BodyLightBinding());
    expect(makeShader(legacy).fragmentShader).toContain('#include <lights_fragment_begin>');
    expect(legacy.customProgramCacheKey()).not.toContain('ORBVIS1R7-PBR');
    legacy.dispose();
  });
  it('keeps reflection, moon atmosphere, orbital shadows and urban emission separate',()=>{
    const binding=createV2BodyLightBinding(true);
    const city=new THREE.DataTexture(new Uint8Array([255,0,0,255]),1,1);
    const planet=new THREE.MeshStandardMaterial();
    installSystemSceneDayNightMaterialV1(planet,v2SmallBodyDayNightProfile(true),binding,city);
    const shader=patchOrbitalSurfaceShadowShaderVISCIV6n(makeShader(planet).fragmentShader);
    expect(shader.indexOf('outgoingLight *= (1.0 - 0.93 * occlusion)')).toBeLessThan(shader.indexOf('outgoingLight += genesisUrbanEmission'));
    const root=new THREE.Group(),geo=new THREE.SphereGeometry(1,8,8),material=new THREE.MeshStandardMaterial();
    const emission=new THREE.MeshBasicMaterial();
    const lunar=new THREE.ShaderMaterial({fragmentShader:MOON_ATMOSPHERE_FRAGMENT_SHADER_V1});lunar.name='GENESIS moon atmosphere 25.10';
    root.add(new THREE.Mesh(geo,material),new THREE.Mesh(geo,emission),new THREE.Mesh(geo,lunar));
    expect(installV2BodyLightingOnSurfaces(root,binding)).toBe(1);
    expect(installV2MoonAtmosphereLighting(root,binding)).toBe(1);
    expect(lunar.uniforms['uGenesisLightColors']!.value).toBe(binding.lightColorsView);
    expect(lunar.fragmentShader).toContain('genesisMoonTintWeight');
    expect(emission.userData['genesisDayNightPipeline']).toBeUndefined();
    for(const item of [planet,city,geo,material,emission,lunar])item.dispose();
  });
});
