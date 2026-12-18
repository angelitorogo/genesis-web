import { buildSystemSceneGiantAtmospherePresentationV1, type SystemSceneGiantAtmosphereRegime } from './system-scene-giant-atmosphere-presentation';
import { buildSystemSceneGiantAtmosphereTextureV1 } from './system-scene-giant-atmosphere-texture';
import { GASVIS_HF2_FAMILIES, gasvisFamilyHF2, gasvisDetailHF2, gasvisUnitHF2, type GasvisFamilyHF2 } from './system-scene-giant-atmosphere-morphology-gasvis1-hf2';
import { buildLodgrpAtlasV1 } from './system-scene-group-atlas-lodgrp1';
import { refineGiantAtmosphereMultiresVISCATM1 } from './system-scene-giant-atmosphere-multires-viscatm1';
import { gasvisSeedForFamilyHF2, gasvisMeasureHF2, gasvisRefinementErrorHF2, gasvisEqualBytesHF2, gasvisSeamHF2 } from './system-scene-giant-atmosphere-gasvis1-hf2.test-support';

const atmosphereFor=(planetType:SystemSceneGiantAtmosphereRegime)=>buildSystemSceneGiantAtmospherePresentationV1({
  planetType,massEarth:planetType==='GAS_GIANT'?220:18,radiusEarth:planetType==='GAS_GIANT'?10.2:4,
  densityGramsPerCubicCentimeter:1.2,envelopeMassFraction01:.65,iceBearingFractionOfSolids01:.65,
  rotationPeriodHours:12,equilibriumTemperatureKelvin:120,referenceBondAlbedo01:.42,
  retainedMeanMolarMassGramsPerMole:2.4,retainedGasComposition:[{gas:'HYDROGEN',moleFraction01:.76},{gas:'HELIUM',moleFraction01:.18},{gas:'METHANE',moleFraction01:.06}],
})!;
const regimes=['GAS_GIANT','ICE_GIANT','MINI_NEPTUNE'] as const;
const fixture=(family:GasvisFamilyHF2,regime:SystemSceneGiantAtmosphereRegime='GAS_GIANT')=>{
  const atmosphere=atmosphereFor(regime);
  return {systemIdentity:'gasvis/hf2',planetId:'fixture',atmosphere,visualSeedUint32:gasvisSeedForFamilyHF2(atmosphere,family)};
};

