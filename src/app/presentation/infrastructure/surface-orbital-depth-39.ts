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
  const frustum=new THREE.Frustum(),projectionView=new THREE.Matrix4();
  const world=new THREE.Matrix4(),instanceMatrix=new THREE.Matrix4();
  const sphere=new THREE.Sphere(),viewPoint=new THREE.Vector3();
  return {render(renderer:THREE.WebGLRenderer,scene:THREE.Scene,camera:THREE.Camera,roots:readonly THREE.Object3D[]):boolean{
    if(!(camera instanceof THREE.PerspectiveCamera)||!roots.length)return false;
    scene.updateMatrixWorld(true);camera.updateWorldMatrix(true,false);
    const active=roots.filter(effectivelyVisible39);if(!active.length)return false;
    const included=new Set<THREE.Object3D>(),envelopes:OrbitalDepthEnvelope39[]=[];
    projectionView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(projectionView);
    let invalid=false;
    const sample=(local:THREE.Sphere,matrix:THREE.Matrix4)=>{
      sphere.copy(local).applyMatrix4(matrix);
      if(!Number.isFinite(sphere.radius)||!Number.isFinite(sphere.center.lengthSq())){invalid=true;return;}
      if(!frustum.intersectsSphere(sphere))return;
      viewPoint.copy(sphere.center).applyMatrix4(camera.matrixWorldInverse);
      envelopes.push({z:-viewPoint.z,radius:sphere.radius});
    };
    for(const root of active)root.traverseVisible(o=>{
      if(!renderable39(o)||included.has(o))return;
      included.add(o);if(!o.layers.test(camera.layers))return;
      if(!(o instanceof THREE.Mesh)){invalid=true;return;}
      const geometry=o.geometry;if(!geometry.boundingSphere)geometry.computeBoundingSphere();
      const local=geometry.boundingSphere;if(!local){invalid=true;return;}
      // A whole ring can enclose the eye. Bound its actual individual boxes,
      // not the sphere enclosing all the empty space inside the ring.
      if(o instanceof THREE.InstancedMesh){for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,instanceMatrix);world.multiplyMatrices(o.matrixWorld,instanceMatrix);sample(local,world);
      }}else sample(local,o.matrixWorld);
    });
    if(!included.size)return false;
    const range=invalid?null:orbitalDepthRange39(camera.near,camera.far,envelopes);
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
