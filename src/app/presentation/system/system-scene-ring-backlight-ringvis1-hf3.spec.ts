import * as THREE from 'three';
import { previewRingBacklightRINGVIS1HF3 } from './system-scene-ring-backlight-ringvis1-hf3';
import { bindPreviewNaturalRingRINGVIS1 } from './system-scene-ring-preview-light-ringvis1';
import { eclipseTransmissionR8 } from './system-scene-eclipses-orbvis1r8';
import { createV2BodyLightBinding } from './system-scene-v2-body-lighting';

describe('RINGVIS.1-HF3 — contraluz de la ficha', () => {
  it('conserva distancia y tamaño estelar; solo la sombra del anfitrión atenúa la luz', () => {
    const star = {id:'star', center:[100000,0,0] as const, radius:1};
    const light = previewRingBacklightRINGVIS1HF3([0,0,0],[0,4,10],star)!;
    expect(Math.hypot(...light.sphere.center)).toBeCloseTo(100000,8);
    expect(light.sphere.radius).toBe(1);
    const host = {id:'host',center:[0,0,0] as const,radius:1};
    expect(eclipseTransmissionR8([0,0,2],light.sphere,[host]).transmission).toBe(0);
    expect(eclipseTransmissionR8([2,0,0],light.sphere,[host]).transmission).toBe(1);
    expect(eclipseTransmissionR8([0,0,-2],light.sphere,[host]).transmission).toBe(1);
    expect(previewRingBacklightRINGVIS1HF3([0,0,0],[0,0,0],star)).toBeNull();
  });

  it('actualiza el binding real al girar y restaura las fuentes originales al salir del modo nocturno', () => {
    const scene = new THREE.Scene();
    const group = new THREE.Group();
    const geometry = new THREE.RingGeometry(1.3,3,16);
    const material = new THREE.MeshStandardMaterial();
    const mesh = new THREE.Mesh(geometry,material);
    group.add(mesh); group.position.set(1,2,3); scene.add(group);
    const binding = createV2BodyLightBinding(false,true);
    const eclipse = binding.eclipseORBVIS1R8!;
    const controller = bindPreviewNaturalRingRINGVIS1({group,resources:[geometry,material],bandSpecs:[{innerRadiusPlanetRadii:1.3,outerRadiusPlanetRadii:3,colorHex:'#aaa999',opacity01:.6}]},binding,1,10);
    const camera = new THREE.PerspectiveCamera();
    const sources = [{x:1,y:0,z:0,weight01:.8,sourceStarColorHex:'#ffeedd'},{x:0,y:1,z:0,weight01:.2}];
    const draw = (x:number,y:number,z:number) => {
      camera.position.set(x,y,z); camera.lookAt(group.position); camera.updateMatrixWorld(true);
      scene.updateMatrixWorld(true);
      mesh.onBeforeRender({} as THREE.WebGLRenderer,scene,camera,geometry,material,new THREE.Group());
    };
    try {
      controller.update(sources,[],true,true);
      for(const position of [[1,6,13],[11,4,3],[1,-4,-7]] as const){
        draw(position[0],position[1],position[2]);
        expect(binding.lightWeightsView.toArray()).toEqual([.8,0,0]);
        expect(binding.lightDirectionsView[0]!.distanceTo(new THREE.Vector3(0,0,-1))).toBeLessThan(1e-8);
        expect(eclipse.sources[0]!.z).toBeLessThan(0);
        expect(eclipse.counts.x).toBeGreaterThan(0);
        expect(eclipse.occultors[0]!.w).toBeCloseTo(1);
      }
      controller.update(sources,[],false,true); draw(1,6,13);
      expect(binding.lightWeightsView.toArray()).toEqual([.8,.2,0]);
      expect(binding.lightDirectionsView[0]!.distanceTo(new THREE.Vector3(1,0,0).transformDirection(camera.matrixWorldInverse))).toBeLessThan(1e-8);
      controller.update([],[],true,true); draw(1,6,13);
      expect(binding.lightWeightsView.toArray()).toEqual([1,0,0]);
      controller.update([],[],false,false); draw(1,6,13);
      expect(binding.lightWeightsView.toArray()).toEqual([0,0,0]);
    } finally { geometry.dispose(); material.dispose(); }
  });
});
