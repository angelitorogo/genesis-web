import { describe, expect, it } from 'vitest';
import { Orbvis2Clock, ORBVIS2_SPEEDS } from './system-scene-clock-orbvis2';
import { SystemSimulationClock } from './system-simulation-clock';
import { orbvis2MoonScale, orbvis2ScaleSceneMoons } from './system-scene-moon-scale-orbvis2';
import { orbvis2PlaceLabels, type Orbvis2LabelCandidate } from './system-scene-labels-orbvis2';
import { orbvis2DestinationGroups, orbvis2Destinations } from './system-scene-object-navigator-orbvis2';
import { eclipseTransmissionR8 } from './system-scene-eclipses-orbvis1r8';
import type { SystemSceneSnapshot } from './system-scene-snapshot';

// Narrow synthetic scene fixture: no generation or discovery state is mutated.
const body = (id: string, kind: 'star'|'planet'|'moon', host?:string, regime?:string) => Object.freeze({
  id, kind, title:id, label:id, colorHex:'#abcabc', orbitalHomeStarIds:['A'], hostPlanetId:host,
  motionContributions:Object.freeze([]), orbitId:null, radiusScene:4,
  giantAtmosphere:regime ? {regime} : null,
  visualPresentation:Object.freeze({presentationRadiusScene:4, sourceRadiusEarth:.3}),
});
function fixture():SystemSceneSnapshot {
  return Object.freeze({stars:Object.freeze([body('A','star')]),planets:Object.freeze([
    body('Gas','planet',undefined,'GAS_GIANT'),body('Ice','planet',undefined,'ICE_GIANT'),body('Rock','planet'),body('Mini','planet',undefined,'MINI_NEPTUNE'),
  ]),moons:Object.freeze(['Gas','Ice','Rock','Mini'].map(h=>body(`${h}-I`,'moon',h))),
  minorBodies:Object.freeze([]),orbits:Object.freeze([]),motions:Object.freeze([])}) as unknown as SystemSceneSnapshot;
}

describe('ORBVIS.2 presentation contracts',()=>{
  it('keeps the existing +1 cadence and reverses every supported multiplier',()=>{
    const old=new SystemSimulationClock(2,7),clock=new Orbvis2Clock(2,7);
    for(const t of [0,1,16,150,1000,12345])expect(clock.read(t)).toEqual(old.read(t));
    let t=12345;
    for(const speed of ORBVIS2_SPEEDS){
      const start=clock.read(t).simulationDay;
      clock.setRate(speed,t);t+=1000;
      expect(clock.read(t).simulationDay).toBeCloseTo(start+2*speed,8);
      clock.setRate(-speed,t);t+=1000;
      expect(clock.read(t).simulationDay).toBeCloseTo(start,8);
    }
    clock.setRate(0,t);expect(clock.read(t+10000)).toEqual(clock.read(t));
  });
  it('applies precisely one visual factor only to deep-envelope host moons and retains the original orbit references',()=>{
    const original=fixture(),scaled=orbvis2ScaleSceneMoons(original);
    expect(scaled.moons.map(m=>m.radiusScene)).toEqual([.5,.5,4,.5]);
    expect(scaled.moons.map(m=>m.visualPresentation.presentationRadiusScene)).toEqual([.5,.5,4,.5]);
    expect(scaled.moons.map(m=>m.visualPresentation.sourceRadiusEarth)).toEqual([.3,.3,.3,.3]);
    expect(original.moons.map(m=>m.radiusScene)).toEqual([4,4,4,4]);
    expect(scaled.orbits).toBe(original.orbits);expect(scaled.motions).toBe(original.motions);
    expect(scaled.planets).toBe(original.planets);expect(orbvis2ScaleSceneMoons(scaled)).toBe(scaled);
    expect(scaled.moons.map(m=>m.visualScaleORBVIS2)).toEqual([.125,.125,undefined,.125]);
    expect(scaled.moons[2]).toBe(original.moons[2]);
    expect(orbvis2MoonScale(undefined)).toBe(1);
    expect(orbvis2MoonScale(null)).toBe(1);
    for(const solid of ['ROCKY','SUPER_EARTH','DESERT','OCEAN','ICE','VOLCANIC','UNKNOWN']) {
      expect(orbvis2MoonScale(solid)).toBe(1);
    }
    expect(orbvis2MoonScale('GAS_GIANT')/.25).toBe(.5);
    expect(orbvis2MoonScale('ICE_GIANT')/.25).toBe(.5);
    expect(orbvis2MoonScale('MINI_NEPTUNE')).toBe(.125);
    const source={id:'A',center:[100,0,0] as const,radius:3};
    const before=eclipseTransmissionR8([0,0,0],source,[{id:'m',center:[50,0,0],radius:original.moons[0]!.radiusScene}]);
    const after=eclipseTransmissionR8([0,0,0],source,[{id:'m',center:[50,0,0],radius:scaled.moons[0]!.radiusScene}]);
    expect(after.transmission).toBeGreaterThan(before.transmission);
    for(const [index,oldFactor] of [[0,.25],[1,.25],[3,.25]] as const) {
      const comparisonSource={...source,radius:6};
      const previous=eclipseTransmissionR8([0,0,0],comparisonSource,[{id:'m',center:[50,0,0],radius:original.moons[index]!.radiusScene*oldFactor}]);
      const current=eclipseTransmissionR8([0,0,0],comparisonSource,[{id:'m',center:[50,0,0],radius:scaled.moons[index]!.radiusScene}]);
      expect(current.transmission).toBeGreaterThan(previous.transmission);
    }
  });
  it('groups known destinations by orbital identity and searches all categories',()=>{
    const entries=orbvis2Destinations(fixture());
    expect(entries.length).toBe(9);
    expect(entries.find(e=>e.id==='Gas-I')?.host).toBe('A · Gas');
    const result=orbvis2DestinationGroups(entries,'ice-i');
    expect(result.flatMap(c=>c.groups.flatMap(g=>g.items)).map(e=>e.id)).toEqual(['Ice-I']);
    expect(orbvis2DestinationGroups(entries,'inexistente')).toEqual([]);
  });
  it('limits visible labels and suppresses a covered body, even if selected',()=>{
    const make=(id:string,x:number,depth:number,radius:number,priority:number,eligible=true):Orbvis2LabelCandidate=>({id,title:id,x,y:100,depth,radius,priority,eligible});
    const labels=orbvis2PlaceLabels([make('ocultor',100,2,20,1),make('oculto',100,5,1,1000),make('otro',230,5,3,50),make('filtro',320,5,2,100,false)],400,250,()=>50,new Set(),2);
    expect(labels.map(l=>l.id)).toEqual(['otro','ocultor']);
  });
});
