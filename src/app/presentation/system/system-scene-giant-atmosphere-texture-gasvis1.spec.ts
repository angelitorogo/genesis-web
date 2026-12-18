import { gasvisEqualBytesHF2 } from './system-scene-giant-atmosphere-gasvis1-hf2.test-support';
import {
  buildSystemSceneGiantAtmospherePresentationV1,
} from './system-scene-giant-atmosphere-presentation';
import {
  buildSystemSceneGiantAtmosphereTextureV1,
  SYSTEM_SCENE_GIANT_ATMOSPHERE_TEXTURE_HEIGHT,
  SYSTEM_SCENE_GIANT_ATMOSPHERE_TEXTURE_WIDTH,
} from './system-scene-giant-atmosphere-texture';
import { PLANET_TEXTURE_DETAIL_SIZES_V1 } from './system-scene-planet-texture-refinement';
import { refineGiantAtmosphereMultiresVISCATM1 } from './system-scene-giant-atmosphere-multires-viscatm1';

function digest(rgba: Uint8Array): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < rgba.length; index += 97) {
    hash ^= rgba[index]!;
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function luminanceRowVariance(texture: Uint8Array, width: number, height: number): number {
  const rows: number[] = [];
  for (let y = 0; y < height; y += 1) {
    let sum = 0;
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4;
      sum += texture[offset]! * 0.2126 + texture[offset + 1]! * 0.7152 + texture[offset + 2]! * 0.0722;
    }
    rows.push(sum / width);
  }
  const mean = rows.reduce((a, b) => a + b, 0) / rows.length;
  return rows.reduce((a, b) => a + (b - mean) ** 2, 0) / rows.length;
}

function atmosphereFor(kind: 'GAS_GIANT' | 'ICE_GIANT' | 'MINI_NEPTUNE') {
  return buildSystemSceneGiantAtmospherePresentationV1({
    planetType: kind,
    massEarth: kind === 'GAS_GIANT' ? 220 : kind === 'ICE_GIANT' ? 18 : 10,
    radiusEarth: kind === 'GAS_GIANT' ? 10.2 : kind === 'ICE_GIANT' ? 4 : 3.1,
    densityGramsPerCubicCentimeter: kind === 'GAS_GIANT' ? 1.2 : 1.65,
    envelopeMassFraction01: kind === 'GAS_GIANT' ? 0.82 : 0.56,
    iceBearingFractionOfSolids01: kind === 'GAS_GIANT' ? 0.25 : 0.72,
    rotationPeriodHours: kind === 'GAS_GIANT' ? 11 : 15,
    equilibriumTemperatureKelvin: kind === 'GAS_GIANT' ? 180 : 95,
    referenceBondAlbedo01: 0.42,
    retainedMeanMolarMassGramsPerMole: kind === 'GAS_GIANT' ? 2.4 : 4.2,
    retainedGasComposition: [
      { gas: 'HYDROGEN', moleFraction01: kind === 'GAS_GIANT' ? 0.76 : 0.58 },
      { gas: 'HELIUM', moleFraction01: kind === 'GAS_GIANT' ? 0.18 : 0.14 },
      { gas: 'METHANE', moleFraction01: kind === 'GAS_GIANT' ? 0.06 : 0.28 },
    ],
  })!;
}

