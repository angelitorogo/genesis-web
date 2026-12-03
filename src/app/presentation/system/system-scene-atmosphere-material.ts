import * as THREE from 'three';
import { installEclipseStandardR8, installEclipseAtmosphereR8, type EclipseBindingR8 } from './system-scene-eclipse-binding-orbvis1r8';

import {
  type SystemSceneAtmosphereOpticsV1,
} from './system-scene-atmosphere-optics';

export interface SystemSceneDayNightMaterialProfileV1 {
  readonly version: 1;
  readonly terminatorSoftness01: number;
  readonly nightFloor01: number;
  readonly twilightGlow01: number;
  readonly atmospherePresent: boolean;
  readonly dayTintHex: string;
  readonly nightTintHex: string;
  /** Renderer-only stronger host tint for multi-layer giant cloud decks. */
  readonly stellarColorBlend01?: number;
}

export interface SystemScenePlanetLightBindingV1 {
  /** Opt-in only for scientific ORBVIS multiple systems, never COLSURF. */
  readonly physicalDirectORBVIS1R7?: boolean;
  readonly eclipseORBVIS1R8?: EclipseBindingR8;
  readonly reflectiveRingEmissionR8?: boolean;
  /** HF2: opt in only for transparent planetary cloud/haze decks. */
  readonly planetOpticalLayerHF2?: boolean;
  readonly lightDirectionsView: readonly [
    THREE.Vector3,
    THREE.Vector3,
    THREE.Vector3,
  ];
  readonly lightWeightsView: THREE.Vector3;
  /** STARVIS.2R3: color of each ranked visible illuminator, in linear RGB. */
  readonly lightColorsView?: readonly [THREE.Color, THREE.Color, THREE.Color];
  /** Direction and active flag of each stellar orbital host, independent of flux rank. */
  readonly orbitalHomeDirectionsView?: readonly [THREE.Vector3, THREE.Vector3];
  readonly orbitalHomeFlagsView?: THREE.Vector2;
}

export const SYSTEM_SCENE_DAY_NIGHT_MATERIAL_VERSION =
  1 as const;

const GLSL_COMMON_MARKER =
  '#include <common>';
const GLSL_OPAQUE_MARKER =
  '#include <opaque_fragment>';
const GLSL_DEFAULT_NORMAL_VERTEX_MARKER =
  '#include <defaultnormal_vertex>';


export function buildSystemSceneDayNightMaterialProfileV1(
  optics: SystemSceneAtmosphereOpticsV1,
): SystemSceneDayNightMaterialProfileV1 {
  if (optics.version !== 1) {
    throw new RangeError(
      `Unsupported atmosphere optics version: ${optics.version}.`,
    );
  }

  return Object.freeze({
    version: SYSTEM_SCENE_DAY_NIGHT_MATERIAL_VERSION,
    terminatorSoftness01: optics.presentationTerminatorSoftness01,
    nightFloor01: optics.presentationNightFloor01,
    twilightGlow01: optics.presentationTwilightGlow01,
    atmospherePresent: optics.atmospherePresent,
    dayTintHex: optics.presentationDayTintHex,
    nightTintHex: optics.presentationNightTintHex,
  });
}

/**
 * Point-25.6 composes with the point-25.5 GLSL hook. The standard Three.js
 * lighting remains authoritative for rendered illumination; this patch only
 * suppresses ambient light on the night side and softens the visible terminator
 * according to the bounded atmosphere presentation profile.
 */
