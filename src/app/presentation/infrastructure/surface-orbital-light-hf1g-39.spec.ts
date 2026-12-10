import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {createSurfaceOrbitalProfile39,enhanceSurfaceOrbitalLights39,restoreSurfaceOrbitalLights39,orbitalMetalContrastHF1g} from './surface-orbital-light-39';
import {createOrbitalStructuralFaceLightsHF1f} from '../system/system-scene-orbital-illumination-visciv6j';
import {setOrbitalRingLuminairesHF2R4,type SystemSceneOrbitalRingVisualV1} from '../system/system-scene-artificial-satellites-visciv2';

describe('39.4-HF1g — dark metallic orbital hulls, preserved HF1f lamps',()=>{
 it('preserves daylight and progressively favours specular over diffuse night radiance',()=>{
  expect(orbitalMetalContrastHF1g(0)).toEqual({diffuse:1,specular:1,sky:1,emission:1});
  const n=orbitalMetalContrastHF1g(1);
  expect(n.diffuse).toBeCloseTo(.20);expect(n.specular).toBeCloseTo(.52);expect(n.emission).toBe(0);
  for(let i=1;i<=100;i++){
   const a=orbitalMetalContrastHF1g((i-1)/100),b=orbitalMetalContrastHF1g(i/100);
   expect(b.diffuse).toBeLessThanOrEqual(a.diffuse);expect(b.specular).toBeLessThanOrEqual(a.specular);
   expect(b.specular).toBeGreaterThan(b.diffuse);
  }
 });
 it('keeps all three canonical bands permanently lit while darkening metal and restoring original material state',()=>{
  const root=new THREE.Group(),ringRoot=new THREE.Group(),pivot=new THREE.Group();root.add(ringRoot);ringRoot.add(pivot);
  const geo=new THREE.BoxGeometry(.04,.02,.1),pose=new THREE.Object3D();
  const hull=new THREE.MeshStandardMaterial({color:0x728294,emissive:0x99aabb,emissiveIntensity:.05,metalness:.56,roughness:.38,fog:true});
  const panel=new THREE.MeshStandardMaterial({color:0x354b60,emissive:0x8899bb,emissiveIntensity:.08});
  const module=new THREE.MeshStandardMaterial({color:0x9caabb,emissive:0x99aabb,emissiveIntensity:.12});
  const saved=[hull,panel,module].map(m=>({color:m.color.clone(),emissive:m.emissive.clone(),power:m.emissiveIntensity,metalness:m.metalness,roughness:m.roughness,env:m.envMapIntensity,hook:m.onBeforeCompile,key:m.customProgramCacheKey}));
  for(const [index,r] of [1.5,1.7,1.9].entries()){
   const mesh=new THREE.InstancedMesh(geo,hull,8);mesh.name=index===1?'Segmented structural ring':'VISCIV6i monumental deck band';
   for(let i=0;i<8;i++){const a=i*Math.PI/4;pose.position.set(r*Math.cos(a),0,r*Math.sin(a));pose.rotation.y=-a;pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);}
   pivot.add(mesh);
  }
  pivot.add(new THREE.Mesh(geo,panel),new THREE.Mesh(geo,module));
  const canonical=createOrbitalStructuralFaceLightsHF1f(pivot);pivot.add(canonical.group);
  const materials=[{material:hull,baseColor:hull.color.clone(),role:'body' as const},{material:panel,baseColor:panel.color.clone(),role:'panel' as const},{material:module,baseColor:module.color.clone(),role:'window' as const}];
  const ring:SystemSceneOrbitalRingVisualV1={group:ringRoot,rotationPivot:pivot,materials,resources:canonical.resources,architecturalLightsVISCIV6j:canonical.layers};
  // HF2R4: this hand-built fixture must reproduce the real ring constructor.
  // HF1f creates dim seed colours; the production constructor finalizes them once.
  setOrbitalRingLuminairesHF2R4(ring);
  const permanentColors=canonical.layers.map(l=>Array.from(l.mesh.instanceColor!.array));
  const profile=createSurfaceOrbitalProfile39(),observer={night01:1,opticalDensity01:.2,up:new THREE.Vector3(0,1,0),sky:new THREE.Color(0)};
  const sources=[{direction:new THREE.Vector3(1,0,0),weight:1}];
  const update=(night01:number)=>enhanceSurfaceOrbitalLights39(materials,ring,profile,pivot,root,sources,{...observer,night01});
  root.updateMatrixWorld(true);update(1);
  expect(canonical.layers).toHaveLength(3);
  const matList=[hull,panel,module];
  for(const [i,m] of matList.entries()){
   expect(m.color.equals(saved[i]!.color)).toBe(true);
   expect(m.emissive.getHex()).toBe(0);expect(m.metalness).toBeGreaterThanOrEqual(.84-1e-10);
   expect(m.roughness).toBeLessThanOrEqual(.30+1e-10);
   expect(profile.materials.get(m)?.uniforms.hf1gHull.value).toBe(1);
  }
  for(const [index,layer] of canonical.layers.entries()){
   const m=layer.mesh.material as THREE.MeshBasicMaterial;
   expect(profile.materials.get(m)?.uniforms.hf1gHull.value).toBe(0);
   expect(m.depthTest).toBe(true);expect(m.depthWrite).toBe(false);
   const colors=Array.from(layer.mesh.instanceColor!.array);
   expect(Math.max(...colors)).toBeGreaterThan(.8);
   expect(colors).toEqual(permanentColors[index]);
   for(let i=0;i<layer.mesh.count;i++){
    const power=layer.brightness[i]!*(.004+layer.nighttimeIntensity);
    const expected=layer.colors[i]!;
    expect(colors[i*3]).toBeCloseTo(expected.r*power,5);
    expect(colors[i*3+1]).toBeCloseTo(expected.g*power,5);
    expect(colors[i*3+2]).toBeCloseTo(expected.b*power,5);
    expect(Math.max(...colors.slice(i*3,i*3+3))).toBeGreaterThan(.8);
   }
  }
  const childCount=pivot.children.length;
  // Observer transitions and stellar direction changes must never repaint a lamp.
  for(const direction of [1,-1,0]){
   sources[0]!.direction.set(direction,0,direction===0?1:0);
   for(const night of [1,.5,0,.5,1]){
    update(night);
    expect(canonical.layers.map(l=>Array.from(l.mesh.instanceColor!.array))).toEqual(permanentColors);
    expect(pivot.children.length).toBe(childCount);
   }
  }
  // Use real Three.js shader templates in Vitest to check the hook contract.
  const shader={...THREE.ShaderLib.standard,uniforms:THREE.UniformsUtils.clone(THREE.ShaderLib.standard.uniforms)} as Parameters<THREE.MeshStandardMaterial['onBeforeCompile']>[0];
  expect(shader.fragmentShader).toContain('totalDiffuse');expect(shader.fragmentShader).toContain('totalSpecular');expect(shader.fragmentShader).toContain('#include <opaque_fragment>');
  hull.onBeforeCompile(shader,{} as THREE.WebGLRenderer);
  expect(shader.fragmentShader).toContain('outgoingLight -= hf1gHull');expect(shader.uniforms['hf1gHull']?.value).toBe(1);
  const lamp=canonical.layers[0]!.mesh.material as THREE.MeshBasicMaterial;
  const basic={...THREE.ShaderLib.basic,uniforms:THREE.UniformsUtils.clone(THREE.ShaderLib.basic.uniforms)} as Parameters<THREE.MeshBasicMaterial['onBeforeCompile']>[0];
  lamp.onBeforeCompile(basic,{} as THREE.WebGLRenderer);expect(basic.fragmentShader).not.toContain('outgoingLight -= hf1gHull');expect(basic.uniforms['hf1gHull']?.value).toBe(0);
  update(0);expect(profile.materials.get(hull)?.uniforms.hf1gDiffuse.value).toBe(1);expect(hull.emissive.equals(saved[0]!.emissive)).toBe(true);
  restoreSurfaceOrbitalLights39(profile);
  expect(canonical.layers.map(l=>Array.from(l.mesh.instanceColor!.array))).toEqual(permanentColors);
  // Re-enter with a fresh profile state: permanent lamp colours remain identical.
  update(.5);
  expect(canonical.layers.map(l=>Array.from(l.mesh.instanceColor!.array))).toEqual(permanentColors);
  restoreSurfaceOrbitalLights39(profile);
  for(const [i,m] of matList.entries()){
   const a=saved[i]!;expect(m.color.equals(a.color)).toBe(true);expect(m.emissive.equals(a.emissive)).toBe(true);expect(m.emissiveIntensity).toBe(a.power);expect(m.metalness).toBe(a.metalness);expect(m.roughness).toBe(a.roughness);expect(m.envMapIntensity).toBe(a.env);expect(m.onBeforeCompile).toBe(a.hook);expect(m.customProgramCacheKey).toBe(a.key);
  }
  expect(canonical.group.parent).toBe(pivot);canonical.resources.forEach(r=>r.dispose());pivot.traverse(o=>{if(o instanceof THREE.InstancedMesh&&!canonical.layers.some(l=>l.mesh===o))o.dispose();});geo.dispose();matList.forEach(m=>m.dispose());
 });
});