describe('GENESIS GASVIS.1 — diversidad visual de gigantes no rocosos', () => {
  it('conserva la resolución canónica sin romper determinismo ni costura longitudinal', () => {
    const atmosphere = atmosphereFor('GAS_GIANT');
    const a = buildSystemSceneGiantAtmosphereTextureV1({
      systemIdentity: 'gasvis.1/spec',
      planetId: 'giant-a',
      atmosphere,
    });
    const b = buildSystemSceneGiantAtmosphereTextureV1({
      systemIdentity: 'gasvis.1/spec',
      planetId: 'giant-a',
      atmosphere,
    });

    expect(a.width).toBe(256);
    expect(a.height).toBe(128);
    expect(a.width).toBe(SYSTEM_SCENE_GIANT_ATMOSPHERE_TEXTURE_WIDTH);
    expect(a.height).toBe(SYSTEM_SCENE_GIANT_ATMOSPHERE_TEXTURE_HEIGHT);
    expect(gasvisEqualBytesHF2(a.albedoRgba,b.albedoRgba)).toBe(true);
    for (let y = 0; y < a.height; y += 1) {
      const left = (y * a.width) * 4;
      const right = (y * a.width + (a.width - 1)) * 4;
      expect(a.albedoRgba.slice(left, left + 4)).toEqual(a.albedoRgba.slice(right, right + 4));
    }
  });

  it('produce diversidad morfológica estable entre semillas del mismo régimen', () => {
    const atmosphere = atmosphereFor('GAS_GIANT');
    const digests = new Set<number>();
    const variances: number[] = [];
    for (let index = 0; index < 8; index += 1) {
      const texture = buildSystemSceneGiantAtmosphereTextureV1({
        systemIdentity: 'gasvis.1/spec',
        planetId: `gas-${index}`,
        atmosphere,
      });
      digests.add(digest(texture.albedoRgba));
      variances.push(luminanceRowVariance(texture.albedoRgba, texture.width, texture.height));
    }
    expect(digests.size).toBeGreaterThanOrEqual(6);
    expect(Math.max(...variances)).toBeGreaterThan(Math.min(...variances) * 1.4);
  });

  it('distingue gas giants, ice giants y mini-neptunes, y conserva refinado multirresolución', () => {
    const gas = buildSystemSceneGiantAtmosphereTextureV1({
      systemIdentity: 'gasvis.1/spec',
      planetId: 'regime-gas',
      atmosphere: atmosphereFor('GAS_GIANT'),
    });
    const ice = buildSystemSceneGiantAtmosphereTextureV1({
      systemIdentity: 'gasvis.1/spec',
      planetId: 'regime-ice',
      atmosphere: atmosphereFor('ICE_GIANT'),
    });
    const mini = buildSystemSceneGiantAtmosphereTextureV1({
      systemIdentity: 'gasvis.1/spec',
      planetId: 'regime-mini',
      atmosphere: atmosphereFor('MINI_NEPTUNE'),
    });
    const high = buildSystemSceneGiantAtmosphereTextureV1({
      systemIdentity: 'gasvis.1/spec',
      planetId: 'regime-gas',
      atmosphere: atmosphereFor('GAS_GIANT'),
      width: 640,
      height: 320,
    });

    expect(digest(gas.albedoRgba)).not.toBe(digest(ice.albedoRgba));
    expect(digest(ice.albedoRgba)).not.toBe(digest(mini.albedoRgba));
    expect(high.albedoRgba.length).toBe(640 * 320 * 4);
    expect(high.upperHazeRgba === null || high.upperHazeRgba.length === 640 * 320 * 4).toBe(true);
  });

  it.each(['GAS_GIANT', 'ICE_GIANT', 'MINI_NEPTUNE'] as const)(
    'mantiene el contrato de escena lejana, cercana y ficha para %s', kind => {
      const atmosphere = atmosphereFor(kind);
      const input = { systemIdentity: 'gasvis.1/hf1', planetId: 'regression', atmosphere };
      const base = buildSystemSceneGiantAtmosphereTextureV1(input);
      for (const size of Object.values(PLANET_TEXTURE_DETAIL_SIZES_V1)) {
        expect(base.width).toBeLessThanOrEqual(size.width);
        const albedo = size.width === base.width ? base.albedoRgba :
          refineGiantAtmosphereMultiresVISCATM1(base.albedoRgba, base.width, base.height,
            size.width, base.seedUint32, atmosphere, 'CLOUD_TOPS');
        expect(albedo.length).toBe(size.width * size.height * 4);
        const requested = buildSystemSceneGiantAtmosphereTextureV1({ ...input, ...size });
        expect(gasvisEqualBytesHF2(requested.albedoRgba,albedo)).toBe(true);
        if (base.upperHazeRgba !== null) {
          const haze = size.width === base.width ? base.upperHazeRgba :
            refineGiantAtmosphereMultiresVISCATM1(base.upperHazeRgba, base.width, base.height,
              size.width, base.seedUint32, atmosphere, 'UPPER_HAZE');
          expect(haze.length).toBe(size.width * size.height * 4);
          expect(gasvisEqualBytesHF2(requested.upperHazeRgba,haze)).toBe(true);
        } else {
          expect(requested.upperHazeRgba).toBeNull();
        }
      }
    }, 15_000,
  );

});
