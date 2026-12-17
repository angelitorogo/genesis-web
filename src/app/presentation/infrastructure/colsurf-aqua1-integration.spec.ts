import {describe,it,expect,vi} from 'vitest';
import * as THREE from 'three';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const env:Colsurf3Environment={moon:false,surfaceStyle:'OCEAN',iceCoverage01:0,baseColorHex:'#746c59',pressurePascal:100000,temperatureKelvin:290,function:'EXTRACTION',atmospherePresent:true};
function fixture(wet:boolean){
 const root=new THREE.Group(),site=new THREE.Group();site.position.set(0,1,0);root.add(site);
 const map=new THREE.DataTexture(new Uint8Array(65*32*4).fill(180),65,32,THREE.RGBAFormat);
 map.userData['genesisAqua1ClassAtlas']={width:65,height:32,mask:new Uint8Array(65*32).fill(wet?1:2)};
 const material=new THREE.MeshStandardMaterial({map});const surface=new THREE.Mesh(new THREE.SphereGeometry(1,64,48),material);root.add(surface);
 const building=new THREE.InstancedMesh(new THREE.BoxGeometry(.0006,.0008,.0006),new THREE.MeshStandardMaterial(),1);
 building.userData['colonialVisual386c']=true;building.setMatrixAt(0,new THREE.Matrix4().makeTranslation(0,.0004,0));site.add(building);
 root.updateMatrixWorld(true);return {root,site,surface,material,map,building};
}
describe('COLSURF.AQUA.1 integración real Three.js',()=>{
 it.each([false,true])('separa el agua y restaura la arquitectura (moon=%s)',moon=>{
  const {site,surface,building,material,map}=fixture(true);const original=new THREE.Matrix4();building.getMatrixAt(0,original);const position=site.position.clone();
  const context=attachColvis3NativeTerrainT7i(surface,site,321,moon,.002,1,{...env,moon});expect(context).not.toBeNull();
  const water=site.getObjectByName('COLSURF.AQUA.1 superficie líquida');expect(water).toBeInstanceOf(THREE.Mesh);
  const contact=context!.environmentWaterContact396?.(0,0);
  expect(contact?.kind).toBe('BASIN');expect(contact?.hydrology?.kind).toBe('OPEN_WATER');
  expect(contact?.shore).toBeGreaterThan(0);expect(context!.environmentWaterContact396?.(NaN,0)).toBeNull();
  expect(site.getObjectByName('COLSURF.AQUA.1 plataforma colonial')).toBeInstanceOf(THREE.Group);
  expect(context!.aquaTargetOffset).toBeGreaterThan(0);expect(site.position.equals(position)).toBe(true);
  const after=new THREE.Matrix4();building.getMatrixAt(0,after);
  expect(after.elements[13]).toBeGreaterThan(original.elements[13]!);
  expect(after.elements.filter((_,i)=>i!==13)).toEqual(original.elements.filter((_,i)=>i!==13));
  if(water instanceof THREE.Mesh){const p=water.geometry.getAttribute('position');const depth=water.geometry.getAttribute('aquaDepth');
   expect(depth.count).toBe(p.count);for(let i=0;i<p.count;i+=113)expect(depth.getX(i)).toBeGreaterThan(0);}
  context!.updateAqua(120,new THREE.Color('#445577'),[]);context!.updateAqua(-120,null,[]);
  context!.dispose();context!.dispose();building.getMatrixAt(0,after);expect(after.equals(original)).toBe(true);expect(site.position.equals(position)).toBe(true);
  expect(surface.material).toBe(material);expect(site.getObjectByName('COLSURF.AQUA.1 superficie líquida')).toBeUndefined();
  surface.geometry.dispose();material.dispose();map.dispose();building.geometry.dispose();(building.material as THREE.Material).dispose();building.dispose();
 },15000);
 it('HF1R4 no vuelve a leer las geometrías del agua al orbitar, elevar o girar la cámara',()=>{
  const {root,site,surface,material,map,building}=fixture(true);
  const context=attachColvis3NativeTerrainT7i(surface,site,321,false,.002,1,env)!;
  const water=site.getObjectByName('COLSURF.AQUA.1 superficie líquida') as THREE.Mesh;
  const camera=new THREE.PerspectiveCamera(60,1,.00001,10);
  const source={x:0,y:1,z:0,weight01:1,angularRadiusRadians:.006,directTransmissionHF14:1};
  const setEye=(x:number,y:number,z:number)=>{
   camera.position.copy(site.localToWorld(new THREE.Vector3(x,y,z)));
   camera.lookAt(site.getWorldPosition(new THREE.Vector3()));
   context.updateFrame(camera);context.updateAqua(120,null,[source]);
  };
  try{
   setEye(.01,.009,.012);
   const attributes=vi.spyOn(water.geometry,'getAttribute'),indices=vi.spyOn(water.geometry,'getIndex');
   try{
    for(let i=0;i<24;i++)setEye(.014*Math.sin(i*.17),.009+.004*Math.cos(i*.17),.014*Math.cos(i*.17));
    for(let i=0;i<12;i++){
     camera.rotation.y+=.2;camera.zoom=1+i*.1;camera.updateProjectionMatrix();
     context.updateFrame(camera);context.updateAqua(120-i,null,[source]);
    }
    root.rotation.y=.4;root.updateMatrixWorld(true);setEye(.01,.009,.012);
    expect(attributes).not.toHaveBeenCalled();expect(indices).not.toHaveBeenCalled();
   }finally{attributes.mockRestore();indices.mockRestore();}
  }finally{
   context.dispose();surface.geometry.dispose();material.dispose();map.dispose();
   building.geometry.dispose();(building.material as THREE.Material).dispose();building.dispose();
  }
 },15000);
 it('no inventa océanos en un atlas seco',()=>{
  const {site,surface,material,map,building}=fixture(false);const c=attachColvis3NativeTerrainT7i(surface,site,321,false,.002,1,env)!;
  expect(c).not.toBeNull();expect(c.aquaTargetOffset).toBe(0);expect(site.getObjectByName('COLSURF.AQUA.1 superficie líquida')).toBeUndefined();
  expect(c.environmentWaterContact396?.(0,0)?.kind).toBe('DRY');c.dispose();
  surface.geometry.dispose();material.dispose();map.dispose();building.geometry.dispose();(building.material as THREE.Material).dispose();building.dispose();
 // The full coverage run measured 15.215 s for this real terrain fixture.
 },30000);
});
