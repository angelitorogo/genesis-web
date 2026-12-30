import {describe,it,expect} from 'vitest';
import {auroraProfile4013,auroraActivity4013,auroraDisplay4013,auroraPhase4013,auroraMagneticLatitude4013,atmosphericPhenomena4013,galaxyFrame4013,galaxyStars4013,galaxyDisplayGain4013,GALAXY_STAR_COUNT4013,refraction4013,DEFAULT_PHENOMENA4013,unresolvedOptics4013,type AtmospherePhenomena4013,type GalaxySky4013} from './sky-phenomena-4013';
const env:AtmospherePhenomena4013={pressure:101325,temperature:270,molecular:true,column:1,oxygen:.2,nitrogen:.78,water:.01,cloud:.25,magnetic:{field:.7,wind:1},activity:.7,latitude:72,day:0,night:1,stellarElevation:0,stellarTransmission:1,irradiance:1};
const galaxy:GalaxySky4013={seed:'universe|galaxy',morphology:'SPIRAL',x:.5,y:.1,flattening:.8,concentration:.5,asymmetry:.2};
describe('GENESIS 40.13 · fenómenos condicionados y fondo estadístico',()=>{
  it('no inventa fenómenos en el vacío, ni auroras sin magnetismo y actividad resueltos',()=>{
    const a=atmosphericPhenomena4013(env);expect(a.aurora).toBeGreaterThan(0);expect(a.airglow).toBeGreaterThan(0);
    for(const patch of [{pressure:0},{molecular:false},{pressure:null},{temperature:null},{column:0}]){const r=atmosphericPhenomena4013({...env,...patch});expect([r.aurora,r.halo,r.airglow]).toEqual([0,0,0]);}
    for(const patch of [{magnetic:null},{activity:null},{latitude:null},{latitude:0},{night:0},{oxygen:0,nitrogen:0}])expect(atmosphericPhenomena4013({...env,...patch}).aurora).toBe(0);
    expect(atmosphericPhenomena4013({...env,irradiance:null}).airglow).toBe(0);
  });
  it('requiere agua, nubes y estrella visible para los halos; el tiempo es reversible',()=>{
    const day={...env,night:0,stellarElevation:.4,day:2};expect(atmosphericPhenomena4013(day).halo).toBeGreaterThan(0);
    for(const patch of [{water:0},{cloud:0},{stellarTransmission:0},{stellarElevation:-.1},{temperature:500}])expect(atmosphericPhenomena4013({...day,...patch}).halo).toBe(0);
    const initial=atmosphericPhenomena4013(env);atmosphericPhenomena4013({...env,day:100});expect(atmosphericPhenomena4013(env)).toEqual(initial);
  });
  it('limita la corrección óptica y no la activa por defecto',()=>{
    expect(DEFAULT_PHENOMENA4013.refraction).toBe(false);expect(refraction4013(0,101325,283,1)*180/Math.PI).toBeCloseTo(.483,2);
    expect(refraction4013(.5,101325,283,1)).toBe(0);expect(refraction4013(0,0,283,1)).toBe(0);expect(refraction4013(0,101325,283,0)).toBe(0);
    expect(refraction4013(0,202650,283,1)).toBeLessThanOrEqual(Math.PI/180);
    expect(unresolvedOptics4013().every(x=>x.value.includes('falta'))).toBe(true);
  });
  it('la ganancia visual respeta contraste y se anula de día',()=>{
    expect(galaxyDisplayGain4013(.5,0)).toBe(0);expect(galaxyDisplayGain4013(.5,1)).toBeCloseTo(.34);expect(galaxyDisplayGain4013(.5,.2)).toBeCloseTo(.068);expect(galaxyDisplayGain4013(1,1)).toBeLessThan(1);
  });
  it('conserva el mismo campo entre consumidores y distingue morfologías y sectores',()=>{
    const stars=galaxyStars4013(galaxy);expect(stars).toHaveLength(GALAXY_STAR_COUNT4013);expect(stars).toEqual(galaxyStars4013({...galaxy}));
    const pole=galaxyFrame4013(galaxy).pole;const band=(g:GalaxySky4013)=>galaxyStars4013(g).filter(s=>Math.abs(s.direction.reduce((sum,v,i)=>sum+v*pole[i]!,0))<.25).length;
    expect(band(galaxy)).toBeGreaterThan(band({...galaxy,morphology:'ELLIPTICAL'}));expect(stars).not.toEqual(galaxyStars4013({...galaxy,x:-.5}));
    for(const s of stars){expect(Math.hypot(...s.direction)).toBeCloseTo(1,10);expect(s.color.every(v=>v>=0&&v<=1)).toBe(true);expect(Object.keys(s).sort()).toEqual(['color','direction']);}
  });
});