describe('GENESIS GASVIS.1-HF2 — morfología real y refinado compatible',()=>{
  it('distribuye las doce familias por régimen, con mayor presencia lisa en helados',()=>{
    const counts=regimes.map(regime=>{
      const a=atmosphereFor(regime),c=new Map<GasvisFamilyHF2,number>();
      for(let seed=0;seed<8192;seed++){const f=gasvisFamilyHF2(a,seed);c.set(f,(c.get(f)??0)+1);}
      expect(c.size).toBe(12);
      expect(Math.max(...c.values())).toBeLessThan(8192*.26);
      return (c.get('SMOOTH')??0)+(c.get('SMOOTH_STORM')??0)+(c.get('SMOOTH_CLOUDS')??0);
    });
    expect(counts[1]!).toBeGreaterThan(counts[0]!);
    expect(counts[2]!).toBeGreaterThan(counts[0]!);
  });
  it('distingue estructuras en escala de grises, no solo el color',()=>{
    const metrics=(f:GasvisFamilyHF2)=>gasvisMeasureHF2(buildSystemSceneGiantAtmosphereTextureV1(fixture(f)).albedoRgba,256);
    const flat=metrics('SMOOTH'),strong=metrics('STRONG_BANDS'),soft=metrics('SOFT_BANDS'),wide=metrics('WIDE_BANDS');
    const storm=metrics('SMOOTH_STORM'),clouds=metrics('SMOOTH_CLOUDS'),two=metrics('BICOLOR'),three=metrics('TRICOLOR'),grad=metrics('GRADIENT'),turbulent=metrics('TURBULENT');
    expect(flat.contrast).toBeLessThan(4);expect(flat.longitudinal).toBeLessThan(.01);expect(flat.edges).toBe(0);
    expect(strong.zonal).toBeGreaterThan(15);expect(strong.edges).toBeGreaterThan(25);
    expect(soft.zonal).toBeLessThan(strong.zonal*.7);expect(soft.edges).toBeGreaterThan(8);
    expect(wide.edges).toBeLessThan(strong.edges*.65);expect(wide.zonal).toBeGreaterThan(12);
    expect(storm.longitudinal).toBeGreaterThan(2);expect(storm.perturbed).toBeGreaterThan(.005);expect(storm.perturbed).toBeLessThan(.20);
    expect(clouds.longitudinal).toBeGreaterThan(2);expect(clouds.perturbed).toBeLessThan(.25);
    expect(two.zonal).toBeGreaterThan(15);expect(two.edges).toBeLessThan(12);
    expect(three.zonal).toBeGreaterThan(15);expect(three.edges).toBeLessThan(18);
    expect(grad.longitudinal).toBeLessThan(.01);expect(grad.zonal).toBeGreaterThan(10);
    expect(turbulent.longitudinal).toBeGreaterThan(10);expect(turbulent.perturbed).toBeGreaterThan(.18);
  });
  it('produce morfologías distintas aun manteniendo la misma paleta GASVIS.1',()=>{
    const atmosphere=atmosphereFor('GAS_GIANT');
    const flat=new Map<string,number>(),strong=new Map<string,number>();
    // GASVIS.1 selected the palette with salt 3 and its colour modifier with 411.
    for(let seed=1;seed<4096;seed++){
      const key=`${Math.floor(gasvisUnitHF2(seed,3)*10)}:${Math.floor(gasvisUnitHF2(seed,411)*9)}`;
      const family=gasvisFamilyHF2(atmosphere,seed);
      if(family==='SMOOTH')flat.set(key,seed);
      if(family==='STRONG_BANDS')strong.set(key,seed);
    }
    const key=[...flat.keys()].find(k=>strong.has(k))!;
    expect(typeof key).toBe('string');
    const build=(visualSeedUint32:number)=>buildSystemSceneGiantAtmosphereTextureV1({systemIdentity:'gasvis/hf2/palette',planetId:'p',atmosphere,visualSeedUint32});
    const a=gasvisMeasureHF2(build(flat.get(key)!).albedoRgba,256);
    const b=gasvisMeasureHF2(build(strong.get(key)!).albedoRgba,256);
    expect(a.longitudinal).toBeLessThan(.01);expect(a.edges).toBe(0);
    expect(b.zonal).toBeGreaterThan(a.zonal+10);expect(b.edges).toBeGreaterThan(20);
  });
  it.each(regimes)('conserva paridad del constructor real del Worker LODGRP para %s',regime=>{
    for(const family of ['SMOOTH','STRONG_BANDS','SMOOTH_STORM'] as const){
      const input=fixture(family,regime),base=buildSystemSceneGiantAtmosphereTextureV1(input);
      const source={albedo:{width:base.width,height:base.height,pixels:base.albedoRgba},
        ...(base.upperHazeRgba!==null?{cloud:{width:base.width,height:base.height,pixels:base.upperHazeRgba}}:{})};
      const worker=buildLodgrpAtlasV1({type:'planet',generation:1,bodyId:'fixture',seed:base.seedUint32,solidSeed:0,giantAtmosphere:input.atmosphere,solidSource:null,source});
      const direct=buildSystemSceneGiantAtmosphereTextureV1({...input,width:512,height:256});
      expect(worker.width).toBe(512);expect(worker.height).toBe(256);
      expect(gasvisEqualBytesHF2(worker.maps.albedo!,direct.albedoRgba)).toBe(true);
      expect(gasvisEqualBytesHF2(worker.maps.cloud??null,direct.upperHazeRgba)).toBe(true);
    }
  },15_000);
  it.each(GASVIS_HF2_FAMILIES)('conserva la morfología %s en atlas 256/512/1024',family=>{
    const input=fixture(family),base=buildSystemSceneGiantAtmosphereTextureV1(input),original=base.albedoRgba.slice();
    const metrics=gasvisMeasureHF2(base.albedoRgba,base.width);
    for(const width of [512,1024]){
      const high=buildSystemSceneGiantAtmosphereTextureV1({...input,width,height:width/2});
      const fromBase=refineGiantAtmosphereMultiresVISCATM1(base.albedoRgba,base.width,base.height,width,base.seedUint32,input.atmosphere,'CLOUD_TOPS');
      expect(gasvisEqualBytesHF2(high.albedoRgba,fromBase)).toBe(true);
      expect(gasvisSeamHF2(fromBase,width)).toBe(true);
      const error=gasvisRefinementErrorHF2(base.albedoRgba,256,fromBase,width);
      expect(error.max).toBeLessThanOrEqual(gasvisDetailHF2(family)===0?1:9);
      expect(error.alphaMax).toBe(0);expect(error.mean).toBeLessThan(4);
      const m=gasvisMeasureHF2(fromBase,width);
      expect(Math.abs(m.zonal-metrics.zonal)).toBeLessThan(4);
      expect(Math.abs(m.longitudinal-metrics.longitudinal)).toBeLessThan(4);
      expect(Math.abs(m.perturbed-metrics.perturbed)).toBeLessThan(.1);
      if(family==='SMOOTH'){expect(m.longitudinal).toBeLessThan(.01);expect(m.contrast).toBeLessThan(4);}
      if(family==='STRONG_BANDS'||family==='TURBULENT')expect(error.changed).toBeGreaterThan(100);
      if(base.upperHazeRgba!==null){
        const haze=refineGiantAtmosphereMultiresVISCATM1(base.upperHazeRgba,256,128,width,base.seedUint32,input.atmosphere,'UPPER_HAZE');
        expect(gasvisEqualBytesHF2(high.upperHazeRgba,haze)).toBe(true);expect(gasvisSeamHF2(haze,width)).toBe(true);
        expect(gasvisRefinementErrorHF2(base.upperHazeRgba,256,haze,width).max).toBeLessThanOrEqual(1);
      }
    }
    expect(gasvisEqualBytesHF2(base.albedoRgba,original)).toBe(true);
  },15_000);
  it('no convierte un atlas uniforme o sin bruma en estructuras artificiales',()=>{
    const a=atmosphereFor('GAS_GIANT'),source=new Uint8Array(256*128*4);
    for(let i=0;i<source.length;i+=4){source[i]=55;source[i+1]=132;source[i+2]=230;source[i+3]=255;}
    for(const family of GASVIS_HF2_FAMILIES){
      const seed=gasvisSeedForFamilyHF2(a,family);
      const high=refineGiantAtmosphereMultiresVISCATM1(source,256,128,512,seed,a,'CLOUD_TOPS');
      expect(high.every((value,i)=>value===source[i%4])).toBe(true);
      const haze=refineGiantAtmosphereMultiresVISCATM1(new Uint8Array(source.length),256,128,512,seed,a,'UPPER_HAZE');
      expect(haze.every(value=>value===0)).toBe(true);
    }
  });
  it('rechaza resoluciones incompatibles en lugar de generar atlas incorrectos',()=>{
    const input=fixture('SMOOTH');
    expect(()=>buildSystemSceneGiantAtmosphereTextureV1({...input,width:320,height:128})).toThrow(RangeError);
    expect(()=>buildSystemSceneGiantAtmosphereTextureV1({...input,width:4096,height:2048})).toThrow(RangeError);
  });
});
