import {describe,it,expect} from 'vitest';
import {hf11r2HostAngle,hf11r2Rank,hf11r2SiblingAngle,hf11r2SolidHostAngleHF1,hf11r2SolidSiblingAngleHF1} from './colsurf-n2-hf11r2-magnification';
import {hf11r1HostSkyProjection} from './colsurf-n2-hf11r1-host-projection';
describe('HF11R2 magnificación exclusivamente visual',()=>{
  it('aplica los ocho factores sin alterar el ángulo de entrada',()=>{
    const angle=.08;
    [8,7,6,5,4,3.5,3,2.5].forEach((factor,i)=>expect(hf11r2HostAngle(angle,1,i+1)).toBeCloseTo(angle*factor));
  });
  it('aumenta el mínimo visual con el radio físico',()=>expect(hf11r2HostAngle(.0001,10,1)).toBeGreaterThan(hf11r2HostAngle(.0001,1,1)));
  it('limita el diámetro a 110 grados',()=>expect(hf11r2HostAngle(.8,15,1)).toBeCloseTo(110*Math.PI/360));
  it('ordena por semieje y no por ordinal',()=>{
    const a={moonOrdinal:9,orbit:{semiMajorAxisPlanetRadii:2}},b={moonOrdinal:1,orbit:{semiMajorAxisPlanetRadii:5}};
    expect(hf11r2Rank(b,[b,a,a])).toBe(2);
    expect(hf11r2Rank(a,[b,a])).toBe(1);
  });
  it('amplía moderadamente las hermanas',()=>expect(hf11r2SiblingAngle(.01)).toBeCloseTo(.025));
  it('mantiene el volumen visible dentro de la bóveda',()=>{
    const angle=hf11r2HostAngle(.3,10,1);
    const p=hf11r1HostSkyProjection(.001,10,angle,1,1,[1.03,2.7])!;
    expect(Math.asin(p.scale/p.distance)).toBeCloseTo(angle);
    expect(p.distance+p.scale).toBeLessThan(10);
    expect(p.distance-p.scale).toBeGreaterThan(.001);
    expect(p.included[1]).toBe(false);
  });
});

describe('HF11R2-HF1 conciliación visual moderada para mundos sólidos',()=>{
  it('magnifica menos que la variante espectacular anterior, pero más que el tamaño físico',()=>{
    const physical=.01;
    const moderate=hf11r2SolidHostAngleHF1(physical,1,1);
    expect(moderate).toBeGreaterThan(physical);
    expect(moderate).toBeLessThan(hf11r2HostAngle(physical,1,1));
  });
  it('aumenta la presencia de lunas hermanas sin exagerarlas',()=>{
    const physical=.002;
    const moderate=hf11r2SolidSiblingAngleHF1(physical);
    expect(moderate).toBeGreaterThan(physical);
    expect(moderate).toBeLessThan(hf11r2SiblingAngle(physical));
  });
});
