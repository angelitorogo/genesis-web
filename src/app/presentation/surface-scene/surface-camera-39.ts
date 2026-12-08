/** 39.1-HF1b: the globe retains its unit radius and geographic atlas.
 * Local terrain, rocks, water and camera use the same smaller footprint.
 * This changes the extent of the local reconstruction, not the world radius.
 * The colonial viewer deliberately does not use this scale. */
export const SURFACE_FOOTPRINT_39 = .00015;
export const SURFACE_AERIAL_MIN_PITCH_39 = -.35;
export const SURFACE_AERIAL_MAX_PITCH_39 = .72;
export const SURFACE_FOV_39 = 54;
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
export function surfaceAerialPitch39(pitch:number):number {
  return clamp(pitch,SURFACE_AERIAL_MIN_PITCH_39,SURFACE_AERIAL_MAX_PITCH_39);
}
/** Local site frame: X east, Y up, Z south. Positive pitch raises the eye.
 * Zoom alters distance, not inclination or any terrain vertex. */
export function surfaceAerialOffset39(yaw:number,pitch:number,zoom:number,footprint=SURFACE_FOOTPRINT_39):readonly [number,number,number] {
  const elevation=.72+surfaceAerialPitch39(pitch);
  const distance=48*footprint/clamp(zoom,.6,5);
  const horizontal=distance*Math.cos(elevation);
  return [horizontal*Math.sin(yaw),distance*Math.sin(elevation),horizontal*Math.cos(yaw)];
}

/** Match the approved COLSURF.N2 pointer convention in both camera modes.
 * In FREE, pitch describes the direction of sight. In AERIAL, pitch describes
 * the elevation of the orbiting eye, so its vertical increment is reversed. */
export function surfacePointerDelta39(view:'FREE'|'AERIAL',dx:number,dy:number):Readonly<{yaw:number;pitch:number}> {
  return {yaw:dx*.008,pitch:(view==='FREE'?-dy:dy)*.006};
}
