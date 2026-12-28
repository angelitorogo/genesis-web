import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachColsurfN1LocalNight,type ColsurfN1Moon,type ColsurfN1Source} from './colsurf-n1-local-night';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const env:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'RECONSTRUCTION'};
describe('GENESIS 40.5 · fases del anfitrión consumidas por el cielo',()=>{
  it('conserva fases individuales y no retiene las del fotograma anterior',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
    scene.add(site);scene.background=new THREE.Color('#000000');camera.lookAt(new THREE.Vector3(1,0,0));camera.updateMatrixWorld(true);
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,env)!;
    const host:ColsurfN1Moon={id:'host-planet',directionWorld:new THREE.Vector3(1,0,0),angularRadiusRadians:.1,colorHex:'#778899',
      createVisual:()=>({object:new THREE.Group(),nativeRadius:1,resources:[]})};
    const sources:ColsurfN1Source[]=[{x:-1,y:0,z:0,weight01:.7},{x:0,y:0,z:1,weight01:.2},{x:1,y:0,z:0,weight01:.1}];
    try{
      binding.update(camera,sources,[host]);
      expect(binding.hostPhases405?.().map(p=>p?.fraction01)).toEqual([1,.5,0]);
      binding.update(camera,sources,[{...host,directionWorld:new THREE.Vector3(-1,0,0)}]);
      expect(binding.hostPhases405?.().map(p=>p?.fraction01)).toEqual([0,.5,1]);
      binding.update(camera,sources,[]);expect(binding.hostPhases405?.()).toEqual([]);
    }finally{binding.dispose();}
  });
});
