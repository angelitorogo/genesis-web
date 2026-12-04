import * as THREE from 'three';
import { createDysonLabCanonicalMoon, createDysonLabCanonicalPlanet } from './dyson-laboratory-bodies';

describe('DYSON.LAB.2 — renderizadores canónicos de cuerpos',()=>{
  it('construye el planeta con atlas de superficie y capas ópticas reales',()=>{
    const visual=createDysonLabCanonicalPlanet(8,'A-NATAL',.48,false);
    try{
      const mesh=visual.root.children[0] as THREE.Mesh<THREE.SphereGeometry,THREE.MeshStandardMaterial>;
      expect(mesh.material).toBeInstanceOf(THREE.MeshStandardMaterial);
      expect(mesh.material.map).toBeInstanceOf(THREE.DataTexture);
      expect(mesh.geometry.parameters.radius).toBe(.48);
      expect(visual.lightBinding).toBeDefined();
      expect(visual.root.children.length).toBeGreaterThan(1);
    }finally{visual.dispose();}
    expect(visual.root.children).toHaveLength(0);
  },15_000);
  it('construye una luna con el atlas de relieve del render lunar existente',()=>{
    const visual=createDysonLabCanonicalMoon(8,'B-COLONY-MOON',.12);
    try{
      const mesh=visual.root.children[0] as THREE.Mesh<THREE.BufferGeometry,THREE.MeshPhysicalMaterial>;
      expect(mesh.name).toBe('GENESIS moon surface 25.10');
      expect(mesh.material.map).toBeInstanceOf(THREE.DataTexture);
      expect(mesh.material.bumpMap).toBeInstanceOf(THREE.DataTexture);
      expect(visual.root.scale.x).toBeGreaterThan(0);
    }finally{visual.dispose();}
    expect(visual.root.children).toHaveLength(0);
  },15_000);
});
