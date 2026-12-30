import {describe,expect,it} from 'vitest';
import {calculateCalendarRow409,calendarQueries409,calendarSort409,calendarDuration409,calendarObserverKey409,type CalendarInput409,type CalendarQuery409} from './sky-calendar-409';
import {skyContactDetails409} from '../../simulation/astronomy/sky-events-407';
import {SkyClock407} from '../../simulation/astronomy/sky-clock-407';
const spin={source:'PLANET_19_3',rotationPeriodHours:24,axialTiltDegrees:23,isRetrograde:false,isSynchronized:false,epochPhaseDegrees:0};
const orbit={id:'orbit',semiMajorAxisAu:1,eccentricity:.1,periodDays:365,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0};
const inner={...orbit,id:'inner',semiMajorAxisAu:.42,eccentricity:0,periodDays:100};
const host={id:'host',kind:'planet',title:'Anfitrión',orbitId:'planet-orbit',orbitalHomeStarIds:['A'],motionContributions:[{motionId:'orbit',scale:1}],physicalRadiusEarthCOLVIS1:1,surfaceStyle:'rocky',colorHex:'#777777'};
const target={...host,id:'inner',title:'Interior',motionContributions:[{motionId:'inner',scale:1}]};
const star={id:'A',kind:'star',title:'Estrella A',sourceLuminositySolar:1,sourceRadiusSolar:.8,motionContributions:[]};
const basis={x:{x:1,y:0,z:0},y:{x:0,y:1,z:0},z:{x:0,y:0,z:1}};
const m1={moonOrdinal:1,radiusEarth:.25,orbit:{semiMajorAxisPlanetRadii:20,orbitalPeriodDays:10,eccentricity:.05,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0},spin:{...spin,source:'MOON_21_4',rotationPeriodHours:12,axialTiltDegrees:null,isRetrograde:null,isSynchronized:false}};
const m2={...m1,moonOrdinal:2,orbit:{...m1.orbit,semiMajorAxisPlanetRadii:40,orbitalPeriodDays:23,epochMeanAnomalyDegrees:73}};
const fixture={snapshot:{stars:[star],planets:[host,target],motions:[orbit,inner],orbits:[{id:'planet-orbit',kind:'planetary',motionId:'orbit'}]},planet:{planetId:'host',radiusEarth:1,spin},moon:null,moons:[m1,m2],day:.1,starId:'A',moonId:'1',secondMoonId409:'2',planetId409:'inner',references:[{x:-1,y:0,z:0,weight01:1,sourceStarId:'A'}],orientation:basis,bodyBasis:basis,observerBody:{x:1,y:0,z:0},observerUp:{x:1,y:0,z:0}} as unknown as CalendarInput409;
const run=(event:CalendarQuery409['event'],input=fixture)=>calculateCalendarRow409(input,{event,label:event,group:'STARS'}).prediction;
describe('GENESIS 40.9 · calendario astronómico local',()=>{
  it('localiza salidas y puestas lunares, fases y alineaciones de dos lunas',()=>{
    for(const event of ['MOON_RISE','MOON_SET','FULL','NEW','QUARTER','MOON_PAIR_CONJUNCTION','MOON_PAIR_OPPOSITION'] as const){
      const p=run(event);expect(p.status,event).toBe('FOUND');expect(p.day!).toBeGreaterThan(fixture.day);
      if(p.separationDegrees!==undefined)expect(event.endsWith('OPPOSITION')?180-p.separationDegrees:p.separationDegrees).toBeLessThanOrEqual(5.001);
    }
  });
  it('conserva los contactos de un tránsito geométrico y deja el salto en pausa',()=>{
    const p=run('PLANET_TRANSIT',{...fixture,day:-.15,observerBody:{x:-1,y:0,z:0},observerUp:{x:-1,y:0,z:0},limitDays409:1});
    expect(p.status).toBe('FOUND');expect(p.ingressDay!).toBeLessThan(p.day!);expect(p.egressDay!).toBeGreaterThan(p.day!);expect(p.obscuration01!).toBeGreaterThan(0);
    const clock=new SkyClock407(0,.1);clock.jump(p.day!,0);expect(clock.state.paused).toBe(true);expect(clock.state.mode).toBe('PHYSICAL');expect(clock.read(10000)).toBe(p.day);
  });
  it('respeta el intervalo y no inventa cuerpos o fases sin datos',()=>{
    expect(run('MOON_RISE',{...fixture,limitDays409:1e-5}).day).toBeNull();
    expect(run('MOON_RISE',{...fixture,moons:[]}).status).toBe('UNRESOLVED');
    expect(run('MOON_PAIR_CONJUNCTION',{...fixture,secondMoonId409:'1'}).status).toBe('UNRESOLVED');
    expect(run('PLANET_TRANSIT',{...fixture,planetId409:'ausente'}).status).toBe('UNRESOLVED');
    expect(run('HOST_FULL').status).toBe('UNRESOLVED');
  });
  it('ordena sin mutar el input y no muestra horas locales ficticias',()=>{
    const input=structuredClone(fixture),before=JSON.stringify(input);
    const queries=calendarQueries409('A','Luna 1','Interior','','Luna 2');
    const selected=queries.filter(q=>['SUNRISE','MOON_RISE','MOON_SET'].includes(q.event));
    const sorted=calendarSort409(selected.map(q=>calculateCalendarRow409(input,q)));
    expect(JSON.stringify(input)).toBe(before);expect(sorted.map(r=>r.prediction.day)).toEqual([...sorted.map(r=>r.prediction.day)].sort((a,b)=>(a??Infinity)-(b??Infinity)));
    expect(calendarDuration409(1/24)).toBe('1 h');expect(calendarDuration409(.1/86400)).toBe('menos de 1 s');
    expect(calendarObserverKey409({latitudeDegrees:1,longitudeDegrees:2},10)).not.toBe(calendarObserverKey409({latitudeDegrees:1.1,longitudeDegrees:2},10));
  });
  it('distingue cobertura parcial, total y anular sin asumir flujo fotométrico',()=>{
    expect(skyContactDetails409(.01,.02,0)).toMatchObject({contactKind:'TOTAL',obscuration01:1});
    expect(skyContactDetails409(.02,.01,0)?.contactKind).toBe('ANNULAR');
    expect(skyContactDetails409(.02,.01,0)?.obscuration01).toBeCloseTo((Math.sin(.01)/Math.sin(.02))**2,10);
    expect(skyContactDetails409(2,1,0)).toBeNull();
    expect(skyContactDetails409(.01,.01,.01)?.contactKind).toBe('PARTIAL');
  });
});

it('40.14: la altura adelanta la salida y retrasa la puesta del mismo ciclo',()=>{
 const low={...fixture,day:.1,observerBody:{x:1,y:0,z:0}};const high={...low,observerBody:{x:1.05,y:0,z:0}};
 for(const event of ['SUNRISE','SUNSET'] as const){const a=run(event,low),b=run(event,high);expect(a.status).toBe('FOUND');expect(b.status).toBe('FOUND');
  const delta=b.day!-a.day!;expect(event==='SUNRISE'?delta<0:delta>0).toBe(true);expect(Math.abs(delta)).toBeLessThan(.25);}
});
