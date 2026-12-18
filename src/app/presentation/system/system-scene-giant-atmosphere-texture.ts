import {
  type SystemSceneGiantAtmospherePresentationSnapshot,
} from './system-scene-giant-atmosphere-presentation';
import { createGasvisMorphologyHF2 } from './system-scene-giant-atmosphere-morphology-gasvis1-hf2';
import { refineGiantAtmosphereMultiresVISCATM1 } from './system-scene-giant-atmosphere-multires-viscatm1';

// GASVIS.1-HF1: the distant scene consumes this atlas directly at 256x128.
// VISCATM.1 only supports upsampling; a larger canonical atlas aborts scene
// initialization. The legacy refinement remains the default; HF3 native
// sampling is requested only by the bounded high-detail Worker path.
export const SYSTEM_SCENE_GIANT_ATMOSPHERE_TEXTURE_WIDTH = 256;
export const SYSTEM_SCENE_GIANT_ATMOSPHERE_TEXTURE_HEIGHT = 128;

export interface SystemSceneGiantAtmosphereTextureInput {
  readonly systemIdentity: string;
  readonly planetId: string;
  readonly atmosphere: SystemSceneGiantAtmospherePresentationSnapshot;
  readonly visualSeedUint32?: number;
  readonly width?: number;
  readonly height?: number;
  /** HF3: evaluate the canonical continuous pattern at the requested texels. */
  readonly nativeSamplingHF3?: boolean;
}

export interface SystemSceneGiantAtmosphereTextureData {
  readonly version: 1;
  readonly seedUint32: number;
  readonly width: number;
  readonly height: number;
  readonly albedoRgba: Uint8Array;
  readonly upperHazeRgba: Uint8Array | null;
}

