import { ExtremeType } from '../../domain/galactic-object/extreme-object-type';
import { stellarGlowSTARVIS2R2 } from './system-scene-stellar-calibration-starvis2r2';
import { starvisDenseOrbitSceneRadiiSTARVIS2R3 } from './system-scene-starvis2r3-contract';
import {
  stellarHostChromaMixSTARVIS2R4,
  stellarGlareFloorSTARVIS2R4,
  compactEnergeticTierSTARVIS2R4,
  compactVisualTimeSTARVIS2R4,
  compactBlackHoleOrbitRadiiSTARVIS2R4,
} from './system-scene-starvis2r4-contract';

describe('STARVIS.2R4 — presentación cromática y visual extrema', () => {
  it('la capa gaseosa obtiene más color del anfitrión que una superficie rocosa', () => {
    expect(stellarHostChromaMixSTARVIS2R4(true)).toBeGreaterThan(0.85);
    expect(stellarHostChromaMixSTARVIS2R4(false)).toBe(0.55);
  });

  it('gigantes RGB/AGB conservan corona, bloom y glare claramente visibles', () => {
    const giant=stellarGlareFloorSTARVIS2R4('RGB');
    const agb=stellarGlareFloorSTARVIS2R4('AGB');
    expect(giant).toEqual(agb);
    expect(giant.coronaOpacity).toBeGreaterThan(stellarGlowSTARVIS2R2('RGB').minimumCoronaOpacity);
    expect(giant.bloomOpacity).toBeGreaterThan(0.7);
    expect(giant.minimumDiameterToRadius).toBeGreaterThan(8);
  });

  it('R5b: la estrella de neutrones añade más halo, corona y bloom sin tocar su brillo de núcleo', () => {
    const neutron=compactEnergeticTierSTARVIS2R4(ExtremeType.NEUTRON_STAR);
    expect(neutron.rotationsPerRealSecond).toBeCloseTo(0.40, 5);
    expect(neutron.glareOpacity).toBeCloseTo(0.84, 5);
    expect(neutron.glareDiameter).toBeCloseTo(18, 5);
    expect(neutron.coronaOpacity).toBeCloseTo(0.78, 5);
    expect(neutron.coronaDiameter).toBeCloseTo(12, 5);
    expect(neutron.bloomOpacity).toBeCloseTo(0.58, 5);
    expect(neutron.bloomDiameter).toBeCloseTo(16, 5);
  });

  it('R5d: el púlsar aumenta los efectos luminosos, sin modificar velocidad ni el resto de familias', () => {
    const neutron=compactEnergeticTierSTARVIS2R4(ExtremeType.NEUTRON_STAR);
    const pulsar=compactEnergeticTierSTARVIS2R4(ExtremeType.PULSAR);
    expect(pulsar.rotationsPerRealSecond).toBeCloseTo(0.90, 5);
    expect(pulsar.glareOpacity).toBeCloseTo(0.94, 5);
    expect(pulsar.glareDiameter).toBeCloseTo(24, 5);
    expect(pulsar.coronaOpacity).toBeCloseTo(0.89, 5);
    expect(pulsar.coronaDiameter).toBeCloseTo(15, 5);
    expect(pulsar.bloomOpacity).toBeCloseTo(0.79, 5);
    expect(pulsar.bloomDiameter).toBeCloseTo(20, 5);
    expect(pulsar.glareDiameter).toBeGreaterThan(neutron.glareDiameter);
    expect(pulsar.coronaDiameter).toBeGreaterThan(neutron.coronaDiameter);
    expect(pulsar.bloomDiameter).toBeGreaterThan(neutron.bloomDiameter);
  });

  it('R5e: el púlsar de milisegundos gira mucho más rápido y tiene más efectos luminosos que el púlsar', () => {
    const neutron=compactEnergeticTierSTARVIS2R4(ExtremeType.NEUTRON_STAR);
    const pulsar=compactEnergeticTierSTARVIS2R4(ExtremeType.PULSAR);
    const ms=compactEnergeticTierSTARVIS2R4(ExtremeType.MILLISECOND_PULSAR);
    const magnetar=compactEnergeticTierSTARVIS2R4(ExtremeType.MAGNETAR);
    expect(ms.rotationsPerRealSecond).toBeCloseTo(5.00, 5);
    expect(ms.rotationsPerRealSecond).toBeGreaterThan(pulsar.rotationsPerRealSecond * 2.5);
    expect(ms.glareOpacity).toBeCloseTo(.985, 5);
    expect(ms.glareDiameter).toBeCloseTo(34, 5);
    expect(ms.coronaOpacity).toBeCloseTo(.97, 5);
    expect(ms.coronaDiameter).toBeCloseTo(22, 5);
    expect(ms.bloomOpacity).toBeCloseTo(.93, 5);
    expect(ms.bloomDiameter).toBeCloseTo(30, 5);
    expect(ms.glareDiameter).toBeGreaterThan(pulsar.glareDiameter);
    expect(ms.coronaDiameter).toBeGreaterThan(pulsar.coronaDiameter);
    expect(ms.bloomDiameter).toBeGreaterThan(pulsar.bloomDiameter);
    // R5f: magnetar equiparado en cadencia y tamaño óptico al MS aprobado.
    expect(neutron.rotationsPerRealSecond).toBeCloseTo(.40, 5);
    expect(pulsar.rotationsPerRealSecond).toBeCloseTo(.90, 5);
    expect(magnetar.rotationsPerRealSecond).toBeCloseTo(ms.rotationsPerRealSecond, 5);
    expect(magnetar.rotationsPerRealSecond).toBeCloseTo(5.00, 5);
    expect(magnetar.glareDiameter).toBeCloseTo(34, 5);
    expect(magnetar.coronaDiameter).toBeCloseTo(22, 5);
    expect(magnetar.bloomDiameter).toBeCloseTo(30, 5);
    expect(magnetar.glareOpacity).toBeGreaterThan(ms.glareOpacity);
    expect(magnetar.coronaOpacity).toBeGreaterThan(ms.coronaOpacity);
    expect(magnetar.bloomOpacity).toBeGreaterThan(ms.bloomOpacity);
    expect(compactVisualTimeSTARVIS2R4(ExtremeType.MAGNETAR, 5, 1, 8)).toBeCloseTo(
      compactVisualTimeSTARVIS2R4(ExtremeType.MILLISECOND_PULSAR, 5, 1, 8));
    const kind=ExtremeType.PULSAR;
    const oneSecond=compactVisualTimeSTARVIS2R4(kind,3,3,7);
    expect(oneSecond / 7).toBeCloseTo(compactEnergeticTierSTARVIS2R4(kind).rotationsPerRealSecond);
    expect(compactVisualTimeSTARVIS2R4(kind,30,3,7))
      .toBeCloseTo(compactVisualTimeSTARVIS2R4(kind,10,1,7));
    expect(compactVisualTimeSTARVIS2R4(kind,10,0,7)).toBe(0);
  });

  it('órbitas de agujero negro con gigantes se separan mucho más que R3', () => {
    const bodies=Array.from({length:7},(_,i)=>({id:`gas-${i}`,
      semiMajorScene:0.55+i*0.17,radiusScene:0.15,eccentricity:0.12,
      moonEnvelopeScene:0.17}));
    const r4=compactBlackHoleOrbitRadiiSTARVIS2R4(bodies);
    const r3=starvisDenseOrbitSceneRadiiSTARVIS2R3(bodies,0.15);
    for(let i=1;i<bodies.length;i++) {
      expect(r4.get(bodies[i]!.id)!-r4.get(bodies[i-1]!.id)!).toBeGreaterThanOrEqual(1.1);
    }
    expect(r4.get('gas-1')!-r4.get('gas-0')!).toBeGreaterThan(
      r3.get('gas-1')!-r3.get('gas-0')!);
    expect(bodies[0]!.semiMajorScene).toBe(0.55);
  });
});
