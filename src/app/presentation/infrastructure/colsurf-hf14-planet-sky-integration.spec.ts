import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachColsurfN1LocalNight,type ColsurfN1Source} from './colsurf-n1-local-night';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
import {EMPTY_COLSURF_DYSON_SKY} from './colsurf-dyson-stellar-visual';
import type {PlanetSkyPoint} from './colsurf-hf14-planet-sky';

const environment:Colsurf3Environment={moon:false,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,
  pressurePascal:101325,temperatureKelvin:280,atmospherePresent:true,cloudCoverageFraction01:0,function:'HABITATION'};
const night:ColsurfN1Source={sourceStarId:'A',x:0,y:-1,z:0,weight01:1,physicallyResolved:true};
const point:PlanetSkyPoint={id:'P',label:'Planeta lejano',direction:{x:0,y:1,z:0},magnitude:-2,
  colorHex:'#bbaacc',angularRadius:1e-5,distanceAu:2,occulted:false};
const name='COLSURF.HF14 planeta lejano P';
describe('DYSON.6-HF14 — capa óptica de planetas lejanos',()=>{
  it('dibuja, oculta, centra en la dirección y libera puntos sin alterar estrellas ni iluminación',()=>{
    for(const moon of [false,true]){
      const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
      scene.add(site);scene.background=new THREE.Color('#000000');camera.lookAt(new THREE.Vector3(0,1,-.01));camera.updateMatrixWorld(true);
      const binding=attachColsurfN1LocalNight(scene,site,.01,4321,{...environment,moon},true)!;
      try{
        binding.update(camera,[night],[],800);
        const baseline=binding.localSourcesHF11R4(),sky=(scene.background as THREE.Color).clone();
        const matrix=camera.matrixWorld.clone();
        const update=(p:PlanetSkyPoint,star=night)=>binding.update(camera,[star],[],800,EMPTY_COLSURF_DYSON_SKY,[p]);
        update(point);
        const sprite=scene.getObjectByName(name) as THREE.Sprite;
        expect(sprite).toBeInstanceOf(THREE.Sprite);expect(binding.planetVisibleHF14?.('P')).toBe(true);
        expect(sprite.position.clone().sub(camera.position).normalize().y).toBeCloseTo(1,12);
        expect(binding.localSourcesHF11R4()).toEqual(baseline);expect((scene.background as THREE.Color).equals(sky)).toBe(true);
        expect(camera.matrixWorld.equals(matrix)).toBe(true);
        const size=sprite.scale.x;
        camera.zoom=5;camera.updateProjectionMatrix();update(point);
        expect(scene.getObjectByName(name)).toBe(sprite);expect(sprite.scale.x).toBeCloseTo(size,12);
        update({...point,direction:{x:0,y:-1,z:0}});expect(sprite.visible).toBe(false);
        update({...point,occulted:true});expect(sprite.visible).toBe(false);
        update({...point,magnitude:8});expect(sprite.visible).toBe(false);
        update(point,{...night,x:0,y:1,z:0});expect(sprite.visible).toBe(false);
        update(point);expect(sprite.visible).toBe(true);
        const passes:string[][]=[];
        const renderer={autoClear:true,localClippingEnabled:false,info:{autoReset:true,reset:()=>{}},clearDepth:()=>{},
          render:(stage:THREE.Scene)=>passes.push(stage.children.map(o=>o.name))} as unknown as THREE.WebGLRenderer;
        binding.renderHF11R4(renderer,camera);expect(passes[0]).toContain(name);expect(passes.at(-1)).not.toContain(name);
        binding.update(camera,[night],[],800);expect(scene.getObjectByName(name)).toBeUndefined();
      }finally{binding.dispose();}
      expect(scene.getObjectByName(name)).toBeUndefined();
    }
  });
});
