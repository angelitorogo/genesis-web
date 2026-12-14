/** HF6c: native VIDA 38.6 sites were sized for orbital readability, not
 * inspection. Measure their actual geometry (including individual instances)
 * in the native site frame and reconcile only these legacy assemblies with
 * the HF5/HF6 surface-city scale. Never touch confirmed COLVIS sites. */
import * as THREE from 'three';
import type {UrbanReliefAnchorHF4R2} from './surface-urban-relief-hf4r2-39';

// Comparable to the HF5 core district radius (4.5 * .0011) and the
// tallest HF6 core building (height factor <= 3.875 * .0011).
const MAX_FOOTPRINT=.0035;
const MAX_HEIGHT=.0035;

export function nativeSurfaceScaleHF6c(native:THREE.Group,surface:THREE.Mesh):{factor:number;footprint:number}|null{
 native.updateWorldMatrix(true,true);surface.updateWorldMatrix(true,false);
 surface.geometry.computeBoundingSphere();
 const radius=surface.geometry.boundingSphere?.radius??0;
 if(!Number.isFinite(radius)||radius<=0)return null;
 const toNative=native.matrixWorld.clone().invert();
 const toBody=surface.matrixWorld.clone().invert().multiply(native.matrixWorld);
 const bodyScale=new THREE.Vector3().setFromMatrixScale(toBody).divideScalar(radius);
 if(!bodyScale.toArray().every(v=>Number.isFinite(v)&&v>0))return null;
 let footprint=0,height=0;
 native.traverse(o=>{
  if(!(o instanceof THREE.Mesh))return;
  o.geometry.computeBoundingBox();const bounds=o.geometry.boundingBox;
  if(!bounds||bounds.isEmpty())return;
  const frame=toNative.clone().multiply(o.matrixWorld);
  const count=o instanceof THREE.InstancedMesh?o.count:1;
  for(let i=0;i<count;i++){
   const m=new THREE.Matrix4();if(o instanceof THREE.InstancedMesh)o.getMatrixAt(i,m);
   const b=bounds.clone().applyMatrix4(frame.clone().multiply(m));
   if(b.isEmpty())continue;
   const x=Math.max(Math.abs(b.min.x),Math.abs(b.max.x))*bodyScale.x;
   const z=Math.max(Math.abs(b.min.z),Math.abs(b.max.z))*bodyScale.z;
   footprint=Math.max(footprint,Math.hypot(x,z));
   height=Math.max(height,Math.abs(b.min.y)*bodyScale.y,Math.abs(b.max.y)*bodyScale.y);
  }
 });
 if(!Number.isFinite(footprint)||!Number.isFinite(height)||footprint<=0)return null;
 const factor=Math.min(1,MAX_FOOTPRINT/footprint,height>0?MAX_HEIGHT/height:1);
 return {factor,footprint:footprint*factor};
}

/** Compute the same envelope BEFORE the terrain is built; no temporary
 * mutation of the native site or its orbital LOD is necessary. */
export function nativeSurfaceReliefAnchorHF6c(native:THREE.Group,surface:THREE.Mesh):UrbanReliefAnchorHF4R2|null{
 const sizing=nativeSurfaceScaleHF6c(native,surface);if(!sizing)return null;
 const d=surface.worldToLocal(native.getWorldPosition(new THREE.Vector3())).normalize();
 if(d.lengthSq()<.99)return null;
 // Reserve a small local access margin, not a second orbital-sized plateau.
 const inner=sizing.footprint+.0002;
 return {direction:d.toArray(),inner,outer:inner+.001};
}
