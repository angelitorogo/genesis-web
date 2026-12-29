/** LUNARVIS.1-HF2: optical presentation only. The physical stellar radius
 * and distance supply a reference angle, never a new orbital/light value. */
const smooth01=(value:number):number=>{
  const t=Math.max(0,Math.min(1,value));return t*t*(3-2*t);
};

/** Full local effect near the moon, fading back to the overview with zoom/pan.
 * Distances are from the same rendered coordinate frame. */
export function lunarvisLocalStellarWeightHF2(cameraMoonDistance:number,moonHostDistance:number):number {
  if(!Number.isFinite(cameraMoonDistance)||cameraMoonDistance<0||
    !Number.isFinite(moonHostDistance)||moonHostDistance<=0)return 0;
  return 1-smooth01((cameraMoonDistance/moonHostDistance-.75)/1.75);
}

/** Distant relative to the local lunar system in real AU, and not a close
 * rendered flyby. Never enlarge a disc, even when the real star is larger. */
export function lunarvisStellarScaleHF2(localWeight:number,starDistanceAu:number,
  lunarDistanceAu:number,stellarRadiusSolar:number,starDistanceScene:number,
  stellarRadiusScene:number,cameraMoonDistanceScene:number):{discScale:number;pointFloorScale:number} {
  if(![localWeight,starDistanceAu,lunarDistanceAu,stellarRadiusSolar,starDistanceScene,
    stellarRadiusScene,cameraMoonDistanceScene].every(Number.isFinite)||localWeight<=0||
    lunarDistanceAu<=0||stellarRadiusSolar<=0||stellarRadiusScene<=0||
    cameraMoonDistanceScene<0||starDistanceScene<=stellarRadiusScene)return {discScale:1,pointFloorScale:1};
  const physicalRadiusAu=stellarRadiusSolar*695700/149597870.7;
  if(starDistanceAu<=physicalRadiusAu)return {discScale:1,pointFloorScale:1};
  const distant=smooth01((starDistanceAu/lunarDistanceAu-6)/14);
  const flyby=smooth01((starDistanceScene/Math.max(stellarRadiusScene,cameraMoonDistanceScene)-3)/5);
  const weight=smooth01(localWeight)*distant*flyby;
  // Match sin(angular radius) at the current camera distance, with no
  // enlargement. The real radius/distance relationship remains read-only.
  const target=Math.min(1,(physicalRadiusAu/starDistanceAu)*(starDistanceScene/stellarRadiusScene));
  return {discScale:(1-weight)+target*weight,pointFloorScale:1-.5*weight};
}
