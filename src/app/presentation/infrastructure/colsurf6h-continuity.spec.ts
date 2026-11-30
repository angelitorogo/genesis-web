import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {colsurf6SampleTerrain} from './colsurf6-heightfield';
import {attachColsurf6LocalClouds,colsurf6CloudCoverFromModel} from './colsurf6-local-clouds';
import {colsurf4SkyProfile} from './colsurf4-colonial-atmosphere';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,
 baseColorHex:'#ad7446',pressurePascal:102000,temperatureKelvin:284,
 atmosphereTintHex:'#d9dddd',cloudCoverageFraction01:.88,function:'HABITATION'};

describe('GENESIS COLSURF.6H · geología amplia, cielo y nubes locales',()=>{
 it('relieve determinista en región media y lejana, no un islote central',()=>{
  const config={seed:171918,radius:850,landform:'GENERAL' as const,
   surfaceClass:'LAND' as const};
  const stats=(from:number,to:number)=>{
   const values:number[]=[];
   for(let a=0;a<24;a++)for(let k=0;k<8;k++){
    const angle=a*Math.PI/12;
    const r=from+(to-from)*(k+.5)/8;
    values.push(colsurf6SampleTerrain(Math.cos(angle)*r,Math.sin(angle)*r,config).height);
   }
   return values;
  };
  const middle=stats(130,380),far=stats(420,740);
  expect(Math.max(...middle)).toBeGreaterThan(1);
  expect(Math.max(...far)).toBeGreaterThan(1);
  expect(new Set(far.map(v=>Math.round(v*10))).size).toBeGreaterThan(18);
  expect(colsurf6SampleTerrain(0,0,config).height).toBe(0);
  expect(colsurf6SampleTerrain(850,0,config).height).toBe(0);
 });
 it('mantiene entorno despejado para módulos sin eliminar relieves periféricos',()=>{
  const config={seed:171918,radius:850,landform:'HIGHLAND' as const};
  for(let a=0;a<12;a++){
   const angle=a*Math.PI/6;
   expect(colsurf6SampleTerrain(Math.cos(angle)*12,Math.sin(angle)*12,config).height).toBe(0);
  }
  const sample=colsurf6SampleTerrain(95,48,config);
  expect(sample.height).toBeGreaterThanOrEqual(0);
  expect(Number.isFinite(sample.height)).toBe(true);
 });
 it('el cielo usa el tinte óptico claro y la cobertura suaviza el azul',()=>{
  const white=colsurf4SkyProfile(env);
  const blue=colsurf4SkyProfile({...env,atmosphereTintHex:'#4289d9',cloudCoverageFraction01:0});
  const channels=(hex:string)=>[1,3,5].map(x=>parseInt(hex.slice(x,x+2),16));
  const rgb=channels(white.skyHex);
  expect(Math.max(...rgb)-Math.min(...rgb)).toBeLessThan(45);
  expect(white.skyHex).not.toBe(blue.skyHex);
  expect(white.hazeFarFootprints).toBeGreaterThan(850);
 });
 it('nubes solo donde el modelo las indica y alejadas de los módulos',()=>{
  const site=new THREE.Group();
  expect(colsurf6CloudCoverFromModel({presentationCloudCoverageFraction01:.73})).toBe(.73);
  expect(colsurf6CloudCoverFromModel({pressurePascal:102000})).toBeNull();
  expect(attachColsurf6LocalClouds(site,109,.0002,{...env,cloudCoverageFraction01:null})).toBeNull();
  expect(attachColsurf6LocalClouds(site,109,.0002,env)).toBeNull();
  const context=attachColsurf6LocalClouds(site,109,.0002,{...env,
   localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS',localCloudCoverageFraction01:.88});
  expect(context).not.toBeNull();
  const group=site.children[0]!;
  expect(group.children.length).toBeGreaterThan(3);
  for(const sprite of group.children){
   expect(sprite.position.y).toBeGreaterThan(.0002*20);
   expect(Math.hypot(sprite.position.x,sprite.position.z)).toBeGreaterThan(.0002*30);
  }
  context?.dispose();expect(site.children).toHaveLength(0);
 });
});
