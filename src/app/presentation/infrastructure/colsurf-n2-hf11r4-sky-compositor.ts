import * as THREE from 'three';
import {hf11r4SkyBatches,hf11r4HorizonCutoff} from './colsurf-n2-hf11r4-optics';
import {createLocalOrbitalDepthPass39} from './surface-orbital-depth-39';
import {hf11r5DepthRange} from './colsurf-n2-hf11r5-optics';

/** Each globe keeps its own depth buffer (solid, rings, shells). Different
 * bodies are composited far-to-near in physical order. The terrain is rendered
 * last, so it occludes the sky independently of artificial sky mesh depth. */
export interface HF11R4SkyDraw {readonly id:string;readonly distancePlanetRadii:number;readonly object:THREE.Object3D;readonly direction:THREE.Vector3;readonly visualAngle:number;readonly inFrame:boolean;readonly renderDistance?:number;readonly renderRadius?:number;readonly near405HF1?:number}
export function hf11r4SkyCompositor(){
  const sky=new THREE.Scene();
  const orbitalDepth39=createLocalOrbitalDepthPass39();
  let depthCamera:THREE.PerspectiveCamera|undefined;
  const skyDepthCamera=(camera:THREE.Camera,batch:readonly HF11R4SkyDraw[]):THREE.Camera=>{
    // Legacy callers without enclosing volumes keep their original camera.
    if(!batch.every(b=>b.renderDistance!==undefined&&b.renderRadius!==undefined)||!(camera instanceof THREE.PerspectiveCamera))return camera;
    camera.updateWorldMatrix(true,false);
    // Four corner rays bound every ray actually inside the perspective view.
    let minCos=1;
    for(const x of [-1,1])for(const y of [-1,1]){
      const ray=new THREE.Vector3(x,y,0).applyMatrix4(camera.projectionMatrixInverse).normalize();
      minCos=Math.min(minCos,-ray.z);
    }
    const range=hf11r5DepthRange(camera.near,camera.far,minCos,batch.map(b=>({distance:b.renderDistance!,radius:b.renderRadius!})));
    const localNear405HF1=batch.map(b=>b.near405HF1).filter((n):n is number=>n!==undefined&&Number.isFinite(n)&&n>0);
    if(!range&&!localNear405HF1.length)return camera;
    // An immersed ring envelope may contain the eye, so the legacy
    // distance-minus-radius near bound is not defined. Only this sky pass
    // gets a closer near plane; the native terrain camera remains unchanged.
    const near=localNear405HF1.length?Math.min(range?.near??camera.near,...localNear405HF1)*minCos:range!.near;
    const far=range?.far??Math.min(camera.far,Math.max(...batch.map(b=>b.renderDistance!+b.renderRadius!))*1.05);
    if(!(near>0&&far>near))return camera;
    depthCamera??=new THREE.PerspectiveCamera();
    depthCamera.copy(camera,false);
    camera.matrixWorld.decompose(depthCamera.position,depthCamera.quaternion,depthCamera.scale);
    depthCamera.matrixAutoUpdate=true;depthCamera.matrixWorldAutoUpdate=true;
    depthCamera.updateMatrixWorld(true);
    depthCamera.near=near;depthCamera.far=far;
    depthCamera.updateProjectionMatrix();
    return depthCamera;
  };
  return {render(renderer:THREE.WebGLRenderer,scene:THREE.Scene,camera:THREE.Camera,
    background:readonly THREE.Object3D[],bodies:readonly HF11R4SkyDraw[],localOrbitalRoots39:readonly THREE.Object3D[]=[],naturalShadow4011=false):void{
    const savedBackground=scene.background,autoClear=renderer.autoClear,clipping=renderer.localClippingEnabled;
    const autoReset=renderer.info.autoReset;
    const shadowEnabled=renderer.shadowMap?.enabled;
    const all=[...background,...bodies.map(b=>b.object)];
    const localVisibility39=new Map<THREE.Object3D,boolean>();
    // Bodies not in the frustum are also removed from the terrain pass.
    try{
      if(autoReset)renderer.info.reset();
      renderer.info.autoReset=false;
      renderer.localClippingEnabled=true;
      renderer.autoClear=true;
      sky.background=savedBackground;
      sky.add(...background);
      renderer.render(sky,camera);
      sky.background=null;
      sky.remove(...background);
      renderer.autoClear=false;
      for(const batch of hf11r4SkyBatches(bodies.filter(b=>b.inFrame&&b.object.visible))){
        const objects=batch.map(body=>body.object);
        sky.add(...objects);
        renderer.clearDepth();
        renderer.render(sky,skyDepthCamera(camera,batch));
        sky.remove(...objects);
      }
      for(const object of all)if(object.parent===scene)scene.remove(object);
      // Do not clear the composed colour buffer. Opaque terrain and its own
      // transparency are evaluated with a fresh depth buffer.
      renderer.localClippingEnabled=clipping;
      // Local orbital assets are nearer than the projected celestial sky,
      // but outside the observed body. Ground/structures occlude them last.
      if(orbitalDepth39.render(renderer,scene,camera,localOrbitalRoots39)){
        for(const root of localOrbitalRoots39){if(localVisibility39.has(root))continue;localVisibility39.set(root,root.visible);root.visible=false;}
      }
      renderer.clearDepth();
      scene.background=null;
      if(naturalShadow4011&&renderer.shadowMap)renderer.shadowMap.enabled=true;
      renderer.render(scene,camera);
    }finally{
      for(const [object,visible] of localVisibility39)object.visible=visible;
      sky.background=null;
      for(const object of all)if(object.parent!==scene)scene.add(object);
      scene.background=savedBackground;
      renderer.autoClear=autoClear;
      renderer.localClippingEnabled=clipping;
      renderer.info.autoReset=autoReset;
      if(renderer.shadowMap&&shadowEnabled!==undefined)renderer.shadowMap.enabled=shadowEnabled;
    }
  }};
}
/** One cached plane per body. Custom atmosphere shader uses the same plane
 * as standard PBR materials, without relying on unsupported shader chunks. */
