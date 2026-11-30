import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import type {ColsurfN1Moon} from './colsurf-n1-local-night';
import {colsurfN2HF8MoonAim,colsurfN2HF8MoonTargets,colsurfN2HF8MoonTransition} from './colsurf-n2-hf8-moon-targets';
import {colsurfN2LocalForward} from './colsurf-n2-free-camera';
const moon=(id:string,directionWorld:THREE.Vector3,angularRadiusRadians=.01):ColsurfN1Moon=>({id,directionWorld,angularRadiusRadians,colorHex:'#ffffff'});
const names=[{id:'1',label:'Tinar I'},{id:'2',label:'Tinar II'}];
describe('GENESIS COLSURF.N2-HF8 · centrado y seguimiento lunar',()=>{
  it('solo ofrece lunas proyectadas, con nombre real e identidad única, incluso ocultas',()=>{
    const a=moon('1',new THREE.Vector3(1,.4,0));
    const b=moon('2',new THREE.Vector3(1,-.4,0));
    expect(colsurfN2HF8MoonTargets([],names)).toEqual([]);
    expect(colsurfN2HF8MoonTargets([a,b,a,moon('3',new THREE.Vector3(0,1,0))],names)).toEqual(names);
    expect(colsurfN2HF8MoonTargets([moon('1',new THREE.Vector3()),moon('2',new THREE.Vector3(0,1,0),NaN)],names)).toEqual([]);
  });
  it('centra en la misma dirección de mundo que el render, sin mutarla',()=>{
    const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),.7);
    const world=new THREE.Vector3(.2,.7,.5).normalize().applyQuaternion(q);
    const original=world.clone();
    const aim=colsurfN2HF8MoonAim(q,moon('1',world))!;
    expect(aim).not.toBeNull();
    expect(colsurfN2LocalForward(aim.yaw,aim.pitch).applyQuaternion(q).distanceTo(world)).toBeLessThan(1e-8);
    expect(world.equals(original)).toBe(true);
  });
  it('no apunta por debajo del horizonte, incluido un limbo parcialmente visible',()=>{
    const q=new THREE.Quaternion();
    expect(colsurfN2HF8MoonAim(q,moon('1',new THREE.Vector3(1,-.001,0),.02))).toBeNull();
    expect(colsurfN2HF8MoonAim(q,moon('1',new THREE.Vector3(1,0,0)))).toBeNull();
    expect(colsurfN2HF8MoonAim(q,moon('1',new THREE.Vector3(1,.001,0)))).not.toBeNull();
  });
  it('usa el arco corto y termina en el blanco móvil sin retraso permanente',()=>{
    const from=THREE.MathUtils.degToRad(179),to=THREE.MathUtils.degToRad(-179);
    const initial={yaw:to,pitch:.4,elevationDegrees:23};
    const middle=colsurfN2HF8MoonTransition(from,0,initial,.325);
    expect(Math.abs(Math.abs(middle.yaw)-Math.PI)).toBeLessThan(1e-8);
    expect(middle.pitch).toBeCloseTo(.2,8);
    expect(middle.done).toBe(false);
    const moving={...initial,yaw:to+.1,pitch:.5};
    const locked=colsurfN2HF8MoonTransition(from,0,moving,.65);
    expect(locked.done).toBe(true);
    expect(locked.yaw).toBeCloseTo(moving.yaw,8);
    expect(locked.pitch).toBeCloseTo(moving.pitch,8);
    expect(colsurfN2HF8MoonTransition(from,0,moving,.65)).toEqual(locked);
  });
});
