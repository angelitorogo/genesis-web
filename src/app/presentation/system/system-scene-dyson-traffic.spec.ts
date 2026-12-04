import { DYSON_DOCK_SECONDS, DYSON_ORIGIN_DOCK_SECONDS, dysonTrafficOrigins, dysonFlightSeconds, dysonTrafficPhase,
  dysonTrafficCycleSeconds, dysonManeuverProgress, dysonTrafficPropulsionLevel, dysonDockShipCenter, dysonOriginDockCenter,
  dysonTrafficPath, sampleDysonTrafficPath, dysonSegmentClearance } from './system-scene-dyson-traffic';
import type { SystemSceneDysonPlan } from './system-scene-dyson';
import type { Vida38InfrastructurePlan386 } from '../infrastructure/vida38-infrastructure-plan-38-6';

const v=(x:number,y=0,z=0)=>({x,y,z});
const plan:SystemSceneDysonPlan={hostStarId:'B',natalPlanetId:'natal',founderSpeciesId:'founder',tier:'ADVANCED',
  design:{seed:3,state:'BUILDING',progress:40,structure:'RING',variant:'LATTICE',style:'REPTILIAN',ringCount:3,inclination:60,density:70,rotation:'ALTERNATING'}};
const colony=(id:string,owner='founder',home='home-key'):Vida38InfrastructurePlan386=>({
  revision:'VIDA.38.6/physical-infrastructure/v1',id,provenance:'VIDA8_COLONIAL_SETTLEMENT',bodyStorageKey:'destination',seedUint32:3,
  locationStatus:'RECONSTRUCTED_NOT_OBSERVED',latitudeRadians:0,longitudeRadians:0,form:'COLONIAL_HABITAT',scale:'CITY',tier:'COLONIAL',lineage:'REPTILIAN',
  habitat:'SEALED_SURFACE',purpose:'HABITATION',habitatTechnology:'SEALED_SURFACE',colonyArchitectureCOLVIS1:{
    founderTier:'ADVANCED',destinationKind:'PLANET',populationRange:[100,200],function:'HABITATION',founderSpeciesId:owner,founderSourceBodyStorageKey:home}});
const native:Vida38InfrastructurePlan386={...colony('native-city'),provenance:'VIDA7_NATIVE_SETTLEMENT',bodyStorageKey:'home-key',tier:'ADVANCED'};
const sources={planets:[{id:'natal',visualInfrastructurePlans:[native]},
  {id:'pB',visualInfrastructurePlans:[colony('one'),colony('two'),colony('alien','other')]},
  {id:'pC',visualInfrastructurePlans:[colony('three'),colony('wrong-home','founder','elsewhere')]}, {id:'empty'}],
  moons:[{id:'mA',visualInfrastructurePlans:[colony('four')]},{id:'mB',visualInfrastructurePlans:[colony('five'),colony('five')]}]};

