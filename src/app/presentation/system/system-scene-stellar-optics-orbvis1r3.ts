/** ORBVIS.1R3: optical presentation only. All distances in this module are
 * render-space unless explicitly supplied in solar luminosities. Never feed
 * these results to irradiance, picking, orbital clearance or solid geometry. */
export type StellarOpticalRoleORBVIS1R3 = 'core' | 'inner' | 'outer' | 'glare';

const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
const smooth = (x: number): number => { const t = clamp01(x); return t*t*(3-2*t); };

/** Perspective billboard scaling uses VIEW depth, not radial distance, so
 * the floor also holds at the edge of a wide or narrow viewport (CSS pixels). */
export function stellarSceneUnitsPerPixelORBVIS1R3(viewDepth: number,
  projectionY: number, viewportHeightCss: number): number {
  if (!(viewDepth > 0) || !(projectionY > 0) || !(viewportHeightCss > 0) ||
      !Number.isFinite(viewDepth) || !Number.isFinite(projectionY) ||
      !Number.isFinite(viewportHeightCss)) return 0;
  const units = (viewDepth/viewportHeightCss)*(2/projectionY);
  return Number.isFinite(units) ? units : 0;
}

export function stellarPointWeightORBVIS1R3(solidDiameterPixels: number): number {
  return Number.isFinite(solidDiameterPixels) && solidDiameterPixels >= 0
    ? 1-smooth((solidDiameterPixels-1.5)/6.5) : 0;
}

/** An explicitly non-radiometric brightness proxy. Scene distance cannot be
 * inverted uniquely after ORBVIS scaling. Compress log(L/d_scene²), with a
 * legibility floor, and preserve the individual STARVIS colour and tier. */
export function stellarPointEnergyORBVIS1R3(luminositySolar: number | null,
  sceneDistance: number, family: string | undefined, tier = 1): number {
  const luminosity = luminositySolar !== null && Number.isFinite(luminositySolar) && luminositySolar > 0
    ? luminositySolar : 1;
  const distance = Number.isFinite(sceneDistance) && sceneDistance > 0 ? sceneDistance : 1;
  const proxy = Math.log10(luminosity)-2*(Math.log10(distance)-1);
  const chromaticTier = family === 'BROWN_DWARF' ? .74 : family === 'M' ? .88 :
    family === 'WHITE_DWARF' ? .94 : 1;
  return (.66+.34*smooth((proxy+12)/16))*chromaticTier*Math.max(.85,Math.min(1,tier));
}

/** Texture extent, NOT solid diameter. The compact STARVIS texture's bright
 * central lobe occupies only ~1/4 of its diameter. */
export function stellarPointTexturePixelsORBVIS1R3(role: StellarOpticalRoleORBVIS1R3,
  energy: number): number {
  const e = clamp01(energy);
  switch(role) {
    case 'core': return 12+5*e;
    case 'inner': return 17+6*e;
    case 'outer': return 22+8*e;
    case 'glare': return 26+14*e;
  }
}

export interface StellarOpticalSpriteORBVIS1R3 {
  readonly scale: {readonly x: number; set(x: number,y: number,z: number): unknown};
  readonly material: {opacity: number};
}
export interface StellarOpticalLayerORBVIS1R3 {
  readonly sprite: StellarOpticalSpriteORBVIS1R3;
  readonly role: StellarOpticalRoleORBVIS1R3;
  readonly baseDiameter: number;
  readonly baseOpacity: number;
}
export function bindStellarOpticalLayerORBVIS1R3(sprite: StellarOpticalSpriteORBVIS1R3,
  role: StellarOpticalRoleORBVIS1R3): StellarOpticalLayerORBVIS1R3 {
  return {sprite, role, baseDiameter:sprite.scale.x, baseOpacity:sprite.material.opacity};
}

/** Same existing additive sprites: no duplicate point, new material, light,
 * texture, depth bypass or per-frame allocation. Near optics are exact. */
