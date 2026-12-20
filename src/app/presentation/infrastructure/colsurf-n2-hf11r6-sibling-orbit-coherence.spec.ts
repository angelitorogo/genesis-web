import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {hf11r6SiblingDirection,hf11r6SiblingSeparation} from './colsurf-n2-hf11r6-sibling-orbit-coherence';
import {hf14Snapshot} from './colsurf-n2-hf14-eclipses';

describe('GENESIS 40.1-HF6 · coherencia visual de órbitas lunares',()=>{
  const host=new THREE.Vector3(0,0,1);
  const at=(a:number)=>new THREE.Vector3(Math.sin(a),0,Math.cos(a));
  it('reconcilia contacto y conserva el lado del anfitrión sin mutar vectores',()=>{
    const sibling=at(.11),next=hf11r6SiblingDirection(host,sibling,.08,.72,.01,.025);
    expect(host.angleTo(next)).toBeGreaterThan(.745);
    expect(host.angleTo(sibling)).toBeCloseTo(.11,12);
    expect(next.x).toBeGreaterThan(0);
  });
  it('mantiene continuidad y solapamientos reales al entrar o salir del disco',()=>{
    const args=[.08,.72,.01,.025] as const;
    const f=(a:number)=>hf11r6SiblingSeparation(a,...args);
    expect(f(.09)).toBeCloseTo(.745,12);
    expect(f(.09-1e-8)).toBeLessThan(.745);
    expect(f(.09+1e-8)).toBeGreaterThan(.745);
    expect(f(.09+1e-8)-f(.09-1e-8)).toBeLessThan(1e-6);
    expect(f(0)).toBe(0);expect(f(Math.PI)).toBe(Math.PI);
  });
  it('no altera nada sin magnificación del anfitrión',()=>{
    const sibling=at(.4);
    expect(hf11r6SiblingDirection(host,sibling,.08,.08,.01,.01).distanceTo(sibling)).toBeLessThan(1e-12);
  });
  it('la dirección óptica no modifica el eclipse físico',()=>{
    const s={x:0,y:0,z:1,weight01:1,angularRadiusRadians:.01,distanceAuHF14:1};
    const m={id:'m',direction:host,distance:10,physicalAngle:.02,visualAngle:.03};
    const a=hf14Snapshot([s],[m],host,[.01])[0]!;
    const b=hf14Snapshot([s],[{...m,visualDirectionHF6:at(.5)}],host,[.01])[0]!;
    expect(b.physical).toEqual(a.physical);
    expect(b.optical.transmission).toBeGreaterThan(a.optical.transmission);
  });
});