export function installSystemSceneDayNightMaterialV1(
  material: THREE.MeshStandardMaterial,
  profile: SystemSceneDayNightMaterialProfileV1,
  binding: SystemScenePlanetLightBindingV1,
  nightLightsTexture: THREE.DataTexture | null = null,
): void {
  validateProfile(profile);

  const upstreamOnBeforeCompile =
    material.onBeforeCompile;
  const upstreamProgramKey =
    material.customProgramCacheKey();
  const dayTint =
    new THREE.Color(profile.dayTintHex);
  const nightTint =
    new THREE.Color(profile.nightTintHex);

  material.onBeforeCompile =
    (shader, renderer) => {
      upstreamOnBeforeCompile.call(
        material,
        shader,
        renderer,
      );

      shader.uniforms['uGenesisLightDirectionsView'] = {
        value: binding.lightDirectionsView,
      };
      shader.uniforms['uGenesisLightWeights'] = {
        value: binding.lightWeightsView,
      };
      shader.uniforms['uGenesisLightColors'] = {
        value: binding.lightColorsView ?? [new THREE.Color(1,1,1), new THREE.Color(1,1,1), new THREE.Color(1,1,1)],
      };
      shader.uniforms['uGenesisTerminatorSoftness'] = {
        value: profile.terminatorSoftness01,
      };
      shader.uniforms['uGenesisNightFloor'] = {
        value: profile.nightFloor01,
      };
      shader.uniforms['uGenesisTwilightGlow'] = {
        value: profile.twilightGlow01,
      };
      shader.uniforms['uGenesisAtmospherePresent'] = {
        value: profile.atmospherePresent ? 1 : 0,
      };
      shader.uniforms['uGenesisHostColorBlend'] = {
        value: Math.min(1, Math.max(0, profile.stellarColorBlend01 ?? 0.55)),
      };
      shader.uniforms['uGenesisAtmosphereDayTint'] = {
        value: dayTint,
      };
      shader.uniforms['uGenesisAtmosphereNightTint'] = {
        value: nightTint,
      };

      if (nightLightsTexture !== null) {
        shader.uniforms['uGenesisCivilizationLights'] = {
          value: nightLightsTexture,
        };
        shader.uniforms['uGenesisOrbitalHomeDirectionsView'] = {
          value: binding.orbitalHomeDirectionsView ?? [
            new THREE.Vector3(1, 0, 0),
            new THREE.Vector3(1, 0, 0),
          ],
        };
        shader.uniforms['uGenesisOrbitalHomeFlags'] = {
          value: binding.orbitalHomeFlagsView ?? new THREE.Vector2(0, 0),
        };
      }
      // StandardMaterial interpolates the unperturbed geometry normal before
      // normal_fragment_maps changes `normal` for local surface relief.
      // Unit tests may supply fragment-only shader doubles; real Three.js
      // standard shaders always include the vertex-stage normal chunk.
      if (typeof shader.vertexShader === 'string') {
        shader.vertexShader = patchSystemSceneDayNightVertexShaderVISSURF6(
          shader.vertexShader,
        );
      }
      shader.fragmentShader =
        patchSystemSceneDayNightFragmentShaderV1(
          shader.fragmentShader,
          nightLightsTexture !== null,
        );
      if (binding.physicalDirectORBVIS1R7) {
        shader.fragmentShader = patchOrbvis1r7DirectLighting(shader.fragmentShader,
          THREE.ShaderChunk.lights_fragment_begin);
      }
    };

  material.customProgramCacheKey =
    () =>
      `${upstreamProgramKey}|GENESIS-25.6-DAY-NIGHT-V1-${profile.atmospherePresent ? 'ATM' : 'VAC'}-${nightLightsTexture === null ? 'NO-CIV' : 'CIV-LIGHTS-V1'}|GEOM-NORMAL-VISSURF6${binding.physicalDirectORBVIS1R7 ? "|ORBVIS1R7-PBR" : ""}`;

  if (binding.eclipseORBVIS1R8) installEclipseStandardR8(material,binding.eclipseORBVIS1R8,!!binding.physicalDirectORBVIS1R7,!!binding.reflectiveRingEmissionR8,!!binding.planetOpticalLayerHF2);

  material.userData['genesisDayNightPipeline'] =
    Object.freeze({
      version: SYSTEM_SCENE_DAY_NIGHT_MATERIAL_VERSION,
      pipeline: 'GLSL_WEBGL2_DAY_NIGHT_V1',
      atmospherePresent: profile.atmospherePresent,
    });

  material.needsUpdate = true;
}

/** Preserve geometric view-space normals for planet-scale day/night masks. */
export function patchSystemSceneDayNightVertexShaderVISSURF6(
  vertexShader: string,
): string {
  if (!vertexShader.includes(GLSL_COMMON_MARKER) ||
      !vertexShader.includes(GLSL_DEFAULT_NORMAL_VERTEX_MARKER)) {
    throw new RangeError(
      'VISSURF.6 requires Three.js standard <common> and <defaultnormal_vertex> vertex chunks.',
    );
  }
  return vertexShader
    .replace(GLSL_COMMON_MARKER,
      `${GLSL_COMMON_MARKER}\nvarying vec3 vGenesisGeometricNormalView;`)
    .replace(GLSL_DEFAULT_NORMAL_VERTEX_MARKER,
      `${GLSL_DEFAULT_NORMAL_VERTEX_MARKER}\nvGenesisGeometricNormalView = normalize(transformedNormal);`);
}

