import {describe,expect,it} from 'vitest';
import {skyPanel401,skyReference401,skyDuration401,type SkyReferenceSnapshot401} from './sky-panel-401';
const snapshot:SkyReferenceSnapshot401={planets:[{id:'p',orbitId:'orbit',orbitalHomeStarIds:['s'],motionContributions:[{motionId:'m',scale:1}]}],
 stars:[{id:'s',title:'Estrella confirmada',sourceLuminositySolar:1,motionContributions:[]}],orbits:[{id:'orbit',kind:'planetary',motionId:'m'}],
 motions:[{id:'m',periodDays:365,eccentricity:.01,inclinationDegrees:0}]};
const options={spin:{rotationPeriodHours:24,axialTiltDegrees:23,isRetrograde:false,isSynchronized:false},kind:'planet' as const,orbitalHours:365*24,reference:skyReference401(snapshot,'p'),
 sources:[{source:{sourceStarId:'s',physicallyResolved:true,sourceLuminositySolar:1,weight01:1,directTransmissionHF14:.8},direction:{x:-1,y:0,z:0}}],
 latitude:0,longitude:0,altitudeLabel:'500 m',instantDays:10,mode:'INSPECTION' as const,factor:1,direction:1 as const,paused:false,visualState:'DAY' as const};
describe('GENESIS 40.1 · adaptación de datos del cielo',()=>{
  it('uses confirmed orbital motion, physical durations, and explicit reconstruction',()=>{
    const p=skyPanel401(options);expect(p.rows.find(r=>r.label==='Duración del día solar')?.value).toContain('media estimada');
    expect(p.lightPercent).toBeCloseTo(50,9);expect(p.progressPercent).toBeNull();expect(p.stars[0]!.label).toBe('Estrella confirmada');
    expect(p.visualState).toBe('Día');expect(p.rows.find(r=>r.label==='Modo temporal')?.value).toContain('Ritmo de exploración');
    expect(JSON.stringify(p)).not.toMatch(/\b\d{1,2}:\d{2}\b/);expect(skyDuration401(31.4)).toBe('31 h 24 min');
  });
  it('does not expose technical ids or promote a fill light to a real star',()=>{
    const p=skyPanel401({...options,reference:skyReference401(null,null),sources:[{...options.sources[0]!,source:{...options.sources[0]!.source,sourceStarId:'technical-id',physicallyResolved:false}}]});
    expect(p.visualState).toBe('No resuelto');expect(p.stars).toHaveLength(0);expect(p.lightPercent).toBeNull();expect(JSON.stringify(p)).not.toContain('technical-id');
  });
  it('cancels the host barycentric motion for S-type systems and does not resolve a P-type solar day',()=>{
    const binary:SkyReferenceSnapshot401={...snapshot,stars:[{...snapshot.stars[0]!,motionContributions:[{motionId:'binary',scale:-.5}]},{id:'b',title:'Otra estrella',sourceLuminositySolar:1,motionContributions:[{motionId:'binary',scale:.5}]}],
      planets:[{...snapshot.planets[0]!,motionContributions:[{motionId:'binary',scale:-.5},{motionId:'m',scale:1}]}]};
    expect(skyReference401(binary,'p').simple).toBe(true);
    expect(skyReference401({...binary,planets:[{...binary.planets[0]!,orbitalHomeStarIds:['s','b']}]},'p').simple).toBe(false);
    const result=skyPanel401({...options,reference:skyReference401(binary,'p')});expect(result.lightPercent).toBeNull();
  });
  it('does not infer lunar solar duration from the period around the host',()=>{
    const p=skyPanel401({...options,kind:'moon',orbitalHours:300,spin:{rotationPeriodHours:300,axialTiltDegrees:null,isRetrograde:null,isSynchronized:true}});
    expect(p.rows.find(r=>r.label==='Órbita alrededor del anfitrión')?.value).toBe('300 h');
    expect(p.rows.find(r=>r.label==='Ciclo solar')?.value).toBe('No resuelto');
  });
});


