import { buildSystemSceneGiantAtmospherePresentationV1 } from './system-scene-giant-atmosphere-presentation';
import { buildSystemSceneGiantAtmosphereTextureV1 } from './system-scene-giant-atmosphere-texture';
import {
  refineGiantAtmosphereMultiresVISCATM1,
  GIANT_ATMOSPHERE_DETAIL_VERSION_VISCATM1,
} from './system-scene-giant-atmosphere-multires-viscatm1';
import {
  GIANT_ATMOSPHERE_FINE_SEGMENTS_VISCATM1C,
  giantAtmosphereFineShellRequiredVISCATM1c,
} from './system-scene-giant-atmosphere-geometry-viscatm1c';
import { gasvisSeedForFamilyHF2, gasvisRefinementErrorHF2, gasvisEqualBytesHF2, gasvisSeamHF2 } from './system-scene-giant-atmosphere-gasvis1-hf2.test-support';

const state = (kind: 'GAS_GIANT' | 'ICE_GIANT' | 'MINI_NEPTUNE') =>
  buildSystemSceneGiantAtmospherePresentationV1({
    planetType: kind, massEarth: kind === 'GAS_GIANT' ? 260 : 18,
    radiusEarth: kind === 'GAS_GIANT' ? 10.5 : 4.0,
    densityGramsPerCubicCentimeter: 1.1,
    envelopeMassFraction01: 0.78,
    iceBearingFractionOfSolids01: 0.72,
    rotationPeriodHours: 16,
    equilibriumTemperatureKelvin: 70,
    referenceBondAlbedo01: 0.47,
    retainedMeanMolarMassGramsPerMole: 2.6,
    retainedGasComposition: [
      { gas: 'HYDROGEN', moleFraction01: 0.72 },
      { gas: 'HELIUM', moleFraction01: 0.20 },
      { gas: 'METHANE', moleFraction01: 0.08 },
    ],
  })!;

describe('GENESIS VISCATM.1c — estructura y geometría atmosférica', () => {
  it('mantiene la versión de identidad visual y el presupuesto compartido de esfera fina', () => {
    expect(GIANT_ATMOSPHERE_DETAIL_VERSION_VISCATM1).toBe(4);
    expect(GIANT_ATMOSPHERE_FINE_SEGMENTS_VISCATM1C.widthSegments).toBeGreaterThanOrEqual(128);
    expect(GIANT_ATMOSPHERE_FINE_SEGMENTS_VISCATM1C.heightSegments).toBeGreaterThanOrEqual(96);
    expect(giantAtmosphereFineShellRequiredVISCATM1c(210, false)).toBe(false);
    expect(giantAtmosphereFineShellRequiredVISCATM1c(240, false)).toBe(true);
    expect(giantAtmosphereFineShellRequiredVISCATM1c(190, true)).toBe(true);
    expect(giantAtmosphereFineShellRequiredVISCATM1c(140, true)).toBe(false);
  });

  it.each(['GAS_GIANT','ICE_GIANT','MINI_NEPTUNE'] as const)(
    'conserva semillas, hace visibles nuevas estructuras y no introduce costuras en %s', kind => {
      const atmosphere = state(kind);
      const input = { systemIdentity: 'G/Droveria', planetId: 'h', atmosphere, visualSeedUint32:gasvisSeedForFamilyHF2(atmosphere,'STRONG_BANDS') };
      const low = buildSystemSceneGiantAtmosphereTextureV1(input);
      const original = low.albedoRgba.slice();
      const fiche = buildSystemSceneGiantAtmosphereTextureV1({ ...input, width: 1024, height: 512 });
      const focused = refineGiantAtmosphereMultiresVISCATM1(
        low.albedoRgba, low.width, low.height, 1024, low.seedUint32, atmosphere, 'CLOUD_TOPS',
      );
      expect(gasvisEqualBytesHF2(fiche.albedoRgba,focused)).toBe(true);
      const error=gasvisRefinementErrorHF2(low.albedoRgba,low.width,focused,1024);
      expect(error.changed).toBeGreaterThan(100);
      expect(error.max).toBeLessThanOrEqual(9);
      expect(error.mean).toBeLessThan(4);
      expect(gasvisEqualBytesHF2(low.albedoRgba,original)).toBe(true);
      expect(gasvisEqualBytesHF2(buildSystemSceneGiantAtmosphereTextureV1({ ...input, width: 1024, height: 512 }).albedoRgba,focused)).toBe(true);
      expect(gasvisSeamHF2(focused,1024)).toBe(true);
      expect(focused.every((value,i)=>i%4!==3||value===255)).toBe(true);
    },
  );

  it('no inventa bruma cuando el atlas fuente no la contiene', () => {
    const atmosphere = state('ICE_GIANT');
    const base = new Uint8Array(256 * 128 * 4);
    const haze = refineGiantAtmosphereMultiresVISCATM1(
      base, 256, 128, 512, 0x17837, atmosphere, 'UPPER_HAZE',
    );
    expect(haze.every((value,i)=>i%4!==3||value===0)).toBe(true);
  });
});