export function patchSystemSceneDayNightFragmentShaderV1(
  fragmentShader: string,
  civilizationLights = false,
): string {
  if (
    !fragmentShader.includes(GLSL_COMMON_MARKER) ||
    !fragmentShader.includes(GLSL_OPAQUE_MARKER)
  ) {
    throw new RangeError(
      'Point-25.6 day/night GLSL patch requires Three.js standard <common> and <opaque_fragment> chunks.',
    );
  }

  const withUniforms =
    fragmentShader.replace(
      GLSL_COMMON_MARKER,
      `${GLSL_COMMON_MARKER}${civilizationLights ? '\nuniform sampler2D uGenesisCivilizationLights;\nuniform vec3 uGenesisOrbitalHomeDirectionsView[2];\nuniform vec2 uGenesisOrbitalHomeFlags;' : ''}\nvarying vec3 vGenesisGeometricNormalView;\nuniform vec3 uGenesisLightDirectionsView[3];\nuniform vec3 uGenesisLightWeights;\nuniform vec3 uGenesisLightColors[3];\nuniform float uGenesisTerminatorSoftness;\nuniform float uGenesisHostColorBlend;\nuniform float uGenesisNightFloor;\nuniform float uGenesisTwilightGlow;\nuniform float uGenesisAtmospherePresent;\nuniform vec3 uGenesisAtmosphereDayTint;\nuniform vec3 uGenesisAtmosphereNightTint;`,
    );

  return withUniforms.replace(
    GLSL_OPAQUE_MARKER,
    `vec3 genesisGeometricNormal = normalize(vGenesisGeometricNormalView);\n#ifdef DOUBLE_SIDED\ngenesisGeometricNormal *= gl_FrontFacing ? 1.0 : -1.0;\n#endif\nfloat genesisTerminatorWidth = max(0.008, uGenesisTerminatorSoftness);\nfloat genesisWeight0 = max(uGenesisLightWeights.x, 0.0);\nfloat genesisWeight1 = max(uGenesisLightWeights.y, 0.0);\nfloat genesisWeight2 = max(uGenesisLightWeights.z, 0.0);\nfloat genesisDayFactor0 = smoothstep(-genesisTerminatorWidth, genesisTerminatorWidth, dot(genesisGeometricNormal, normalize(uGenesisLightDirectionsView[0])));\nfloat genesisDayFactor1 = smoothstep(-genesisTerminatorWidth, genesisTerminatorWidth, dot(genesisGeometricNormal, normalize(uGenesisLightDirectionsView[1])));\nfloat genesisDayFactor2 = smoothstep(-genesisTerminatorWidth, genesisTerminatorWidth, dot(genesisGeometricNormal, normalize(uGenesisLightDirectionsView[2])));\nfloat genesisWeightedDay0 = genesisDayFactor0 * genesisWeight0;
float genesisWeightedDay1 = genesisDayFactor1 * genesisWeight1;
float genesisWeightedDay2 = genesisDayFactor2 * genesisWeight2;
float genesisDayFactor = clamp(genesisWeightedDay0 + genesisWeightedDay1 + genesisWeightedDay2, 0.0, 1.0);
float genesisNightVisibility = mix(uGenesisNightFloor, 1.0, genesisDayFactor);
vec3 genesisNightTint = mix(vec3(1.0), uGenesisAtmosphereNightTint, 0.12 * (1.0 - genesisDayFactor));
// STARVIS.2R3: display tint belongs to actual ranked stellar illuminators.
// Only the lit hemisphere is chromatically adjusted; the scientific irradiance
// and retained atmosphere do not change. The weighting retains the correct
// emitter in binary/triple and compact-host scenes.
vec3 genesisHostLightColor = (
  uGenesisLightColors[0] * genesisWeightedDay0 +
  uGenesisLightColors[1] * genesisWeightedDay1 +
  uGenesisLightColors[2] * genesisWeightedDay2) / max(0.0001,
    genesisWeightedDay0 + genesisWeightedDay1 + genesisWeightedDay2);
vec3 genesisStellarTint = mix(vec3(1.0), genesisHostLightColor, uGenesisHostColorBlend);
outgoingLight *= genesisNightVisibility * genesisNightTint * genesisStellarTint;
${civilizationLights ? `// VISCIV.6d: native orbital home star(s), NOT the brightest star.
// S-type worlds have one home star; circumbinary P-type worlds have two.
// Any direct home-star illumination switches off the local urban network.
float genesisHomeDay0 = smoothstep(-genesisTerminatorWidth, genesisTerminatorWidth,
  dot(genesisGeometricNormal, normalize(uGenesisOrbitalHomeDirectionsView[0]))) * uGenesisOrbitalHomeFlags.x;
float genesisHomeDay1 = smoothstep(-genesisTerminatorWidth, genesisTerminatorWidth,
  dot(genesisGeometricNormal, normalize(uGenesisOrbitalHomeDirectionsView[1]))) * uGenesisOrbitalHomeFlags.y;
float genesisHomeDayFactor = max(genesisHomeDay0, genesisHomeDay1);
float genesisHomeDarkness = 1.0 - smoothstep(0.46, 0.54, genesisHomeDayFactor);
// All active stars still determine whether the world is in deep night.
float genesisDeepNight = 1.0 - smoothstep(0.05, 0.16, genesisDayFactor);
// Starlight from a FOREIGN star remains dim urban glow, regardless of rank.
float genesisForeignStarPenumbra = smoothstep(0.08, 0.22, genesisDayFactor);
float genesisPartialUrbanLight = 0.22 * genesisForeignStarPenumbra * (1.0 - genesisDeepNight);
float genesisUrbanVisibility = clamp(
  (genesisDeepNight + genesisPartialUrbanLight) * genesisHomeDarkness,
  0.0, 1.0);
vec3 genesisUrbanEmission = texture2D(uGenesisCivilizationLights, vMapUv).rgb;
outgoingLight += genesisUrbanEmission * genesisUrbanVisibility * 2.30;` : ''}
float genesisTwilight0 = exp(-abs(dot(genesisGeometricNormal, normalize(uGenesisLightDirectionsView[0]))) / max(0.02, genesisTerminatorWidth * 1.35));\nfloat genesisTwilight1 = exp(-abs(dot(genesisGeometricNormal, normalize(uGenesisLightDirectionsView[1]))) / max(0.02, genesisTerminatorWidth * 1.35));\nfloat genesisTwilight2 = exp(-abs(dot(genesisGeometricNormal, normalize(uGenesisLightDirectionsView[2]))) / max(0.02, genesisTerminatorWidth * 1.35));\nfloat genesisTwilightBand = clamp(genesisTwilight0 * genesisWeight0 + genesisTwilight1 * genesisWeight1 + genesisTwilight2 * genesisWeight2, 0.0, 1.0);\nfloat genesisTwilightEnergy = genesisTwilightBand * uGenesisTwilightGlow * uGenesisAtmospherePresent * 0.070 * (0.40 + 0.60 * genesisDayFactor);\noutgoingLight += uGenesisAtmosphereDayTint * genesisTwilightEnergy;\n${GLSL_OPAQUE_MARKER}`,
  );
}

