import { ExtremeType } from '../../domain/galactic-object/extreme-object-type';
import {
  V2_COMET_STELLAR_CLEARANCE_SCENE,
  V2_COMET_VISUAL_MIN_ECCENTRICITY,
  buildV2CometVisualOrbit,
} from './system-scene-v2-comet-orbit-presentation';
import {
  stellarGlowSTARVIS2R2,
  compactTierSTARVIS2R2,
  compactSceneTimeSTARVIS2R2,
  compactBlackHoleContextSTARVIS2R2,
  compactAccretionLightSTARVIS2R2,
} from './system-scene-stellar-calibration-starvis2r2';

describe('STARVIS.2R2 — geometría, brillo, compactos e iluminación de inspección', () => {
  it.each([
    ['SECUENCIA', 0.35, 0.57, 2.38],
    ['RGB', 1.45, 2.8, 2.38],
    ['AGB', 3.6, 7.4, 2.38],
  ] as const)('%s materializa un cometa sin invadir la fotosfera ni depender del halo',
    (_label, solidRadius, opticalRadius, maximumApoapsis) => {
      const rendered = buildV2CometVisualOrbit({
        physicalSemiMajorScene: 1.4,
        physicalEccentricity: 0.94,
        starPhotosphereRadiusScene: solidRadius,
        starOpticalRadiusScene: opticalRadius,
        cometRadiusScene: 0.025,
        maximumApoapsisScene: maximumApoapsis,
      });
      expect(rendered.periapsisScene).toBeGreaterThanOrEqual(
        solidRadius + 0.025 + V2_COMET_STELLAR_CLEARANCE_SCENE - 1e-8);
      expect(rendered.apoapsisScene).toBeGreaterThan(rendered.periapsisScene);
      expect(rendered.eccentricity).toBeGreaterThanOrEqual(0);
      expect(rendered.eccentricity).toBeLessThan(1);
      expect(rendered.semiMinorScene).toBeGreaterThan(0);
    });

  it('recorta la excentricidad *visual* solo cuando el despeje lo exige', () => {
    const ordinary = buildV2CometVisualOrbit({physicalSemiMajorScene: 3,
      physicalEccentricity: 0.85, starPhotosphereRadiusScene: 0.25,
      starOpticalRadiusScene: 0.33, cometRadiusScene: 0.01, maximumApoapsisScene: 2.38});
    const giant = buildV2CometVisualOrbit({physicalSemiMajorScene: 3,
      physicalEccentricity: 0.85, starPhotosphereRadiusScene: 1.3,
      starOpticalRadiusScene: 3.5, cometRadiusScene: 0.01, maximumApoapsisScene: 2.38});
    expect(ordinary.eccentricity).toBeGreaterThanOrEqual(V2_COMET_VISUAL_MIN_ECCENTRICITY);
    expect(giant.eccentricity).toBeLessThan(V2_COMET_VISUAL_MIN_ECCENTRICITY);
  });

  it('aumenta los brillos de enanas blancas y marrones y mantiene las gigantes', () => {
    const brown = stellarGlowSTARVIS2R2('BROWN_DWARF');
    const white = stellarGlowSTARVIS2R2('WHITE_DWARF');
    const giant = stellarGlowSTARVIS2R2('RGB');
    const agb = stellarGlowSTARVIS2R2('AGB');
    expect(brown.minimumBloomOpacity).toBeGreaterThan(0.3);
    expect(brown.minimumGlareOpacity).toBeGreaterThan(0.4);
    expect(white.minimumBloomOpacity).toBeGreaterThan(brown.minimumBloomOpacity);
    expect(white.minimumGlareOpacity).toBeGreaterThan(brown.minimumGlareOpacity);
    expect(giant.minimumCoronaOpacity).toBeGreaterThan(0.3);
    expect(agb.minimumCoronaOpacity).toBe(giant.minimumCoronaOpacity);
  });

  it('ordena aceleración e intensidad: neutrones < púlsar < milisegundo = magnetar en giro', () => {
    const ns=compactTierSTARVIS2R2(ExtremeType.NEUTRON_STAR);
    const pulsar=compactTierSTARVIS2R2(ExtremeType.PULSAR);
    const ms=compactTierSTARVIS2R2(ExtremeType.MILLISECOND_PULSAR);
    const magnetar=compactTierSTARVIS2R2(ExtremeType.MAGNETAR);
    expect(ns.animationSpeed).toBeLessThan(pulsar.animationSpeed);
    expect(pulsar.animationSpeed).toBeLessThan(ms.animationSpeed);
    expect(ms.animationSpeed).toBe(magnetar.animationSpeed);
    expect(ns.glareOpacity).toBeLessThan(pulsar.glareOpacity);
    expect(pulsar.glareOpacity).toBeLessThan(ms.glareOpacity);
    expect(ms.glareOpacity).toBeLessThan(magnetar.glareOpacity);
    expect(compactSceneTimeSTARVIS2R2(ExtremeType.PULSAR,100,20)).toBeCloseTo(
      compactSceneTimeSTARVIS2R2(ExtremeType.PULSAR,5,1));
  });

  it('un agujero negro aislado es pequeño y no presenta disco activo', () => {
    expect(compactBlackHoleContextSTARVIS2R2(0)).toEqual({
      showAccretionDisk: false, radiusMultiplier: 0.38,
    });
    expect(compactBlackHoleContextSTARVIS2R2(1)).toEqual({
      showAccretionDisk: true, radiusMultiplier: 1,
    });
  });

  it('solo refuerza iluminación de acreción cuando existe una emisión acreditada', () => {
    const active=compactAccretionLightSTARVIS2R2(ExtremeType.STELLAR_MASS_BLACK_HOLE,0.1,true);
    expect(active.inspectionFlux).toBeGreaterThan(1);
    expect(active.planetFill01).toBeGreaterThan(0.6);
    expect(compactAccretionLightSTARVIS2R2(ExtremeType.STELLAR_MASS_BLACK_HOLE,null,true)
      .inspectionFlux).toBe(0);
    expect(compactAccretionLightSTARVIS2R2(ExtremeType.STELLAR_MASS_BLACK_HOLE,0.1,false)
      .inspectionFlux).toBe(0);
    expect(compactAccretionLightSTARVIS2R2(ExtremeType.NEUTRON_STAR,0.1,true)
      .inspectionFlux).toBe(0);
  });
});
