import * as THREE from 'three';
import {refractedMask4112,refractedVertex4112,tangentVertical4112} from './stellar-refraction-4112';

/** Per-star, per-view uniforms. No shared material or geometry is mutated. */
export function bindSurfaceRefraction4112(core:THREE.Mesh<THREE.SphereGeometry,THREE.ShaderMaterial>,sprites:readonly THREE.Sprite[]) {
  const state=new THREE.Vector4(0,1,0,1);
  const world={value:state.clone()};
  let installed=false;
  const install=()=>{
    if(installed)return;
    installed=true;
    core.material.uniforms['uSurfaceRefraction4112']=world;
    core.material.vertexShader=refractedVertex4112(core.material.vertexShader);
    core.material.needsUpdate=true;
    const priorCoreRender=core.onBeforeRender;
    core.onBeforeRender=function(renderer,scene,camera,geometry,material,group){
      priorCoreRender.call(this,renderer,scene,camera,geometry,material,group);
      world.value.copy(state);
      if(!(camera instanceof THREE.PerspectiveCamera))world.value.w=1;
    };
    for(const sprite of sprites){
      const view={value:new THREE.Vector4(0,1,0,1)},axis=new THREE.Vector3();
      const priorRender=sprite.onBeforeRender,priorCompile=sprite.material.onBeforeCompile;
      const priorKey=sprite.material.customProgramCacheKey();
      sprite.onBeforeRender=function(renderer,scene,camera,geometry,material,group){
        priorRender.call(this,renderer,scene,camera,geometry,material,group);
        axis.set(state.x,state.y,state.z).transformDirection(camera.matrixWorldInverse);
        view.value.set(axis.x,axis.y,axis.z,camera instanceof THREE.PerspectiveCamera?state.w:1);
      };
      sprite.material.onBeforeCompile=function(shader,renderer){
        priorCompile.call(this,shader,renderer);
        shader.uniforms['uSurfaceRefractionView4112']=view;
        shader.fragmentShader=refractedMask4112(shader.fragmentShader);
      };
      sprite.material.customProgramCacheKey=()=>priorKey+'/surface-refraction-4112/v1';
      sprite.material.needsUpdate=true;
    }
  };
  return (direction:THREE.Vector3,up:THREE.Vector3,ratio:number):number=>{
    const axis=Number.isFinite(ratio)&&ratio>=.5&&ratio<1?tangentVertical4112(direction,up):null;
    if(!axis){state.set(0,1,0,1);world.value.copy(state);return 1;}
    install();
    state.set(axis.x,axis.y,axis.z,ratio);
    world.value.copy(state);
    return ratio;
  };
}
