import { buildSystemSceneRingBandSpecsV1 } from './system-scene-ring-bands-ringvis1-hf2';
import type { SystemScenePlanetRingPresentationV1 } from './system-scene-planet-special-presentation';

const ring: SystemScenePlanetRingPresentationV1 = {
  source:'GIANT_RING_PRESENTATION_PROXY_25_9', presenceAuthoritative:false,
  sourceMoonCount:12, sourceSatelliteCapacityIndex01:.8, sourceMoonRichnessIndex01:.7,
  sourceMoonArchitectureRegime:'DEVELOPED_GIANT_SYSTEM', sourceIceBearingFractionOfSolids01:.6,
  sourceReferenceBondAlbedo01:.4, innerRadiusPlanetRadii:1.35, outerRadiusPlanetRadii:2.8,
  opticalDepth01:.55, iceFraction01:.65, dustFraction01:.2, bandCount:7, gapCount:1,
  presentationSeedUint32:981, presentationBaseColorHex:'#b8b2a1', presentationAccentColorHex:'#a0a5ad',
};

describe('RINGVIS.1-HF2 variable radial band widths',()=>{
  it('conserva límites y presupuesto radial con anchuras distintas',()=>{
    const bands=buildSystemSceneRingBandSpecsV1(ring);
    const slot=(ring.outerRadiusPlanetRadii-ring.innerRadiusPlanetRadii)/(ring.bandCount+ring.gapCount);
    const widths=bands.map(b=>b.outerRadiusPlanetRadii-b.innerRadiusPlanetRadii);
    expect(bands).toHaveLength(7);
    expect(new Set(widths.map(w=>w.toFixed(10))).size).toBe(7);
    expect(Math.max(...widths)/Math.min(...widths)).toBeGreaterThan(2.8);
    expect(bands[0]!.innerRadiusPlanetRadii).toBe(ring.innerRadiusPlanetRadii);
    expect(bands.at(-1)!.outerRadiusPlanetRadii).toBeCloseTo(ring.outerRadiusPlanetRadii-.12*slot,12);
    expect(widths.reduce((a,b)=>a+b,0)).toBeCloseTo(7*.88*slot,12);
    const gaps=bands.slice(1).map((b,i)=>b.innerRadiusPlanetRadii-bands[i]!.outerRadiusPlanetRadii);
    expect(gaps.filter(g=>g>slot*.5)).toHaveLength(1);
    expect(gaps.reduce((a,b)=>a+b,0)).toBeCloseTo(slot*(1+6*.12),12);
    expect(bands.every((b,i)=>b.colorHex===(i%2?ring.presentationAccentColorHex:ring.presentationBaseColorHex))).toBe(true);
    expect(buildSystemSceneRingBandSpecsV1(ring)).toEqual(bands);
  });
  it('mantiene una única banda y rechaza separaciones imposibles',()=>{
    expect(buildSystemSceneRingBandSpecsV1({...ring,bandCount:1,gapCount:0})).toHaveLength(1);
    expect(()=>buildSystemSceneRingBandSpecsV1({...ring,bandCount:1,gapCount:1})).toThrow(RangeError);
  });
});