export function applyStellarOpticalLayerORBVIS1R3(layer: StellarOpticalLayerORBVIS1R3,
  unitsPerPixel: number, pointWeight: number, energy: number, transmission: number,
  presentationScale = 1, pointFloorScale = 1, referencePointWeight = pointWeight): void {
  const baseDiameter = layer.baseDiameter*presentationScale;
  const weight = unitsPerPixel > 0 && Number.isFinite(unitsPerPixel) ? clamp01(pointWeight) : 0;
  if (weight === 0) {
    layer.sprite.scale.set(baseDiameter,baseDiameter,1);
    layer.sprite.material.opacity = layer.baseOpacity*clamp01(transmission);
    return;
  }
  const minimum = stellarPointTexturePixelsORBVIS1R3(layer.role,energy)*unitsPerPixel*pointFloorScale;
  const candidate = baseDiameter + Math.max(0,minimum-baseDiameter)*weight;
  // Shrinking a resolved disc can enter point mode. Its new floor must never
  // make the halo larger than the unmodified overview at the same camera.
  const legacyMinimum=stellarPointTexturePixelsORBVIS1R3(layer.role,energy)*unitsPerPixel;
  const legacyDiameter=layer.baseDiameter+Math.max(0,legacyMinimum-layer.baseDiameter)*clamp01(referencePointWeight);
  const diameter = Math.min(candidate,legacyDiameter);
  const floor = layer.role === 'core' ? .92*energy+.08 :
    layer.role === 'inner' ? .42*energy : layer.role === 'outer' ? .35*energy : .65*energy;
  const pointOpacity = Math.max(layer.baseOpacity*clamp01(energy),floor);
  const opacity = layer.baseOpacity+(pointOpacity-layer.baseOpacity)*weight;
  layer.sprite.scale.set(diameter,diameter,1);
  layer.sprite.material.opacity = opacity*clamp01(transmission);
}

// Area of a unit circular segment with height h. The small-cap expansion
// avoids subtracting nearly equal numbers for a huge occultor and tiny star.
function unitCircularCap(h: number): number {
  h = Math.max(0,Math.min(2,h));
  if (h < 1e-4) return (4*Math.SQRT2/3)*Math.pow(h,1.5)*(1-3*h/20);
  const x = 1-h;
  return Math.acos(x)-x*Math.sqrt(Math.max(0,h*(2-h)));
}

export interface StellarViewVectorORBVIS1R3 {readonly x:number; readonly y:number; readonly z:number;}
/** Visible fraction of the solid stellar disk from the camera, using angular
 * circles of the actual rendered spheres. GPU depth testing still handles
 * per-pixel silhouettes (rings, irregular objects, overlapping occultors).
 * The analytic correction prevents an enlarged flare outside the limb during
 * total occultation. No halo radius participates in the calculation. */
export function stellarSphereTransmissionORBVIS1R3(star: StellarViewVectorORBVIS1R3,
  starDistance: number, starRadius: number, body: StellarViewVectorORBVIS1R3,
  bodyRadius: number): number {
  if (!(starDistance > starRadius && starRadius > 0 && bodyRadius > 0)) return 1;
  const distance = Math.hypot(body.x,body.y,body.z);
  if (!(distance > bodyRadius && distance < starDistance)) return 1;
  const dot = star.x*body.x+star.y*body.y+star.z*body.z;
  if (dot <= 0) return 1;
  const s = Math.asin(Math.min(1,starRadius/starDistance));
  const b = Math.asin(Math.min(1,bodyRadius/distance));
  const separation = Math.atan2(Math.hypot(star.y*body.z-star.z*body.y,
    star.z*body.x-star.x*body.z,star.x*body.y-star.y*body.x),dot);
  if (separation >= s+b) return 1;
  if (b >= s+separation) return 0;
  if (s >= b+separation) return clamp01(1-(b/s)**2);
  // Partial overlap, normalized to the source radius for numerical stability.
  const r = b/s, d = separation/s;
  const delta = d-r;
  const sourceCapHeight = 1-(1+delta*(d+r))/(2*d);
  const occultorCapHeight = (1-delta*delta)/(2*d*r);
  const area = unitCircularCap(sourceCapHeight)+r*r*unitCircularCap(occultorCapHeight);
  return clamp01(1-area/Math.PI);
}
