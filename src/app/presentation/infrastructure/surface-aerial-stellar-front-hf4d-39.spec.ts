import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {aerialStellarTransmissionHF4d,aerialStellarBlendHF4d,aerialStellarExposureHF4e,patchAerialStellarFrontHF4d} from './surface-aerial-stellar-front-hf4d-39';
import {colsurfN2CreateStellarHorizonGate} from './colsurf-n2-stellar-horizon-occlusion';

describe('GENESIS 39.4-HF4d · frente de amanecer y anochecer aéreo',()=>{
  it('ilumina antes la región orientada hacia el sol y conserva la noche detrás',()=>{
    const offset=.02,radius=.004;
    const front=(longitude:number,starElevation:number)=>aerialStellarTransmissionHF4d(Math.sin(longitude+starElevation),radius);
    expect(front(offset,-.01)).toBe(1);
    expect(front(0,-.01)).toBe(0);
    expect(front(-offset,.01)).toBe(0);
    expect(front(0,.01)).toBe(1);
    const dawn=[-.03,-.02,-.01,0,.01,.02,.03].map(e=>front(0,e));
    expect(dawn).toEqual([...dawn].sort((a,b)=>a-b));
    expect(front(0,0)).toBeCloseTo(.5);
    expect(aerialStellarBlendHF4d(0)).toBe(0);
    expect(aerialStellarBlendHF4d(offset)).toBe(1);
  });
  it('HF4e distribuye también el relleno, sin anticipar la salida del disco en vacío',()=>{
    const offset=.02,radius=.004;
    for(const atmosphere of [false,true]){
      const exposure=(x:number)=>aerialStellarExposureHF4e(x,radius,atmosphere);
      expect(exposure(-.2)).toBe(0);expect(exposure(.2)).toBe(1);
      expect(exposure(offset)).toBeGreaterThan(exposure(-offset));
      if(atmosphere)expect(exposure(-offset)).toBeGreaterThan(0);else expect(exposure(-offset)).toBe(0);
      expect(exposure(.01)-exposure(-.01)).toBeGreaterThan(.8);
    }
  });
  it('retiene la luz de cada estrella antes del horizonte local sin restaurar una estrella eclipsada',()=>{
    const first=new THREE.DirectionalLight(0xffffff,2.35),second=new THREE.DirectionalLight(0xffcc88,1.25);
    const up=new THREE.Vector3(0,1,0);
    const sources=[{x:1,y:-.01,z:0,weight01:.65,horizonTransmissionHF16:0,transmission01:1,angularRadiusRadians:.004},
      {x:0,y:1,z:0,weight01:.35,horizonTransmissionHF16:1,transmission01:0,directTransmissionHF14:0}];
    const gate=colsurfN2CreateStellarHorizonGate([first,second],sources);
    gate.update(up,sources);
    const result=gate.aerialTerrainSourcesHF4d!(sources);
    expect(result).toHaveLength(2);
    expect(result[0]!.full.r).toBeCloseTo(2.35);
    expect(result[0]!.applied.r).toBe(0);
    expect(result[1]!.full.r).toBe(0);
    expect(result[1]!.applied.r).toBe(0);
    expect(first.intensity).toBe(0);expect(second.intensity).toBe(0);
    gate.update(null);
    expect(first.intensity).toBe(2.35);expect(second.intensity).toBe(1.25);
  });
  it('HF4e sustituye solo el hemisferio estelar por encima del fondo instrumental',()=>{
    const star=new THREE.DirectionalLight(0xffffff,2.35);
    const hemi=new THREE.HemisphereLight(0xffffff,0x444444,.28);
    const unrelated=new THREE.HemisphereLight(0x99ccff,0x111111,.07);
    const night=[{x:1,y:-.2,z:0,weight01:1,transmission01:1,angularRadiusRadians:.004}];
    const gate=colsurfN2CreateStellarHorizonGate([hemi,star],night);
    gate.update(new THREE.Vector3(0,1,0),night);
    const ambient=gate.aerialTerrainAmbientHF4e!()!;
    expect(ambient.appliedSky.r).toBe(0);
    expect(ambient.fullSky.r).toBeCloseTo(.2775);
    expect(gate.aerialTerrainSourcesHF4d!(night)[0]!.diffuseHF4e!.r).toBeCloseTo(1);
    const eclipsed=[{...night[0]!,transmission01:0,directTransmissionHF14:0}];
    gate.update(new THREE.Vector3(0,1,0),eclipsed);
    expect(gate.aerialTerrainSourcesHF4d!(eclipsed)[0]!.diffuseHF4e!.r).toBe(0);
    expect(unrelated.intensity).toBe(.07);
    gate.update(null);expect(hemi.intensity).toBe(.28);
  });
  it('inyecta solo una diferencia BRDF antes de la emisión orbital y no duplica el shader',()=>{
    const fragment=THREE.ShaderLib.standard.fragmentShader;
    const patched=patchAerialStellarFrontHF4d(fragment);
    expect(patched).toContain('uAerialStellarEnabledHF4d>0.5');
    expect(patched).toContain('uAerialStellarFullHF4d[aerialSlotHF4d]*aerialHorizonHF4d-uAerialStellarAppliedHF4d[aerialSlotHF4d]');
    expect(patched).toContain('RE_Direct(aerialIncidentHF4d');
    expect(patched).toContain('irradiance+(desiredHF4e-appliedHF4e)*blendHF4e');
    expect(patched.indexOf('irradiance+(desiredHF4e-appliedHF4e)')).toBeLessThan(patched.indexOf('#include <lights_fragment_end>')); 
    expect(patched.indexOf('RE_Direct(aerialIncidentHF4d')).toBeLessThan(patched.indexOf('#include <opaque_fragment>'));
    expect(patchAerialStellarFrontHF4d(patched)).toBe(patched);
    expect(patchAerialStellarFrontHF4d('#include <common>')).toBe('#include <common>');
  });
});
