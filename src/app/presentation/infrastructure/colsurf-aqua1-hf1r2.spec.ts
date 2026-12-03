import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {aqua1Water,type Aqua1Geography} from './colsurf-aqua1-water';

describe('COLSURF.AQUA.1-HF1R2 · continuidad especular',()=>{
 it('conecta la varianza no resuelta con el material PBR real, sin cambiar la geometría',()=>{
  const terrain=new THREE.PlaneGeometry(2,2,4,4);
  terrain.rotateX(-Math.PI/2);
  terrain.translate(0,-.1,0);
  const geo:Aqua1Geography={centreWet:true,shore:()=>1,level:()=>0,
    colorAt:()=>null,region:'OPEN_WATER'};
  const site=new THREE.Group();
  const water=aqua1Water(terrain,geo,.1,site,'#226699',true);
  try{
   const standard=THREE.ShaderLib.standard;
   const shader={uniforms:THREE.UniformsUtils.clone(standard.uniforms),
    vertexShader:standard.vertexShader,fragmentShader:standard.fragmentShader};
   // This hook only transforms shader source; a renderer is not needed here.
   Reflect.apply(water.mesh.material.onBeforeCompile,water.mesh.material,[shader]);
   const frag=shader.fragmentShader;
   expect(frag).toContain('lostVariance+=.5*amplitude*amplitude*(1.0-band*band)');
   expect(frag).toContain('roughnessFactor=aquaFilteredRoughness(max(.24,roughnessFactor),aquaLostVariance)');
   expect(frag).toContain('outgoingLight+=aquaSpecularShoulder(reflectedLight.directSpecular)-reflectedLight.directSpecular;');
   expect(frag.indexOf('float aquaLostVariance=0.0;')).toBeLessThan(frag.indexOf('roughnessFactor=aquaFilteredRoughness'));
   expect(frag.indexOf('roughnessFactor=aquaFilteredRoughness')).toBeLessThan(frag.indexOf('#include <lights_physical_fragment>'));
   expect(frag.indexOf('outgoingLight+=aquaSpecularShoulder')).toBeLessThan(frag.indexOf('#include <opaque_fragment>'));
   expect(water.mesh.material.customProgramCacheKey()).toContain('HF1R2');
   expect(water.mesh.geometry.getIndex()?.array).toEqual(terrain.getIndex()?.array);
   expect(water.mesh.geometry.getAttribute('position').count).toBe(terrain.getAttribute('position').count);
  }finally{water.dispose();terrain.dispose();}
 },15000);
});
