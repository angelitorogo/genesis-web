import {describe,it,expect,vi} from 'vitest';
import * as THREE from 'three';
import {ScientificBodyPreview} from './scientific-body-preview';
import {FICHE_ROTATION_PER_PIXEL4013HF5 as sensitivity} from './fiche-controls-4013-hf5';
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
const wheel=(c:ScientificBodyPreview,deltaY:number,deltaMode=0)=>c.onWheel({deltaY,deltaMode,preventDefault:vi.fn()} as unknown as WheelEvent);
const key=(c:ScientificBodyPreview,k:string)=>c.onKeyDown({key:k,preventDefault:vi.fn()} as unknown as KeyboardEvent);

describe('GENESIS 40.7-HF2/HF3 — zoom orbital normal y en el selector geográfico',()=>{
  for(const picking of [false,true]){
    it.each([ScientificBodyPreviewKind.PLANET,ScientificBodyPreviewKind.MOON])(`conserva cara, dirección y orientación tras arrastrar (selector=${picking}): %s`,kind=>{
      const {c,root,camera,source}=fixture(kind,picking);
      const direction=camera.position.clone().normalize(),q=camera.quaternion.clone(),up=camera.up.clone(),rq=root.quaternion.clone();
      const geographicDirection=root.worldToLocal(camera.position.clone()).normalize();
      for(const action of [()=>wheel(c,-100),()=>wheel(c,100),()=>key(c,'+'),()=>key(c,'='),()=>key(c,'-'),()=>key(c,'_')]){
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
      for(let i=0;i<100;i++)wheel(c,-100);
      expect(camera.position.length()).toBeCloseTo(2.35,10);
      const min=camera.position.clone();wheel(c,-100);expect(camera.position.equals(min)).toBe(true);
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
    wheel(c,-100);expect(source).toHaveBeenCalledTimes(1);
    expect(camera.position.clone().normalize().distanceTo(direction)).toBeLessThan(1e-12);
  });
  it('Home conserva el restablecimiento explícito de vista',()=>{
    const {c,root}=fixture(ScientificBodyPreviewKind.MOON);
    const fit=vi.fn();Object.assign(c,{fitCurrentModelCamera:fit});key(c,'Home');
    expect(fit).toHaveBeenCalledTimes(1);expect(root.rotation.x).toBe(-.14);expect(root.rotation.y).toBe(.42);
  });
});


describe('GENESIS 40.13-HF5 — rotación libre en coordenadas de pantalla',()=>{
  it.each([false,true])('alcanza ambos polos con cualquier inclinación y encuadre (selector=%s)',picking=>{
    for(const kind of [ScientificBodyPreviewKind.PLANET,ScientificBodyPreviewKind.MOON]){
      for(const tilt of [0,23.44,90,135,180])for(const direction of [[1,2,3],[-1,0,0],[0,1,0],[0,0,-1]]){
        const {c,root,camera}=fixture(kind,picking);
        camera.position.set(direction[0]!,direction[1]!,direction[2]!).normalize().multiplyScalar(5);
        camera.up.set(0,Math.abs(direction[1]!)===1?0:1,Math.abs(direction[1]!)===1?-1:0);
        camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
        const axial=new THREE.Group();axial.rotation.z=tilt*Math.PI/180;root.add(axial);
        for(const sign of [1,-1]){
          // Use real world/camera transformations, not an Euler-angle assertion.
          root.quaternion.setFromAxisAngle(new THREE.Vector3(.2,.7,.5).normalize(),.63);
          const target=new THREE.Vector3(0,sign,0).applyQuaternion(axial.getWorldQuaternion(new THREE.Quaternion())).applyQuaternion(camera.quaternion.clone().invert());
          const angle=Math.acos(THREE.MathUtils.clamp(target.z,-1,1)),axis=new THREE.Vector3(target.y,-target.x,0);
          if(axis.lengthSq()<1e-14)axis.set(1,0,0);else axis.normalize();
          const before=camera.position.clone(),q=camera.quaternion.clone();
          const startX=100,startY=100;Object.assign(c,{pointerX:startX,pointerY:startY,pointerStartXT7c:startX,pointerStartYT7c:startY});
          for(let i=1;i<=16;i++)c.onPointerMove({pointerId:3,clientX:startX+axis.y*angle/sensitivity*i/16,clientY:startY+axis.x*angle/sensitivity*i/16} as PointerEvent);
          const pole=new THREE.Vector3(0,sign,0).applyQuaternion(axial.getWorldQuaternion(new THREE.Quaternion()));
          expect(pole.distanceTo(camera.position.clone().normalize())).toBeLessThan(1e-8);
          expect(root.quaternion.length()).toBeCloseTo(1,12);expect(camera.position.equals(before)).toBe(true);expect(camera.quaternion.equals(q)).toBe(true);
          wheel(c,-100);expect(new THREE.Vector3(0,sign,0).applyQuaternion(axial.getWorldQuaternion(new THREE.Quaternion())).distanceTo(camera.position.clone().normalize())).toBeLessThan(1e-8);
          // Reset distance between pole cases; manual orientation remains independent.
          wheel(c,100);
        }
      }
    }
  });
  it('las flechas y el ratón usan los mismos ejes de pantalla, incluso en vista polar',()=>{
    const {c,root,camera}=fixture(ScientificBodyPreviewKind.PLANET);
    camera.position.set(0,5,0);camera.up.set(0,0,-1);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
    const start=root.quaternion.clone();key(c,'ArrowUp');const expected=root.quaternion.clone();root.quaternion.copy(start);
    Object.assign(c,{pointerX:0,pointerY:0});c.onPointerMove({pointerId:3,clientX:0,clientY:-.10/sensitivity} as PointerEvent);
    expect(Math.abs(root.quaternion.dot(expected))).toBeCloseTo(1,12);
    key(c,'ArrowDown');expect(Math.abs(root.quaternion.dot(start))).toBeCloseTo(1,12);
  });
  it('rueda de píxeles, líneas y páginas, trackpad y teclado conservan el encuadre y son recíprocos',()=>{
    const {c,root,camera}=fixture(ScientificBodyPreviewKind.MOON,false);
    const q=root.quaternion.clone(),initial=camera.position.length();
    wheel(c,0);expect(camera.position.length()).toBe(initial);
    for(const [delta,mode] of [[100,0],[3,1],[1,2]]){
      wheel(c,delta!,mode!);expect(camera.position.length()).toBeCloseTo(initial*1.10,10);
      key(c,'+');expect(camera.position.length()).toBeCloseTo(initial,10);
    }
    for(let i=0;i<20;i++)wheel(c,5);expect(camera.position.length()).toBeCloseTo(initial*1.10,10);
    wheel(c,-100);expect(camera.position.length()).toBeCloseTo(initial,10);
    for(let i=0;i<30;i++){key(c,'+');key(c,'-');}
    expect(camera.position.length()).toBeCloseTo(initial,10);expect(root.quaternion.equals(q)).toBe(true);
  });
  it('un segundo puntero no roba la captura; perder foco libera el arrastre orbital',()=>{
    const {c}=fixture(ScientificBodyPreviewKind.PLANET,false);
    const canvas={focus:vi.fn(),setPointerCapture:vi.fn(),hasPointerCapture:vi.fn(()=>true),releasePointerCapture:vi.fn()};
    Object.assign(c,{pointerId:null,canvasRef:{nativeElement:canvas}});
    const down=(id:number)=>c.onPointerDown({pointerId:id,clientX:10,clientY:20,button:0,pointerType:'mouse'} as PointerEvent);
    down(4);down(5);expect(canvas.setPointerCapture).toHaveBeenCalledTimes(1);expect(canvas.setPointerCapture).toHaveBeenCalledWith(4);
    c.onSurfaceNavigationBlur39();expect(canvas.releasePointerCapture).toHaveBeenCalledWith(4);
    down(5);expect(canvas.setPointerCapture).toHaveBeenLastCalledWith(5);
  });
});
