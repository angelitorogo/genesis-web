import {describe,it,expect} from 'vitest';
import {skyAirMass404,skyAtmosphereFrame404,skyAtmosphereRay404,skyDayContrast404,skyMiePhase404,type SkyAtmosphere404} from './sky-atmosphere-404';
const column:SkyAtmosphere404={status:'MOLECULAR',pressurePascal:101325,radiusMeters:6371000,scaleHeightMeters:8000,densityKgM3:1.2,
  rayleigh:{at450Nm:.22,at550Nm:.0987,at650Nm:.05},aerosols:null};
const white={at450Nm:1,at550Nm:1,at650Nm:1};
const frame=(height:number|null=0,c=column)=>skyAtmosphereFrame404(c,height,1);
describe('GENESIS 40.4 · columna y espectro atmosférico',()=>{
  it('conserva Beer–Lambert y la columna exponencial en el cénit',()=>{
    const low=frame(),high=frame(8000),ray=skyAtmosphereRay404(low,Math.PI/2,white);
    expect(skyAirMass404(Math.PI/2,column.radiusMeters,column.scaleHeightMeters)).toBeCloseTo(1,12);
    expect(ray.bandTransmission?.at550Nm).toBeCloseTo(Math.exp(-.0987),12);
    expect(high.molecularFraction).toBeCloseTo(Math.exp(-1),12);
    expect(skyAtmosphereRay404(high,Math.PI/2,white).bandTransmission?.at550Nm).toBeCloseTo(Math.exp(-.0987/Math.E),12);
    expect(high.density01).toBeLessThan(low.density01);
    expect(high.skyFraction).toBeLessThan(low.skyFraction);
  });
  it('atenúa más las bandas cortas y el horizonte sin modificar la geometría',()=>{
    const zenith=skyAtmosphereRay404(frame(),Math.PI/2,white),limb=skyAtmosphereRay404(frame(),0,white);
    expect(limb.bandTransmission!.at450Nm).toBeLessThan(limb.bandTransmission!.at650Nm);
    expect(limb.estimatedTransmission01!).toBeLessThan(zenith.estimatedTransmission01!);
    expect(limb.directGain01).toBeLessThan(zenith.directGain01);
    expect(skyAtmosphereRay404(frame(),-.01,white).bandTransmission).toBeNull();
    expect(limb.colorFilter[0]).toBeGreaterThan(limb.colorFilter[2]);
  });
  it('distingue vacío, presión desconocida y columna no calibrada',()=>{
    const vacuum=frame(0,{...column,status:'VACUUM',pressurePascal:0,rayleigh:null});
    const ray=skyAtmosphereRay404(vacuum,.1,null);
    expect(ray.estimatedTransmission01).toBe(1);expect(ray.directGain01).toBe(1);expect(vacuum.density01).toBe(0);
    expect(skyDayContrast404(vacuum,0,0,true)).toBe(.85);
    const unknown=frame(0,{...column,status:'UNRESOLVED',pressurePascal:null,rayleigh:null,scaleHeightMeters:null});
    expect(skyAtmosphereRay404(unknown,.1,null).estimatedTransmission01).toBeNull();
    expect(skyAtmosphereRay404(unknown,.1,null).directGain01).toBe(1);
    expect(unknown.molecularFraction).toBeNull();expect(frame(null).molecularFraction).toBeNull();
  });
  it('no inventa un continuo estelar y considera aerosoles solo con datos explícitos',()=>{
    expect(skyAtmosphereRay404(frame(),0,null).scatter).toBeNull();
    const aerosols={opticalDepth550:.4,exponent:1,scaleHeightMeters:1200,singleScatteringAlbedo01:.9,asymmetry:.7};
    const haze=frame(0,{...column,aerosols});
    expect(skyAtmosphereRay404(haze,Math.PI/2,white).bandTransmission!.at550Nm).toBeCloseTo(Math.exp(-.4987),12);
    expect(skyMiePhase404(1,.7)!).toBeGreaterThan(skyMiePhase404(-1,.7)!);
    expect(skyMiePhase404(1,null)).toBeNull();
    expect(frame(8000,{...column,aerosols}).aerosolFraction!).toBeLessThan(frame(8000).molecularFraction!);
  });
  it('mantiene resultados finitos, deterministas y sin ganancia artificial en extremos',()=>{
    for(const multiplier of [1e-8,.001,1,1e3,1e12])for(const h of [0,8000,80000,1e7])for(const a of [-.3,0,.001,.1,1,Math.PI/2]){
      const c={...column,rayleigh:{at450Nm:.22*multiplier,at550Nm:.0987*multiplier,at650Nm:.05*multiplier}};
      const f=frame(h,c),r=skyAtmosphereRay404(f,a,white);
      for(const value of [f.density01,f.skyFraction,r.opticalTransmission01,r.directGain01,...r.colorFilter,...r.scatter!]){
        expect(Number.isFinite(value)).toBe(true);expect(value).toBeGreaterThanOrEqual(0);expect(value).toBeLessThanOrEqual(1);
      }
      expect(skyAtmosphereRay404(f,a,white)).toEqual(r);
    }
  });
});