interface Rgb {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

interface GiantPalette {
  readonly belt: Rgb;
  readonly zone: Rgb;
  readonly storm: Rgb;
  readonly haze: Rgb;
  readonly pole: Rgb;
}

/**
 * GASVIS.1 deterministic cloud-top texture for envelope-dominated planets.
 *
 * It consumes only the immutable presentation snapshot and stable visual
 * identity. Banding, vortices and haze are visual circulation proxies; no
 * pixel is promoted to atmospheric Ground Truth.
 */
export function systemSceneGiantAtmosphereTextureSeedV1(
  systemIdentity: string,
  planetId: string,
  regime: string,
): number {
  return hash32(
    `${systemIdentity}|${planetId}|${regime}|GENESIS-GASVIS.1-GIANT-ATMOSPHERE-V1`,
  );
}

function assertTextureDimension(value: number | undefined, fallback: number, label: string): number {
  const resolved = value ?? fallback;
  if (!Number.isInteger(resolved) || resolved < 8 || resolved > 2048) {
    throw new RangeError(`Giant atmosphere texture ${label} must be an integer between 8 and 2048.`);
  }
  return resolved;
}

export function buildSystemSceneGiantAtmosphereTextureV1(
  input: SystemSceneGiantAtmosphereTextureInput,
): SystemSceneGiantAtmosphereTextureData {
  if (input.systemIdentity.trim().length === 0) {
    throw new RangeError('systemIdentity must not be blank.');
  }
  if (input.planetId.trim().length === 0) {
    throw new RangeError('planetId must not be blank.');
  }
  if (input.atmosphere.source !== 'PHASE_19_20_DEEP_ENVELOPE') {
    throw new RangeError('GASVIS.1 requires the frozen deep-envelope presentation source.');
  }

  const seedUint32 =
    input.visualSeedUint32 ??
    systemSceneGiantAtmosphereTextureSeedV1(
      input.systemIdentity,
      input.planetId,
      input.atmosphere.regime,
    );
  const width = assertTextureDimension(input.width ?? (input.height === undefined ? undefined : input.height * 2), SYSTEM_SCENE_GIANT_ATMOSPHERE_TEXTURE_WIDTH, 'width');
  const height = assertTextureDimension(input.height, width / 2, 'height');
  if (width !== height * 2) throw new RangeError('GASVIS requires a 2:1 RGBA atlas.');
  if (width > SYSTEM_SCENE_GIANT_ATMOSPHERE_TEXTURE_WIDTH && !input.nativeSamplingHF3) {
    const base = buildSystemSceneGiantAtmosphereTextureV1({
      ...input,
      width: SYSTEM_SCENE_GIANT_ATMOSPHERE_TEXTURE_WIDTH,
      height: SYSTEM_SCENE_GIANT_ATMOSPHERE_TEXTURE_HEIGHT,
      visualSeedUint32: seedUint32,
    });
    return Object.freeze({
      ...base,
      width,
      height,
      albedoRgba: refineGiantAtmosphereMultiresVISCATM1(
        base.albedoRgba,
        base.width,
        base.height,
        width,
        seedUint32,
        input.atmosphere,
        'CLOUD_TOPS',
      ),
      upperHazeRgba: base.upperHazeRgba === null
        ? null
        : refineGiantAtmosphereMultiresVISCATM1(
          base.upperHazeRgba,
          base.width,
          base.height,
          width,
          seedUint32,
          input.atmosphere,
          'UPPER_HAZE',
        ),
    });
  }

  const albedoRgba = new Uint8Array(width * height * 4);
  const upperHazeRgba = input.atmosphere.presentationUpperHaze01 > 0.06
    ? new Uint8Array(width * height * 4)
    : null;
  const morphology = createGasvisMorphologyHF2(input.atmosphere, seedUint32);
  // Keep the 26 GASVIS.1 palette choices, their seed and physical modifiers.
  const palette = giantPalette(input.atmosphere, seedUint32);
  const thirdColor = distinctThirdColorHF2(palette);
  for (let y = 0; y < height; y++) {
    const v = (y + .5) / height;
    const polar = Math.abs(2*v-1);
    for (let x = 0; x < width - 1; x++) {
      const sample = morphology.sample(x/(width-1),v);
      let color = mixRgb(palette.belt,palette.zone,sample.tone);
      color = mixRgb(color,thirdColor,sample.third);
      color = mixRgb(color,palette.storm,sample.storm);
      color = mixRgb(color,palette.haze,sample.cloud);
      // Polar veil is subtle in smooth families, not a second cloud pattern.
      const pole = Math.pow(polar,4)*input.atmosphere.presentationPolarHaze01*
        (morphology.family==='SMOOTH'?.025:.12);
      color = mixRgb(color,palette.pole,pole);
      const i=4*(y*width+x);
      albedoRgba[i]=toByte(color.r+sample.brightness);
      albedoRgba[i+1]=toByte(color.g+sample.brightness);
      albedoRgba[i+2]=toByte(color.b+sample.brightness);
      albedoRgba[i+3]=255;
      if(upperHazeRgba!==null){
        upperHazeRgba[i]=toByte(palette.haze.r);
        upperHazeRgba[i+1]=toByte(palette.haze.g);
        upperHazeRgba[i+2]=toByte(palette.haze.b);
        upperHazeRgba[i+3]=toByte(255*input.atmosphere.presentationUpperHaze01*
          (.12+.08*polar*polar+.12*sample.cloud+.05*sample.storm));
      }
    }
    const start=4*y*width, end=start+4*(width-1);
    albedoRgba.set(albedoRgba.subarray(start,start+4),end);
    upperHazeRgba?.set(upperHazeRgba.subarray(start,start+4),end);
  }

  return Object.freeze({
    version: 1 as const,
    seedUint32,
    width,
    height,
    albedoRgba,
    upperHazeRgba,
  });
}

// A third region must actually read as a third colour. Keep the existing
// palette and choose its most distinct material tone (or a derived tint).
function distinctThirdColorHF2(palette:GiantPalette):Rgb {
  const first=mixRgb(palette.belt,palette.zone,.10);
  const second=mixRgb(palette.belt,palette.zone,.90);
  const luminance=(c:Rgb)=>.2126*c.r+.7152*c.g+.0722*c.b;
  const candidates=[palette.storm,palette.haze,palette.pole,
    mixRgb(palette.haze,rgb(250,248,240),.65),mixRgb(palette.belt,rgb(16,22,32),.55)];
  const distance=(a:Rgb,b:Rgb)=>Math.hypot(a.r-b.r,a.g-b.g,a.b-b.b)+Math.abs(luminance(a)-luminance(b))*.8;
  let best=candidates[0]!,score=-1;
  for(const candidate of candidates){
    const value=Math.min(distance(candidate,first),distance(candidate,second));
    if(value>score){best=candidate;score=value;}
  }
  return best;
}

// Preserve the original GASVIS.1 colour modifiers independently from morphology.
function legacyPaletteDrift(atmosphere:SystemSceneGiantAtmospherePresentationSnapshot,seed:number):number {
  const values=atmosphere.regime==='ICE_GIANT'?[.16,.12,.36,.24,.20,.16]:
    atmosphere.regime==='MINI_NEPTUNE'?[.12,.44,.20,.18,.26,.10]:[.18,.14,.52,.10,.18,.22,.44,.12,.18];
  return values[Math.min(values.length-1,Math.floor(seedUnit(seed,411)*values.length))]!;
}

function giantPalette(
  atmosphere: SystemSceneGiantAtmospherePresentationSnapshot,
  seed: number,
): GiantPalette {
  const methane = atmosphere.presentationMethaneBlueing01;
  const warm = atmosphere.presentationWarmChromophore01;
  const drift = legacyPaletteDrift(atmosphere,seed);
  const variant = seedUnit(seed, 3);

  if (atmosphere.regime === 'ICE_GIANT') {
    const families = [
      { belt: rgb(28, 95, 145), zone: rgb(125, 200, 233), storm: rgb(228, 244, 248), haze: rgb(186, 226, 235), pole: rgb(156, 214, 229) },
      { belt: rgb(25, 116, 133), zone: rgb(134, 212, 211), storm: rgb(228, 246, 241), haze: rgb(188, 229, 221), pole: rgb(164, 216, 212) },
      { belt: rgb(42, 91, 156), zone: rgb(148, 186, 227), storm: rgb(232, 238, 248), haze: rgb(198, 214, 237), pole: rgb(176, 200, 230) },
      { belt: rgb(56, 122, 170), zone: rgb(183, 224, 237), storm: rgb(240, 248, 249), haze: rgb(212, 235, 238), pole: rgb(194, 229, 234) },
      { belt: rgb(62, 114, 101), zone: rgb(156, 211, 188), storm: rgb(232, 244, 228), haze: rgb(198, 226, 208), pole: rgb(175, 214, 198) },
      { belt: rgb(88, 96, 156), zone: rgb(178, 184, 230), storm: rgb(239, 238, 248), haze: rgb(214, 213, 237), pole: rgb(198, 200, 232) },
      { belt: rgb(48, 118, 132), zone: rgb(168, 213, 198), storm: rgb(235, 246, 235), haze: rgb(205, 229, 214), pole: rgb(188, 221, 206) },
      { belt: rgb(70, 126, 181), zone: rgb(188, 221, 240), storm: rgb(244, 249, 250), haze: rgb(220, 237, 241), pole: rgb(205, 231, 238) },
    ] as const;
    const selected = families[Math.min(families.length - 1, Math.floor(variant * families.length))]!;
    const blueTarget = rgb(33, 112, 195);
    const greenTarget = rgb(64, 156, 130);
    const violetTarget = rgb(108, 112, 186);
    const driftTarget = drift > 0.34 ? (drift > 0.46 ? violetTarget : greenTarget) : blueTarget;
    return {
      belt: mixRgb(selected.belt, driftTarget, drift * 0.44 + methane * 0.16),
      zone: mixRgb(selected.zone, mixRgb(rgb(152, 208, 240), rgb(186, 216, 224), drift * 0.5), methane * 0.24),
      storm: mixRgb(selected.storm, rgb(232, 247, 241), drift * 0.20),
      haze: mixRgb(selected.haze, rgb(223, 236, 241), drift * 0.18),
      pole: mixRgb(selected.pole, rgb(225, 241, 242), atmosphere.presentationPolarHaze01 * 0.42),
    };
  }

  if (atmosphere.regime === 'MINI_NEPTUNE') {
    const families = [
      { belt: rgb(31, 102, 126), zone: rgb(114, 193, 197), storm: rgb(220, 238, 225), haze: rgb(177, 219, 212), pole: rgb(151, 207, 205) },
      { belt: rgb(49, 88, 141), zone: rgb(138, 176, 214), storm: rgb(229, 236, 244), haze: rgb(191, 212, 228), pole: rgb(171, 201, 223) },
      { belt: rgb(44, 113, 96), zone: rgb(138, 199, 173), storm: rgb(227, 239, 216), haze: rgb(191, 221, 199), pole: rgb(168, 210, 191) },
      { belt: rgb(76, 92, 125), zone: rgb(160, 183, 208), storm: rgb(235, 240, 240), haze: rgb(208, 217, 224), pole: rgb(190, 205, 219) },
      { belt: rgb(96, 77, 139), zone: rgb(191, 173, 220), storm: rgb(243, 235, 246), haze: rgb(220, 207, 229), pole: rgb(207, 198, 223) },
      { belt: rgb(110, 93, 62), zone: rgb(205, 185, 125), storm: rgb(238, 223, 186), haze: rgb(219, 206, 169), pole: rgb(206, 199, 168) },
      { belt: rgb(83, 121, 67), zone: rgb(182, 213, 140), storm: rgb(232, 244, 214), haze: rgb(203, 226, 178), pole: rgb(194, 215, 172) },
      { belt: rgb(132, 69, 85), zone: rgb(224, 158, 177), storm: rgb(245, 226, 233), haze: rgb(229, 199, 208), pole: rgb(218, 188, 199) },
    ] as const;
    const selected = families[Math.min(families.length - 1, Math.floor(variant * families.length))]!;
    return {
      belt: mixRgb(selected.belt, rgb(33, 104, 160), methane * 0.22),
      zone: mixRgb(selected.zone, rgb(155, 205, 222), methane * 0.16),
      storm: mixRgb(selected.storm, rgb(244, 242, 232), drift * 0.10),
      haze: selected.haze,
      pole: selected.pole,
    };
  }

  const families = [
    { belt: rgb(116, 71, 44), zone: rgb(231, 197, 149), storm: rgb(203, 91, 51), haze: rgb(235, 216, 183), pole: rgb(207, 190, 165) },
    { belt: rgb(128, 92, 39), zone: rgb(239, 213, 148), storm: rgb(188, 117, 55), haze: rgb(239, 224, 181), pole: rgb(217, 203, 167) },
    { belt: rgb(136, 65, 48), zone: rgb(229, 170, 137), storm: rgb(181, 72, 57), haze: rgb(231, 199, 180), pole: rgb(206, 173, 164) },
    { belt: rgb(92, 94, 91), zone: rgb(211, 205, 184), storm: rgb(164, 116, 89), haze: rgb(220, 219, 205), pole: rgb(195, 199, 194) },
    { belt: rgb(73, 104, 66), zone: rgb(182, 208, 141), storm: rgb(142, 174, 88), haze: rgb(208, 226, 177), pole: rgb(190, 209, 171) },
    { belt: rgb(92, 78, 128), zone: rgb(198, 178, 221), storm: rgb(160, 123, 194), haze: rgb(222, 208, 237), pole: rgb(208, 195, 225) },
    { belt: rgb(110, 54, 66), zone: rgb(221, 148, 169), storm: rgb(183, 79, 110), haze: rgb(230, 194, 205), pole: rgb(217, 181, 193) },
    { belt: rgb(118, 94, 38), zone: rgb(232, 214, 105), storm: rgb(192, 150, 50), haze: rgb(240, 231, 176), pole: rgb(219, 214, 164) },
    { belt: rgb(62, 89, 126), zone: rgb(163, 194, 221), storm: rgb(109, 145, 190), haze: rgb(201, 220, 232), pole: rgb(189, 207, 224) },
    { belt: rgb(81, 115, 116), zone: rgb(170, 215, 212), storm: rgb(111, 173, 164), haze: rgb(204, 231, 225), pole: rgb(192, 219, 215) },
  ] as const;
  const selected = families[Math.min(families.length - 1, Math.floor(variant * families.length))]!;
  const warmTarget = rgb(157, 78, 45);
  const coolTarget = rgb(75, 111, 126);
  return {
    belt: mixRgb(mixRgb(selected.belt, warmTarget, warm * 0.22), coolTarget, methane * 0.22),
    zone: mixRgb(selected.zone, rgb(184, 210, 211), methane * 0.16),
    storm: mixRgb(selected.storm, rgb(237, 186, 122), 1 - warm * 0.58),
    haze: mixRgb(selected.haze, rgb(201, 220, 220), methane * 0.18),
    pole: mixRgb(selected.pole, rgb(218, 224, 216), atmosphere.presentationPolarHaze01 * 0.28),
  };
}

function seedUnit(seed: number, salt: number): number {
  let hash = seed ^ Math.imul(salt, 0x9e3779b9);
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return (hash >>> 0) / 0xffffffff;
}

function hash32(key: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < key.length; index += 1) {
    hash ^= key.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function rgb(r: number, g: number, b: number): Rgb {
  return { r, g, b };
}

function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  const amount = clamp01(t);
  return rgb(
    lerp(a.r, b.r, amount),
    lerp(a.g, b.g, amount),
    lerp(a.b, b.b, amount),
  );
}

function toByte(value: number): number {
  return Math.round(Math.max(0, Math.min(255, value)));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}
