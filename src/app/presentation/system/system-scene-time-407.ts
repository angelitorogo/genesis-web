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
