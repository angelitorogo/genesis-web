import {describe,it,expect} from 'vitest';
import {compass4010,layoutLabels4010,phase4010,apparentTrack4010} from './sky-orientation-4010';
import {skyFrame402} from '../../simulation/astronomy/sky-geometry-402';
import type {CalendarInput409} from './sky-calendar-409';
const spin={source:'PLANET_19_3',rotationPeriodHours:24,axialTiltDegrees:23,isRetrograde:false,isSynchronized:false,epochPhaseDegrees:0};
const orbit={id:'orbit',semiMajorAxisAu:1,eccentricity:.1,periodDays:365,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0};
const host={id:'host',kind:'planet',title:'Anfitrión',orbitId:'planet-orbit',orbitalHomeStarIds:['A'],motionContributions:[{motionId:'orbit',scale:1}],physicalRadiusEarthCOLVIS1:1,surfaceStyle:'rocky',colorHex:'#777777'};
const star={id:'A',kind:'star',title:'Estrella A',sourceLuminositySolar:1,sourceRadiusSolar:.8,motionContributions:[]};
const basis={x:{x:1,y:0,z:0},y:{x:0,y:1,z:0},z:{x:0,y:0,z:1}};
const m1={moonOrdinal:1,radiusEarth:.25,orbit:{semiMajorAxisPlanetRadii:20,orbitalPeriodDays:10,eccentricity:.05,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0},spin:{...spin,source:'MOON_21_4',rotationPeriodHours:12}};
const fixture={snapshot:{stars:[star],planets:[host],motions:[orbit],orbits:[{id:'planet-orbit',kind:'planetary',motionId:'orbit'}]},planet:{planetId:'host',radiusEarth:1,spin},moon:null,moons:[m1],day:.1,starId:'A',moonId:'1',references:[{x:-1,y:0,z:0,weight01:1,sourceStarId:'A'}],orientation:basis,bodyBasis:basis,observerBody:{x:1,y:0,z:0},observerUp:{x:1,y:0,z:0}} as unknown as CalendarInput409;
describe('GENESIS 40.10 · orientación e identificación',()=>{
  it('resuelve los cuatro puntos cardinales, cenit y polos sin inventar azimut',()=>{
    const f=skyFrame402(0,0)!;
    for(const [direction,expected] of [[f.north!,0],[f.east!,90],[{x:0,y:-1,z:0},180],[{x:0,y:0,z:-1},270]] as const)expect(compass4010(direction,f)?.azimuth).toBeCloseTo(expected);
    expect(compass4010(f.up,f)?.azimuth).toBeNull();
    expect(compass4010(f.east!,skyFrame402(90,0)!)?.polar).toBe(true);
    expect(compass4010(f.east!,skyFrame402(-90,0)!)?.azimuth).toBeNull();
  });
  it('prioriza el cuerpo seleccionado sin superponer etiquetas',()=>{
    const a={key:'a',name:'Estrella A',x:50,y:50},b={...a,key:'b',name:'Estrella B'};
    expect(layoutLabels4010([a,b],900,600,'b')).toEqual([b]);
    expect(layoutLabels4010([{...a,x:0}],900,600,null)).toEqual([]);
  });
  it('calcula fase física por estrella y no inventa distancias',()=>{
    expect(phase4010({x:1,y:0,z:0},10,{x:-1,y:0,z:0},100)).toBe(1);
    expect(phase4010({x:1,y:0,z:0},10,{x:1,y:0,z:0},100)).toBe(0);
    expect(phase4010({x:1,y:0,z:0},NaN,{x:1,y:0,z:0},100)).toBeNull();
  });
  it('muestrea la trayectoria física sin mutar el reloj ni inventar cuerpos',()=>{
    const before=JSON.stringify(fixture);
    for(const target of [{kind:'star',id:'A'},{kind:'moon',id:'1'}] as const){
      const track=apparentTrack4010(fixture,target);expect(track).not.toBeNull();expect(track!.samples).toHaveLength(97);expect(track!.days).toBe(1);
      for(const sample of track!.samples)if(sample){expect(sample.x).toBeGreaterThanOrEqual(-1e-10);expect(Math.hypot(sample.x,sample.y,sample.z)).toBeCloseTo(1);}
    }
    expect(apparentTrack4010(fixture,{kind:'moon',id:'desconocido'})).toBeNull();expect(apparentTrack4010(fixture,{kind:'mega',id:'1'})).toBeNull();expect(JSON.stringify(fixture)).toBe(before);
  });
});
