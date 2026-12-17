import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {attachSurfaceRimSealHF9,SURFACE_RIM_SEAL_NAME_HF9} from './surface-rim-seal-three-hf9-396';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,baseColorHex:'#b18b5f',pressurePascal:101325,temperatureKelvin:284,function:'HABITATION'};

describe('GENESIS 39.6-HF9 · integration with the final Three.js terrain',()=>{
 it.each([THREE.FrontSide,THREE.DoubleSide])('copies the real edge attributes, keeps contact geometry and disposes resources (side %s)',side=>{
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute([0,.2,0,-1,.2,-1,1,.2,-1,1,.2,1,-1,.2,1],3));
  geometry.setIndex([0,2,1,0,3,2,0,4,3,0,1,4]);geometry.computeVertexNormals();
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute([.5,.5,.1,.2,.3,.2,.3,.8,.1,.8],2));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(Array.from({length:15},(_,i)=>(i+1)/16),3));
  geometry.setAttribute('snowGroundHF4',new THREE.Float32BufferAttribute([0,.2,.3,.4,.5],1));
  geometry.setAttribute('beachHF8',new THREE.Float32BufferAttribute([0,0,-1,.5,-2,.2,-3,0,-1,.9],2));
  geometry.setAttribute('aquaBedDepth',new THREE.Float32BufferAttribute([0,-1,-2,-3,-4],1));
  const groundMaterial=new THREE.MeshStandardMaterial({side,vertexColors:true,fog:true,depthWrite:true});
  groundMaterial.onBeforeCompile=shader=>{shader.fragmentShader+='\n// retained final material';};
  groundMaterial.customProgramCacheKey=()=> 'existing-final-material';
  const terrain=new THREE.Mesh(geometry,groundMaterial),nativeGeometry=new THREE.PlaneGeometry(6,6);
  nativeGeometry.rotateX(-Math.PI/2);
  const nativeMaterial=new THREE.MeshStandardMaterial(),native=new THREE.Mesh(nativeGeometry,nativeMaterial);
  const sourcePos=Array.from(geometry.getAttribute('position').array),sourceIx=Array.from(geometry.getIndex()!.array);
  const result=attachSurfaceRimSealHF9(terrain,native,new THREE.Matrix4(),1,4,-2,.001)!;
  try{
   expect(result.mesh.parent).toBe(terrain);expect(result.mesh.material.side).toBe(THREE.DoubleSide);
   expect(groundMaterial.side).toBe(side);expect(result.mesh.material.fog).toBe(true);
   expect(result.mesh.material.customProgramCacheKey()).toBe('existing-final-material|GENESIS.39.6.HF9.rim');
   const shader={vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader,uniforms:{}};
   result.mesh.material.onBeforeCompile(shader as never,null as never);
   expect(shader.fragmentShader).toContain('// retained final material');
   expect(shader.fragmentShader).toContain('GENESIS HF9 outward rim normal');
   expect(shader.fragmentShader).not.toContain('gl_FrontFacing');
   expect(groundMaterial.customProgramCacheKey()).toBe('existing-final-material');
   expect(result.mesh.castShadow).toBe(false);expect(result.mesh.material.depthWrite).toBe(true);
   for(const [name,attribute] of Object.entries(geometry.attributes)){
    const seam=result.mesh.geometry.getAttribute(name);
    expect(seam.count).toBe(result.mesh.geometry.getAttribute('position').count);
    for(let i=0;i<4;i++)for(let c=0;c<attribute.itemSize;c++)expect(seam.getComponent(i,c)).toBe(attribute.getComponent(i+1,c));
   }
   expect(Array.from(geometry.getAttribute('position').array)).toEqual(sourcePos);
   expect(Array.from(geometry.getIndex()!.array)).toEqual(sourceIx);
   const ray=new THREE.Raycaster(new THREE.Vector3(2,.1,0),new THREE.Vector3(-1,0,0));
   expect(ray.intersectObject(result.mesh,false)).toEqual([]);
  }finally{result.dispose();result.dispose();}
  expect(terrain.children).toHaveLength(0);
  geometry.dispose();groundMaterial.dispose();nativeGeometry.dispose();nativeMaterial.dispose();
 });
 it('installs a single render-only seal in the actual detailed surface pipeline',()=>{
  const root=new THREE.Group(),site=new THREE.Group();site.position.set(0,1,0);root.add(site);
  const material=new THREE.MeshStandardMaterial(),surface=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),material);
  root.add(surface);root.updateMatrixWorld(true);
  const before=Array.from(surface.geometry.getAttribute('position').array),context=attachColvis3NativeTerrainT7i(surface,site,321,false,.00015,1,env,undefined,true)!;
  try{
   expect(context).not.toBeNull();
   const ground=site.getObjectByName('GENESIS COLSURF.6G suelo local 3D conforme al atlas orbital') as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
   const seal=ground.getObjectByName(SURFACE_RIM_SEAL_NAME_HF9) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
   expect(seal).toBeInstanceOf(THREE.Mesh);expect(seal.material).not.toBe(ground.material);
   expect(seal.material.map).toBe(ground.material.map);
   expect(seal.material.customProgramCacheKey()).toBe(`${ground.material.customProgramCacheKey()}|GENESIS.39.6.HF9.rim`);
   const info=seal.userData['rimSealHF9'] as {sectors:number;offset:number;unsupportedEdges:number};
   expect(info.sectors).toBeGreaterThanOrEqual(168);expect(info.unsupportedEdges).toBe(0);
   const pos=ground.geometry.getAttribute('position'),rim=seal.geometry.getAttribute('position');
   for(let i=0;i<info.sectors;i++){
    expect(rim.getX(i)).toBe(pos.getX(info.offset+i));expect(rim.getY(i)).toBe(pos.getY(info.offset+i));expect(rim.getZ(i)).toBe(pos.getZ(info.offset+i));
   }
   const contact=context.sampleGroundAt(0,0),vertices=Array.from(rim.array);
   for(const zoom of [.002,.32,1,4]){context.setZoom(zoom);expect(context.sampleGroundAt(0,0)).toBe(contact);expect(Array.from(rim.array)).toEqual(vertices);}
   expect(Array.from(surface.geometry.getAttribute('position').array)).toEqual(before);
  }finally{context?.dispose();}
  expect(site.children).toHaveLength(0);expect(surface.material).toBe(material);
  surface.geometry.dispose();material.dispose();
 },15000);
});
