import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachColsurf3ColonyLandscape} from './colsurf3-colony-landscape';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const planet:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,
 baseColorHex:'#b17646',pressurePascal:90000,temperatureKelvin:289,function:'EXTRACTION'};
const moon:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',iceCoverage01:.04,
 baseColorHex:'#b3b9bf',pressurePascal:0,temperatureKelvin:116,function:'HABITATION'};

describe('GENESIS COLSURF.3 · malla local y liberación de recursos',()=>{
 it.each([{name:'Aetor b',env:planet},{name:'Chakos A-10 IV',env:moon}])(
  '$name produce relieve 3D, LOD, bloques y accesos con un solo sitio',({env})=>{
   const site=new THREE.Group();
   const landscape=attachColsurf3ColonyLandscape(site,.0002,1,51328,env)!;
   expect(landscape).not.toBeNull();
   expect(landscape.radiusFootprints).toBeGreaterThan(10);
   expect(landscape.triangles).toBeLessThan(22000);
   expect(landscape.terrain.geometry.getAttribute('position').count).toBeGreaterThan(3000);
   expect(landscape.terrain.geometry.getAttribute('color').itemSize).toBe(4);
   expect(landscape.rocks).toBeInstanceOf(THREE.InstancedMesh);
   expect(landscape.accessTracks.length).toBeGreaterThan(0);
   const attr=landscape.terrain.geometry.getAttribute('position') as THREE.BufferAttribute;
   const ys=new Set(Array.from({length:attr.count},(_,i)=>Math.round(attr.getY(i)*1e8)));
   expect(ys.size).toBeGreaterThan(25);
   expect(site.children).toContain(landscape.terrain);
   landscape.dispose();landscape.dispose();
   expect(site.children).toHaveLength(0);
  });
 it('identidad estable: malla de la misma colonia idéntica tras reapertura',()=>{
  const a=new THREE.Group(),b=new THREE.Group();
  const first=attachColsurf3ColonyLandscape(a,.0001,1,77213,moon)!;
  const second=attachColsurf3ColonyLandscape(b,.0001,1,77213,moon)!;
  expect((first.terrain.geometry.getAttribute('position') as THREE.BufferAttribute).array)
    .toEqual((second.terrain.geometry.getAttribute('position') as THREE.BufferAttribute).array);
  first.dispose();second.dispose();
 });
 it('no crea parche en cuerpos demasiado pequeños para su huella',()=>{
  expect(attachColsurf3ColonyLandscape(new THREE.Group(),.04,1,9,moon)).toBeNull();
  expect(attachColsurf3ColonyLandscape(new THREE.Group(),0,1,9,moon)).toBeNull();
 });

 it('la colonia no queda rodeada por un anillo transparente central',()=>{
  const site=new THREE.Group();
  const l=attachColsurf3ColonyLandscape(site,.00012,1,33,moon)!;
  const color=l.terrain.geometry.getAttribute('color') as THREE.BufferAttribute;
  const centerAlpha=color.getW(0);
  const edgeAlpha=color.getW(color.count-1);
  expect(centerAlpha).toBeGreaterThan(.85);
  expect(edgeAlpha).toBeLessThan(centerAlpha);
  l.dispose();
 });
 it('las huellas son planas en centro, y el relieve nunca excava el cuerpo nativo',()=>{
  const site=new THREE.Group();
  const l=attachColsurf3ColonyLandscape(site,.0001,1,17,moon)!;
  const position=l.terrain.geometry.getAttribute('position') as THREE.BufferAttribute;
  expect(position.getY(0)).toBeGreaterThan(0);
  const last=position.count-1;
  const x=position.getX(last),z=position.getZ(last);
  const base=Math.sqrt(1-x*x-z*z)-1;
  expect(position.getY(last)).toBeGreaterThan(base);
  l.dispose();
 });
});
