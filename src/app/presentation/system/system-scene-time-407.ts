import type {SystemSceneSnapshot,SystemSceneMotionContributionSnapshot} from './system-scene-snapshot';
/** Only a private renderer copy. Major body ephemerides must not multiply
 * the common time by an object-specific presentation speed. Keep all spatial
 * scales, including local moon magnification, and the minor-body optical contract. */
export function systemScenePhysicalTime407(snapshot:SystemSceneSnapshot):SystemSceneSnapshot{
  const major=[...snapshot.stars,...snapshot.planets,...(snapshot.pulsarPlanetVisuals??[]),...snapshot.moons];
  const ids=new Set(major.flatMap(b=>b.motionContributions.map(p=>p.motionId)));
  const parts=(values:readonly SystemSceneMotionContributionSnapshot[])=>values.map(p=>ids.has(p.motionId)?{...p,presentationTimeScale:1}:p);
  const body=<T extends {readonly motionContributions:readonly SystemSceneMotionContributionSnapshot[]}>(b:T):T=>({...b,motionContributions:parts(b.motionContributions)});
  const anchor=<T extends {readonly anchorMotionContributions:readonly SystemSceneMotionContributionSnapshot[]}>(b:T):T=>({...b,anchorMotionContributions:parts(b.anchorMotionContributions)});
  return {...snapshot,stars:snapshot.stars.map(body),planets:snapshot.planets.map(body),
    ...(snapshot.pulsarPlanetVisuals?{pulsarPlanetVisuals:snapshot.pulsarPlanetVisuals.map(body)}:{}),moons:snapshot.moons.map(body),minorBodies:snapshot.minorBodies.map(body),
    orbits:snapshot.orbits.map(anchor),habitableZone:snapshot.habitableZone?anchor(snapshot.habitableZone):null,
    ...(snapshot.habitableZones?{habitableZones:snapshot.habitableZones.map(anchor)}:{}),
    ...(snapshot.asteroidBelts?{asteroidBelts:snapshot.asteroidBelts.map(anchor)}:{})};
}


/** HF4: the visual cycle still advances the SAME physical ephemeris for every
 * natural body. Bound its x1 maximum angular speed at periapsis, rather than
 * reintroducing independent orbital phases (which would break multiview).
 * Moons and binary components also count, including when their layer is hidden.
 */
export function systemSceneInspectionRate407(snapshot:{
  readonly simulation:Pick<SystemSceneSnapshot['simulation'],'playbackDaysPerRealSecond'>;
  readonly motions:readonly Pick<SystemSceneSnapshot['motions'][number],'id'|'periodDays'|'eccentricity'>[];
  readonly orbits:readonly Pick<SystemSceneSnapshot['orbits'][number],'kind'|'motionId'>[];
}):number{
  let rate=snapshot.simulation.playbackDaysPerRealSecond;
  if(!Number.isFinite(rate)||rate<=0)rate=1/86400;
  const motions=new Map(snapshot.motions.map(m=>[m.id,m]));
  for(const orbit of snapshot.orbits){
    if(orbit.kind==='minor-body'||orbit.motionId===null)continue;
    const m=motions.get(orbit.motionId);
    if(!m||!Number.isFinite(m.periodDays)||m.periodDays<=0||!Number.isFinite(m.eccentricity)||m.eccentricity<0||m.eccentricity>=1)continue;
    const seconds=orbit.kind==='planetary'?200:orbit.kind==='stellar'?120:30;
    // d(true anomaly)/d(mean anomaly) at periapsis.
    const peak=Math.sqrt(1+m.eccentricity)/Math.pow(1-m.eccentricity,1.5);
    const limit=m.periodDays/(seconds*peak);
    if(Number.isFinite(limit)&&limit>0)rate=Math.min(rate,limit);
  }
  return rate;
}

/** Scene-only animation timeline for invented traffic, station rotors and
 * other illustrative orbital assets. Their route parameters are calibrated
 * against the ORIGINAL scene playback rate, not against SI seconds.
 * This clock cannot change any astronomical position or persistent data.
 */
export class SystemSceneDecorativeClock407{
  private seconds=0;
  private lastMs:number|null=null;
  private rate=1;
  constructor(private readonly epochDay:number,private readonly playback:number){}
  read(ms:number):number{
    if(Number.isFinite(ms)&&(this.lastMs===null||ms>this.lastMs)){
      const dt=this.lastMs===null?0:(ms-this.lastMs)/1000;
      this.lastMs=ms;
      if(dt<=2)this.seconds+=dt*this.rate;
    }
    return this.epochDay+this.seconds*this.playback;
  }
  setRate(rate:number,ms:number):void{
    if(!Number.isFinite(rate)||!Number.isFinite(ms))return;
    this.read(ms);
    // At high astronomical acceleration the fleet must remain inspectable.
    this.rate=Math.sign(rate)*Math.min(Math.abs(rate),10);
  }
  reset(ms:number):void{
    if(!Number.isFinite(ms))return;
    this.seconds=0;this.lastMs=ms;this.rate=1;
  }
}


interface InspectionClock407 {readonly inspectionRate:number;setInspectionRate(rate:number,ms:number):void;}
/** Restore the incoming cadence on leaving the scene. The shared day is never
 * reset and a rate installed by a newly active view is not overwritten. */
export class SystemSceneInspectionScope407{
  private clock:InspectionClock407|null=null;
  private previousRate=0;
  private appliedRate=0;
  bind(clock:InspectionClock407,rate:number,ms:number):void{
    if(this.clock!==clock){this.release(ms);this.clock=clock;this.previousRate=clock.inspectionRate;}
    else if(clock.inspectionRate!==this.appliedRate)this.previousRate=clock.inspectionRate;
    this.appliedRate=rate;clock.setInspectionRate(rate,ms);
  }
  release(ms:number):void{
    if(this.clock&&this.clock.inspectionRate===this.appliedRate)this.clock.setInspectionRate(this.previousRate,ms);
    this.clock=null;
  }
}
