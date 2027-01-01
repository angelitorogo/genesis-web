import * as THREE from 'three';
import {stellarExteriorShaderSourcesSURF2HF1,stellarInscribedMaskScale418HF1} from './system-scene-stellar-exterior-mask-surf2-hf1';

/** Bind a single ordinary-star optical sprite to its own photosphere.
 * Materials are already per-star/per-layer. Keep the texture, blending,
 * renderOrder, depthTest and depthWrite unchanged. Compact graphs and legacy
 * sky sprites intentionally do not use this binding. */
export function bindStellarExteriorOpticsSURF2HF1(sprite:THREE.Sprite,
  photosphere:THREE.Mesh,geometryRadius:number,softLimb418HF1=false,
  rasterInsetScale418HF2=1):void {
  const material=sprite.material;
  const sphere={value:new THREE.Vector4(0,0,0,0)};
  const ortho={value:0};
  const inset={value:Math.max(1,Number.isFinite(rasterInsetScale418HF2)?rasterInsetScale418HF2:1)};
  const center=new THREE.Vector3();
  // No changes to the camera, mesh, or global renderer state. The callback
  // runs with the actual camera of the pass, also for simultaneous views.
  const previousRender=sprite.onBeforeRender;
  sprite.onBeforeRender=function(renderer,scene,camera,geometry,mat,group) {
    previousRender.call(this,renderer,scene,camera,geometry,mat,group);
    const elements=photosphere.matrixWorld.elements;
    // Both consumers use uniform sphere scale; max is conservative if a
    // parent is scaled. The geometry radius is 1 in orbit and .5 locally.
    const worldRadius=geometryRadius*Math.max(
      Math.hypot(elements[0]!,elements[1]!,elements[2]!),
      Math.hypot(elements[4]!,elements[5]!,elements[6]!),
      Math.hypot(elements[8]!,elements[9]!,elements[10]!));
    center.setFromMatrixPosition(photosphere.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
    const radius=photosphere.visible&&Number.isFinite(worldRadius)&&worldRadius>0&&
      Number.isFinite(center.lengthSq())?worldRadius:0;
    // Only white dwarfs: use the inscribed radius of the actual LOD mesh,
    // not the ideal sphere that can discard light in uncovered edge pixels.
    const shape=photosphere.geometry;
    const scale=softLimb418HF1&&shape instanceof THREE.SphereGeometry
      ? stellarInscribedMaskScale418HF1(shape.parameters.widthSegments,shape.parameters.heightSegments):1;
    sphere.value.set(center.x,center.y,center.z,radius*scale);
    ortho.value=camera instanceof THREE.OrthographicCamera?1:0;
  };
  const previousCompile=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer) {
    previousCompile.call(this,shader,renderer);
    shader.uniforms['uStarSphereViewSURF2HF1']=sphere;
    shader.uniforms['uStarOrthoSURF2HF1']=ortho;
    if(softLimb418HF1)shader.uniforms['uStarRasterInsetSURF2HF1']=inset;
    const sources=stellarExteriorShaderSourcesSURF2HF1(shader.vertexShader,shader.fragmentShader,softLimb418HF1);
    shader.vertexShader=sources.vertexShader;
    shader.fragmentShader=sources.fragmentShader;
  };
  // All bound layers have the same GLSL, but individual uniforms and states.
  material.customProgramCacheKey=()=> softLimb418HF1
    ? 'STARVIS.41.8-HF2/soft-stellar-limb/v1' : 'STARVIS.SURF.2-HF1/exterior/v1';
  material.needsUpdate=true;
}
