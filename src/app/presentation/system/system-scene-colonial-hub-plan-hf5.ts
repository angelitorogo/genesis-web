import type {SystemSceneBodySnapshot,SystemSceneSnapshot} from './system-scene-snapshot';
import type {SystemSceneColonialHubPlanVISCIV7} from './system-scene-colonial-hub-visciv7';
import {lunarvisNativeOrbit,lunarvisSolidHostRadius,viscorbLocalOrbitLayoutV1,viscorbMoonOrbitPresentationScaleV1,type ViscorbOrbitRadiusRatiosV1} from './viscorb-local-orbit-projection';
import type {SystemSceneOrbitalInfrastructureManifestVISCIV6e} from './system-scene-orbital-infrastructure-visciv6e';

/** Fixed exterior orbit: follow/deselect never changes the terminal's ruler.
 * Native radii are used only to reconstruct the same exterior placement in
 * the local sky. The station remains a visual VISCIV.7 plan, not an ephemeris. */
export function colonialHubExteriorOrbitHF6(snapshot:SystemSceneSnapshot|null|undefined,planet:SystemSceneBodySnapshot,legacyRadius:number){
  const hostRadius=Math.max(planet.radiusScene,1e-6);
  const nativeHost=planet.physicalRadiusEarthCOLVIS1;
  const solid=lunarvisSolidHostRadius(planet.surfaceStyle,planet.giantAtmosphere,nativeHost);
  const ring=planet.specialPresentation?.rings?.outerRadiusPlanetRadii??1;
  const entries=(snapshot?.moons??[]).filter(m=>m.hostPlanetId===planet.id).flatMap(m=>{
    const o=snapshot?.orbits.find(o=>o.id===m.orbitId);
    if(!o||!Number.isFinite(o.semiMajorScene)||o.semiMajorScene<=0)return [];
    const focus=Number.isFinite(o.focusOffsetScene)?Math.abs(o.focusOffsetScene):0;
    const moonRadius=Number.isFinite(m.radiusScene)?Math.max(0,m.radiusScene):0;
    const radiusEarth=m.visualPresentation?.sourceRadiusEarth??0;
    const visual={periapsisPlanetRadii:(o.semiMajorScene-focus)/hostRadius,apoapsisPlanetRadii:(o.semiMajorScene+focus)/hostRadius,radiusEarth};
    const native=nativeHost===undefined?null:lunarvisNativeOrbit(o.semiMajorScene,focus,o.linearScenePerAu,nativeHost,radiusEarth);
    return [{visual,native,moonRadius:moonRadius/hostRadius}];
  });
  if(!entries.length)return {sceneRadius:legacyRadius,surfaceRadius:legacyRadius,outerRatio:1.5};
  const overviewOuter=Math.max(...entries.map(e=>e.visual.apoapsisPlanetRadii+e.moonRadius));
  const natives=entries.map(e=>e.native).filter((e):e is ViscorbOrbitRadiusRatiosV1=>e!==null);
  const complete=natives.length===entries.length;
  const nativeLayout=complete?viscorbLocalOrbitLayoutV1(natives,ring,solid):null;
  const calibrated=solid!==undefined&&nativeLayout?.solidHostRadiusEarthLunarvis1!==undefined;
  const visualLayout=calibrated?null:viscorbLocalOrbitLayoutV1(entries.map(e=>e.visual),ring);
  // Match VISCORB's actual local layout and its legacy bounded orbit scale.
  const localOuter=calibrated&&nativeLayout?nativeLayout.outermostRadiusScene/nativeLayout.planetRadius:
    visualLayout?Math.max(visualLayout.outermostRadiusScene/visualLayout.planetRadius,
      ...entries.map(e=>e.visual.apoapsisPlanetRadii*Math.max(.12,Math.min(6,viscorbMoonOrbitPresentationScaleV1(visualLayout)))+e.moonRadius*5.1)):overviewOuter;
  const ficheOuter=nativeLayout?nativeLayout.outermostRadiusScene/nativeLayout.planetRadius:0;
  const reference=Math.max(overviewOuter,localOuter,ficheOuter,ring);
  const sceneRadius=Math.max(legacyRadius,reference*1.5);
  const outerRatio=sceneRadius/reference;
  const nativeOuter=complete&&nativeHost!==undefined?Math.max(...natives.map(m=>m.apoapsisPlanetRadii+m.radiusEarth/nativeHost)):0;
  return {sceneRadius,surfaceRadius:nativeOuter>0?Math.max(ring,nativeOuter)*outerRatio:sceneRadius,outerRatio};
}

