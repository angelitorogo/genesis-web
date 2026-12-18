/** STARVIS.SURF.2: shared visual-only authority, no Angular or mutable scene state. */
import type {StarvisFamily} from './system-scene-star-visual-profile-starvis1';
import {stellarPresentationColorSTARVIS2R1,stellarOpticsSTARVIS2R1} from './system-scene-stellar-calibration-starvis2r1';
import {stellarGlowSTARVIS2R2} from './system-scene-stellar-calibration-starvis2r2';
import {stellarGlareFloorSTARVIS2R4} from './system-scene-starvis2r4-contract';
export interface StellarVisualIdentitySURF2 {
  readonly id:string; readonly label:string; readonly colorHex:string;
  readonly radiusScene:number; readonly opticalRadiusScene?:number;
  readonly lightIntensity:number; readonly starvisFamily?:StarvisFamily;
  readonly starvisOpticalScale?:number; readonly starvisGlareScale?:number;
  readonly starvisOpticalBudgetScene?:number; readonly sourceEffectiveTemperatureKelvin?:number;
}
/** Project only presentation inputs. Historical previews lacking this metadata
 * and compact laboratory graphs retain their existing specialized path. */
export function stellarVisualIdentitySURF2(star:Partial<StellarVisualIdentitySURF2>&{readonly compactHostKind?:unknown}):StellarVisualIdentitySURF2|undefined {
  if(star.compactHostKind!==undefined || typeof star.id!=='string' || typeof star.label!=='string' ||
    typeof star.colorHex!=='string' || !Number.isFinite(star.radiusScene) || !(star.radiusScene!>0) ||
    !Number.isFinite(star.lightIntensity))return undefined;
  return Object.freeze({id:star.id,label:star.label,colorHex:star.colorHex,radiusScene:star.radiusScene!,
    lightIntensity:star.lightIntensity!,opticalRadiusScene:star.opticalRadiusScene,starvisFamily:star.starvisFamily,
    starvisOpticalScale:star.starvisOpticalScale,starvisGlareScale:star.starvisGlareScale,
    starvisOpticalBudgetScene:star.starvisOpticalBudgetScene,sourceEffectiveTemperatureKelvin:star.sourceEffectiveTemperatureKelvin});
}
const clamp01=(v:number)=>Math.min(1,Math.max(0,v));
export function parseDisplayHexColor(
  colorHex:
    string,
): {
  readonly red:
    number;

  readonly green:
    number;

  readonly blue:
    number;
} {

  const normalized =
    colorHex.startsWith(
      '#',
    )
      ? colorHex.slice(
          1,
        )
      : colorHex;

  if (
    normalized.length !==
      6
  ) {
    return Object.freeze({
      red: 255,
      green: 255,
      blue: 255,
    });
  }

  const value =
    Number.parseInt(
      normalized,
      16,
    );

  if (
    !Number.isFinite(
      value,
    )
  ) {
    return Object.freeze({
      red: 255,
      green: 255,
      blue: 255,
    });
  }

  return Object.freeze({
    red:
      value >>
        16 &
      0xff,
    green:
      value >>
        8 &
      0xff,
    blue:
      value &
      0xff,
  });
}


interface StellarOpticalProfile {
  readonly energy01:
    number;

  readonly coronaDiameterScale:
    number;

  readonly bloomDiameterScale:
    number;

  readonly aureoleDiameterScale:
    number;

  readonly glareDiameterScale:
    number;

  readonly coronaOpacity:
    number;

  readonly bloomOpacity:
    number;

  readonly aureoleOpacity:
    number;

  readonly glareOpacity:
    number;
}

