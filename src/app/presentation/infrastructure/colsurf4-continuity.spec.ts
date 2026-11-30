import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {attachColsurf3ColonyLandscape} from './colsurf3-colony-landscape';
import {colsurf3Craters,colsurf3Sample} from './colsurf3-colonial-geology';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const environment:Colsurf3Environment={moon:true,surfaceStyle:'rocky',iceCoverage01:0,
 baseColorHex:'#a1a1a1',pressurePascal:0,temperatureKelvin:90,function:'RESEARCH'};

describe('GENESIS COLSURF.4 · continuidad del terreno',()=>{
 it('el microrrelieve llega al límite natural sin salto de elevación',()=>{
  const craters=colsurf3Craters(98,'REGOLITH');
  const r=112;
  expect(colsurf3Sample(r,0,98,'REGOLITH',craters,r).elevation).toBeCloseTo(.004,8);
  expect(colsurf3Sample(r*.99,0,98,'REGOLITH',craters,r).elevation).toBeCloseTo(.004,8);
  const s0=colsurf3Sample(r*.65,0,98,'REGOLITH',craters,r);
  const s1=colsurf3Sample(r*.92,0,98,'REGOLITH',craters,r);
  expect(s0.edgeBlend01).toBeGreaterThan(s1.edgeBlend01);
 });
 it('malla local no escribe profundidad a través del planeta nativo',()=>{
  const site=new THREE.Group();
  const landscape=attachColsurf3ColonyLandscape(site,.00017,1,887,environment)!;
  expect(landscape).not.toBeNull();
  expect(landscape.terrain.material.transparent).toBe(true);
  expect(landscape.terrain.material.depthWrite).toBe(false);
  expect(landscape.terrain.visible).toBe(false); // 4R2 elimina la capa superpuesta que generaba franjas
  expect(landscape.radiusFootprints).toBeLessThanOrEqual(112);
  const colors=landscape.terrain.geometry.getAttribute('color') as THREE.BufferAttribute;
  expect(colors.getW(colors.count-1)).toBe(0);
  expect(colors.getW(0)).toBeGreaterThan(.85);
  expect(landscape.triangles).toBeLessThan(22000);
  landscape.dispose();
  expect(site.children).toHaveLength(0);
 });
 it('geometría, color y relieve permanecen idénticos con la misma semilla',()=>{
  const a=attachColsurf3ColonyLandscape(new THREE.Group(),.0002,1,1234,environment)!;
  const b=attachColsurf3ColonyLandscape(new THREE.Group(),.0002,1,1234,environment)!;
  for(const name of ['position','color']){
   expect((a.terrain.geometry.getAttribute(name) as THREE.BufferAttribute).array)
    .toEqual((b.terrain.geometry.getAttribute(name) as THREE.BufferAttribute).array);
  }
  a.dispose();b.dispose();
 });
});
