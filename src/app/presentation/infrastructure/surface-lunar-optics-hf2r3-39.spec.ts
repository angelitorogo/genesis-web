import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {surfaceLunarNormals39} from './surface-lunar-normal-39';
import {surfaceTerrainLayout39,surfaceTerrainIndices39} from './surface-terrain-detail-39';
import {colsurf4AtmosphereTintFromModel,colsurf4SkyProfile,colsurf4AmbientChroma39} from './colsurf4-colonial-atmosphere';
import {surfaceGeologyProfile39} from './surface-global-geology-39';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const env:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',baseColorHex:'#937e64',iceCoverage01:0,
 pressurePascal:null,atmospherePresent:true,temperatureKelvin:240,function:'RECONSTRUCTION'};
const rgb=(s:string)=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const y=(rgb:readonly number[])=>rgb[0]!*.2126+rgb[1]!*.7152+rgb[2]!*.0722;

describe('GENESIS 39.3-HF2R3 — lunar optical parity',()=>{
 it('reads the same canonical color field used by the orbital renderer',()=>{
  const tint=colsurf4AtmosphereTintFromModel({presentationAtmosphereColorHex:'#bca356',presentationBaseColorHex:'#5566ff'});
  expect(tint).toBe('#bca356');
  for(const pressurePascal of [null,20,180,42000,101325,900000])for(const cloudCoverageFraction01 of [0,.5,1]){
   const profile=colsurf4SkyProfile({...env,atmosphereTintHex:tint,pressurePascal,cloudCoverageFraction01});
   for(const hex of [profile.skyHex,profile.horizonHex]){
    const [r,g,b]=rgb(hex);expect(r!).toBeGreaterThanOrEqual(g!);expect(g!).toBeGreaterThanOrEqual(b!);
   }
   expect(colsurf4SkyProfile({...env,atmosphereTintHex:tint,pressurePascal,cloudCoverageFraction01,baseColorHex:'#1133ff'})).toEqual(profile);
   const original=[.51,.7,.9] as const,ambient=colsurf4AmbientChroma39(profile,original);
   expect(ambient[0]).toBeGreaterThanOrEqual(ambient[2]);expect(y(ambient)).toBeCloseTo(y(original),12);
  }
  expect(colsurf4SkyProfile({...env,pressurePascal:0,atmosphereTintHex:tint}).hasAtmosphere).toBe(false);
  expect(colsurf4SkyProfile({...env,atmospherePresent:false,atmosphereTintHex:tint}).skyHex).toBe('#02040a');
  const unknown=rgb(colsurf4SkyProfile(env).skyHex);expect(unknown[0]).toBe(unknown[2]);
 });
 it('angle-weighted normals preserve an analytic plane across all ring transitions and scene scales',()=>{
  const layout=surfaceTerrainLayout39(Array.from({length:126},(_,i)=>850*((i+1)/126)**1.4),52,168),indices=surfaceTerrainIndices39(layout);
  for(const scale of [1e-8,1,1e4]){
   const positions=[0,0,0];
   for(const ring of layout.rings)for(let j=0;j<ring.sectors;j++){
    const a=2*Math.PI*j/ring.sectors,x=ring.radius*Math.cos(a)*scale,z=ring.radius*Math.sin(a)*scale;
    positions.push(x,.23*x-.41*z,z);
   }
   const n=surfaceLunarNormals39(positions,indices),normal=new THREE.Vector3(-.23,1,.41).normalize();
   expect(n.length).toBe(positions.length);
   for(let i=0;i<n.length;i+=3){
    if(Math.abs(n[i]!-normal.x)>1e-6||Math.abs(n[i+1]!-normal.y)>1e-6||Math.abs(n[i+2]!-normal.z)>1e-6)throw new Error('inconsistent plane normal');
   }
  }
 });
 it('uses the geometric normal only on the dry reconstructed lunar patch and restores the orbital material',()=>{
  const root=new THREE.Group(),site=new THREE.Group();site.position.set(0,1,0);root.add(site);
  const normalMap=new THREE.DataTexture(new Uint8Array([128,128,255,255]),1,1);
  const material=new THREE.MeshPhysicalMaterial({normalMap,bumpMap:normalMap,bumpScale:.001});
  const surface=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),material);root.add(surface);root.updateMatrixWorld(true);
  const globalGeology39=surfaceGeologyProfile39({identity:'HF2R3-optics',variant:123,radiusEarth:.27,gravityMps2:1.6,
   activity01:.05,volcanism01:0,ice01:0,liquid01:0,pressurePa:0,temperatureK:190,style:'ROCKY',moon:true})!;
  const before=Array.from(surface.geometry.getAttribute('position').array);
  const context=attachColvis3NativeTerrainT7i(surface,site,321,true,.00015,1,{...env,pressurePascal:0,atmospherePresent:false,globalGeology39},undefined,true);
  try{
   expect(context).not.toBeNull();
   const ground=site.getObjectByName('GENESIS COLSURF.6G suelo local 3D conforme al atlas orbital') as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
   expect(ground).toBeInstanceOf(THREE.Mesh);expect(ground.material.normalMap).toBeNull();expect(ground.material.bumpMap).toBeNull();
   expect(ground.material.polygonOffset).toBe(false);expect(ground.material.side).toBe(THREE.FrontSide);
   expect(ground.material.flatShading).toBe(false);expect(ground.material.customProgramCacheKey()).toContain('DRY-LUNAR-NORMAL-39.3-HF2R3');
   const p=ground.geometry.getAttribute('position'),n=ground.geometry.getAttribute('normal');
   expect(n.count).toBe(p.count);
   for(let i=0;i<n.count;i+=113){expect(n.getY(i)).toBeGreaterThan(0);expect(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))).toBeCloseTo(1,6);}
   expect(Array.from(surface.geometry.getAttribute('position').array)).toEqual(before);
   expect(material.normalMap).toBe(normalMap);
  }finally{context?.dispose();expect(surface.material).toBe(material);surface.geometry.dispose();material.dispose();normalMap.dispose();}
 },15000);
});