export function hf11r4BindHorizon(root:THREE.Object3D,exclude:readonly THREE.Object3D[]=[]):THREE.Plane{
  const plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
  const seen=new Set<THREE.Material>(),excluded=new Set<THREE.Object3D>();
  for(const layer of exclude)layer.traverse(obj=>excluded.add(obj));
  root.traverse(obj=>{
    if(excluded.has(obj))return;
    if(!(obj instanceof THREE.Mesh)&&!(obj instanceof THREE.Sprite))return;
    for(const material of Array.isArray(obj.material)?obj.material:[obj.material]){
      if(seen.has(material))continue;seen.add(material);
      if(material instanceof THREE.ShaderMaterial){
        material.uniforms['hf11r4HorizonNormal']={value:plane.normal};
        material.vertexShader='varying vec3 vHF11R4Ray;\n'+material.vertexShader.replace(/void\s+main\s*\(\s*\)\s*\{/,
          match=>match+'\n vHF11R4Ray = (modelMatrix * vec4(position,1.0)).xyz - cameraPosition;\n');
        material.fragmentShader='varying vec3 vHF11R4Ray;\nuniform vec3 hf11r4HorizonNormal;\n'+material.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,
          match=>match+'\n if(dot(vHF11R4Ray,hf11r4HorizonNormal)<0.0) discard;\n');
      }else material.clippingPlanes=[plane];
      material.needsUpdate=true;
    }
  });
  return plane;
}
export function hf11r4UpdateHorizon(plane:THREE.Plane,cameraPosition:THREE.Vector3,normal:THREE.Vector3,
  direction:THREE.Vector3,elevation:number,physical:number,visual:number):void{
  const cutoff=hf11r4HorizonCutoff(elevation,physical,visual);
  const horizontal=direction.clone().addScaledVector(normal,-normal.dot(direction));
  if(horizontal.lengthSq()>1e-12)horizontal.normalize();
  plane.normal.copy(normal).multiplyScalar(Math.cos(cutoff)).addScaledVector(horizontal,-Math.sin(cutoff)).normalize();
  plane.constant=-plane.normal.dot(cameraPosition);
}
