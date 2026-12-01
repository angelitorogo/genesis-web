/** Optical reconstruction only: physical angles and orbital coordinates remain unchanged. */
export function hf11r2HostAngle(physical:number,radiusEarth:number,rank:number):number {
  if(!Number.isFinite(physical)||physical<=0)return 0;
  const r=Math.max(1,Math.floor(Number.isFinite(rank)?rank:1));
  const factor=[8,7,6,5,4,3.5,3,2.5][Math.min(7,r-1)]!;
  const radius=Math.max(0,Number.isFinite(radiusEarth)?radiusEarth:0);
  const minimum=Math.max(7,Math.min(45,(12+8*Math.log2(1+radius))/Math.sqrt(r)))*Math.PI/360;
  return Math.min(110*Math.PI/360,Math.max(minimum,physical*factor));
}
export function hf11r2Rank<T extends {moonOrdinal:number;orbit:{semiMajorAxisPlanetRadii:number}}>(active:T,moons:readonly T[]):number {
  return 1+new Set(moons.filter(m=>m.moonOrdinal!==active.moonOrdinal&&m.orbit.semiMajorAxisPlanetRadii>0&&m.orbit.semiMajorAxisPlanetRadii<active.orbit.semiMajorAxisPlanetRadii).map(m=>m.moonOrdinal)).size;
}
export function hf11r2SiblingAngle(physical:number):number {
  return Math.min(.25,Math.max(physical*2.5,.003));
}
