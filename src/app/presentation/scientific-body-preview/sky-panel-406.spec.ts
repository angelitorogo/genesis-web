import {describe,expect,it} from 'vitest';
import {skyPanel406} from './sky-panel-406';
import {skyPanel401,skyReference401} from './sky-panel-401';
import type {SkySeasonInput406} from '../../simulation/astronomy/sky-season-406';
import type {EnvironmentFacts396} from '../environment/regional-environment-396';
const spin={rotationPeriodHours:24,axialTiltDegrees:23.44,isRetrograde:false,isSynchronized:false};
const orbit={id:'orbital-internal',semiMajorAxisAu:1,eccentricity:.02,periodDays:365,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0};
const input:SkySeasonInput406={kind:'planet',spin,day:0,orbit,latitude:45,longitude:0,referenceId:'internal-star',simple:true,expectedIds:['internal-star'],
 sources:[{id:'internal-star',luminositySolar:1,distanceAu:.98,hostDistanceAu:.98,hostOrbitalDirection:{x:-1,y:0,z:0},bodyDirection:{x:-1,y:0,z:0}}]};
const facts:EnvironmentFacts396={temperatureK:288,referenceInsolationEarth:1,tiltDegrees:23.44,pressurePa:101325,gravity:9.80665,radiusEarth:1,redistribution01:.65,eccentricity:.02,spinHours:24,seasonalK:10,diurnalK:8,heatCapacity:1005,waterVapor01:.025,persistentWater:true,liquidCoverage01:.5,tidalHeating01:0,tides:[],rotation:'FREE',sourceCount:1,biology:null,surfaceLife:null,subsurfacePotential:null,pressureBasis:'MODELED'};
describe('GENESIS 40.6 · panel estacional',()=>{
  it('uses the existing regional climatology and separates radiative forcing from temperature',()=>{
    const panel=skyPanel406(input,[{id:'internal-star',title:'Estrella confirmada'}],'PHYSICAL',facts);
    expect(panel.rows.find(r=>r.label==='Hemisferio')?.value).toBe('Norte');
    expect(panel.rows.find(r=>r.label==='Amplitud térmica estacional del modelo climático')?.value).toBe('10 °C');
    expect(panel.rows.find(r=>r.label==='Respuesta térmica instantánea')?.value).toBe('No resuelto');
    expect(panel.rows.find(r=>r.label==='Exposición climatológica (respecto a la media global)')?.value).toContain('%');
    expect(panel.stars[0]!.rows.find(r=>r.label==='Sector estacional de esta estrella')?.value).toBe('Solsticio norte');
    expect(JSON.stringify(panel)).not.toContain('internal-star');expect(JSON.stringify(panel)).not.toMatch(/\b\d{1,2}:\d{2}\b/);
    expect(facts.temperatureK).toBe(288);
  });
  it('extends the existing panel without changing its established rows or stars',()=>{
    const options={spin,kind:'planet' as const,orbitalHours:365*24,reference:skyReference401(null,null),sources:[],latitude:45,longitude:0,altitudeLabel:null,instantDays:0,mode:'INSPECTION' as const,factor:1,direction:1 as const,paused:true,visualState:null};
    const seasonal=skyPanel406(input,[{id:'internal-star',title:'Estrella confirmada'}],'INSPECTION');
    const old=skyPanel401(options),current=skyPanel401({...options,season406:seasonal});
    expect(current.rows).toEqual(old.rows);expect(current.stars).toEqual(old.stars);expect(current.season406).toEqual(seasonal);
    expect(seasonal.rows.find(r=>r.label==='Referencia temporal')?.value).toContain('ritmo de exploración');
  });
  it('labels unknown emission without inventing daylight or combining hours in a complex system',()=>{
    const panel=skyPanel406({...input,simple:false,expectedIds:['internal-star','missing'],sources:[{...input.sources[0]!,luminositySolar:null}]},[{id:'internal-star',title:'Estrella A'},{id:'missing',title:'Estrella B'}],'PHYSICAL');
    expect(panel.rows.find(r=>r.label==='Irradiancia estelar normal (referencia terrestre)')?.value).toBe('No resuelto');
    expect(panel.stars.every(s=>s.label.includes('Emisión no resuelta'))).toBe(true);
    expect(panel.stars.every(s=>s.rows.find(r=>r.label==='Duración estimada de luz')?.value==='No resuelto')).toBe(true);
  });
});
