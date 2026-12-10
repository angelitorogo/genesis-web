import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {orbitalIndependentDepthRangeHF1i,createLocalOrbitalDepthPass39} from './surface-orbital-depth-39';
import {createSurfaceOrbitalProfile39,enhanceSurfaceOrbitalLights39,restoreSurfaceOrbitalLights39} from './surface-orbital-light-39';
import {createOrbitalStructuralFaceLightsHF1f} from '../system/system-scene-orbital-illumination-visciv6j';
import type {SystemSceneOrbitalRingVisualV1} from '../system/system-scene-artificial-satellites-visciv2';

describe('GENESIS 39.4-HF1i — independent orbital range and night-only metallic radiance',()=>{
 it('includes satellites beyond the terrestrial far plane and does not jump under camera rotation',()=>{
  const scene=new THREE.Scene(),root=new THREE.Group(),camera=new THREE.PerspectiveCamera(60,1.6,.000001,3);
  const geo=new THREE.BoxGeometry(.2,.3,.4),mat=new THREE.MeshStandardMaterial(),sat=new THREE.Mesh(geo,mat);
  const band=new THREE.InstancedMesh(geo,mat,2),matrix=new THREE.Matrix4();
  sat.position.set(0,0,-12);band.setMatrixAt(0,matrix.makeTranslation(4,0,0));band.setMatrixAt(1,matrix.makeTranslation(0,0,8));
  // Ensure the old camera really clips this satellite, not just its centre.
  scene.add(root);root.add(sat,band);camera.updateMatrixWorld(true);
  const original=camera.projectionMatrix.clone(),pass=createLocalOrbitalDepthPass39();
  let first:{near:number;far:number}|undefined,calls=0;
  const renderer={clearDepth(){},render(_s:THREE.Scene,c:THREE.PerspectiveCamera){
   calls++;expect(c.far).toBeGreaterThan(12.2);expect(c.near).toBeGreaterThan(1);
   if(first){expect(c.near).toBeCloseTo(first.near,10);expect(c.far).toBeCloseTo(first.far,10);}
   else first={near:c.near,far:c.far};
   expect(c.quaternion.angleTo(camera.quaternion)).toBeLessThan(1e-6);
   expect(c.projectionMatrix.elements[0]).toBeCloseTo(original.elements[0]!,12);
   expect(c.projectionMatrix.elements[5]).toBeCloseTo(original.elements[5]!,12);
   const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));
   if(calls===1)expect(frustum.intersectsObject(sat)).toBe(true);
  }} as unknown as THREE.WebGLRenderer;
  for(let i=0;i<36;i++){camera.rotation.y=i*Math.PI/18;expect(pass.render(renderer,scene,camera,[root])).toBe(true);}
  expect(calls).toBe(36);expect(camera.far).toBe(3);expect(camera.projectionMatrix.equals(original)).toBe(true);
  root.visible=false;expect(pass.render(renderer,scene,camera,[root])).toBe(false);expect(calls).toBe(36);
  band.dispose();geo.dispose();mat.dispose();
 });
 it('handles near intersections, conservative cone range and invalid inputs',()=>{
  const range=orbitalIndependentDepthRangeHF1i(.001,.6,1,20)!;expect(range.near).toBeCloseTo(.51);expect(range.far).toBeCloseTo(22);
  expect(orbitalIndependentDepthRangeHF1i(.001,.6,0,20)!.near).toBeLessThanOrEqual(.001);
  expect(orbitalIndependentDepthRangeHF1i(.001,.6,NaN,20)).toBeNull();
 });
 it('adds night-only shader radiance to real HF1f box materials, not lamps, and restores the original hook',()=>{
  const root=new THREE.Group(),pivot=new THREE.Group();root.add(pivot);
  const geo=new THREE.BoxGeometry(.04,.02,.1),hull=new THREE.MeshStandardMaterial({color:0x8293a5,metalness:.8,roughness:.3});
  const deck=new THREE.InstancedMesh(geo,hull,2);deck.name='VISCIV6i monumental deck band';
  deck.setMatrixAt(0,new THREE.Matrix4().makeTranslation(1.7,0,0));deck.setMatrixAt(1,new THREE.Matrix4().makeTranslation(-1.7,0,0));pivot.add(deck);
  const lights=createOrbitalStructuralFaceLightsHF1f(pivot);pivot.add(lights.group);
  const materials=[{material:hull,baseColor:hull.color.clone(),role:'body' as const}];
  const ring:SystemSceneOrbitalRingVisualV1={group:root,rotationPivot:pivot,materials,resources:lights.resources,architecturalLightsVISCIV6j:lights.layers};
  const profile=createSurfaceOrbitalProfile39(),original=hull.onBeforeCompile,key=hull.customProgramCacheKey;
  const observer={night01:0,opticalDensity01:0,up:new THREE.Vector3(0,1,0),sky:new THREE.Color(0)};
  const update=(night01:number)=>enhanceSurfaceOrbitalLights39(materials,ring,profile,pivot,root,[],{...observer,night01});
  update(0);const state=profile.materials.get(hull)!;expect(state.uniforms.hf1iNight.value).toBe(0);expect(state.uniforms.hf1iFaces.value).toBe(2);
  const shader={...THREE.ShaderLib.standard,uniforms:THREE.UniformsUtils.clone(THREE.ShaderLib.standard.uniforms)} as Parameters<THREE.MeshStandardMaterial['onBeforeCompile']>[0];
  hull.onBeforeCompile(shader,{} as THREE.WebGLRenderer);
  expect(shader.vertexShader).toContain('vHF1iFaceUV=uv');expect(shader.fragmentShader).toContain('reflect(-hf1iV,hf1iN)');
  expect(shader.fragmentShader).toContain('outgoingLight += hf1iNight*');expect(shader.fragmentShader).toContain('hf1iLocalBounce');
  expect(shader.uniforms['hf1iNight']?.value).toBe(0);
  update(.5);expect(shader.uniforms['hf1iNight']?.value).toBe(.5);update(1);expect(shader.uniforms['hf1iNight']?.value).toBe(1);
  expect(hull.emissive.getHex()).toBe(0);expect(hull.color.equals(materials[0]!.baseColor)).toBe(true);
  for(const layer of lights.layers){
   const lamp=layer.mesh.material as THREE.MeshBasicMaterial;
   expect(profile.materials.get(lamp)?.uniforms.hf1iNight.value).toBe(0);
   const basic={...THREE.ShaderLib.basic,uniforms:THREE.UniformsUtils.clone(THREE.ShaderLib.basic.uniforms)} as Parameters<THREE.MeshBasicMaterial['onBeforeCompile']>[0];
   lamp.onBeforeCompile(basic,{} as THREE.WebGLRenderer);expect(basic.fragmentShader).not.toContain('outgoingLight += hf1iNight');
  }
  restoreSurfaceOrbitalLights39(profile);expect(hull.onBeforeCompile).toBe(original);expect(hull.customProgramCacheKey).toBe(key);expect(profile.materials.size).toBe(0);
  lights.resources.forEach(r=>r.dispose());deck.dispose();geo.dispose();hull.dispose();
 });
});
