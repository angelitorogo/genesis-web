import {describe,it,expect} from 'vitest';
import {rotateFiche4013HF5,ficheWheelFactor4013HF5,type FicheQuaternion4013HF5} from './fiche-controls-4013-hf5';
const identity={x:0,y:0,z:0,w:1};
const length=(q:FicheQuaternion4013HF5)=>Math.hypot(q.x,q.y,q.z,q.w);
const dot=(a:FicheQuaternion4013HF5,b:FicheQuaternion4013HF5)=>a.x*b.x+a.y*b.y+a.z*b.z+a.w*b.w;
describe('GENESIS 40.13-HF5 — autoridad de controles ópticos',()=>{
  it('no bloquea a ±65,9° ni tiene singularidad en los polos',()=>{
    for(const degrees of [-360,-180,-135,-90,90,135,180,360]){
      const angle=degrees*Math.PI/180,q=rotateFiche4013HF5(identity,identity,0,angle);
      expect(q.x).toBeCloseTo(Math.sin(angle/2),12);expect(q.w).toBeCloseTo(Math.cos(angle/2),12);
      expect(length(q)).toBeCloseTo(1,12);
    }
  });
  it('normaliza miles de rotaciones y permite invertir un desplazamiento',()=>{
    const camera={x:.2,y:.5,z:.1,w:.8};let q:FicheQuaternion4013HF5=identity;
    for(let i=0;i<3000;i++){
      const dx=Math.sin(i)*.07,dy=Math.cos(i*.3)*.06;
      const next=rotateFiche4013HF5(q,camera,dx,dy);
      expect(length(next)).toBeCloseTo(1,12);
      expect(Math.abs(dot(q,rotateFiche4013HF5(next,camera,-dx,-dy)))).toBeCloseTo(1,12);q=next;
    }
    expect(rotateFiche4013HF5(q,camera,0,0)).toBe(q);expect(rotateFiche4013HF5(q,camera,NaN,0)).toBe(q);
  });
  it('respeta unidades de rueda, deltas cero y acumulación de trackpad',()=>{
    for(const [v,mode] of [[100,0],[3,1],[1,2]])expect(ficheWheelFactor4013HF5(v!,mode!)).toBeCloseTo(1.1,12);
    expect(ficheWheelFactor4013HF5(5)**20).toBeCloseTo(1.1,12);
    for(const v of [0,.001,1,100,10000])expect(ficheWheelFactor4013HF5(v)*ficheWheelFactor4013HF5(-v)).toBeCloseTo(1,12);
    expect(ficheWheelFactor4013HF5(0)).toBe(1);expect(ficheWheelFactor4013HF5(NaN)).toBe(1);
  });
});
