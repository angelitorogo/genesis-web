import * as THREE from 'three';
import {surfaceNativeRayIndexHF4f} from './surface-native-ray-index-hf4f-39';
/** Conservative broad phase for remote radial rays. The original THREE
 * triangle intersection, material side, near/far and world transform decide
 * every hit. No approximate height or substituted vertical ray. */
export function surfaceRayBatchPERF1(){
 type Entry={geometry:THREE.BufferGeometry;index:NonNullable<ReturnType<typeof surfaceNativeRayIndexHF4f>>;proxy:THREE.Mesh;box:THREE.Box3};
 const entries=new Map<THREE.Mesh,Entry|null>();
 const queryCounts=new Map<THREE.Mesh,number>();
 const localRay=new THREE.Ray(),inverse=new THREE.Matrix4();
 const stats={queries:0,originalTriangles:0,candidateTriangles:0,fallbacks:0};
 const create=(mesh:THREE.Mesh):Entry|null=>{
  const geometry=mesh.geometry,position=geometry.getAttribute('position'),index=geometry.getIndex();
  const count=index?.count??position?.count??0;
  if(!position||count<192||Array.isArray(mesh.material)||geometry.drawRange.start!==0||geometry.drawRange.count<count||Object.keys(geometry.morphAttributes).length||mesh.raycast!==THREE.Mesh.prototype.raycast)return null;
  const positions=new Float64Array(position.count*3);
  for(let i=0;i<position.count;i++){positions[i*3]=position.getX(i);positions[i*3+1]=position.getY(i);positions[i*3+2]=position.getZ(i);}
  const grid=surfaceNativeRayIndexHF4f(positions,index?Uint32Array.from({length:index.count},(_,i)=>index.getX(i)):null);
  if(!grid)return null;
  if(!geometry.boundingSphere)geometry.computeBoundingSphere();if(!geometry.boundingBox)geometry.computeBoundingBox();
  if(!geometry.boundingBox)return null;
  const subset=new THREE.BufferGeometry();for(const [name,attribute] of Object.entries(geometry.attributes))subset.setAttribute(name,attribute);
  subset.boundingSphere=geometry.boundingSphere?.clone()??null;subset.boundingBox=geometry.boundingBox.clone();
  const proxy=new THREE.Mesh(subset,mesh.material);proxy.matrixAutoUpdate=false;
  const box=geometry.boundingBox.clone(),extent=box.getSize(new THREE.Vector3()).length();box.expandByScalar(Math.max(extent*1e-8,1e-12));
  return {geometry,index:grid,proxy,box};
 };
 const hits=(ray:THREE.Raycaster,mesh:THREE.Mesh):THREE.Intersection[]=>{
  stats.queries++;
  const total=(mesh.geometry.getIndex()?.count??mesh.geometry.getAttribute('position')?.count??0)/3;stats.originalTriangles+=total;
  const fallback=()=>{stats.fallbacks++;stats.candidateTriangles+=total;return ray.intersectObject(mesh,false);};
  if(!entries.has(mesh)){const count=(queryCounts.get(mesh)??0)+1;queryCounts.set(mesh,count);if(count<4)return fallback();entries.set(mesh,create(mesh));}
  const entry=entries.get(mesh);if(!entry||entry.geometry!==mesh.geometry||Array.isArray(mesh.material))return fallback();
  inverse.copy(mesh.matrixWorld).invert();localRay.copy(ray.ray).applyMatrix4(inverse);
  let near=0,far=Infinity;
  for(const axis of ['x','y','z'] as const){
   const o=localRay.origin[axis],d=localRay.direction[axis],lo=entry.box.min[axis],hi=entry.box.max[axis];
   if(!Number.isFinite(o)||!Number.isFinite(d))return fallback();
   if(d===0){if(o<lo||o>hi)return [];continue;}
   const a=(lo-o)/d,b=(hi-o)/d;near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));if(near>far)return [];
  }
  if(!Number.isFinite(near)||!Number.isFinite(far))return fallback();
  const a=localRay.at(near,new THREE.Vector3()),b=localRay.at(far,new THREE.Vector3());
  const candidates=entry.index.queryBoundsPERF1(Math.min(a.x,b.x),Math.max(a.x,b.x),Math.min(a.z,b.z),Math.max(a.z,b.z));
  if(candidates===null)return fallback();if(!candidates.length)return [];
  stats.candidateTriangles+=candidates.length/3;
  const proxy=entry.proxy;proxy.material=mesh.material;proxy.layers.mask=mesh.layers.mask;proxy.matrix.copy(mesh.matrixWorld);proxy.matrixWorld.copy(mesh.matrixWorld);
  proxy.geometry.setIndex(new THREE.BufferAttribute(candidates,1));
  return ray.intersectObject(proxy,false);
 };
 return {hits,stats,dispose(){for(const entry of entries.values())entry?.proxy.geometry.dispose();entries.clear();queryCounts.clear();}};
}