/** Existing VISCIV.7 planner, shared with the fiche and sky. Presentation only. */
export function buildColonialHubPlanHF5(snapshot:SystemSceneSnapshot|null|undefined,planet:SystemSceneBodySnapshot,seed:number,
  manifest:SystemSceneOrbitalInfrastructureManifestVISCIV6e):SystemSceneColonialHubPlanVISCIV7|null {
    const dysonPlan = snapshot?.visualDysonPlans?.find(
      plan => plan.natalPlanetId === planet.id && plan.tier === 'VERY_ADVANCED',
    ) ?? null;
    if (dysonPlan === null) {
      return null;
    }
    const moons = snapshot?.moons.filter(moon => moon.hostPlanetId === planet.id) ?? [];
    const maxMoonOrbitScene = moons.reduce((maxOrbit, moon) => {
      const orbit = snapshot?.orbits.find(entry => entry.id === moon.orbitId);
      return Math.max(maxOrbit, orbit?.semiMajorScene ?? 0);
    }, 0);
    const maxInfraOrbitPlanetRadii = Math.max(
      0,
      ...manifest.satellites.map(plan => plan.orbitRadiusPlanetRadii),
      ...manifest.stations.map(plan => plan.orbitRadiusPlanetRadii),
      ...manifest.rings.map(plan => plan.orbitRadiusPlanetRadii),
    );
    const legacyOrbitRadius = maxMoonOrbitScene > 0
      ? Math.max(8, (maxMoonOrbitScene / Math.max(planet.radiusScene, 1e-6)) * 2)
      : Math.max(10, maxInfraOrbitPlanetRadii * 3);
    const exterior=colonialHubExteriorOrbitHF6(snapshot,planet,legacyOrbitRadius);
    const orbitRadiusPlanetRadii=exterior.sceneRadius;
    const s1 = ((Math.imul((seed ^ 0x51f15e1d) >>> 0, 0x7feb352d) >>> 0) / 4294967295);
    const s2 = ((Math.imul((seed ^ 0x12d4a391) >>> 0, 0x846ca68b) >>> 0) / 4294967295);
    const s3 = ((Math.imul((seed ^ 0x7a91d25b) >>> 0, 0x27d4eb2d) >>> 0) / 4294967295);
    const speed = ((s1 < 0.5 ? -1 : 1) * (0.035 + 0.02 * s2)) / Math.max(6, legacyOrbitRadius * 0.75);
    const palette = dysonPlan.design.style === 'HUMANOID'
      ? { hull: '#d3e2ec', line: '#8ec8ff' }
      : dysonPlan.design.style === 'REPTILIAN'
        ? { hull: '#c8b192', line: '#ffbb79' }
        : { hull: '#bad3be', line: '#b6ffbe' };
    return Object.freeze({
      id: `${planet.id}:colonial-hub`,
      natalPlanetId: planet.id,
      founderSpeciesId: dysonPlan.founderSpeciesId,
      lineage: dysonPlan.design.style,
      structure: dysonPlan.design.structure,
      orbitRadiusPlanetRadii,
      surfaceOrbitRadiusPlanetRadiiHF6:exterior.surfaceRadius,
      exteriorMoonRatioHF6:exterior.outerRatio,
      inclinationRadians: (s2 - 0.5) * 0.48,
      ascendingNodeRadians: s3 * Math.PI * 2,
      phaseRadians: s1 * Math.PI * 2,
      angularSpeedRadiansPerDay: speed,
      stationScaleScene: planet.radiusScene * .24,
      hullColorHex: palette.hull,
      lineColorHex: palette.line,
      lineOpacity01: 0.40,
    });
}
