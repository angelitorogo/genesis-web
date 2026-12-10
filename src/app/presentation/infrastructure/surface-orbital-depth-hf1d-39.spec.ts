import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {orbitalDepthRange39,createLocalOrbitalDepthPass39} from './surface-orbital-depth-39';
import {hf11r4SkyCompositor} from './colsurf-n2-hf11r4-sky-compositor';

describe('GENESIS 39.4-HF1d — isolated orbital depth',()=>{
 it('tightens the depth interval, preserves near intersections and ignores clipped objects',()=>{
  const r=orbitalDepthRange39(.000001,10,[{z:1,radius:.1},{z:2,radius:.2},{z:-4,radius:.1},{z:12,radius:.1}])!;
  expect(r.near).toBeCloseTo(.765);expect(r.far).toBeCloseTo(2.42);
  expect(orbitalDepthRange39(.000001,10,[{z:.01,radius:.02},{z:2,radius:.1}])?.near).toBe(.000001);
  expect(orbitalDepthRange39(.001,10,[{z:NaN,radius:1}])).toBeNull();
  expect(orbitalDepthRange39(.001,10,[{z:-1,radius:.1}])).toBeNull();
 });
 function fixture(){
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(60,1,.000001,10);camera.updateMatrixWorld(true);
  const geo=new THREE.BoxGeometry(.02,.02,.02),mat=new THREE.MeshStandardMaterial(),root=new THREE.Group(),light=new THREE.DirectionalLight();
  const orbital=new THREE.InstancedMesh(geo,mat,3),matrix=new THREE.Matrix4();
  orbital.setMatrixAt(0,matrix.makeTranslation(0,0,-1));orbital.setMatrixAt(1,matrix.makeTranslation(.1,0,-2));
  orbital.setMatrixAt(2,matrix.makeTranslation(0,0,1));root.add(orbital);scene.add(root,light);
  const terrain=new THREE.Mesh(geo,mat);terrain.position.z=-.01;scene.add(terrain);
  const hidden=new THREE.Mesh(geo,mat);hidden.visible=false;root.add(hidden);
  scene.updateMatrixWorld(true);
  return {scene,camera,root,orbital,terrain,hidden,light,geo,mat};
 }
 it('renders only the orbital geometry with scene lights and restores all masks',()=>{
  const f=fixture();let calls=0,clears=0;const before=f.camera.projectionMatrix.clone();
  const renderer={clearDepth(){clears++;},render(s:THREE.Scene,c:THREE.PerspectiveCamera){calls++;
   expect(s).toBe(f.scene);
   // HF1i bounds the entire perspective cone, not only the current forward
   // direction. The fixture still gets a >500,000x near-plane improvement.
   expect(c.near).toBeGreaterThan(.5);expect(c.near).toBeLessThan(.8);expect(c.far).toBeLessThan(3);
   expect(f.terrain.layers.test(c.layers)).toBe(false);expect(f.orbital.layers.test(c.layers)).toBe(true);
   expect(f.light.layers.test(c.layers)).toBe(true);expect(f.hidden.visible).toBe(false);
   expect(f.orbital.parent).toBe(f.root);
  }} as unknown as THREE.WebGLRenderer;
  expect(createLocalOrbitalDepthPass39().render(renderer,f.scene,f.camera,[f.root])).toBe(true);
  expect(calls).toBe(1);expect(clears).toBe(1);expect(f.terrain.layers.mask).toBe(1);expect(f.camera.projectionMatrix.equals(before)).toBe(true);
  f.root.visible=false;expect(createLocalOrbitalDepthPass39().render(renderer,f.scene,f.camera,[f.root])).toBe(false);expect(calls).toBe(1);
  f.geo.dispose();f.mat.dispose();f.orbital.dispose();
 });
 it('restores layer masks on a render exception',()=>{
  const f=fixture();const renderer={clearDepth(){},render(){throw Error('GPU');}} as unknown as THREE.WebGLRenderer;
  expect(()=>createLocalOrbitalDepthPass39().render(renderer,f.scene,f.camera,[f.root])).toThrow('GPU');
  expect(f.terrain.layers.mask).toBe(1);expect(f.root.visible).toBe(true);
  f.geo.dispose();f.mat.dispose();f.orbital.dispose();
 });
 it('composes orbital assets between the sky and opaque terrain, respecting the toggle',()=>{
  const f=fixture();const passes:string[]=[];const renderer={autoClear:true,localClippingEnabled:false,info:{autoReset:true,reset(){}},clearDepth(){},render(s:THREE.Scene,c:THREE.PerspectiveCamera){
   if(s!==f.scene){passes.push('sky');return;}
   if(f.terrain.layers.test(c.layers)&&!f.root.visible)passes.push('terrain');
   else if(!f.terrain.layers.test(c.layers)&&f.root.visible)passes.push('orbit');
   else passes.push('unexpected');
  }} as unknown as THREE.WebGLRenderer;
  const compositor=hf11r4SkyCompositor();compositor.render(renderer,f.scene,f.camera,[],[],[f.root]);
  expect(passes).toEqual(['sky','orbit','terrain']);expect(f.root.visible).toBe(true);expect(f.terrain.layers.mask).toBe(1);
  passes.length=0;f.root.visible=false;compositor.render(renderer,f.scene,f.camera,[],[],[f.root]);expect(passes).toEqual(['sky','terrain']);expect(f.root.visible).toBe(false);
  f.geo.dispose();f.mat.dispose();f.orbital.dispose();
 });
});
