import {colsurfDysonAtmosphereHF18} from './colsurf-dyson-atmosphere-hf18';
import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {colsurfDysonSky,projectColsurfDyson,EMPTY_COLSURF_DYSON_SKY} from './colsurf-dyson-stellar-visual';
import {attachColsurfN1LocalNight,type ColsurfN1Source} from './colsurf-n1-local-night';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
import type {DysonScaleScene,SystemSceneDysonPlan} from '../system/system-scene-dyson';
import {decorateSystemSceneSnapshotWithCivilizationTiers,civilizationVisualMapOf} from '../system/system-scene-civilization-visuals';
import {ArchiveStellarSystemKnowledgeLevel} from '../genesis-archive/archive-stellar-system-card';
import type {SystemSceneSnapshot} from '../system/system-scene-snapshot';
import {createDysonDesign} from '../laboratory/dyson/dyson-laboratory-design';
const plan:SystemSceneDysonPlan={hostStarId:'mh-a-star-a',natalPlanetId:'p',founderSpeciesId:'native',tier:'ADVANCED',design:{seed:15,state:'BUILDING',progress:53,structure:'SPHERE',variant:'ARMORED',style:'REPTILIAN',ringCount:1,inclination:20,density:90,rotation:'SAME'}};
const snapshot:DysonScaleScene={stars:[{id:'mh-a-star-a',radiusScene:1,position:{x:0,y:0,z:0}},{id:'mh-b-star-a',radiusScene:1,position:{x:100,y:0,z:0}}],planets:[],orbits:[]};
const direction=new THREE.Vector3(0,.6,-.8);
const env:Colsurf3Environment={moon:false,surfaceStyle:'ROCKY',baseColorHex:'#777777',iceCoverage01:0,pressurePascal:0,temperatureKelvin:250,atmospherePresent:false,function:'HABITATION'};
const source=(id:string,v:THREE.Vector3):ColsurfN1Source=>({sourceStarId:id,sourceStarColorHex:'#ffcc88',weight01:.5,x:v.x,y:v.y,z:v.z,angularRadiusRadians:.005,physicallyResolved:true});
const sky=()=>colsurfDysonSky({...snapshot,visualDysonPlans:[plan]});
const coverage=(pixels:Uint8Array)=>pixels.filter((v,i)=>i%4===3&&v>0).length;
describe('DYSON.6-HF5 colonial stellar projection',()=>{
  it('recovers the system-wide verified native founder even when the inspected colony orbits the other star',()=>{
    const confirmed={...snapshot,universeSeed:'seed',generatorVersionCode:3,proceduralIdentity:'sys',
      address:{galaxyIndex:0n,sectorKey:0n,galacticObjectIndex:0n},discoveryStateCode:5,
      knowledgeLevel:ArchiveStellarSystemKnowledgeLevel.CONFIRMED,multiplicityName:'BINARY',componentCount:2,
      planets:[{id:'planet-1',orbitalHomeStarIds:['mh-b-star-a'],orbitId:null,radiusScene:.1}],moons:[]} as unknown as SystemSceneSnapshot;
    const record={bodyIndex:'0',tier:'VERY_ADVANCED' as const,universeSeed:'seed',generatorVersionCode:3,
      systemKey:'0/0/0',nativeDysonFounder:{lineage:'REPTILIAN' as const,founderSpeciesId:'native'}};
    const disclosed=decorateSystemSceneSnapshotWithCivilizationTiers(confirmed,civilizationVisualMapOf([record]));
    const plans=disclosed.visualDysonPlans!;expect(plans[0]!.hostStarId).toBe(plan.hostStarId);
    expect([...colsurfDysonSky(disclosed).keys()]).toEqual([plan.hostStarId]);
    expect(colsurfDysonSky(decorateSystemSceneSnapshotWithCivilizationTiers(confirmed,civilizationVisualMapOf([{...record,universeSeed:'other'}]))).size).toBe(0);
    expect(colsurfDysonSky(decorateSystemSceneSnapshotWithCivilizationTiers({...disclosed,knowledgeLevel:ArchiveStellarSystemKnowledgeLevel.CATALOGUED},civilizationVisualMapOf([record]))).size).toBe(0);
  });
  it('uses the exact disclosed star, seed and installed cells, never a generic shell',()=>{
    const result=sky();expect([...result.keys()]).toEqual([plan.hostStarId]);
    const actual=result.get(plan.hostStarId)!;
    expect(actual[0]!.layer.layout.installed).toEqual(createDysonDesign(plan.design)[0]!.layout.installed);
    expect(actual[0]!.radiusInStars).toBeCloseTo(2.4);
    expect(colsurfDysonSky(snapshot).size).toBe(0);
    const first=projectColsurfDyson(actual,direction),second=projectColsurfDyson(actual,direction);
    expect(first.pixels).toEqual(second.pixels);expect(coverage(first.pixels)).toBeGreaterThan(100);
    expect(coverage(first.pixels)).toBeLessThan(first.size**2*.65);
    const complete=colsurfDysonSky({...snapshot,visualDysonPlans:[{...plan,tier:'VERY_ADVANCED',design:{...plan.design,state:'OPERATIONAL',progress:100}}]}).get(plan.hostStarId)!;
    expect(coverage(projectColsurfDyson(complete,direction).pixels)).toBeGreaterThan(coverage(first.pixels));
  });
  it('keeps all concentric ring layers and different inclinations',()=>{
    const ring={...plan,design:{...plan.design,structure:'RING' as const,variant:'SEGMENTED' as const,ringCount:4,inclination:65}};
    const layers=colsurfDysonSky({...snapshot,visualDysonPlans:[ring]}).get(plan.hostStarId)!;
    expect(layers).toHaveLength(4);expect(new Set(layers.map(l=>l.layer.tilt)).size).toBe(4);
    expect(coverage(projectColsurfDyson(layers,direction).pixels)).toBeGreaterThan(0);
  });
  it('adds only the authorized overlay to planetary and lunar skies, including late data; preserves light and camera',()=>{
    for(const moon of [false,true]){
      const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
      scene.add(site);scene.background=new THREE.Color('#000000');camera.lookAt(direction);camera.updateMatrixWorld(true);
      const binding=attachColsurfN1LocalNight(scene,site,.01,123,{...env,moon},true)!;
      const stars=[source(plan.hostStarId,direction),source('mh-b-star-a',new THREE.Vector3(.6,.6,-.5).normalize())];
      const cameraBefore=camera.matrixWorld.clone();
      const name='COLSURF.DYSON módulos instalados 0:'+plan.hostStarId;
      try{
        binding.update(camera,stars,[],840);
        const baseline=binding.localSourcesHF11R4();const before=(scene.background as THREE.Color).clone();
        expect(scene.getObjectByName(name)).toBeUndefined();
        const map=sky();binding.update(camera,stars,[],840,map);
        const sprite=scene.getObjectByName(name) as THREE.Sprite;
        expect(sprite).toBeInstanceOf(THREE.Sprite);expect(sprite.visible).toBe(true);
        const core=scene.getObjectByName('COLSURF.N1R1 disco estelar 0:'+plan.hostStarId) as THREE.Sprite;
        expect(sprite.position.equals(core.position)).toBe(true);expect(sprite.scale.x).toBeGreaterThan(core.scale.x*2);
        expect(scene.getObjectByName('COLSURF.DYSON módulos instalados 1:mh-b-star-a')).toBeUndefined();
        expect(binding.localSourcesHF11R4()).toEqual(baseline);expect((scene.background as THREE.Color).equals(before)).toBe(true);
        expect(camera.matrixWorld.equals(cameraBefore)).toBe(true);
        binding.update(camera,stars,[],840,map);expect(scene.getObjectByName(name)).toBe(sprite);
        // A distant, unresolved star and its constructed shell must magnify
        // together. The underlying illumination and orbital anchor must not.
        const distant=stars.map(s=>({...s,angularRadiusRadians:.0004}));
        binding.update(camera,distant,[],840,map);
        const layers=[core,sprite,
          scene.getObjectByName('COLSURF.N1R1 halo estelar 0:'+plan.hostStarId) as THREE.Sprite,
          scene.getObjectByName('COLSURF.N2.HF13 halo exterior 0:'+plan.hostStarId) as THREE.Sprite,
          scene.getObjectByName('COLSURF.N2.HF13 destellos 0:'+plan.hostStarId) as THREE.Sprite];
        const sizes=layers.map(layer=>layer.scale.x),position=core.position.clone();
        const lightBefore=binding.localSourcesHF11R4();
        const skyBefore=(scene.background as THREE.Color).clone();
        for(const zoom of [.6,2,5,1]){
          camera.zoom=zoom;camera.updateProjectionMatrix();
          binding.update(camera,distant,[],840,map);
          layers.forEach((layer,i)=>expect(layer.scale.x).toBeCloseTo(sizes[i]!,10));
          expect(core.position.equals(position)).toBe(true);
          expect(binding.localSourcesHF11R4()).toEqual(lightBefore);
          expect((scene.background as THREE.Color).equals(skyBefore)).toBe(true);
          expect(scene.getObjectByName(name)).toBe(sprite);
          expect(camera.zoom).toBe(zoom);
        }
        binding.update(camera,stars,[],840,map);
        const passes:string[][]=[];
        const renderer={autoClear:true,localClippingEnabled:false,info:{autoReset:true,reset:()=>{}},clearDepth:()=>{},render:(stage:THREE.Scene)=>passes.push(stage.children.map(o=>o.name))} as unknown as THREE.WebGLRenderer;
        binding.renderHF11R4(renderer,camera);expect(passes[0]).toContain(name);expect(passes.at(-1)).not.toContain(name);
        binding.update(camera,[{...stars[0]!,transmission01:0},stars[1]!],[],840,map);expect(sprite.visible).toBe(false);
        binding.update(camera,stars,[],840,map);expect(sprite.visible).toBe(true);
        binding.update(camera,stars,[],840,EMPTY_COLSURF_DYSON_SKY);expect(scene.getObjectByName(name)).toBeUndefined();
      }finally{binding.dispose();}
    }
  });
});