describe('DYSON.2 — deterministic construction traffic',()=>{
  it('creates one route per disclosed colony and one for the native world, regardless of subsystem',()=>{
    const result=dysonTrafficOrigins(sources,plan);
    expect(result.map(r=>[r.bodyId,r.siteId])).toEqual([['natal','NATIVE'],['pB','one'],['pB','two'],['pC','three'],['mA','four'],['mB','five']]);
    expect(new Set(result.map(r=>r.seed)).size).toBe(result.length);
    expect(dysonTrafficOrigins(sources,plan)).toEqual(result);
    expect(dysonTrafficOrigins(sources,{...plan,tier:'VERY_ADVANCED'})).toEqual(result);
    expect(dysonTrafficOrigins(sources,{...plan,design:{...plan.design,state:'OPERATIONAL',progress:100}})).toEqual([]);
    expect(dysonTrafficOrigins(sources,{...plan,natalPlanetId:'unknown'})).toEqual([]);
    expect(dysonTrafficOrigins({planets:[{id:'natal'}],moons:[]},plan)).toHaveLength(1);
  });
  it('holds at both ends for exactly two nominal seconds, returns, repeats, and supports negative time',()=>{
    const f=dysonFlightSeconds(100,2),cycle=dysonTrafficCycleSeconds(f);
    expect(DYSON_DOCK_SECONDS).toBe(2);expect(DYSON_ORIGIN_DOCK_SECONDS).toBe(2);
    expect(cycle).toBe(2*f+4);
    expect(dysonFlightSeconds(200,2)).toBeGreaterThan(f);
    expect(dysonTrafficPhase(0,f).fraction).toBe(0);
    expect(dysonTrafficPhase(f/2,f).fraction).toBeCloseTo(dysonManeuverProgress(.5));
    expect(dysonTrafficPhase(f,f).docked).toBe(true);
    expect(dysonTrafficPhase(f+1.999,f).docked).toBe(true);
    expect(dysonTrafficPhase(f+2,f).docked).toBe(false);
    expect(dysonTrafficPhase(f+2,f).direction).toBe(-1);
    expect(dysonTrafficPhase(f+2+f/2,f).fraction).toBeCloseTo(1-dysonManeuverProgress(.5));
    expect(dysonTrafficPhase(2*f+2,f).atOrigin).toBe(true);
    expect(dysonTrafficPhase(cycle-.001,f).atOrigin).toBe(true);
    expect(dysonTrafficPhase(cycle-.001,f).fraction).toBe(0);
    expect(dysonTrafficPhase(cycle,f).atOrigin).toBe(false);
    expect(dysonTrafficPhase(cycle,f).fraction).toBeCloseTo(0);
    expect(dysonTrafficPhase(-1,f).atOrigin).toBe(true);
    expect(dysonTrafficPhase(2*f+2,f).originHoldProgress).toBeCloseTo(0);
    expect(dysonTrafficPhase(-1,f).originHoldProgress).toBeCloseTo(.5);
    expect(dysonTrafficPhase(cycle-.001,f).originHoldProgress).toBeCloseTo(.9995,4);
    expect(dysonTrafficPhase(-2-f/2,f).fraction).toBeCloseTo(1-dysonManeuverProgress(.5));
    expect(dysonTrafficPhase(-2-f/2,f).direction).toBe(-1);
    for(let i=-20;i<=20;i++){
      expect(dysonTrafficPhase(i*cycle+f+1,f).docked).toBe(true);
      expect(dysonTrafficPhase(i*cycle+cycle-1,f).atOrigin).toBe(true);
    }
  });
  it('modulates exhaust with the existing flight profile and extinguishes it at both stops',()=>{
    const f=dysonFlightSeconds(100,2),cycle=dysonTrafficCycleSeconds(f);
    for(const start of [0,f+2]){
      expect(dysonTrafficPropulsionLevel(start,f)).toBeCloseTo(0);
      expect(dysonTrafficPropulsionLevel(start+.06*f,f)).toBeCloseTo(.5);
      expect(dysonTrafficPropulsionLevel(start+.4*f,f)).toBeCloseTo(1);
      expect(dysonTrafficPropulsionLevel(start+.9*f,f)).toBeCloseTo(.25);
      expect(dysonTrafficPropulsionLevel(start+.98*f,f)).toBeCloseTo(.05);
      expect(dysonTrafficPropulsionLevel(start+f,f)).toBeCloseTo(0);
    }
    expect(dysonTrafficPropulsionLevel(f+1,f)).toBe(0);
    expect(dysonTrafficPropulsionLevel(2*f+3,f)).toBe(0);
    expect(dysonTrafficPropulsionLevel(-1,f)).toBe(0);
    expect(dysonTrafficPropulsionLevel(-cycle+.4*f,f)).toBeCloseTo(1);
    expect(dysonTrafficPropulsionLevel(0,0)).toBe(0);
    for(let i=1;i<100;i++){
      const t=i/100;
      if([.12,.65,.90].includes(t))continue;
      const derivative=(dysonManeuverProgress(t+.00001)-dysonManeuverProgress(t-.00001))/.00002;
      expect(dysonTrafficPropulsionLevel(t*f,f)).toBeCloseTo(derivative*.75875,5);
    }
  });
  it('accelerates smoothly, then brakes progressively to a near-zero contact speed on either leg',()=>{
    const p=dysonManeuverProgress;
    const speed=(t:number)=> (p(t+.0001)-p(t-.0001))/.0002;
    expect(p(0)).toBe(0);expect(p(1)).toBe(1);
    expect(speed(.02)).toBeLessThan(speed(.1));
    const cruise=speed(.4);
    expect(speed(.75)).toBeLessThan(cruise);
    expect(speed(.90)/cruise).toBeCloseTo(.25,3);
    expect(speed(.97)).toBeLessThan(speed(.90));
    expect(speed(.999)/cruise).toBeLessThan(.003);
    for(let i=1;i<=1000;i++)expect(p(i/1000)).toBeGreaterThan(p((i-1)/1000));
    for(const t of [.12,.65,.90])expect(speed(t-.0002)).toBeCloseTo(speed(t+.0002),2);
  });
  it('places the nose next to the real surface with tiny positive clearance at every scale',()=>{
    for(const size of [.00001,.001,.04,.5])for(let i=0;i<36;i++){
      const a=i*Math.PI/18,host=v(8,3,-2),surface=v(8+4*Math.cos(a),3,-2+4*Math.sin(a));
      const center=dysonDockShipCenter(surface,host,size);
      const d=Math.hypot(center.x-surface.x,center.y-surface.y,center.z-surface.z);
      expect(d).toBeCloseTo(.695*size,9);
      expect(d-.675*size).toBeCloseTo(.02*size,9);
    }
  });
  it('approaches moving docks without crossing the host, including far-side and antipodal cases',()=>{
    for(let i=0;i<360;i+=3){
      const a=i*Math.PI/180,host=v(8,3,-2),origin=v(30,3,-2),dock=v(host.x+4*Math.cos(a),host.y,host.z+4*Math.sin(a));
      const path=dysonTrafficPath(origin,1,host,dock,4.2,[{center:host,radius:2}]);
      expect(path).not.toBeNull();
      if(!path)continue;
      for(let j=1;j<path.length;j++)expect(dysonSegmentClearance(path[j-1]!,path[j]!,host)).toBeGreaterThanOrEqual(2);
      expect(sampleDysonTrafficPath(path,1,1).position.x).toBeCloseTo(dock.x);
      expect(sampleDysonTrafficPath(path,1,-1).position.z).toBeCloseTo(dock.z);
      expect(Math.hypot(...Object.values(sampleDysonTrafficPath(path,0,1).position).map((x,j)=>x-Object.values(origin)[j]!))).toBeCloseTo(1.12);
      const out=sampleDysonTrafficPath(path,.4,1),back=sampleDysonTrafficPath(path,.4,-1);
      expect(back.position).toEqual(out.position);
      expect(back.heading.x).toBe(-out.heading.x);
    }
  });
  it('detours around a body crossing the transfer corridor',()=>{
    const host=v(0),origin=v(30),dock=v(4),block={center:v(16),radius:2};
    const path=dysonTrafficPath(origin,1,host,dock,4.2,[block,{center:host,radius:2}]);
    expect(path).not.toBeNull();
    expect(path!.length).toBeGreaterThan(4);
    expect(path![0]).toEqual(dysonOriginDockCenter(origin,1,host));
    const unobstructed=dysonTrafficPath(origin,1,host,dock,4.2,[{center:host,radius:2}]);
    expect(unobstructed![0]).toEqual(path![0]);
    for(let i=1;i<path!.length;i++)expect(dysonSegmentClearance(path![i-1]!,path![i]!,block.center)).toBeGreaterThanOrEqual(block.radius);
    expect(dysonTrafficPath(v(3),1,host,dock,4.2)).toBeNull();
  });
});

describe('DYSON.2 — stable approach lanes',()=>{
  it('does not jump across the host when a dock passes the antipode',()=>{
    const origin=v(30),host=v(0),pole=v(0,1,0);
    const a=dysonTrafficPath(origin,1,host,v(-4,0,.001),4.2,[{center:host,radius:2}],pole)!;
    const b=dysonTrafficPath(origin,1,host,v(-4,0,-.001),4.2,[{center:host,radius:2}],pole)!;
    expect(a).not.toBeNull();expect(b).not.toBeNull();
    for(let i=0;i<=100;i++){
      const u=sampleDysonTrafficPath(a,i/100,1).position,w=sampleDysonTrafficPath(b,i/100,1).position;
      expect(Math.hypot(u.x-w.x,u.y-w.y,u.z-w.z)).toBeCloseTo(0,1);
    }
  });
});