describe('GENESIS 40.1-HF2 · semántica y legibilidad',()=>{
  const row=(p:ReturnType<typeof skyPanel401>,label:string)=>p.rows.find(r=>r.label===label)?.value;
  const binary:SkyReferenceSnapshot401={...snapshot,stars:[...snapshot.stars,{id:'b',title:'Segunda estrella',sourceLuminositySolar:1,motionContributions:[]}],
    planets:[{...snapshot.planets[0]!,orbitalHomeStarIds:['s','b']}]};
  const twoSources=[...options.sources,{source:{...options.sources[0]!.source,sourceStarId:'b',directTransmissionHF14:0},direction:{x:1,y:0,z:0}}];
  it('distinguishes a complex binary cycle from missing rotation data and omits unavailable durations',()=>{
    const setup={...options,reference:skyReference401(binary,'p'),sources:twoSources,spin:{...options.spin,rotationPeriodHours:20+1/3,isSynchronized:true}};
    const p=skyPanel401(setup);
    expect(row(p,'Ciclo solar')).toBe('Sin ciclo simple determinado');
    expect(row(p,'Rotación')).toBe('Síncrona');expect(row(p,'Período de rotación')).toBe('20 h 20 min');
    expect(p.daylightNote).toContain('varias estrellas');expect(p.lightPercent).toBeNull();
    expect(row(p,'Iluminación estimada')).toBeUndefined();expect(row(p,'Oscuridad estimada')).toBeUndefined();
    expect(p.stars.every(s=>s.solarDay===null)).toBe(true);
    expect(row(skyPanel401({...setup,spin:{...setup.spin,rotationPeriodHours:null}}),'Ciclo solar')).toBe('No resuelto');
  });
  it('does not claim stationary illumination just because the periods match',()=>{
    const p=skyPanel401({...options,spin:{...options.spin,rotationPeriodHours:365*24,isSynchronized:true}});
    expect(row(p,'Ciclo solar')).toBe('Sin ciclo simple determinado');expect(p.daylightNote).toContain('Sin un ciclo solar simple');
    expect(p.lightPercent).toBeNull();expect(p.stars[0]!.solarDay).toBeNull();
  });
  it('keeps calculable durations and the independent geometric elevation scales',()=>{
    const p=skyPanel401(options);
    expect(row(p,'Iluminación estimada')).toBeDefined();expect(row(p,'Oscuridad estimada')).toBeDefined();expect(p.daylightNote).toBeNull();
    const two=skyPanel401({...options,reference:skyReference401(binary,'p'),sources:twoSources});
    expect(two.stars[0]).toMatchObject({elevation:'90°',elevationPercent:100,aboveHorizon:true,state:'Sobre el horizonte'});
    expect(two.stars[1]).toMatchObject({elevation:'-90°',elevationPercent:0,aboveHorizon:false,state:'Bajo el horizonte'});
    const horizon=skyPanel401({...options,sources:[{...options.sources[0]!,direction:{x:0,y:0,z:1}}]});
    expect(horizon.stars[0]!.elevationPercent).toBe(50);
  });
  it('uses explicit direction, preserves pause and never formats a clock face',()=>{
    expect(row(skyPanel401(options),'Modo temporal')).toBe('Ritmo de exploración · ×1 (avance)');
    expect(row(skyPanel401({...options,direction:-1,mode:'PHYSICAL'}),'Modo temporal')).toBe('Tiempo físico · ×1 (retroceso)');
    expect(row(skyPanel401({...options,paused:true}),'Modo temporal')).toBe('Ritmo de exploración · En pausa');
    expect(JSON.stringify(skyPanel401(options))).not.toMatch(/\b\d{1,2}:\d{2}\b/);
  });
});

it('40.14: usa la dirección física y el horizonte deprimido a gran altura',()=>{
 const setup={...options,observerRadiusMeters402:6000000,sources:[{...options.sources[0]!,physicalDirection:{x:Math.sin(.1),y:0,z:Math.cos(.1)}}]};
 expect(skyPanel401({...setup,observerHeightMeters402:0}).stars[0]!.aboveHorizon).toBe(false);
 const elevated=skyPanel401({...setup,observerHeightMeters402:300000,directSources403:[{weight:1,horizon:.5,conditional:.4}]});
 expect(elevated.stars[0]!.aboveHorizon).toBe(true);expect(elevated.rows.some(r=>r.label.startsWith('Luz estelar directa restante')&&r.value==='20 %')).toBe(true);
});
