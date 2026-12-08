import {describe,expect,it,vi} from 'vitest';
import * as THREE from 'three';
import {ScientificBodyPreview} from './scientific-body-preview';
import {surfaceRegion39} from '../surface-scene/surface-coordinates-39';

const region=(latitude:number,longitude:number)=>surfaceRegion39('G1/S2/O3/B4',458,latitude,longitude)!;
function signalDouble<T>(value:T){return Object.assign(()=>value,{set:(v:T)=>{value=v;}});}

describe('GENESIS 39.1-HF2 — selección con las mallas originales',()=>{
  it('resuelve el centro y la vecindad de una colonia existente sin crear una segunda',()=>{
    const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,32,24),new THREE.MeshStandardMaterial());
    const host=new THREE.Group();host.add(mesh);
    for(const selected of [region(12,30),region(12,30.0002)]){
      const inspect=vi.fn();
      const component:ScientificBodyPreview=Object.assign(Object.create(ScientificBodyPreview.prototype),{
        surfaceRegionSelected39:signalDouble(selected),surfaceHost39:{surfaceMesh:mesh,parent:host,radius:1},
        surfaceAvailable39:()=>true,surfaceColonies39:()=>[{index:7,region:region(12,30)}],
        activeSurfaceSite39:()=>({footprintScene:.0001,bodyRadiusScene:1}),
        activeSurfaceRegion39:signalDouble(null),surfaceExplorationActive39:signalDouble(false),
        surfaceNearbyColony39:false,inspectColonyCOLVIS2:inspect,
      });
      component.openSurface39();
      expect(inspect).toHaveBeenCalledTimes(1);expect(inspect).toHaveBeenCalledWith(7);
      expect(component.activeSurfaceRegion39()).toBe(selected);
      expect(host.children).toEqual([mesh]);
    }
    mesh.geometry.dispose();mesh.material.dispose();
  });
  it('ancla una región libre a la geometría nativa y no al inventario colonial',()=>{
    const scene=new THREE.Scene(),host=new THREE.Group();scene.add(host);
    const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,32,24),new THREE.MeshStandardMaterial());host.add(mesh);
    const inspect=vi.fn(),selected=region(12,30);
    const component:ScientificBodyPreview=Object.assign(Object.create(ScientificBodyPreview.prototype),{
      scene,surfaceRegionSelected39:signalDouble(selected),surfaceHost39:{surfaceMesh:mesh,parent:host,radius:1},
      surfaceAvailable39:()=>true,surfaceColonies39:()=>[],infrastructureVisuals:[],
      activeSurfaceRegion39:signalDouble(null),surfaceExplorationActive39:signalDouble(false),
      surfaceNearbyColony39:false,inspectColonyCOLVIS2:inspect,
    });
    component.openSurface39();
    expect(inspect).toHaveBeenCalledTimes(1);expect(inspect).toHaveBeenCalledWith(-2);
    expect(host.children).toHaveLength(2);
    expect(host.children[1]?.name).toContain('región natural');
    expect(host.children[1]?.position.length()).toBeGreaterThan(.98);
    expect(host.children[1]?.position.length()).toBeLessThanOrEqual(1.00001);
    expect(component.colonyInspectionChoicesCOLVIS2()).toEqual([]);
    mesh.geometry.dispose();mesh.material.dispose();
  });
});
