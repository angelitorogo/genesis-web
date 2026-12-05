import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachColsurfN1LocalNight,type ColsurfN1Source} from './colsurf-n1-local-night';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import {aquaHorizonHF1R4} from './colsurf-aqua1-hf1r4-horizon';
import {colsurfN2CreateStellarHorizonGate,colsurfN2HF7Exposure} from './colsurf-n2-stellar-horizon-occlusion';
import {EMPTY_COLSURF_DYSON_SKY} from './colsurf-dyson-stellar-visual';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const env:Colsurf3Environment={moon:false,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'HABITATION'};
const star=(e:number,id='A',weight01=1):ColsurfN1Source=>({x:0,y:Math.sin(e),z:Math.cos(e),sourceStarId:id,weight01,physicallyResolved:true,angularRadiusRadians:.006,distanceAuHF14:1});
// A real triangular ridge, seen from below or above. Same index as native terrain.
const ridge=()=>aquaHorizonHF1R4([{positions:new Float64Array([-10,0,10,10,0,10,-10,2,10,10,2,10]),indices:new Uint32Array([0,1,2,1,3,2])}],{x:0,y:0,z:0})!;

describe('DYSON.6-HF15 · iluminación según el horizonte del observador',()=>{
  it.each([false,true])('usa el perfil del ojo sin cambiar el zoom ni duplicar focos (luna=%s)',moon=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
    scene.add(site);scene.background=new THREE.Color('#000000');
    const index=ridge(),up=new THREE.Vector3(0,1,0),light=new THREE.DirectionalLight('#ffffff',.8);
    const surface=new THREE.Mesh(new THREE.SphereGeometry(1),new THREE.MeshBasicMaterial());scene.add(surface);
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,{...env,moon},true,surface)!;
    const sources=[star(.1)],gate=colsurfN2CreateStellarHorizonGate([light],sources);
    const update=()=>{
      binding.update(camera,sources,[],840,EMPTY_COLSURF_DYSON_SKY,[],index.profile);
      gate.update(up,binding.localSourcesHF11R4());return colsurfN2HF7Exposure(up,binding.localSourcesHF11R4());
    };
    try{
      expect(update()).toBe(0);expect(light.intensity).toBe(0);
      index.setEye({x:0,y:2.5,z:0});expect(update()).toBeCloseTo(1,10);expect(light.intensity).toBeCloseTo(.8,10);
      const count=index.stats.eyeChanges;
      camera.zoom=5;camera.lookAt(1,0,0);camera.updateProjectionMatrix();expect(update()).toBeCloseTo(1,10);expect(index.stats.eyeChanges).toBe(count);
      index.setEye({x:0,y:0,z:0});expect(update()).toBe(0);
      const samples=Array.from({length:61},(_,i)=>{sources[0]=star(.17+i*.001);return update()!;});
      expect(samples[0]).toBe(0);expect(samples.at(-1)).toBeCloseTo(1,10);
      for(let i=1;i<samples.length;i++)expect(samples[i]!).toBeGreaterThanOrEqual(samples[i-1]! - 1e-10);
      for(let i=60;i>=0;i--){sources[0]=star(.17+i*.001);expect(update()).toBeCloseTo(samples[i]!,10);}
      // Omit the override: the original legacy/default contract still works.
      binding.update(camera,[star(.1)],[],840);expect(binding.localSourcesHF11R4()[0]?.horizonTransmissionHF16).toBeUndefined();
    }finally{binding.dispose();surface.geometry.dispose();surface.material.dispose();}
  });
  it('mide el ojo libre en la malla nativa, conserva el perfil del enclave y cachea el índice',()=>{
    const root=new THREE.Group(),site=new THREE.Group();site.position.y=1;
    const surface=new THREE.Mesh(new THREE.SphereGeometry(1,64,48),new THREE.MeshStandardMaterial());root.add(surface,site);root.updateMatrixWorld(true);
    const context=attachColvis3NativeTerrainT7i(surface,site,11,false,.001,1)!;
    try{
      const centre=context.horizonHF16()!;
      const eye=new THREE.Vector3(.08,context.sampleGroundAt(.08,0)!+.00185,0);
      const profile=context.horizonHF16(eye)!;expect(profile).not.toBeNull();
      const ray=new THREE.Raycaster(),origin=site.localToWorld(eye.clone());
      for(const az of [.1,.8,1.57,2.4,3.8,4.7,6.1]){
        const h=profile.elevationAt(az);
        for(const [delta,blocked] of [[-.002,true],[.002,false]] as const){
          const e=h+delta;ray.set(origin,new THREE.Vector3(Math.cos(e)*Math.sin(az),Math.sin(e),Math.cos(e)*Math.cos(az)));
          expect(ray.intersectObject(surface,false).length>0).toBe(blocked);
        }
      }
      expect(context.horizonHF16(eye.clone())).toBe(profile);
      expect(context.horizonHF16()).toBe(centre);
      root.rotation.y=.7;root.updateMatrixWorld(true);expect(context.horizonHF16(eye)).toBe(profile);
    }finally{context.dispose();surface.geometry.dispose();surface.material.dispose();}
  },15000);
});
