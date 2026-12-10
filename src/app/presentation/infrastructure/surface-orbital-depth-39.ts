import * as THREE from 'three';

export interface OrbitalDepthEnvelope39 {readonly z:number;readonly radius:number}
/** Bounds in positive view-space Z. Preserve the source clipping planes, and
 * do not tighten through geometry that intersects the original near plane. */
export function orbitalDepthRange39(near:number,far:number,envelopes:readonly OrbitalDepthEnvelope39[]):{near:number;far:number}|null{
  if(!Number.isFinite(near)||!Number.isFinite(far)||near<=0||far<=near)return null;
  let first=Infinity,last=-Infinity;
  for(const {z,radius} of envelopes){
    if(!Number.isFinite(z)||!Number.isFinite(radius)||radius<0)return null;
    if(z+radius<near||z-radius>far)continue;
    first=Math.min(first,z-radius);last=Math.max(last,z+radius);
  }
  if(!Number.isFinite(first)||!Number.isFinite(last))return null;
  const n=Math.max(near,first*.85),f=Math.min(far,last*1.10);
  return f>n?{near:n,far:f}:null;
}
/** HF1i: camera-angle-independent bounds of the local orbital pass.
 * Ground near/far are not orbital visibility limits. Every visible point
 * satisfies z >= distance * minCos and z <= distance. Include full volumes
 * even when off screen, so rotating a stationary eye cannot change clipping. */
export function orbitalIndependentDepthRangeHF1i(groundNear:number, minCos:number,
  closest:number, farthest:number):{near:number;far:number}|null{
  if(![groundNear,minCos,closest,farthest].every(Number.isFinite)||groundNear<=0||minCos<=0||minCos>1||closest<0||farthest<=0||closest>farthest)return null;
  const far=farthest*1.10;
  const near=closest>0?closest*minCos*.85:Math.min(groundNear,far*1e-6);
  return Number.isFinite(far)&&near>0&&far>near?{near,far}:null;
}
function effectivelyVisible39(o:THREE.Object3D):boolean{
  for(let p:THREE.Object3D|null=o;p;p=p.parent)if(!p.visible)return false;
  return true;
}
function renderable39(o:THREE.Object3D):boolean{
  return o instanceof THREE.Mesh||o instanceof THREE.Line||o instanceof THREE.Points||o instanceof THREE.Sprite;
}
/** Separate the local orbit from the ground, without moving any objects or
 * changing their geometry, lights, materials, transforms or camera framing. */
export function createLocalOrbitalDepthPass39(){
  const depthCamera=new THREE.PerspectiveCamera();
  const eye=new THREE.Vector3(),ray=new THREE.Vector3();
  const world=new THREE.Matrix4(),instanceMatrix=new THREE.Matrix4();
  const sphere=new THREE.Sphere(),spriteSphere=new THREE.Sphere(new THREE.Vector3(),Math.SQRT2);
  return {render(renderer:THREE.WebGLRenderer,scene:THREE.Scene,camera:THREE.Camera,roots:readonly THREE.Object3D[]):boolean{
    if(!(camera instanceof THREE.PerspectiveCamera)||!roots.length)return false;
    scene.updateMatrixWorld(true);camera.updateWorldMatrix(true,false);
    const active=roots.filter(effectivelyVisible39);if(!active.length)return false;
    const included=new Set<THREE.Object3D>();
    eye.setFromMatrixPosition(camera.matrixWorld);
    // Projection corner rays include zoom, aspect, film offset and view offset.
    let minCos=1;
    for(const x of [-1,1])for(const y of [-1,1]){
      ray.set(x,y,0).applyMatrix4(camera.projectionMatrixInverse).normalize();
      minCos=Math.min(minCos,-ray.z);
    }
    let invalid=false,closest=Infinity,farthest=0;
    const sample=(local:THREE.Sphere,matrix:THREE.Matrix4)=>{
      // A conservative sphere under nested non-uniform transforms (including
      // shear): max column length alone is not always an enclosing scale.
      const e=matrix.elements;
      const a=e[0]!**2+e[1]!**2+e[2]!**2,b=e[4]!**2+e[5]!**2+e[6]!**2,c=e[8]!**2+e[9]!**2+e[10]!**2;
      const ab=Math.abs(e[0]!*e[4]!+e[1]!*e[5]!+e[2]!*e[6]!);
      const ac=Math.abs(e[0]!*e[8]!+e[1]!*e[9]!+e[2]!*e[10]!);
      const bc=Math.abs(e[4]!*e[8]!+e[5]!*e[9]!+e[6]!*e[10]!);
      sphere.center.copy(local.center).applyMatrix4(matrix);
      sphere.radius=local.radius*Math.sqrt(Math.max(a+ab+ac,b+ab+bc,c+ac+bc));
      const distance=sphere.center.distanceTo(eye);
      if(!Number.isFinite(sphere.radius)||!Number.isFinite(distance)){invalid=true;return;}
      closest=Math.min(closest,Math.max(0,distance-sphere.radius));farthest=Math.max(farthest,distance+sphere.radius);
    };
    for(const root of active)root.traverseVisible(o=>{
      if(!renderable39(o)||included.has(o))return;
      included.add(o);if(!o.layers.test(camera.layers))return;
      if(o instanceof THREE.Sprite){sample(spriteSphere,o.matrixWorld);return;}
      if(!(o instanceof THREE.Mesh||o instanceof THREE.Line||o instanceof THREE.Points)){invalid=true;return;}
      const geometry=o.geometry;if(!geometry.boundingSphere)geometry.computeBoundingSphere();
      const local=geometry.boundingSphere;if(!local){invalid=true;return;}
      // Scan actual instance transforms, not the empty central volume of a ring
      // or a stale aggregate bound. No camera frustum/ground far-plane filter.
      if(o instanceof THREE.InstancedMesh){for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,instanceMatrix);world.multiplyMatrices(o.matrixWorld,instanceMatrix);sample(local,world);
      }}else sample(local,o.matrixWorld);
    });
    if(!included.size)return false;
    const range=invalid?null:orbitalIndependentDepthRangeHF1i(camera.near,minCos,closest,farthest);
    // Invalid/empty bounds fall back to the original camera, without clipping.
    let opticalCamera:THREE.Camera=camera;
    if(range){
      depthCamera.copy(camera,false);camera.matrixWorld.decompose(depthCamera.position,depthCamera.quaternion,depthCamera.scale);
      depthCamera.matrixAutoUpdate=true;depthCamera.matrixWorldAutoUpdate=true;depthCamera.updateMatrixWorld(true);
      depthCamera.near=range.near;depthCamera.far=range.far;depthCamera.updateProjectionMatrix();opticalCamera=depthCamera;
    }
    const masks=new Map<THREE.Object3D,number>();
    const background=scene.background;
    try{
      // Only renderables are masked: lights and their targets stay in the
      // original scene, and child visibility/parent transformations stay put.
      scene.traverse(o=>{if(renderable39(o)&&!included.has(o)){masks.set(o,o.layers.mask);o.layers.mask=0;}});
      scene.background=null;renderer.clearDepth();renderer.render(scene,opticalCamera);
      return true;
    }finally{for(const [o,mask] of masks)o.layers.mask=mask;scene.background=background;}
  }};
}