describe('GENESIS 40.13-HF3 · reconstrucción auroral magnetosférica',()=>{
  const body={identity:'universo|sistema|planeta A',radiusKm:6371,gravity:9.81,hydrogen:0};
  it('produce perfiles propios, invariantes al tiempo y a la región',()=>{
    const a=auroraProfile4013(env,body)!;
    expect(a).toEqual(auroraProfile4013({...env,day:-123,latitude:-75,night:0},body));
    const b=auroraProfile4013(env,{...body,identity:body.identity+'B'})!;
    expect(a.pole).not.toEqual(b.pole);expect(a.offset).not.toBe(b.offset);
    expect(a.fold).not.toBe(b.fold);
    expect(Math.hypot(...a.pole)).toBeCloseTo(1,12);
    expect(Math.hypot(...a.east)).toBeCloseTo(1,12);
    expect(a.pole.reduce((s,v,i)=>s+v*a.east[i]!,0)).toBeCloseTo(0,12);
  });
  it('separa canales de gases y conserva los límites físicos de compatibilidad',()=>{
    expect(auroraProfile4013({...env,oxygen:1,nitrogen:0},body)?.spectrum).toEqual([1,0,0]);
    expect(auroraProfile4013({...env,oxygen:0,nitrogen:1},body)?.spectrum).toEqual([0,1,0]);
    expect(auroraProfile4013({...env,oxygen:0,nitrogen:.1},{...body,hydrogen:.9})?.spectrum[2]).toBe(1);
    for(const patch of [{pressure:0},{molecular:false},{temperature:null},{magnetic:null},{activity:null},{oxygen:0,nitrogen:0}])expect(auroraProfile4013({...env,...patch},body)).toBeNull();
    expect(auroraProfile4013(env,{...body,radiusKm:0})).toBeNull();
    expect(auroraProfile4013(env,null)).toBeNull();
  });
  it('responde al campo, viento, gravedad y radio sin deducir energía de la luminosidad',()=>{
    const a=auroraProfile4013(env,body)!;
    const wind=auroraProfile4013({...env,magnetic:{field:.7,wind:40}},body)!;
    const field=auroraProfile4013({...env,magnetic:{field:.2,wind:1}},body)!;
    expect(wind.energy).toBeGreaterThan(a.energy);expect(wind.oval).toBeGreaterThan(a.oval);
    expect(field.oval).toBeGreaterThan(a.oval);expect(field.width).toBeGreaterThan(a.width);
    expect(auroraProfile4013(env,{...body,gravity:20})!.upperKm).toBeLessThan(a.upperKm);
    expect(auroraProfile4013(env,{...body,radiusKm:120})!.upperKm).toBeLessThanOrEqual(120*.24);
    expect(auroraProfile4013({...env,irradiance:100},body)).toEqual(a);
  });
  it('usa la latitud magnética, respeta la noche y es reversible',()=>{
    const a=auroraProfile4013(env,body)!;
    expect(auroraMagneticLatitude4013(a.pole,a.pole)).toBeCloseTo(90,5);
    expect(auroraMagneticLatitude4013(a.east,a.pole)).toBeCloseTo(0,10);
    const gain=auroraDisplay4013(env,a,72);expect(gain).toBeGreaterThan(0);
    expect(auroraDisplay4013({...env,night:0},a,72)).toBe(0);
    expect(auroraDisplay4013(env,a,0)).toBe(0);
    expect(auroraDisplay4013({...env,day:NaN},a,72)).toBe(0);
    auroraDisplay4013({...env,day:1e6},a,72);expect(auroraDisplay4013(env,a,72)).toBe(gain);
    expect(auroraPhase4013(-10,a.speed)).toBeGreaterThanOrEqual(0);
    expect(auroraPhase4013(10+2*Math.PI/a.speed,a.speed)).toBeCloseTo(auroraPhase4013(10,a.speed),10);
  });
  it('pondera únicamente perfiles de actividad estelar conocidos',()=>{
    expect(auroraActivity4013([{activity:null,distanceAu:1}])).toBeNull();
    expect(auroraActivity4013([{activity:.8,distanceAu:1},{activity:.2,distanceAu:2},{activity:null,distanceAu:.1}])).toBeCloseTo(.68);
    expect(auroraActivity4013([{activity:.8,distanceAu:1},{activity:.2,distanceAu:null}])).toBeCloseTo(.5);
  });
});
