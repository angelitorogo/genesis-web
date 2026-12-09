import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachColsurfN1LocalNight,type ColsurfN1Moon,type ColsurfN1NightBinding} from './colsurf-n1-local-night';
import {EMPTY_COLSURF_DYSON_SKY} from './colsurf-dyson-stellar-visual';
import type {PlanetSkyPoint} from './colsurf-hf14-planet-sky';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const env:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,
  pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'RECONSTRUCTION'};

describe('GENESIS 39.4-HF1a — contrato celeste HF14/HF18 y filtro orbital',()=>{
  it('mantiene los siete argumentos, los planetas lejanos y las capas naturales al alternar infraestructura',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
    scene.add(site);scene.background=new THREE.Color('#000000');
    const binding:ColsurfN1NightBinding=attachColsurfN1LocalNight(scene,site,.01,123,env)!;
    const object=new THREE.Group(),naturalRing=new THREE.Group(),artificial=new THREE.Group();object.add(naturalRing,artificial);
    let enabled=true,created=0,released=0;
    const host:ColsurfN1Moon={id:'host-planet',directionWorld:new THREE.Vector3(0,1,0),angularRadiusRadians:.1,colorHex:'#778899',
      createVisual:()=>{created++;return {object,nativeRadius:1,coreExtentRadius:1,optionalSkyLayers:[
        {object:naturalRing,extentRadius:1.04},{object:artificial,extentRadius:3,enabled:()=>enabled}],resources:[{dispose:()=>{released++;}}]};}};
    const point:PlanetSkyPoint={id:'P',label:'Planeta lejano',direction:{x:1,y:1,z:0},magnitude:-2,colorHex:'#bbaacc',angularRadius:1e-5,distanceAu:2,occulted:false};
    const update=()=>binding.update(camera,[{x:0,y:-1,z:0,weight01:1,physicallyResolved:true}],[host],800,EMPTY_COLSURF_DYSON_SKY,[point],null);
    try{
      update();expect(object.visible).toBe(true);expect(artificial.visible).toBe(true);expect(naturalRing.visible).toBe(true);
      expect(binding.planetVisibleHF14?.('P')).toBe(true);
      const angle=()=>Math.asin(object.scale.x/object.position.distanceTo(camera.getWorldPosition(new THREE.Vector3())));
      expect(angle()).toBeCloseTo(.1,10);
      enabled=false;update();expect(artificial.visible).toBe(false);expect(naturalRing.visible).toBe(true);expect(object.visible).toBe(true);
      expect(angle()).toBeCloseTo(.1,10);expect(binding.planetVisibleHF14?.('P')).toBe(true);
      enabled=true;update();expect(artificial.visible).toBe(true);expect(created).toBe(1);expect(angle()).toBeCloseTo(.1,10);
    }finally{binding.dispose();}
    expect(released).toBe(1);
  });
});