/** Creates the subtle limb/twilight shell; null means a genuine vacuum. */
export function createSystemSceneAtmosphereShellMaterialV1(
  optics: SystemSceneAtmosphereOpticsV1,
  binding: SystemScenePlanetLightBindingV1,
): THREE.ShaderMaterial | null {
  if (!optics.atmospherePresent) {
    return null;
  }

  const material =
    new THREE.ShaderMaterial({
      uniforms: {
        uGenesisLightDirectionsView: {
          value: binding.lightDirectionsView,
        },
        uGenesisLightWeights: {
          value: binding.lightWeightsView,
        },
        uGenesisLightColors: {
          value: binding.lightColorsView ?? [new THREE.Color(1,1,1), new THREE.Color(1,1,1), new THREE.Color(1,1,1)],
        },
        uGenesisDayTint: {
          value: new THREE.Color(optics.presentationDayTintHex),
        },
        uGenesisNightTint: {
          value: new THREE.Color(optics.presentationNightTintHex),
        },
        uGenesisRimStrength: {
          value: optics.presentationRimStrength01,
        },
        uGenesisFrontHaze: {
          value: optics.presentationFrontHaze01,
        },
        // 1b: cloud decks are already an optical layer. Avoid double-hazing
        // the *front* of a deep-envelope giant, without removing the limb.
        uGenesisDeepEnvelopeClarity: {
          value: optics.deepEnvelope ? 1 : 0,
        },
        // The shell is an actual optical volume: ray length depends on the
        // distance of a viewing ray from the solid surface/cloud tops.
        uGenesisCoreRadiusRatio: {
          value: 1 / optics.presentationShellScale,
        },
        uGenesisTerminatorSoftness: {
          value: optics.presentationTerminatorSoftness01,
        },
        uGenesisTwilightGlow: {
          value: optics.presentationTwilightGlow01,
        },
      },
      vertexShader: ATMOSPHERE_VERTEX_SHADER_V1,
      fragmentShader: ATMOSPHERE_FRAGMENT_SHADER_V1,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      // Front hemisphere provides a translucent veil; back hemisphere supplies
      // the extended scattering envelope outside the optical radius.
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
      toneMapped: false,
    });

  if (binding.eclipseORBVIS1R8) installEclipseAtmosphereR8(material,binding.eclipseORBVIS1R8);
  material.name =
    'GENESIS atmosphere limb 25.6';
  material.userData['genesisAtmospherePipeline'] =
    Object.freeze({
      version: 1,
      pipeline: 'GLSL_WEBGL2_ATMOSPHERE_V1',
      deepEnvelope: optics.deepEnvelope,
    });

  return material;
}

