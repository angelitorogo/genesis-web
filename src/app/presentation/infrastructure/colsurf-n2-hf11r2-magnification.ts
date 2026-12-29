/** Optical reconstruction only: physical angles and orbital coordinates remain unchanged. */
export function hf11r2HostAngle(physical:number,radiusEarth:number,rank:number):number {
  if(!Number.isFinite(physical)||physical<=0)return 0;
  const r=Math.max(1,Math.floor(Number.isFinite(rank)?rank:1));
  const factor=[8,7,6,5,4,3.5,3,2.5][Math.min(7,r-1)]!;
  const radius=Math.max(0,Number.isFinite(radiusEarth)?radiusEarth:0);
  const minimum=Math.max(7,Math.min(45,(12+8*Math.log2(1+radius))/Math.sqrt(r)))*Math.PI/360;
  return Math.min(110*Math.PI/360,Math.max(minimum,physical*factor));
}

/** Moderate optical reconstruction for rocky/oceanic/icy/volcanic hosts.
 * Keeps the same physical geometry for horizon, eclipses and lighting but
 * avoids the near-point appearance that can break coherence with local-orbit
 * inspection. */
export function hf11r2SolidHostAngleHF1(physical:number,radiusEarth:number,rank:number):number {
  if(!Number.isFinite(physical)||physical<=0)return 0;
  const r=Math.max(1,Math.floor(Number.isFinite(rank)?rank:1));
  const factor=[4.5,3.8,3.2,2.8,2.5,2.3,2.1,1.9][Math.min(7,r-1)]!;
  const radius=Math.max(0,Number.isFinite(radiusEarth)?radiusEarth:0);
  const minimum=Math.max(1.2,Math.min(10,(2.4+1.4*Math.log2(1+radius))/Math.sqrt(r)))*Math.PI/360;
  return Math.min(60*Math.PI/360,Math.max(minimum,physical*factor));
}

export function hf11r2Rank<T extends {moonOrdinal:number;orbit:{semiMajorAxisPlanetRadii:number}}>(active:T,moons:readonly T[]):number {
  return 1+new Set(moons.filter(m=>m.moonOrdinal!==active.moonOrdinal&&m.orbit.semiMajorAxisPlanetRadii>0&&m.orbit.semiMajorAxisPlanetRadii<active.orbit.semiMajorAxisPlanetRadii).map(m=>m.moonOrdinal)).size;
}
export function hf11r2SiblingAngle(physical:number):number {
  return Math.min(.25,Math.max(physical*2.5,.003));
}

/** Gentle magnification for sibling moons around rocky hosts. */
export function hf11r2SolidSiblingAngleHF1(physical:number):number {
  if(!Number.isFinite(physical)||physical<=0)return 0;
  return Math.min(.12,Math.max(physical*1.9,.0018));
}
