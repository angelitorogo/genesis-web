import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import {colsurf6GeographyAtDirection} from './colsurf6-geography';
import {surfaceGeologyProfile39,surfaceMineralSamplerFromSource399} from './surface-global-geology-39';
import {spatialRocks399} from './surface-spatial-rocks-399';
import {volsurf1Atlas} from './surface-volcanism-volsurf1';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

describe('GENESIS 39.9 — continuidad geográfica y óptica',()=>{
 it('usa la clase HD realmente visible y conserva el relieve óptico base en ambos hemisferios',()=>{
  const base={width:9,height:4,surfaceClassMask:new Uint8Array(36).fill(3),rgba:new Uint8Array(144).fill(180),reliefRgba:new Uint8Array(144).fill(91)};
  const hd={width:17,height:8,mask:Uint8Array.from({length:136},(_,i)=>i<68?2:6)};
  const map=new THREE.DataTexture(base.rgba,9,4);map.userData['genesisSolidSurfaceSourceVISSURF1']=base;map.userData['genesisAqua1ClassAtlas']=hd;map.flipY=true;
  try{const sampler=surfaceMineralSamplerFromSource399(map,true)!;const north=new THREE.Vector3(-1,1,0).normalize(),south=new THREE.Vector3(-1,-1,0).normalize();
   expect(sampler(north.x,north.y,north.z)?.ice).toBe(1);expect(sampler(south.x,south.y,south.z)?.volcanic).toBe(1);
   expect(sampler(south.x,south.y,south.z)?.relief).toBeCloseTo(91/255,12);
   expect(colsurf6GeographyAtDirection(map,north)?.surfaceClass).toBe('ICE');expect(colsurf6GeographyAtDirection(map,south)?.surfaceClass).toBe('LAND');
   expect(volsurf1Atlas(map)?.sample(south.x,south.y,south.z)?.volcanic).toBe(1);
   map.flipY=false;expect(colsurf6GeographyAtDirection(map,south)?.surfaceClass).toBe('ICE');
  }finally{map.dispose();}
 });
 it('conserva los afloramientos comunes incluso entre caras del cubo y junto al polo',()=>{
  for(const [a,b] of [[new THREE.Vector3(1,1,0),new THREE.Vector3(1,.98,.009)],[new THREE.Vector3(0,1,0),new THREE.Vector3(.006,1,.009)],[new THREE.Vector3(-1,0,.006),new THREE.Vector3(-1,0,-.006)]] as const){
   a.normalize();b.normalize();const ra=spatialRocks399(399,a.x,a.y,a.z,.029),rb=spatialRocks399(399,b.x,b.y,b.z,.029),ids=new Map(rb.map(r=>[r.id,r]));
   const shared=ra.filter(r=>r.x*b.x+r.y*b.y+r.z*b.z>Math.cos(.029)+1e-12);expect(shared.length).toBeGreaterThan(0);
   for(const r of shared)expect(ids.get(r.id)).toEqual(r);
   expect(new Set(ra.map(r=>r.id)).size).toBe(ra.length);
  }
 });
 it('el parche seco natural usa la base de normales 39.9 sin tocar el material orbital',()=>{
  const root=new THREE.Group(),site=new THREE.Group();site.position.set(-1,0,0);site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-1,0,0));
  const map=new THREE.DataTexture(new Uint8Array(9*4*4).fill(180),9,4);map.wrapS=THREE.RepeatWrapping;map.userData['genesisSolidSurfaceSourceVISSURF1']={width:9,height:4,surfaceClassMask:new Uint8Array(36).fill(3)};
  const original=new THREE.MeshStandardMaterial({map,normalMap:map,bumpMap:map,bumpScale:.001});const geom=new THREE.SphereGeometry(1,40,28),globe=new THREE.Mesh(geom,original);root.add(site,globe);root.updateMatrixWorld(true);
  const profile=surfaceGeologyProfile39({identity:'39.9-dry',variant:399,radiusEarth:1,activity01:.2,volcanism01:0,ice01:0,liquid01:0,temperatureK:190,pressurePa:0,style:'rocky',moon:false})!;
  const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',baseColorHex:'#b0a090',iceCoverage01:0,temperatureKelvin:190,pressurePascal:0,function:'RECONSTRUCTION',globalGeology39:profile};
  const context=attachColvis3NativeTerrainT7i(globe,site,399,false,.00015,1,env,undefined,true);
  try{expect(context).not.toBeNull();const patch=site.getObjectByName('GENESIS COLSURF.6G suelo local 3D conforme al atlas orbital') as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
   expect(patch).toBeDefined();expect(patch.material.normalMap).toBeNull();expect(patch.material.bumpMap).toBeNull();expect(patch.material.polygonOffset).toBe(false);expect(patch.material.side).toBe(THREE.FrontSide);
   expect(original.normalMap).toBe(map);expect(original.bumpMap).toBe(map);
   const shader={vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader,uniforms:{}};
   patch.material.onBeforeCompile(shader as never,null as never);expect(shader.fragmentShader).toContain('groundQuality399');
   const uv=patch.geometry.getAttribute('uv'),ix=patch.geometry.getIndex()!;for(let i=0;i<ix.count;i+=3){const a=uv.getX(ix.getX(i)),b=uv.getX(ix.getX(i+1)),c=uv.getX(ix.getX(i+2));if(Math.max(a,b,c)-Math.min(a,b,c)>.5)throw new Error('costura UV');}
   expect(site.children.some(o=>Array.isArray(o.userData['spatialRockIds399']))).toBe(true);
  }finally{context?.dispose();expect(globe.material).toBe(original);geom.dispose();original.dispose();map.dispose();}
 },15_000);
});