export const ATMOSPHERE_VERTEX_SHADER_V1 = `
varying vec3 vGenesisAtmosphereNormalView;
varying vec3 vGenesisAtmosphereViewDirection;

void main() {
  vec4 genesisViewPosition = modelViewMatrix * vec4(position, 1.0);
  vGenesisAtmosphereNormalView = normalize(normalMatrix * normal);
  vGenesisAtmosphereViewDirection = normalize(-genesisViewPosition.xyz);
  gl_Position = projectionMatrix * genesisViewPosition;
}
`;

export const ATMOSPHERE_FRAGMENT_SHADER_V1 = `
uniform vec3 uGenesisLightDirectionsView[3];
uniform vec3 uGenesisLightWeights;
uniform vec3 uGenesisLightColors[3];
uniform vec3 uGenesisDayTint;
uniform vec3 uGenesisNightTint;
uniform float uGenesisRimStrength;
uniform float uGenesisFrontHaze;
uniform float uGenesisDeepEnvelopeClarity;
uniform float uGenesisCoreRadiusRatio;
uniform float uGenesisTerminatorSoftness;
uniform float uGenesisTwilightGlow;

varying vec3 vGenesisAtmosphereNormalView;
varying vec3 vGenesisAtmosphereViewDirection;

void main() {
  vec3 genesisNormal = normalize(vGenesisAtmosphereNormalView);
  vec3 genesisView = normalize(vGenesisAtmosphereViewDirection);
  float genesisViewDot = abs(dot(genesisNormal, genesisView));
  float genesisWidth = max(0.015, uGenesisTerminatorSoftness);
  vec3 genesisLight0 = normalize(uGenesisLightDirectionsView[0]);
  vec3 genesisLight1 = normalize(uGenesisLightDirectionsView[1]);
  vec3 genesisLight2 = normalize(uGenesisLightDirectionsView[2]);
  float genesisWeight0 = max(uGenesisLightWeights.x, 0.0);
  float genesisWeight1 = max(uGenesisLightWeights.y, 0.0);
  float genesisWeight2 = max(uGenesisLightWeights.z, 0.0);
  float genesisLightDot0 = dot(genesisNormal, genesisLight0);
  float genesisLightDot1 = dot(genesisNormal, genesisLight1);
  float genesisLightDot2 = dot(genesisNormal, genesisLight2);
  float genesisDay0 = smoothstep(-genesisWidth, genesisWidth, genesisLightDot0);
  float genesisDay1 = smoothstep(-genesisWidth, genesisWidth, genesisLightDot1);
  float genesisDay2 = smoothstep(-genesisWidth, genesisWidth, genesisLightDot2);
  float genesisDay = clamp(genesisDay0 * genesisWeight0 + genesisDay1 * genesisWeight1 + genesisDay2 * genesisWeight2, 0.0, 1.0);
  float genesisTwilight0 = exp(-abs(genesisLightDot0) / max(0.025, genesisWidth * 1.25));
  float genesisTwilight1 = exp(-abs(genesisLightDot1) / max(0.025, genesisWidth * 1.25));
  float genesisTwilight2 = exp(-abs(genesisLightDot2) / max(0.025, genesisWidth * 1.25));
  float genesisTwilight = clamp(genesisTwilight0 * genesisWeight0 + genesisTwilight1 * genesisWeight1 + genesisTwilight2 * genesisWeight2, 0.0, 1.0);

  vec3 genesisStellarColor = (uGenesisLightColors[0] * genesisDay0 * genesisWeight0 +
    uGenesisLightColors[1] * genesisDay1 * genesisWeight1 +
    uGenesisLightColors[2] * genesisDay2 * genesisWeight2) / max(0.0001,
      genesisDay0*genesisWeight0 + genesisDay1*genesisWeight1 + genesisDay2*genesisWeight2);
  vec3 genesisTint = mix(uGenesisNightTint, uGenesisDayTint, genesisDay) *
    mix(vec3(1.0), genesisStellarColor, uGenesisDeepEnvelopeClarity > 0.5 ? 0.74 : 0.35);
  // D.4c: shell traversal, not a painted Fresnel ring. The camera ray
  // traverses more gas at the limb and near the apparent horizon of the
  // surface. Beyond the surface silhouette the shell still scatters light.
  float genesisImpact = sqrt(max(0.0, 1.0 - genesisViewDot * genesisViewDot));
  float genesisCore = clamp(uGenesisCoreRadiusRatio, 0.70, 0.9999);
  float genesisOuterChord = sqrt(max(0.0, 1.0 - genesisImpact * genesisImpact));
  float genesisInnerChord = sqrt(max(0.0, genesisCore * genesisCore - genesisImpact * genesisImpact));
  float genesisRayDepth = clamp(
    (genesisOuterChord - genesisInnerChord) / max(0.0001, 1.0 - genesisCore),
    0.0, 8.0
  );
  float genesisLimb = pow(clamp(1.0 - genesisViewDot, 0.0, 1.0), 1.35);
  // A narrow *outer* fade avoids a hard geometric line; it does not erase
  // the broader inner scattering envelope as the old 0.19 fade did.
  float genesisEdgeFeather = smoothstep(0.0, 0.075, genesisViewDot);
  float genesisIllumination = 0.08 + 0.92 * genesisDay;
  // D.4d: depth across the illuminated hemisphere, not just a bright rim.
  // The bounded pressure-derived uniforms keep trace-gas worlds transparent.
  // The central cloud disk must retain contrast, particularly for ice giants.
  // Keep tangential optical depth at the limb (1b protects geometric halo).
  float genesisClarity = uGenesisDeepEnvelopeClarity *
    (1.0 - smoothstep(0.34, 0.89, genesisImpact));
  float genesisFrontVeil = uGenesisFrontHaze *
    (0.18 + 0.25 * genesisLimb) * genesisIllumination *
    mix(1.0, 0.35, genesisClarity);
  float genesisOpticalDepth = 1.0 - exp(-genesisRayDepth *
    (0.22 * uGenesisFrontHaze + 0.075 * uGenesisRimStrength) *
    mix(1.0, 0.47, genesisClarity));
  float genesisLimbScattering = genesisLimb * uGenesisRimStrength *
    genesisIllumination * 0.48;
  float genesisTwilightScattering = genesisLimb * genesisTwilight *
    uGenesisTwilightGlow * 0.20;
  float genesisAlpha = gl_FrontFacing
    ? genesisFrontVeil + genesisOpticalDepth * genesisIllumination +
        genesisLimbScattering + genesisTwilightScattering
    : (genesisOpticalDepth * 0.32 + genesisLimbScattering * 0.34 +
        genesisTwilightScattering * 0.42);
  genesisAlpha = clamp(genesisAlpha * genesisEdgeFeather, 0.0, 0.82);

  gl_FragColor = vec4(genesisTint, genesisAlpha);
}
`;

