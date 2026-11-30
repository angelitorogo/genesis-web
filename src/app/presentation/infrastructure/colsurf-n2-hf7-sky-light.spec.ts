import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachColsurfN1LocalNight,colsurfN1EvaluateDaylight,type ColsurfN1Source} from './colsurf-n1-local-night';
import {colsurfN2HF7Exposure,colsurfN2CreateStellarHorizonGate,COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX} from './colsurf-n2-stellar-horizon-occlusion';
import {attachColsurf6LocalClouds} from './colsurf6-local-clouds';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const up=new THREE.Vector3(0,1,0);
const star=(y:number,weight01=1,id='A'):ColsurfN1Source=>({x:Math.sqrt(1-y*y),y,z:0,weight01,sourceStarId:id,sourceStarColorHex:'#ffffff',physicallyResolved:true});
const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,baseColorHex:'#887766',pressurePascal:101325,temperatureKelvin:280,atmospherePresent:true,cloudCoverageFraction01:.65,function:'HABITATION',localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS',localCloudCoverageFraction01:.65};
describe('COLSURF.N2-HF7 — cielo y nubes con exposición compartida',()=>{
  it('simple: día, noche y transición continua',()=>{
    expect(colsurfN2HF7Exposure(up,[star(1)])).toBe(1);
    expect(colsurfN2HF7Exposure(up,[star(-1)])).toBe(0);
    let last=0;
    for(let i=0;i<=200;i++){
      const value=colsurfN2HF7Exposure(up,[star(-1+i/100)])!;
      expect(value).toBeGreaterThanOrEqual(last-1e-12);last=value;
    }
    expect(colsurfN1EvaluateDaylight(up,[star(-1)],0,101325).starVisibility01).toBeGreaterThan(.9);
  });
  it('binario y triple: no sustituir el peso visible por su elevación máxima',()=>{
    expect(colsurfN2HF7Exposure(up,[star(-1,.8),star(1,.2,'B')])).toBeCloseTo(.2);
    expect(colsurfN2HF7Exposure(up,[star(-1,.7),star(1,.2,'B'),star(1,.1,'C')])).toBeCloseTo(.3);
    expect(colsurfN2HF7Exposure(up,[star(-1,.7),star(-1,.2,'B'),star(-1,.1,'C')])).toBe(0);
    expect(colsurfN2HF7Exposure(up,[star(-1,.999),star(1,.001,'B')])).toBeCloseTo(.001);
    expect(colsurfN1EvaluateDaylight(up,[star(-1,.8),star(1,.2,'B')],0,101325).night01).toBeCloseTo(.8);
  });
  it('no inventa irradiación de fuentes de respaldo',()=>{
    expect(colsurfN2HF7Exposure(up,[{...star(1),physicallyResolved:false},star(1,0)])).toBeNull();
  });
  it('ambiente del terreno ponderado y restaurable',()=>{
    const ambient=new THREE.HemisphereLight(0xffffff,0x111111,.28);
    const a=new THREE.DirectionalLight(0xffffff,2),b=new THREE.DirectionalLight(0xffffff,1);
    const gate=colsurfN2CreateStellarHorizonGate([ambient,a,b],[star(-1,.8),star(1,.2,'B')]);
    gate.update(up);
    expect(a.intensity).toBe(0);expect(b.intensity).toBe(1);
    const floor=COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX;
    expect(ambient.intensity).toBeCloseTo(floor+(.28-floor)*.2);
    gate.update(null);expect(ambient.intensity).toBe(.28);
  });
  it('integra cielo, niebla, firmamento y sprite nuboso sin depender de cámara',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group();scene.add(site);
    scene.background=new THREE.Color('#ffffff');scene.fog=new THREE.Fog('#ffffff',.01,1);
    const clouds=attachColsurf6LocalClouds(site,42,.0001,env)!;
    const bank=site.children.find(c=>c.name.includes('bancos nubosos'))!;
    const material=(bank.children[0] as THREE.Sprite).material;
    const binding=attachColsurfN1LocalNight(scene,site,.0001,42,env)!;
    const camera=new THREE.PerspectiveCamera(60,1,.00001,1);
    const stars=scene.children.find(c=>c.name==='COLSURF.N1 cielo estelar de reconstrucción') as THREE.Points<THREE.BufferGeometry,THREE.PointsMaterial>;
    const update=(sources:readonly ColsurfN1Source[])=>{binding.update(camera,sources,[],900);return {sky:(scene.background as THREE.Color).r,fog:(scene.fog as THREE.Fog).color.r,cloud:material.color.r,stars:stars.material.opacity};};
    try{
      const day=update([star(1)]),night=update([star(-1)]);
      expect(night.sky/day.sky).toBeLessThan(.001);expect(night.fog/day.fog).toBeLessThan(.001);
      expect(night.stars).toBeGreaterThan(.5);expect(day.stars).toBe(0);
      const partial=[star(-1,.7),star(1,.2,'B'),star(1,.1,'C')];
      const mid=update(partial);
      for(const key of ['sky','fog','cloud'] as const){expect(mid[key]).toBeGreaterThan(night[key]);expect(mid[key]).toBeLessThan(day[key]);}
      expect(mid.stars).toBeLessThan(night.stars);
      camera.position.set(.1,.2,.3);camera.lookAt(0,0,0);expect(update(partial)).toEqual(mid);
      expect(update([star(1)])).toEqual(day);
    }finally{binding.dispose();clouds.dispose();}
  });
});
