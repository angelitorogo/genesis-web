import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachColsurfN1LocalNight} from './colsurf-n1-local-night';
import {colsurf6CloudPlanHF1} from './colsurf6-local-clouds';
import {colsurf4SkyProfile} from './colsurf4-colonial-atmosphere';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const env:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'RECONSTRUCTION'};
describe('COLSURF.N2.HF11 superficie lunar',()=>{
  it('no inventa atmósfera ni nubes',()=>{
    expect(colsurf4SkyProfile(env).hasAtmosphere).toBe(false);
    expect(colsurf6CloudPlanHF1({...env,cloudCoverageFraction01:1})).toBeNull();
  });
  it('admite nubosidad local respaldada por atlas lunar',()=>{
    const air:Colsurf3Environment={...env,pressurePascal:101325,atmospherePresent:true,atmosphereTintHex:'#d1ba80',cloudCoverageFraction01:.8,localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS',localCloudCoverageFraction01:.8};
    expect(colsurf4SkyProfile(air).hasAtmosphere).toBe(true);
    expect(colsurf6CloudPlanHF1(air)).not.toBeNull();
    expect(colsurf6CloudPlanHF1({...air,localCloudClassCOLSURF6JHF1:'CLEAR'})).toBeNull();
  });
  it('proyecta el planeta real y lo oculta bajo el horizonte; libera recursos',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.01,100);
    scene.add(site);scene.background=new THREE.Color('#02040a');
    const binding=attachColsurfN1LocalNight(scene,site,.01,123,env)!;
    const object=new THREE.Group();let released=false;
    const host={id:'host-planet',directionWorld:new THREE.Vector3(0,1,0),angularRadiusRadians:.1,colorHex:'#778899',createVisual:()=>({object,nativeRadius:1,resources:[{dispose:()=>{released=true;}}]})};
    binding.update(camera,[{x:0,y:-1,z:0,weight01:1}],[host]);
    expect(object.visible).toBe(true);expect(scene.children).toContain(object);
    binding.update(camera,[{x:0,y:1,z:0,weight01:1}],[{...host,directionWorld:new THREE.Vector3(0,-1,0)}]);
    expect(object.visible).toBe(false);
    binding.dispose();expect(released).toBe(true);expect(scene.children).not.toContain(object);
  });
});
