/** Three.js adapter. Surface vertices are read in the SAME frame as the camera. */
import * as THREE from 'three';
import {createAerialEnvelope39,type AerialEnvelope39,type AerialTriangleMesh39} from './surface-aerial-camera-39';
export function aerialEnvelopeFromMeshes39(site:THREE.Object3D,meshes:readonly (THREE.Mesh|undefined|null)[],nativeCut?:AerialTriangleMesh39['nativeCut'],fallbackY=0):AerialEnvelope39{
 site.updateWorldMatrix(true,false);
 const inverse=site.matrixWorld.clone().invert(),matrix=new THREE.Matrix4(),point=new THREE.Vector3();
 const data:AerialTriangleMesh39[]=[];
 for(let j=0;j<meshes.length;j++){
  const mesh=meshes[j];if(!mesh||!mesh.visible)continue;
  mesh.updateWorldMatrix(true,false);matrix.multiplyMatrices(inverse,mesh.matrixWorld);
  const attr=mesh.geometry.getAttribute('position'),index=mesh.geometry.getIndex();if(!attr)continue;
  const positions=new Float64Array(attr.count*3);
  for(let i=0;i<attr.count;i++){
   point.set(attr.getX(i),attr.getY(i),attr.getZ(i)).applyMatrix4(matrix);
   positions[i*3]=point.x;positions[i*3+1]=point.y;positions[i*3+2]=point.z;
  }
  data.push({positions,indices:index?Uint32Array.from({length:index.count},(_,i)=>index.getX(i)):null,...(j===0&&nativeCut?{nativeCut}:{})});
 }
 return createAerialEnvelope39(data,fallbackY);
}

/** Conservative world-space radius whose points fit in the local clearance
 * cube, even with oblate or non-uniformly scaled ancestors. */
export function aerialWorldClearance39(site:THREE.Object3D,localClearance:number):number{
 site.updateWorldMatrix(true,false);
 const e=site.matrixWorld.clone().invert().elements;
 const maxRow=Math.max(Math.hypot(e[0]!,e[4]!,e[8]!),Math.hypot(e[1]!,e[5]!,e[9]!),Math.hypot(e[2]!,e[6]!,e[10]!));
 return localClearance/Math.max(maxRow,1e-20);
}
