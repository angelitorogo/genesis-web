import {describe,it,expect,vi} from 'vitest';
import * as THREE from 'three';
import {ScientificBodyPreview} from './scientific-body-preview';
import {ScientificBodyPreviewKind} from '../scientific/scientific-body-preview';

// Real pointer, wheel and keyboard methods; no WebGL allocation.
function fixture(kind:ScientificBodyPreviewKind, picking=true){
  const root=new THREE.Group(),camera=new THREE.PerspectiveCamera(38,1.5,.01,80);
  root.rotation.set(-.14,.42,0);camera.position.set(1,2,3).normalize().multiplyScalar(5);
  camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
  const source=vi.fn(()=>[{x:-1,y:0,z:0,weight01:1,isOrbitalHost:true}]);
  const c:ScientificBodyPreview=Object.assign(Object.create(ScientificBodyPreview.prototype),{
    root,camera,cameraDistance:5,model:{kind},surfacePickMode39:()=>picking,
    colonyInspectionIndexCOLVIS2:()=>null,navigationExtent39:()=>0,
    pointerId:3,pointerX:0,pointerY:0,pointerStartXT7c:0,pointerStartYT7c:0,
    previewStellarSources:source,
  });
  c.onPointerMove({pointerId:3,clientX:103,clientY:-58} as PointerEvent);
  return {c,root,camera,source};
}
const wheel=(c:ScientificBodyPreview,deltaY:number)=>c.onWheel({deltaY,preventDefault:vi.fn()} as unknown as WheelEvent);
const key=(c:ScientificBodyPreview,k:string)=>c.onKeyDown({key:k,preventDefault:vi.fn()} as unknown as KeyboardEvent);

describe('GENESIS 40.7-HF2/HF3 — zoom orbital normal y en el selector geográfico',()=>{
  for(const picking of [false,true]){
    it.each([ScientificBodyPreviewKind.PLANET,ScientificBodyPreviewKind.MOON])(`conserva cara, dirección y orientación tras arrastrar (selector=${picking}): %s`,kind=>{
      const {c,root,camera,source}=fixture(kind,picking);
      const direction=camera.position.clone().normalize(),q=camera.quaternion.clone(),up=camera.up.clone(),rq=root.quaternion.clone();
      const geographicDirection=root.worldToLocal(camera.position.clone()).normalize();
      for(const action of [()=>wheel(c,-1),()=>wheel(c,1),()=>key(c,'+'),()=>key(c,'='),()=>key(c,'-'),()=>key(c,'_')]){
        const previous=camera.position.length();action();
        expect(camera.position.length()).not.toBe(previous);
        expect(camera.position.clone().normalize().distanceTo(direction)).toBeLessThan(1e-12);
        expect(root.worldToLocal(camera.position.clone()).normalize().distanceTo(geographicDirection)).toBeLessThan(1e-12);
        expect(camera.quaternion.equals(q)).toBe(true);expect(camera.up.equals(up)).toBe(true);
        expect(root.quaternion.equals(rq)).toBe(true);
      }
      expect(source).not.toHaveBeenCalled();
    });
    it(`mantiene los límites y no reencuadra al alcanzarlos (selector=${picking})`,()=>{
      const {c,camera,source}=fixture(ScientificBodyPreviewKind.PLANET,picking);
      const direction=camera.position.clone().normalize();
      for(let i=0;i<100;i++)wheel(c,-1);
      expect(camera.position.length()).toBeCloseTo(2.35,10);
      const min=camera.position.clone();wheel(c,-1);expect(camera.position.equals(min)).toBe(true);
      for(let i=0;i<100;i++)key(c,'-');
      expect(camera.position.length()).toBeCloseTo(18,10);
      expect(camera.position.clone().normalize().distanceTo(direction)).toBeLessThan(1e-12);
      expect(source).not.toHaveBeenCalled();
    });
  }
  it('mantiene el encuadre diurno al ajustar explícitamente la vista, no al hacer zoom',()=>{
    const {c,source,camera}=fixture(ScientificBodyPreviewKind.PLANET,false);
    c['applyCameraDistance']();
    expect(source).toHaveBeenCalledTimes(1);expect(camera.position.x).toBeLessThan(0);
    const direction=camera.position.clone().normalize();
    wheel(c,-1);expect(source).toHaveBeenCalledTimes(1);
    expect(camera.position.clone().normalize().distanceTo(direction)).toBeLessThan(1e-12);
  });
  it('Home conserva el restablecimiento explícito de vista',()=>{
    const {c,root}=fixture(ScientificBodyPreviewKind.MOON);
    const fit=vi.fn();Object.assign(c,{fitCurrentModelCamera:fit});key(c,'Home');
    expect(fit).toHaveBeenCalledTimes(1);expect(root.rotation.x).toBe(-.14);expect(root.rotation.y).toBe(.42);
  });
});
