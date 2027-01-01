import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {colsurfN1StellarDiscPresentation,type ColsurfN1Source} from './colsurf-n1-local-night';
import {
  colsurfN2HF5Targets,colsurfN2HF5AimForSource,colsurfN2HF5Approach,
  colsurfN2HF5OpticalFloorPixels,
} from './colsurf-n2-hf5-star-targets';
import {colsurfN2LocalForward} from './colsurf-n2-free-camera';

const source=(id:string,x:number,y:number,z:number,weight01=1):ColsurfN1Source=>({
  x,y,z,weight01,sourceStarId:id,physicallyResolved:true,
});

describe('GENESIS COLSURF.N2-HF5 · óptica y seguimiento de soles locales',()=>{
  it('solo ofrece fuentes físicas en sistemas simples, binarios y triples',()=>{
    const a=source('Siriath A',1,.4,0);
    const b=source('Siriath B',-.1,.5,1,.25);
    const c=source('Siriath C',.2,.3,-1,.1);
    expect(colsurfN2HF5Targets([a]).map(s=>s.label)).toEqual(['Siriath A']);
    expect(colsurfN2HF5Targets([a,b]).map(s=>s.label)).toEqual(['Siriath A','Siriath B']);
    expect(colsurfN2HF5Targets([a,b,c]).map(s=>s.index)).toEqual([0,1,2]);
    expect(colsurfN2HF5Targets([a,{...b,physicallyResolved:false},c])
      .map(s=>s.index)).toEqual([0,2]);
    expect(colsurfN2HF5Targets([{...a,weight01:0},{...b,x:NaN}])).toHaveLength(0);
  });

  it('41.7-HF1: permite centrar y seguir un compacto oscuro con nombre público, no una luz de respaldo',()=>{
    const dark={...source('compact-host-A',0,.6,-.8,0),sourceCompactKind:'STELLAR_MASS_BLACK_HOLE' as const};
    const names=new Map([['compact-host-A','Anfitrión · Agujero negro estelar']]);
    expect(colsurfN2HF5Targets([dark],names)).toEqual([{index:0,id:'compact-host-A',label:'Anfitrión · Agujero negro estelar',weight01:0}]);
    expect(colsurfN2HF5AimForSource(new THREE.Quaternion(),dark)).not.toBeNull();
    expect(colsurfN2HF5AimForSource(new THREE.Quaternion(),{...dark,y:-.6})).toBeNull();
    expect(colsurfN2HF5Targets([{...dark,physicallyResolved:false}],names)).toHaveLength(0);
  });
  it('amplía a 8–16 píxeles sin variar radios angulares físicos',()=>{
    const camera=new THREE.PerspectiveCamera(60,16/9,.001,.3);
    const distance=.14;
    for(const w of [.01,.1,.33,.7,1]){
      const min=colsurfN2HF5OpticalFloorPixels(w);
      expect(min).toBeGreaterThanOrEqual(8);
      expect(min).toBeLessThanOrEqual(16);
      const disc=colsurfN1StellarDiscPresentation(camera,distance,.00001,900,min);
      expect(disc.renderedPixels).toBeCloseTo(min,5);
      expect(disc.physicalPixels).toBeLessThan(1);
    }
    const resolved=colsurfN1StellarDiscPresentation(camera,distance,.08,900,8);
    expect(resolved.renderedDiameter).toBeCloseTo(resolved.physicalDiameter,9);
    // Contrato HF4 intacto para usuarios que no habilitan ampliación.
    expect(colsurfN1StellarDiscPresentation(camera,distance,.00001,900).renderedPixels)
      .toBeCloseTo(2.75,7);
  });

  it('amplía tanto soles puntuales como resueltos con el zoom óptico, sin alterar sus radios',()=>{
    const camera=new THREE.PerspectiveCamera(60,16/9,.001,.3);
    for(const radius of [.00001,.0004,.015,.08]){
      for(const floor of [2.75,8,12,16]){
        camera.zoom=1;camera.updateProjectionMatrix();
        const initial=colsurfN1StellarDiscPresentation(camera,.14,radius,900,floor);
        for(const zoom of [.6,1,2,3,5,1]){
          camera.zoom=zoom;camera.updateProjectionMatrix();
          const disc=colsurfN1StellarDiscPresentation(camera,.14,radius,900,floor);
          expect(disc.physicalDiameter).toBeCloseTo(initial.physicalDiameter,12);
          expect(disc.renderedDiameter).toBeCloseTo(initial.renderedDiameter,12);
          expect(disc.physicalPixels).toBeCloseTo(initial.physicalPixels*zoom,8);
          expect(disc.renderedPixels).toBeCloseTo(initial.renderedPixels*zoom,8);
        }
      }
    }
  });

  it('centra en la dirección física sin cambiar su origen ni mover cámara',()=>{
    const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),Math.PI/5);
    const worldDirection=new THREE.Vector3(1,.4,.3).normalize().applyQuaternion(q);
    const star=source('A',worldDirection.x,worldDirection.y,worldDirection.z);
    const aim=colsurfN2HF5AimForSource(q,star);
    expect(aim).not.toBeNull();
    const forward=colsurfN2LocalForward(aim!.yaw,aim!.pitch).applyQuaternion(q);
    expect(forward.distanceTo(worldDirection)).toBeLessThan(1e-8);
    expect(star.x).toBe(worldDirection.x);
  });

  it('no centra una estrella oculta bajo el horizonte local',()=>{
    const q=new THREE.Quaternion();
    expect(colsurfN2HF5AimForSource(q,source('B',1,-.5,0))).toBeNull();
    expect(colsurfN2HF5AimForSource(q,source('C',0,0,1))).toBeNull();
    expect(colsurfN2HF5AimForSource(q,source('D',0,.01,1))).not.toBeNull();
  });

  it('aproxima el arco corto cruzando 180° sin saltos',()=>{
    const from=THREE.MathUtils.degToRad(179);
    const to=THREE.MathUtils.degToRad(-179);
    const next=colsurfN2HF5Approach(from,0,to,.4,1/60);
    expect(Math.abs(Math.atan2(Math.sin(next.yaw-from),Math.cos(next.yaw-from)))).toBeLessThan(.05);
    expect(next.pitch).toBeGreaterThan(0);
    let yaw=from,pitch=0;
    for(let i=0;i<80;i++){
      const step=colsurfN2HF5Approach(yaw,pitch,to,.4,1/60);
      yaw=step.yaw;pitch=step.pitch;
    }
    expect(Math.abs(Math.atan2(Math.sin(yaw-to),Math.cos(yaw-to)))).toBeLessThan(.003);
    expect(pitch).toBeCloseTo(.4,2);
  });
});
