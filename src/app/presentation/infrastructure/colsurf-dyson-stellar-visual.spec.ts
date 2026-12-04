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
