import { ExtremeType } from '../../domain/galactic-object/extreme-object-type';
import { stellarPresentationColorSTARVIS2R1 } from './system-scene-stellar-calibration-starvis2r1';
import { compactBlackHoleOrbitRadiiSTARVIS2R4 } from './system-scene-starvis2r4-contract';
import {
  compactCoreEmissionScaleSTARVIS2R5,
  compactBlackHoleDiskTimeSTARVIS2R5,
  compactBlackHoleOrbitRadiiSTARVIS2R5,
} from './system-scene-starvis2r5-contract';

describe('GENESIS STARVIS.2R5: brillo intrínseco, disco lento y órbitas',()=>{
  it('la enana marrón es cobriza y no amarillenta, sin modificar su color científico',()=>{
    const source = '#FFE0A0';
    const copper = stellarPresentationColorSTARVIS2R1(source,'BROWN_DWARF',1900);
    const c = [1,3,5].map(i=>parseInt(copper.slice(i,i+2),16));
    expect(c[0]!).toBeGreaterThan(c[1]! * 1.6);
    expect(c[1]!).toBeGreaterThan(c[2]! * 1.30);
    expect(copper).not.toBe(source);
  });
  it('R5e: el púlsar de milisegundos supera en brillo intrínseco al púlsar aprobado',()=>{
    const neutron=compactCoreEmissionScaleSTARVIS2R5(ExtremeType.NEUTRON_STAR);
    const pulsar=compactCoreEmissionScaleSTARVIS2R5(ExtremeType.PULSAR);
    const ms=compactCoreEmissionScaleSTARVIS2R5(ExtremeType.MILLISECOND_PULSAR);
    const magnetar=compactCoreEmissionScaleSTARVIS2R5(ExtremeType.MAGNETAR);
    expect(neutron).toBeCloseTo(6.45, 5);
    expect(pulsar).toBeCloseTo(14.00, 5);
    expect(pulsar).toBeGreaterThan(neutron);
    expect(ms).toBeCloseTo(28.00, 5);
    expect(ms).toBeGreaterThan(pulsar);
    // R5f: mismo brillo intrínseco que el púlsar de milisegundos.
    expect(magnetar).toBeCloseTo(28.00, 5);
    expect(magnetar).toBe(ms);
    expect(compactCoreEmissionScaleSTARVIS2R5(ExtremeType.STELLAR_MASS_BLACK_HOLE)).toBe(1);
  });
  it('el disco de acreción recupera una animación lenta y continua',()=>{
    const first=compactBlackHoleDiskTimeSTARVIS2R5(1,1);
    const next=compactBlackHoleDiskTimeSTARVIS2R5(2,1);
    expect(next).toBeGreaterThan(first);
    expect(next-first).toBeGreaterThan(0.1);
    expect(next-first).toBeLessThan(0.3);
    expect(compactBlackHoleDiskTimeSTARVIS2R5(20,2)).toBeCloseTo(
      compactBlackHoleDiskTimeSTARVIS2R5(10,1));
    expect(compactBlackHoleDiskTimeSTARVIS2R5(10,0)).toBe(0);
  });
  it('las órbitas de los gigantes gaseosos alrededor de BH se separan más que R4',()=>{
    const bodies=Array.from({length:9},(_,i)=>({id:`g${i}`,
      semiMajorScene:.55+i*.19,radiusScene:.16,eccentricity:.10,
      moonEnvelopeScene:.17}));
    const r4=compactBlackHoleOrbitRadiiSTARVIS2R4(bodies);
    const r5=compactBlackHoleOrbitRadiiSTARVIS2R5(bodies);
    for(let i=1;i<bodies.length;i++){
      const a=r5.get(`g${i}`)!-r5.get(`g${i-1}`)!;
      expect(a).toBeGreaterThanOrEqual(2.65);
      expect(a).toBeGreaterThan(r4.get(`g${i}`)!-r4.get(`g${i-1}`)!);
    }
    expect(bodies[0]!.semiMajorScene).toBe(.55);
  });
});