function validateProfile(
  profile: SystemSceneDayNightMaterialProfileV1,
): void {
  if (profile.version !== SYSTEM_SCENE_DAY_NIGHT_MATERIAL_VERSION) {
    throw new RangeError(
      `Unsupported day/night material version: ${profile.version}.`,
    );
  }

  for (const [label, value] of [
    ['terminatorSoftness01', profile.terminatorSoftness01],
    ['nightFloor01', profile.nightFloor01],
    ['twilightGlow01', profile.twilightGlow01],
  ] as const) {
    if (!Number.isFinite(value) || value < 0 || value > 1) {
      throw new RangeError(`${label} must be finite in [0, 1].`);
    }
  }
}

/** Absolute PBR inspection reference (not a physical W/m² value). */
export const ORBVIS1R7_DIRECT_IRRADIANCE = 3.2;

/** Three.js r185 standard/physical BRDF integration. Disable ONLY the stock
 * point-source loop in this material, leaving maps, PBR response, other light
 * types, ambient, roughness, normal maps, clearcoat and emission intact.
 * No scene-space attenuation is applied to our per-body directional sources. */
export function patchOrbvis1r7DirectLighting(fragment: string, lightChunk: string): string {
  const begin = '#include <lights_fragment_begin>';
  const end = '#include <lights_fragment_end>';
  const pointCondition = /#if\s*\(\s*NUM_POINT_LIGHTS\s*>\s*0\s*\)\s*&&\s*defined\(\s*RE_Direct\s*\)/;
  const legacyMask = 'outgoingLight *= genesisNightVisibility * genesisNightTint * genesisStellarTint;';
  if (!fragment.includes(begin) || !fragment.includes(end) || !fragment.includes(legacyMask) || !pointCondition.test(lightChunk)) {
    throw new Error('ORBVIS.1R7 requires the Three.js r185 PBR lighting and GENESIS day/night markers.');
  }
  // The actual r185 chunk comes from the installed engine; no frozen copy.
  const nativeWithoutPoints = lightChunk.replace(pointCondition, '#if 0 // ORBVIS.1R7 per-body stellar illumination');
  return fragment.replace(begin, `${nativeWithoutPoints}
    vec3 genesisR7Normal = normalize(vGenesisGeometricNormalView);
    #ifdef DOUBLE_SIDED
      genesisR7Normal *= gl_FrontFacing ? 1.0 : -1.0;
    #endif
    float genesisR7Day = 0.0;
    for (int genesisR7Index = 0; genesisR7Index < 3; genesisR7Index++) {
      float weight = max(0.0, uGenesisLightWeights[genesisR7Index]);
      if (weight <= 0.0) continue;
      vec3 direction = normalize(uGenesisLightDirectionsView[genesisR7Index]);
      float incidence = dot(genesisR7Normal, direction);
      float horizon = smoothstep(-max(0.008, uGenesisTerminatorSoftness), max(0.008, uGenesisTerminatorSoftness), incidence);
      genesisR7Day += weight * horizon;
      IncidentLight genesisR7Light;
      genesisR7Light.direction = direction;
      genesisR7Light.color = uGenesisLightColors[genesisR7Index] * (weight * ${ORBVIS1R7_DIRECT_IRRADIANCE.toFixed(2)} * horizon);
      genesisR7Light.visible = true;
      RE_Direct(genesisR7Light, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
    }
  `).replace(end, `${end}
    // Only the existing indirect inspection fill receives the old night mask.
    // Direct PBR flux already has a directional incidence and is NOT dimmed twice.
    float genesisR7Indirect = mix(uGenesisNightFloor, 1.0, clamp(genesisR7Day, 0.0, 1.0));
    reflectedLight.indirectDiffuse *= genesisR7Indirect;
    reflectedLight.indirectSpecular *= genesisR7Indirect;
    #ifdef USE_CLEARCOAT
      clearcoatSpecularIndirect *= genesisR7Indirect;
    #endif
    #ifdef USE_SHEEN
      sheenSpecularIndirect *= genesisR7Indirect;
    #endif
  `).replace(legacyMask, `// Preserve the downstream orbital-ring shadow insertion anchor.
    // Chroma and direct energy already entered the physical BRDF above.
    genesisNightVisibility = 1.0;
    genesisNightTint = vec3(1.0);
    genesisStellarTint = vec3(1.0);
    ${legacyMask}`);
}
