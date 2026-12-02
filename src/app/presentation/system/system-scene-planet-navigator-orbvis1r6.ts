import type { SystemSceneBodySnapshot, SystemSceneSnapshot } from './system-scene-snapshot';

export interface PlanetNavigationGroupORBVIS1R6 {
  readonly id: string;
  readonly title: string;
  readonly planets: readonly SystemSceneBodySnapshot[];
}

/** Only already disclosed scene planets; no generation, discovery or route changes. */
export function systemScenePlanetNavigationGroupsORBVIS1R6(snapshot: SystemSceneSnapshot): readonly PlanetNavigationGroupORBVIS1R6[] {
  const groups = new Map<string, {id: string; title: string; planets: SystemSceneBodySnapshot[]}>();
  const stars = snapshot.stars;
  for (const star of stars) groups.set(`star:${star.id}`, {id: `star:${star.id}`, title: star.title, planets: []});
  const orbits = new Map(snapshot.orbits.map(orbit => [orbit.id, orbit]));
  const motions = new Map(snapshot.motions.map(motion => [motion.id, motion]));
  const radius = (body: SystemSceneBodySnapshot): number => {
    const orbit = body.orbitId === null ? undefined : orbits.get(body.orbitId);
    const motion = orbit?.motionId ? motions.get(orbit.motionId) : undefined;
    return motion?.semiMajorAxisAu ?? orbit?.semiMajorScene ?? Infinity;
  };
  const seen = new Set<string>();
  for (const planet of [...snapshot.planets, ...(snapshot.pulsarPlanetVisuals ?? [])]) {
    if (seen.has(planet.id)) continue;
    seen.add(planet.id);
    let hosts = stars.filter(star => planet.orbitalHomeStarIds?.includes(star.id));
    // V1/SINGLE snapshots may predate explicit orbital home IDs.
    if (!hosts.length && !planet.orbitalHomeStarIds?.length) {
      if (stars.length === 1) hosts = [...stars];
      else {
        const orbit = planet.orbitId === null ? undefined : orbits.get(planet.orbitId);
        const anchor = orbit?.anchorMotionContributions;
        if (anchor?.length) {
          const matching = stars.filter(star => star.motionContributions.length === anchor.length &&
            star.motionContributions.every((part, i) => part.motionId === anchor[i]?.motionId && part.scale === anchor[i]?.scale));
          if (matching.length === 1) hosts = matching;
        }
      }
    }
    // Do not silently attribute a partially resolved multi-star host to one star.
    if (planet.orbitalHomeStarIds?.some(id => !stars.some(star => star.id === id))) hosts = [];
    const id = hosts.length === 1 ? `star:${hosts[0]!.id}` :
      hosts.length > 1 ? `pair:${hosts.map(star => star.id).join('|')}` : 'unresolved';
    if (!groups.has(id)) groups.set(id, {id, title: hosts.length > 1 ?
      `${hosts.length === 2 ? 'Circumbinarios' : 'Circunestelar múltiple'} · ${hosts.map(star => star.label).join('–')}` : 'Anfitrión no resuelto', planets: []});
    groups.get(id)!.planets.push(planet);
  }
  return [...groups.values()].filter(group => group.planets.length > 0).map(group => ({...group,
    planets: group.planets.sort((a,b) => radius(a) - radius(b) || a.title.localeCompare(b.title, 'es', {numeric: true}))}));
}
