import {stellarVisualIdentitySURF2} from '../system/system-scene-stellar-visual-surf2';
import type { ScientificPlanetStarLightSourceV1 } from '../scientific/scientific-body-preview';
import type { SystemSceneSnapshot, SystemSceneBodySnapshot } from '../system/system-scene-snapshot';
import { orbvis1r7Sources, orbvis1r7BodyContributions } from '../system/system-scene-multistellar-light-orbvis1r7';
import { v2PhysicalPositionAu } from '../system/system-scene-v2-comet-stellar-flux';
import { stellarLightPresentationSTARVIS2R3 } from '../system/system-scene-starvis2r3-contract';

/** ORBVIS.3: compact fiches share the R7 AU weights, not scene-space
 * attenuation or the historical starless fallback. Retain the identity and
 * true luminosity of each source, including an explicitly dark system. */
export function compactPreviewStellarSourcesORBVIS3(
  scene: Pick<SystemSceneSnapshot, 'stars' | 'motions' | 'simulation'> & Partial<Pick<SystemSceneSnapshot, 'proceduralIdentity'>>,
  body: Pick<SystemSceneBodySnapshot, 'motionContributions'>,
  homeIds: ReadonlySet<string> = new Set<string>(),
): readonly ScientificPlanetStarLightSourceV1[] | undefined {
  // Older fiche projections can omit the stellar inventory altogether.
  // Preserve their pre-ORBVIS.3 rendering path; do not infer a compact host.
  if (!Array.isArray(scene.stars) || !scene.stars.some((star: SystemSceneBodySnapshot) =>
    star.compactHostKind !== undefined || star.starvisFamily === 'WHITE_DWARF')) return undefined;

  // A disclosed compact source does not imply that its physical orbit is
  // available. Do not equate missing motion contributions with a known
  // stationary origin ([]), or substitute a scene-space inverse square law.
  const day = scene.simulation?.epochSimulationDay;
  const hasOrbitalGeometry = Number.isFinite(day) && Array.isArray(scene.motions) &&
    Array.isArray(body.motionContributions) &&
    scene.stars.every((star: SystemSceneBodySnapshot) => Array.isArray(star.motionContributions));
  const motionIds = new Set(hasOrbitalGeometry ? scene.motions.map(motion => motion.id) : []);
  if (!hasOrbitalGeometry ||
      !body.motionContributions.every(part => motionIds.has(part.motionId)) ||
      !scene.stars.every((star: SystemSceneBodySnapshot) => star.motionContributions.every(part => motionIds.has(part.motionId)))) {
    // Keep an explicit zero-weight compact field (not [] or undefined): the
    // legacy renderer would otherwise create its generic inspection lights.
    // No direction, distance or spectrum is claimed to be physically resolved.
    return Object.freeze(scene.stars.slice(0, 3).map((star: SystemSceneBodySnapshot): ScientificPlanetStarLightSourceV1 => Object.freeze({
      x: 1, y: 0, z: 0, weight01: 0,
      isOrbitalHost: homeIds.has(star.id), sourceStarId: star.id,
      sourceStarColorHex: star.colorHex,
      sourceRadiusSolar: star.sourceRadiusSolar ?? null,
      sourceLuminositySolar: star.sourceLuminositySolar ?? null,
      sourceStarvisFamily: star.starvisFamily, sourceStarvisGlareScale: star.starvisGlareScale,
      sourceCompactKind: star.compactHostKind, physicallyResolved: false,
      compactFieldORBVIS3: true, presentationOnlyORBVIS3: false,
    })));
  }
  const sources = orbvis1r7Sources(scene, day);
  const bodyAu = v2PhysicalPositionAu(body.motionContributions, scene.motions, day);
  const contributions = orbvis1r7BodyContributions(body.motionContributions, scene.motions, sources, day);
  return Object.freeze(contributions.slice(0, 3).map(row => {
    const star = scene.stars.find((candidate: SystemSceneBodySnapshot) => candidate.id === row.starId)!;
    const source = sources.find(candidate => candidate.starId === row.starId)!;
    const dx = source.positionAu[0] - bodyAu[0], dy = source.positionAu[1] - bodyAu[1], dz = source.positionAu[2] - bodyAu[2];
    const length = Math.hypot(dx, dy, dz);
    const profile = stellarLightPresentationSTARVIS2R3({colorHex:star.colorHex,
      family:star.starvisFamily,effectiveTemperatureKelvin:star.sourceEffectiveTemperatureKelvin});
    const visualSURF2=stellarVisualIdentitySURF2(star);
    const color = star.compactHostKind === undefined ? profile.colorHex :
      star.compactHostKind === 'STELLAR_MASS_BLACK_HOLE' ? '#FFD4A3' : '#BCDFFF';
    return Object.freeze({x:length>1e-12?dx/length:1, y:length>1e-12?dy/length:0, z:length>1e-12?dz/length:0,
      weight01:length>1e-12?row.visualWeight*profile.intensityScale:0,
      isOrbitalHost:homeIds.has(star.id), sourceStarId:star.id, sourceStarColorHex:color,
      sourceRadiusSolar:star.sourceRadiusSolar??null, sourceLuminositySolar:star.sourceLuminositySolar??null,
      sourceStarvisFamily:star.starvisFamily, sourceStarvisGlareScale:star.starvisGlareScale,
      sourceCompactKind:star.compactHostKind, physicallyResolved:true,
      ...(star.compactHostKind==='STELLAR_MASS_BLACK_HOLE'&&star.compactHostHasOrbitingPlanets===true
        ?{sourceAccretionDiskVisual417HF3:true,sourceCompactVisualIdentity417HF4:scene.proceduralIdentity??star.id}:{}),
      ...(row.distanceAu>0?{distanceAuHF14:row.distanceAu}:{}),
      ...(row.distanceAu>0 && source.photosphereRadiusAu>0?{
        angularRadiusRadians:Math.asin(Math.min(1,source.photosphereRadiusAu/row.distanceAu))}:{}),
      compactFieldORBVIS3:true, presentationOnlyORBVIS3:(row.inspectionFluxORBVIS3??0)>row.fluxEarth});
  }));
}