describe('DYSON.6-HF18 atmospheric filtering only on colony Dyson overlays',()=>{
  it('keeps vacuum exact and smoothly increases softening with optical depth, clouds and low elevation',()=>{
    const optics=colsurfDysonAtmosphereHF18;
    for(const angle of [-.1,0,.2,Math.PI/2]){
      expect(optics(false,1,angle,1,0)).toEqual({blurTexels:0,opacity:1,veil:0});
      const thin=optics(true,.2,angle,0,0),dense=optics(true,1,angle,0,0),cloud=optics(true,1,angle,1,0);
      expect(thin.blurTexels).toBeLessThan(dense.blurTexels);
      expect(dense.blurTexels).toBeLessThanOrEqual(cloud.blurTexels);
      expect(cloud.opacity).toBeGreaterThanOrEqual(.7);
      expect(cloud.opacity).toBeLessThan(1);
      expect(cloud.blurTexels).toBeLessThanOrEqual(6);
      expect(optics(true,1,angle,1,1).veil).toBe(0);
    }
    expect(optics(true,.8,0,.3,0).blurTexels).toBeGreaterThan(optics(true,.8,Math.PI/2,.3,0).blurTexels);
    expect(optics(true,0,0,1,0)).toEqual({blurTexels:0,opacity:1,veil:0});
  });
  it('preserves projection, geometry, illumination, zoom and the ordinary star shader, using a local atmospheric sprite shader',()=>{
    const map=sky(), name='COLSURF.DYSON módulos instalados 0:'+plan.hostStarId;
    for(const moon of [false,true])for(const atmospherePresent of [false,true]){
      const scene=new THREE.Scene(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1,.001,20);
      scene.add(site);scene.background=new THREE.Color('#000000');camera.lookAt(direction);camera.updateMatrixWorld(true);
      const binding=attachColsurfN1LocalNight(scene,site,.01,123,{...env,moon,atmospherePresent,pressurePascal:atmospherePresent?101325:0},true)!;
      const sources=[source(plan.hostStarId,direction),source('mh-b-star-a',new THREE.Vector3(.6,.6,-.5).normalize())];
      try{
        binding.update(camera,sources,[],840);
        const lightBefore=binding.localSourcesHF11R4();const backgroundBefore=(scene.background as THREE.Color).clone();
        binding.update(camera,sources,[],840,map);
        const sprite=scene.getObjectByName(name) as THREE.Sprite;
        const core=scene.getObjectByName('COLSURF.N1R1 disco estelar 0:'+plan.hostStarId) as THREE.Sprite;
        const ordinary=scene.getObjectByName('COLSURF.N1R1 disco estelar 1:mh-b-star-a') as THREE.Sprite;
        const shaderFor=(material:THREE.SpriteMaterial)=>{
          const shader={uniforms:{},fragmentShader:THREE.ShaderLib.sprite.fragmentShader,vertexShader:THREE.ShaderLib.sprite.vertexShader} as unknown as Parameters<THREE.SpriteMaterial['onBeforeCompile']>[0];
          material.onBeforeCompile(shader,{} as THREE.WebGLRenderer);return shader;
        };
        const shader=shaderFor(sprite.material);
        expect(shader.fragmentShader.includes('uColsurfDysonBlurStep')).toBe(atmospherePresent);
        expect(shaderFor(core.material).fragmentShader).not.toContain('uColsurfDysonBlurStep');
        expect(shaderFor(ordinary.material).fragmentShader).not.toContain('uColsurfDysonBlurStep');
        if(atmospherePresent){
          expect(shader.fragmentShader).toContain('cell.rgb * cell.a');
          expect(shader.uniforms['uColsurfDysonBlurStep']!.value).toBeGreaterThan(0);
          expect(sprite.material.opacity).toBeLessThan(1);
        }else expect(sprite.material.opacity).toBe(1);
        expect(binding.localSourcesHF11R4()).toEqual(lightBefore);
        expect((scene.background as THREE.Color).equals(backgroundBefore)).toBe(true);
        const size=sprite.scale.clone(),texture=sprite.material.map;
        expect(sprite.position.equals(core.position)).toBe(true);
        camera.zoom=5;camera.updateProjectionMatrix();binding.update(camera,sources,[],840,map);
        expect(sprite.scale.equals(size)).toBe(true);expect(sprite.material.map).toBe(texture);
        expect(scene.getObjectByName(name)).toBe(sprite);
        binding.update(camera,[{...sources[0]!,transmission01:0},sources[1]!],[],840,map);
        expect(sprite.visible).toBe(false);
      }finally{binding.dispose();}
    }
  });
});
