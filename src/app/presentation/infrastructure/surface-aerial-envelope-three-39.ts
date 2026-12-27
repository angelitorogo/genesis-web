/** Three.js adapter. Surface vertices are read in the SAME frame as the camera. */
import * as THREE from 'three';
import {createAerialEnvelope39,type AerialEnvelope39,type AerialTriangleMesh39} from './surface-aerial-camera-39';
/** Relative local transform without multiplying and undoing the animated
 * common world ancestor. Keeps static CPU cache identities stable. */
export function surfaceRelativeMatrix403(from:THREE.Object3D,to:THREE.Object3D):THREE.Matrix4{
 const ancestors=new Set<THREE.Object3D>();for(let p:THREE.Object3D|null=from;p;p=p.parent)ancestors.add(p);
 let common:THREE.Object3D|null=to;while(common&&!ancestors.has(common))common=common.parent;
 const manual=(object:THREE.Object3D)=>{for(let p:THREE.Object3D|null=object;p&&p!==common;p=p.parent)if(!p.matrixWorldAutoUpdate)return true;return false;};
 if(!common||manual(from)||manual(to)){from.updateWorldMatrix(true,false);to.updateWorldMatrix(true,false);return to.matrixWorld.clone().invert().multiply(from.matrixWorld);}
 const chain=(object:THREE.Object3D)=>{const m=new THREE.Matrix4();for(let p:THREE.Object3D|null=object;p&&p!==common;p=p.parent){if(p.matrixAutoUpdate)p.updateMatrix();m.premultiply(p.matrix);}return m;};
 return chain(to).invert().multiply(chain(from));
}
export function aerialEnvelopeFromMeshes39(site:THREE.Object3D,meshes:readonly (THREE.Mesh|undefined|null)[],nativeCut?:AerialTriangleMesh39['nativeCut'],fallbackY=0):AerialEnvelope39{
 site.updateWorldMatrix(true,false);
 const point=new THREE.Vector3();
 const data:AerialTriangleMesh39[]=[];
 for(let j=0;j<meshes.length;j++){
  const mesh=meshes[j];if(!mesh||!mesh.visible)continue;
  const matrix=surfaceRelativeMatrix403(mesh,site);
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
