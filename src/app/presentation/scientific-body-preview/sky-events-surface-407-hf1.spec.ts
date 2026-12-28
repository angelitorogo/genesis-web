import {describe,expect,it} from 'vitest';
import {surfaceSkyEvent407,type SkyEvent407} from './sky-events-surface-407';
import {visualSkySpin407,SkyClock407} from '../../simulation/astronomy/sky-clock-407';
import {eclipseInterior407,nextSkyEvent407} from '../../simulation/astronomy/sky-events-407';
import type {SkyVector402} from '../../simulation/astronomy/sky-geometry-402';
import {SystemOrbitalMotionEngine} from '../../simulation/orbital/system-orbital-motion-engine';
import {EARTH_RADIUS_AU_HF14,projectColsurfPlanetsHF14,type StellarSkyPoint402} from '../infrastructure/colsurf-hf14-planet-sky';

type Input=Parameters<typeof surfaceSkyEvent407>[0];
const spin={source:'PLANET_19_3' as const,rotationPeriodHours:24,axialTiltDegrees:23,isRetrograde:false,isSynchronized:false,epochPhaseDegrees:0};
const lunarSpin={source:'MOON_21_4' as const,rotationPeriodHours:240,axialTiltDegrees:null,isRetrograde:null,isSynchronized:true,epochPhaseDegrees:0};
const motion={id:'orbit',semiMajorAxisAu:1,eccentricity:.1,periodDays:365,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0};
const lunarMotion={id:'moon',semiMajorAxisAu:20,eccentricity:.05,periodDays:10,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0};
const moon={moonOrdinal:1,radiusEarth:.25,orbit:{semiMajorAxisPlanetRadii:20,orbitalPeriodDays:10,eccentricity:.05,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0},spin:lunarSpin};
const sibling={...moon,moonOrdinal:2,orbit:{...moon.orbit,semiMajorAxisPlanetRadii:40,orbitalPeriodDays:23,epochMeanAnomalyDegrees:73}};
const host={id:'host',kind:'planet',orbitId:'planet-orbit',orbitalHomeStarIds:['A'],motionContributions:[{motionId:'orbit',scale:1,presentationTimeScale:24}],physicalRadiusEarthCOLVIS1:1};
const star={id:'A',kind:'star',title:'Estrella A',sourceLuminositySolar:1,sourceRadiusSolar:.8,motionContributions:[]};
const basis={x:{x:1,y:0,z:0},y:{x:0,y:1,z:0},z:{x:0,y:0,z:1}};
const references=[{x:-1,y:0,z:0,weight01:1,sourceStarId:'A'}];
const day=.1;
const local={x:1,y:0,z:0};
const rotate=(v:SkyVector402,a:number):SkyVector402=>({x:v.x*Math.cos(a)+v.z*Math.sin(a),y:v.y,z:v.z*Math.cos(a)-v.x*Math.sin(a)});
const spinAt=(t:number)=>visualSkySpin407(lunarSpin,'moon',t,lunarMotion);
// Minimal production snapshot projection: MOON_21_4 has no persisted tilt or
// retrograde flag. Never substitute fully characterized synthetic spin data.
const fixture={snapshot:{stars:[star],planets:[host],motions:[motion],orbits:[{id:'planet-orbit',kind:'planetary',motionId:'orbit',anchorMotionContributions:[]}],moons:[],minorBodies:[],habitableZone:null},planet:{planetId:'host',radiusEarth:1,spin},moon,moons:[moon,sibling],day,event:'SUNRISE',starId:'A',moonId:'2',references,orientation:basis,observerBody:local,observerUp:local,bodyToWorld:(v:SkyVector402)=>rotate(v,spinAt(day)),orbitToWorld:(v:SkyVector402)=>v,spinAt} as unknown as Input;
function elevation(t:number):number{
  const p=SystemOrbitalMotionEngine.positionAtSimulationDay(lunarMotion,t),up=rotate(local,spinAt(t));
  const observer={x:(p.xAu+up.x*.25)*EARTH_RADIUS_AU_HF14,y:(p.yAu+up.y*.25)*EARTH_RADIUS_AU_HF14,z:(p.zAu+up.z*.25)*EARTH_RADIUS_AU_HF14};
  let field:readonly StellarSkyPoint402[]=[];
  projectColsurfPlanetsHF14(fixture.snapshot,'host',t,fixture.references,observer,s=>{field=s;},{referenceDay:day,orientation407:basis,physical407:true,starsOnly407:true});
  const source=field[0]!;
  return Math.asin(Math.max(-1,Math.min(1,source.direction.x*up.x+source.direction.y*up.y+source.direction.z*up.z)));
}
describe('GENESIS 40.7-HF1 — saltos con el contrato lunar real',()=>{
  for(const event of ['SUNRISE','SUNSET','CULMINATION'] as const){
    it(`locates ${event} with missing lunar orientation and reaches its geometric postcondition`,()=>{
      const result=surfaceSkyEvent407({...fixture,event});expect(result.day).not.toBeNull();
      if(result.day===null)throw new Error(result.message);
      expect(result.day).toBeGreaterThan(day);expect(result.message).toContain('Orientación visual reconstruida');
      const before=elevation(result.day-.001),at=elevation(result.day),after=elevation(result.day+.001);
      if(event==='CULMINATION'){expect(at).toBeGreaterThanOrEqual(before);expect(at).toBeGreaterThanOrEqual(after);}
      else{expect(at).toBeCloseTo(0,5);expect(event==='SUNRISE'?before<0&&after>0:before>0&&after<0).toBe(true);}
      const clock=new SkyClock407(day,.1);clock.jump(result.day,10);expect(clock.state.paused).toBe(true);expect(clock.read(1000)).toBe(result.day);
    });
  }
  it('finds the phases without pretending the lunar rotation sense was persisted',()=>{
    const events:SkyEvent407[]=['FULL','NEW','QUARTER'];
    for(const event of events){const result=surfaceSkyEvent407({...fixture,event});expect(result.day,result.message).not.toBeNull();expect(result.day!).toBeGreaterThan(day);}
  });
  it('does not invent seasonal events for a coplanar reconstructed pole',()=>{
    expect(surfaceSkyEvent407({...fixture,event:'EQUINOX'}).day).toBeNull();
    expect(surfaceSkyEvent407({...fixture,event:'SOLSTICE'}).day).toBeNull();
  });
  it('refines eclipses into a visible interior rather than pausing at first contact',()=>{
    const sample=(t:number)=>(t-1.032)**2-.000001;
    const ingress=nextSkyEvent407(sample,0,3,.1,'CONTACT').day;expect(ingress).not.toBeNull();
    const result=eclipseInterior407(sample,ingress!,.1,3);expect(result).toBeCloseTo(1.032,7);expect(sample(result!)).toBeLessThan(0);
    expect(eclipseInterior407(()=>0,1,.1,2)).toBeNull();
  });
});
