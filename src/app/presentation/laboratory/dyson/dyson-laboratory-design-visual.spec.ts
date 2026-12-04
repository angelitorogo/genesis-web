import * as THREE from 'three';
import { createDysonDesign, type DysonDesignOptions, DYSON_SPHERES, DYSON_RINGS, DYSON_STYLES } from './dyson-laboratory-design';
import { createDysonDesignVisual } from './dyson-laboratory-design-visual';
import { createDysonLabShell, disposeDysonLabObject } from './dyson-laboratory-visual';

const options:DysonDesignOptions={seed:8,state:'OPERATIONAL',progress:45,structure:'SPHERE',variant:'CLASSIC',style:'HUMANOID',ringCount:1,inclination:0,density:100,rotation:'ALTERNATING'};
describe('DYSON.LAB.3 — geometrías y recursos',()=>{
  it('reutiliza las geometrías originales de esfera y anillo clásicos',()=>{
    for(const structure of ['SPHERE','RING'] as const){
      const layer=createDysonDesign({...options,structure})[0];
      const actual=createDysonDesignVisual(layer),expected=createDysonLabShell(layer.layout,layer.seed);
      try{
        expect(actual.scale.toArray()).toEqual([1,1,1]);
        expect(actual.children.length).toBe(expected.children.length);
        actual.children.forEach((child,i)=>{
          const a=(child as THREE.Mesh).geometry.getAttribute('position').array;
          const b=(expected.children[i] as THREE.Mesh).geometry.getAttribute('position').array;
          expect(a.length).toBe(b.length);expect(a.every((value,j)=>value===b[j])).toBe(true);
        });
      }finally{disposeDysonLabObject(actual);disposeDysonLabObject(expected);}
    }
  },15_000);
  it('construye lotes limitados con geometrías distintas para las tres arquitecturas',()=>{
    const signatures:string[]=[];
    for(const {id:style} of DYSON_STYLES){
      const layer=createDysonDesign({...options,variant:'ARMORED',style,state:'BUILDING',progress:25})[0];
      const visual=createDysonDesignVisual(layer);
      try{
        expect(visual.children.length).toBeGreaterThan(0);expect(visual.children.length).toBeLessThanOrEqual(5);
        const mesh=visual.children[0] as THREE.InstancedMesh;
        expect(mesh.isInstancedMesh).toBe(true);expect(mesh.count).toBeGreaterThan(0);
        signatures.push(`${mesh.geometry.type}:${mesh.geometry.getAttribute('position').count}`);
      }finally{disposeDysonLabObject(visual);}
    }
    expect(new Set(signatures).size).toBe(3);
  });
  it('no genera mallas sin construcción y mantiene lotes acotados para todas las familias',()=>{
    for(const structure of ['SPHERE','RING'] as const){
      const variants=structure==='SPHERE'?DYSON_SPHERES:DYSON_RINGS;
      for(const {id:variant} of variants){
        const empty=createDysonDesignVisual(createDysonDesign({...options,structure,variant,state:'NONE'})[0]);
        expect(empty.children).toHaveLength(0);disposeDysonLabObject(empty);
        const visual=createDysonDesignVisual(createDysonDesign({...options,structure,variant,state:'BUILDING',progress:25})[0]);
        try{expect(visual.children.length).toBeGreaterThan(0);expect(visual.children.length).toBeLessThanOrEqual(5);}finally{disposeDysonLabObject(visual);}
      }
    }
  },15_000);
  it('libera instancias y recursos compartidos al reconstruir la escena',()=>{
    const layer=createDysonDesign({...options,variant:'LATTICE',state:'BUILDING',progress:15})[0];
    const visual=createDysonDesignVisual(layer);
    const batches=visual.children as THREE.InstancedMesh[];
    const materials=new Set(batches.flatMap(m=>Array.isArray(m.material)?m.material:[m.material]));
    const geometries=new Set(batches.map(m=>m.geometry));
    const disposals=[...batches,...materials,...geometries].map(resource=>vi.spyOn(resource,'dispose'));
    try{
      disposeDysonLabObject(visual);
      for(const spy of disposals)expect(spy).toHaveBeenCalledTimes(1);
    }finally{for(const spy of disposals)spy.mockRestore();}
  });
});
