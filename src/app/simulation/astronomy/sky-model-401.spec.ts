import {describe,expect,it} from 'vitest';
import {skyModel401,skySolarCycle401,skyDaylight401,skyHorizon401,type SkyInput401,type SkySource401,type SkySpin401} from './sky-model-401';
const spin=(rotationPeriodHours:number|null,isRetrograde:boolean|null=false,axialTiltDegrees:number|null=0,isSynchronized=false):SkySpin401=>({rotationPeriodHours,isRetrograde,axialTiltDegrees,isSynchronized});
const source=(stellarOrbitHours:number|null,direction={x:-1,y:0,z:0},id='a'):SkySource401=>({id,direction,luminous:true,resolution:'CALCULATED',stellarOrbitHours,uniformCycle:true});
const input=(overrides:Partial<SkyInput401>={}):SkyInput401=>({spin:spin(24),kind:'planet',orbitalPeriodHours:8760,latitudeDegrees:0,longitudeDegrees:0,altitudeMeters:0,radiusMeters:6371000,instantDays:0,referenceId:'a',sources:[source(8760)],completeSources:true,...overrides});

describe('GENESIS 40.1 · SkyModel físico',()=>{
  it('distinguishes sidereal, solar and orbital periods in reference cases',()=>{
    const earth=skySolarCycle401(spin(23.9344696,false,23.44),{stellarOrbitHours:365.25636*24,meanCycle:true});
    const venus=skySolarCycle401(spin(243.025*24,true,177.36),{stellarOrbitHours:224.701*24,meanCycle:true});
    const mercury=skySolarCycle401(spin(58.646*24,false,.034),{stellarOrbitHours:87.969*24,meanCycle:true});
    expect(earth.hours).toBeCloseTo(24,3);expect(venus.hours!/24).toBeCloseTo(116.75,1);expect(mercury.hours!/24).toBeCloseTo(175.938,2);
    expect(earth.resolution).toBe('ESTIMATED');
    const moon=skyModel401(input({kind:'moon',spin:spin(27.321661*24,false,6.68,true),orbitalPeriodHours:27.321661*24,
      sources:[{...source(365.25636*24),uniformCycle:false,meanCycle:true}]}));
    expect(moon.orbitalHours!/24).toBeCloseTo(27.321661,5);expect(moon.reference!.cycle.hours!/24).toBeCloseTo(29.5306,3);
  });
  it('does not equate synchronism with a fictitious finite or permanently lit day',()=>{
    expect(skySolarCycle401(spin(24,false,0,true),source(24)).kind).toBe('STATIONARY');
    expect(skySolarCycle401(spin(24,false,20,true),{stellarOrbitHours:24,meanCycle:true}).kind).toBe('COMPLEX');
    expect(skySolarCycle401(spin(24,false,0),source(24.00000000001)).kind).toBe('COMPLEX');
    const light=skyModel401(input({spin:spin(24,false,0,true),sources:[source(24)]}));
    const dark=skyModel401(input({spin:spin(24,false,0,true),longitudeDegrees:180,sources:[source(24)]}));
    expect(light.globalDaylight.coverage).toBe('CONTINUOUS_LIGHT');expect(dark.globalDaylight.coverage).toBe('CONTINUOUS_DARK');
    expect(light.globalDaylight.lightHours).toBeNull();expect(light.reference!.cycleProgress01).toBeNull();
  });
  it('handles signed rotation, resonance, missing values and nonperiodic sources',()=>{
    expect(skySolarCycle401(spin(10,true,180),source(20)).hours).toBeCloseTo(20/3,10);
    expect(skySolarCycle401(spin(10,false),source(15)).hours).toBeCloseTo(30,10);
    for(const period of [null,0,-1,NaN,Infinity])expect(skySolarCycle401(spin(period),source(20)).hours).toBeNull();
    expect(skySolarCycle401(spin(10,null,null,true),source(20)).hours).toBeNull();
    expect(skySolarCycle401(spin(10),{stellarOrbitHours:20}).kind).toBe('COMPLEX');
  });
  it('uses physical horizon geometry, poles and tangencies without a 24 h assumption',()=>{
    const cycle=skySolarCycle401(spin(12),source(36));
    expect(cycle.hours).toBeCloseTo(18,10);
    expect(skyDaylight401(0,0,0,cycle).lightHours).toBeCloseTo(9,10);
    expect(skyDaylight401(80,23,0,cycle).fraction).toBe(1);
    expect(skyDaylight401(-80,23,0,cycle).fraction).toBe(0);
    expect(skyDaylight401(90,0,0,cycle).coverage).toBe('TANGENT');
    expect(skyDaylight401(67,23,0,cycle).coverage).toBe('TANGENT');
    const h=skyHorizon401(6371000,1000);expect(h).toBeLessThan(0);
    expect(skyDaylight401(0,0,h,cycle).fraction!).toBeGreaterThan(.5);
  });
  it('computes longitude, elevation, culmination, progress and continuous seam',()=>{
    const noon=skyModel401(input());expect(noon.reference!.state).toBe('CULMINATION');expect(noon.reference!.elevationDegrees).toBeCloseTo(90,10);expect(noon.reference!.cycleProgress01).toBeCloseTo(.5,10);
    const dusk=skyModel401(input({longitudeDegrees:90}));expect(dusk.reference!.state).toBe('SUNSET');
    const dawn=skyModel401(input({longitudeDegrees:-90}));expect(dawn.reference!.state).toBe('SUNRISE');
    const a=skyModel401(input({longitudeDegrees:180})),b=skyModel401(input({longitudeDegrees:-180}));expect(a).toEqual(b);
    expect(skyModel401(input({latitudeDegrees:91})).sources).toHaveLength(0);
    expect(skyModel401(input({latitudeDegrees:90})).reference!.cycleProgress01).toBeNull();
    const reconstructed=skyModel401(input({sources:[{...source(8760),resolution:'RECONSTRUCTED'}]}));expect(reconstructed.reference!.cycleProgress01).toBeNull();
  });
  it('does not sum overlapping multi-source days or substitute a new reference during occultation',()=>{
    const a={...source(8760,{x:1,y:0,z:0}),visualWeight01:.8,directTransmission01:0};
    const b={...source(null,{x:-1,y:0,z:0},'b'),visualWeight01:.2,directTransmission01:1};
    const c={...source(null,{x:0,y:1,z:0},'c'),visualWeight01:.1,directTransmission01:.2};
    for(const sources of [[a,b],[a,b,c]]){
      const model=skyModel401(input({sources}));expect(model.state).toBe('DAY');expect(model.reference!.id).toBe('a');expect(model.dominantVisualId).toBe('b');expect(model.globalDaylight.fraction).toBeNull();
    }
    expect(skyModel401(input({sources:[{...a,luminous:false}]})).state).toBe('UNRESOLVED');
    expect(skyModel401(input({sources:[a],completeSources:false})).state).toBe('UNRESOLVED');
  });
});