function stellarOpticalProfile(
  star:
    StellarVisualIdentitySURF2,
): StellarOpticalProfile {

  const rgb =
    parseDisplayHexColor(
      star.colorHex,
    );

  const luminance =
    (
      0.2126 *
        rgb.red +
      0.7152 *
        rgb.green +
      0.0722 *
        rgb.blue
    ) /
    255;

  const blueBias =
    clamp01(
      0.5 +
      (
        rgb.blue -
        rgb.red
      ) /
        510,
    );

  const opticalRadiusScene =
    star.opticalRadiusScene ??
    star.radiusScene;

  const sizeEnergy =
    clamp01(
      (
        opticalRadiusScene -
        0.16
      ) /
      (
        0.46 -
        0.16
      ),
    );

  const massEnergy =
    clamp01(
      (
        star.lightIntensity -
        1.2
      ) /
      (
        3.4 -
        1.2
      ),
    );

  const energy01 =
    clamp01(
      0.14 +
      0.24 *
        luminance +
      0.18 *
        blueBias +
      0.20 *
        sizeEnergy +
      0.24 *
        massEnergy,
    );

  return Object.freeze({
    energy01,
    coronaDiameterScale:
      2 *
      (
        4.9 +
        3.9 *
          energy01
      ),
    bloomDiameterScale:
      2 *
      (
        3.05 +
        2.05 *
          energy01
      ),
    aureoleDiameterScale:
      2 *
      (
        1.95 +
        1.05 *
          energy01
      ),
    glareDiameterScale:
      2 *
      (
        9.2 +
        8.6 *
          energy01
      ),
    coronaOpacity:
      0.16 +
      0.16 *
        energy01,
    bloomOpacity:
      0.30 +
      0.26 *
        energy01,
    aureoleOpacity:
      0.36 +
      0.28 *
        energy01,
    glareOpacity:
      0.58 +
      0.22 *
        energy01,
  });
}


export function stellarCanonicalOpticsSURF2(star:StellarVisualIdentitySURF2){
    const opticalRadiusScene =
      star.opticalRadiusScene ?? star.radiusScene;
    const optics =
      stellarOpticalProfile(
        star,
      );
    const visualColor = stellarPresentationColorSTARVIS2R1(star.colorHex,
      star.starvisFamily,star.sourceEffectiveTemperatureKelvin);
    const upgradedOptics = stellarOpticsSTARVIS2R1(star.starvisFamily);
    const r2Optics = stellarGlowSTARVIS2R2(star.starvisFamily);
    const r4Optics = stellarGlareFloorSTARVIS2R4(star.starvisFamily);
    const starvisOpticalScale = Math.max(star.starvisOpticalScale ?? 1,
      star.starvisFamily==='BROWN_DWARF'?0.70:star.starvisFamily==='WHITE_DWARF'?0.75:0.78);
    const starvisGlareScale = Math.max(0.85,star.starvisGlareScale ?? 1);
    // STARVIS.2R2: orbital safety acts on the photosphere, never on artwork.
    // The previous cap could hide the entire halo INSIDE a large RGB/AGB
    // photosphere whenever the host had a nearby planet. Keep a restrained
    // optical skirt around the solid disc; it is additive, not collision mass.
    const starvisDiameter = (scale: number): number => {
      const desired = opticalRadiusScene * scale * starvisOpticalScale *
        upgradedOptics.diameterMultiplier * r2Optics.diameterMultiplier;
      const giantVisual = star.starvisFamily === 'RGB' || star.starvisFamily === 'AGB' ||
        star.starvisFamily === 'SUPERGIANT';
      const visualMinimum = star.radiusScene * Math.max(
        giantVisual ? 4.35 : 3.1, r4Optics.minimumDiameterToRadius);
      const opticalBudget = star.starvisOpticalBudgetScene === undefined
        ? Number.POSITIVE_INFINITY
        : Math.max(visualMinimum, star.starvisOpticalBudgetScene * 2);
      return Math.max(visualMinimum, Math.min(desired, opticalBudget));
    };



    const glareScale = Math.max(0.72, starvisGlareScale);
    return Object.freeze({visualColor,energy01:optics.energy01,
      coronaDiameter:starvisDiameter(optics.coronaDiameterScale),
      bloomDiameter:starvisDiameter(optics.bloomDiameterScale),
      aureoleDiameter:starvisDiameter(optics.aureoleDiameterScale),
      glareDiameter:starvisDiameter(optics.glareDiameterScale)*glareScale,
      coronaOpacity:Math.max(upgradedOptics.minCoronaOpacity,r2Optics.minimumCoronaOpacity,r4Optics.coronaOpacity,
        optics.coronaOpacity*(star.starvisFamily==='BROWN_DWARF'?0.58:star.starvisFamily==='WHITE_DWARF'?0.78:star.starvisFamily==='M'?0.92:1)),
      bloomOpacity:Math.max(upgradedOptics.minBloomOpacity,r2Optics.minimumBloomOpacity,r4Optics.bloomOpacity,
        optics.bloomOpacity*(star.starvisFamily==='BROWN_DWARF'?0.62:star.starvisFamily==='WHITE_DWARF'?0.82:1)),
      aureoleOpacity:Math.max(0.34,optics.aureoleOpacity),
      glareOpacity:Math.max(upgradedOptics.minGlareOpacity,r2Optics.minimumGlareOpacity,r4Optics.glareOpacity,optics.glareOpacity*glareScale),
    });
}
