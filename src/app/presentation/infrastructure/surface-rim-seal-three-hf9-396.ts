import * as THREE from 'three';
import {surfaceRimSealHF9} from './surface-rim-seal-hf9-396';

export const SURFACE_RIM_SEAL_NAME_HF9='GENESIS 39.6-HF9 sellado del perímetro superficial';

/** Install after the final terrain material, including HF6 snow, HF8 beach
 * and the bed-depth attribute. This child inherits the actual patch transform
 * and visibility; it is deliberately not a support/horizon/water mesh. */
export function attachSurfaceRimSealHF9(
 terrain:THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>,native:THREE.Mesh,
 nativeToSite:THREE.Matrix4,offset:number,sectors:number,centreY:number,footprint:number,
):{mesh:THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;dispose:()=>void}|null{
 const original=terrain.geometry,position=original.getAttribute('position'),nativePosition=native.geometry.getAttribute('position');
 if(!position||!nativePosition||!Number.isInteger(offset)||!Number.isInteger(sectors)||offset<0||sectors<3||offset+sectors>position.count||
    !Number.isFinite(footprint)||footprint<=0)return null;
 const rim=new Float32Array(sectors*3),nativePoints=new Float64Array(nativePosition.count*3),point=new THREE.Vector3();
 for(let i=0;i<sectors;i++){
  const v=offset+i;rim.set([position.getX(v),position.getY(v),position.getZ(v)],i*3);
 }
 for(let i=0;i<nativePosition.count;i++){
  point.set(nativePosition.getX(i),nativePosition.getY(i),nativePosition.getZ(i)).applyMatrix4(nativeToSite);
  nativePoints.set([point.x,point.y,point.z],i*3);
 }
 const nativeIndex=native.geometry.getIndex();
 const nativeIndices=nativeIndex?Uint32Array.from({length:nativeIndex.count},(_,i)=>nativeIndex.getX(i)):null;
 const clearance=Math.max(footprint*.02,Math.abs(centreY)*2e-6);
 const seal=surfaceRimSealHF9(rim,nativePoints,nativeIndices,centreY,clearance);
 if(!seal)return null;
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.BufferAttribute(seal.positions,3));
 geometry.setIndex(new THREE.BufferAttribute(seal.indices,1));
 // Inherit the exact edge UV, color, normals and custom material attributes.
 // Do not recompute normals across the vertical seal (would darken the rim).
 for(const [name,attribute] of Object.entries(original.attributes)){
  if(name==='position')continue;
  const size=attribute.itemSize,values=new Float32Array(seal.sources.length*size);
  for(let i=0;i<seal.sources.length;i++)for(let c=0;c<size;c++){
   const source=seal.sources[i]!,a=attribute.getComponent(offset+source.a,c),b=attribute.getComponent(offset+source.b,c);
   values[i*size+c]=a+(b-a)*source.t;
  }
  geometry.setAttribute(name,new THREE.BufferAttribute(values,size));
 }
 const ground=terrain.material;
 // The vertical join is a surface continuation, NOT a cave wall. Keep its
 // copied outward terrain normals even when it is seen from the reverse
 // side. Otherwise Three's DoubleSide flip produces a black ribbon at the
 // horizon. The curtain has rank-one UVs: never evaluate mineral bump/normal
 // maps as if those UVs described new vertical geological terrain.
 const material=ground.clone();
 material.side=THREE.DoubleSide;material.flatShading=false;
 material.normalMap=null;material.bumpMap=null;material.bumpScale=0;
 const compile=ground.onBeforeCompile,key=ground.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{
  compile.call(material,shader,renderer);
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin)
   .replace(/\bgl_FrontFacing\b/g,'true');
  // The actual lighting, fog, albedo, snow, beach and shadow logic is still
  // inherited. Only the seal's optical basis is pinned to the rim normals.
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
   '#ifndef FLAT_SHADED\nnormal=normalize(vNormal); // GENESIS HF9 outward rim normal\n#endif\n#include <emissivemap_fragment>');
 };
 material.customProgramCacheKey=()=>`${key}|GENESIS.39.6.HF9.rim`;
 material.needsUpdate=true;
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name=SURFACE_RIM_SEAL_NAME_HF9;
 mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=terrain.receiveShadow;
 mesh.raycast=()=>{}; // Optical only: never replace terrain contact/navigation.
 mesh.userData['rimSealHF9']={sectors,offset,unsupportedEdges:seal.unsupportedEdges,upperSegments:seal.upperSegments,clearance};
 terrain.add(mesh);
 let disposed=false;
 return {mesh,dispose:()=>{
  if(disposed)return;disposed=true;terrain.remove(mesh);geometry.dispose();material.dispose();
 }};
}
