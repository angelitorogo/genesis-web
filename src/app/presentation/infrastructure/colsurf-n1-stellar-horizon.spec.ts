import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {
  attachColsurfN1LocalNight,
  colsurfN1CalibrateStellarSources,
  colsurfN1StellarAltitude,
  type ColsurfN1Source,
} from './colsurf-n1-local-night';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,
  baseColorHex:'#b08e64',pressurePascal:101325,temperatureKelvin:275,
  atmospherePresent:true,cloudCoverageFraction01:.15,function:'HABITATION'};
const y=new THREE.Vector3(0,1,0);
const source=(id:string,x:number,yAxis:number,z:number):ColsurfN1Source=>({
  sourceStarId:id,sourceStarColorHex:id==='B'?'#a4c7ff':'#ffe4a4',
  sourceRadiusSolar:1,sourceLuminositySolar:1,physicallyResolved:true,
  x,y:yAxis,z,weight01:1,
});

describe('GENESIS COLSURF.N1R1 · salida/puesta estelar con el marco físico',()=>{
  it('deriva el diámetro angular de radio, luminosidad e insolación física',()=>{
    const calibrated=colsurfN1CalibrateStellarSources([source('A',0,1,0)],1);
    expect(calibrated[0]!.angularRadiusRadians).toBeCloseTo(.00465048,5);
    const giant=colsurfN1CalibrateStellarSources([{
      ...source('R',0,1,0),sourceRadiusSolar:9,sourceLuminositySolar:81,
    }],1);
    expect(giant[0]!.angularRadiusRadians).toBeCloseTo(calibrated[0]!.angularRadiusRadians!,7);
    expect(colsurfN1CalibrateStellarSources([source('A',0,1,0)],null)[0]!.angularRadiusRadians).toBeUndefined();
    expect(colsurfN1CalibrateStellarSources([{...source('A',0,1,0),sourceRadiusSolar:null}],1)[0]!.angularRadiusRadians).toBeUndefined();
  });
  it('sigue la altitud local del astro y su cruce geométrico por el horizonte',()=>{
    expect(colsurfN1StellarAltitude(y,source('A',0,1,0))).toBeCloseTo(Math.PI/2,7);
    expect(colsurfN1StellarAltitude(y,source('A',1,0,0))).toBeCloseTo(0,7);
    expect(colsurfN1StellarAltitude(y,source('A',0,-1,0))).toBeCloseTo(-Math.PI/2,7);
    expect(colsurfN1StellarAltitude(y,{x:0,y:0,z:0})).toBeNull();
  });
  it('muestra, oculta y desplaza el sol solo por la rotación real del suelo, no de la cámara',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group();scene.add(site);
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,env)!;
    const camera=new THREE.PerspectiveCamera(50,1,0.0001,1000);
    const sources=colsurfN1CalibrateStellarSources([source('A',0,1,0)],1);
    const beforeCamera=camera.position.clone();
    binding.update(camera,sources,[]);
    const disc=scene.children.find(obj=>obj.name==='COLSURF.N1R1 disco estelar 0:A') as THREE.Sprite;
    expect(disc).toBeInstanceOf(THREE.Sprite);
    expect(disc.visible).toBe(true);
    const position=disc.position.clone();
    site.rotation.z=Math.PI/2;
    binding.update(camera,sources,[]);
    expect(disc.position.distanceTo(position)).toBeLessThan(1e-10);
    expect(disc.visible).toBe(true); // exactamente a la altura del horizonte
    site.rotation.z=Math.PI;
    binding.update(camera,sources,[]);
    expect(disc.visible).toBe(false);
    expect(disc.position.distanceTo(position)).toBeLessThan(1e-10);
    expect(camera.position.equals(beforeCamera)).toBe(true);
    binding.dispose();
    expect(scene.children.some(obj=>obj.name.includes('COLSURF.N1R1'))).toBe(false);
  });
  it('en un sistema binario conserva direcciones y cromatismos independientes',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group();scene.add(site);
    const binding=attachColsurfN1LocalNight(scene,site,.005,312,env)!;
    binding.update(new THREE.PerspectiveCamera(),[
      source('A',0,1,0),source('B',0,-1,0),
    ],[]);
    const a=scene.children.find(obj=>obj.name==='COLSURF.N1R1 disco estelar 0:A') as THREE.Sprite;
    const b=scene.children.find(obj=>obj.name==='COLSURF.N1R1 disco estelar 1:B') as THREE.Sprite;
    expect(a.visible).toBe(true);expect(b.visible).toBe(false);
    expect(a.position.y).toBeGreaterThan(0);
    expect(b.position.y).toBeLessThan(0);
    expect(a.material.color.getHexString()).not.toBe(b.material.color.getHexString());
    binding.dispose();
  });
  it('no crea estrellas locales a partir del respaldo sintético de fixtures antiguos',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group();scene.add(site);
    const binding=attachColsurfN1LocalNight(scene,site,.01,51,env)!;
    binding.update(new THREE.PerspectiveCamera(),[{
      ...source('fallback',0,1,0),physicallyResolved:false,
    }],[]);
    expect(scene.children.some(obj=>obj.name.includes('disco estelar'))).toBe(false);
    binding.dispose();
  });
});
