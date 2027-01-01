import {compactSkyOptics417HF1} from '../infrastructure/colsurf-compact-sky-417-hf1';
import {compactSkyDisk417HF3} from '../infrastructure/colsurf-black-hole-sky-417-hf3';
import {compactHostTypeLabel} from '../genesis-archive/archive-compact-host-card';
import {rotateFiche4013HF5,ficheWheelFactor4013HF5,FICHE_ROTATION_PER_PIXEL4013HF5,FICHE_ZOOM_STEP4013HF5} from './fiche-controls-4013-hf5';
import {auroraActivity4013,DEFAULT_PHENOMENA4013,type Options4013,type Phenomenon4013} from '../../simulation/astronomy/sky-phenomena-4013';
import {attachSeasonalMaterial4012,type SeasonalMaterial4012} from '../environment/seasonal-material-4012';
import {bodySeason4012,seasonAmplitude4012,seasonalExtrema4012,type SeasonState4012} from '../environment/seasonal-climate-4012';
import {seasonalSample4012,seasonalRows4012} from '../environment/seasonal-presentation-4012';
import type {EnvironmentFacts396} from '../environment/regional-environment-396';
import {nightMoonAlbedo4011,type NightContext4011} from '../infrastructure/natural-night-lighting-4011';
import {RouterLink} from '@angular/router';
import {systemScenePlanetFicheRoute,systemSceneMoonFicheRoute} from '../system/system-scene-scientific-route';
import {compass4010,degrees4010,layoutLabels4010,phase4010,apparentTrack4010,type SkyTarget4010,type SkyLabel4010,type SkyTrack4010} from './sky-orientation-4010';
import {buildColonialHubPlanHF5} from '../system/system-scene-colonial-hub-plan-hf5';
import {createSystemSceneColonialHubVisualVISCIV7,type SystemSceneColonialHubPlanVISCIV7} from '../system/system-scene-colonial-hub-visciv7';
import {systemScenePlanetSurfaceTextureSeedV1} from '../system/system-scene-planet-surface-texture';
import {megaOrbitHF5,megaSurfaceOrbitRadiusHF6,type ColsurfMegaTargetHF5} from '../infrastructure/colsurf-megastation-hf5';
import {SKY_SPEEDS407,bindVisualSkyClock407,releaseVisualSkyClock407,visualSkySpin407,type SkyClock407} from '../../simulation/astronomy/sky-clock-407';
import {surfaceSkyEvent407,type SkyEvent407} from './sky-events-surface-407';
import {calculateCalendarRow409,calendarQueries409,calendarSort409,calendarDuration409,calendarObserverKey409,type CalendarInput409,type CalendarRequest409,type CalendarResponse409,type CalendarRow409,type CalendarGroup409} from './sky-calendar-409';
import type {SkySeasonSource406} from '../../simulation/astronomy/sky-season-406';
import {skyRotation405,skyMeanSpin405,skyReconcileSpin405,skyOpticalLibration405,skySigned405,type SkySpinAnchor405} from '../../simulation/astronomy/sky-host-405';
import {lunarOpticalColumn419,colsurfAtmosphere404} from '../infrastructure/colsurf-atmosphere-404';
import {skyDynamicSources403,skyHostSources403} from '../../simulation/astronomy/sky-stellar-403';
import type {HF14BodyGeometry} from '../infrastructure/colsurf-n2-hf14-eclipses';
import {surfacePressureLabelHF4,surfaceLightSummaryHF4,surfaceHostRowsHF4,type SurfaceLightSummaryHF4} from './surface-readable-hf4';
import {skyPanel401 as buildSkyPanel401,skyReference401,skyClockSummary401,type SkyPanel401} from './sky-panel-401';
import {skyFrameFromDirection402,skyObserver402,skyRelative402,SKY_EARTH_RADIUS_KM_402,SKY_AU_KM_402} from '../../simulation/astronomy/sky-geometry-402';
import {skyBodyDetails402,type SkyBodyDetails402} from './sky-panel-402';
import type {HF16HorizonProfile} from '../infrastructure/colsurf-n2-hf16-topographic-horizon';
import {colsurfN2DirectStarTransmission} from '../infrastructure/colsurf-n2-stellar-horizon-occlusion';
import type {SkyTimeMode401} from '../../simulation/astronomy/sky-model-401';
import {hf4RingBands} from '../infrastructure/colsurf-ringvis1-hf4-optics';
import {environmentKey398,rememberRasters398,validRasters398} from '../environment/environment-cache-398';
import {surfaceRelativeMatrix403} from '../infrastructure/surface-aerial-envelope-three-39';
import {resourceIdentity398,surfaceResourceCache398} from '../infrastructure/surface-resource-cache-398';
import {prewarmMaterial398} from '../infrastructure/surface-material-cache-398';
import {inputForWorld398,type MapRasters398} from '../environment/environment-parallel-398-core';
import {runEnvironment398} from '../environment/environment-parallel-398';
import {attachSnowMaterialHF4} from '../environment/environment-snow-material-hf4-396';
import {snowAtmosphereEligibleHF4} from '../environment/environment-snow-hf4-396';
import {canonicalSurfaceGeology396,createEnvironmentWorld396,regionalTone396,type EnvironmentWorld396} from '../environment/environment-world-396';
import {ENVIRONMENT_MAPS_396,ENVIRONMENT_MAP_WIDTH_396,ENVIRONMENT_MAP_HEIGHT_396,mapGridAsync396,mapPixels396,environmentRows396,temperatureLabel396,indexLabel396,type EnvironmentMap396,type EnvironmentGrid396} from '../environment/environment-map-396';
import {bindHostAtmosphereHF1} from '../infrastructure/colsurf-hostvis-hf1-material';
import {hostAtmosphericVeilHF1} from '../infrastructure/colsurf-hostvis-hf1-optics';
import {primitiveAnchors39,primitiveCombustion39,type PrimitiveAnchor39} from '../infrastructure/surface-primitive-settlement-39-5';
import {attachPrimitiveSettlements39,type PrimitiveBinding39} from '../infrastructure/surface-primitive-render-39-5';
import {prewarmSurfacePERF1} from '../infrastructure/surface-perf1-prewarm-39';
import {SurfaceOpenPERF1} from '../infrastructure/surface-perf1-timing-39';
import {nativeSurfaceReliefAnchorHF6c} from '../infrastructure/surface-native-scale-hf6c-39';
import {buildUrbanReliefHF4R2,type UrbanReliefAnchorHF4R2} from '../infrastructure/surface-urban-relief-hf4r2-39';
import { createPreviewRingHullHF2R2, updatePreviewRingHullHF2R2, hasOrbitalHullLightingHF2R2, type OrbitalPreviewMoonHF2R2 } from '../system/system-scene-orbital-hull-light-hf2r2';
import {attachSurfaceSettlements39,type SurfaceSettlementBinding39} from '../infrastructure/surface-settlement-render-39';
import {enhanceSurfaceOrbitalLights39,restoreSurfaceOrbitalLights39,createSurfaceOrbitalProfile39,type SurfaceOrbitalObserver39} from '../infrastructure/surface-orbital-light-39';
import {type SurfaceGeologySettlement39} from '../infrastructure/surface-global-geology-39';
import {SURFACE_FOOTPRINT_39} from '../surface-scene/surface-camera-39';
import {navLimit39,navSpeed39,navPixels39,navDelta39,navBound39,navSafeEye39,navKeyAxes39,navTouchDelta39,type NavTouch39} from '../infrastructure/surface-navigation-nav1-39';
import {surfaceCoordinateEqual39,surfaceLegacyColonySeed39,surfaceBackgroundSeed39,surfaceColonyLocalDistance39,SURFACE_COLONY_NEAR_FOOTPRINTS_39, type SurfaceInspectionClock39} from '../surface-scene/surface-shared-context-39';
import {surfaceCoordinateFromDirection39,surfaceDirection39,surfaceRegion39,type SurfaceRegion39} from '../surface-scene/surface-coordinates-39';
import {surfaceWorld39} from '../surface-scene/surface-scene-model-39';
import {projectColsurfPlanetsHF14,EARTH_RADIUS_AU_HF14,type PlanetSkyPoint,type StellarSkyPoint402,type StellarFrame403} from '../infrastructure/colsurf-hf14-planet-sky';
import type {SystemSceneSnapshot} from '../system/system-scene-snapshot';
import {EMPTY_COLSURF_DYSON_SKY,type ColsurfDysonSky} from '../infrastructure/colsurf-dyson-stellar-visual';
import {orbitalRingSamplePointsHF4a,orbitalReflectingSampleHF4a,type OrbitalNightFillSource39,type OrbitalReflectingOccluderHF4a} from '../infrastructure/orbital-night-fill-hf4-39';
import { orbvis2MoonScale } from '../system/system-scene-moon-scale-orbvis2';
import {hf11r5StabilizeAtmosphere} from '../infrastructure/colsurf-n2-hf11r5-sky';
import {sampleHostAtlasHF5R1} from '../infrastructure/host-reflection-chroma-hf5r1';
import {hf11r4LinearHex} from '../infrastructure/colsurf-n2-hf11r4-optics';
import {hf11r5ReflectionLights} from '../infrastructure/colsurf-n2-hf11r5-optics';
import {
  isPlatformBrowser,
} from '@angular/common';

import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  PLATFORM_ID,
  signal,
  SimpleChanges,
  ViewChild,
} from '@angular/core';

import * as THREE from 'three';
import { genesisVisualTrace388, type GenesisVisualSubjectKind388 } from '../visual-provenance/genesis-visual-provenance-38-8';
import { GIANT_ATMOSPHERE_FINE_SEGMENTS_VISCATM1C } from '../system/system-scene-giant-atmosphere-geometry-viscatm1c';
import { scientificMoonDaysPerRealSecondV3 } from '../system/system-scene-secondary-motion';
import { scientificPreviewDaylightCameraT7s } from './scientific-preview-daylight-camera-t7s';
import { viscorbPreviewStellarSourcesV1 } from './viscorb-preview-stellar-illumination';
import {hostRingFicheDistance405HF2} from '../infrastructure/colsurf-host-ring-local-405-hf1';
import { lunarvisSolidHostRadius,viscorbLocalOrbitLayoutV1, viscorbPresentedMoonRadiusV1,type ViscorbLocalOrbitLayoutV1 } from '../system/viscorb-local-orbit-projection';
import {aerialElevation39,aerialZoom39,aerialPose39,aerialNear39,aerialOpticalZoomHF4e,aerialHeightRatio409HF1,aerialCameraZoom409HF1,aerialAltitudeMetersHF4i,formatAerialAltitudeHF4i,AERIAL_ELEVATION_DEFAULT_39,type AerialPose39,type AerialEnvelope39} from '../infrastructure/surface-aerial-camera-39';
import {aerialEnvelopeFromMeshes39,aerialWorldClearance39} from '../infrastructure/surface-aerial-envelope-three-39';
import { attachColvis3ColonyGroundContactT7o, type Colvis3ColonyGroundContactT7o } from '../infrastructure/colvis3-colony-ground-contact-t7o';
import { COLVIS3_MAX_INSPECTION_ZOOM_T7E } from '../infrastructure/colvis3-colony-camera-t7e';
import { colvis3ColonyOpticalFramingT7m } from '../infrastructure/colvis3-colony-optical-zoom-t7m';
import { colsurfN2ClampPitch,colsurfN2WrapYaw,colsurfN2LocalForward,colsurfN2LookAngles,colsurfN2SafeEyeHeight } from '../infrastructure/colsurf-n2-free-camera';
import {HF12_SPEEDS,HF12_MAX_SPEED_INDEX,hf12SpeedIndex,hf12RelativeSpeed,hf12AdvanceClock,type HF15Direction} from '../infrastructure/colsurf-n2-hf12-clock';
import { colsurfN2HF5Targets,colsurfN2HF5AimForSource,colsurfN2HF5Approach, type ColsurfN2HF5StarTarget } from '../infrastructure/colsurf-n2-hf5-star-targets';
import {colsurfN2HF8MoonAim, colsurfN2HF8MoonTargets, colsurfN2HF8MoonTransition, type ColsurfN2HF8MoonTarget} from '../infrastructure/colsurf-n2-hf8-moon-targets';
import {attachColsurfN2HF10Lighting,colsurfN2HF10Activity,type ColsurfN2HF10Binding} from '../infrastructure/colsurf-n2-hf10-colony-lighting';
import {colsurfN2CreateStellarHorizonGate,colsurfN2HF7Exposure, type ColsurfN2StellarHorizonGate} from '../infrastructure/colsurf-n2-stellar-horizon-occlusion';
import { attachColvis3NativeTerrainT7i, type Colvis3NativeTerrainT7i } from '../infrastructure/colvis3-native-terrain-t7i';
import {attachRemoteColonySupport39,type RemoteColonySupport39,type SurfaceColonyAnchor39} from '../infrastructure/surface-colony-support-39';
import type { Colsurf3Environment } from '../infrastructure/colsurf3-colonial-geology';
import { colsurf4AtmosphereTintFromModel, colsurf4SkyProfile, colsurf4AmbientChroma39 } from '../infrastructure/colsurf4-colonial-atmosphere';
import { colsurf6CloudCoverFromModel, colsurf6LocalCloudContextFromOverlays } from '../infrastructure/colsurf6-local-clouds';
import {attachColsurfN1LocalNight,colsurfN1CalibrateStellarSources, type ColsurfN1NightBinding, type ColsurfN1Moon, type ColsurfN1Source} from '../infrastructure/colsurf-n1-local-night';
import {hf11r2HostAngle,hf11r2Rank,hf11r2SiblingAngle,hf11r2SolidHostAngleHF1,hf11r2SolidSiblingAngleHF1} from '../infrastructure/colsurf-n2-hf11r2-magnification';
import {hf11r6SiblingDirection} from '../infrastructure/colsurf-n2-hf11r6-sibling-orbit-coherence';
import {hf11r3OrbitalDay,hf11r3ResumeOffset,hf11r3SynchronousSpin,hf11r3Horizon} from '../infrastructure/colsurf-n2-hf11r3-astronomy';
import {hf11r1HostGeometry} from '../infrastructure/colsurf-n2-hf11r1-host-projection';
import {hf11r1HideOrbitalContext} from '../infrastructure/colsurf-n2-hf11r1-orbital-context';
import type {HF9Light} from '../infrastructure/colsurf-n2-hf9-lunar-light';
import { colsurfN1R3CreateSkyCadence, colsurfN1R3SkySpinRadians, colsurfN1R3FallbackOrbitalRate, colsurfN1R5SimulationDayAtElapsed, type ColsurfN1R3SkyCadence } from '../infrastructure/colsurf-n1r3-sky-cadence';
import { colsurf4LocalityContextFromSources } from '../infrastructure/colsurf4-colony-locality';
import {surfaceHydrologySummary39,surfaceHydrologyLabel39,type SurfaceHydrologyLocation39} from '../infrastructure/surface-hydrology-39';
import {colsurf6GeographyAtDirection,colsurf6ApplyGeography} from '../infrastructure/colsurf6-geography';
import { colvis3IsColonyClickT7c, type Colvis3ColonyDetailsT7c } from '../infrastructure/colvis3-colony-visibility-t7c';
import { createVida38InfrastructureSurfaceVisual386, vida38MoonVisibleInfrastructurePlans386c2, type Vida38InfrastructureVisual386 } from '../infrastructure/vida38-infrastructure-render-38-6';
import { installSystemSceneDayNightMaterialV1, type SystemScenePlanetLightBindingV1 } from '../system/system-scene-atmosphere-material';
import { createV2BodyLightBinding, v2SmallBodyDayNightProfile } from '../system/system-scene-v2-body-lighting';
import { installSystemSceneUrbanNightHF4g } from '../system/system-scene-urban-night-hf4g';
import {artificialRemainingWeight408} from '../infrastructure/artificial-lighting-408';
import { updatePreviewStellarLightBindingVISSURF6,suppressPreviewStellarLightHF4hR4,installPreviewMoonNightHF4hR4 } from './scientific-body-preview-stellar-binding-vissurf6';

import {GasvisProgressiveAtlasHF3,gasvisCanonicalSeedHF3,gasvisCloudMaterialHF3,gasvisPreviewDiameterHF3} from '../system/system-scene-giant-atmosphere-progressive-gasvis1-hf3';
import {
  createSystemScenePlanetAppearanceV1,
  type SystemScenePlanetTextureDimensionsV1,
} from '../system/system-scene';

import {
  createSystemSceneRingRenderableV1,
} from '../system/system-scene-ring-renderable';
import {bindPreviewNaturalRingRINGVIS1} from '../system/system-scene-ring-preview-light-ringvis1';

import {
  systemSceneBodyAxialTiltRadians,
} from '../system/system-scene-body-render-state';

import {
  systemSceneMoonDisplaySpinRadiansV2,
  SYSTEM_SCENE_MOON_DISPLAY_CYCLE_SECONDS_V2,
} from '../system/system-scene-moon-spin-presentation';

import {
  scientificBodyPreviewPlanetSpinRadians38bisT5,
} from './scientific-body-preview-planet-spin-38bis-t5';

import {
  systemSceneBodyLodSegmentsV1,
} from '../system/system-scene-lod';

import {
  SystemOrbitalMotionEngine,
  type SystemOrbitalMotionDefinition,
} from '../../simulation/orbital/system-orbital-motion-engine';

import {
  type ScientificAsteroidPreviewVisual,
  type ScientificBodyPreviewModel,
  ScientificBodyPreviewKind,
  type ScientificCometActivityPreviewVisual,
  type ScientificCometPreviewVisual,
  type ScientificMoonPreviewVisual,
  type ScientificPlanetPreviewVisual,
  type ScientificTransNeptunianPreviewVisual,
  SCIENTIFIC_COMET_PREVIEW_RADIUS_SCENE,
} from '../scientific/scientific-body-preview';

import {
  createSystemSceneMoonRenderableV1,
} from '../system/system-scene-moon-renderable';
import {
  createSystemSceneArtificialSatelliteVisualV1,
  createSystemSceneOrbitalRingVisualV1,
  updateOrbitalRingNightLightsVISCIV6g,
  updateOrbitalRingTrafficVISCIV6k,
  type SystemSceneOrbitalRingVisualV1,
  createSystemSceneOrbitalStationVisualV1,
  supportsSystemSceneArtificialSatellitesV1,
  type SystemSceneArtificialSatelliteMaterialBindingV1,
  stabilizeOrbitalRenderabilityHF1h,
} from '../system/system-scene-artificial-satellites-visciv2';
import { buildSystemSceneOrbitalInfrastructureManifestVISCIV6e } from '../system/system-scene-orbital-infrastructure-visciv6e';
import {
  installOrbitalSurfaceShadowVISCIV6n,
  type OrbitalSurfaceShadowBindingVISCIV6n,
  type OrbitalSurfaceShadowRingVISCIV6n,
} from '../system/system-scene-orbital-surface-shadow-visciv6n';

import {
  type SystemSceneMoonPresentationV1,
} from '../system/system-scene-moon-presentation';

import {
  type SystemSceneAsteroidPresentationV1,
} from '../system/system-scene-asteroid-presentation';

import {
  type SystemSceneCometActivityPresentationV1,
  type SystemSceneCometPresentationV1,
} from '../system/system-scene-comet-presentation';

import {
  type SystemScenePlanetRingPresentationV1,
} from '../system/system-scene-planet-special-presentation';

import {
  createSystemSceneAsteroidRenderableV1,
} from '../system/system-scene-asteroid-geometry';

import { createSystemSceneTnoRenderableV1 } from '../system/system-scene-tno-renderable';
import { createSystemSceneCapturedRenderableV1 } from '../system/system-scene-captured-renderable';

import {
  SCIENTIFIC_BODY_TEXTURE_VIS3D2E,
  attachScientificMinorBodyAtlasVis3d2e,
} from './scientific-minor-body-texture-vis3d2e';

import {
  applySystemSceneCometActivityVisualV1,
  createSystemSceneCometRenderableV1,
} from '../system/system-scene-comet-renderable';

export type ScientificBodyPreviewRenderState =
  | 'initializing'
  | 'ready'
  | 'unavailable'
  | 'error';

const MAX_DEVICE_PIXEL_RATIO =
  2;

const MIN_CAMERA_DISTANCE =
  2.35;

const MAX_CAMERA_DISTANCE =
  18;

const LOCAL_OUTERMOST_ORBIT_RADIUS =
  4.35;

const LOCAL_ORBIT_SEGMENT_COUNT =
  160;

const ISOLATED_NON_BODY_AUTOROTATE_CYCLE_SECONDS =
  48;

const MINOR_BODY_INSPECTION_FILL_INTENSITY =
  0.90;

/** VIS-3D.2d: 1024×512 atlas for both solid surface and cloud layer. */
const SCIENTIFIC_PREVIEW_PLANET_TEXTURE_BALANCED: SystemScenePlanetTextureDimensionsV1 = Object.freeze({
  width: 1024,
  height: 512,
});


/**
 * Explain transient modeled liquid in an inspection preview without changing
 * the D.4d texture, physical coverage or persistence state. Only the planet's
 * own characterized surface qualifies (not a moon's host-planet context).
 */
export function scientificBodyPreviewTransientWaterNoteV1(
  model: ScientificBodyPreviewModel,
): string | null {
  if (model.kind !== ScientificBodyPreviewKind.PLANET) {
    return null;
  }
  const surface = model.primary.surface;
  if (!surface || !surface.solidSurfaceAvailable ||
      surface.hasPersistentSurfaceLiquidWater !== false ||
      (surface.surfaceLiquidWaterCoverageFraction01 ?? 0) <= 0) {
    return null;
  }
  return 'Agua superficial transitoria (escenario) · Las regiones azules no implican océanos permanentes.';
}

export function scientificBodyPreviewMoonSelectionHaloV1(
  selectedMoonOrdinal:
    number | null,

  moonOrdinal:
    number,
): boolean {
  return selectedMoonOrdinal !==
      null &&
    selectedMoonOrdinal ===
      moonOrdinal;
}

export interface ScientificBodyPreviewAnimationStepInputV1 {
  readonly autoAnimate:
    boolean;

  readonly pointerActive:
    boolean;

  readonly elapsedRealSeconds:
    number;

  readonly hasLocalOrbits:
    boolean;

  readonly hasBodySpin:
    boolean;

  readonly orbitalDaysPerRealSecond:
    number;

  readonly spinDaysPerRealSecond:
    number;
}

export interface ScientificBodyPreviewAnimationStepV1 {
  readonly orbitalDayDelta:
    number;

  readonly spinDayDelta:
    number;

  readonly rootYawDeltaRadians:
    number;
}

/**
 * Presentation-only frame clock. Pointer interaction affects only the camera/root
 * orientation; it never pauses scientific orbit or body-spin progression.
 */
export function scientificBodyPreviewAnimationStepV1(
  input:
    ScientificBodyPreviewAnimationStepInputV1,
): ScientificBodyPreviewAnimationStepV1 {

  if (
    !Number.isFinite(
      input.elapsedRealSeconds,
    ) ||
    input.elapsedRealSeconds <
      0 ||
    !Number.isFinite(
      input.orbitalDaysPerRealSecond,
    ) ||
    input.orbitalDaysPerRealSecond <
      0 ||
    !Number.isFinite(
      input.spinDaysPerRealSecond,
    ) ||
    input.spinDaysPerRealSecond <
      0
  ) {
    throw new RangeError(
      'Scientific preview animation rates must be finite and non-negative.',
    );
  }

  if (
    !input.autoAnimate
  ) {
    return Object.freeze({
      orbitalDayDelta:
        0,
      spinDayDelta:
        0,
      rootYawDeltaRadians:
        0,
    });
  }

  return Object.freeze({
    orbitalDayDelta:
      input.hasLocalOrbits
        ? input.elapsedRealSeconds *
          input.orbitalDaysPerRealSecond
        : 0,
    spinDayDelta:
      input.hasBodySpin
        ? input.elapsedRealSeconds *
          input.spinDaysPerRealSecond
        : 0,
    rootYawDeltaRadians:
      !input.hasLocalOrbits &&
      !input.hasBodySpin &&
      !input.pointerActive
        ? input.elapsedRealSeconds *
          Math.PI *
          2 /
          ISOLATED_NON_BODY_AUTOROTATE_CYCLE_SECONDS
        : 0,
  });
}

export function scientificCometPreviewCameraDistanceV1(
  activity:
    ScientificCometActivityPreviewVisual,
): number {

  const longestTail =
    Math.max(
      activity.hasDustTail
        ? activity.presentationDustTailLengthScene
        : 0,
      activity.hasIonTail
        ? activity.presentationIonTailLengthScene
        : 0,
    );

  return clamp(
    3.05 +
      Math.min(
        longestTail,
        5,
      ) *
        0.18,
    3.05,
    4.95,
  );
}

interface LocalScientificMoonBinding {
  readonly moon:
    ScientificMoonPreviewVisual;

  readonly orbitalDaysPerRealSecond: number;
  readonly visualScaleORBVIS2?: number;
  readonly radiusSceneHF2R2?: number;

  readonly motion:
    SystemOrbitalMotionDefinition;

  readonly axialPivot:
    THREE.Group;

  readonly spinPivot:
    THREE.Group;
}

interface LocalScientificSpinBinding {
  readonly kind:
    'planet' | 'moon';

  readonly spin:
    ScientificMoonPreviewVisual['spin'] | ScientificPlanetPreviewVisual['spin'];

  readonly spinPivot:
    THREE.Group;
}

interface ScientificArtificialSatelliteBindingV1 {
  readonly ownerPlanetId:string;
  readonly megaHF5?:boolean;
  readonly infrastructureRoot39:THREE.Group;
  readonly orbitLine39?:THREE.LineLoop;
  readonly orbitPivot:
    THREE.Group;
  readonly basePhaseRadians:
    number;
  readonly angularSpeedRadiansPerDay:
    number;
  readonly materials:
    readonly SystemSceneArtificialSatelliteMaterialBindingV1[];
  readonly orbitMaterial:
    THREE.LineBasicMaterial | null;
  readonly baseLineOpacity01:
    number;
  readonly ringVisualVISCIV6g?: SystemSceneOrbitalRingVisualV1;
}

/** Same mesh, astronomical engine and surface resources for both entry points. */
interface SurfaceHostBinding39 {
  readonly surfaceMesh:THREE.Mesh;
  readonly radius:number;
  readonly parent:THREE.Group;
  readonly geology:Colsurf3Environment;
  readonly planetaryOverlays:readonly THREE.Object3D[];
  readonly planet?:ScientificPlanetPreviewVisual;
  readonly moon?:ScientificMoonPreviewVisual;
  readonly primitiveAnchors39?:readonly PrimitiveAnchor39[];
}
interface LocalSurfaceSite39 {
  readonly site:THREE.Group;
  readonly footprintScene:number;
  readonly bodyRadiusScene:number;
}
interface SurfaceTemporalSnapshot39 extends SurfaceInspectionClock39 {
  readonly mesh:THREE.Mesh;
  readonly cadence:ColsurfN1R3SkyCadence|null;
  readonly timeMode401?:SkyTimeMode401;
  readonly spinAnchors405?:ReadonlyMap<ScientificMoonPreviewVisual['spin'],SkySpinAnchor405>;
  readonly spinDay:number;
  readonly orbitDay:number;
  readonly orbitEpoch:number;
  readonly orientation:THREE.Quaternion;
  readonly lunarPhases:ReadonlyMap<number,{clock:number;day:number}>;
  readonly lunarOffsets:ReadonlyMap<number,number>;
  readonly spinOffsets:ReadonlyMap<ScientificMoonPreviewVisual['spin'],number>;
  readonly siteKey:string;
  readonly camera:{mode:'ORBIT'|'FREE';eye:THREE.Vector3|null;yaw:number;pitch:number;zoom:number;orbitAzimuth:number;orbitElevation:number;orbitZoom:number;navAnchor39?:THREE.Vector3|null};
}
/** Orbital preview state is independent of the surface inspection clock.
 * Restore only while the same scene is alive; never transfer it to another body. */
interface SurfaceOrbitalReturn39 {
  readonly root:THREE.Group;
  readonly restoreFraming:boolean;
  readonly camera:THREE.PerspectiveCamera;
  readonly rootPosition:THREE.Vector3;
  readonly rootOrientation:THREE.Quaternion;
  readonly cameraDistance:number;
  readonly autoRotate:boolean;
  readonly spinDay:number;
  readonly orbitDay:number;
  readonly lunarPhases:SurfaceTemporalSnapshot39['lunarPhases'];
  readonly lunarOffsets:SurfaceTemporalSnapshot39['lunarOffsets'];
  readonly spinOffsets:SurfaceTemporalSnapshot39['spinOffsets'];
}
// Internal mode only. Never enters the confirmed colony inventory or persistence.
const NATURAL_SURFACE_INDEX_39=-2;

@Component({
  selector:
    'app-scientific-body-preview',

  standalone:
    true,

  imports:[RouterLink],
  templateUrl:
    './scientific-body-preview.html',

  styleUrls: [
    './scientific-body-preview.scss',
    './scientific-body-preview-sky.scss',
    './scientific-body-preview-surface-controls.scss',
  ],

  changeDetection:
    ChangeDetectionStrategy.OnPush,
})
export class ScientificBodyPreview
  implements AfterViewInit, OnChanges, OnDestroy {

  @Input({ required: true })
  model!:
    ScientificBodyPreviewModel;

  @Input() dysonColonySky:ColsurfDysonSky=EMPTY_COLSURF_DYSON_SKY;
  @Input() colonyPlanetSkyHF14:SystemSceneSnapshot|null=null;
  @Input() megaSnapshotHF5:SystemSceneSnapshot|null=null;

  /** Temporary QA panel enabled by &debugOrbital=1 in the planet URL. */
  @Input()
  orbitalInfrastructureDebug = false;

  @ViewChild(
    'canvas',
    {
      static:
        true,
    },
  )
  private readonly canvasRef!:
    ElementRef<HTMLCanvasElement>;

  transientSurfaceWaterNote(): string | null {
    return scientificBodyPreviewTransientWaterNoteV1(this.model);
  }

  /** Only the planet/lunar scientific fiches opt in with an authorized locator. */
  @Input() surfaceWorldKey39:string|null=null;
  readonly surfacePickMode39=signal(false);
  readonly surfaceRegionSelected39=signal<SurfaceRegion39|null>(null);
  readonly surfaceExplorationActive39=signal(false);
  readonly activeSurfaceRegion39=signal<SurfaceRegion39|null>(null);
  readonly surfaceGeographyLabel39=signal('No disponible');
  readonly surfaceHydrologySummary39=signal<ReturnType<typeof surfaceHydrologySummary39>>(surfaceHydrologySummary39({}));
  readonly surfaceLocalHydrologyLabel39=signal('No disponible');
  readonly surfaceGeologyVersionLabel39=signal<string>('COLSURF heredado');
  surfaceEnvironment39():Colsurf3Environment|null{return this.surfaceHost39?.geology??null;}
  readonly environmentMaps396=ENVIRONMENT_MAPS_396;
  readonly environmentMapWidth396=ENVIRONMENT_MAP_WIDTH_396;
  readonly environmentMapHeight396=ENVIRONMENT_MAP_HEIGHT_396;
  readonly temperatureLabel396=temperatureLabel396;
  readonly indexLabel396=indexLabel396;
  readonly environmentMapLoading396=signal(false);
  readonly environmentMapError396=signal(false);
  private environmentMapRequest396=0;
  readonly environmentMapOpen396=signal(false);
  readonly environmentLayer396=signal<EnvironmentMap396>('biomes');
  readonly environmentImage396=signal<string|null>(null);
  readonly environmentLegend396=signal<ReturnType<typeof mapPixels396>|null>(null);
  readonly environmentPointRows396=signal<ReturnType<typeof environmentRows396>>([]);
  readonly environmentLocalOpen396=signal(false);
  readonly environmentLocalRows396=signal<ReturnType<typeof environmentRows396>>([]);
  private environmentWorld396:EnvironmentWorld396|null=null;
  private environmentGrid396:EnvironmentGrid396|null=null;
  private environmentRasters398:MapRasters398|null=null;
  private environmentTone396:((x:number,y:number,z:number)=>number)|null|undefined;
  private environmentLocalAt396=0;
  private environmentLocalKey396='';
  readonly seasonEnabled4012=signal(true);
  readonly seasonPanelOpen4012=signal(false);
  readonly seasonRows4012=signal<ReturnType<typeof seasonalRows4012>>([]);
  readonly seasonStatus4012=signal('Sin evaluación estacional');
  readonly seasonMaterialStatus4012=signal('Sin material estacional');
  readonly seasonGroundStatus4012=signal('Sin evaluación del terreno local');
  private readonly seasonBindings4012=new Set<{id:string;facts:EnvironmentFacts396;binding:SeasonalMaterial4012}>();
  private seasonTick4012=0;
  private seasonLastDay4012=NaN;
  private seasonLastEnabled4012:boolean|null=null;
  private seasonLastSnapshot4012:SystemSceneSnapshot|null=null;
  private seasonCurrent4012:SeasonState4012|null=null;
  private seasonLocalTick4012=0;
  readonly seasonMapMode4012=signal(false);
  readonly seasonMapLayer4012=signal<'temperature'|'snow'|'ice'|'vegetation'>('temperature');
  readonly seasonMapEpoch4012=signal('');
  private seasonMapState4012:SeasonState4012|null=null;
  private seasonMapGrid4012:{grid:EnvironmentGrid396;ice:(number|null)[];vegetation:(number|null)[]}|null=null;
  seasonAvailable4012():boolean{
    const host=this.surfaceHost39?.planet;
    return !!host?.environmentFacts396&&seasonAmplitude4012(host.environmentFacts396)!==null&&!!this.colonyPlanetSkyHF14;
  }
  private seasonDay4012(timestamp=performance.now()):number{
    // The basic fiche animation remains independent (HF11). Only the derived
    // climate reads the shared epoch, just as the surface and system do.
    return this.colonyInspectionIndexCOLVIS2()!==null?this.localSimulationDay:(this.visualClock407?.read(timestamp)??this.localSimulationDay);
  }
  private primarySeason4012(day:number):SeasonState4012|null{
    const p=this.surfaceHost39?.planet,f=p?.environmentFacts396;
    return p&&f?bodySeason4012(f,this.colonyPlanetSkyHF14,p.planetId,day):null;
  }
  toggleSeason4012():void{
    this.seasonEnabled4012.update(v=>!v);this.seasonTick4012=0;this.seasonLocalTick4012=0;
    this.updateSeasonal4012(performance.now());
  }
  private updateSeasonal4012(timestamp:number):void{
    if(!this.seasonBindings4012||!this.seasonEnabled4012)return;
    if(!this.seasonBindings4012.size&&!this.seasonPanelOpen4012())return;
    const enabled=this.seasonEnabled4012(),snapshot=this.colonyPlanetSkyHF14,day=this.seasonDay4012(timestamp);
    if(this.seasonLastEnabled4012===enabled&&this.seasonLastSnapshot4012===snapshot&&this.seasonLastDay4012===day){if(this.seasonPanelOpen4012())this.updateSeasonMaterialStatus4012();return;}
    if(this.seasonTick4012!==0&&timestamp-this.seasonTick4012<100)return;
    this.seasonTick4012=timestamp;this.seasonLastDay4012=day;this.seasonLastEnabled4012=enabled;this.seasonLastSnapshot4012=snapshot;
    for(const entry of this.seasonBindings4012)entry.binding.update(enabled?bodySeason4012(entry.facts,snapshot,entry.id,day):null);
    this.seasonCurrent4012=enabled?this.primarySeason4012(day):null;
    if(this.seasonPanelOpen4012()){this.seasonStatus4012.set(!enabled?'Climatología de referencia':this.seasonCurrent4012?'Reconstrucción estacional estimada':'Forzamiento estacional no resuelto');this.updateSeasonMaterialStatus4012();}
  }
  private updateSeasonMaterialStatus4012():void{
    const id=this.surfaceHost39?.planet?.planetId;const entry=[...this.seasonBindings4012].find(e=>e.id===id);
    const status=entry?.binding.status();
    const label=!this.seasonEnabled4012()?'Representación desactivada':!this.seasonCurrent4012?'Forzamiento no resuelto':status==='ready'?'Máscara global preparada':status==='pending'?'Preparando máscara global':status==='unavailable'?'Máscara global no disponible':entry?'Máscara global pendiente':'Sin material estacional asociado';
    if(this.seasonMaterialStatus4012()!==label)this.seasonMaterialStatus4012.set(label);
    const ground=this.colonySurfaceContextT7e?.seasonalLocalSnow4012?'Detalle nival local preparado':'Detalle nival local no disponible';
    if(this.seasonGroundStatus4012()!==ground)this.seasonGroundStatus4012.set(ground);
  }
  readonly seasonJumpNote4012=signal('');
  jumpSeason4012(kind:'cold'|'warm'):void{
    const clock=this.visualClock407,index=this.colonyInspectionIndexCOLVIS2(),p=this.surfaceHost39?.planet;
    if(!clock||index===null||!p?.environmentFacts396)return;
    const latitude=this.skyObserverSample402?.frame.latitudeDegrees??this.activeSurfaceRegion39()?.latitude??this.colonyCoordinates39(index)?.latitude;
    const extrema=latitude===undefined?null:seasonalExtrema4012(p.environmentFacts396,this.colonyPlanetSkyHF14,p.planetId,this.localSimulationDay,latitude);
    if(!extrema){this.seasonJumpNote4012.set('No se han resuelto extremos térmicos diferenciados para esta región.');return;}
    const target=extrema[kind],now=performance.now();if(!clock.jump(target.day,now))return;
    this.syncVisualClock407();this.applyVisualDay407(target.day);this.skyPanelTick401=-Infinity;
    this.seasonTick4012=0;this.seasonLocalTick4012=0;this.environmentLocalAt396=0;this.seasonLastDay4012=NaN;
    this.updateSeasonal4012(now);this.updateEnvironmentLocal396();
    if(this.eventsOpen407?.())this.invalidateCalendar409('Instante estacional seleccionado. Actualiza el calendario.');
    this.seasonJumpNote4012.set('Extremo térmico estimado seleccionado. Tiempo físico en pausa. Utiliza la culminación estelar si necesitas luz diurna.');
  }
  setSeasonPanel4012(open:boolean):void{
    this.seasonPanelOpen4012.set(open);if(!open)this.seasonJumpNote4012.set('');this.seasonTick4012=0;this.seasonLocalTick4012=0;this.seasonLastDay4012=NaN;
    if(open){this.updateSeasonal4012(performance.now());this.updateEnvironmentLocal396();}
  }
  toggleSeasonMap4012():void{
    if(this.seasonMapMode4012()){this.cancelEnvironmentMap396();this.seasonMapMode4012.set(false);this.seasonMapState4012=null;this.seasonMapGrid4012=null;this.environmentImage396.set(null);this.environmentLegend396.set(null);this.environmentPointRows396.set([]);this.renderEnvironmentMap396();return;}
    this.seasonMapMode4012.set(true);this.refreshSeasonMap4012();
  }
  chooseSeasonMap4012(value:string):void{
    if(value!=='temperature'&&value!=='snow'&&value!=='ice'&&value!=='vegetation')return;
    this.seasonMapLayer4012.set(value);this.renderEnvironmentMap396();
  }
  refreshSeasonMap4012():void{
    this.cancelEnvironmentMap396();this.seasonMapGrid4012=null;this.environmentImage396.set(null);this.environmentLegend396.set(null);this.environmentPointRows396.set([]);
    this.seasonMapState4012=this.primarySeason4012(this.seasonDay4012());
    const state=this.seasonMapState4012;
    this.seasonMapEpoch4012.set(state?`Instante de simulación: ${state.day.toLocaleString('es-ES',{maximumFractionDigits:4})} días de 24 h · avance orbital ${(state.progress01*100).toLocaleString('es-ES',{maximumFractionDigits:1})} %`:'No resuelto: órbita, irradiación o amplitud térmica insuficientes.');
    this.renderEnvironmentMap396();
  }
  private async buildSeasonMap4012(world:EnvironmentWorld396,state:SeasonState4012):Promise<void>{
    const request=++this.environmentMapRequest396;
    const cancelled=()=>request!==this.environmentMapRequest396||!this.environmentMapOpen396()||!this.seasonMapMode4012()||this.environmentWorld396!==world||this.seasonMapState4012!==state;
    this.environmentMapLoading396.set(true);this.environmentMapError396.set(false);
    const ice:(number|null)[]=[],vegetation:(number|null)[]=[];
    try{
      const grid=await mapGridAsync396({sample:(latitude,longitude)=>{
        const view=seasonalSample4012(world,latitude,longitude,state);ice.push(view?.ice??null);vegetation.push(view?.vegetation??null);return view?.sample??null;
      }},cancelled);
      if(!grid||cancelled())return;this.seasonMapGrid4012={grid,ice,vegetation};this.renderEnvironmentMap396();
    }catch{if(!cancelled())this.environmentMapError396.set(true);}
    finally{if(!cancelled())this.environmentMapLoading396.set(false);}
  }
  private seasonMapPixels4012(world:EnvironmentWorld396):ReturnType<typeof mapPixels396>|null{
    const state=this.seasonMapState4012,grid=this.seasonMapGrid4012;if(!state)return null;
    if(!grid){if(!this.environmentMapLoading396())void this.buildSeasonMap4012(world,state);return null;}
    const layer=this.seasonMapLayer4012();
    if(layer==='temperature'||layer==='snow'){const result=mapPixels396(grid.grid,layer,world.facts.biology!==null);return layer==='snow'?{...result,available:grid.grid.samples.some(s=>s?.snow01!=null)}:result;}
    const values=layer==='ice'?grid.ice:grid.vegetation;
    // Independent derived layers, never inserted into ENVIRONMENT_MAPS_396 or the persistent raster cache.
    const result=mapPixels396({...grid.grid,samples:grid.grid.samples.map((s,i)=>s?{...s,snow01:values[i]??null}:null)},'snow');return {...result,available:values.some(v=>v!==null)};
  }
  environmentAvailable396():boolean{
    return !!this.surfaceWorldKey39&&!!this.surfaceHost39&&(this.model.kind==='PLANET'||this.model.kind==='MOON')&&!!this.model.primary.environmentFacts396;
  }
  private resolveEnvironment396():EnvironmentWorld396|null{
    if(this.environmentWorld396)return this.environmentWorld396;
    if(!this.environmentAvailable396()||(this.model.kind!=='PLANET'&&this.model.kind!=='MOON'))return null;
    const host=this.surfaceHost39!,facts=this.model.primary.environmentFacts396!;
    const material=host.surfaceMesh.material,map=material instanceof THREE.MeshStandardMaterial?material.map:null;
    const profile=canonicalSurfaceGeology396(host.planet,host.moon,map);
    if(!profile)return null;
    this.environmentWorld396=createEnvironmentWorld396(facts,profile,map);
    return this.environmentWorld396;
  }
  private attachPreviewSnowHF4(material:THREE.MeshStandardMaterial,planet?:ScientificPlanetPreviewVisual,moon?:ScientificMoonPreviewVisual,primary=false):{dispose():void}|null{
    const visual=planet??moon,facts=visual?.environmentFacts396??visual?.snowEnvironmentHF4,map=material.map;
    if(!facts||!map)return null;
    let world4012:EnvironmentWorld396|null|undefined;
    const factory4012=()=>{
      if(world4012!==undefined)return world4012;
      if(primary){const current=this.resolveEnvironment396();if(current)return world4012=current;}
      const profile=canonicalSurfaceGeology396(planet,moon,map);
      return world4012=profile?createEnvironmentWorld396(facts,profile,map):null;
    };
    const snow=attachSnowMaterialHF4(material,facts,factory4012,primary);
    const seasonal=planet?attachSeasonalMaterial4012(material,facts,factory4012,(planet.vegetationProfile?.floraSpeciesCount??0)>0):null;
    const entry=seasonal&&planet?{id:planet.planetId,facts,binding:seasonal}:null;
    if(entry){this.seasonBindings4012.add(entry);this.seasonLastDay4012=NaN;this.seasonTick4012=0;}
    if(!snow&&!seasonal)return null;
    return {dispose:()=>{snow?.dispose();seasonal?.dispose();if(entry)this.seasonBindings4012.delete(entry);}};
  }
  toggleEnvironmentMap396():void{
    if(this.environmentMapOpen396()){this.environmentMapOpen396.set(false);this.cancelEnvironmentMap396();this.seasonMapMode4012.set(false);this.seasonMapState4012=null;this.seasonMapGrid4012=null;return;}
    if(!this.surfaceAvailable39()||!this.environmentAvailable396())return;
    this.environmentMapOpen396.set(true);this.renderEnvironmentMap396();
  }
  chooseEnvironmentLayer396(value:string):void{
    const layer=ENVIRONMENT_MAPS_396.find(m=>m.id===value);if(!layer)return;
    this.environmentLayer396.set(layer.id);this.renderEnvironmentMap396();
  }
  private renderEnvironmentMap396():void{
    const world=this.resolveEnvironment396();if(!world||!this.environmentMapOpen396())return;
    if(!this.seasonMapMode4012()&&!this.environmentGrid396&&!this.environmentRasters398){
      if(!this.environmentMapLoading396())void this.buildEnvironmentMap396(world);
      return;
    }
    const result=this.seasonMapMode4012()?this.seasonMapPixels4012(world):this.environmentRasters398?.[this.environmentLayer396()]??(this.environmentGrid396?mapPixels396(this.environmentGrid396,this.environmentLayer396(),world.facts.biology!==null):null);
    if(!result)return;
    const canvas=this.canvasRef.nativeElement.ownerDocument.createElement('canvas');canvas.width=result.width;canvas.height=result.height;
    const ctx=canvas.getContext('2d');if(!ctx){this.environmentImage396.set(null);this.environmentLegend396.set(null);return;}
    const pixels=ctx.createImageData(result.width,result.height);pixels.data.set(result.rgba);ctx.putImageData(pixels,0,0);
    this.environmentLegend396.set(result);this.environmentImage396.set(canvas.toDataURL());
    const point=this.surfaceRegionSelected39();if(point)this.environmentPoint396(point.latitude,point.longitude);
  }
  private cancelEnvironmentMap396():void{
    this.environmentMapRequest396++;this.environmentMapLoading396.set(false);this.environmentMapError396.set(false);
  }
  private async buildEnvironmentMap396(world:EnvironmentWorld396):Promise<void>{
    const request=++this.environmentMapRequest396;
    const cancelled=()=>request!==this.environmentMapRequest396||!this.environmentMapOpen396()||this.environmentWorld396!==world;
    this.environmentMapLoading396.set(true);this.environmentMapError396.set(false);
    try{
      const key398=environmentKey398(world,'map',this.surfaceWorldKey39??'');
      const cached398=key398?surfaceResourceCache398.get<MapRasters398>(key398):undefined;
      const input398=cached398?null:inputForWorld398(world);
      const parallel398=input398?await runEnvironment398({kind:'map',input:input398},cancelled,10):null;
      if(cancelled())return;
      if(cached398&&validRasters398(cached398))this.environmentRasters398=cached398;
      else if(parallel398?.kind==='map'&&validRasters398(parallel398.rasters)){this.environmentRasters398=parallel398.rasters;rememberRasters398(key398,parallel398.rasters);}
      else{const grid=await mapGridAsync396(world,cancelled);if(!grid||cancelled())return;this.environmentGrid396=grid;}
      // Draw the layer currently selected, including changes while sampling.
      this.renderEnvironmentMap396();
    }catch{
      if(!cancelled())this.environmentMapError396.set(true);
    }finally{
      if(!cancelled())this.environmentMapLoading396.set(false);
    }
  }
  private environmentPoint396(lat:number,lon:number):void{
    if(!this.environmentMapOpen396())return;
    const world=this.resolveEnvironment396();
    if(this.seasonMapMode4012()){
      this.environmentPointRows396.set(world&&this.seasonMapState4012?seasonalRows4012(seasonalSample4012(world,lat,lon,this.seasonMapState4012)):[]);return;
    }
    const sample=world?.sample(lat,lon);this.environmentPointRows396.set(sample?environmentRows396(sample):[]);
  }
  pickEnvironmentMap396(event:MouseEvent):void{
    const image=event.currentTarget;if(!(image instanceof HTMLImageElement))return;
    const rect=image.getBoundingClientRect();if(rect.width<=0||rect.height<=0)return;
    const lat=90-180*Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height)),lon=-180+360*Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width));
    if(!this.surfacePickMode39())this.toggleSurfacePick39();
    this.setSurfaceRegion39(lat,lon);
  }
  environmentLocalAvailable396():boolean{
    const index=this.colonyInspectionIndexCOLVIS2();return index!==null&&this.environmentAvailable396()&&this.activeSurfaceMesh39(index)===this.surfaceHost39?.surfaceMesh;
  }
  toggleEnvironmentLocal396():void{
    if(this.environmentLocalOpen396()){this.environmentLocalOpen396.set(false);this.environmentLocalRows396.set([]);return;}
    if(!this.environmentLocalAvailable396())return;
    this.environmentLocalOpen396.set(true);this.environmentLocalAt396=0;this.environmentLocalKey396='';this.updateEnvironmentLocal396();
  }
  private updateEnvironmentLocal396():void{
    if(!this.environmentLocalOpen396()&&!this.seasonPanelOpen4012?.())return;
    const now=performance.now();if(now-this.environmentLocalAt396<300&&this.environmentLocalAt396!==0)return;
    this.environmentLocalAt396=now;
    const index=this.colonyInspectionIndexCOLVIS2();if(index===null||!this.environmentLocalAvailable396()){this.environmentLocalOpen396.set(false);this.environmentLocalRows396.set([]);this.seasonRows4012?.set([]);return;}
    const entry=this.activeSurfaceSite39(index),mesh=this.activeSurfaceMesh39(index);if(!entry||!mesh)return;
    const anchor=this.surfaceNavAnchor39??this.surfaceObserverLocal39??new THREE.Vector3();
    // Body-fixed position, never look direction or flight altitude.
    const contact=this.colonySurfaceContextT7e?.environmentWaterContact396?.(anchor.x,anchor.z)??undefined;
    // AQUA.1 samples coordinates on its curved water reference, not the
    // visually exaggerated terrain, a platform or the eye's altitude.
    const directionPoint=anchor.clone();if(contact?.referenceY!=null)directionPoint.y=contact.referenceY;
    const local=mesh.worldToLocal(entry.site.localToWorld(directionPoint));
    const c=(!this.surfaceNavAnchor39?(this.activeSurfaceRegion39()??this.colonyCoordinates39(index)):null)??surfaceCoordinateFromDirection39(local.x,local.y,local.z);if(!c)return;
    const key=`${c.latitude}/${c.longitude}/${contact?.kind??''}/${contact?.shore??''}/${contact?.hydrology?.kind??''}`;
    const world=this.resolveEnvironment396();
    if(this.seasonPanelOpen4012?.()&&(this.seasonLocalTick4012===0||now-this.seasonLocalTick4012>=500)){
      this.seasonLocalTick4012=now;
      const state=this.seasonCurrent4012;
      if(!this.seasonEnabled4012())this.seasonRows4012.set([{label:'Estado estacional',value:'Representación desactivada'}]);
      else this.seasonRows4012.set(world&&state?seasonalRows4012(seasonalSample4012(world,c.latitude,c.longitude,state,contact)):seasonalRows4012(null));
    }
    if(!this.environmentLocalOpen396()||key===this.environmentLocalKey396)return;
    this.environmentLocalKey396=key;const sample=world?.sample(c.latitude,c.longitude,contact);
    this.environmentLocalRows396.set(sample?environmentRows396(sample):[]);
  }
  private surfaceHost39:SurfaceHostBinding39|null=null;
  private naturalSurfaceSite39:LocalSurfaceSite39|null=null;
  private surfaceNearbyColony39=false;
  private surfaceObserverLocal39:THREE.Vector3|null=null;
  // NAV.1: independent of the selected geographic marker and celestial frame.
  private surfaceNavAnchor39:THREE.Vector3|null=null;
  private readonly surfaceNavKeys39=new Set<string>();
  private readonly surfaceNavTouches39=new Map<number,NavTouch39>();
  private surfaceNavShift39=false;
  private surfaceNavPan39=false;
  private surfaceNavMultiTouch39=false;
  private surfaceTemporal39:SurfaceTemporalSnapshot39|null=null;
  private surfaceOrbitalReturn39:SurfaceOrbitalReturn39|null=null;
  readonly surfaceOrbitalPlaceholderHeight39=signal(0);
  readonly surfaceFeedback39=signal('');
  private surfaceMesh39:THREE.Mesh|null=null;
  private surfaceMarker39:THREE.Mesh<THREE.RingGeometry,THREE.MeshBasicMaterial>|null=null;
  private surfacePreviousAutoRotate39:boolean|null=null;
  private surfacePrewarmPERF1:(()=>void)|null=null;
  private surfacePrewarmMapPERF1:THREE.Texture|null=null;
  private surfaceOpenPERF1:SurfaceOpenPERF1|null=null;
  private surfaceAnchorPERF403:{key:string;position:THREE.Vector3;quaternion:THREE.Quaternion}|null=null;
  private prepareSurfacePERF1():void{
    const material=this.surfaceHost39?.surfaceMesh.material;
    const map=material instanceof THREE.MeshStandardMaterial?material.map:null;
    if(!map||this.surfacePrewarmMapPERF1===map)return;
    this.surfacePrewarmPERF1?.();this.surfacePrewarmMapPERF1=map;
    const atlasCancel=prewarmSurfacePERF1(map);let cancelled398=false;
    this.surfacePrewarmPERF1=()=>{cancelled398=true;atlasCancel?.();};
    const host=this.surfaceHost39;
    // Derive the exact world material seed, without running the climate grid.
    if(host&&typeof Worker!=='undefined'){
      const profile=canonicalSurfaceGeology396(host.planet,host.moon,map);
      if(profile)prewarmMaterial398(profile.seed,!!host.moon,()=>cancelled398||this.surfacePrewarmMapPERF1!==map);
    }
  }
  private cancelSurfacePrewarmPERF1():void{
    this.surfacePrewarmPERF1?.();this.surfacePrewarmPERF1=null;this.surfacePrewarmMapPERF1=null;
  }


  surfaceAvailable39():boolean {
    return !!this.surfaceWorldKey39&&this.renderState()==='ready'&&!!this.surfaceMesh39&&
      this.colonyInspectionIndexCOLVIS2()===null&&this.surfaceHost39!==null&&surfaceWorld39(this.model)!==null;
  }
  toggleSurfacePick39():void{
    if(this.surfacePickMode39()){this.clearSurfaceSelection39();return;}
    if(!this.surfaceAvailable39())return;
    this.surfacePreviousAutoRotate39=this.autoRotate();this.autoRotate.set(false);
    this.surfacePickMode39.set(true);this.surfaceFeedback39.set('Selecciona un punto del globo o introduce sus coordenadas.');
    this.prepareSurfacePERF1();
  }
  selectCoordinates39(latitude:string,longitude:string):void{
    if(!this.surfacePickMode39())return;
    if(!latitude.trim()||!longitude.trim()){this.surfaceFeedback39.set('Introduce ambas coordenadas.');return;}
    const lat=Number(latitude),lon=Number(longitude);
    if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90){this.surfaceFeedback39.set('Latitud entre −90° y 90°; longitud numérica.');return;}
    this.setSurfaceRegion39(lat,lon);
  }
  private setSurfaceRegion39(latitude:number,longitude:number):void{
    const mesh=this.surfaceMesh39,world=surfaceWorld39(this.model),key=this.surfaceWorldKey39;
    if(!mesh||!world||!key)return;
    const region=surfaceRegion39(key,world.variant,latitude,longitude);
    if(!region){this.surfaceFeedback39.set('Coordenadas o identidad de mundo no válidas.');return;}
    mesh.updateWorldMatrix(true,false);mesh.geometry.computeBoundingSphere();
    const r=mesh.geometry.boundingSphere?.radius??0;if(!(r>0))return;
    const dir=new THREE.Vector3(...surfaceDirection39(region));
    const start=mesh.localToWorld(dir.clone().multiplyScalar(r*3)),centre=mesh.getWorldPosition(new THREE.Vector3());
    const ray=new THREE.Raycaster(start,centre.clone().sub(start).normalize());
    let hit=ray.intersectObject(mesh,false)[0];
    if(!hit&&Math.abs(region.latitude)===90){
      const probe=mesh.localToWorld(dir.clone().add(new THREE.Vector3(1e-8,0,0)).normalize().multiplyScalar(r*3));
      ray.set(probe,centre.clone().sub(probe).normalize());hit=ray.intersectObject(mesh,false)[0];
    }
    if(!hit){this.surfaceFeedback39.set('No se puede seleccionar esa región de la malla.');return;}
    if(!this.surfaceMarker39){
      this.surfaceMarker39=new THREE.Mesh(new THREE.RingGeometry(.012,.018,32),new THREE.MeshBasicMaterial({color:0x60edff,side:THREE.DoubleSide,depthTest:true,depthWrite:false,toneMapped:false}));
      this.surfaceMarker39.name='GENESIS 39.1 marcador geográfico';mesh.add(this.surfaceMarker39);
    }
    this.surfaceMarker39.scale.setScalar(r);
    this.surfaceMarker39.position.copy(mesh.worldToLocal(hit.point.clone())).addScaledVector(dir,r*.0025);
    this.surfaceMarker39.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),dir);
    this.rememberSurfaceAnchor403(mesh,region,hit.point);
    this.surfaceRegionSelected39.set(region);this.environmentPoint396(region.latitude,region.longitude);this.surfaceFeedback39.set('Región seleccionada. Puedes abrir el paisaje local.');
    this.prepareSurfacePERF1();
  }
  /** Coordinates are read from the same native mesh as the orbital marker. */
  colonyCoordinates39(index:number):SurfaceRegion39|null{
    const key=this.surfaceWorldKey39,world=surfaceWorld39(this.model);
    if(!key||!world)return null;
    const candidate=this.infrastructureVisuals.flatMap(entry=>entry.visual.colonialSitesCOLVIS2.map(colony=>({entry,colony})))[index];
    if(!candidate||candidate.entry.surfaceMesh!==this.surfaceMesh39)return null;
    candidate.colony.site.updateWorldMatrix(true,false);
    candidate.entry.surfaceMesh.updateWorldMatrix(true,false);
    const point=candidate.entry.surfaceMesh.worldToLocal(candidate.colony.site.getWorldPosition(new THREE.Vector3()));
    const coord=surfaceCoordinateFromDirection39(point.x,point.y,point.z);
    return coord?surfaceRegion39(key,world.variant,coord.latitude,coord.longitude):null;
  }
  surfaceColonies39():readonly {index:number;region:SurfaceRegion39}[]{
    return this.colonyInspectionChoicesCOLVIS2().flatMap(index=>{
      const region=this.colonyCoordinates39(index);return region?[{index,region}]:[];
    });
  }
  selectColonyRegion39(index:number):void{
    const region=this.colonyCoordinates39(index);if(!region||!this.surfacePickMode39())return;
    this.setSurfaceRegion39(region.latitude,region.longitude);
    if(surfaceCoordinateEqual39(this.surfaceRegionSelected39()??{latitude:NaN,longitude:NaN},region))
      this.surfaceFeedback39.set('Centro geográfico de la colonia confirmada. Se abrirá su paisaje existente.');
  }
  private pickSurface39(clientX:number,clientY:number):void{
    const mesh=this.surfaceMesh39,camera=this.camera;if(!mesh||!camera)return;
    // Clicking an optical colony locator explicitly selects its centre, not
    // an arbitrary point of the enlarged ring. Free coordinate input remains free.
    const colony=this.findColonyAtPointer39(clientX,clientY,0,true);
    if(colony!==null){this.selectColonyRegion39(colony);return;}
    const rect=this.canvasRef.nativeElement.getBoundingClientRect();if(rect.width<=0||rect.height<=0)return;
    this.scene?.updateMatrixWorld(true);camera.updateMatrixWorld(true);
    const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((clientX-rect.left)/rect.width*2-1,1-(clientY-rect.top)/rect.height*2),camera);
    const hit=ray.intersectObject(mesh,false)[0];
    if(!hit){this.surfaceFeedback39.set('Pulsa sobre la superficie del cuerpo de esta ficha.');return;}
    const point=mesh.worldToLocal(hit.point.clone());const coord=surfaceCoordinateFromDirection39(point.x,point.y,point.z);
    if(coord)this.setSurfaceRegion39(coord.latitude,coord.longitude);
  }
  openSurface39():void{
    const region=this.surfaceRegionSelected39(),host=this.surfaceHost39;
    if(!region||!host||!this.surfaceAvailable39())return;
    this.surfaceOpenPERF1=new SurfaceOpenPERF1(`${region.latitude}/${region.longitude}`);
    this.cancelSurfacePrewarmPERF1();
    const colonies=this.surfaceColonies39();
    const existing=colonies.find(item=>surfaceCoordinateEqual39(item.region,region));
    const nearby=existing?null:colonies.map(item=>{
      const site=this.activeSurfaceSite39(item.index);
      return {index:item.index,distance:site?surfaceColonyLocalDistance39(item.region,region,site.footprintScene,site.bodyRadiusScene):Infinity};
    }).filter(item=>item.distance<=SURFACE_COLONY_NEAR_FOOTPRINTS_39).sort((a,b)=>a.distance-b.distance||a.index-b.index)[0]??null;
    // All surface entry points now share the colonial renderer. No second
    // canvas, frozen sky snapshot, synthetic settlement or duplicate clock.
    this.surfaceExplorationActive39.set(true);
    this.activeSurfaceRegion39.set(region);
    if(existing){this.inspectColonyCOLVIS2(existing.index);return;}
    if(nearby){this.surfaceNearbyColony39=true;this.inspectColonyCOLVIS2(nearby.index);return;}
    const mesh=host.surfaceMesh;
    const anchorKey=this.surfaceAnchorKey403(mesh,host.parent,region);
    const previousAnchor=anchorKey&&this.surfaceAnchorPERF403?.key===anchorKey?this.surfaceAnchorPERF403:null;
    const site=new THREE.Group();site.name='GENESIS 39.1-HF2 región natural (sin infraestructura inventada)';
    if(previousAnchor){site.position.copy(previousAnchor.position);site.quaternion.copy(previousAnchor.quaternion);}
    else{
      const point=this.surfaceNativePoint39(mesh,region);
      if(!point){this.abortSurface39('La región carece de apoyo sobre la malla nativa.');return;}
      const centre=mesh.getWorldPosition(new THREE.Vector3());
      // Same body-relative hierarchy and units as the existing colonial anchors.
      site.position.copy(host.parent.worldToLocal(point));
      const localCentre=host.parent.worldToLocal(centre.clone());
      site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),site.position.clone().sub(localCentre).normalize());
      this.surfaceAnchorPERF403=anchorKey?{key:anchorKey,position:site.position.clone(),quaternion:site.quaternion.clone()}:null;
    }
    this.surfaceOpenPERF1?.counter('anchorCache403',!!previousAnchor);
    host.parent.add(site);site.updateWorldMatrix(true,false);
    this.naturalSurfaceSite39={site,footprintScene:host.radius*SURFACE_FOOTPRINT_39,bodyRadiusScene:host.radius};
    this.inspectColonyCOLVIS2(NATURAL_SURFACE_INDEX_39);
  }
  private surfaceAnchorKey403(mesh:THREE.Mesh,parent:THREE.Object3D,region:SurfaceRegion39):string|null{
    const positionAttribute=mesh.geometry.getAttribute('position'),indexAttribute=mesh.geometry.getIndex();
    const cacheable=positionAttribute instanceof THREE.BufferAttribute&&Object.keys(mesh.geometry.morphAttributes).length===0;
    return cacheable?JSON.stringify([region.key,resourceIdentity398(mesh.geometry),resourceIdentity398(positionAttribute),positionAttribute.version,
      resourceIdentity398(indexAttribute),indexAttribute?.version,positionAttribute.normalized,resourceIdentity398(mesh.material),mesh.geometry.drawRange.start,mesh.geometry.drawRange.count,
      ...surfaceRelativeMatrix403(mesh,parent).elements]):null;
  }
  private rememberSurfaceAnchor403(mesh:THREE.Mesh,region:SurfaceRegion39,point:THREE.Vector3):void{
    const host=this.surfaceHost39;if(!host||host.surfaceMesh!==mesh)return;
    const key=this.surfaceAnchorKey403(mesh,host.parent,region);if(!key||this.surfaceAnchorPERF403?.key===key)return;
    const position=host.parent.worldToLocal(point.clone()),centre=host.parent.worldToLocal(mesh.getWorldPosition(new THREE.Vector3()));
    const quaternion=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),position.clone().sub(centre).normalize());
    this.surfaceAnchorPERF403={key,position,quaternion};
  }
  private surfaceNativePoint39(mesh:THREE.Mesh,region:SurfaceRegion39):THREE.Vector3|null{
    const dir=new THREE.Vector3(...surfaceDirection39(region));
    this.scene?.updateMatrixWorld(true);mesh.updateWorldMatrix(true,false);
    mesh.geometry.computeBoundingSphere();const radius=mesh.geometry.boundingSphere?.radius??0;
    if(!(radius>0))return null;
    const centre=mesh.getWorldPosition(new THREE.Vector3());
    const start=mesh.localToWorld(dir.clone().multiplyScalar(radius*3));
    const ray=new THREE.Raycaster(start,centre.clone().sub(start).normalize());
    let hit=ray.intersectObject(mesh,false)[0];
    if(!hit&&Math.abs(region.latitude)===90){
      const probe=mesh.localToWorld(dir.clone().add(new THREE.Vector3(1e-8,0,0)).normalize().multiplyScalar(radius*3));
      ray.set(probe,centre.clone().sub(probe).normalize());hit=ray.intersectObject(mesh,false)[0];
    }
    return hit?.point.clone()??null;
  }
  private resolveSurfaceObserver39(index:number):boolean{
    this.surfaceObserverLocal39=null;
    if(!this.surfaceNearbyColony39)return true;
    const region=this.activeSurfaceRegion39(),mesh=this.activeSurfaceMesh39(index),target=this.activeSurfaceSite39(index);
    if(!region||!mesh||!target)return false;
    const point=this.surfaceNativePoint39(mesh,region);
    if(!point)return false;
    const local=target.site.worldToLocal(point);
    const ground=this.colonySurfaceContextT7e?.sampleGroundAt(local.x,local.z);
    if(ground===undefined||ground===null||!Number.isFinite(ground))return false;
    this.surfaceObserverLocal39=new THREE.Vector3(local.x,ground,local.z);
    return true;
  }
  private abortSurface39(message:string):void{
    this.surfaceOpenPERF1=null;
    this.naturalSurfaceSite39?.site.removeFromParent();this.naturalSurfaceSite39=null;
    this.surfaceExplorationActive39.set(false);this.activeSurfaceRegion39.set(null);
    this.surfaceNearbyColony39=false;this.surfaceObserverLocal39=null;
    this.surfaceFeedback39.set(message);
  }
  private clearSurfaceSelection39():void{
    this.cancelSurfacePrewarmPERF1();
    this.surfacePickMode39.set(false);this.surfaceRegionSelected39.set(null);this.surfaceFeedback39.set('');
    if(this.surfaceMarker39){this.surfaceMarker39.removeFromParent();this.surfaceMarker39.geometry.dispose();this.surfaceMarker39.material.dispose();this.surfaceMarker39=null;}
    if(this.surfacePreviousAutoRotate39!==null){this.autoRotate.set(this.surfacePreviousAutoRotate39);this.surfacePreviousAutoRotate39=null;}
  }

  readonly renderState =
    signal<ScientificBodyPreviewRenderState>(
      'initializing',
    );

  readonly contextEnabled =
    signal(false);

  readonly autoRotate =
    signal(true);

  readonly artificialSatellitesVisible =
    signal(false);

  /** HF4h-R4: temporary optical inspection, not an astronomical time change. */
  readonly ficheNightModeHF4hR4=signal(false);
  private readonly ficheNightUniformHF4hR4={value:0};
  private ficheNightLegacyBindingHF4hR4:{weights:THREE.Vector3;homeFlags?:THREE.Vector2}|null=null;
  ficheNightAvailableHF4hR4():boolean{
    return this.model.kind===ScientificBodyPreviewKind.PLANET||this.model.kind===ScientificBodyPreviewKind.MOON;
  }
  ficheNightActiveHF4hR4():boolean{
    return this.ficheNightAvailableHF4hR4()&&this.ficheNightModeHF4hR4()&&
      this.colonyInspectionIndexCOLVIS2()===null&&!this.surfaceExplorationActive39();
  }
  toggleFicheNightHF4hR4():void{
    if(!this.ficheNightAvailableHF4hR4()||this.colonyInspectionIndexCOLVIS2()!==null||this.surfaceExplorationActive39())return;
    this.ficheNightModeHF4hR4.update(value=>!value);
  }


  /** COLVIS.2: null = original body framing; index = verified colony close-up. */
  readonly colonyInspectionIndexCOLVIS2=signal<number|null>(null);
  private colonyInspectionZoomCOLVIS2=1;
  readonly colonyInspectionViewCOLSURF3=signal<'COLONY'|'PANORAMA'>('COLONY');
  /** T7n: cámara orbital alrededor de la colonia, sin rotar el cuerpo ni sus luces. */
  private colonyOrbitAzimuthT7n=0;
  private colonyOrbitElevationT7n=AERIAL_ELEVATION_DEFAULT_39;
  private aerialPoseCacheHF1:{site:THREE.Object3D;key:string;pose:AerialPose39;envelope:AerialEnvelope39;anchorX:number;anchorZ:number;heightRatio409HF1:number|null}|null=null;
  /** N2: modo alternativo; ORBIT conserva 100% el encuadre T7n. */
  readonly colonyCameraModeN2=signal<'ORBIT'|'FREE'>('ORBIT');
  readonly aerialAltitudeLabelHF4i=signal<string|null>(null);
  /** N2.P1: pausa únicamente el reloj astronómico, nunca el render ni la cámara. */
  readonly colonyAnimationPausedN2=signal(false);
  readonly colonySpeedIndexHF12=signal(0);
  readonly colonyTimeDirectionHF15=signal<HF15Direction>(1);
  setColonyTimeDirectionHF15(direction:HF15Direction):void{
    if(this.colonyInspectionIndexCOLVIS2()===null|| (direction!==1&&direction!==-1))return;
    this.colonyTimeDirectionHF15.set(direction);
    this.visualClock407?.configure({direction},performance.now());
  }
  /** Confirmed systems share the physical clock; standalone legacy previews retain their local policy. */
  readonly skyTimeMode401=signal<SkyTimeMode401>('INSPECTION');
  private visualClock407:SkyClock407|null=null;
  readonly sharedClockFactor407=signal<number|null>(null);
  readonly eventsOpen407=signal(false);
  readonly eventFeedback407=signal('');
  readonly eventStar407=signal('');
  readonly eventMoon407=signal('');
  readonly eventPlanet409=signal('');
  readonly eventSecondMoon409=signal('');
  readonly calendarLimit409=signal(30);
  readonly calendarGroup409=signal<CalendarGroup409|'ALL'>('ALL');
  readonly calendarRows409=signal<readonly CalendarRow409[]>([]);
  readonly calendarBusy409=signal(false);
  readonly calendarNote409=signal('');
  readonly calendarSite409=signal('');
  readonly calendarDay409=signal(0);
  readonly calendarProgress409=signal({completed:0,total:0});
  readonly calendarShowUnresolved409=signal(true);
  private calendarWorker409:Worker|null=null;
  private calendarTimer409:ReturnType<typeof setTimeout>|null=null;
  private calendarGeneration409=0;
  private calendarObserver409:string|null=null;
  private calendarSnapshot409:typeof this.colonyPlanetSkyHF14=null;
  private calendarTick409=-Infinity;
  private syncVisualClock407():void{
    const clock=this.visualClock407;if(!clock)return;
    const state=clock.state;
    this.skyTimeMode401.set(state.mode);this.sharedClockFactor407.set(state.factor);
    this.colonyTimeDirectionHF15.set(state.direction);this.colonyAnimationPausedN2.set(state.paused);
    const index=HF12_SPEEDS.findIndex(s=>s.factor===state.factor);if(index>=0)this.colonySpeedIndexHF12.set(index);
  }
  private applyVisualDay407(day:number):void{
    // The astronomical clock is consumed only by the surface inspector.
    if(this.colonyInspectionIndexCOLVIS2()===null)return;
    this.localSimulationDay=day;this.localSpinSimulationDay=day;
    const cadence=this.colonySkyCadenceN1;
    if(cadence)this.colonySkyElapsedRealSecondsN1=(day-this.colonyOrbitEpochSimulationDayN1)/cadence.daysPerRealSecond;
    this.updateLocalOrbitalDynamics();this.updateLocalSpinDynamics();
  }
  private setInspectionRate407():void{
    // HF7: the default is already INSPECTION; select the rate for the active view.
    if(!this.visualClock407)return;
    const rate=this.colonyInspectionIndexCOLVIS2()!==null&&this.colonySkyCadenceN1
      ?this.colonySkyCadenceN1.daysPerRealSecond/2880
      :(this.colonyPlanetSkyHF14?.simulation.playbackDaysPerRealSecond??1/86400);
    this.visualClock407.setInspectionRate(rate,performance.now());
  }
  resetVisualTime407():void{
    const clock=this.visualClock407;if(!clock||this.colonyInspectionIndexCOLVIS2()===null)return;
    clock.reset(performance.now());this.syncVisualClock407();this.applyVisualDay407(clock.initialDay);
    this.skyPanelTick401=-Infinity;this.eventFeedback407.set('Tiempo visual inicial restablecido.');
    if(this.eventsOpen407?.())this.invalidateCalendar409('Tiempo inicial restablecido. Actualiza el calendario.');
  }
  clockMinimum407():boolean{return this.visualClock407?this.colonySpeedHF12().factor===SKY_SPEEDS407[0]:this.colonySpeedIndexHF12()===0;}
  clockMaximum407():boolean{return this.visualClock407?this.colonySpeedHF12().factor===SKY_SPEEDS407[SKY_SPEEDS407.length-1]:this.colonySpeedIndexHF12()===this.colonyMaxSpeedIndexHF12;}
  sharedClockAvailable407():boolean{return !!this.visualClock407;}
  private orientation407(){
    const q=this.root?.getWorldQuaternion(new THREE.Quaternion())??new THREE.Quaternion();
    return {x:new THREE.Vector3(1,0,0).applyQuaternion(q),y:new THREE.Vector3(0,1,0).applyQuaternion(q),z:new THREE.Vector3(0,0,1).applyQuaternion(q)};
  }
  eventStars407():readonly {id:string;label:string}[]{
    return this.colonyProjectedStars402.filter(s=>s.luminositySolar!==null&&s.luminositySolar>0).map(s=>({id:s.id,label:s.label}));
  }
  eventMoons407():readonly {id:string;label:string}[]{return this.lunarModelsHF11R3().filter(moon=>moon.moonOrdinal!==this.colonyInspectedMoonHF11R1?.moonOrdinal).map(moon=>({id:String(moon.moonOrdinal),label:moon.title}));}
  eventPlanets409():readonly {id:string;label:string}[]{
    const snapshot=this.colonyPlanetSkyHF14,host=this.colonyInspectedPlanetHF11R1??this.colonyHostPlanetHF11R1();
    return snapshot?[...snapshot.planets,...(snapshot.pulsarPlanetVisuals??[])].filter(p=>p.id!==host?.planetId&&Number.isFinite(p.physicalRadiusEarthCOLVIS1)&& (p.physicalRadiusEarthCOLVIS1??0)>0).map(p=>({id:p.id,label:p.title})):[];
  }
  toggleEvents407():void{
    const open=!this.eventsOpen407();this.eventsOpen407.set(open);this.eventFeedback407.set('');
    if(open){
      this.eventStar407.set(this.eventStars407()[0]?.id??'');this.eventMoon407.set(this.eventMoons407()[0]?.id??'');
      this.eventPlanet409.set(this.eventPlanets409()[0]?.id??'');this.eventSecondMoon409.set(this.eventMoons407().find(m=>m.id!==this.eventMoon407())?.id??'');this.refreshCalendar409();
    }else this.invalidateCalendar409('');
  }
  private stopCalendar409():void{
    this.calendarGeneration409=(this.calendarGeneration409??0)+1;
    this.calendarWorker409?.terminate();this.calendarWorker409=null;
    if(this.calendarTimer409!=null)clearTimeout(this.calendarTimer409);this.calendarTimer409=null;
    this.calendarBusy409?.set(false);
  }
  private invalidateCalendar409(message:string):void{
    this.stopCalendar409();this.calendarObserver409=null;this.calendarSnapshot409=null;
    this.calendarRows409?.set([]);this.calendarSite409?.set('');this.calendarProgress409?.set({completed:0,total:0});
    this.calendarNote409?.set(message);
  }
  changeCalendarTarget409(kind:'star'|'moon'|'planet'|'secondMoon'|'limit',value:string):void{
    if(kind==='star')this.eventStar407.set(value);
    else if(kind==='moon'){this.eventMoon407.set(value);if(this.eventSecondMoon409()===value)this.eventSecondMoon409.set(this.eventMoons407().find(m=>m.id!==value)?.id??'');}
    else if(kind==='secondMoon')this.eventSecondMoon409.set(value);
    else if(kind==='planet')this.eventPlanet409.set(value);
    else this.calendarLimit409.set(Number(value));
    this.invalidateCalendar409('Selección modificada. Pulsa Calcular próximos acontecimientos.');
  }
  cancelCalendar409():void{
    this.stopCalendar409();this.calendarNote409.set('Búsqueda cancelada. Se conservan solo los resultados ya calculados.');
  }
  calendarVisibleRows409():readonly CalendarRow409[]{
    return this.calendarRows409().filter(row=>(this.calendarGroup409()==='ALL'||row.group===this.calendarGroup409())&&(this.calendarShowUnresolved409()||row.prediction.day!==null));
  }
  calendarDuration409(days:number):string{return calendarDuration409(days);}
  calendarRemaining409(day:number):string{
    const delta=day-this.calendarDay409();
    return Math.abs(delta)*86400<1?'Ahora':delta>0?`En ${calendarDuration409(delta)}`:`Hace ${calendarDuration409(delta)}`;
  }
  private calendarLocationKey409():string|null{
    const observer=this.skyObserverSample402;return observer?calendarObserverKey409(observer.frame,observer.heightMeters):null;
  }
  private updateCalendar409():void{
    if(!this.eventsOpen407?.())return;
    const now=performance.now();if(now-this.calendarTick409<250)return;this.calendarTick409=now;
    this.calendarDay409.set(this.localSimulationDay);
    if(this.calendarObserver409!==null&&(this.calendarObserver409!==this.calendarLocationKey409()||this.calendarSnapshot409!==this.colonyPlanetSkyHF14))
      this.invalidateCalendar409('Ha cambiado la ubicación o el sistema. Actualiza el calendario para obtener predicciones locales.');
  }
  refreshCalendar409():void{
    this.invalidateCalendar409('');this.eventFeedback407.set('');
    const clock=this.visualClock407,snapshot=this.colonyPlanetSkyHF14,index=this.colonyInspectionIndexCOLVIS2();
    const moon=this.colonyInspectedMoonHF11R1,planet=this.colonyInspectedPlanetHF11R1??this.colonyHostPlanetHF11R1();
    const mesh=index===null?null:this.activeSurfaceMesh39(index),observer=this.skyObserverSample402,root=this.root;
    const key=this.calendarLocationKey409();
    if(!clock||!snapshot||!planet||!mesh||!observer||!root||key===null){this.calendarNote409.set('No resuelto: falta una geometría astronómica local confirmada.');return;}
    const selection=this.calendarLimit409();let limit:number|undefined=selection>0?selection:undefined;
    if(selection===-1){
      const host=[...snapshot.planets,...(snapshot.pulsarPlanetVisuals??[])].find(p=>p.id===planet.planetId);
      const orbit=snapshot.orbits.find(o=>o.id===host?.orbitId);
      limit=moon?.orbit.orbitalPeriodDays??snapshot.motions.find(m=>m.id===orbit?.motionId)?.periodDays;
    }else if(selection===-2){
      const spin=moon?.spin??planet.spin,motion=moon?localScientificMoonMotion(moon,1):undefined;
      limit=skyRotation405(spin,moon?'moon':'planet',motion?.periodDays??null,motion)?.periodDays;
    }
    if(selection<0&&(!(limit!==undefined&&Number.isFinite(limit)&&limit>0))){this.calendarNote409.set('No resuelto: período de referencia insuficiente. Selecciona un intervalo físico fijo.');return;}
    if(limit!==undefined)limit=Math.min(limit,3650);
    const plain=(v:{x:number;y:number;z:number})=>({x:v.x,y:v.y,z:v.z});
    const basis=(q:THREE.Quaternion)=>({x:plain(new THREE.Vector3(1,0,0).applyQuaternion(q)),y:plain(new THREE.Vector3(0,1,0).applyQuaternion(q)),z:plain(new THREE.Vector3(0,0,1).applyQuaternion(q))});
    const star=this.eventStars407().find(s=>s.id===this.eventStar407());
    const targetMoon=this.eventMoons407().find(m=>m.id===this.eventMoon407());
    const targetPlanet=this.eventPlanets409().find(p=>p.id===this.eventPlanet409());
    const secondMoon=this.eventMoons407().find(m=>m.id===this.eventSecondMoon409()&&m.id!==targetMoon?.id);
    const queries=calendarQueries409(star?.label??'',targetMoon?.label??'',targetPlanet?.label??'',moon?planet.title:'',secondMoon?.label??'');
    const input:CalendarInput409={snapshot:{planets:snapshot.planets,pulsarPlanetVisuals:snapshot.pulsarPlanetVisuals,stars:snapshot.stars,motions:snapshot.motions,orbits:snapshot.orbits},
      planet:{planetId:planet.planetId,radiusEarth:planet.radiusEarth,spin:planet.spin},moon,moons:this.lunarModelsHF11R3(),day:this.localSimulationDay,
      starId:star?.id??'',moonId:targetMoon?.id??'',planetId409:targetPlanet?.id,secondMoonId409:secondMoon?.id,limitDays409:limit,
      references:this.colonyReferenceSources403.map(s=>({...plain(s),sourceStarId:s.sourceStarId,weight01:s.weight01,physicallyResolved:s.physicallyResolved})),
      orientation:basis(root.getWorldQuaternion(new THREE.Quaternion())),bodyBasis:basis(mesh.getWorldQuaternion(new THREE.Quaternion())),
      observerBody:plain(observer.positionBodyRadii),observerUp:plain(observer.frame.up)};
    const request:CalendarRequest409={input,queries};
    this.calendarObserver409=key;this.calendarSnapshot409=snapshot;this.calendarDay409.set(input.day);
    this.calendarSite409.set(`${observer.frame.latitudeDegrees.toFixed(4)}° / ${observer.frame.longitudeDegrees.toFixed(4)}° · ${observer.heightMeters===null?'altura no resuelta':`${Math.round(observer.heightMeters).toLocaleString('es-ES')} m sobre terreno`}`);
    this.calendarProgress409.set({completed:0,total:queries.length});this.calendarBusy409.set(true);
    this.calendarNote409.set('Calculando predicciones geométricas. El reloj no se modifica.');
    const generation=this.calendarGeneration409;
    const receive=(response:CalendarResponse409):void=>{
      if(generation!==this.calendarGeneration409||!this.eventsOpen407())return;
      if('row' in response){this.calendarRows409.update(rows=>calendarSort409([...rows,response.row]));this.calendarProgress409.update(p=>({...p,completed:p.completed+1}));}
      else{this.stopCalendar409();this.calendarNote409.set('Búsqueda finalizada. No localizado no significa que el acontecimiento sea imposible.');}
    };
    // Worker is created only on request, never during surface opening or rendering.
    if(typeof Worker!=='undefined'){
      try{
        const worker=new Worker(new URL('./sky-calendar-409.worker',import.meta.url),{type:'module'});this.calendarWorker409=worker;
        worker.onmessage=({data}:MessageEvent<CalendarResponse409>)=>receive(data);
        worker.onerror=()=>{if(generation===this.calendarGeneration409){this.stopCalendar409();this.calendarNote409.set('No se pudo completar la búsqueda en segundo plano. Los resultados parciales se conservan.');}};
        worker.postMessage(request);return;
      }catch{this.calendarWorker409?.terminate();this.calendarWorker409=null;}
    }
    // Restricted environments: yield between small bounded searches.
    this.calendarNote409.set('Búsqueda con presupuesto reducido (sin procesador en segundo plano).');
    let next=0;
    const run=():void=>{
      if(generation!==this.calendarGeneration409||!this.eventsOpen407())return;
      if(next>=queries.length){receive({done:true});return;}
      const query=queries[next++];
      try{receive({row:calculateCalendarRow409({...input,maxSamples409:256},query)});}catch{receive({row:{...query,prediction:{day:null,status:'UNRESOLVED',message:'No resuelto: geometría orbital insuficiente.',examinedDays:0,samples:0,stepDays:null}}});}
      if(generation===this.calendarGeneration409)this.calendarTimer409=setTimeout(run,0);
    };
    this.calendarTimer409=setTimeout(run,0);
  }
  jumpCalendar409(day:number|null|undefined):void{
    const clock=this.visualClock407;
    if(!clock||this.colonyInspectionIndexCOLVIS2()===null||typeof day!=='number'||!Number.isFinite(day)||this.calendarObserver409===null||this.calendarObserver409!==this.calendarLocationKey409()||this.calendarSnapshot409!==this.colonyPlanetSkyHF14){this.calendarNote409.set('No se puede utilizar esta predicción. Actualiza el calendario.');return;}
    if(!this.calendarRows409().some(row=>row.prediction.day===day||row.prediction.ingressDay===day||row.prediction.egressDay===day))return;
    if(!clock.jump(day,performance.now()))return;
    this.syncVisualClock407();this.applyVisualDay407(day);this.calendarDay409.set(day);
    this.skyPanelTick401=-Infinity;this.eventFeedback407.set('Acontecimiento seleccionado. Tiempo físico en pausa.');
  }
  jumpToEvent407(event:SkyEvent407):void{
    const clock=this.visualClock407,snapshot=this.colonyPlanetSkyHF14,index=this.colonyInspectionIndexCOLVIS2();
    const moon=this.colonyInspectedMoonHF11R1,planet=this.colonyInspectedPlanetHF11R1??this.colonyHostPlanetHF11R1();
    const mesh=index===null?null:this.activeSurfaceMesh39(index),observer=this.skyObserverSample402,root=this.root;
    if(!clock||!snapshot||!planet||!mesh||!observer||!root){this.eventFeedback407.set('No resuelto: falta una geometría astronómica local confirmada.');return;}
    const spin=moon?.spin??planet.spin,orientation=this.orientation407();
    const q=mesh.getWorldQuaternion(new THREE.Quaternion()),rq=root.getWorldQuaternion(new THREE.Quaternion());
    const currentDay=this.localSimulationDay;
    const result=surfaceSkyEvent407({snapshot,planet,moon,moons:this.lunarModelsHF11R3(),day:currentDay,event,
      starId:this.eventStar407()||this.eventStars407()[0]?.id||'',moonId:this.eventMoon407()||this.eventMoons407()[0]?.id||'',
      references:this.colonyReferenceSources403,orientation,observerBody:observer.positionBodyRadii,
      observerUp:observer.frame.up,bodyToWorld:v=>new THREE.Vector3(v.x,v.y,v.z).applyQuaternion(q),
      orbitToWorld:v=>new THREE.Vector3(v.x,v.y,v.z).applyQuaternion(rq),
      spinAt:day=>visualSkySpin407(spin,moon?'moon':'planet',day,moon?localScientificMoonMotion(moon,1):undefined)});
    if(result.day===null){this.eventFeedback407.set(result.message);return;}
    clock.jump(result.day,performance.now());this.syncVisualClock407();this.applyVisualDay407(result.day);
    this.skyPanelTick401=-Infinity;this.eventFeedback407.set(result.message);
  }
  readonly compassOpen4010=signal(false);
  readonly labelsOpen4010=signal(false);
  readonly tracksOpen4010=signal(false);
  readonly compassData4010=signal<ReturnType<typeof compass4010>>(null);
  readonly labels4010=signal<readonly SkyLabel4010[]>([]);
  readonly targets4010=signal<readonly SkyTarget4010[]>([]);
  readonly selected4010=signal<string|null>(null);
  readonly selectedDetails4010=signal<SkyBodyDetails402|null>(null);
  readonly trackLines4010=signal<readonly string[]>([]);
  readonly trackNote4010=signal('Selecciona un cuerpo celeste para calcular su trayectoria.');
  readonly trackFollowingPlanet4010=signal(false);
  private track4010:SkyTrack4010|null=null;
  private trackLocation4010:string|null=null;
  private skyTick4010=-Infinity;
  private skyDetailTick4010=-Infinity;
  private skyPick4010:readonly SkyLabel4010[]=[];
  private resetOrientation4010():void{
    this.compassOpen4010?.set(false);this.labelsOpen4010?.set(false);this.tracksOpen4010?.set(false);
    this.compassData4010?.set(null);this.labels4010?.set([]);this.targets4010?.set([]);this.selected4010?.set(null);
    this.selectedDetails4010?.set(null);this.trackLines4010?.set([]);this.trackNote4010?.set('Selecciona un cuerpo celeste para calcular su trayectoria.');
    this.trackFollowingPlanet4010?.set(false);this.track4010=null;this.trackLocation4010=null;this.skyTick4010=-Infinity;this.skyDetailTick4010=-Infinity;this.skyPick4010=[];
  }
  toggleOrientation4010(mode:'compass'|'labels'|'tracks'):void{
    if(this.colonyInspectionIndexCOLVIS2()===null)return;
    if(mode==='compass')this.compassOpen4010.update(v=>!v);
    if(mode==='labels'){this.labelsOpen4010.update(v=>!v);if(!this.labelsOpen4010())this.labels4010.set([]);}
    if(mode==='tracks'){this.tracksOpen4010.update(v=>!v);if(this.tracksOpen4010())this.calculateTrack4010();else this.trackLines4010.set([]);}
    if(!this.labelsOpen4010()&&!this.tracksOpen4010())this.clearSky4010();
    this.skyTick4010=-Infinity;
  }
  angle4010(value:number|null):string{return degrees4010(value);}
  selectedTarget4010():SkyTarget4010|undefined{return this.targets4010().find(t=>t.key===this.selected4010());}
  selectSky4010(key:string):void{
    if(!this.targets4010().some(t=>t.key===key))return;
    this.selected4010.set(key);this.selectedDetails4010.set(null);this.skyDetailTick4010=-Infinity;
    if(this.tracksOpen4010())this.calculateTrack4010();
  }
  clearSky4010():void{this.selected4010.set(null);this.selectedDetails4010.set(null);this.track4010=null;this.trackLines4010.set([]);this.trackNote4010.set('Selecciona un cuerpo celeste para calcular su trayectoria.');}
  centreSky4010(follow=false):void{
    const t=this.selectedTarget4010();if(!t)return;
    if(t.kind==='star'){
      const i=this.colonyStellarSourcesN1.findIndex(s=>s.sourceStarId===t.id);if(i<0)return;
      if(follow&&this.colonyStarSelectedIndexN2()===i&&this.colonyStarFollowingN2()){this.toggleColonyStarFollowN2();return;}
      this.centreColonyStarN2(i);if(follow&&this.colonyCameraModeN2()==='FREE'&&!this.colonyStarFollowingN2())this.toggleColonyStarFollowN2();
    }else if(t.kind==='planet'){
      if(follow&&this.trackFollowingPlanet4010()&&this.colonyPlanetAimHF14===t.id){this.cancelColonyMoonTrackingN2();return;}
      this.centreColonyPlanetHF14(t.id);this.trackFollowingPlanet4010.set(follow&&this.colonyPlanetAimHF14===t.id);
    }else{
      if(follow&&this.colonyMoonSelectedIdN2()===t.id&&this.colonyMoonFollowingN2()){this.toggleColonyMoonFollowN2();return;}
      this.centreColonyMoonN2(t.id);if(follow&&this.colonyCameraModeN2()==='FREE'&&!this.colonyMoonFollowingN2())this.toggleColonyMoonFollowN2();
    }
  }
  followingSky4010():boolean{
    const t=this.selectedTarget4010();if(!t)return false;
    return t.kind==='star'?this.colonyStarFollowingN2()&&this.colonyStellarSourcesN1[this.colonyStarSelectedIndexN2()??-1]?.sourceStarId===t.id:
      t.kind==='planet'?this.trackFollowingPlanet4010()&&this.colonyPlanetAimHF14===t.id:this.colonyMoonFollowingN2()&&this.colonyMoonSelectedIdN2()===t.id;
  }
  skyRoute4010():readonly string[]|null{
    const t=this.selectedTarget4010(),snapshot=this.colonyPlanetSkyHF14;if(!t||!snapshot)return null;
    const host=this.colonyInspectedPlanetHF11R1??this.colonyHostPlanetHF11R1();
    if(t.kind==='planet'||t.kind==='host')return systemScenePlanetFicheRoute(snapshot,t.kind==='host'?host?.planetId??'':t.id);
    if(t.kind==='moon'){
      const matches=snapshot.moons.filter(m=>m.hostPlanetId===host?.planetId&&m.title===t.name);
      return matches.length===1?systemSceneMoonFicheRoute(snapshot,matches[0]!.id):null;
    }
    return t.kind==='star'?['/system',snapshot.address.galaxyIndex,snapshot.address.sectorKey,snapshot.address.galacticObjectIndex]:null; // No individual stellar/mega route in this context.
  }
  private trackInput4010():CalendarInput409|null{
    const snapshot=this.colonyPlanetSkyHF14,observer=this.skyObserverSample402,root=this.root;
    const index=this.colonyInspectionIndexCOLVIS2(),mesh=index===null?null:this.activeSurfaceMesh39(index);
    const moon=this.colonyInspectedMoonHF11R1,planet=this.colonyInspectedPlanetHF11R1??this.colonyHostPlanetHF11R1();
    if(!snapshot||!observer||!root||!mesh||!planet)return null;
    const plain=(v:{x:number;y:number;z:number})=>({x:v.x,y:v.y,z:v.z});
    const basis=(q:THREE.Quaternion)=>({x:plain(new THREE.Vector3(1,0,0).applyQuaternion(q)),y:plain(new THREE.Vector3(0,1,0).applyQuaternion(q)),z:plain(new THREE.Vector3(0,0,1).applyQuaternion(q))});
    return {snapshot:{planets:snapshot.planets,pulsarPlanetVisuals:snapshot.pulsarPlanetVisuals,stars:snapshot.stars,motions:snapshot.motions,orbits:snapshot.orbits},planet:{planetId:planet.planetId,radiusEarth:planet.radiusEarth,spin:planet.spin},moon,moons:this.lunarModelsHF11R3(),day:this.localSimulationDay,starId:'',moonId:'',references:this.colonyReferenceSources403.map(s=>({...plain(s),sourceStarId:s.sourceStarId,weight01:s.weight01,physicallyResolved:s.physicallyResolved})),orientation:basis(root.getWorldQuaternion(new THREE.Quaternion())),bodyBasis:basis(mesh.getWorldQuaternion(new THREE.Quaternion())),observerBody:plain(observer.positionBodyRadii),observerUp:plain(observer.frame.up)};
  }
  calculateTrack4010():void{
    this.track4010=null;this.trackLines4010.set([]);this.trackLocation4010=this.calendarLocationKey409();
    const target=this.selectedTarget4010(),input=this.trackInput4010();
    if(!target||!input){this.trackNote4010.set('Selecciona un cuerpo con geometría resuelta.');return;}
    this.track4010=apparentTrack4010(input,target);
    this.trackNote4010.set(this.track4010?`Trayectoria geométrica estimada desde el instante y ubicación de cálculo · ${calendarDuration409(this.track4010.days)} físicos. No incluye ocultación por relieve ni magnificación óptica.`:'No resuelta: datos insuficientes o sin recorrido sobre el horizonte de referencia.');
  }
  private updateOrientation4010():void{
    if(!this.compassOpen4010?.()&&!this.labelsOpen4010?.()&&!this.tracksOpen4010?.()&&!this.selected4010?.())return;
    const camera=this.camera,observer=this.skyObserverSample402,index=this.colonyInspectionIndexCOLVIS2();
    const mesh=index===null?null:this.activeSurfaceMesh39(index),night=this.colonyNightN1,snapshot=this.colonyPlanetSkyHF14;
    if(!camera||!mesh||!observer||!night)return;
    const now=performance.now();if(now-this.skyTick4010<50)return;this.skyTick4010=now;
    const canvas=this.canvasRef.nativeElement,rotation=mesh.getWorldQuaternion(new THREE.Quaternion()),inverse=rotation.clone().invert();
    camera.updateMatrixWorld(true);
    if(this.compassOpen4010())this.compassData4010.set(compass4010(camera.getWorldDirection(new THREE.Vector3()).applyQuaternion(inverse),observer.frame));
    const project=(v:{x:number;y:number;z:number})=>{
      const direction=new THREE.Vector3(v.x,v.y,v.z).normalize(),forward=camera.getWorldDirection(new THREE.Vector3());
      if(direction.dot(forward)<=1e-6)return null;
      const p=camera.getWorldPosition(new THREE.Vector3()).addScaledVector(direction,Math.max(camera.near*2,Math.min(1,camera.far*.5))).project(camera);
      return Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x)<=1&&Math.abs(p.y)<=1?{x:(p.x+1)*50,y:(1-p.y)*50}:null;
    };
    if(this.labelsOpen4010()||this.tracksOpen4010()||this.selected4010()){
      const targets:SkyTarget4010[]=[];
      // Names come only from the same authorized snapshot/models as the existing sky.
      for(const star of this.colonyProjectedStars402){if(!snapshot?.stars.some(s=>s.id===star.id))continue;targets.push({key:'star:'+star.id,id:star.id,name:star.label,kind:'star',direction:star.direction,distanceKm:star.distanceAu*SKY_AU_KM_402,radius:star.angularRadius});}
      for(const moon of this.colonyProjectedMoonsN2){if(!moon.label)continue;
        targets.push({key:'moon:'+moon.id,id:moon.id,name:moon.label,kind:moon.id==='host-planet'?'host':'moon',direction:moon.directionWorld,distanceKm:moon.distancePlanetRadii!==undefined&&moon.hostRadiusEarth!==undefined?moon.distancePlanetRadii*moon.hostRadiusEarth*SKY_EARTH_RADIUS_KM_402:null,radius:moon.angularRadiusRadians});}
      for(const planet of this.colonyProjectedPlanetsHF14){if(!snapshot||![...snapshot.planets,...(snapshot.pulsarPlanetVisuals??[])].some(p=>p.id===planet.id))continue;targets.push({key:'planet:'+planet.id,id:planet.id,name:planet.label,kind:'planet',direction:planet.direction,distanceKm:planet.distanceAu*SKY_AU_KM_402,radius:planet.angularRadius});}
      const mega=this.colonyMegaHF5;if(mega)targets.push({key:'mega:'+mega.id,id:mega.id,name:mega.label,kind:'mega',direction:mega.direction,distanceKm:null,radius:null});
      this.targets4010.set(targets);
      const points:SkyLabel4010[]=[];
      for(const centre of night.skyCentres4010?.()??[]){const key=centre.kind+':'+centre.id,t=targets.find(v=>v.key===key);if(!t)continue;const p=project(centre.direction);if(p)points.push({...p,key,name:t.name});}
      this.skyPick4010=points;
      const labelPoints=this.compassOpen4010()?points.filter(p=>canvas.clientWidth>820?!(p.y<12&&p.x>24&&p.x<76):!(p.y>77&&p.x>10&&p.x<90)):points;
      this.labels4010.set(this.labelsOpen4010()?layoutLabels4010(labelPoints,canvas.clientWidth,canvas.clientHeight,this.selected4010()):[]);
      if(this.selected4010()&&!targets.some(t=>t.key===this.selected4010()))this.clearSky4010();
      if(now-this.skyDetailTick4010>=250){
        this.skyDetailTick4010=now;const t=this.selectedTarget4010();
        if(t){const body=this.buildSkyBodyDetails402(observer,inverse,night.localSourcesHF11R4()).find(b=>b.id===t.id&& (t.kind==='star'?b.kind==='Estrella'||b.kind==='Objeto compacto':t.kind==='planet'?b.kind==='Planeta':t.kind==='host'?b.kind==='Planeta anfitrión':b.kind==='Luna'));
          const detail=body??skyBodyDetails402({id:t.id,name:t.name,kind:t.kind==='mega'?'Megaestación orbital':t.kind==='star'?'Estrella':t.kind==='planet'?'Planeta':t.kind==='host'?'Planeta anfitrión':'Luna',physicalDirection:new THREE.Vector3(t.direction.x,t.direction.y,t.direction.z).applyQuaternion(inverse),distanceKm:t.distanceKm,physicalRadiusRadians:t.radius,approximation:'Geometría estimada; la escala de inspección no es una medida física.'},observer.frame,observer.radiusMeters,observer.altitudeMeters??observer.heightMeters);
          const rows=[...detail.rows];
          const styles:Readonly<Record<string,string>>={rocky:'Rocoso',oceanic:'Oceánico',icy:'Helado',gaseous:'Gaseoso',volcanic:'Volcánico',mixed:'Mixto'};
          if(t.kind==='star'){
            const star=snapshot?.stars.find(s=>s.id===t.id);
            const families:Readonly<Record<string,string>>={WHITE_DWARF:'Enana blanca',BROWN_DWARF:'Enana marrón',RGB:'Gigante roja',AGB:'Gigante evolucionada',SUPERGIANT:'Supergigante',O:'Clase espectral O',B:'Clase espectral B',A:'Clase espectral A',F:'Clase espectral F',G:'Clase espectral G',K:'Clase espectral K',M:'Clase espectral M'};
            if(star?.compactHostKind)rows.push({label:'Tipo de anfitrión',value:compactHostTypeLabel(star.compactHostKind)});
            else if(star?.starvisFamily)rows.push({label:'Familia de presentación estelar',value:families[star.starvisFamily]??'No resuelta'});
          }else if(t.kind==='planet'||t.kind==='host'){
            const planetId=t.kind==='host'?this.colonyHostPlanetHF11R1()?.planetId:t.id;
            const planet=[...(snapshot?.planets??[]),...(snapshot?.pulsarPlanetVisuals??[])].find(p=>p.id===planetId);
            rows.push({label:'Tipo de mundo',value:styles[planet?.surfaceStyle??'']??'No resuelto'});
          }else if(t.kind==='moon'){
            const moon=this.lunarModelsHF11R3().find(m=>String(m.moonOrdinal)===t.id);
            rows.push({label:'Tipo de superficie',value:styles[moon?.surfaceStyle.toLowerCase()??'']??'No resuelto'});
          }
          if(this.labelsOpen4010())rows.push({label:'Centro en la vista actual',value:points.some(p=>p.key===t.key)?(t.kind==='star'&&snapshot?.stars.some(s=>s.id===t.id&&s.compactHostKind!==undefined)?'Localizable en el visor (estimado)':'Visible en el visor (estimado)'):'No visible en la vista actual'});if(t.kind==='moon'||t.kind==='planet'||t.kind==='host')for(const star of targets.filter(s=>s.kind==='star'&&this.colonyProjectedStars402.some(p=>p.id===s.id&&p.luminositySolar!==null&&p.luminositySolar>0))){const fraction=phase4010(t.direction,t.distanceKm??NaN,star.direction,star.distanceKm??NaN);rows.push({label:`Fase geométrica · ${star.name}`,value:fraction===null?'No resuelta':`${(fraction*100).toLocaleString('es-ES',{maximumFractionDigits:1})} %`});}
          this.selectedDetails4010.set({...detail,rows});
        }else this.selectedDetails4010.set(null);
      }
    }
    if(this.tracksOpen4010()){
      if(this.track4010&&this.trackLocation4010!==this.calendarLocationKey409()){this.track4010=null;this.trackNote4010.set('Ubicación modificada. Pulsa Actualizar trayectoria.');}
      const lines:string[]=[];let segment:string[]=[];const flush=()=>{if(segment.length>1)lines.push(segment.join(' '));segment=[];};
      for(const v of this.track4010?.samples??[]){const p=v?project(new THREE.Vector3(v.x,v.y,v.z).applyQuaternion(rotation)):null;if(p)segment.push(`${p.x.toFixed(2)},${p.y.toFixed(2)}`);else flush();}flush();this.trackLines4010.set(lines);
    }
  }
  private pickSky4010(x:number,y:number):void{
    if(!this.labelsOpen4010?.())return;
    const rect=this.canvasRef.nativeElement.getBoundingClientRect();let best=15,key:string|null=null;
    for(const p of this.skyPick4010){const d=Math.hypot(x-rect.left-p.x*rect.width/100,y-rect.top-p.y*rect.height/100);if(d<best){best=d;key=p.key;}}
    if(key)this.selectSky4010(key);
  }
  readonly skyPanelOpen401=signal(false);
  readonly skyPanelData401=signal<SkyPanel401|null>(null);
  private skyPanelTick401=-Infinity;
  setSkyTimeMode401(mode:SkyTimeMode401):void{
    if(this.colonyInspectionIndexCOLVIS2()===null||this.skyTimeMode401()===mode)return;
    if(mode==='INSPECTION')this.setInspectionRate407();
    this.skyTimeMode401.set(mode);
    this.visualClock407?.configure({mode},performance.now());
    this.colonyClockBoundaryHF12=true;
    this.skyPanelTick401=-Infinity;
    this.updateSkyPanel401();
  }
  toggleSkyPanel401():void{
    if(this.colonyInspectionIndexCOLVIS2()===null)return;
    const open=!this.skyPanelOpen401();this.skyPanelOpen401.set(open);
    this.skyPanelTick401=-Infinity;
    if(open)this.updateSkyPanel401();else this.skyPanelData401.set(null);
  }
  private closeSkyPanel401():void{
    this.skyPanelOpen401.set(false);this.skyPanelData401.set(null);this.skyPanelTick401=-Infinity;
  }
  private updateSkyPanel401():void{
    if(!this.skyPanelOpen401())return;
    const index=this.colonyInspectionIndexCOLVIS2();
    const night=this.colonyNightN1;
    if(index===null||!night){this.skyPanelData401.set(null);return;}
    const now=performance.now();if(now-this.skyPanelTick401<300)return;
    const site=this.activeSurfaceSite39(index),mesh=this.activeSurfaceMesh39(index);
    const moon=this.colonyInspectedMoonHF11R1,planet=this.colonyInspectedPlanetHF11R1??this.colonyHostPlanetHF11R1();
    const spin=moon?.spin??planet?.spin;
    if(!site||!mesh||!spin){this.skyPanelData401.set(null);return;}
    this.skyPanelTick401=now;
    // Same geographic coordinate authority as the environmental panel.
    // Altitude is reported separately: the current terrain has an exaggerated
    // reconstruction and cannot yet certify a physical astronomical depression.
    const anchor=(this.surfaceNavAnchor39??this.surfaceObserverLocal39??new THREE.Vector3()).clone();
    const contact=this.colonySurfaceContextT7e?.environmentWaterContact396?.(anchor.x,anchor.z);
    if(contact?.referenceY!=null)anchor.y=contact.referenceY;
    const local=mesh.worldToLocal(site.site.localToWorld(anchor));
    const sample=this.skyObserverSample402;
    const coord=sample?{latitude:sample.frame.latitudeDegrees,longitude:sample.frame.longitudeDegrees}:
      ((!this.surfaceNavAnchor39?(this.activeSurfaceRegion39()??this.colonyCoordinates39(index)):null)
      ??surfaceCoordinateFromDirection39(local.x,local.y,local.z));
    if(!coord){this.skyPanelData401.set(null);return;}
    const inverse=mesh.getWorldQuaternion(new THREE.Quaternion()).invert();
    const sources=night.localSourcesHF11R4().map(source=>{
      const physical=this.colonyProjectedStars402.find(s=>s.id===source.sourceStarId);
      return {source,direction:new THREE.Vector3(source.x,source.y,source.z).applyQuaternion(inverse),
        physicalDirection:physical?new THREE.Vector3(physical.direction.x,physical.direction.y,physical.direction.z).applyQuaternion(inverse):undefined};
    });
    const reference=skyReference401(this.colonyPlanetSkyHF14,planet?.planetId??null);
    const freeEye=this.colonyCameraModeN2()==='FREE'?this.colonyFreeEyeLocalN2:null;
    const height=sample?formatAerialAltitudeHF4i(sample.heightMeters):freeEye?formatAerialAltitudeHF4i(aerialAltitudeMetersHF4i(freeEye.y,
      this.colonySurfaceContextT7e?.sampleGroundAt(freeEye.x,freeEye.z)??null,site.bodyRadiusScene,moon?.radiusEarth??planet?.radiusEarth??0))
      :this.colonyCameraModeN2()==='ORBIT'?this.aerialAltitudeLabelHF4i():null;
    const up403=new THREE.Vector3(0,1,0).applyQuaternion(site.site.getWorldQuaternion(new THREE.Quaternion()));
    const directSources403=night.localSourcesHF11R4().filter(s=>s.physicallyResolved!==false).map(s=>({weight:s.weight01,
      horizon:colsurfN2DirectStarTransmission(up403,s),
      conditional:(s.directTransmissionHF14??s.transmission01??1)*(s.atmosphereDirect404??1)}));
    // 40.6: consume HF14's unrotated host-relative sample. Do not anchor the
    // orbital seasons to a single fixed presentation sun or to optical rings.
    // This diagnostic is evaluated only on the existing open-panel cadence.
    const snapshot406=this.colonyPlanetSkyHF14;
    const host406=planet?[...(snapshot406?.planets??[]),...(snapshot406?.pulsarPlanetVisuals??[])].find(p=>p.id===planet.planetId):undefined;
    const orbit406=snapshot406?.orbits?.find(o=>o.id===host406?.orbitId&&o.kind==='planetary');
    const motion406=snapshot406?.motions?.find(m=>m.id===orbit406?.motionId)??null;
    const seasonalSources406:SkySeasonSource406[]=this.colonyProjectedStars402.map(s=>{
      const eclipse=sources.find(v=>v.source.sourceStarId===s.id&&v.source.physicallyResolved!==false)?.source.eclipse403;
      return {id:s.id,luminositySolar:s.luminositySolar,distanceAu:s.distanceAu,hostDistanceAu:s.hostDistanceAu,
        hostOrbitalDirection:s.hostOrbitalDirection406??null,bodyDirection:new THREE.Vector3(s.direction.x,s.direction.y,s.direction.z).applyQuaternion(inverse),
        angularRadiusRadians:s.angularRadius,eclipseTransmission01:eclipse?.calibrated?1-eclipse.coverage:null};
    });
    for(const star of snapshot406?.stars??[]){
      if(seasonalSources406.some(s=>s.id===star.id))continue;
      const dark=star.compactHostKind==='STELLAR_MASS_BLACK_HOLE'?star.compactHostAccretionLuminositySolar===0:star.sourceLuminositySolar===0;
      if(dark)seasonalSources406.push({id:star.id,luminositySolar:0,distanceAu:null,hostDistanceAu:null,hostOrbitalDirection:null,bodyDirection:null});
    }
    const seasonInput406:import('../../simulation/astronomy/sky-season-406').SkySeasonInput406={kind:moon?'moon':'planet',spin,day:this.localSimulationDay,orbit:motion406,
      lunarOrbit:moon&&planet?localScientificMoonMotion(moon,planet.radiusEarth*EARTH_RADIUS_AU_HF14):null,
      lunarDay:moon?this.lunarDayHF11R3(moon):undefined,latitude:coord.latitude,longitude:coord.longitude,
      referenceId:reference.referenceId,simple:reference.simple,expectedIds:reference.stars.map(s=>s.id),sources:seasonalSources406};
    this.skyPanelData401.set(buildSkyPanel401({seasonInput406,seasonFacts396:(moon??planet)?.environmentFacts396,atmosphere404:night.atmosphereFrame404?.(),inspectionAtmosphere404HF1:night.inspectionAtmosphereFrame404HF1?.(),directSources403,spin,kind:moon?'moon':'planet',orbitalHours:moon?moon.orbit.orbitalPeriodDays*24:reference.period,
      reference,sources,latitude:coord.latitude,longitude:coord.longitude,altitudeLabel:height,instantDays:this.localSimulationDay,
      mode:this.skyTimeMode401(),factor:this.colonySpeedHF12().factor,direction:this.colonyTimeDirectionHF15(),paused:this.colonyAnimationPausedN2(),
      visualState:night.dayState401?.()?.state??null,
      bodyDetails402:sample?this.buildSkyBodyDetails402(sample,inverse,night.localSourcesHF11R4()):undefined,
      observerNote402:sample?'Posición estimada sobre la esfera de referencia; cota geográfica absoluta no resuelta.':null,
      observerRadiusMeters402:sample?.radiusMeters,observerHeightMeters402:sample?.altitudeMeters??sample?.heightMeters}));
  }
  private buildSkyBodyDetails402(sample:NonNullable<ReturnType<typeof skyObserver402>>,inverse:THREE.Quaternion,
    sources:readonly ColsurfN1Source[]):readonly SkyBodyDetails402[]{
    const site=this.colonyNightSiteN1;if(!site)return [];
    const siteRotation=site.getWorldQuaternion(new THREE.Quaternion()),siteInverse=siteRotation.clone().invert();
    const localUp=new THREE.Vector3(0,1,0).applyQuaternion(siteRotation);
    const bodyDirection=(v:{x:number;y:number;z:number})=>new THREE.Vector3(v.x,v.y,v.z).applyQuaternion(inverse);
    const horizonDirection=(v:{x:number;y:number;z:number})=>new THREE.Vector3(v.x,v.y,v.z).applyQuaternion(siteInverse);
    const result:SkyBodyDetails402[]=[];
    const add=(body:Parameters<typeof skyBodyDetails402>[0])=>result.push(skyBodyDetails402(body,sample.frame,sample.radiusMeters,sample.altitudeMeters??sample.heightMeters));
    const confirmed=this.colonyPlanetSkyHF14?.stars??[];
    const seen=new Set<string>();
    for(const source of sources){
      const id=source.sourceStarId;if(!id||seen.has(id)||source.physicallyResolved===false)continue;
      const star=confirmed.find(s=>s.id===id);
      if(!star)continue; // respect confirmed scene identities; no generated names
      const physical=this.colonyProjectedStars402.find(s=>s.id===id);
      const directGain=source.weight01*colsurfN2DirectStarTransmission(localUp,source)*
        (source.directTransmissionHF14??source.transmission01??1)*(source.atmosphereDirect404??1);
      const calibrated=Number.isFinite(source.distanceAuHF14)&&source.distanceAuHF14!>0;
      const physicalRadius=physical?physical.angularRadius:calibrated?source.angularRadiusRadians??null:null;
      add({id,name:star.title,kind:star.compactHostKind?'Objeto compacto':'Estrella',
        physicalDirection:physical?bodyDirection(physical.direction):null,visualDirection:compactSkyOptics417HF1(source)?.drawPoint===false&&!compactSkyDisk417HF3(source)?null:bodyDirection(source),
        distanceKm:physical?physical.distanceAu*SKY_AU_KM_402:calibrated?source.distanceAuHF14!*SKY_AU_KM_402:null,
        physicalRadiusRadians:physicalRadius,parallaxRadians:physical?.parallaxRadians,
        horizonDirection:physical?horizonDirection(physical.direction):null,horizonProfile:this.skyHorizonProfile402,
        directGain01:directGain,stellar403:source.eclipse403,fluxEarth403:source.geometry403?.fluxEarth,atmosphere404:source.atmosphereRay404,physicalAtmosphere404HF1:this.colonyNightN1?.physicalAtmosphereRay404HF1?.(source),
        directRemaining403:colsurfN2DirectStarTransmission(localUp,source)*(source.directTransmissionHF14??source.transmission01??1)*(source.atmosphereDirect404??1),
        approximation:star.compactHostKind?(compactSkyDisk417HF3(source)?'Posición orbital estimada; disco de acreción ilustrativo de la escena científica, tamaño de inspección y luminosidad visible no medida.':compactSkyOptics417HF1(source)?.drawPoint===false?'Posición orbital estimada; marcador de localización, sin emisión visible acreditada.':'Posición orbital estimada; punto óptico de inspección, no fotosfera ni luminosidad visible medida.'):source.dynamicDirection403?'Efemérides dinámicas relativas al anfitrión; escala y ganancia de inspección conservadas.':physical?'Efemérides del motor orbital orientadas al cielo actual. La posición estelar representada conserva la reconstrucción existente.':'Dirección representada; distancia calibrada por el modelo si está disponible.'});
      seen.add(id);
    }
    // Non-emitting compact bodies can have a resolved position without
    // creating an artificial stellar light or a new sky object.
    for(const star of this.colonyProjectedStars402){
      if(seen.has(star.id)||!confirmed.some(s=>s.id===star.id))continue;
      add({id:star.id,name:star.label,kind:star.compactKind?'Objeto compacto':'Estrella',physicalDirection:bodyDirection(star.direction),
        distanceKm:star.distanceAu*SKY_AU_KM_402,physicalRadiusRadians:star.angularRadius,parallaxRadians:star.parallaxRadians,
        horizonDirection:horizonDirection(star.direction),horizonProfile:this.skyHorizonProfile402,
        approximation:'Posición orbital estimada; no implica emisión luminosa ni representación visible.'});
    }
    for(const moon of this.colonyProjectedMoonsN2){
      if(!moon.label)continue;
      const host=moon.id==='host-planet',planet=host?this.colonyHostPlanetHF11R1():null;
      const distance=moon.distancePlanetRadii!==undefined&&moon.hostRadiusEarth!==undefined?moon.distancePlanetRadii*moon.hostRadiusEarth*SKY_EARTH_RADIUS_KM_402:null;
      const hostRows405=host?this.skyHostRows405(inverse):undefined;
      add({id:moon.id,name:moon.label,kind:host?'Planeta anfitrión':'Luna',hostRows405,physicalDirection:bodyDirection(moon.directionWorld),
        visualDirection:bodyDirection(moon.visualDirectionWorldHF6??moon.directionWorld),distanceKm:distance,
        physicalRadiusRadians:moon.angularRadiusRadians,visualRadiusRadians:moon.visualAngularRadiusRadians,
        parallaxRadians:moon.parallaxRadians402,horizonDirection:horizonDirection(moon.directionWorld),
        horizonProfile:host?this.skyHostHorizonProfile402:this.skyHorizonProfile402,
        ringOuterRadiusKm:planet?.ring?planet.ring.outerRadiusPlanetRadii*planet.radiusEarth*SKY_EARTH_RADIUS_KM_402:null,
        approximation:'Geometría orbital local estimada. El tamaño de inspección puede diferir del físico; los anillos y la atmósfera no son un disco esférico.'});
    }
    for(const planet of this.colonyProjectedPlanetsHF14){
      add({id:planet.id,name:planet.label,kind:'Planeta',physicalDirection:bodyDirection(planet.direction),visualDirection:bodyDirection(planet.direction),
        distanceKm:planet.distanceAu*SKY_AU_KM_402,physicalRadiusRadians:planet.angularRadius,parallaxRadians:planet.parallaxRadians402,
        horizonDirection:horizonDirection(planet.direction),horizonProfile:this.skyHorizonProfile402,
        approximation:'Posición orbital orientada al cielo actual. Estar sobre el horizonte no garantiza visibilidad por brillo u ocultación.'});
    }
    return result;
  }

  private skyHostRows405(inverse:THREE.Quaternion):readonly {label:string;value:string}[]{
    const moon=this.colonyInspectedMoonHF11R1;
    if(!moon)return [];
    const rotation=skyRotation405(moon.spin,'moon',moon.orbit.orbitalPeriodDays,moon.orbit);
    const mode=this.skyTimeMode401();
    const number=(n:number,digits=2)=>n.toLocaleString('es-ES',{maximumFractionDigits:digits});
    const angle=(n:number)=>`${number(n*180/Math.PI)}°`;
    const rows:{label:string;value:string}[]=[{label:'Rotación lunar',value:moon.spin.isSynchronized?'Sincronizada 1:1': 'Independiente'},
      {label:'Orientación del visor',value:mode==='PHYSICAL'?(rotation?(rotation.directionResolved?'Giro medio de referencia física':'Período físico; sentido reconstruido'):'Giro físico no resuelto; reconstrucción visual'):'Ritmo de exploración'}];
    if(rotation?.turnsPerOrbit!==null&&rotation?.turnsPerOrbit!==undefined)rows.push({label:'Vueltas por órbita (magnitud)',value:number(rotation.turnsPerOrbit,4)});
    if(rotation?.candidate)rows.push({label:'Relación de períodos cercana',value:`${rotation.candidate} · no confirma resonancia`});
    const lib=rotation?.regime==='SYNCHRONIZED'&&moon.orbit.semiMajorAxisPlanetRadii>0?
      skyOpticalLibration405(localScientificMoonMotion(moon,1),this.lunarDayHF11R3(moon)):null;
    rows.push({label:'Libración óptica longitudinal (orbital)',value:lib===null?'No resuelta / no aplicable':`${angle(lib)}${mode==='INSPECTION'?' · no aplicada al bloqueo visual':''}`});
    rows.push({label:'Libración física forzada',value:'No resuelta'});
    const centre=this.colonyProjectedMoonsN2.find(m=>m.id==='host-planet')?.reflectionHF11R4?.occluders[0]?.centre;
    const sub=centre?skyFrameFromDirection402(centre.clone().negate().applyQuaternion(inverse)):null;
    if(sub)rows.push({label:'Latitud subplanetaria representada',value:`${number(sub.latitudeDegrees)}°`},
      {label:'Longitud subplanetaria representada',value:sub.east?`${number(sub.longitudeDegrees)}°`:'No definida'});
    const ringObserver=this.colonyNightN1?.hostRingObserver405HF1?.();
    if(ringObserver){
      const region={inner:'Interior al sistema de anillos',gap:'Entre bandas',band:`Banda ${ringObserver.bandIndex??''} (proyección radial)`,outer:'Exterior al sistema de anillos'}[ringObserver.region];
      rows.push({label:'Región radial de los anillos (modelo)',value:region},
        {label:'Radio sobre el plano anular',value:`${number(ringObserver.radial,4)} radios planetarios`},
        {label:'Distancia al plano anular',value:`${number(Math.abs(ringObserver.height),4)} radios planetarios`});
    }
    const opticalRing=this.colonyNightN1?.hostRingOpticalObserver405HF2?.();
    if(opticalRing){
      const region={inner:'Interior al sistema de anillos',gap:'Entre bandas',band:`Banda ${opticalRing.bandIndex??''} (proyección radial)`,outer:'Exterior al sistema de anillos'}[opticalRing.region];
      rows.push({label:'Región radial representada en el cielo',value:region},
        {label:'Radio óptico sobre el plano anular',value:`${number(opticalRing.radial,4)} radios planetarios`},
        {label:'Altura óptica sobre el plano anular',value:`${number(Math.abs(opticalRing.height),4)} radios planetarios`});
    }
    const phases=this.colonyNightN1?.hostPhases405?.()??[];
    for(const [i,phase] of phases.entries()){
      if(!phase)continue;
      rows.push({label:`Fase geométrica representada · fuente ${i+1}`,value:`${number(phase.fraction01*100,1)} % · ángulo ${angle(phase.angleRadians)}`},
        {label:`Transmisión al anfitrión · fuente ${i+1}`,value:`${number(phase.transmission01*100,1)} %`});
    }
    if(!phases.length)rows.push({label:'Fase del disco',value:'No resuelta'});
    const reflection=this.colonyNightN1?.effectiveReflectionHF4();
    rows.push({label:'Fase reflectante ponderada',value:reflection?`${number(reflection.phase01*100,1)} %`:'No resuelta'},
      {label:'Iluminación reflejada (visor)',value:reflection?`${number(reflection.visual01*100,2)} %`:'No resuelta'});
    return rows;
  }

  readonly colonyMaxSpeedIndexHF12=HF12_MAX_SPEED_INDEX;
  colonySpeedHF12(){
    const clock=this.visualClock407,factor=clock?this.sharedClockFactor407():null;
    const legacy=HF12_SPEEDS.find(s=>s.factor===factor)??HF12_SPEEDS[this.colonySpeedIndexHF12()]!;
    if(factor===null||!clock)return legacy;
    const spin=this.colonyInspectedMoonHF11R1?.spin??this.colonyInspectedPlanetHF11R1?.spin;
    const seconds=spin?.rotationPeriodHours!=null?spin.rotationPeriodHours/24/(clock.inspectionRate*factor):NaN;
    const cycle=!Number.isFinite(seconds)||seconds<=0?'No resuelta':seconds>=86400?`${(seconds/86400).toLocaleString('es-ES',{maximumFractionDigits:2})} días de referencia`:seconds>=3600?`${(seconds/3600).toLocaleString('es-ES',{maximumFractionDigits:2})} horas`:seconds>=60?`${(seconds/60).toLocaleString('es-ES',{maximumFractionDigits:2})} minutos`:`${seconds.toLocaleString('es-ES',{maximumFractionDigits:2})} segundos`;
    return {factor,label:factor===1?'Normal':factor<1?'Lenta':'Acelerada',cycle};
  }
  changeColonySpeedHF12(direction:number):void{
    if(this.colonyInspectionIndexCOLVIS2()===null)return;
    if(this.visualClock407){
      const state=this.visualClock407.state,index=SKY_SPEEDS407.findIndex(s=>s===state.factor);
      const factor=SKY_SPEEDS407[Math.max(0,Math.min(SKY_SPEEDS407.length-1,index+Math.sign(direction)))]!;
      this.visualClock407.configure({factor},performance.now());this.syncVisualClock407();return;
    }
    this.colonySpeedIndexHF12.update(index=>hf12SpeedIndex(index+Math.sign(direction)));
  }
  /** Enclavada en coordenadas del sitio: acompaña el spin sin inventar paralaje. */
  private colonyFreeEyeLocalN2:THREE.Vector3|null=null;
  private colonyFreeYawN2=0;
  private colonyFreePitchN2=0;
  private colonyFreeZoomN2=1;
  /** HF5: selector de fuentes estelares reales y seguimiento cancelable. */
  readonly colonyStarMenuOpenN2=signal(false);
  readonly colonyStarTargetsN2=signal<readonly ColsurfN2HF5StarTarget[]>([]);
  readonly colonyStarSelectedIndexN2=signal<number|null>(null);
  readonly colonyStarFollowingN2=signal(false);
  readonly colonyStarFeedbackN2=signal('');
  private colonyStarAimIndexN2:number|null=null;
  readonly colonyMoonMenuOpenN2=signal(false);
  readonly colonyMoonTargetsN2=signal<readonly ColsurfN2HF8MoonTarget[]>([]);
  readonly colonyMoonSelectedIdN2=signal<string|null>(null);
  readonly colonyMoonFollowingN2=signal(false);
  readonly colonyMoonFeedbackN2=signal('');
  private colonyMoonAimIdN2:string|null=null;
  private colonyMoonTransitionN2:{yaw:number;pitch:number;elapsed:number}|null=null;
  private colonyProjectedMoonsN2:readonly ColsurfN1Moon[]=[];
  private colonyProjectedStars402:readonly StellarSkyPoint402[]=[];
  private skyObserverSample402:NonNullable<ReturnType<typeof skyObserver402>>|null=null;
  private skyObserverOffsetWorld402:THREE.Vector3|null=null;
  private skyObserverCache402:{site:THREE.Object3D;mesh:THREE.Mesh;context:unknown;key:string;sample:NonNullable<ReturnType<typeof skyObserver402>>}|null=null;
  private skyHorizonProfile402:HF16HorizonProfile|null=null;
  private skyHostHorizonProfile402:HF16HorizonProfile|null=null;
  readonly colonyPlanetMenuHF14=signal(false);
  readonly colonyPlanetTargetsHF14=signal<readonly {id:string;label:string;visible:boolean}[]>([]);
  readonly colonyPlanetSelectedHF14=signal<string|null>(null);
  readonly colonyPlanetFeedbackHF14=signal('');
  private colonyPlanetAimHF14:string|null=null;
  private colonyProjectedPlanetsHF14:readonly PlanetSkyPoint[]=[];


  private colonySurfaceContextT7e:Colvis3NativeTerrainT7i|null=null;
  private remoteColonySupportsHF3:RemoteColonySupport39[]=[];
  private surfaceSettlements39:SurfaceSettlementBinding39|null=null;
  private primitiveSettlements39:PrimitiveBinding39|null=null;
  private primitiveElapsed39=0;
  readonly surfaceOrbitalVisible39=signal(true);
  readonly surfaceSettlementCount39=signal(0);
  private readonly surfaceOrbitalEmission39=createSurfaceOrbitalProfile39();
  surfaceOrbitalAvailable39():boolean{
    const planet=this.colonyInspectedPlanetHF11R1??(this.colonyInspectedMoonHF11R1?this.colonyHostPlanetHF11R1():null);
    return !!planet&&(supportsSystemSceneArtificialSatellitesV1(planet.nightCivilizationTier)||this.megaPlanHF5(planet)!==null);
  }
  toggleSurfaceOrbital39():void{
    if(this.colonyInspectionIndexCOLVIS2()===null||!this.surfaceOrbitalAvailable39())return;
    this.surfaceOrbitalVisible39.update(v=>!v);this.applyArtificialSatelliteVisibility();
  }
  private colonyGroundContactT7o:Colvis3ColonyGroundContactT7o|null=null;
  /** N1: solo contexto nocturno efímero. No modifica la cámara ni el terreno. */
  private colonyLightingHF10:ColsurfN2HF10Binding|null=null;
  private colonyNightN1:ColsurfN1NightBinding|null=null;
  readonly phenomenaOptions4013=signal<Options4013>(DEFAULT_PHENOMENA4013);
  readonly phenomenaControls4013:readonly {key:Phenomenon4013;label:string}[]=[{key:'aurora',label:'Auroras'},{key:'halo',label:'Halos y parhelios'},{key:'refraction',label:'Refracción estelar'},{key:'airglow',label:'Resplandor atmosférico nocturno'},{key:'galaxy',label:'Fondo galáctico'}];
  readonly phenomenaRows4013=signal<readonly {label:string;value:string}[]>([]);
  private phenomenaTick4013=-Infinity;
  private phenomenaPanel4013=false;
  setPhenomenaPanel4013(open:boolean):void{this.phenomenaPanel4013=open;this.phenomenaTick4013=-Infinity;}
  togglePhenomenon4013(key:Phenomenon4013):void{this.phenomenaOptions4013.update(v=>({...v,[key]:!v[key]}));this.phenomenaTick4013=-Infinity;}
  setAllPhenomena4013(enabled:boolean):void{this.phenomenaOptions4013.set({aurora:enabled,halo:enabled,refraction:enabled,airglow:enabled,galaxy:enabled});this.phenomenaTick4013=-Infinity;}

  private colonyNightSiteN1:THREE.Object3D|null=null;
  private colonyMoonOrbitsN1:readonly {moon:ScientificMoonPreviewVisual;motion:SystemOrbitalMotionDefinition}[]=[];
  /** N1R1: mismas direcciones estelares que la iluminación del planeta. */
  private colonyStellarSourcesN1:readonly ColsurfN1Source[]=[];
  private colonyReferenceSources403:readonly ColsurfN1Source[]=[];
  private colonyHostSources403:readonly ColsurfN1Source[]=[];
  private colonyExtraOccluders403:readonly HF14BodyGeometry[]=[];
  private colonyStellarFrame403:StellarFrame403|null=null;
  /** N1R3: reloj único de rotación y órbitas solo en inspección colonial. */
  private colonySkyCadenceN1:ColsurfN1R3SkyCadence|null=null;
  /** HF12: segundos equivalentes a HF11R5 acumulados, no segundos de pared. */
  private colonySkyElapsedRealSecondsN1=0;
  /** Never count a wall interval crossing a pause/resume or a new inspection. */
  private colonyClockBoundaryHF12=false;
  /** Mantiene el instante orbital al entrar: evitar cambios de fase lunares. */
  private colonyOrbitEpochSimulationDayN1=0;
  private readonly lunarPhaseOffsetsHF11R3=new Map<number,number>();
  private readonly lunarEntryPhasesHF11R3=new Map<number,{clock:number;day:number}>();
  readonly colonyEclipseDiagnosticOpenHF14=signal(false);
  readonly colonyEclipseDiagnosticHF14=signal<readonly {label:string;value:string}[]>([]);
  readonly surfaceLightSummaryHF4=signal<SurfaceLightSummaryHF4>({rows:[],stars:[]});
  readonly surfacePressureLabelHF4=surfacePressureLabelHF4;
  readonly surfaceHostRowsHF4=surfaceHostRowsHF4;
  private colonyEclipseDiagnosticTickHF14=-Infinity;
  readonly colonyHostDiagnosticOpenHF11R3=signal(false);
  readonly colonyHostDiagnosticHF11R3=signal<readonly {label:string;value:string}[]>([]);
  private hostRingFicheLayout405HF2:{model:ScientificBodyPreviewModel;layout:ViscorbLocalOrbitLayoutV1|null}|null=null;
  private colonyHostGeometryHF11R3:{distance:number;rank:number;planetRadiusEarth:number}|null=null;
  private colonyHostDiagnosticTickHF11R3=-Infinity;
  private colonyPreviousAutoRotateHF11R3:boolean|null=null;
  /** Retiene la orientación visual al regresar de superficie a la ficha orbital. */
  private readonly colonySpinAnchors405=new Map<ScientificMoonPreviewVisual['spin'],SkySpinAnchor405>();
  private readonly colonyBodySpinOffsetsHF11R1=new Map<ScientificMoonPreviewVisual['spin'],number>();
  private colonyInspectedMoonHF11R1:ScientificMoonPreviewVisual|null=null;
  private colonyInspectedPlanetHF11R1:ScientificPlanetPreviewVisual|null=null;
  private colonyFogPreviousCOLSURF3:THREE.Fog|THREE.FogExp2|null=null;
  private colonyFogAppliedCOLSURF3=false;
  private colonySkyPreviousCOLSURF4:THREE.Scene['background']=null;
  private colonySkyAppliedCOLSURF4=false;
  private readonly lunarAmbientPreviousHF2R3=new Map<THREE.HemisphereLight,THREE.Color>();
  private colonyOverlayVisibilityPreviousCOLSURF5:Map<THREE.Object3D,boolean>=new Map();
  private previousBodyOverflowT7d:string|null=null;
  private previousHtmlOverflowT7d:string|null=null;

  colonyInspectionChoicesCOLVIS2():readonly number[]{
    const total=this.infrastructureVisuals.reduce((sum,item)=>sum+item.visual.colonialSitesCOLVIS2.length,0);
    return Array.from({length:total},(_,i)=>i);
  }


  private activeSurfaceSite39(index:number):LocalSurfaceSite39|null{
    return index===NATURAL_SURFACE_INDEX_39?this.naturalSurfaceSite39:
      this.infrastructureVisuals.flatMap(item=>item.visual.colonialSitesCOLVIS2)[index]??null;
  }
  private activeSurfaceKey39(index:number):string{
    return index===NATURAL_SURFACE_INDEX_39?this.activeSurfaceRegion39()?.key??'natural':
      this.surfaceNearbyColony39?`colony:${index}:${this.activeSurfaceRegion39()?.key}`:`colony:${index}`;
  }
  private activeSurfaceMesh39(index:number):THREE.Mesh|null{
    return index===NATURAL_SURFACE_INDEX_39?this.surfaceHost39?.surfaceMesh??null:
      this.infrastructureVisuals.flatMap(entry=>entry.visual.colonialSitesCOLVIS2.map(()=>entry.surfaceMesh))[index]??null;
  }
  colonyInspectionDetailsT7c():Colvis3ColonyDetailsT7c|null{
    const index=this.colonyInspectionIndexCOLVIS2();
    return index===null?null:this.infrastructureVisuals.flatMap(entry=>entry.visual.colonialSitesCOLVIS2)[index]?.details??null;
  }

  colonyHostBodyLabelT7d():string{
    return this.model.accessibleLabel
      .replace(/\.?\s*Representación tridimensional con paridad visual SystemScene\.?/gu,'')
      .replace(/\.?\s*Puede activarse el planeta anfitrión y las demás lunas relevantes\.?/gu,'')
      .replace(/\s{2,}/gu,' ')
      .replace(/\s+([.,;:])/gu,'$1')
      .trim();
  }

  /** Solo geometría COLVIS.2 confirmada; no abre fichas de colonias privadas. */
  @HostListener('document:keydown.escape')
  onColonyEscapeT7c():void{
    if(this.colonyInspectionIndexCOLVIS2()!==null)this.exitColonyInspectionCOLVIS2();
  }

  chooseColonyInspectionCOLVIS2(value:string):void{
    if(value==='-1'){this.exitColonyInspectionCOLVIS2();return;}
    if(this.surfacePickMode39()&&this.colonyInspectionChoicesCOLVIS2().includes(Number(value)))this.clearSurfaceSelection39();
    this.inspectColonyCOLVIS2(Number(value));
  }

  /** T7i: project detail on the host body's native material, never on a
   * separate curved PlaneGeometry (source of T7h's visible grey wedges). */
  private attachColonySurfaceContextT7e(index:number):void{
    // El contexto anterior se libera antes de aplicar T7o en inspectColony.
    // No desmontar aquí el contacto recién calculado de la colonia actual.
    const natural=index===NATURAL_SURFACE_INDEX_39;
    const pair=this.infrastructureVisuals.flatMap(entry=>entry.visual.colonialSitesCOLVIS2.map(colony=>({entry,colony})))[index];
    const colonialEntry=pair?.entry;
    const colony=pair?.colony;
    const entry=natural?this.surfaceHost39:colonialEntry;
    const site=natural?this.naturalSurfaceSite39:colony;
    if(!entry||!site)return;
    this.scene?.updateMatrixWorld(true);
    const {seed,environment,orbitalGeography}=this.surfaceTerrainInputsHF3(entry,site,colony);
    this.surfaceGeologyVersionLabel39.set(environment?.globalGeology39?.version??'COLSURF heredado');
    this.surfaceGeographyLabel39.set(orbitalGeography?.surfaceClass==='LIQUID'?'Agua superficial (escenario)':
      orbitalGeography?.surfaceClass==='ICE'?'Hielo':orbitalGeography?.surfaceClass==='DESERT'?'Desierto':
      orbitalGeography?.surfaceClass==='LAND'?'Tierra':'No disponible');
    const planetSurface=entry.planet?.surface,moon=entry.moon,mp=moon?.sourceMoonPresentation;
    this.surfaceHydrologySummary39.set(surfaceHydrologySummary39(planetSurface?.solidSurfaceAvailable?{
      liquidCoverage01:planetSurface.surfaceLiquidWaterCoverageFraction01,iceCoverage01:planetSurface.surfaceIceCoverageFraction01,
      persistent:planetSurface.hasPersistentSurfaceLiquidWater,waterDiagnostic415:entry.planet?.waterDiagnostic415
    }:moon&&!moon.compactSurface417HF5&&mp?.version===1&&mp.sourceMassEarth>0&&mp.sourceEstimatedSurfaceTemperatureKelvin>0?{
      liquidCoverage01:moon.presentationLiquidCoverage01,iceCoverage01:moon.presentationIceCoverage01,
      subsurfaceRegime:mp.sourceWaterRegime,subsurfacePotential01:mp.sourceSubsurfaceOceanPotentialIndex01,
      subsurfaceOceanState415:moon.subsurfaceOceanState415,visualCoverageOnly415:true
    }:{}));
    this.surfaceLocalHydrologyLabel39.set(orbitalGeography?.hydrology39?surfaceHydrologyLabel39(orbitalGeography.hydrology39.kind):'No disponible');
    this.colonySurfaceContextT7e=attachColvis3NativeTerrainT7i(
      entry.surfaceMesh,site.site,seed,colony?colony.details.destination==='MOON':!!entry.moon,
      site.footprintScene,entry.radius,environment,colony?.details,natural);
    const waterDiagnostics39=site.site.userData['colsurfAqua1Diagnostics'] as {hydrology39?:SurfaceHydrologyLocation39|null}|undefined;
    if(this.colonySurfaceContextT7e&&waterDiagnostics39?.hydrology39&&waterDiagnostics39.hydrology39.kind!=='UNKNOWN')
      this.surfaceLocalHydrologyLabel39.set(surfaceHydrologyLabel39(waterDiagnostics39.hydrology39.kind));
    if(natural&&!this.colonySurfaceContextT7e)return;
    this.colonyLightingHF10=colony?attachColsurfN2HF10Lighting(site.site,site.footprintScene,colony.details):null;
    this.colonyLightingHF10?.update(this.previewStellarSources()??[]);
    // COLSURF.5P: durante la inspección superficial planetaria se ocultan
    // shells/overlays globales del planeta (atmósfera/capas altas) porque
    // desde nivel de suelo pueden cruzar el horizonte y dibujar bandas.
    this.colonyOverlayVisibilityPreviousCOLSURF5.clear();
    if(entry.planetaryOverlays?.length){
      for(const overlay of entry.planetaryOverlays){
        this.colonyOverlayVisibilityPreviousCOLSURF5.set(overlay,overlay.visible);
        overlay.visible=false;
      }
    }
    if((colony?colony.details.destination==='MOON':!!entry.moon)&&this.root){
      hf11r1HideOrbitalContext(this.root,site.site,this.colonyOverlayVisibilityPreviousCOLSURF5);
    }
    // COLSURF.4: fondo y bruma usan EL MISMO tinte óptico atmosférico.
    // El albedo del suelo NUNCA determina el cielo. Cielo negro sin aire.
    // Se restauran background y fog al cerrar la inspección.
    if(this.scene&&environment){
      // Resolve the *observed* world's column, never borrow the host planet's
      // pressure, composition or gravity for a lunar surface.
      const planet404=entry.planet,moon404=entry.moon;
      const radius404=moon404?.radiusEarth??planet404?.radiusEarth;
      const optical404=colsurfAtmosphere404(environment,radius404!==undefined?radius404*SKY_EARTH_RADIUS_KM_402*1000:null,
        moon404?lunarOpticalColumn419(moon404.environmentFacts396):planet404?.surface,moon404?moon404.environmentFacts396?.gravity:planet404?.opticalSurfaceGravityMetersPerSecondSquared,
        moon404?moon404.environmentFacts396?.referenceInsolationEarth:planet404?.opticalReferenceInsolationEarth,moon404?null:planet404?.opticalPhotosphereTemperatureKelvin);
      const atmosphere=colsurf4SkyProfile(environment,optical404.molecularTintHex);
      this.colonySkyPreviousCOLSURF4=this.scene.background;
      this.colonySkyAppliedCOLSURF4=true;
      // COLSURF.4R4: color óptico uniforme. El fondo de textura R3 creaba
      // una banda que se desplazaba con el ángulo de la cámara.
      // No generar nubes desligadas de la atmósfera real del anfitrión.
      this.scene.background=new THREE.Color(atmosphere.skyHex);
      if(environment.moon&&atmosphere.hasAtmosphere){
        for(const light of this.previewSceneLights){
          if(!(light instanceof THREE.HemisphereLight))continue;
          if(!this.lunarAmbientPreviousHF2R3.has(light))this.lunarAmbientPreviousHF2R3.set(light,light.color.clone());
          const original=this.lunarAmbientPreviousHF2R3.get(light)!;
          light.color.setRGB(...colsurf4AmbientChroma39(atmosphere,[original.r,original.g,original.b]));
        }
      }
      this.colonyFogPreviousCOLSURF3=this.scene.fog;
      this.colonyFogAppliedCOLSURF3=true;
      this.scene.fog=atmosphere.hasAtmosphere
        ?new THREE.Fog(new THREE.Color(atmosphere.horizonHex),
          site.footprintScene*atmosphere.hazeNearFootprints,
          site.footprintScene*atmosphere.hazeFarFootprints)
        :null;
      if(this.model.kind===ScientificBodyPreviewKind.PLANET||this.model.kind===ScientificBodyPreviewKind.MOON){
        this.colonyNightSiteN1=site.site;
        this.colonyStellarSourcesN1=colsurfN1CalibrateStellarSources(
          viscorbPreviewStellarSourcesV1(this.model)??[],
          (this.colonyInspectedPlanetHF11R1??this.colonyHostPlanetHF11R1())?.opticalReferenceInsolationEarth,
        );
        this.colonyReferenceSources403=this.colonyStellarSourcesN1;
        this.colonyHostSources403=this.colonyStellarSourcesN1;
        const compactNames=new Map((this.colonyPlanetSkyHF14?.stars??[]).filter(star=>star.compactHostKind!==undefined)
          .map(star=>[star.id,`${star.title} · ${compactHostTypeLabel(star.compactHostKind!)}`] as const));
        this.colonyStarTargetsN2.set(colsurfN2HF5Targets(this.colonyStellarSourcesN1,compactNames));
        const worldKey=this.surfaceWorldKey39;
        const worldVariant=entry.planet?.surfaceVisualVariantUint32??entry.moon?.visualVariantUint32;
        const skySeed=worldKey&&worldVariant!==undefined&&entry.surfaceMesh===this.surfaceMesh39
          ?surfaceBackgroundSeed39(worldKey,worldVariant):seed;
        this.colonyNightN1=attachColsurfN1LocalNight(
          this.scene,site.site,site.footprintScene,skySeed,environment,natural||this.colonyLightingHF10!==null,entry.surfaceMesh,
          this.colonySurfaceContextT7e?.horizonHF16(),optical404,site.bodyRadiusScene);
        // Aun sin activar «Mostrar lunas», sus órbitas existen y son fuente
        // válida del cielo. No inventamos ni duplicamos cuerpos físicos.
        this.colonyMoonOrbitsN1=this.lunarModelsHF11R3()
          .filter(moon=>moon.orbit.orbitalPeriodDays>0 && moon.radiusEarth>0 && moon.moonOrdinal!==this.colonyInspectedMoonHF11R1?.moonOrdinal)
          .sort((a,b)=>b.radiusEarth/b.orbit.semiMajorAxisPlanetRadii-
            a.radiusEarth/a.orbit.semiMajorAxisPlanetRadii)
          // HF14: all known lunar discs may eclipse a local star, even
          // beyond the previous ten-body planetary sky limit.
          .map(moon=>({moon,
            motion:localScientificMoonMotion(moon,1),
          }));
      }
    }
  }

  /** Resolve the exact same legacy seed and atlas inputs for either access. */
  private surfaceTerrainInputsHF3(
    entry:{surfaceMesh:THREE.Mesh;geology?:Colsurf3Environment;planetaryOverlays?:readonly THREE.Object3D[];visual?:Vida38InfrastructureVisual386;planet?:ScientificPlanetPreviewVisual;moon?:ScientificMoonPreviewVisual},
    site:LocalSurfaceSite39,colony?:SurfaceColonyAnchor39,
  ){
    // El patrón de suelo depende también de la posición real del enclave
    // sobre el anfitrión, no sólo del identificador persistido.
    const siteOnBody=entry.surfaceMesh.worldToLocal(
      site.site.getWorldPosition(new THREE.Vector3()));
    const directionOnBody=siteOnBody.normalize();
    const seed=colony?surfaceLegacyColonySeed39(colony.id,directionOnBody.x,directionOnBody.y,directionOnBody.z):
      this.activeSurfaceRegion39()!.seed;
    const localityContext=colony?colsurf4LocalityContextFromSources(
      colony.details,(site.site as THREE.Object3D).userData,entry.geology,entry.visual):{};
    const localCloudContext=colsurf6LocalCloudContextFromOverlays(site.site,entry.planetaryOverlays);
    const originalSurfaceMaterial=entry.surfaceMesh.material;
    const canonicalMap=!Array.isArray(originalSurfaceMaterial) &&
      originalSurfaceMaterial instanceof THREE.MeshStandardMaterial
      ?originalSurfaceMaterial.map:null;
    const orbitalGeography=colsurf6GeographyAtDirection(canonicalMap,directionOnBody);
    // Physical inputs are read from the body, NEVER from the selected colony
    // or a coordinate-dependent region seed. Identity-only moons keep their
    // pre-existing restricted representation; no geology is inferred for them.
    const globalGeology39=canonicalSurfaceGeology396(entry.planet,entry.moon,canonicalMap);
    const globalGeologySettlements39:SurfaceGeologySettlement39[]=[];
    if(globalGeology39){
      // All confirmed visual sites on this same world contribute, regardless
      // of which inspection is active. Never create settlements for a region.
      for(const binding of this.infrastructureVisuals){
        if(binding.surfaceMesh!==entry.surfaceMesh)continue;
        for(const settlement of binding.visual.colonialSitesCOLVIS2){
          const point=entry.surfaceMesh.worldToLocal(settlement.site.getWorldPosition(new THREE.Vector3())).normalize();
          const footprintAngle=settlement.footprintScene/settlement.bodyRadiusScene;
          if(Number.isFinite(footprintAngle)&&footprintAngle>0&&point.lengthSq()>.99)
            globalGeologySettlements39.push({x:point.x,y:point.y,z:point.z,footprintAngle});
        }
      }
    }
    // HF4R2: the urban plan used by the orbital renderer is authoritative.
    // Native sites (including moons without a day-city raster) retain their
    // exact body-fixed location and their existing architecture.
    const urbanHF4R2=(entry.visual??this.infrastructureVisuals.find(b=>b.surfaceMesh===entry.surfaceMesh)?.visual)?.surfaceUrban39;
    const nativeUrbanHF4R2:UrbanReliefAnchorHF4R2[]=[];
    if(urbanHF4R2){
      for(const native of urbanHF4R2.nativeSites){
        if(native.userData['nativeTierHF3']==='PRIMITIVE')continue;
        const anchor=nativeSurfaceReliefAnchorHF6c(native,entry.surfaceMesh);
        if(anchor)nativeUrbanHF4R2.push(anchor);
      }
    }
    const colonialDirectionsHF5=this.infrastructureVisuals.filter(b=>b.surfaceMesh===entry.surfaceMesh).flatMap(b=>
      b.visual.colonialSitesCOLVIS2.map(c=>entry.surfaceMesh.worldToLocal(c.site.getWorldPosition(new THREE.Vector3())).normalize().toArray() as [number,number,number]));
    const primitiveOnly39=!!urbanHF4R2&&!urbanHF4R2.plan&&urbanHF4R2.nativeSites.some(n=>n.userData['nativeTierHF3']==='PRIMITIVE')&&nativeUrbanHF4R2.length===0&&colonialDirectionsHF5.length===0;
    const urbanReliefHF4R2=urbanHF4R2&&!primitiveOnly39?buildUrbanReliefHF4R2(urbanHF4R2.plan,urbanHF4R2.atlas,nativeUrbanHF4R2,colonialDirectionsHF5,urbanHF4R2.networkHF4g):undefined;
    // Only the primary authorized planet; moons retain exact MOONRELIEF tint.
    // Resolve once for all native/remote patches and reuse the low-cost field.
    if(entry.planet&&entry.surfaceMesh===this.surfaceHost39?.surfaceMesh&&this.environmentTone396===undefined){
      const world=this.resolveEnvironment396();this.environmentTone396=world?regionalTone396(world):null;
    }
    const tone396=entry.planet&&entry.surfaceMesh===this.surfaceHost39?.surfaceMesh?this.environmentTone396:null;
    const localSnowWorldHF5=entry.surfaceMesh===this.surfaceHost39?.surfaceMesh?this.resolveEnvironment396():null;
    const environment=entry.geology
      ?colsurf6ApplyGeography({...entry.geology,...localityContext,...localCloudContext,
        ...(urbanReliefHF4R2?{urbanReliefHF4R2}:{}),
        ...(tone396?{environmentTone396:tone396}:{}),
        ...(localSnowWorldHF5&&snowAtmosphereEligibleHF4(localSnowWorldHF5.facts)?{environmentSnowWorldHF5:localSnowWorldHF5}:{}),
        ...(globalGeology39?{globalGeology39,globalGeologySettlements39:Object.freeze(globalGeologySettlements39)}:{}),
        function:colony?.details.purpose??'RECONSTRUCTION'},orbitalGeography):undefined;
    return {seed,environment,orbitalGeography};
  }
  private attachRemoteColonySupportsHF3(index:number):void{
    const active=this.colonySurfaceContextT7e,mesh=this.activeSurfaceMesh39(index);
    if(!active||!mesh)return;
    let candidateIndex=0;
    for(const entry of this.infrastructureVisuals){
      for(const colony of entry.visual.colonialSitesCOLVIS2){
        const candidate=candidateIndex++;
        if(candidate===index||entry.surfaceMesh!==mesh)continue;
        this.remoteColonySupportsHF3.push(attachRemoteColonySupport39(
          mesh,colony,active,()=>this.surfaceTerrainInputsHF3(entry,colony,colony)));
      }
    }
  }
  private detachColonySurfaceContextT7e():void{
    this.clearSurfaceNavigation39();this.surfaceNavAnchor39=null;
    this.primitiveSettlements39?.dispose();this.primitiveSettlements39=null;this.primitiveElapsed39=0;
    this.surfaceSettlements39?.dispose();this.surfaceSettlements39=null;
    this.surfaceSettlementCount39.set(0);
    restoreSurfaceOrbitalLights39(this.surfaceOrbitalEmission39);
    // Restore the exact orbital diffuse colour, independently of night gate.
    for(const [light,color] of this.lunarAmbientPreviousHF2R3)light.color.copy(color);
    this.lunarAmbientPreviousHF2R3.clear();
    this.aerialPoseCacheHF1=null;
    this.aerialAltitudeLabelHF4i.set(null);
    for(const support of this.remoteColonySupportsHF3)support.dispose();
    this.remoteColonySupportsHF3=[];
    // La siguiente ficha orbital nunca hereda el apagado nocturno local.
    this.colonyStellarHorizonGateN2?.update(null);
    this.colonyLightingHF10?.dispose();
    this.colonyLightingHF10=null;
    this.colonyNightN1?.dispose();
    this.colonyNightN1=null;
    this.phenomenaRows4013?.set([]);this.phenomenaPanel4013=false;this.phenomenaTick4013=-Infinity;
    this.colonyNightSiteN1=null;
    this.colonyHostGeometryHF11R3=null;
    this.hostRingFicheLayout405HF2=null;
    this.colonyEclipseDiagnosticOpenHF14.set(false);
    this.colonyEclipseDiagnosticHF14.set([]);
    this.surfaceLightSummaryHF4.set({rows:[],stars:[]});
    this.colonyEclipseDiagnosticTickHF14=-Infinity;
    this.colonyHostDiagnosticHF11R3.set([]);
    this.colonyHostDiagnosticOpenHF11R3.set(false);
    this.colonyInspectedMoonHF11R1=null;
    this.colonyInspectedPlanetHF11R1=null;
    this.colonyMoonOrbitsN1=[];
    this.colonyProjectedMoonsN2=[];
    this.colonyMegaHF5=null;
    this.colonyMoonTargetsN2.set([]);
    this.colonyProjectedStars402=[];this.skyObserverSample402=null;this.skyObserverOffsetWorld402=null;this.skyObserverCache402=null;
    this.skyHorizonProfile402=null;this.skyHostHorizonProfile402=null;
    this.colonyProjectedPlanetsHF14=[];
    this.colonyPlanetTargetsHF14.set([]);
    this.colonyStellarSourcesN1=[];this.colonyReferenceSources403=[];this.colonyHostSources403=[];this.colonyExtraOccluders403=[];this.colonyStellarFrame403=null;
    this.resetColonyStarFocusN2();
    this.colonyStarTargetsN2.set([]);
    if(this.colonyFogAppliedCOLSURF3&&this.scene){
      this.scene.fog=this.colonyFogPreviousCOLSURF3;
    }
    this.colonyFogAppliedCOLSURF3=false;
    this.colonyFogPreviousCOLSURF3=null;
    if(this.colonySkyAppliedCOLSURF4&&this.scene){
      this.scene.background=this.colonySkyPreviousCOLSURF4;
    }
    this.colonySkyAppliedCOLSURF4=false;
    this.colonySkyPreviousCOLSURF4=null;
    for(const [overlay,visible] of this.colonyOverlayVisibilityPreviousCOLSURF5)overlay.visible=visible;
    this.colonyOverlayVisibilityPreviousCOLSURF5.clear();
    this.colonySurfaceContextT7e?.dispose();
    this.colonySurfaceContextT7e=null;
    this.colonyGroundContactT7o?.dispose();
    this.colonyGroundContactT7o=null;
  }

  private initialColonyInspectionZoomCOLSURF3(_index:number):number{
    // HF1: zoom is now a physical distance multiplier in the same local scale.
    return 1;
  }

  chooseColonyInspectionViewCOLSURF3(mode:'COLONY'|'PANORAMA'):void{
    if(this.colonyInspectionIndexCOLVIS2()===null)return;
    this.resetColonyStarFocusN2();
    // La selección explícita de un encuadre clásico sale de la mirada libre.
    this.colonyCameraModeN2.set('ORBIT');
    this.colonyFreeEyeLocalN2=null;
    this.colonyInspectionViewCOLSURF3.set(mode);
    this.colonyOrbitElevationT7n=AERIAL_ELEVATION_DEFAULT_39;
    this.colonyInspectionZoomCOLVIS2=mode==='COLONY'
      ?this.initialColonyInspectionZoomCOLSURF3(this.colonyInspectionIndexCOLVIS2()!)
      :2.25;
    this.updateColonyInspectionCameraCOLVIS2();
  }

  /** N2: observador apoyado en el suelo local, orientación sin restricciones
   * de azimut ni dependencia de la órbita de cámara aprobada. */
  toggleColonyFreeCameraN2():void{
    const index=this.colonyInspectionIndexCOLVIS2();
    const camera=this.camera;
    if(index===null||!camera)return;
    this.colonyStarFollowingN2.set(false);
    this.colonyStarAimIndexN2=null;
    this.resetColonyMoonFocusN2();
    if(this.colonyCameraModeN2()==='FREE'){
      this.colonyCameraModeN2.set('ORBIT');
      this.colonyFreeEyeLocalN2=null;
      this.updateColonyInspectionCameraCOLVIS2();
      return;
    }
    const colony=this.activeSurfaceSite39(index);
    if(!colony)return;
    this.scene?.updateMatrixWorld(true);
    camera.updateWorldMatrix(true,false);
    colony.site.updateWorldMatrix(true,false);
    const originalLocal=colony.site.worldToLocal(camera.position.clone());
    // Si la cámara orbital está fuera del dominio muestreado, intentar una
    // posición algo más cercana, pero NUNCA inventar una cota del suelo.
    const anchorX=this.surfaceNavAnchor39?.x??this.surfaceObserverLocal39?.x??0,anchorZ=this.surfaceNavAnchor39?.z??this.surfaceObserverLocal39?.z??0;
    const dx=originalLocal.x-anchorX,dz=originalLocal.z-anchorZ;
    const scale=Math.min(1,colony.footprintScene*12/Math.max(Math.hypot(dx,dz),1e-20));
    const candidates=[
      ...(this.surfaceNavAnchor39?[{x:anchorX,z:anchorZ}]:[]),
      {x:anchorX+dx*scale,z:anchorZ+dz*scale},
      {x:anchorX+dx*scale*.5,z:anchorZ+dz*scale*.5},
      {x:anchorX+colony.footprintScene*12,z:anchorZ+colony.footprintScene*12},
      {x:anchorX,z:anchorZ},
    ];
    let eye:THREE.Vector3|null=null;
    for(const point of candidates){
      const ground=this.colonySurfaceContextT7e?.sampleGroundAt(point.x,point.z);
      if(ground===undefined||ground===null)continue;
      const height=colsurfN2SafeEyeHeight(ground,colony.footprintScene);
      if(height===null)continue;
      eye=new THREE.Vector3(point.x,height,point.z);
      break;
    }
    if(!eye){
      console.warn('[GENESIS COLSURF.N2] Mirada libre no disponible: falta apoyo geológico real.');
      return;
    }
    const centreGround=this.colonySurfaceContextT7e?.sampleGroundAt(0,0)??0;
    const centre=(this.surfaceNavAnchor39??this.surfaceObserverLocal39)?.clone().add(new THREE.Vector3(0,colony.footprintScene*.9,0))??new THREE.Vector3(0,centreGround+colony.footprintScene*.9,0);
    let look=centre.sub(eye);
    if(look.lengthSq()<1e-12||(this.surfaceNavAnchor39&&Math.hypot(look.x,look.z)<colony.footprintScene*.01)){
      const inverse=colony.site.getWorldQuaternion(new THREE.Quaternion()).invert();
      look=camera.getWorldDirection(new THREE.Vector3()).applyQuaternion(inverse);
    }
    const angles=colsurfN2LookAngles(look);
    this.colonyFreeEyeLocalN2=eye;
    this.colonyFreeYawN2=angles.yaw;
    this.colonyFreePitchN2=angles.pitch;
    this.colonyFreeZoomN2=1;
    this.colonyCameraModeN2.set('FREE');
    this.updateColonyInspectionCameraCOLVIS2();
  }

  /** HF5: restaurar estado de selección al cambiar de colonia o encuadre. */
  private resetColonyStarFocusN2():void{
    this.resetColonyMoonFocusN2();
    this.colonyStarMenuOpenN2.set(false);
    this.colonyStarSelectedIndexN2.set(null);
    this.colonyStarFollowingN2.set(false);
    this.colonyStarAimIndexN2=null;
    this.colonyStarFeedbackN2.set('');
  }

  toggleColonyStarMenuN2():void{
    if(this.colonyInspectionIndexCOLVIS2()===null)return;
    this.colonyStarMenuOpenN2.update(open=>!open);
  }

  /** Seleccionar no altera la física ni fuerza mirar bajo el suelo. */
  centreColonyStarN2(index:number):void{
    if(this.colonyInspectionIndexCOLVIS2()===null ||
       !this.colonyStarTargetsN2().some(star=>star.index===index))return;
    if(this.colonyCameraModeN2()!=='FREE')this.toggleColonyFreeCameraN2();
    if(this.colonyCameraModeN2()!=='FREE'){
      this.colonyStarFeedbackN2.set('No es posible activar la mirada libre en este terreno.');
      return;
    }
    this.resetColonyMoonFocusN2();
    this.colonyStarMenuOpenN2.set(true);
    this.colonyStarSelectedIndexN2.set(index);
    this.colonyStarFollowingN2.set(false);
    const site=this.colonyNightSiteN1;
    const source=this.colonyStellarSourcesN1[index];
    if(!site||!source)return;
    site.updateWorldMatrix(true,false);
    if(!colsurfN2HF5AimForSource(site.getWorldQuaternion(new THREE.Quaternion()),source)){
      this.colonyStarAimIndexN2=null;
      this.colonyStarFeedbackN2.set('Estrella bajo el horizonte; no se puede centrar hasta su salida.');
      return;
    }
    this.colonyStarAimIndexN2=index;
    this.colonyStarFeedbackN2.set('Centrando la cámara en la estrella seleccionada…');
  }

  toggleColonyStarFollowN2():void{
    const selected=this.colonyStarSelectedIndexN2();
    if(selected===null||this.colonyCameraModeN2()!=='FREE')return;
    const following=!this.colonyStarFollowingN2();
    if(following)this.resetColonyMoonFocusN2();
    this.colonyStarFollowingN2.set(following);
    this.colonyStarAimIndexN2=following?selected:null;
    this.colonyStarFeedbackN2.set(following
      ?'Seguimiento activado: la cámara acompaña la estrella cuando es visible.'
      :'Seguimiento detenido. La mirada libre vuelve a ser manual.');
  }

  /** Se ejecuta incluso durante PAUSA, sin avanzar el reloj astronómico. */
  private updateColonyStarTrackingN2(deltaSeconds:number):void{
    if(this.colonyCameraModeN2()!=='FREE')return;
    const index=this.colonyStarFollowingN2()
      ?this.colonyStarSelectedIndexN2():this.colonyStarAimIndexN2;
    if(index===null)return;
    const source=this.colonyStellarSourcesN1[index];
    const site=this.colonyNightSiteN1;
    if(!source||!site)return;
    site.updateWorldMatrix(true,false);
    const aim=colsurfN2HF5AimForSource(site.getWorldQuaternion(new THREE.Quaternion()),source);
    if(!aim){
      this.colonyStarFeedbackN2.set('Estrella bajo el horizonte; seguimiento en espera de su salida.');
      if(!this.colonyStarFollowingN2())this.colonyStarAimIndexN2=null;
      return;
    }
    const next=colsurfN2HF5Approach(this.colonyFreeYawN2,this.colonyFreePitchN2,
      aim.yaw,aim.pitch,deltaSeconds);
    this.colonyFreeYawN2=next.yaw;
    this.colonyFreePitchN2=next.pitch;
    if(next.done){
      this.colonyStarFeedbackN2.set(this.colonyStarFollowingN2()
        ?'Siguiendo estrella · mirada libre disponible al detener seguimiento.'
        :'Estrella centrada. Puedes activar el seguimiento automático.');
      if(!this.colonyStarFollowingN2())this.colonyStarAimIndexN2=null;
    }
  }

  private resetColonyPlanetFocusHF14():void{
    this.trackFollowingPlanet4010?.set(false);
    this.colonyPlanetMenuHF14.set(false);this.colonyPlanetSelectedHF14.set(null);
    this.colonyPlanetAimHF14=null;this.colonyPlanetFeedbackHF14.set('');
  }
  toggleColonyPlanetMenuHF14():void{
    if(this.colonyInspectionIndexCOLVIS2()!==null)this.colonyPlanetMenuHF14.update(v=>!v);
  }
  centreColonyPlanetHF14(id:string):void{
    if(this.colonyInspectionIndexCOLVIS2()===null||!this.colonyPlanetTargetsHF14().some(p=>p.id===id))return;
    if(!this.colonyNightN1?.planetVisibleHF14?.(id)){
      this.colonyPlanetSelectedHF14.set(id);this.colonyPlanetAimHF14=null;
      this.colonyPlanetFeedbackHF14.set('Planeta no visible ahora: horizonte, ocultación, brillo o resplandor estelar.');return;
    }
    if(this.colonyCameraModeN2()!=='FREE')this.toggleColonyFreeCameraN2();
    if(this.colonyCameraModeN2()!=='FREE'){
      this.colonyPlanetFeedbackHF14.set('No es posible activar la mirada libre en este terreno.');return;
    }
    this.resetColonyStarFocusN2();
    this.colonyPlanetMenuHF14.set(true);this.colonyPlanetSelectedHF14.set(id);this.colonyPlanetAimHF14=id;
    this.colonyPlanetFeedbackHF14.set('Centrando la cámara en el planeta seleccionado…');
  }
  private updateColonyPlanetTrackingHF14(deltaSeconds:number):void{
    const id=this.colonyPlanetAimHF14,site=this.colonyNightSiteN1;
    if(id===null||!site||this.colonyCameraModeN2()!=='FREE')return;
    const point=this.colonyProjectedPlanetsHF14.find(p=>p.id===id);
    const aim=point&&!point.occulted&&this.colonyNightN1?.planetVisibleHF14?.(id)
      ?colsurfN2HF5AimForSource(site.getWorldQuaternion(new THREE.Quaternion()),{...point.direction,weight01:1}):null;
    if(!aim){this.trackFollowingPlanet4010?.set(false);this.colonyPlanetAimHF14=null;this.colonyPlanetFeedbackHF14.set('Planeta no visible ahora.');return;}
    const next=colsurfN2HF5Approach(this.colonyFreeYawN2,this.colonyFreePitchN2,aim.yaw,aim.pitch,deltaSeconds);
    this.colonyFreeYawN2=next.yaw;this.colonyFreePitchN2=next.pitch;
    if(next.done&&!this.trackFollowingPlanet4010?.()){this.colonyPlanetAimHF14=null;this.colonyPlanetFeedbackHF14.set('Planeta centrado. Su brillo y posición son estimaciones orbitales.');}
  }
  private resetColonyMoonFocusN2():void{
    this.resetColonyPlanetFocusHF14();
    this.colonyMoonMenuOpenN2.set(false);
    this.colonyMoonSelectedIdN2.set(null);
    this.colonyMoonFollowingN2.set(false);
    this.colonyMoonAimIdN2=null;
    this.colonyMoonTransitionN2=null;
    this.colonyMoonFeedbackN2.set('');
  }

  private cancelColonyMoonTrackingN2():void{
    this.trackFollowingPlanet4010?.set(false);
    if(this.colonyPlanetAimHF14!==null){this.colonyPlanetAimHF14=null;this.colonyPlanetFeedbackHF14.set('Centrado detenido por movimiento manual.');}
    if(this.colonyMoonFollowingN2()||this.colonyMoonAimIdN2!==null){
      this.colonyMoonFollowingN2.set(false);
      this.colonyMoonAimIdN2=null;
      this.colonyMoonTransitionN2=null;
      this.colonyMoonFeedbackN2.set('Seguimiento detenido por movimiento manual.');
    }
  }

  colonyHasSiblingTargetsHF11R2():boolean{
    return this.colonyMoonTargetsN2().some(target=>target.id!=='host-planet'&&!this.isMegaTargetHF5(target.id));
  }

  toggleColonyMoonMenuN2():void{
    if(this.colonyInspectionIndexCOLVIS2()===null||!this.colonyMoonTargetsN2().length)return;
    this.colonyMoonMenuOpenN2.update(open=>!open);
  }

  centreColonyMoonN2(id:string):void{
    if(this.colonyInspectionIndexCOLVIS2()===null||
       !this.colonyMoonTargetsN2().some(moon=>moon.id===id))return;
    if(this.colonyCameraModeN2()!=='FREE')this.toggleColonyFreeCameraN2();
    this.colonyMoonMenuOpenN2.set(true);
    if(this.colonyCameraModeN2()!=='FREE'){
      this.colonyMoonFeedbackN2.set('No es posible activar la mirada libre en este terreno.');
      return;
    }
    this.resetColonyStarFocusN2();
    this.colonyMoonMenuOpenN2.set(true);
    this.colonyMoonSelectedIdN2.set(id);
    this.colonyMoonFollowingN2.set(false);
    this.colonyMoonAimIdN2=id;
    this.colonyMoonTransitionN2=null;
    this.colonyMoonFeedbackN2.set(`Centrando la cámara en ${this.colonyCelestialNameHF11()}…`);
  }

  toggleColonyMoonFollowN2():void{
    const id=this.colonyMoonSelectedIdN2();
    if(id===null||this.colonyCameraModeN2()!=='FREE'||
       !this.colonyMoonTargetsN2().some(moon=>moon.id===id))return;
    const following=!this.colonyMoonFollowingN2();
    this.colonyMoonFollowingN2.set(following);
    this.colonyMoonAimIdN2=following?id:null;
    this.colonyMoonTransitionN2=null;
    this.colonyMoonFeedbackN2.set(following?'Seguimiento activado.':'Seguimiento detenido.');
  }

  /** Utiliza exactamente la proyección del frame que se dibujará, incluso en pausa. */
  private updateColonyMoonTrackingN2(deltaSeconds:number):void{
    const id=this.colonyMoonFollowingN2()?this.colonyMoonSelectedIdN2():this.colonyMoonAimIdN2;
    const site=this.colonyNightSiteN1;
    if(id===null||!site||this.colonyCameraModeN2()!=='FREE')return;
    const moon=this.colonyProjectedMoonsN2.find(item=>item.id===id);
    const mega=this.colonyMegaHF5;
    const aim=moon?colsurfN2HF8MoonAim(site.getWorldQuaternion(new THREE.Quaternion()),moon):
      mega&&mega.id===id?colsurfN2HF5AimForSource(site.getWorldQuaternion(new THREE.Quaternion()),{x:mega.direction.x,y:mega.direction.y,z:mega.direction.z,weight01:1}):null;
    if(!aim){
      this.colonyMoonFeedbackN2.set(id==='host-planet'&&this.colonyInspectedMoonHF11R1?.spin.isSynchronized
        ?'El centro del planeta no está sobre el horizonte. En rotación sincronizada puede permanecer oculto.'
        :'Objeto bajo el horizonte o no disponible; no se orienta la cámara bajo el suelo.');
      this.colonyMoonTransitionN2=null;
      if(!this.colonyMoonFollowingN2())this.colonyMoonAimIdN2=null;
      return;
    }
    const transition=this.colonyMoonTransitionN2??{yaw:this.colonyFreeYawN2,pitch:this.colonyFreePitchN2,elapsed:0};
    transition.elapsed=Math.min(.65,transition.elapsed+Math.max(0,Math.min(.2,deltaSeconds)));
    this.colonyMoonTransitionN2=transition;
    const next=colsurfN2HF8MoonTransition(transition.yaw,transition.pitch,aim,transition.elapsed);
    this.colonyFreeYawN2=next.yaw;
    this.colonyFreePitchN2=next.pitch;
    if(this.colonyMoonFollowingN2())this.colonyMoonFeedbackN2.set(next.done?`Siguiendo ${this.colonyCelestialNameHF11()}.`:`Centrando la cámara en ${this.colonyCelestialNameHF11()}…`);
    else if(next.done){
      this.colonyMoonFeedbackN2.set('Objeto centrado. Puedes activar el seguimiento automático.');
      this.colonyMoonAimIdN2=null;
      this.colonyMoonTransitionN2=null;
    }
  }

  /** La pausa conserva la fase exacta: el siguiente frame reanuda desde ella. */
  toggleColonyAnimationPauseN2():void{
    if(this.colonyInspectionIndexCOLVIS2()===null)return;
    this.colonyAnimationPausedN2.update(paused=>!paused);
    this.visualClock407?.configure({paused:this.colonyAnimationPausedN2()},performance.now());
    this.colonyClockBoundaryHF12=true;
  }

  /** Physical epoch per moon, including siblings hidden by the context toggle. */
  private lunarModelsHF11R3():readonly ScientificMoonPreviewVisual[]{
    if(this.model.kind===ScientificBodyPreviewKind.PLANET)return this.model.moons;
    if(this.model.kind===ScientificBodyPreviewKind.MOON){
      const primary=this.model.primary;
      return this.model.moons.some(m=>m.moonOrdinal===primary.moonOrdinal)?this.model.moons:[primary,...this.model.moons];
    }
    return [];
  }
  private lunarRateHF11R3(moon:ScientificMoonPreviewVisual):number{
    const binding=this.localMoonBindings.find(b=>b.moon.moonOrdinal===moon.moonOrdinal);
    if(binding)return binding.orbitalDaysPerRealSecond;
    // In the isolated synchronized moon preview preserve the approved slow
    // inspection cadence; its (hidden) orbital phase follows that same clock.
    if(this.model.kind===ScientificBodyPreviewKind.MOON&&!this.contextEnabled()&&
      moon.moonOrdinal===this.model.primary.moonOrdinal&&moon.spin.isSynchronized&&
      Number.isFinite(moon.orbit.orbitalPeriodDays)&&moon.orbit.orbitalPeriodDays>0){
      return moon.orbit.orbitalPeriodDays/SYSTEM_SCENE_MOON_DISPLAY_CYCLE_SECONDS_V2;
    }
    const axes=this.lunarModelsHF11R3().map(m=>m.orbit.semiMajorAxisPlanetRadii).filter(a=>Number.isFinite(a)&&a>0);
    if(!axes.includes(moon.orbit.semiMajorAxisPlanetRadii)||!(moon.orbit.orbitalPeriodDays>0))return 1;
    return scientificMoonDaysPerRealSecondV3(moon.orbit.orbitalPeriodDays,moon.orbit.semiMajorAxisPlanetRadii,axes,moon.orbit.eccentricity);
  }
  private lunarDayHF11R3(moon:ScientificMoonPreviewVisual):number{
    if(this.visualClock407&&this.colonyInspectionIndexCOLVIS2()!==null)return this.localSimulationDay;
    return hf11r3OrbitalDay(this.localOrbitEpochSimulationDay,this.localSimulationDay,
      this.lunarRateHF11R3(moon),this.lunarPhaseOffsetsHF11R3.get(moon.moonOrdinal)??0,
      this.lunarEntryPhasesHF11R3.get(moon.moonOrdinal));
  }
  private captureLunarPhasesHF11R3():void{
    for(const moon of this.lunarModelsHF11R3())this.lunarEntryPhasesHF11R3.set(moon.moonOrdinal,
      {clock:this.localSimulationDay,day:this.lunarDayHF11R3(moon)});
  }
  private restoreLunarPhasesHF11R3():void{
    for(const moon of this.lunarModelsHF11R3()){
      if(!this.lunarEntryPhasesHF11R3.has(moon.moonOrdinal))continue;
      this.lunarPhaseOffsetsHF11R3.set(moon.moonOrdinal,hf11r3ResumeOffset(
        this.localOrbitEpochSimulationDay,this.localSimulationDay,this.lunarRateHF11R3(moon),this.lunarDayHF11R3(moon)));
    }
    this.lunarEntryPhasesHF11R3.clear();
  }
  inspectColonyCOLVIS2(index:number):void{
    const choices=this.colonyInspectionChoicesCOLVIS2();
    if(!Number.isInteger(index)||(!choices.includes(index)&&!(index===NATURAL_SURFACE_INDEX_39&&this.naturalSurfaceSite39&&this.surfaceExplorationActive39())))return;
    if(this.colonyInspectionIndexCOLVIS2()!==null)this.exitColonyInspectionCOLVIS2();
    // Capture the basic fiche phase BEFORE reading the shared astronomical clock.
    // Direct colony entry keeps its historical automatic framing on return.
    if(this.surfaceExplorationActive39()||this.visualClock407)
      this.captureSurfaceOrbitalReturn39(this.surfaceExplorationActive39());
    this.detachColonySurfaceContextT7e();
    this.captureLunarPhasesHF11R3();
    this.colonySpinAnchors405.clear();
    this.applyPreviewMoonScaleORBVIS2(true);
    this.colonyPreviousAutoRotateHF11R3=this.autoRotate();
    // N1R3: conservar el ángulo planetario que ya está viendo el usuario.
    // El reloj físico lento reemplaza sólo la cadencia de superficie colonial.
    const primaryModel=this.model;
    const selectedEntry=index===NATURAL_SURFACE_INDEX_39?this.surfaceHost39:
      this.infrastructureVisuals.flatMap(entry=>entry.visual.colonialSitesCOLVIS2.map(()=>entry))[index];
    this.colonyInspectedMoonHF11R1=selectedEntry?.moon??null;
    this.colonyInspectedPlanetHF11R1=selectedEntry?.planet??null;
    const selectedSpin=this.colonyInspectedMoonHF11R1?.spin??this.colonyInspectedPlanetHF11R1?.spin;
    const primarySpin=selectedSpin?this.localSpinBindings.find(binding=>binding.spin===selectedSpin):
      primaryModel.kind===ScientificBodyPreviewKind.PLANET
      ?this.localSpinBindings.find(binding=>binding.kind==='planet')
      :primaryModel.kind===ScientificBodyPreviewKind.MOON?this.localSpinBindings.find(binding=>binding.kind==='moon'&&binding.spin===primaryModel.primary.spin):undefined;
    this.colonySkyCadenceN1=primarySpin
      ?colsurfN1R3CreateSkyCadence(primarySpin.spin,
        this.localSpinSimulationDay,primarySpin.spinPivot.rotation.y)
      :null;
    this.colonySkyElapsedRealSecondsN1=0;
    if(!this.visualClock407){
      this.skyTimeMode401.set('INSPECTION');this.colonySpeedIndexHF12.set(0);
      this.colonyTimeDirectionHF15.set(1);this.colonyAnimationPausedN2.set(false);
    }else this.syncVisualClock407();
    this.resetOrientation4010();this.closeSkyPanel401();this.eventsOpen407?.set(false);this.eventFeedback407?.set('');this.invalidateCalendar409('');
    this.colonyClockBoundaryHF12=true;
    this.resetColonyStarFocusN2();
    this.colonyOrbitEpochSimulationDayN1=this.localSimulationDay;
    this.colonyHostDiagnosticOpenHF11R3.set(false);
    this.colonyHostDiagnosticTickHF11R3=-Infinity;
    this.colonyInspectionIndexCOLVIS2.set(index);
    if(index!==NATURAL_SURFACE_INDEX_39&&!this.surfaceNearbyColony39)this.activeSurfaceRegion39.set(this.colonyCoordinates39(index));
    this.colonyInspectionViewCOLSURF3.set('COLONY');
    this.colonyInspectionZoomCOLVIS2=this.initialColonyInspectionZoomCOLSURF3(index);
    this.colonyOrbitAzimuthT7n=0;
    this.colonyOrbitElevationT7n=AERIAL_ELEVATION_DEFAULT_39;
    this.colonyCameraModeN2.set('ORBIT');
    this.colonyFreeEyeLocalN2=null;
    this.colonyFreeZoomN2=1;
    this.autoRotate.set(false);
    this.lockBackgroundScrollT7d();
    for(const {visual} of this.infrastructureVisuals){
      visual.setColonialInspectionActiveCOLVIS2(true);
      visual.updateProjectedDiameterPixels(1200);
    }
    this.setInspectionRate407();
    if(this.visualClock407){
      this.syncVisualClock407();
      const day=this.visualClock407.read(performance.now());
      this.colonyOrbitEpochSimulationDayN1=day;
      this.applyVisualDay407(day);
    }
    this.restoreSurfaceTemporal39(index);
    // T7o: contacto por geometría realmente renderizada, una sola vez al abrir.
    // El raycast no crea mallas ni modifica las instancias de SystemScene.
    let indexT7o=0;
    for(const entry of this.infrastructureVisuals){
      for(const colony of entry.visual.colonialSitesCOLVIS2){
        if(indexT7o++!==index)continue;
        this.scene?.updateMatrixWorld(true);
        this.colonyGroundContactT7o=attachColvis3ColonyGroundContactT7o(
          entry.surfaceMesh,colony.site,colony.footprintScene);
      }
    }
    // COLSURF.6H: T7o puede mover el pivote colonial para apoyar los módulos.
    // Construir el heightfield DESPUÉS de ese ajuste; hacerlo antes desplazaba
    // toda la malla con el pivote y separaba terreno/edificios del globo.
    this.surfaceOpenPERF1?.step('selectionAndSetup');
    this.attachColonySurfaceContextT7e(index);
    this.surfaceOpenPERF1?.counter('terrain',this.colonySurfaceContextT7e?.terrainPerformancePERF1);
    this.surfaceOpenPERF1?.step('terrainWaterSky');
    if((index===NATURAL_SURFACE_INDEX_39&&!this.colonySurfaceContextT7e)||!this.resolveSurfaceObserver39(index)){
      const previous=this.surfaceTemporal39;
      this.exitColonyInspectionCOLVIS2();this.surfaceTemporal39=previous;
      this.surfaceFeedback39.set('No se pudo reconstruir terreno local con apoyo nativo.');return;
    }
    this.restoreSurfaceNavigationSupport39(index);
    this.attachRemoteColonySupportsHF3(index);
    const rayStatsPERF1=this.colonySurfaceContextT7e?.finishRemoteContactsPERF1?.();
    this.surfaceOpenPERF1?.rays(rayStatsPERF1);
    this.surfaceOpenPERF1?.step('remoteColonies');
    const urbanEntry=this.infrastructureVisuals.find(e=>e.surfaceMesh===this.activeSurfaceMesh39(index));
    const activeSite=this.activeSurfaceSite39(index),terrain=this.colonySurfaceContextT7e;
    const primitiveHost39=this.surfaceHost39?.surfaceMesh===this.activeSurfaceMesh39(index)?this.surfaceHost39:null;
    const primitivePlanet39=urbanEntry?.planet??primitiveHost39?.planet;
    const primitiveMoon39=urbanEntry?.moon??primitiveHost39?.moon;
    const urban39=urbanEntry?.visual.surfaceUrban39;
    const primitiveLegacy39=urban39?.nativeSites.filter(n=>n.userData['nativeTierHF3']==='PRIMITIVE')??[];
    const primitivePlan39=primitivePlanet39?.infrastructurePlans??vida38MoonVisibleInfrastructurePlans386c2(primitiveMoon39?.infrastructurePlans,primitiveMoon39?.shapeClass==='MINOR_IRREGULAR');
    const primitiveSites39=primitiveHost39?.primitiveAnchors39??primitiveAnchors39(primitivePlanet39?.nightCivilizationTier,
      primitivePlanet39?.planetId??String(primitiveMoon39?.moonOrdinal??''),urban39?.atlas??null,primitivePlan39);
    if(urbanEntry&&urban39&&activeSite&&terrain?.sampleInfrastructureContact39){
      const advancedNative39=urban39.nativeSites.filter(n=>n.userData['nativeTierHF3']!=='PRIMITIVE');
      const colonies39=urbanEntry.visual.colonialSitesCOLVIS2.map(c=>c.site);
      if(!primitiveLegacy39.length||urban39.plan||advancedNative39.length||colonies39.length){
        this.surfaceSettlements39=attachSurfaceSettlements39(activeSite.site,urbanEntry.surfaceMesh,urbanEntry.radius,activeSite.footprintScene,
          urban39.plan,urban39.atlas,urban39.high,advancedNative39,colonies39,
          (x,z,building)=>terrain.sampleInfrastructureContact39!(x,z,building),this.surfaceUrbanStyleHint39(urban39.plan?.tier??null),terrain.roadClearanceHF3,urban39.networkHF4g,this.colonyFogAppliedCOLSURF3&&this.scene?.fog instanceof THREE.Fog,terrain.roadReuse403?.());
      }
    }
    const primitiveMesh39=this.activeSurfaceMesh39(index);
    if(activeSite&&primitiveMesh39&&terrain?.sampleInfrastructureContact39&&(primitiveSites39.length||primitiveLegacy39.length)){
      const env=primitivePlanet39?.surface;
      const oxygen=env?.retainedGasComposition?.find(g=>g.gas==='OXYGEN')?.moleFraction01;
      this.primitiveSettlements39=attachPrimitiveSettlements39(activeSite.site,primitiveMesh39,activeSite.bodyRadiusScene,primitiveSites39,primitiveLegacy39,
        (x,z,building)=>terrain.sampleInfrastructureContact39!(x,z,building),{
          cold:(env?.meanSurfaceTemperatureKelvin??primitiveMoon39?.sourceMoonPresentation?.sourceEstimatedSurfaceTemperatureKelvin??290)<260,
          dry:(env?.presentationDesertCoverageFraction01??0)>.55,
          combustion:primitiveCombustion39(env?.retainedSurfacePressurePascal,oxygen)},terrain.primitiveExtent39);
      this.surfaceOpenPERF1?.counter('primitive',this.primitiveSettlements39.performance);
    }
    this.surfaceSettlementCount39.set((this.surfaceSettlements39?.count??0)+(this.primitiveSettlements39?.count??0));
    this.surfaceOpenPERF1?.counter('urban',this.surfaceSettlements39?.performancePERF1);
    this.surfaceOpenPERF1?.step('urbanRoadsBridgesLights');
    this.applyArtificialSatelliteVisibility();
    if(this.surfaceMarker39)this.surfaceMarker39.visible=false;
    this.updateColonyInspectionCameraCOLVIS2();
    // El mismo WebGL y la misma geometría se amplían: no se crea otro visor.
    if(isPlatformBrowser(this.platformId))this.canvasRef.nativeElement.focus({preventScroll:true});
    this.surfaceOpenPERF1?.step('cameraAndFinalSetup');this.surfaceOpenPERF1?.beginDetails403();
  }


  private surfaceUrbanLineage39():string|null{
    const primary=this.model.primary as unknown as Record<string,unknown>;
    const from=(value:unknown):string|null=>{
      if(typeof value!=='string')return null;
      const raw=value.toUpperCase();
      if(raw.includes('REPT'))return 'REPTILIAN';
      if(raw.includes('INSECT'))return 'INSECTOID';
      if(raw.includes('HUMAN')||raw.includes('HUMANO')||raw.includes('HUMANOID'))return 'HUMANOID';
      return null;
    };
    const nested=(base:unknown,...path:string[]):unknown=>path.reduce<unknown>((value,key)=>value&&typeof value==='object'?(value as Record<string,unknown>)[key]:null,base);
    const candidates=[
      nested(primary,'nativeCivilization','lineage'),
      nested(primary,'nativeCivilization','lineageCode'),
      nested(primary,'life','nativeCivilization','lineage'),
      nested(primary,'biosphere','nativeCivilization','lineage'),
      nested(primary,'confirmedLife','nativeCivilization','lineage'),
      nested(primary,'vida7NativeCivilization','lineage'),
      nested(primary,'vida8Colonization','nativeCivilization','lineage'),
      (primary as Record<string,unknown>)['nativeCivilizationLineage'],
      (primary as Record<string,unknown>)['civilizationLineage'],
      (primary as Record<string,unknown>)['lineage'],
    ];
    for(const candidate of candidates){
      const resolved=from(candidate);
      if(resolved)return resolved;
    }
    return null;
  }

  private surfaceUrbanTier39(fallback:string|null):string|null{
    if(fallback)return fallback;
    const primary=this.model.primary as unknown as Record<string,unknown>;
    const nested=(base:unknown,...path:string[]):unknown=>path.reduce<unknown>((value,key)=>value&&typeof value==='object'?(value as Record<string,unknown>)[key]:null,base);
    const candidates=[
      (primary as Record<string,unknown>)['nightCivilizationTier'],
      nested(primary,'nativeCivilization','tier'),
      nested(primary,'life','nativeCivilization','tier'),
      nested(primary,'biosphere','nativeCivilization','tier'),
      nested(primary,'confirmedLife','nativeCivilization','tier'),
    ];
    for(const candidate of candidates)if(typeof candidate==='string')return candidate;
    return null;
  }

  private surfaceUrbanStyleHint39(fallbackTier:string|null):{tier:string|null;lineage:string|null}{
    return {tier:this.surfaceUrbanTier39(fallbackTier),lineage:this.surfaceUrbanLineage39()};
  }

  private captureSurfaceOrbitalReturn39(restoreFraming=true):void{
    const root=this.root,camera=this.camera;
    if(!root||!camera||this.surfaceOrbitalReturn39)return;
    this.surfaceOrbitalReturn39={root,restoreFraming,camera:camera.clone(),rootPosition:root.position.clone(),
      rootOrientation:root.quaternion.clone(),cameraDistance:this.cameraDistance,autoRotate:this.autoRotate(),
      spinDay:this.localSpinSimulationDay,orbitDay:this.localSimulationDay,
      lunarPhases:new Map(this.lunarEntryPhasesHF11R3),lunarOffsets:new Map(this.lunarPhaseOffsetsHF11R3),
      spinOffsets:new Map(this.colonyBodySpinOffsetsHF11R1)};
    // The modal moves the existing viewport to position:fixed. Keep its former
    // space in the page so opening/closing cannot collapse the scroll extent.
    if(restoreFraming&&isPlatformBrowser(this.platformId)){
      const height=this.canvasRef.nativeElement.parentElement?.getBoundingClientRect().height??0;
      this.surfaceOrbitalPlaceholderHeight39.set(Math.max(0,height));
    }
  }

  private restoreSurfaceOrbitalReturn39():boolean{
    const saved=this.surfaceOrbitalReturn39,root=this.root,camera=this.camera;
    this.surfaceOrbitalReturn39=null;
    this.surfaceOrbitalPlaceholderHeight39.set(0);
    if(!saved||!root||!camera||saved.root!==root)return false;
    root.position.copy(saved.rootPosition);root.quaternion.copy(saved.rootOrientation);
    if(saved.restoreFraming){
      this.cameraDistance=saved.cameraDistance;
      camera.copy(saved.camera,false);
    }
    // Never import the surface's time, speed or pause into the basic fiche.
    this.localSpinSimulationDay=saved.spinDay;this.localSimulationDay=saved.orbitDay;
    this.lunarEntryPhasesHF11R3.clear();for(const [id,phase] of saved.lunarPhases)this.lunarEntryPhasesHF11R3.set(id,phase);
    this.lunarPhaseOffsetsHF11R3.clear();for(const [id,offset] of saved.lunarOffsets)this.lunarPhaseOffsetsHF11R3.set(id,offset);
    this.colonyBodySpinOffsetsHF11R1.clear();for(const [spin,offset] of saved.spinOffsets)this.colonyBodySpinOffsetsHF11R1.set(spin,offset);
    this.autoRotate.set(saved.autoRotate);
    // Restore after leaving colonial mode so these use the orbital formulas.
    this.updateLocalOrbitalDynamics();this.updateLocalSpinDynamics();
    root.updateMatrixWorld(true);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    // Do not advance the restored frame by the elapsed time in the modal.
    this.lastAnimationTimestampMs=null;
    return saved.restoreFraming;
  }

  private saveSurfaceTemporal39():void{
    const index=this.colonyInspectionIndexCOLVIS2();if(index===null||!this.root)return;
    const mesh=this.activeSurfaceMesh39(index);if(!mesh)return;
    this.surfaceTemporal39={mesh,cadence:this.colonySkyCadenceN1,timeMode401:this.skyTimeMode401(),
      spinAnchors405:new Map(this.colonySpinAnchors405),
      elapsed:this.colonySkyElapsedRealSecondsN1,speedIndex:this.colonySpeedIndexHF12(),direction:this.colonyTimeDirectionHF15(),paused:this.colonyAnimationPausedN2(),
      spinDay:this.localSpinSimulationDay,orbitDay:this.localSimulationDay,orbitEpoch:this.colonyOrbitEpochSimulationDayN1,
      orientation:this.root.quaternion.clone(),lunarPhases:new Map(this.lunarEntryPhasesHF11R3),
      lunarOffsets:new Map(this.lunarPhaseOffsetsHF11R3),spinOffsets:new Map(this.colonyBodySpinOffsetsHF11R1),siteKey:this.activeSurfaceKey39(index),
      camera:{mode:this.colonyCameraModeN2(),eye:this.colonyFreeEyeLocalN2?.clone()??null,yaw:this.colonyFreeYawN2,pitch:this.colonyFreePitchN2,zoom:this.colonyFreeZoomN2,
        orbitAzimuth:this.colonyOrbitAzimuthT7n,orbitElevation:this.colonyOrbitElevationT7n,orbitZoom:this.colonyInspectionZoomCOLVIS2,navAnchor39:this.surfaceNavAnchor39?.clone()??null}};
  }
  private restoreSurfaceTemporal39(index:number):void{
    const saved=this.surfaceTemporal39;
    if(!saved||saved.mesh!==this.activeSurfaceMesh39(index)||!this.root)return;
    this.root.quaternion.copy(saved.orientation);
    if(!this.visualClock407){
    this.colonySkyCadenceN1=saved.cadence;
    this.skyTimeMode401.set(saved.timeMode401??'INSPECTION');
    this.colonySpinAnchors405.clear();for(const [spin,anchor] of saved.spinAnchors405??[])this.colonySpinAnchors405.set(spin,anchor);
    this.colonySkyElapsedRealSecondsN1=saved.elapsed;
    this.colonySpeedIndexHF12.set(saved.speedIndex);this.colonyTimeDirectionHF15.set(saved.direction);this.colonyAnimationPausedN2.set(saved.paused);
    this.localSpinSimulationDay=saved.spinDay;this.localSimulationDay=saved.orbitDay;this.colonyOrbitEpochSimulationDayN1=saved.orbitEpoch;
    this.lunarEntryPhasesHF11R3.clear();for(const [id,phase] of saved.lunarPhases)this.lunarEntryPhasesHF11R3.set(id,phase);
    this.lunarPhaseOffsetsHF11R3.clear();for(const [id,offset] of saved.lunarOffsets)this.lunarPhaseOffsetsHF11R3.set(id,offset);
    this.colonyBodySpinOffsetsHF11R1.clear();for(const [spin,offset] of saved.spinOffsets)this.colonyBodySpinOffsetsHF11R1.set(spin,offset);
    }else{this.syncVisualClock407();this.applyVisualDay407(this.visualClock407.read(performance.now()));}
    if(saved.siteKey===this.activeSurfaceKey39(index)){
      const c=saved.camera;
      this.colonyCameraModeN2.set(c.mode);this.colonyFreeEyeLocalN2=c.eye?.clone()??null;
      this.colonyFreeYawN2=c.yaw;this.colonyFreePitchN2=c.pitch;this.colonyFreeZoomN2=c.zoom;
      this.colonyOrbitAzimuthT7n=c.orbitAzimuth;this.colonyOrbitElevationT7n=c.orbitElevation;this.colonyInspectionZoomCOLVIS2=c.orbitZoom;
      this.surfaceNavAnchor39=c.navAnchor39?.clone()??null;
    }
    this.updateLocalOrbitalDynamics();this.updateLocalSpinDynamics();this.root.updateMatrixWorld(true);
    this.colonyClockBoundaryHF12=true;
  }
  exitColonyInspectionCOLVIS2():void{
    this.environmentLocalOpen396.set(false);this.environmentLocalRows396.set([]);this.environmentLocalKey396='';this.seasonPanelOpen4012?.set(false);this.seasonRows4012?.set([]);
    this.surfaceOpenPERF1=null;
    this.saveSurfaceTemporal39();
    // Al volver a la ficha, su cadencia orbital se recupera sin provocar
    // un salto de fase desde el último ángulo mostrado en la colonia.
    const cadence=this.colonySkyCadenceN1;
    const spin=this.colonyInspectedMoonHF11R1?.spin??this.colonyInspectedPlanetHF11R1?.spin;
    if(!this.visualClock407&&cadence&&spin&&(this.model.kind===ScientificBodyPreviewKind.PLANET||this.model.kind===ScientificBodyPreviewKind.MOON)){
      const kind=this.colonyInspectedMoonHF11R1?'moon':'planet';
      const timing={epochSimulationDay:this.model.epochSimulationDay,
        playbackDaysPerRealSecond:this.model.spinPlaybackDaysPerRealSecond};
      const lastSkyAngle=this.displaySpinRadians(kind,spin);
      // Preserve only the inspected body's phase, not that of its companions.
      // For a locked moon the inspection baseline is HF11R3, not the free
      // 240 s spin. Preserve its new longitude if the physical mode was used.
      if(kind==='moon'&&spin.isSynchronized){
        const visual=this.displaySpinInspection405(kind,spin);
        this.colonyBodySpinOffsetsHF11R1.set(spin,(this.colonyBodySpinOffsetsHF11R1.get(spin)??0)+skySigned405(lastSkyAngle-visual));
      }else{
        const baseline=kind==='moon'?systemSceneMoonDisplaySpinRadiansV2(spin,this.localSpinSimulationDay,timing):
          scientificBodyPreviewPlanetSpinRadians38bisT5(spin,this.localSpinSimulationDay,timing);
        this.colonyBodySpinOffsetsHF11R1.set(spin,lastSkyAngle-baseline);
      }
    }
    if(!this.visualClock407)this.restoreLunarPhasesHF11R3();else this.lunarEntryPhasesHF11R3.clear();
    this.detachColonySurfaceContextT7e();
    this.naturalSurfaceSite39?.site.removeFromParent();this.naturalSurfaceSite39=null;
    this.surfaceExplorationActive39.set(false);this.activeSurfaceRegion39.set(null);
    this.surfaceNearbyColony39=false;this.surfaceObserverLocal39=null;
    if(this.surfaceMarker39)this.surfaceMarker39.visible=true;
    this.colonySpinAnchors405.clear();
    this.colonySkyCadenceN1=null;
    this.colonySkyElapsedRealSecondsN1=0;
    if(!this.visualClock407){this.skyTimeMode401.set('INSPECTION');this.colonySpeedIndexHF12.set(0);this.colonyTimeDirectionHF15.set(1);this.colonyAnimationPausedN2.set(false);}
    else this.syncVisualClock407();
    this.resetOrientation4010();this.closeSkyPanel401();this.eventsOpen407?.set(false);this.eventFeedback407?.set('');this.invalidateCalendar409('');
    this.colonyClockBoundaryHF12=false;
    this.colonyInspectionIndexCOLVIS2.set(null);this.setInspectionRate407();
    this.applyArtificialSatelliteVisibility();
    this.applyPreviewMoonScaleORBVIS2(false);
    if(this.colonyPreviousAutoRotateHF11R3!==null)this.autoRotate.set(this.colonyPreviousAutoRotateHF11R3);
    this.colonyPreviousAutoRotateHF11R3=null;
    this.colonyCameraModeN2.set('ORBIT');
    this.colonyFreeEyeLocalN2=null;
    this.colonyFreeZoomN2=1;
    this.colonyInspectionZoomCOLVIS2=1;
    this.unlockBackgroundScrollT7d();
    for(const {visual} of this.infrastructureVisuals)visual.setColonialInspectionActiveCOLVIS2(false);
    if(!this.restoreSurfaceOrbitalReturn39()){
      // Direct colonial inspection keeps its historical return behaviour.
      if(this.camera){this.camera.up.set(0,1,0);this.camera.zoom=1;this.camera.near=.01;this.camera.far=80;this.camera.updateProjectionMatrix();}
      this.fitCurrentModelCamera();
    }
    this.resize();
  }

  private lockBackgroundScrollT7d():void{
    if(!isPlatformBrowser(this.platformId))return;
    const body=document.body;
    const html=document.documentElement;
    if(this.previousBodyOverflowT7d===null)this.previousBodyOverflowT7d=body.style.overflow;
    if(this.previousHtmlOverflowT7d===null)this.previousHtmlOverflowT7d=html.style.overflow;
    body.style.overflow='hidden';
    html.style.overflow='hidden';
  }

  private unlockBackgroundScrollT7d():void{
    if(!isPlatformBrowser(this.platformId))return;
    const body=document.body;
    const html=document.documentElement;
    body.style.overflow=this.previousBodyOverflowT7d??'';
    html.style.overflow=this.previousHtmlOverflowT7d??'';
    this.previousBodyOverflowT7d=null;
    this.previousHtmlOverflowT7d=null;
  }

  private updateColonyInspectionCameraCOLVIS2():void{
    const index=this.colonyInspectionIndexCOLVIS2();
    const camera=this.camera;if(index===null||!camera)return;
    const entry=this.activeSurfaceSite39(index);
    if(!entry){this.exitColonyInspectionCOLVIS2();return;}
    this.scene?.updateMatrixWorld(true);
    if(this.colonyCameraModeN2()==='FREE' && this.colonyFreeEyeLocalN2){
      // El ojo y la dirección están definidos en el sistema LOCAL de la
      // colonia: acompañan exactamente la rotación del cuerpo, sin mover
      // astros ni alterar el reloj de 30 segundos de N1R5.
      entry.site.updateWorldMatrix(true,false);
      const orientation=entry.site.getWorldQuaternion(new THREE.Quaternion());
      const up=new THREE.Vector3(0,1,0).applyQuaternion(orientation).normalize();
      const forward=colsurfN2LocalForward(
        this.colonyFreeYawN2,this.colonyFreePitchN2).applyQuaternion(orientation);
      camera.position.copy(entry.site.localToWorld(this.colonyFreeEyeLocalN2.clone()));
      camera.up.copy(up);
      camera.lookAt(camera.position.clone().add(forward));
      const framing=colvis3ColonyOpticalFramingT7m(
        entry.footprintScene,entry.bodyRadiusScene,clamp(this.colonyInspectionZoomCOLVIS2,.32,COLVIS3_MAX_INSPECTION_ZOOM_T7E));
      if(framing){
        camera.zoom=this.colonyFreeZoomN2;
        camera.near=framing.framing.nearScene;
        camera.far=framing.framing.farScene;
        camera.updateProjectionMatrix();
      }
      this.colonySurfaceContextT7e?.updateFrame(camera,this.renderer?.domElement.height);
      return;
    }
    // HF1: an aerial eye is a physical orbit around the local ground, not
    // optical magnification around a blended body-centre target. Work in the
    // same local frame as the rendered ground and water, even on irregular moons.
    const context=this.colonySurfaceContextT7e;
    const anchor=this.surfaceNavAnchor39??this.surfaceObserverLocal39;
    const x=anchor?.x??0,z=anchor?.z??0;
    const key=[index,x,z,anchor?.y??0,entry.footprintScene,entry.bodyRadiusScene,
      this.colonyOrbitAzimuthT7n,this.colonyOrbitElevationT7n,this.colonyInspectionZoomCOLVIS2].join(':');
    if(this.aerialPoseCacheHF1?.site!==entry.site||this.aerialPoseCacheHF1.key!==key){
      const previous=this.aerialPoseCacheHF1;
      const reference=previous?.site===entry.site&&previous.anchorX===x&&previous.anchorZ===z?previous:null;
      const envelope=(previous?.site===entry.site?previous.envelope:undefined)??context?.aerialEnvelope39?.()??aerialEnvelopeFromMeshes39(entry.site,[this.activeSurfaceMesh39(index)],undefined,entry.bodyRadiusScene);
      const measured=reference?undefined:this.surfaceNavAnchor39?.y??context?.sampleGroundAt(x,z);
      const ground=measured!==null&&measured!==undefined&&Number.isFinite(measured)?measured:reference?reference.pose.target.y-entry.footprintScene*.12:envelope.upperAt(x,z,0);
      const target=reference?.pose.target??{x,y:ground+entry.footprintScene*.12,z};
      const pose=aerialPose39(target,entry.footprintScene,entry.bodyRadiusScene,this.colonyInspectionZoomCOLVIS2,
        this.colonyOrbitAzimuthT7n,this.colonyOrbitElevationT7n,envelope.upperAt,envelope.maximumY);
      // A single indexed sample per changed pose. It is independent of spin,
      // the astronomical clock and optical zoom. Use the actual host's radius
      // (not the radius of the parent planet when inspecting a moon).
      const radiusEarth=this.colonyInspectedMoonHF11R1?.radiusEarth??this.colonyInspectedPlanetHF11R1?.radiusEarth;
      const groundBelow=envelope.sampleAt?.(pose.eye.x,pose.eye.z)??null;
      this.aerialPoseCacheHF1={site:entry.site,key,pose,envelope,anchorX:x,anchorZ:z,
        heightRatio409HF1:aerialHeightRatio409HF1(pose.eye.y,groundBelow,entry.bodyRadiusScene)};
      this.aerialAltitudeLabelHF4i.set(formatAerialAltitudeHF4i(
        aerialAltitudeMetersHF4i(pose.eye.y,groundBelow,entry.bodyRadiusScene,radiusEarth??0)));
    }
    const pose=this.aerialPoseCacheHF1.pose;
    const target=entry.site.localToWorld(new THREE.Vector3(pose.target.x,pose.target.y,pose.target.z));
    const eye=entry.site.localToWorld(new THREE.Vector3(pose.eye.x,pose.eye.y,pose.eye.z));
    const framing=colvis3ColonyOpticalFramingT7m(entry.footprintScene,entry.bodyRadiusScene,1)?.framing;
    const normal=new THREE.Vector3(0,1,0).transformDirection(entry.site.matrixWorld);
    const worldClearance=aerialWorldClearance39(entry.site,pose.clearance);
    context?.setZoom(this.colonyInspectionZoomCOLVIS2);
    camera.up.copy(normal);
    camera.position.copy(eye);
    camera.lookAt(target);
    camera.zoom=aerialCameraZoom409HF1(camera.fov,camera.aspect,this.aerialPoseCacheHF1.heightRatio409HF1,
      aerialOpticalZoomHF4e(this.colonyInspectionZoomCOLVIS2));
    camera.near=aerialNear39(Math.max(framing?.nearScene??entry.footprintScene*.02,eye.distanceTo(target)*.001),worldClearance,camera.getEffectiveFOV(),camera.aspect);
    camera.far=Math.max(framing?.farScene??entry.bodyRadiusScene*3,eye.distanceTo(target)*2);
    camera.updateProjectionMatrix();
    // T7l: recalculate terrain coordinates in exactly the same camera frame
    // used to render the colony, including tiny or irregular host moons.
    this.colonySurfaceContextT7e?.updateFrame(camera,this.renderer?.domElement.height);
  }

  private readonly platformId =
    inject(
      PLATFORM_ID,
    );

  private renderer:
    THREE.WebGLRenderer | null =
      null;

  private scene:
    THREE.Scene | null =
      null;

  private camera:
    THREE.PerspectiveCamera | null =
      null;

  private root:
    THREE.Group | null =
      null;

  private animationFrameId:
    number | null =
      null;

  private resizeObserver:
    ResizeObserver | null =
      null;

  private gasvisPreviewHF3:{mesh:THREE.Mesh;atlas:GasvisProgressiveAtlasHF3}|null=null;
  private resources:
    { dispose(): void }[] =
      [];

  private localMoonBindings:
    LocalScientificMoonBinding[] =
      [];

  private localSpinBindings:
    LocalScientificSpinBinding[] =
      [];

  private infrastructureVisuals: Array<{visual:Vida38InfrastructureVisual386;radius:number;surfaceMesh:THREE.Mesh;geology?:Colsurf3Environment;planetaryOverlays?:readonly THREE.Object3D[];moon?:ScientificMoonPreviewVisual;planet?:ScientificPlanetPreviewVisual}> = [];

  private stellarLightBinding: SystemScenePlanetLightBindingV1 | null = null;
  private naturalRingPreviewRINGVIS1: {light:ReturnType<typeof bindPreviewNaturalRingRINGVIS1>;planet:ScientificPlanetPreviewVisual}|null=null;
  // Both orbital fiche types use the existing preview stellar sources in view
  // space, independent of the ground-mode horizon gate and material bindings.
  private readonly orbitalInfrastructureLightHF4hR3=createV2BodyLightBinding();

  /** Owned preview-only lighting; disposed/rebuilt when the inspected body changes. */
  private readonly previewSceneLights: THREE.Light[] = [];
  /** N2-HF2: preserva la intensidad original de las estrellas de la ficha. */
  private colonyStellarHorizonGateN2:ColsurfN2StellarHorizonGate|null=null;

  private orbitalSurfaceShadowVISCIV6n: OrbitalSurfaceShadowBindingVISCIV6n | null = null;

  private artificialSatelliteBindings:
    ScientificArtificialSatelliteBindingV1[] =
      [];

  private readonly artificialSatellitePlanetWorldPosition =
    new THREE.Vector3();

  private readonly artificialSatelliteCameraDirection =
    new THREE.Vector3();

  private readonly artificialSatelliteLightDirection =
    new THREE.Vector3();

  private localSimulationDay =
    0;

  private localSpinSimulationDay =
    0;

  private localOrbitEpochSimulationDay =
    0;

  private localDaysPerRealSecond =
    0;

  private lastAnimationTimestampMs:
    number | null =
      null;

  private cameraDistance =
    4;

  private pointerId:
    number | null =
      null;

  private pointerX =
    0;

  private pointerY =
    0;

  private pointerStartXT7c=0;
  private pointerStartYT7c=0;
  private pointerDraggedT7c=false;

  private readonly visibilityHandler =
    () => {
      if (
        document.visibilityState ===
          'hidden'
      ) {
        this.clearSurfaceNavigation39();
        this.stopAnimation();
        return;
      }

      this.startAnimation();
    };

  ngAfterViewInit():
    void {

    if (
      !isPlatformBrowser(
        this.platformId,
      )
    ) {
      this.renderState
        .set(
          'unavailable',
        );
      return;
    }

    try {
      const canvas =
        this.canvasRef
          .nativeElement;

      const context =
        canvas.getContext(
          'webgl2',
          {
            antialias:
              true,
            alpha:
              true,
            powerPreference:
              'high-performance',
          },
        );

      if (
        context ===
          null
      ) {
        this.renderState
          .set(
            'unavailable',
          );
        return;
      }

      this.renderer =
        new THREE.WebGLRenderer({
          canvas,
          context,
          antialias:
            true,
          alpha:
            true,
        });

      this.renderer
        .setClearColor(
          0x000000,
          0,
        );

      this.renderer
        .outputColorSpace =
        THREE.SRGBColorSpace;

      this.scene =
        new THREE.Scene();

      this.camera =
        new THREE.PerspectiveCamera(
          38,
          1,
          0.01,
          80,
        );

      this.addLighting();
      this.configureMotionPreference();
      this.rebuildScene();
      this.resize();

      this.resizeObserver =
        new ResizeObserver(
          () =>
            this.resize(),
        );

      this.resizeObserver
        .observe(
          canvas,
        );

      document
        .addEventListener(
          'visibilitychange',
          this.visibilityHandler,
        );

      this.renderState
        .set(
          'ready',
        );

      this.startAnimation();
    } catch {
      this.renderState
        .set(
          'error',
        );
    }
  }

  ngOnChanges(
    changes:
      SimpleChanges,
  ): void {

    if(changes['model']!==undefined)this.ficheNightModeHF4hR4.set(false);
    if (
      changes['model'] !==
        undefined &&
      this.renderer !==
        null
    ) {
      this.detachColonySurfaceContextT7e();
      this.colonyInspectionIndexCOLVIS2.set(null);
      this.colonyAnimationPausedN2.set(false);
      this.unlockBackgroundScrollT7d();
      this.contextEnabled
        .set(false);
      this.surfaceOrbitalVisible39.set(true);
      this.artificialSatellitesVisible
        .set(false);
      // Do not leave the previous planet's lights attached to a reused canvas.
      this.addLighting();
      this.rebuildScene();
    }else if(changes['colonyPlanetSkyHF14']!==undefined&&this.renderer!==null&&this.root&&
      (this.model.kind===ScientificBodyPreviewKind.PLANET||this.model.kind===ScientificBodyPreviewKind.MOON)){
      this.visualClock407=bindVisualSkyClock407(this.visualClock407,this.colonyPlanetSkyHF14??null);
      this.sharedClockFactor407.set(null);this.ficheSky407=null;
      if(this.visualClock407&&this.colonyInspectionIndexCOLVIS2()!==null){this.syncVisualClock407();this.setInspectionRate407();this.applyVisualDay407(this.visualClock407.read(performance.now()));}
    }
    if(changes['megaSnapshotHF5']!==undefined&&this.renderer!==null&&this.root)this.syncFicheMegaHF5();
  }

  ngOnDestroy():
    void {

    this.cancelSurfacePrewarmPERF1();this.surfaceOpenPERF1=null;
    this.stopAnimation();
    this.detachColonySurfaceContextT7e();
    this.unlockBackgroundScrollT7d();

    if (
      isPlatformBrowser(
        this.platformId,
      )
    ) {
      document
        .removeEventListener(
          'visibilitychange',
          this.visibilityHandler,
        );
    }

    this.resizeObserver
      ?.disconnect();

    this.disposeSceneResources();
    this.previewSceneLights.length = 0;

    this.renderer
      ?.dispose();

    this.renderer =
      null;
    this.scene =
      null;
    this.camera =
      null;
    this.root =
      null;
  }

  contextAvailable():
    boolean {

    if (
      this.model.kind ===
        ScientificBodyPreviewKind.PLANET
    ) {
      return this.model.moons.length >
        0;
    }

    if (
      this.model.kind ===
        ScientificBodyPreviewKind.MOON
    ) {
      return this.model.hostPlanet !==
        null;
    }

    return false;
  }

  contextActionLabel():
    string {

    if (
      this.model.kind ===
        ScientificBodyPreviewKind.PLANET
    ) {
      return this.contextEnabled()
        ? 'MOSTRAR SOLO PLANETA'
        : 'MOSTRAR LUNAS';
    }

    return this.contextEnabled()
      ? 'MOSTRAR SOLO LUNA'
      : 'MOSTRAR SISTEMA LOCAL';
  }

  orbitalInfrastructureDiagnosticVISCIV6e() {
    if (!this.orbitalInfrastructureDebug || this.model.kind !== ScientificBodyPreviewKind.PLANET) return null;
    const planet = this.model.primary;
    const manifest = buildSystemSceneOrbitalInfrastructureManifestVISCIV6e(
      planet.surfaceVisualVariantUint32, planet.nightCivilizationTier ?? null, 1,
    );
    return Object.freeze({
      tier: manifest.tier ?? 'SIN TIER VISUAL',
      satellites: manifest.satelliteCount,
      stations: manifest.stationCount,
      rings: manifest.ringCount,
    });
  }

  artificialSatellitesAvailable():
    boolean {
    return this.model.kind === ScientificBodyPreviewKind.PLANET && supportsSystemSceneArtificialSatellitesV1(
      this.model.primary.nightCivilizationTier ?? null,
    );
  }

  artificialSatellitesActionLabel():
    string {
    const veryAdvanced = this.model.kind === ScientificBodyPreviewKind.PLANET &&
      this.model.primary.nightCivilizationTier === 'VERY_ADVANCED';
    if (veryAdvanced) return this.artificialSatellitesVisible()
      ? 'OCULTAR INFRAESTRUCTURA ORBITAL'
      : 'MOSTRAR INFRAESTRUCTURA ORBITAL';
    return this.artificialSatellitesVisible()
      ? 'OCULTAR SATÉLITES'
      : 'MOSTRAR SATÉLITES';
  }

  toggleArtificialSatellites():
    void {

    if (
      !this.artificialSatellitesAvailable()
    ) {
      return;
    }

    this.artificialSatellitesVisible.update(
      value => !value,
    );
    this.applyArtificialSatelliteVisibility();
  }

  toggleContext():
    void {

    if (
      !this.contextAvailable()
    ) {
      return;
    }

    this.contextEnabled
      .update(
        value =>
          !value,
      );

    this.colonyInspectionIndexCOLVIS2.set(null);
    this.colonyAnimationPausedN2.set(false);
    this.rebuildScene();
  }

  toggleAutoRotate():
    void {

    this.autoRotate
      .update(
        value =>
          !value,
      );
  }

  resetView():
    void {

    if(this.colonyInspectionIndexCOLVIS2()!==null){
      this.clearSurfaceNavigation39();this.surfaceNavAnchor39=null;
      this.resetColonyStarFocusN2();
      this.colonyOrbitAzimuthT7n=0;
      this.colonyOrbitElevationT7n=AERIAL_ELEVATION_DEFAULT_39;
      this.colonyCameraModeN2.set('ORBIT');
      this.colonyFreeEyeLocalN2=null;
      this.colonyFreeZoomN2=1;
      this.chooseColonyInspectionViewCOLSURF3('COLONY');
      return;
    }

    if (
      this.root ===
        null
    ) {
      return;
    }

    this.root
      .rotation
      .set(-0.14, 0.42, 0);

    this.fitCurrentModelCamera();
  }

  /** Navigation is only available in a real loaded local inspection. No
   * dependence on civilization, host type, clock or selection markers. */
  private navigationExtent39():number{
    const extent=this.colonySurfaceContextT7e?.navigationExtent39??0;
    return Number.isFinite(extent)&&extent>0&&this.colonyInspectionIndexCOLVIS2()!==null?extent:0;
  }
  private clearSurfaceNavigation39():void{
    this.surfaceNavKeys39?.clear();this.surfaceNavShift39=false;
    const canvas=this.canvasRef?.nativeElement;
    // Also release the orbital drag on blur, visibility change and teardown.
    const pointer=this.pointerId;this.pointerId=null;
    if(pointer!=null&&canvas?.hasPointerCapture?.(pointer))canvas.releasePointerCapture(pointer);
    this.surfaceNavPan39=false;
    for(const id of this.surfaceNavTouches39?.keys()??[]){
      if(canvas?.hasPointerCapture?.(id))canvas.releasePointerCapture(id);
    }
    this.surfaceNavTouches39?.clear();this.surfaceNavMultiTouch39=false;
  }
  onSurfaceNavigationBlur39():void{this.clearSurfaceNavigation39();}
  @HostListener('window:blur')
  onSurfaceNavigationWindowBlur39():void{this.clearSurfaceNavigation39();}
  onSurfaceNavigationKeyUp39(event:KeyboardEvent):void{
    this.surfaceNavKeys39?.delete(event.key.length===1?event.key.toLowerCase():event.key);
    this.surfaceNavShift39=event.shiftKey;
  }
  private restoreSurfaceNavigationSupport39(index:number):void{
    const anchor=this.surfaceNavAnchor39,context=this.colonySurfaceContextT7e,entry=this.activeSurfaceSite39(index);
    if(!anchor||!context||!entry)return;
    const extent=context.navigationExtent39??0;
    const ground=Math.hypot(anchor.x,anchor.z)<=extent?context.sampleGroundAt(anchor.x,anchor.z):null;
    if(ground===null||!Number.isFinite(ground)){
      this.surfaceNavAnchor39=null;this.colonyFreeEyeLocalN2=null;this.colonyCameraModeN2.set('ORBIT');return;
    }
    anchor.y=ground;
    if(this.colonyCameraModeN2()==='FREE'&&this.colonyFreeEyeLocalN2){
      const eye=this.colonyFreeEyeLocalN2,eyeGround=Math.hypot(eye.x,eye.z)<=extent?context.sampleGroundAt(eye.x,eye.z):null;
      const height=eyeGround===null?null:colsurfN2SafeEyeHeight(eyeGround,entry.footprintScene);
      if(height===null){this.colonyFreeEyeLocalN2=null;this.colonyCameraModeN2.set('ORBIT');}
      else eye.y=height;
    }
  }
  private surfaceNavigationState39(){
    const extent=this.navigationExtent39(),index=this.colonyInspectionIndexCOLVIS2(),context=this.colonySurfaceContextT7e;
    if(!extent||index===null||!context)return null;
    const entry=this.activeSurfaceSite39(index);if(!entry)return null;
    const free=this.colonyCameraModeN2()==='FREE';
    const pose=this.aerialPoseCacheHF1?.site===entry.site?this.aerialPoseCacheHF1.pose:null;
    const start=free?this.colonyFreeEyeLocalN2:(this.surfaceNavAnchor39??this.surfaceObserverLocal39??pose?.target);
    const eye=free?this.colonyFreeEyeLocalN2:pose?.eye;
    if(!start||!eye)return null;
    const envelope=this.aerialPoseCacheHF1?.site===entry.site?this.aerialPoseCacheHF1.envelope:context.aerialEnvelope39?.();
    const sample=(x:number,z:number)=>envelope?.sampleAt?envelope.sampleAt(x,z):context.sampleGroundAt(x,z);
    const ground=sample(eye.x,eye.z);
    const altitude=ground===null||!Number.isFinite(ground)?(free?entry.footprintScene*1.85:pose?.distance??entry.footprintScene):Math.max(0,eye.y-ground);
    return {extent,entry,free,start,envelope,sample,altitude};
  }
  private applySurfaceNavigation39(state:NonNullable<ReturnType<ScientificBodyPreview['surfaceNavigationState39']>>,right:number,forward:number):boolean{
    if(!right&&!forward)return false;
    const {entry,extent,free,start,envelope,sample}=state;
    const delta=navDelta39(free?this.colonyFreeYawN2:this.colonyOrbitAzimuthT7n,free,right,forward);
    const point=navBound39(start,delta,navLimit39(extent,entry.footprintScene));
    if(!point||Math.hypot(point.x-start.x,point.z-start.z)<entry.footprintScene*1e-7)return false;
    const ground=sample(point.x,point.z);if(ground===null||!Number.isFinite(ground))return false;
    if(free){
      const y=navSafeEye39(point.x,point.z,entry.footprintScene,()=>ground,(x,z,p)=>envelope?.upperAt(x,z,p)??ground);
      if(y===null)return false;
      this.colonyFreeEyeLocalN2=new THREE.Vector3(point.x,y,point.z);
      this.cancelColonyMoonTrackingN2();this.colonyStarFollowingN2.set(false);this.colonyStarAimIndexN2=null;
    }
    this.surfaceNavAnchor39=new THREE.Vector3(point.x,ground,point.z);
    return true;
  }
  private tickSurfaceNavigation39(seconds:number):void{
    if(!this.surfaceNavKeys39?.size)return;
    const axes=navKeyAxes39(this.surfaceNavKeys39);if(!axes.right&&!axes.forward)return;
    const state=this.surfaceNavigationState39();if(!state)return;
    const distance=navSpeed39(state.altitude,state.entry.footprintScene,state.extent,this.surfaceNavShift39)*Math.max(0,Math.min(.1,seconds));
    this.applySurfaceNavigation39(state,axes.right*distance,axes.forward*distance);
  }
  private panSurfaceNavigation39(dx:number,dy:number,fast=false,update=true):boolean{
    const state=this.surfaceNavigationState39(),camera=this.camera;if(!state||!camera)return false;
    const pixel=navPixels39(state.altitude,state.entry.footprintScene,this.canvasRef.nativeElement.clientHeight,camera.getEffectiveFOV())*(fast?3:1);
    const moved=this.applySurfaceNavigation39(state,-dx*pixel,dy*pixel);
    if(moved&&update)this.updateColonyInspectionCameraCOLVIS2();
    return moved;
  }
  private rotateSurfaceNavigation39(dx:number,dy:number):void{
    if(this.colonyCameraModeN2()==='FREE'){
      this.cancelColonyMoonTrackingN2();this.colonyStarFollowingN2.set(false);this.colonyStarAimIndexN2=null;
      this.colonyStarFeedbackN2.set('Seguimiento detenido por movimiento manual.');
      this.colonyFreeYawN2=colsurfN2WrapYaw(this.colonyFreeYawN2+dx*.008);
      this.colonyFreePitchN2=colsurfN2ClampPitch(this.colonyFreePitchN2-dy*.006);
    }else{
      this.colonyOrbitAzimuthT7n+=dx*.008;
      this.colonyOrbitElevationT7n=aerialElevation39(this.colonyOrbitElevationT7n+dy*.006);
    }
    this.updateColonyInspectionCameraCOLVIS2();
  }
  private moveSurfaceTouch39(event:PointerEvent):void{
    const old=this.surfaceNavTouches39.get(event.pointerId);if(!old)return;
    const before=[...this.surfaceNavTouches39.values()];
    this.surfaceNavTouches39.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(this.surfaceNavTouches39.size===2){
      const gesture=navTouchDelta39(before,[...this.surfaceNavTouches39.values()]);if(!gesture)return;
      const moved=this.panSurfaceNavigation39(gesture.dx,gesture.dy,false,false);
      if(gesture.pinch!==1){
        if(this.colonyCameraModeN2()==='FREE')this.colonyFreeZoomN2=clamp(this.colonyFreeZoomN2*gesture.pinch,.6,5);
        else this.colonyInspectionZoomCOLVIS2=aerialZoom39(this.colonyInspectionZoomCOLVIS2/gesture.pinch);
      }
      if(moved||gesture.pinch!==1)this.updateColonyInspectionCameraCOLVIS2();
    }else if(!this.surfaceNavMultiTouch39)this.rotateSurfaceNavigation39(event.clientX-old.x,event.clientY-old.y);
  }

  onPointerDown(
    event:
      PointerEvent,
  ): void {

    if (
      this.root ===
        null
    ) {
      return;
    }

    if(this.navigationExtent39()){
      if(event.pointerType==='touch'){
        if(this.surfaceNavTouches39.size<2){
          this.canvasRef.nativeElement.focus({preventScroll:true});
          this.surfaceNavTouches39.set(event.pointerId,{x:event.clientX,y:event.clientY});
          this.surfaceNavMultiTouch39=this.surfaceNavTouches39.size===2||this.surfaceNavMultiTouch39;
          this.canvasRef.nativeElement.setPointerCapture(event.pointerId);
        }
        return;
      }
      this.surfaceNavPan39=event.ctrlKey&&event.button===0;
      this.canvasRef.nativeElement.focus({preventScroll:true});
    }
    if(this.colonyInspectionIndexCOLVIS2()===null&&this.isPlanetaryFiche4013HF5()){
      // A second finger/button must not steal an active orbital drag.
      if(this.pointerId!=null||event.button!==0)return;
      this.canvasRef.nativeElement.focus({preventScroll:true});
    }
    this.pointerId =
      event.pointerId;
    this.pointerX =
      event.clientX;
    this.pointerY =
      event.clientY;
    this.pointerStartXT7c=event.clientX;
    this.pointerStartYT7c=event.clientY;
    this.pointerDraggedT7c=false;

    this.canvasRef
      .nativeElement
      .setPointerCapture(
        event.pointerId,
      );
  }

  onPointerMove(
    event:
      PointerEvent,
  ): void {
    if(this.surfaceNavTouches39?.has(event.pointerId)){this.moveSurfaceTouch39(event);return;}

    if (
      this.pointerId !==
        event.pointerId ||
      this.root ===
        null
    ) {
      return;
    }

    const deltaX =
      event.clientX -
      this.pointerX;
    const deltaY =
      event.clientY -
      this.pointerY;

    this.pointerX =
      event.clientX;
    this.pointerY =
      event.clientY;
    if(Math.hypot(event.clientX-this.pointerStartXT7c,
      event.clientY-this.pointerStartYT7c)>7)this.pointerDraggedT7c=true;

    if(this.colonyInspectionIndexCOLVIS2()!==null){
      if(this.navigationExtent39()&&(this.surfaceNavPan39||(event.ctrlKey&&(event.buttons&1)!==0))){
        this.panSurfaceNavigation39(deltaX,deltaY,event.shiftKey);return;
      }
      this.rotateSurfaceNavigation39(deltaX,deltaY);
      return;
    }

    if(this.isPlanetaryFiche4013HF5()){
      this.rotatePlanetaryFiche4013HF5(deltaX*FICHE_ROTATION_PER_PIXEL4013HF5,deltaY*FICHE_ROTATION_PER_PIXEL4013HF5);
      return;
    }
    // Minor-body framing and rotation retain their historical contract.
    this.root.rotation.y+=deltaX*.008;
    this.root.rotation.x=clamp(this.root.rotation.x+deltaY*.006,-1.15,1.15);
  }

  private isPlanetaryFiche4013HF5():boolean{
    return this.model.kind===ScientificBodyPreviewKind.PLANET||this.model.kind===ScientificBodyPreviewKind.MOON;
  }

  private rotatePlanetaryFiche4013HF5(dx:number,dy:number):void{
    if(!this.root||!this.camera)return;
    const q=rotateFiche4013HF5(this.root.quaternion,this.camera.quaternion,dx,dy);
    this.root.quaternion.set(q.x,q.y,q.z,q.w);
  }

  onPointerUp(
    event:
      PointerEvent,
  ): void {
    if(this.surfaceNavTouches39?.delete(event.pointerId)){
      const canvas=this.canvasRef.nativeElement;if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
      if(!this.surfaceNavTouches39.size)this.surfaceNavMultiTouch39=false;
      return;
    }
    if (
      this.pointerId !==
        event.pointerId
    ) {
      return;
    }

    this.pointerId =
      null;
    this.surfaceNavPan39=false;

    if (
      this.canvasRef
        .nativeElement
        .hasPointerCapture(
          event.pointerId,
        )
    ) {
      this.canvasRef
        .nativeElement
        .releasePointerCapture(
          event.pointerId,
        );
    }
    if(event.type==='pointerup'&&!this.pointerDraggedT7c&&this.colonyInspectionIndexCOLVIS2()!==null&&Math.hypot(event.clientX-this.pointerStartXT7c,event.clientY-this.pointerStartYT7c)<=7)this.pickSky4010(event.clientX,event.clientY);
    if(event.type==='pointerup'&&!this.pointerDraggedT7c &&
       Math.hypot(event.clientX-this.pointerStartXT7c,event.clientY-this.pointerStartYT7c)<=7 &&
       this.colonyInspectionIndexCOLVIS2()===null){
      if(this.surfacePickMode39())this.pickSurface39(event.clientX,event.clientY);
      else this.pickVerifiedColonyT7c(event.clientX,event.clientY,
        Math.hypot(event.clientX-this.pointerStartXT7c,event.clientY-this.pointerStartYT7c));
    }
  }

  /** Proyección y prueba de hemisferio: un marcador detrás del planeta NO
   * se selecciona por tener las mismas coordenadas de pantalla. */
  private pickVerifiedColonyT7c(clientX:number,clientY:number,pointerTravel:number):void {
    const found=this.findColonyAtPointer39(clientX,clientY,pointerTravel,false);
    if(found!==null)this.inspectColonyCOLVIS2(found);
  }
  private findColonyAtPointer39(clientX:number,clientY:number,pointerTravel:number,primaryOnly:boolean):number|null {
    const camera=this.camera,scene=this.scene;
    if(!camera||!scene)return null;
    const rect=this.canvasRef.nativeElement.getBoundingClientRect();
    if(rect.width<=0||rect.height<=0)return null;
    scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
    const cameraPosition=camera.getWorldPosition(new THREE.Vector3());
    let closest=24,found:number|null=null,index=0;
    for(const {visual,surfaceMesh} of this.infrastructureVisuals){
      if(primaryOnly&&surfaceMesh!==this.surfaceMesh39){index+=visual.colonialSitesCOLVIS2.length;continue;}
      const centre=visual.group.getWorldPosition(new THREE.Vector3());
      for(const {site,bodyRadiusScene} of visual.colonialSitesCOLVIS2){
        const position=site.getWorldPosition(new THREE.Vector3());
        const outward=position.clone().sub(centre);
        const visible=outward.dot(cameraPosition.clone().sub(position))>-(bodyRadiusScene*bodyRadiusScene*.008);
        const projected=position.clone().project(camera);
        const x=rect.left+(projected.x+1)*rect.width*.5;
        const y=rect.top+(1-projected.y)*rect.height*.5;
        const distance=Math.hypot(clientX-x,clientY-y);
        // The free exploration path can also select the inside of a rendered
        // locator ring at high zoom. This radius is optical, not a physical
        // settlement footprint. The original colonial click contract is intact.
        let opticalRadius=23;
        if(primaryOnly){
          const marker=site.children.find(child=>child.name==='COLVIS.2 confirmed colony location indicator (NOT physical infrastructure)');
          if(marker){
            marker.updateWorldMatrix(true,false);
            const markerCentre=marker.getWorldPosition(new THREE.Vector3()).project(camera);
            for(const tangent of [new THREE.Vector3(1.1,0,0),new THREE.Vector3(0,0,1.1)]){
              const edge=marker.localToWorld(tangent).project(camera);
              opticalRadius=Math.max(opticalRadius,Math.hypot((edge.x-markerCentre.x)*rect.width*.5,(edge.y-markerCentre.y)*rect.height*.5)+2);
            }
          }
        }
        const normalizedDistance=distance/opticalRadius*23;
        if(projected.z>=-1 && projected.z<=1 && normalizedDistance<closest &&
          colvis3IsColonyClickT7c(pointerTravel,normalizedDistance,visible)){
          closest=normalizedDistance;found=index;
        }
        index++;
      }
    }
    return found;
  }

  onWheel(
    event:
      WheelEvent,
  ): void {

    event.preventDefault();
    if(this.colonyInspectionIndexCOLVIS2()!==null){
      if(this.colonyCameraModeN2()==='FREE'){
        this.colonyFreeZoomN2=clamp(
          this.colonyFreeZoomN2*(event.deltaY>0?.9:1.1),.6,5);
        this.updateColonyInspectionCameraCOLVIS2();return;
      }
      this.colonyInspectionZoomCOLVIS2=aerialZoom39(this.colonyInspectionZoomCOLVIS2*(event.deltaY>0?1.18:1/1.18));
      this.updateColonyInspectionCameraCOLVIS2();return;
    }

    if(!Number.isFinite(event.deltaY)||event.deltaY===0)return;
    if(this.isPlanetaryFiche4013HF5()){
      this.zoomOrbitalCamera407HF2(ficheWheelFactor4013HF5(event.deltaY,event.deltaMode));
      return;
    }
    this.zoomOrbitalCamera407HF2(event.deltaY>0?1.10:0.91);
  }

  /** Zoom orbital de planetas y lunas, con o sin selector geográfico:
   * conserva el eje óptico actual. El encuadre diurno T7s solo se calcula
   * al ajustar/restablecer la vista, no al acercarse a una cara elegida. */
  private zoomOrbitalCamera407HF2(factor:number):void{
    const previous=this.cameraDistance;
    const mega=this.ficheMegaHF5,camera=this.camera;
    const megaLimit=mega&&camera?mega.extent*Math.sqrt(1+1/Math.max(.0001,(Math.tan(camera.fov*Math.PI/360)*Math.min(1,camera.aspect))**2))*1.05:0;
    this.cameraDistance=clamp(previous*factor,MIN_CAMERA_DISTANCE,Math.max(MAX_CAMERA_DISTANCE,previous,Number.isFinite(megaLimit)?megaLimit:0));
    if(mega&&camera&&camera.far<this.cameraDistance+mega.extent*2){camera.far=this.cameraDistance+mega.extent*2;camera.updateProjectionMatrix();}
    const preserveDirection=this.surfacePickMode39()||
      this.model.kind===ScientificBodyPreviewKind.PLANET||
      this.model.kind===ScientificBodyPreviewKind.MOON;
    if(preserveDirection&&this.camera&&previous>0){
      // El visor orbital apunta al origen. Escalar su posición conserva el
      // eje óptico, el quaternion y el vector up, incluso con luz dinámica.
      if(this.cameraDistance!==previous){
        this.camera.position.multiplyScalar(this.cameraDistance/previous);
        this.camera.updateMatrixWorld(true);
      }
      return;
    }
    this.applyCameraDistance();
  }

  onKeyDown(
    event:
      KeyboardEvent,
  ): void {

    if (
      this.root ===
        null
    ) {
      return;
    }

    const navKey=event.key.length===1?event.key.toLowerCase():event.key;
    if(this.navigationExtent39()&&!event.altKey&&!event.metaKey&&(!event.ctrlKey||navKey.startsWith('Arrow'))){
      if(navKey==='Shift'){this.surfaceNavShift39=true;return;}
      if(['w','a','s','d','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(navKey)){
        this.surfaceNavKeys39.add(navKey);this.surfaceNavShift39=event.shiftKey;
        event.preventDefault();return;
      }
    }
    if(this.colonyInspectionIndexCOLVIS2()!==null &&
       ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)){
      if(this.colonyCameraModeN2()==='FREE'){
        this.cancelColonyMoonTrackingN2();
        this.colonyStarFollowingN2.set(false);
        this.colonyStarAimIndexN2=null;
        this.colonyStarFeedbackN2.set('Seguimiento detenido por movimiento manual.');
        if(event.key==='ArrowLeft')this.colonyFreeYawN2=colsurfN2WrapYaw(this.colonyFreeYawN2-.10);
        if(event.key==='ArrowRight')this.colonyFreeYawN2=colsurfN2WrapYaw(this.colonyFreeYawN2+.10);
        if(event.key==='ArrowUp')this.colonyFreePitchN2=colsurfN2ClampPitch(this.colonyFreePitchN2+.08);
        if(event.key==='ArrowDown')this.colonyFreePitchN2=colsurfN2ClampPitch(this.colonyFreePitchN2-.08);
        this.updateColonyInspectionCameraCOLVIS2();
        event.preventDefault();return;
      }
      if(event.key==='ArrowLeft')this.colonyOrbitAzimuthT7n-=.10;
      if(event.key==='ArrowRight')this.colonyOrbitAzimuthT7n+=.10;
      if(event.key==='ArrowUp')this.colonyOrbitElevationT7n=aerialElevation39(this.colonyOrbitElevationT7n-.08);
      if(event.key==='ArrowDown')this.colonyOrbitElevationT7n=aerialElevation39(this.colonyOrbitElevationT7n+.08);
      this.updateColonyInspectionCameraCOLVIS2();
      event.preventDefault();return;
    }

    if(this.colonyInspectionIndexCOLVIS2()===null&&this.isPlanetaryFiche4013HF5()){
      const step=.10;
      switch(event.key){
        case 'ArrowLeft':this.rotatePlanetaryFiche4013HF5(-step,0);event.preventDefault();return;
        case 'ArrowRight':this.rotatePlanetaryFiche4013HF5(step,0);event.preventDefault();return;
        case 'ArrowUp':this.rotatePlanetaryFiche4013HF5(0,-step);event.preventDefault();return;
        case 'ArrowDown':this.rotatePlanetaryFiche4013HF5(0,step);event.preventDefault();return;
      }
    }

    switch (
      event.key
    ) {
      case 'ArrowLeft':
        this.root.rotation.y -=
          0.10;
        break;

      case 'ArrowRight':
        this.root.rotation.y +=
          0.10;
        break;

      case 'ArrowUp':
        this.root.rotation.x =
          clamp(
            this.root.rotation.x -
              0.08,
            -1.15,
            1.15,
          );
        break;

      case 'ArrowDown':
        this.root.rotation.x =
          clamp(
            this.root.rotation.x +
              0.08,
            -1.15,
            1.15,
          );
        break;

      case '+':
      case '=':
        if(this.colonyInspectionIndexCOLVIS2()!==null && this.colonyCameraModeN2()==='FREE'){
          this.colonyFreeZoomN2=clamp(this.colonyFreeZoomN2*1.10,.6,5);
          this.updateColonyInspectionCameraCOLVIS2();break;
        }
        if(this.colonyInspectionIndexCOLVIS2()!==null){
          this.colonyInspectionZoomCOLVIS2=aerialZoom39(this.colonyInspectionZoomCOLVIS2/1.18);
          this.updateColonyInspectionCameraCOLVIS2();break;
        }
        this.zoomOrbitalCamera407HF2(this.isPlanetaryFiche4013HF5()?1/FICHE_ZOOM_STEP4013HF5:0.91);
        break;

      case '-':
      case '_':
        if(this.colonyInspectionIndexCOLVIS2()!==null && this.colonyCameraModeN2()==='FREE'){
          this.colonyFreeZoomN2=clamp(this.colonyFreeZoomN2*.90,.6,5);
          this.updateColonyInspectionCameraCOLVIS2();break;
        }
        if(this.colonyInspectionIndexCOLVIS2()!==null){
          this.colonyInspectionZoomCOLVIS2=aerialZoom39(this.colonyInspectionZoomCOLVIS2*1.18);
          this.updateColonyInspectionCameraCOLVIS2();break;
        }
        this.zoomOrbitalCamera407HF2(this.isPlanetaryFiche4013HF5()?FICHE_ZOOM_STEP4013HF5:1.10);
        break;

      case 'Home':
        this.resetView();
        break;

      default:
        return;
    }

    event.preventDefault();
  }

  private configureMotionPreference():
    void {

    const reduced =
      window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      );

    if (
      reduced.matches
    ) {
      this.autoRotate
        .set(false);
    }
  }

  private ficheSky407:{snapshot:SystemSceneSnapshot;model:ScientificBodyPreviewModel;day:number;quaternion:THREE.Quaternion;sources:ReturnType<typeof viscorbPreviewStellarSourcesV1>}|null=null;
  private previewStellarSources():ReturnType<typeof viscorbPreviewStellarSourcesV1> {
    const base=viscorbPreviewStellarSourcesV1(this.model),snapshot=this.colonyPlanetSkyHF14;
    if(!base||!this.visualClock407||!snapshot||!this.root||this.colonyInspectionIndexCOLVIS2()!==null)return base;
    const planet=this.model.kind===ScientificBodyPreviewKind.PLANET?this.model.primary:this.model.kind===ScientificBodyPreviewKind.MOON?this.model.hostPlanet:null;
    if(!planet)return base;
    const quaternion=this.root.getWorldQuaternion(new THREE.Quaternion()),cached=this.ficheSky407;
    if(cached?.snapshot===snapshot&&cached.model===this.model&&cached.day===this.localSimulationDay&&cached.quaternion.equals(quaternion))return cached.sources;
    const host=[...snapshot.planets,...(snapshot.pulsarPlanetVisuals??[])].find(p=>p.id===planet.planetId);
    if(!host)return base;
    let stars:readonly StellarSkyPoint402[]=[];
    projectColsurfPlanetsHF14({...snapshot,planets:[host],pulsarPlanetVisuals:[]},host.id,this.localSimulationDay,base,{x:0,y:0,z:0},
      s=>{stars=s;},{referenceDay:this.localOrbitEpochSimulationDay,physical407:true,orientation407:this.orientation407(),starsOnly407:true});
    const sources=skyDynamicSources403(base,stars,snapshot.stars.length,true);
    this.ficheSky407={snapshot,model:this.model,day:this.localSimulationDay,quaternion,sources};return sources;
  }

  private addLighting():
    void {

    if (this.scene === null) return;
    this.colonyStellarHorizonGateN2?.update(null);
    this.colonyStellarHorizonGateN2=null;
    for (const light of this.previewSceneLights) this.scene.remove(light);
    this.previewSceneLights.length = 0;

    const sources = viscorbPreviewStellarSourcesV1(this.model);
    const compactField = sources?.some(source => source.compactFieldORBVIS3) ?? false;

    const ambient = new THREE.HemisphereLight(
      0xbcd9f3,
      0x111318,
      compactField ? 0.18 : sources?.length ? 0.28 : 1.10,
    );
    this.scene.add(ambient);
    this.previewSceneLights.push(ambient);

    if (sources && sources.length > 0) {
      for (const source of sources) {
        const stellar = new THREE.DirectionalLight(
          compactField ? (source.sourceStarColorHex ?? '#ffffff') : 0xffffff,
          (compactField ? 3.2 : 2.35) * source.weight01);
        stellar.position.set(source.x * 5, source.y * 5, source.z * 5);
        this.scene.add(stellar);
        this.previewSceneLights.push(stellar);
      }
      this.colonyStellarHorizonGateN2=colsurfN2CreateStellarHorizonGate(
        this.previewSceneLights,sources);
      return;
    }

    const key = new THREE.DirectionalLight(0xffffff, 2.15);
    key.position.set(4.5, 3.0, 5.0);
    const rim = new THREE.DirectionalLight(0x78cfff, 0.75);
    rim.position.set(-4.0, 1.0, -3.0);
    this.scene.add(key, rim);
    this.previewSceneLights.push(key, rim);
    this.colonyStellarHorizonGateN2=colsurfN2CreateStellarHorizonGate(
      this.previewSceneLights,[]);
  }

  private rebuildScene():
    void {

    if (
      this.scene ===
        null
    ) {
      return;
    }

    // Restore the body-scale camera after any COLVIS.2 close inspection.
    // Model/context switches must never inherit microscopic near/far planes.
    this.detachColonySurfaceContextT7e();
    this.colonyInspectionIndexCOLVIS2.set(null);
    this.colonyAnimationPausedN2.set(false);
    this.unlockBackgroundScrollT7d();
    if(this.camera){this.camera.up.set(0,1,0);this.camera.zoom=1;this.camera.near=.01;this.camera.far=80;this.camera.updateProjectionMatrix();}
    this.disposeSceneResources();

    if (
      this.root !==
        null
    ) {
      this.scene
        .remove(
          this.root,
        );
    }

    const root =
      new THREE.Group();
    root.name =
      'GENESIS scientific body preview';
    // 38.8: trace the *already authorized* model; never reinterpret science.
    const visualKind388: GenesisVisualSubjectKind388 =
      this.model.kind === ScientificBodyPreviewKind.PLANET ? 'PLANET' :
      this.model.kind === ScientificBodyPreviewKind.MOON ? 'MOON' :
      this.model.kind === ScientificBodyPreviewKind.ASTEROID ? 'ASTEROID' :
      this.model.kind === ScientificBodyPreviewKind.COMET ? 'COMET' :
      this.model.kind === ScientificBodyPreviewKind.TRANS_NEPTUNIAN_OBJECT
        ? 'TRANS_NEPTUNIAN_OBJECT' : 'CAPTURED_EXTRASOLAR_OBJECT';
    root.userData['genesisVisualTrace38_8'] = genesisVisualTrace388(
      visualKind388, this.model.accessibleLabel,
    );
    root.rotation
      .set(
        -0.14,
        0.42,
        0,
      );

    this.root =
      root;
    this.scene
      .add(
        root,
      );

    this.localSimulationDay =
      this.model.kind ===
          ScientificBodyPreviewKind.PLANET ||
        this.model.kind ===
          ScientificBodyPreviewKind.MOON
        ? this.model.epochSimulationDay
        : 0;

    this.localOrbitEpochSimulationDay =
      this.localSimulationDay;
    this.visualClock407=bindVisualSkyClock407(this.visualClock407,this.colonyPlanetSkyHF14&&(this.model.kind===ScientificBodyPreviewKind.PLANET||this.model.kind===ScientificBodyPreviewKind.MOON)
      ?this.colonyPlanetSkyHF14:null);
    this.sharedClockFactor407.set(null);

    this.localSpinSimulationDay =
      this.localSimulationDay;

    if (
      this.model.kind ===
        ScientificBodyPreviewKind.PLANET
    ) {
      if (
        this.contextEnabled() &&
        this.model.moons.length >
          0
      ) {
        this.buildPlanetaryContext(
          this.model.primary,
          this.model.moons,
          null,
        );
      } else {
        this.addPlanet(
          this.model.primary,
          1,
          new THREE.Vector3(),
        );
      }
    } else if (
      this.model.kind ===
        ScientificBodyPreviewKind.MOON
    ) {
      if (
        this.contextEnabled() &&
        this.model.hostPlanet !==
          null
      ) {
        this.buildPlanetaryContext(
          this.model.hostPlanet,
          this.model.moons,
          this.model.primary.moonOrdinal,
        );
      } else {
        this.localDaysPerRealSecond=1;
        this.addMoon(
          this.model.primary,
          1,
          new THREE.Vector3(),
          false,
        );
      }
    } else if (
      this.model.kind ===
        ScientificBodyPreviewKind.ASTEROID
    ) {
      this.addMinorBodyInspectionFill();
      this.addAsteroid(
        this.model.primary,
      );
    } else if (
      this.model.kind ===
        ScientificBodyPreviewKind.COMET
    ) {
      this.addMinorBodyInspectionFill();
      this.addComet(
        this.model.primary,
        this.model.activity,
      );
    } else {
      this.addMinorBodyInspectionFill();
      this.addTransNeptunianObject(
        this.model.primary,
      );
    }

    this.fitCurrentModelCamera();
    this.syncFicheMegaHF5();
  }

  private buildPlanetaryContext(
    planet:
      ScientificPlanetPreviewVisual,

    moons:
      readonly ScientificMoonPreviewVisual[],

    selectedMoonOrdinal:
      number | null,
  ): void {

    if (
      moons.length ===
        0
    ) {
      this.addPlanet(
        planet,
        1,
        new THREE.Vector3(),
      );
      return;
    }

    const localLayout = viscorbLocalOrbitLayoutV1(
      moons.map(moon => ({
        periapsisPlanetRadii: moon.orbit.periapsisPlanetRadii,
        apoapsisPlanetRadii: moon.orbit.apoapsisPlanetRadii,
        radiusEarth: moon.radiusEarth,
      })),
      planet.ring?.outerRadiusPlanetRadii ?? 1,
      lunarvisSolidHostRadius(planet.surfaceStyle,planet.giantAtmosphere,planet.radiusEarth),
    );
    if (localLayout === null) return;

    const localScenePerPlanetRadius = localLayout.scenePerPlanetRadius;
    this.addPlanet(planet, localLayout.planetRadius, new THREE.Vector3());

    // MOONCAD.3: cada luna conserva su propia cadencia orbital lenta.
    this.localDaysPerRealSecond = 1;
    const moonAxes = moons.map(moon => moon.orbit.semiMajorAxisPlanetRadii);

    for (
      const moon
      of moons
    ) {
      const motion =
        localScientificMoonMotion(
          moon,
          localScenePerPlanetRadius,
        );

      this.addOrbitGuide(
        motion,
      );

      const initialPosition =
        SystemOrbitalMotionEngine
          .positionAtSimulationDay(
            motion,
            this.localSimulationDay,
          );

      const moonRadius = viscorbPresentedMoonRadiusV1(
        localLayout,
        moon.radiusEarth,
      );

      const runtime =
        this.addMoon(
          moon,
          moonRadius,
          new THREE.Vector3(
            initialPosition.xAu,
            initialPosition.yAu,
            initialPosition.zAu,
          ),
          scientificBodyPreviewMoonSelectionHaloV1(
            selectedMoonOrdinal,
            moon.moonOrdinal,
          ),
        );

      if (
        runtime !==
          null
      ) {
        this.localMoonBindings
          .push({
            moon,
            motion,
            // HF3: both fiche types share this orbital context and the same host scale.
            visualScaleORBVIS2:orbvis2MoonScale(planet.giantAtmosphere?.regime),
            radiusSceneHF2R2:moonRadius,
            orbitalDaysPerRealSecond: scientificMoonDaysPerRealSecondV3(
              moon.orbit.orbitalPeriodDays,
              moon.orbit.semiMajorAxisPlanetRadii,
              moonAxes,
              moon.orbit.eccentricity,
            ),
            axialPivot:
              runtime.axialPivot,
            spinPivot:
              runtime.spinPivot,
          });
      }
    }
    this.applyPreviewMoonScaleORBVIS2(false);
  }

  /** A fiche-only visual transform. The full original moon graph is restored
   * before colony ground contact, terrain generation or camera calculations. */
  private applyPreviewMoonScaleORBVIS2(colony:boolean):void{
    let changed=false;
    for(const binding of this.localMoonBindings){
      const factor=binding.visualScaleORBVIS2;
      if(factor===undefined||factor===1)continue;
      binding.axialPivot.scale.setScalar(colony?1:factor);changed=true;
    }
    if(changed)this.root?.updateMatrixWorld(true);
  }

  /** Same scientific appearance inputs for the fiche and the host in the lunar sky. */
  private planetAppearanceBody39(planet:ScientificPlanetPreviewVisual,radius:number){
    return Object.freeze({
      id: planet.planetId,
      kind: 'planet' as const,
      label: planet.title,
      title: planet.title,
      colorHex: planet.baseColorHex,
      radiusScene: radius,
      physicalRadiusEarthCOLVIS1: planet.radiusEarth,
      position: Object.freeze({ x: 0, y: 0, z: 0 }),
      orbitId: null,
      motionContributions: Object.freeze([]),
      surfaceStyle: planet.surfaceStyle,
      lightIntensity: 0,
      sourceLuminositySolar: null,
      opticalSurfaceGravityMetersPerSecondSquared:
        planet.opticalSurfaceGravityMetersPerSecondSquared ?? null,
      opticalReferenceInsolationEarth:
        planet.opticalReferenceInsolationEarth ?? null,
      spin: planet.spin,
      surfaceEnvironment: planet.surface,
      giantAtmosphere: planet.giantAtmosphere,
      specialPresentation: null,
      visualVegetationProfile:
        planet.vegetationProfile ?? null,
      visualCivilizationTier:
        planet.nightCivilizationTier ?? null,
      visualInfrastructurePlans:planet.infrastructurePlans,
    });
  }

  private addPlanet(
    planet:
      ScientificPlanetPreviewVisual,

    radius:
      number,

    position:
      THREE.Vector3,
  ): void {

    if (this.root === null) {
      return;
    }

    const body = this.planetAppearanceBody39(planet,radius);

    const appearance =
      createSystemScenePlanetAppearanceV1(
        body,
        'SCIENTIFIC-PREVIEW',
        null,
        {
          planetTextureSeedUint32: planet.albedoVisualVariantUint32,
          surfaceTextureSeedUint32: planet.surfaceVisualVariantUint32,
          giantAtmosphereTextureSeedUint32: planet.giantAtmosphereVisualVariantUint32,
        },
        false,
        planet.opticalPhotosphereTemperatureKelvin ?? null,
        SCIENTIFIC_PREVIEW_PLANET_TEXTURE_BALANCED,
        false, false, true, // AQUA.1 retains only this fiche's exact HD class atlas.
      );

    // Stellar day/night is physical; do not gate it on native civilization.
    this.stellarLightBinding = appearance.lightBinding;

    const segments = planet.giantAtmosphere !== null
      ? GIANT_ATMOSPHERE_FINE_SEGMENTS_VISCATM1C
      : systemSceneBodyLodSegmentsV1('planet', 'HIGH');
    const geometry =
      new THREE.SphereGeometry(
        1,
        segments.widthSegments,
        segments.heightSegments,
      );

    const axialPivot = new THREE.Group();
    axialPivot.position.copy(position);
    axialPivot.rotation.z =
      systemSceneBodyAxialTiltRadians(
        body.spin,
      );

    const spinPivot = new THREE.Group();
    spinPivot.rotation.y =
      this.displaySpinRadians(
        'planet',
        planet.spin,
      );

    const sphere = new THREE.Mesh(
      geometry,
      appearance.material,
    );
    sphere.scale.setScalar(radius);
    spinPivot.add(sphere);
    if(planet.giantAtmosphere!==null){
      const seed=gasvisCanonicalSeedHF3(appearance.material.map);
      if(seed!==undefined){
        const atlas=new GasvisProgressiveAtlasHF3(planet.giantAtmosphere,seed,appearance.material,gasvisCloudMaterialHF3(appearance.overlays));
        this.gasvisPreviewHF3={mesh:sphere,atlas};this.resources.push(atlas);
      }
    }
    if(this.model.kind===ScientificBodyPreviewKind.PLANET&&this.model.primary.planetId===planet.planetId){
      this.surfaceMesh39=sphere;
      const world=surfaceWorld39(this.model);
      const primitiveTexture39=appearance.nightLightsTexture;
      const primitiveAtlas39=primitiveTexture39?.image.data instanceof Uint8Array?{rgba:primitiveTexture39.image.data,width:primitiveTexture39.image.width,height:primitiveTexture39.image.height}:null;
      if(world)this.surfaceHost39={surfaceMesh:sphere,radius,parent:spinPivot,planet,
        ...(planet.nightCivilizationTier==='PRIMITIVE'?{primitiveAnchors39:primitiveAnchors39(planet.nightCivilizationTier,planet.planetId,primitiveAtlas39,planet.infrastructurePlans??[])}:{}),
        geology:{...world.environment,atmosphereTintHex:colsurf4AtmosphereTintFromModel(planet.surface,planet)??appearance.presentationAtmosphereTintHex??null},
        planetaryOverlays:Object.freeze([...appearance.overlays])};
    }
    if (planet.infrastructurePlans?.length && planet.surfaceStyle !== 'gaseous') {
      const infra = createVida38InfrastructureSurfaceVisual386(planet.infrastructurePlans,radius,appearance.nightLightsTexture,null,true,planet.radiusEarth,{
        temperatureKelvin:planet.surface?.meanSurfaceTemperatureKelvin??null,
        pressurePascal:planet.surface?.retainedSurfacePressurePascal??null,
        iceCoverage01:planet.surface?.surfaceIceCoverageFraction01??null},true,true,false,appearance.material.map,true);
      this.installFicheOrbitalCivilHF4hR3(infra,this.orbitalInfrastructureLightHF4hR3);
      spinPivot.add(infra.group);
      this.resources.push(...infra.resources);
      this.infrastructureVisuals.push({visual:infra,radius,surfaceMesh:sphere,planet,
        geology:{moon:false,surfaceStyle:planet.surfaceStyle,
          iceCoverage01:planet.surface?.surfaceIceCoverageFraction01??0,
          baseColorHex:planet.baseColorHex,
          pressurePascal:planet.surface?.retainedSurfacePressurePascal??null,
          temperatureKelvin:planet.surface?.meanSurfaceTemperatureKelvin??null,
          atmosphereTintHex:colsurf4AtmosphereTintFromModel(planet.surface,planet)
            ??appearance.presentationAtmosphereTintHex??null,
          cloudCoverageFraction01:colsurf6CloudCoverFromModel(planet.surface,planet),
          function:'RECONSTRUCTION'},
        planetaryOverlays:Object.freeze([...appearance.overlays])});
    }

    for (const overlay of appearance.overlays) {
      spinPivot.add(overlay);
    }

    if (
      Math.abs(planet.equatorialScale - 1) > 1e-9 ||
      Math.abs(planet.polarScale - 1) > 1e-9
    ) {
      spinPivot.scale.set(
        planet.equatorialScale,
        planet.polarScale,
        planet.equatorialScale,
      );
    }

    axialPivot.add(spinPivot);

    this.localSpinBindings
      .push({
        kind:
          'planet',
        spin:
          planet.spin,
        spinPivot,
      });

    const ringPresentation =
      planet.ring === null
        ? null
        : scientificRingPresentation(planet.ring);

    const naturalRingLightRINGVIS1=createV2BodyLightBinding(false,true);
    const rings =
      ringPresentation === null
        ? null
        : createSystemSceneRingRenderableV1(
            radius,
            ringPresentation,
            naturalRingLightRINGVIS1,
          );
    if (rings !== null) {
      axialPivot.add(rings.group);
      this.naturalRingPreviewRINGVIS1={light:bindPreviewNaturalRingRINGVIS1(rings,naturalRingLightRINGVIS1,radius,planet.radiusEarth),planet};
    }

    const artificialSatellites = this.createArtificialSatellites(
      planet,
      radius,
    );

    if (artificialSatellites !== null) {
      axialPivot.add(
        artificialSatellites.group,
      );
      this.artificialSatelliteBindings.push(
        ...artificialSatellites.bindings,
      );
      this.resources.push(
        ...artificialSatellites.resources,
      );
      if (artificialSatellites.ringShadowRingsVISCIV6n.length > 0) {
        this.orbitalSurfaceShadowVISCIV6n = installOrbitalSurfaceShadowVISCIV6n(
          appearance.material, sphere,
          artificialSatellites.ringShadowRingsVISCIV6n, radius,
        );
      }
    }

    const snowHF4=this.attachPreviewSnowHF4(appearance.material,planet,undefined,this.surfaceHost39?.surfaceMesh===sphere);if(snowHF4)this.resources.push(snowHF4);
    this.root.add(axialPivot);
    if(this.model.kind===ScientificBodyPreviewKind.PLANET)this.ficheMegaAnchorHF5={planet,radius,axial:axialPivot};
    this.resources.push(
      geometry,
      appearance.material,
      ...appearance.resources,
      ...(rings?.resources ?? []),
    );
    this.applyArtificialSatelliteVisibility();
  }


  private megaPlanCacheHF5?:{snapshot:SystemSceneSnapshot;id:string;value:{plan:SystemSceneColonialHubPlanVISCIV7;seed:number;label:string}|null};
  private megaPlanHF5(planet:ScientificPlanetPreviewVisual){
    const snapshot=this.megaSnapshotHF5??this.colonyPlanetSkyHF14;
    if(!snapshot)return null;
    if(this.megaPlanCacheHF5?.snapshot===snapshot&&this.megaPlanCacheHF5.id===planet.planetId)return this.megaPlanCacheHF5.value;
    const body=snapshot.planets.find(p=>p.id===planet.planetId);
    let value:{plan:SystemSceneColonialHubPlanVISCIV7;seed:number;label:string}|null=null;
    if(body&&supportsSystemSceneArtificialSatellitesV1(body.visualCivilizationTier??null)&&body.radiusScene>0){
      const seed=systemScenePlanetSurfaceTextureSeedV1(`${snapshot.universeSeed}|v${snapshot.generatorVersionCode}|${snapshot.proceduralIdentity}`,body.id);
      const manifest=buildSystemSceneOrbitalInfrastructureManifestVISCIV6e(seed,body.visualCivilizationTier??null,body.radiusScene);
      const plan=buildColonialHubPlanHF5(snapshot,body,seed,manifest);
      if(plan)value={plan:{...plan,stationScaleScene:plan.stationScaleScene/body.radiusScene},
        seed:seed+20000+manifest.totalCount*211,label:`${body.title} · Megaestación ${manifest.totalCount+1}`};
    }
    this.megaPlanCacheHF5={snapshot,id:planet.planetId,value};return value;
  }
  private ficheMegaAnchorHF5:{planet:ScientificPlanetPreviewVisual;radius:number;axial:THREE.Group}|null=null;
  private ficheMegaHF5:{source:{plan:SystemSceneColonialHubPlanVISCIV7;seed:number;label:string};binding:ScientificArtificialSatelliteBindingV1;
    extent:number;resources:readonly {dispose():void}[]}|null=null;
  private disposeFicheMegaHF5():void{
    const current=this.ficheMegaHF5;if(!current)return;
    current.binding.infrastructureRoot39.removeFromParent();
    this.artificialSatelliteBindings=this.artificialSatelliteBindings.filter(binding=>binding!==current.binding);
    for(const resource of current.resources)resource.dispose();
    this.ficheMegaHF5=null;
  }
  private syncFicheMegaHF5():void{
    const anchor=this.ficheMegaAnchorHF5,source=anchor?this.megaPlanHF5(anchor.planet):null;
    if(this.ficheMegaHF5?.source===source)return;
    this.disposeFicheMegaHF5();if(!anchor||!source)return;
    const plan={...source.plan,stationScaleScene:source.plan.stationScaleScene*anchor.radius};
    // Same fixed host-relative radius as the scientific scene. Never clip
    // the outer orbit to the old 4.85-unit fiche envelope.
    const orbitRadius=plan.orbitRadiusPlanetRadii*anchor.radius;
    const visual=createSystemSceneColonialHubVisualVISCIV7(plan,source.seed);
    visual.group.name=source.label;stabilizeOrbitalRenderabilityHF1h(visual.group);
    const group=new THREE.Group(),plane=new THREE.Group(),pivot=new THREE.Group();
    group.name=source.label;plane.rotation.set(plan.inclinationRadians,0,plan.ascendingNodeRadians);
    pivot.rotation.y=plan.phaseRadians+plan.angularSpeedRadiansPerDay*(this.localSpinSimulationDay-(this.colonyPlanetSkyHF14?.simulation.epochSimulationDay??this.localOrbitEpochSimulationDay));
    const positions=new Float32Array(LOCAL_ORBIT_SEGMENT_COUNT*3);
    for(let i=0;i<LOCAL_ORBIT_SEGMENT_COUNT;i++){
      const a=i/LOCAL_ORBIT_SEGMENT_COUNT*Math.PI*2;positions[i*3]=Math.cos(a)*orbitRadius;positions[i*3+2]=Math.sin(a)*orbitRadius;
    }
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const material=new THREE.LineBasicMaterial({color:plan.lineColorHex,transparent:true,opacity:plan.lineOpacity01,depthWrite:false,toneMapped:false});
    const line=new THREE.LineLoop(geometry,material);line.frustumCulled=false;
    visual.group.position.set(orbitRadius,0,0);pivot.add(visual.group);plane.add(line,pivot);group.add(plane);anchor.axial.add(group);
    const binding:ScientificArtificialSatelliteBindingV1={ownerPlanetId:anchor.planet.planetId,infrastructureRoot39:group,orbitLine39:line,orbitPivot:pivot,
      basePhaseRadians:plan.phaseRadians,angularSpeedRadiansPerDay:plan.angularSpeedRadiansPerDay,materials:[],orbitMaterial:material,baseLineOpacity01:plan.lineOpacity01,megaHF5:true};
    this.artificialSatelliteBindings.push(binding);
    this.ficheMegaHF5={source,binding,extent:orbitRadius+visual.dock.envelopeRadius,resources:[geometry,material,...visual.resources]};
    this.applyArtificialSatelliteVisibility();
  }
  ficheMegaAvailableHF5():boolean{return this.model.kind===ScientificBodyPreviewKind.PLANET&&this.ficheMegaHF5!==null;}
  frameFicheMegaHF5():void{
    const mega=this.ficheMegaHF5,camera=this.camera;
    if(!mega||!camera||this.colonyInspectionIndexCOLVIS2()!==null)return;
    this.artificialSatellitesVisible.set(true);this.applyArtificialSatelliteVisibility();
    const tangent=Math.tan(camera.fov*Math.PI/360)*Math.min(1,camera.aspect);
    const distance=Math.max(MIN_CAMERA_DISTANCE,mega.extent*Math.sqrt(1+1/Math.max(.0001,tangent*tangent))*1.05);
    if(!Number.isFinite(distance))return;
    if(camera.far<distance+mega.extent*2){camera.far=distance+mega.extent*2;camera.updateProjectionMatrix();}
    this.cameraDistance=Math.max(this.cameraDistance,distance);
    if(camera.position.lengthSq()>0){camera.position.setLength(this.cameraDistance);camera.lookAt(0,0,0);}
    else this.applyCameraDistance();
  }
  private ficheBoundsHF5():THREE.Box3{
    const group=this.ficheMegaHF5?.binding.infrastructureRoot39,parent=group?.parent;
    if(parent&&group)parent.remove(group);
    try{return new THREE.Box3().setFromObject(this.root!);}finally{if(parent&&group)parent.add(group);}
  }
  private colonyMegaHF5:ColsurfMegaTargetHF5|null=null;
  colonyMegaTargetHF5(){return this.colonyMoonTargetsN2().find(target=>target.id.startsWith('mega:'));}
  private isMegaTargetHF5(id:string|null){return id?.startsWith('mega:')===true;}
  colonyMoonFollowLabelHF5():string{
    const id=this.colonyMoonSelectedIdN2();
    return this.isMegaTargetHF5(id)?'SEGUIR MEGAESTACIÓN':id==='host-planet'?'SEGUIR PLANETA':'SEGUIR LUNA';
  }
  private createArtificialSatellites(
    planet:
      ScientificPlanetPreviewVisual,
    radius:
      number,
  ):
    Readonly<{
      group:
        THREE.Group;
      bindings:
        readonly ScientificArtificialSatelliteBindingV1[];
      resources:
        readonly ({ dispose(): void })[];
      ringShadowRingsVISCIV6n: readonly OrbitalSurfaceShadowRingVISCIV6n[];
    }> | null {

    const tier = planet.nightCivilizationTier ?? null;
    if (
      !supportsSystemSceneArtificialSatellitesV1(tier)
    ) {
      return null;
    }

    // VISCIV.6e: procedural visual infrastructure for CONFIRMED civilizations,
    // not an assertion that specific stations/rings were observed.
    const manifest = buildSystemSceneOrbitalInfrastructureManifestVISCIV6e(
      planet.surfaceVisualVariantUint32, tier, radius,
    );
    const plans = manifest.satellites;
    const stationPlans = manifest.stations;
    const ringPlans = manifest.rings;
    const group = new THREE.Group();
    group.name = `${planet.title} orbital infrastructure`;
    const bindings: ScientificArtificialSatelliteBindingV1[] = [];
    const resources: { dispose(): void }[] = [];
    const ringShadowRingsVISCIV6n: OrbitalSurfaceShadowRingVISCIV6n[] = [];

    const appendOrbitalAsset = (
      orbitRadiusPlanetRadii: number,
      inclinationRadians: number,
      ascendingNodeRadians: number,
      phaseRadians: number,
      angularSpeedRadiansPerDay: number,
      orbitColorHex: string,
      orbitOpacity01: number,
      assetVisual: Readonly<{
        group: THREE.Group;
        materials: readonly SystemSceneArtificialSatelliteMaterialBindingV1[];
        resources: readonly ({ dispose(): void })[];
      }>,
    ): void => {
      const orbitPlane = new THREE.Group();
      orbitPlane.rotation.z = ascendingNodeRadians;
      orbitPlane.rotation.x = inclinationRadians;

      const orbitPivot = new THREE.Group();
      orbitPivot.rotation.y = phaseRadians;

      const orbitRadiusScene = radius * orbitRadiusPlanetRadii;
      const vertices = new Float32Array(LOCAL_ORBIT_SEGMENT_COUNT * 3);
      for (let i = 0; i < LOCAL_ORBIT_SEGMENT_COUNT; i += 1) {
        const angle = i / LOCAL_ORBIT_SEGMENT_COUNT * Math.PI * 2;
        vertices[i * 3] = Math.cos(angle) * orbitRadiusScene;
        vertices[i * 3 + 1] = 0;
        vertices[i * 3 + 2] = Math.sin(angle) * orbitRadiusScene;
      }
      const orbitGeometry = new THREE.BufferGeometry();
      orbitGeometry.setAttribute(
        'position',
        new THREE.BufferAttribute(vertices, 3),
      );
      const orbitMaterial = new THREE.LineBasicMaterial({
        color: orbitColorHex,
        transparent: true,
        opacity: orbitOpacity01,
        depthWrite: false,
        toneMapped: false,
      });
      const orbit = new THREE.LineLoop(orbitGeometry, orbitMaterial);
      orbit.frustumCulled = false;
      stabilizeOrbitalRenderabilityHF1h(assetVisual.group);

      assetVisual.group.position.set(orbitRadiusScene, 0, 0);

      orbitPivot.add(assetVisual.group);
      orbitPlane.add(orbit);
      orbitPlane.add(orbitPivot);
      group.add(orbitPlane);

      bindings.push(Object.freeze({
        orbitPivot,ownerPlanetId:String(planet.planetId),infrastructureRoot39:group,orbitLine39:orbit,
        basePhaseRadians: phaseRadians,
        angularSpeedRadiansPerDay,
        materials: assetVisual.materials,
        orbitMaterial,
        baseLineOpacity01: orbitOpacity01,
      }));
      resources.push(orbitGeometry, orbitMaterial, ...assetVisual.resources);
    };

    let assetIndex = 0;

    for (const plan of plans) {
      const satelliteVisual = createSystemSceneArtificialSatelliteVisualV1(
        plan,
        planet.surfaceVisualVariantUint32 + assetIndex * 131,
      );
      appendOrbitalAsset(
        plan.orbitRadiusPlanetRadii,
        plan.inclinationRadians,
        plan.ascendingNodeRadians,
        plan.phaseRadians,
        plan.angularSpeedRadiansPerDay,
        plan.lineColorHex,
        plan.lineOpacity01,
        satelliteVisual,
      );
      assetIndex += 1;
    }

    for (const plan of stationPlans) {
      const stationVisual = createSystemSceneOrbitalStationVisualV1(
        plan,
        planet.surfaceVisualVariantUint32 + 10000 + assetIndex * 173,
      );
      appendOrbitalAsset(
        plan.orbitRadiusPlanetRadii,
        plan.inclinationRadians,
        plan.ascendingNodeRadians,
        plan.phaseRadians,
        plan.angularSpeedRadiansPerDay,
        plan.lineColorHex,
        plan.lineOpacity01,
        stationVisual,
      );
      assetIndex += 1;
    }

    for (const plan of ringPlans) {
      const ringVisual = createSystemSceneOrbitalRingVisualV1(plan, radius);
      createPreviewRingHullHF2R2(ringVisual,radius);
      ringVisual.rotationPivot.rotation.y = plan.phaseRadians;
      group.add(ringVisual.group);
      ringShadowRingsVISCIV6n.push({
        root: ringVisual.group, rotor: ringVisual.rotationPivot, plan,
      });
      resources.push(...ringVisual.resources);
      bindings.push(Object.freeze({
        orbitPivot: ringVisual.rotationPivot,ownerPlanetId:String(planet.planetId),infrastructureRoot39:group,
        basePhaseRadians: plan.phaseRadians,
        angularSpeedRadiansPerDay: plan.angularSpeedRadiansPerDay,
        materials: ringVisual.materials,
        orbitMaterial: null,
        baseLineOpacity01: 0,
        ringVisualVISCIV6g: ringVisual,
      }));
    }

    return Object.freeze({
      group,
      bindings: Object.freeze(bindings),
      resources: Object.freeze(resources),
      ringShadowRingsVISCIV6n: Object.freeze(ringShadowRingsVISCIV6n),
    });
  }

  private addMoon(
    moon:
      ScientificMoonPreviewVisual,

    radius:
      number,

    position:
      THREE.Vector3,

    selectedInContext:
      boolean,
  ): Readonly<{
    axialPivot:
      THREE.Group;
    spinPivot:
      THREE.Group;
  }> | null {

    if (
      this.root ===
        null
    ) {
      return null;
    }

    const renderable =
      createSystemSceneMoonRenderableV1(
        moonPresentation(moon),
        null,
        null,
        this.model.kind === ScientificBodyPreviewKind.MOON &&
          this.model.primary.moonOrdinal === moon.moonOrdinal
          ? SCIENTIFIC_BODY_TEXTURE_VIS3D2E
          : null,
      );

    installPreviewMoonNightHF4hR4(renderable.root,this.ficheNightUniformHF4hR4);

    // LUNARVIS.1: tiny but valid overview radii are not a geometry minimum.
    const presentationRadius = Number.isFinite(moon.presentationRadiusScene) && moon.presentationRadiusScene > 0
      ? moon.presentationRadiusScene : 1e-6;

    renderable.root.scale
      .setScalar(
        radius /
          presentationRadius,
      );

    const axialPivot =
      new THREE.Group();
    axialPivot.position
      .copy(
        position,
      );
    axialPivot.rotation.z =
      systemSceneBodyAxialTiltRadians(
        moon.spin,
      );

    const spinPivot =
      new THREE.Group();
    spinPivot.rotation.y =
      this.displaySpinRadians(
        'moon',
        moon.spin,
      );
    spinPivot.add(
      renderable.root,
    );
    if(this.model.kind===ScientificBodyPreviewKind.MOON&&this.model.primary.moonOrdinal===moon.moonOrdinal){
      this.surfaceMesh39=renderable.surfaceMesh;
      const world=surfaceWorld39(this.model);
      if(world)this.surfaceHost39={surfaceMesh:renderable.surfaceMesh,radius,parent:spinPivot,moon,
        geology:world.environment,planetaryOverlays:renderable.root.children.filter(child=>child!==renderable.surfaceMesh)};
    }
    // 38.6c2: the MINOR_IRREGULAR gate used to discard valid VIDA.8 colonies.
    // Keep their native/civilization semantics unchanged, but support verified
    // colonies on tiny moons using the same deformed mesh as the moon visual.
    const moonInfrastructure = vida38MoonVisibleInfrastructurePlans386c2(
      moon.infrastructurePlans,moon.shapeClass==='MINOR_IRREGULAR');
    if (moonInfrastructure.length) {
      const irregularSurface = moon.shapeClass === 'MINOR_IRREGULAR'
        ? {geometry:renderable.surfaceMesh.geometry,
           geometryScale:radius/presentationRadius,radiusEarth:moon.radiusEarth}
        : null;
      const infra = createVida38InfrastructureSurfaceVisual386(moonInfrastructure,radius,null,irregularSurface,true,moon.radiusEarth,{
        temperatureKelvin:moon.sourceMoonPresentation?.sourceEstimatedSurfaceTemperatureKelvin??null,
        pressurePascal:null,iceCoverage01:moon.presentationIceCoverage01},true,true,false,renderable.surfaceMaterial.map,true);
      this.installFicheOrbitalCivilHF4hR3(infra,this.orbitalInfrastructureLightHF4hR3);
      spinPivot.add(infra.group);
      this.resources.push(...infra.resources);
      this.infrastructureVisuals.push({visual:infra,radius,surfaceMesh:renderable.surfaceMesh,moon,
        geology:{moon:true,surfaceStyle:moon.surfaceStyle,
          iceCoverage01:moon.presentationIceCoverage01,
          baseColorHex:moon.presentationBaseColorHex,
          pressurePascal:moon.presentationAtmospherePresent?null:0,
          cloudCoverageFraction01:moon.presentationAtmospherePresent?moon.presentationCloudCoverage01:0,
          atmospherePresent:moon.presentationAtmospherePresent,
          atmosphereTintHex:colsurf4AtmosphereTintFromModel(moon.sourceMoonPresentation,moon),
          temperatureKelvin:moon.sourceMoonPresentation?.sourceEstimatedSurfaceTemperatureKelvin??null,
          function:'RECONSTRUCTION'},
        planetaryOverlays:renderable.root.children.filter(child=>child!==renderable.surfaceMesh)});
    }
    axialPivot.add(
      spinPivot,
    );

    if (
      selectedInContext
    ) {
      const haloGeometry =
        new THREE.TorusGeometry(
          radius *
            1.34,
          Math.max(
            0.008,
            radius *
              0.032,
          ),
          8,
          48,
        );

      const haloMaterial =
        new THREE.MeshBasicMaterial({
          color:
            0x73d7ff,
          transparent:
            true,
          opacity:
            0.78,
          depthWrite:
            false,
          toneMapped:
            false,
        });

      const halo =
        new THREE.Mesh(
          haloGeometry,
          haloMaterial,
        );
      halo.name =
        'GENESIS selected moon scientific context halo';

      axialPivot.add(
        halo,
      );

      this.resources.push(
        haloGeometry,
        haloMaterial,
      );
    }

    const snowHF4=this.attachPreviewSnowHF4(renderable.surfaceMaterial,undefined,moon,this.surfaceHost39?.surfaceMesh===renderable.surfaceMesh);if(snowHF4)this.resources.push(snowHF4);
    this.root.add(
      axialPivot,
    );

    this.resources
      .push(
        ...renderable.resources,
      );

    this.localSpinBindings
      .push({
        kind:
          'moon',
        spin:
          moon.spin,
        spinPivot,
      });

    return Object.freeze({
      axialPivot,
      spinPivot,
    });
  }

  private addOrbitGuide(
    motion:
      SystemOrbitalMotionDefinition,
  ): void {

    if (
      this.root ===
        null
    ) {
      return;
    }

    const points:
      THREE.Vector3[] =
      [];

    for (
      let index = 0;
      index <
        LOCAL_ORBIT_SEGMENT_COUNT;
      index +=
        1
    ) {
      const sample =
        SystemOrbitalMotionEngine
          .positionAtSimulationDay(
            motion,
            motion.periodDays *
            index /
            LOCAL_ORBIT_SEGMENT_COUNT,
          );

      points.push(
        new THREE.Vector3(
          sample.xAu,
          sample.yAu,
          sample.zAu,
        ),
      );
    }

    const geometry =
      new THREE.BufferGeometry()
        .setFromPoints(
          points,
        );

    const material =
      new THREE.LineBasicMaterial({
        color:
          0x6d8396,
        transparent:
          true,
        opacity:
          0.36,
      });

    this.root.add(
      new THREE.LineLoop(
        geometry,
        material,
      ),
    );

    this.resources
      .push(
        geometry,
        material,
      );
  }

  private addAsteroid(
    asteroid:
      ScientificAsteroidPreviewVisual,
  ): void {

    if (this.root === null) {
      return;
    }

    const presentation = asteroidPresentation(asteroid);
    const renderable = createSystemSceneAsteroidRenderableV1(1, presentation);
    const surfaces = renderable.object.children.filter(
      (child): child is THREE.Mesh => child instanceof THREE.Mesh,
    );
    const atlas = attachScientificMinorBodyAtlasVis3d2e(
      surfaces, 'ASTEROID', presentation.shapeSeedUint32,
    );

    this.root.add(renderable.object);
    this.resources.push(...renderable.resources, atlas);
  }

  private addComet(
    comet:
      ScientificCometPreviewVisual,

    activity:
      ScientificCometActivityPreviewVisual,
  ): void {

    if (this.root === null) {
      return;
    }

    const presentation = cometPresentation(comet);
    const renderable = createSystemSceneCometRenderableV1(
      SCIENTIFIC_COMET_PREVIEW_RADIUS_SCENE, presentation,
    );
    // Only the nucleus has a regolith map: the coma and both tails keep
    // their original lightweight translucent materials and activity model.
    const nucleus = renderable.object.children[0];
    if (!(nucleus instanceof THREE.Mesh)) {
      throw new Error('Expected comet nucleus surface in VIS3D.2e preview.');
    }
    const atlas = attachScientificMinorBodyAtlasVis3d2e(
      [nucleus], 'COMET', presentation.shapeSeedUint32,
    );

    applySystemSceneCometActivityVisualV1(
      renderable.binding,
      cometActivityPresentation(activity),
      new THREE.Vector3(1, 0.08, 0),
    );

    this.root.add(renderable.object);
    this.resources.push(...renderable.resources, atlas);
  }

  private addTransNeptunianObject(object: ScientificTransNeptunianPreviewVisual): void {
    if (this.root === null) return;
    if (object.presentation !== undefined) {
      const renderable = object.presentation.source === 'CAP_R1_PROCEDURAL'
        ? createSystemSceneCapturedRenderableV1(1, object.presentation)
        : createSystemSceneTnoRenderableV1(1, object.presentation);
      const atlas = attachScientificMinorBodyAtlasVis3d2e(
        [renderable.surface],
        object.presentation.source === 'CAP_R1_PROCEDURAL' ? 'CAPTURED' : 'TNO',
        object.presentation.variantUint32,
      );
      this.root.add(renderable.object);
      this.resources.push(...renderable.resources, atlas);
      return;
    }
    // Legacy synthetic fixtures without a physical TNO projection.
    const geometry = new THREE.IcosahedronGeometry(1, 1);
    const material = new THREE.MeshStandardMaterial({color:object.colorHex,roughness:0.92,metalness:0.02});
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = `GENESIS legacy scientific TNO ${object.title}`;
    mesh.scale.setScalar(0.90);
    this.root.add(mesh);
    this.resources.push(geometry, material);
  }

  private addMinorBodyInspectionFill():
    void {

    if (
      this.root ===
        null
    ) {
      return;
    }

    if (this.previewStellarSources()?.some(source => source.compactFieldORBVIS3)) return;
    const fill =
      new THREE.AmbientLight(
        0xffffff,
        MINOR_BODY_INSPECTION_FILL_INTENSITY,
      );
    fill.name =
      'GENESIS scientific minor-body inspection fill';

    this.root.add(
      fill,
    );
  }

  private updateLocalOrbitalDynamics():
    void {

    for (
      const binding
      of this.localMoonBindings
    ) {
      const position = SystemOrbitalMotionEngine.positionAtSimulationDay(
        binding.motion,this.lunarDayHF11R3(binding.moon));

      binding.axialPivot.position
        .set(
          position.xAu,
          position.yAu,
          position.zAu,
        );
    }
  }

  private updateLocalSpinDynamics():
    void {

    for (
      const binding
      of this.localSpinBindings
    ) {
      binding.spinPivot.rotation.y =
        this.displaySpinRadians(
          binding.kind,
          binding.spin,
        );
    }
  }

  private displaySpinRadians(kind:'planet'|'moon',spin:ScientificMoonPreviewVisual['spin']|ScientificPlanetPreviewVisual['spin']):number{
    if(this.visualClock407&&this.colonyInspectionIndexCOLVIS2()!==null){
      const moon=kind==='moon'?this.lunarModelsHF11R3().find(m=>m.spin===spin):undefined;
      return visualSkySpin407(spin,kind,this.localSimulationDay,moon?localScientificMoonMotion(moon,1):undefined);
    }
    // Outside surface inspection keep ALL original display cadences. Within
    // it, only the lunar field (including its host) needs the 40.5 authority.
    if(this.colonyInspectionIndexCOLVIS2()===null||(!this.colonyInspectedMoonHF11R1&&kind==='planet'))
      return this.displaySpinInspection405(kind,spin);
    const mode=this.skyTimeMode401();
    const previous=this.colonySpinAnchors405.get(spin);
    if(mode==='INSPECTION'&&!previous)return this.displaySpinInspection405(kind,spin);
    const moon=kind==='moon'?this.lunarModelsHF11R3().find(m=>m.spin===spin):undefined;
    const rotation=skyRotation405(spin,kind,moon?.orbit.orbitalPeriodDays??null,moon?.orbit);
    const physical=rotation&&(kind==='planet'||moon)?skyMeanSpin405(rotation,moon?this.lunarDayHF11R3(moon):this.localSimulationDay):null;
    const raw=(m:SkyTimeMode401)=>m==='PHYSICAL'&&physical!==null?physical:this.displaySpinInspection405(kind,spin);
    const angle=raw(mode);
    const result=skyReconcileSpin405(mode,angle,previous,previous?.mode===mode?angle:raw(previous?.mode??'INSPECTION'));
    if(result.anchor!==previous)this.colonySpinAnchors405.set(spin,result.anchor);
    return result.angle;
  }

  private displaySpinInspection405(
    kind:
      'planet' | 'moon',

    spin:
      ScientificMoonPreviewVisual['spin'] | ScientificPlanetPreviewVisual['spin'],
  ): number {

    if (
      this.model.kind !==
          ScientificBodyPreviewKind.PLANET &&
      this.model.kind !==
          ScientificBodyPreviewKind.MOON
    ) {
      return 0;
    }

    const timing =
      {
        epochSimulationDay:
          this.model.epochSimulationDay,
        playbackDaysPerRealSecond:
          this.model.spinPlaybackDaysPerRealSecond,
      };

    // A synchronized moon keeps the same longitude relative to the orbital
    // host in both views. The reference phase is the frozen presentation epoch.
    if(kind==='moon'&&spin.isSynchronized){
      const moon=this.lunarModelsHF11R3().find(m=>m.spin===spin);
      if(moon&&moon.orbit.orbitalPeriodDays>0&&moon.orbit.semiMajorAxisPlanetRadii>0){
        const motion=localScientificMoonMotion(moon,1);
        const vector=(day:number)=>{const p=SystemOrbitalMotionEngine.positionAtSimulationDay(motion,day);
          return {x:p.xAu,y:p.yAu,z:p.zAu};};
        const offset=this.colonyBodySpinOffsetsHF11R1.get(spin)??0;
        return hf11r3SynchronousSpin(systemSceneMoonDisplaySpinRadiansV2(spin,timing.epochSimulationDay,timing)+offset,
          vector(this.localOrbitEpochSimulationDay),vector(this.lunarDayHF11R3(moon)),systemSceneBodyAxialTiltRadians(spin));
      }
    }
    const colonySpin=this.colonyInspectedMoonHF11R1?.spin??this.colonyInspectedPlanetHF11R1?.spin;
    if(colonySpin===spin&&this.colonyInspectionIndexCOLVIS2()!==null&&this.colonySkyCadenceN1){
      const angle=colsurfN1R3SkySpinRadians(this.colonySkyCadenceN1,this.localSpinSimulationDay);
      return kind==='moon'&&spin.isRetrograde===false
        ?2*this.colonySkyCadenceN1.epochDisplayedSpinRadians-angle:angle;
    }

    const presentationAngle=kind==='moon'
      ?systemSceneMoonDisplaySpinRadiansV2(spin,this.localSpinSimulationDay,timing)
      :scientificBodyPreviewPlanetSpinRadians38bisT5(spin,this.localSpinSimulationDay,timing);
    return ((presentationAngle+(this.colonyBodySpinOffsetsHF11R1.get(spin)??0))%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
  }

  private fitCurrentModelCamera():
    void {

    if (
      this.model.kind ===
        ScientificBodyPreviewKind.COMET
    ) {
      this.fitCameraToCometNucleus(
        this.model.activity,
      );
      return;
    }

    this.fitCameraToRoot();
  }

  private fitCameraToCometNucleus(
    activity:
      ScientificCometActivityPreviewVisual,
  ): void {

    if (
      this.root ===
        null ||
      this.camera ===
        null
    ) {
      return;
    }

    // Keep the physical nucleus at the optical centre. Tails remain visible in
    // the positive-X field instead of dragging the camera target towards their
    // much larger bounding box.
    this.root.position.set(
      0,
      0,
      0,
    );

    this.cameraDistance =
      scientificCometPreviewCameraDistanceV1(
        activity,
      );

    this.applyCameraDistance();
  }

  private fitCameraToRoot():
    void {

    if (
      this.root ===
        null ||
      this.camera ===
        null
    ) {
      return;
    }

    this.root
      .updateMatrixWorld(
        true,
      );

    const bounds =
      this.ficheBoundsHF5();

    if (
      bounds.isEmpty()
    ) {
      this.cameraDistance =
        4;
      this.applyCameraDistance();
      return;
    }

    const center =
      bounds
        .getCenter(
          new THREE.Vector3(),
        );

    this.root.position
      .sub(
        center,
      );

    this.root
      .updateMatrixWorld(
        true,
      );

    const centeredBounds =
      this.ficheBoundsHF5();

    const sphere =
      centeredBounds
        .getBoundingSphere(
          new THREE.Sphere(),
        );

    const radius =
      Math.max(
        0.72,
        sphere.radius,
      );

    const halfFov =
      THREE.MathUtils
        .degToRad(
          this.camera.fov *
          0.5,
        );

    this.cameraDistance =
      clamp(
        radius /
          Math.tan(
            halfFov,
          ) *
          1.22,
        MIN_CAMERA_DISTANCE,
        MAX_CAMERA_DISTANCE,
      );

    this.applyCameraDistance();
  }

  private applyCameraDistance():
    void {

    if (
      this.camera ===
        null
    ) {
      return;
    }

    // T7s reparado: orientar la *cámara* de la ficha planetaria hacia la
    // iluminación real del preview. Girar la esfera no cambia qué hemisferio
    // ilumina una luz direccional fija. No alterar SystemScene ni el modal.
    const daylight =
      (this.model.kind === ScientificBodyPreviewKind.PLANET ||
       this.model.kind === ScientificBodyPreviewKind.MOON) &&
      this.colonyInspectionIndexCOLVIS2() === null
        ? scientificPreviewDaylightCameraT7s(this.previewStellarSources())
        : null;

    if (daylight !== null) {
      this.camera.position.set(
        daylight.x * this.cameraDistance,
        daylight.y * this.cameraDistance,
        daylight.z * this.cameraDistance,
      );
      // Evitar la singularidad lookAt si la luz está sobre uno de los polos.
      this.camera.up.set(
        0,
        Math.abs(daylight.y) > 0.985 ? 0 : 1,
        Math.abs(daylight.y) > 0.985 ? -1 : 0,
      );
    } else {
      this.camera.position.set(
        0,
        this.cameraDistance * 0.08,
        this.cameraDistance,
      );
      this.camera.up.set(0, 1, 0);
    }

    this.camera.lookAt(0, 0, 0);
  }

  private resize():
    void {

    if (
      this.renderer ===
        null ||
      this.camera ===
        null
    ) {
      return;
    }

    const canvas =
      this.canvasRef
        .nativeElement;

    const width =
      Math.max(
        1,
        canvas.clientWidth,
      );

    const height =
      Math.max(
        1,
        canvas.clientHeight,
      );

    this.renderer
      .setPixelRatio(
        Math.min(
          window.devicePixelRatio ||
            1,
          MAX_DEVICE_PIXEL_RATIO,
        ),
      );

    this.renderer
      .setSize(
        width,
        height,
        false,
      );

    this.camera.aspect =
      width /
      height;

    this.camera
      .updateProjectionMatrix();
  }

  private startAnimation():
    void {

    if (
      this.animationFrameId !==
        null ||
      this.renderer ===
        null ||
      this.scene ===
        null ||
      this.camera ===
        null ||
      document.visibilityState ===
        'hidden'
    ) {
      return;
    }

    this.lastAnimationTimestampMs =
      null;

    const frame =
      (
        timestampMs:
          number,
      ) => {
        if (
          this.renderer ===
            null ||
          this.scene ===
            null ||
          this.camera ===
            null
        ) {
          this.animationFrameId =
            null;
          return;
        }

        const previousTimestampMs =
          this.lastAnimationTimestampMs;

        this.lastAnimationTimestampMs =
          timestampMs;
        if(this.surfaceOpenPERF1?.ready){this.surfaceOpenPERF1.finish();this.surfaceOpenPERF1=null;}
        const opening403=this.surfaceOpenPERF1;opening403?.detailStep403('waitForAnimationFrame');

        // N1R5: el reloj colonial debe avanzar según tiempo REAL transcurrido.
        // El clamp de 100 ms se mantiene para la ficha orbital estándar, pero
        // no puede recortar el día a 30 s en escenas WebGL con pocos FPS.
        const wallElapsedSeconds = previousTimestampMs === null
          ? 0 : Math.max(0,(timestampMs-previousTimestampMs)/1000);
        const elapsedRealSeconds = Math.min(wallElapsedSeconds,0.1);

        const isPlanetaryPreview =
          this.model.kind ===
              ScientificBodyPreviewKind.PLANET ||
            this.model.kind ===
              ScientificBodyPreviewKind.MOON;

        let spinPlaybackDaysPerRealSecond =
          0;

        if (
          this.model.kind ===
              ScientificBodyPreviewKind.PLANET ||
          this.model.kind ===
              ScientificBodyPreviewKind.MOON
        ) {
          spinPlaybackDaysPerRealSecond =
            this.model.spinPlaybackDaysPerRealSecond;
        }

        // N1R4: ritmo observable sin el bloqueo accidental de N1R3.
        // La ficha orbital conserva su cadencia fuera de inspección.
        // El auto-giro de cámara sigue desactivado, sin alterar T7n.
        const colonyInspectionActiveN2=this.colonyInspectionIndexCOLVIS2()!==null;
        const colonyPausedN2=colonyInspectionActiveN2 && this.colonyAnimationPausedN2();
        const colonyTimeN1=colonyInspectionActiveN2 &&
          (this.model.kind===ScientificBodyPreviewKind.PLANET||this.model.kind===ScientificBodyPreviewKind.MOON);
        // N1R4: NO convertir un periodo desconocido en velocidad cero.
        // N1R3 imponía ??0 y congelaba también las órbitas del visor.
        // Con periodo físico válido, el reloj unificado gobierna giro y lunas.
        // Si falta, conservamos la cadencia de presentación disponible,
        // acotándola para no reintroducir las órbitas de un segundo de N1R2.
        const colonySkyDaysPerRealSecond=colonyTimeN1 && this.colonySkyCadenceN1
          ?this.colonySkyCadenceN1.daysPerRealSecond:null;
        const legacyColonyOrbitalRate=colonyTimeN1 && colonySkyDaysPerRealSecond===null
          ?colsurfN1R3FallbackOrbitalRate(this.localDaysPerRealSecond)
          :this.localDaysPerRealSecond;
        // N1R5: reloj propio y ABSOLUTO de superficie colonial. No depender
        // del estado autoRotate, ni de hasBodySpin, ni de deltas limitados a
        // 100 ms. Ese recorrido anterior podía parecer detenido durante minutos.
        // El mismo incremento de días físicos gobierna rotación y órbitas.
        const colonyCadenceN1=this.colonySkyCadenceN1;
        // HF12: one temporal sample for every astronomical consumer, including
        // the missing-spin fallback. Camera/tracking retain unscaled wall time.
        const colonyWallSecondsHF12=this.colonyClockBoundaryHF12?0:wallElapsedSeconds;
        this.colonyClockBoundaryHF12=false;
        // Preserve the approved HF12 elapsed coordinate; only change its rate.
        // Both orbit and spin advance by the same physical increment in physical mode.
        const physicalMode401=colonyTimeN1&&this.skyTimeMode401()==='PHYSICAL';
        const physicalSecondsPerCadenceSecond401=physicalMode401?(colonySkyDaysPerRealSecond??legacyColonyOrbitalRate)*86400:undefined;
        const colonyClockHF12=colonyTimeN1&&!this.visualClock407?(physicalMode401?hf12AdvanceClock(
          this.colonySkyElapsedRealSecondsN1,colonyWallSecondsHF12,this.colonySpeedIndexHF12(),colonyPausedN2,this.colonyTimeDirectionHF15(),physicalSecondsPerCadenceSecond401):hf12AdvanceClock(
          this.colonySkyElapsedRealSecondsN1,colonyWallSecondsHF12,this.colonySpeedIndexHF12(),colonyPausedN2,this.colonyTimeDirectionHF15())):null;
        if(colonyClockHF12)this.colonySkyElapsedRealSecondsN1=colonyClockHF12.astronomicalSeconds;
        if(this.visualClock407&&colonyTimeN1){
          this.syncVisualClock407();const day=this.visualClock407.read(timestampMs);
          if(day!==this.localSimulationDay)this.applyVisualDay407(day);
        }else if(colonyTimeN1 && colonyCadenceN1){
          const skyDay=colsurfN1R5SimulationDayAtElapsed(
            colonyCadenceN1,this.colonySkyElapsedRealSecondsN1);
          const dayDelta=skyDay-colonyCadenceN1.epochSimulationDay;
          this.localSpinSimulationDay=skyDay;
          this.localSimulationDay=this.colonyOrbitEpochSimulationDayN1+dayDelta;
          this.updateLocalOrbitalDynamics();
          this.updateLocalSpinDynamics();
        }else if(physicalMode401&&colonyClockHF12){
          // Missing sidereal period: keep the orbital clock physically paced,
          // but never infer a rotation period from this fallback.
          const dayDelta=colonyClockHF12.astronomicalDeltaSeconds*legacyColonyOrbitalRate;
          this.localSimulationDay+=dayDelta;this.localSpinSimulationDay+=dayDelta;
          this.updateLocalOrbitalDynamics();this.updateLocalSpinDynamics();
        }else{
          // El visor no colonial conserva el contrato original. Si un planeta
          // carece de período físico, se mantiene el fallback histórico: no
          // inventar la duración de su día.
          const step=scientificBodyPreviewAnimationStepV1({
            autoAnimate:!colonyPausedN2 && (this.autoRotate() || colonyTimeN1),
            pointerActive:this.pointerId!==null,
            elapsedRealSeconds:colonyClockHF12?Math.abs(colonyClockHF12.astronomicalDeltaSeconds):elapsedRealSeconds,
            hasLocalOrbits:
              ((this.localMoonBindings.length>0 || this.model.kind===ScientificBodyPreviewKind.MOON) && this.localDaysPerRealSecond>0) ||
              (colonyTimeN1 && this.colonyMoonOrbitsN1.length>0),
            hasBodySpin:isPlanetaryPreview && this.localSpinBindings.length>0,
            orbitalDaysPerRealSecond:colonySkyDaysPerRealSecond??legacyColonyOrbitalRate,
            spinDaysPerRealSecond:colonySkyDaysPerRealSecond??spinPlaybackDaysPerRealSecond,
          });
          // HF15: the legacy step accepts only positive durations; apply the sign once.
          const directionHF15=colonyClockHF12?this.colonyTimeDirectionHF15():1;
          if(step.orbitalDayDelta!==0){
            this.localSimulationDay+=step.orbitalDayDelta*directionHF15;
            this.updateLocalOrbitalDynamics();
            if(step.spinDayDelta===0)this.updateLocalSpinDynamics();
          }
          if(step.spinDayDelta!==0){
            this.localSpinSimulationDay+=step.spinDayDelta*directionHF15;
            this.updateLocalSpinDynamics();
          }
          if(this.root!==null&&step.rootYawDeltaRadians!==0){
            this.root.rotation.y+=step.rootYawDeltaRadians*directionHF15;
          }
        }

        opening403?.detailStep403('orbitAndClock');
        this.ficheNightUniformHF4hR4.value=this.ficheNightActiveHF4hR4()?1:0;
        // The orbital view retains its original update order. The surface
        // consumes the new stellar sample before updating its light bindings.
        const localField403=this.colonyNightN1!==null;
        if(!localField403){
          this.updateStellarLightBinding();
          this.updateColonyNightLightsT7c();
          this.updateArtificialSatelliteBinding();
          this.orbitalSurfaceShadowVISCIV6n?.update(this.camera,this.colonyInspectionIndexCOLVIS2()!==null?true:this.artificialSatellitesVisible());
        }
        this.updateInfrastructureLod386();
        // 40.2: move the observer before sampling the sky, including while paused.
        this.tickSurfaceNavigation39(elapsedRealSeconds);
        this.updateSeasonal4012(timestampMs);
        this.updateEnvironmentLocal396();
        if(this.colonyCameraModeN2()==='ORBIT')this.updateColonyInspectionCameraCOLVIS2();
        this.updateColonyMoonProjectionN2();
        this.updateColonyPlanetProjectionHF14();
        this.updateColonyStarTrackingN2(wallElapsedSeconds);
        this.updateColonyMoonTrackingN2(wallElapsedSeconds);
        this.updateColonyPlanetTrackingHF14(wallElapsedSeconds);
        if(this.colonyCameraModeN2()!=='ORBIT')this.updateColonyInspectionCameraCOLVIS2();
        if(localField403){
          this.updateStellarLightBinding();
          this.updateArtificialSatelliteBinding();
          this.orbitalSurfaceShadowVISCIV6n?.update(this.camera,true);
        }else if(this.colonyInspectionIndexCOLVIS2()!==null&&this.colonyCameraModeN2()==='ORBIT')this.updateStellarLightBinding();
        opening403?.detailStep403('observerAndSkyProjection');
        this.updateColonyNightSceneN1();
        // 40.8: the local lamps must sample this frame's eclipses, not the
        // previous sky frame (particularly when paused or jumping time).
        if(localField403)this.updateColonyNightLightsT7c();
        this.updateSurfaceOrbitalOpticsHF1b();
        // N2-HF2: impedir que luces estelares globales atraviesen el planeta
        // e iluminen desde abajo las normales de las rocas MeshStandardMaterial.
        this.updateColonyStellarHorizonLightingN2();
        opening403?.detailStep403('localSkyEclipsesAndLight');
        this.colonySurfaceContextT7e?.updateAqua(this.colonySkyElapsedRealSecondsN1,
          this.scene.background instanceof THREE.Color?this.scene.background:null,
          this.colonyNightN1?.localSourcesHF11R4()??[],this.colonyNightN1?.orbitalObserverHF1b?.()?.naturalNight4011);
        this.colonyLightingHF10?.update(this.colonyNightN1?.localSourcesHF11R4()??this.previewStellarSources()??[]);
        this.surfaceSettlements39?.update(this.colonyNightN1?.localSourcesHF11R4()??this.previewStellarSources()??[],this.camera);
        if(this.primitiveSettlements39){
          if(!this.colonyAnimationPausedN2())this.primitiveElapsed39+=Math.max(0,Math.min(.1,wallElapsedSeconds));
          this.primitiveSettlements39.update(this.colonyNightN1?.localSourcesHF11R4()??this.previewStellarSources()??[],this.camera,this.primitiveElapsed39);
        }
        if(this.remoteColonySupportsHF3?.length){
          const sources=this.colonyNightN1?.localSourcesHF11R4().map(source=>({...source,
            directTransmissionHF14:source.transmission01??source.directTransmissionHF14,horizonTransmissionHF16:undefined,
            horizonDiffuseHF16:undefined,diffuseTransmissionHF16:source.transmission01??source.diffuseTransmissionHF16}))??this.previewStellarSources()??[];
          for(const support of this.remoteColonySupportsHF3)support.update(sources);
        }
        if(this.gasvisPreviewHF3){
          const {mesh,atlas}=this.gasvisPreviewHF3;
          atlas.update(this.colonyNightN1?0:gasvisPreviewDiameterHF3(mesh,this.camera,this.renderer.domElement.clientHeight||this.renderer.domElement.height),this.renderer);
        }
        opening403?.detailStep403('waterUrbanAndOtherPreparation');
        if(this.colonyNightN1){
          const roots39=this.surfaceOrbitalVisible39()?Array.from(new Set(this.artificialSatelliteBindings
            .filter(binding=>binding.orbitPivot.parent?.visible)
            .map(binding=>binding.infrastructureRoot39))):[];
          this.colonyNightN1.renderHF11R4(this.renderer,this.camera,roots39);
        }
        else this.renderer.render(this.scene,this.camera);
        this.updateOrientation4010();
        if(opening403){
          opening403.detailStep403('renderCpuSubmission');
          const info=this.renderer.info;
          opening403.counter('renderer403',{programs:info.programs?.length??null,geometries:info.memory.geometries,textures:info.memory.textures,
            calls:info.render.calls,triangles:info.render.triangles});
        }
        if(this.colonySurfaceContextT7e&&this.surfaceExplorationActive39())this.surfaceOpenPERF1?.submit();

        this.animationFrameId =
          window.requestAnimationFrame(
            frame,
          );
      };

    this.animationFrameId =
      window.requestAnimationFrame(
        frame,
      );
  }

  /** Fichas: misma iluminación multiestrrella que la escena 3D.
   * Son puntos MeshBasicMaterial (sin focos planetarios ni iluminación inventada).
   * La función de encendido combina las contribuciones de las estrellas.
   */
  /** N1: cielo e iluminación siguen el reloj orbital de la propia ficha. */
  private createColonyHostVisualHF11(planet:ScientificPlanetPreviewVisual){
    const body = this.planetAppearanceBody39(planet,1);

    const appearance =
      createSystemScenePlanetAppearanceV1(
        body,
        'SCIENTIFIC-PREVIEW',
        null,
        {
          planetTextureSeedUint32: planet.albedoVisualVariantUint32,
          surfaceTextureSeedUint32: planet.surfaceVisualVariantUint32,
          giantAtmosphereTextureSeedUint32: planet.giantAtmosphereVisualVariantUint32,
        },
        false,
        planet.opticalPhotosphereTemperatureKelvin ?? null,
        SCIENTIFIC_PREVIEW_PLANET_TEXTURE_BALANCED,
      );

    // Sample the very same baseline sRGB albedo atlas as the host in the sky.
    // GASVIS palettes and solid geography need not match planet.baseColorHex.
    const hostMapHF5R1=appearance.material.map;
    const hostImageHF5R1=hostMapHF5R1 instanceof THREE.DataTexture?hostMapHF5R1.image:null;
    const hostAtlasHF5R1=hostMapHF5R1?.colorSpace===THREE.SRGBColorSpace&&hostImageHF5R1&&
      (hostImageHF5R1.data instanceof Uint8Array||hostImageHF5R1.data instanceof Uint8ClampedArray)
      ?sampleHostAtlasHF5R1(hostImageHF5R1.data,hostImageHF5R1.width,hostImageHF5R1.height,hostMapHF5R1.flipY):null;
    const seedHF3=gasvisCanonicalSeedHF3(appearance.material.map);
    const gasvisHostHF3=planet.giantAtmosphere!==null&&seedHF3!==undefined
      ?new GasvisProgressiveAtlasHF3(planet.giantAtmosphere,seedHF3,appearance.material,gasvisCloudMaterialHF3(appearance.overlays)):null;
    const hostSnowHF4=this.attachPreviewSnowHF4(appearance.material,planet);
    const geometry=new THREE.SphereGeometry(1,128,80);
    const opticalGeometries:THREE.BufferGeometry[]=[];
    const object=new THREE.Group();
    object.rotation.z=systemSceneBodyAxialTiltRadians(planet.spin);
    const surface=new THREE.Mesh(geometry,appearance.material);
    const shape=new THREE.Vector3(planet.equatorialScale,planet.polarScale,planet.equatorialScale);
    surface.scale.copy(shape);
    object.add(surface,...appearance.overlays);
    const coreExtentRadius=Math.max(shape.x,shape.y,shape.z);
    // Reuse the confirmed host's existing canonical atlas and orbital light
    // renderer. No new settlement plans, terrain meshes or selection markers.
    const hostCivilHF4=planet.infrastructurePlans?.length&&planet.surfaceStyle!=='gaseous'
      ?createVida38InfrastructureSurfaceVisual386(planet.infrastructurePlans,1,appearance.nightLightsTexture,null,true,planet.radiusEarth,{
        temperatureKelvin:planet.surface?.meanSurfaceTemperatureKelvin??null,
        pressurePascal:planet.surface?.retainedSurfacePressurePascal??null,
        iceCoverage01:planet.surface?.surfaceIceCoverageFraction01??null},false,false,true,appearance.material.map):null;
    if(hostCivilHF4){
      hostCivilHF4.group.scale.copy(shape);
      hostCivilHF4.enableUrbanNightGpuHF4g?.((material,kind,radius)=>installSystemSceneUrbanNightHF4g(material,kind,radius,appearance.lightBinding));
      object.add(hostCivilHF4.group);
    }
    let hostCameraHF4:THREE.PerspectiveCamera|undefined;
    const hostLightsViewHF4=appearance.lightBinding.lightDirectionsView;
    const hostUnoccludedWeightsHF4=new THREE.Vector3();
    const hostRemainingWeightsHF4=()=>appearance.lightBinding.lightWeightsView;
    const hostBridgesHF4=hostCivilHF4?.group.children.filter(o=>o.name==='HF4h-R2 physical bridges over water only'||o.name==='HF6h orbital secondary bridges over water only')??[];
    const hostBeaconsHF4:THREE.Sprite[]=[];
    let hostEmissionTransmissionHF4=1;
    hostCivilHF4?.group.traverse(o=>{
      if(o instanceof THREE.Sprite&&o.name==='T7r colony night equipment point (NOT selection ring)')hostBeaconsHF4.push(o);
    });
    const optionalSkyLayers:{object:THREE.Object3D;extentRadius:number;enabled?:()=>boolean;stableRingHF1?:boolean}[]=[];
    for(const overlay of appearance.overlays){
      // Same oblateness as the solid body; all layers use native planet radii.
      overlay.scale.multiply(shape);
      if(overlay instanceof THREE.Mesh){
        // Match the magnified core tessellation to the optical shells. A
        // coarse inscribed shell can cross a finer core along its facets.
        if(overlay.geometry instanceof THREE.SphereGeometry){
          const radius=overlay.geometry.parameters.radius;
          const material=overlay.material;
          const analytic=material instanceof THREE.ShaderMaterial&&material.name==='GENESIS atmosphere limb 25.6'&&
            hf11r5StabilizeAtmosphere(overlay,material,radius);
          // Conservative proxy: the exact optical boundary is evaluated by
          // the fragment shader, not by the tessellated silhouette.
          const fine=new THREE.SphereGeometry(radius*(analytic?1.001:1),128,80);
          overlay.geometry=fine;opticalGeometries.push(fine);
          if(material instanceof THREE.MeshStandardMaterial&&material.transparent){
            material.side=THREE.FrontSide;material.depthWrite=false;material.depthTest=true;
            material.polygonOffset=true;material.polygonOffsetFactor=-1;material.polygonOffsetUnits=-1;
            overlay.renderOrder=3;
          }
        }
        const materials=Array.isArray(overlay.material)?overlay.material:[overlay.material];
        for(const material of materials){
          if(material instanceof THREE.ShaderMaterial&&material.name==='GENESIS atmosphere limb 25.6'){
            // Its shader integrates the entire optical chord already: a
            // second back-face pass double-counts it and can flicker at limb.
            material.side=THREE.FrontSide;material.depthWrite=false;material.depthTest=true;
          }
        }
        overlay.geometry.computeBoundingSphere();
        const sphere=overlay.geometry.boundingSphere;
        if(sphere)optionalSkyLayers.push({object:overlay,extentRadius:
          (sphere.radius+sphere.center.length())*Math.max(overlay.scale.x,overlay.scale.y,overlay.scale.z)});
        else overlay.visible=false;
      }else overlay.visible=false;
    }
    const naturalRingLightRINGVIS1=createV2BodyLightBinding(false,true);
    const rings=planet.ring?createSystemSceneRingRenderableV1(1,scientificRingPresentation(planet.ring),naturalRingLightRINGVIS1):null;
    const naturalRingOpticsRINGVIS1=rings?bindPreviewNaturalRingRINGVIS1(rings,naturalRingLightRINGVIS1,1,planet.radiusEarth):null;
    if(rings&&planet.ring){
      object.add(rings.group);
      optionalSkyLayers.push({object:rings.group,extentRadius:planet.ring.outerRadiusPlanetRadii,stableRingHF1:true});
    }
    // The same VISCIV manifest, in host radii, never lunar radii.
    const orbital39=this.createArtificialSatellites(planet,1);
    const hostEmission39=createSurfaceOrbitalProfile39();
    if(orbital39){
      object.add(orbital39.group);
      orbital39.group.updateWorldMatrix(true,true);
      // Each ring has its own conservative, host-centred envelope. A distant
      // satellite must never cause the entire ring system to be dropped.
      const ringRoots=new Set<THREE.Object3D>(orbital39.ringShadowRingsVISCIV6n.map(ring=>ring.root));
      for(const child of orbital39.group.children){
        const bounds=new THREE.Box3().setFromObject(child);
        if(bounds.isEmpty())continue;
        const extent=Math.hypot(Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x)),
          Math.max(Math.abs(bounds.min.y),Math.abs(bounds.max.y)),Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z)));
        optionalSkyLayers.push({object:child,extentRadius:extent*1.05,stableRingHF1:ringRoots.has(child),enabled:()=>this.surfaceOrbitalVisible39()});
      }
      for(const binding of orbital39.bindings)if(binding.orbitLine39)binding.orbitLine39.visible=false;
    }
    // The atmosphere's original shader shares a separate light binding.
    // Feed the same independent HF9 stars; never local terrain illumination.
    const hostAtmosphereHF1=bindHostAtmosphereHF1(object);
    const updateOptics=(lights:readonly HF9Light[],camera:THREE.Camera,observer?:SurfaceOrbitalObserver39):void=>{
      if(naturalRingOpticsRINGVIS1)naturalRingOpticsRINGVIS1.update(
        colsurfN1CalibrateStellarSources(this.previewStellarSources()??[],planet.opticalReferenceInsolationEarth),this.naturalRingMoonsRINGVIS1(planet));
      const binding=appearance.lightBinding;
      if(orbital39){
        orbital39.group.rotation.y=-this.displaySpinRadians('planet',planet.spin);
        const stellar=lights.map(light=>({direction:new THREE.Vector3(light.direction.x,light.direction.y,light.direction.z),weight:light.gain}));
        for(const asset of orbital39.bindings){
          asset.orbitPivot.rotation.y=asset.basePhaseRadians+asset.angularSpeedRadiansPerDay*this.localSpinSimulationDay;
          if(asset.ringVisualVISCIV6g){
            updateOrbitalRingTrafficVISCIV6k(asset.ringVisualVISCIV6g,this.localSpinSimulationDay);
            this.updatePreviewRingHullSourcesHF2R2(asset.ringVisualVISCIV6g,planet,true);
            updateOrbitalRingNightLightsVISCIV6g(asset.ringVisualVISCIV6g,stellar,hasOrbitalHullLightingHF2R2(asset.ringVisualVISCIV6g));
          }
          // Keep the existing night metal/emission response, but do not
          // apply a second atmospheric extinction on the host's orbital assets.
          enhanceSurfaceOrbitalLights39(asset.materials,asset.ringVisualVISCIV6g,hostEmission39,asset.orbitPivot,asset.infrastructureRoot39,stellar,
            observer?{...observer,opticalDensity01:0}:undefined);
        }
      }
      camera.updateWorldMatrix(true,false);
      if(camera instanceof THREE.PerspectiveCamera)hostCameraHF4=camera;
      // Same order/filter as hostLights in the surface sky. The home flags
      // only gate the urban atlas, not the natural light or eclipses.
      const hostSourcesHF4=this.colonyHostSources403.filter(source=>source.physicallyResolved!==false&&
        Number.isFinite(source.weight01)&&source.weight01>0&&Number.isFinite(Math.hypot(source.x,source.y,source.z))&&Math.hypot(source.x,source.y,source.z)>1e-12);
      binding.orbitalHomeFlagsView?.set(0,0);
      let homeIndexHF4=0;
      for(let i=0;i<3;i++){
        const light=lights[i];
        const direction=binding.lightDirectionsView[i]!;
        if(light)direction.set(light.direction.x,light.direction.y,light.direction.z)
          .transformDirection(camera.matrixWorldInverse);
        else direction.set(1,0,0);
        binding.lightWeightsView.setComponent(i,light?.gain??0);
        hostUnoccludedWeightsHF4.setComponent(i,light?Math.max(light.gain,THREE.MathUtils.clamp(hostSourcesHF4[i]?.weight01??light.gain,0,4)):0);
        binding.lightColorsView?.[i]?.set(light?.colorHex??'#ffffff');
        if(light&&hostSourcesHF4[i]?.isOrbitalHost&&homeIndexHF4<2&&binding.orbitalHomeDirectionsView&&binding.orbitalHomeFlagsView){
          binding.orbitalHomeDirectionsView[homeIndexHF4]!.copy(direction);
          binding.orbitalHomeFlagsView.setComponent(homeIndexHF4,THREE.MathUtils.clamp(light.transmission,0,1));
          homeIndexHF4++;
        }
      }
    };
    return {object,nativeRadius:coreExtentRadius,coreExtentRadius,hostAtlasHF5R1,solidInscribedRadiusHF4:Math.min(shape.x,shape.y,shape.z),optionalSkyLayers,updateOptics,updateHostAtmosphereHF1:(density:number,night:number,elevation:number,background:THREE.Color)=>{
        hostAtmosphereHF1.update(density,night,elevation,background);
        // Mesh emissions use HOSTVIS's existing shader. The colony billboards
        // are sprites, so apply the same contrast transmission explicitly.
        hostEmissionTransmissionHF4=1-hostAtmosphericVeilHF1(density,night,elevation);
      },
      ...(rings&&planet.ring?{naturalRingsHF4:{object:rings.group,bands:hf4RingBands(scientificRingPresentation(planet.ring),rings.bandSpecs)}}:{}),
      ...(gasvisHostHF3||hostCivilHF4?{updateDetailHF3:(pixels:number)=>{
        if(gasvisHostHF3&&this.renderer)gasvisHostHF3.update(pixels,this.renderer);
        if(!hostCivilHF4)return;
        hostCivilHF4.group.visible=pixels>0;
        if(!(pixels>0)||!hostCameraHF4)return;
        // Called after the host's projected position, scale and orientation
        // are final. Use the existing LOD and equipment visibility curves.
        object.updateWorldMatrix(true,false);
        hostCivilHF4.updateProjectedDiameterPixels(pixels);
        // This fix restores emission only, not additional daytime geometry.
        for(const mesh of hostBridgesHF4)mesh.visible=false;
        hostCivilHF4.updateColonialNightLighting386c3(hostLightsViewHF4,hostUnoccludedWeightsHF4,
          hostCameraHF4.matrixWorldInverse,hostCameraHF4,this.canvasRef.nativeElement.clientHeight||720,hostRemainingWeightsHF4,object.scale.x);
        for(const beacon of hostBeaconsHF4){
          // The existing updater restores opacity from exposure every frame.
          beacon.material.opacity*=hostEmissionTransmissionHF4;
        }
      }}:{}),
      resources:[...(gasvisHostHF3?[gasvisHostHF3]:[]),{dispose:()=>restoreSurfaceOrbitalLights39(hostEmission39)},...(hostSnowHF4?[hostSnowHF4]:[]),geometry,...opticalGeometries,appearance.material,...appearance.resources,...(hostCivilHF4?.resources??[]),...(rings?.resources??[]),...(orbital39?.resources??[])]};
  }
  private colonyHostPlanetHF11R1():ScientificPlanetPreviewVisual|null{
    return this.model.kind===ScientificBodyPreviewKind.MOON?this.model.hostPlanet:
      this.model.kind===ScientificBodyPreviewKind.PLANET?this.model.primary:null;
  }
  colonyHostModeHF11():boolean{return this.colonyInspectedMoonHF11R1!==null;}
  private colonyCelestialNameHF11():string{const id=this.colonyMoonSelectedIdN2();return this.isMegaTargetHF5(id)?'la megaestación':id==='host-planet'?'el planeta anfitrión':'la luna';}
  /** 40.2: measure the current eye over the existing surface. Keep optical
   * exaggeration out of radial geometry; missing datum is explicitly unknown.
   * Cache only body-fixed coordinates for this site/mesh/context/eye. */
  private updateSkyObserver402():void{
    this.skyObserverSample402=null;this.skyObserverOffsetWorld402=null;
    const index=this.colonyInspectionIndexCOLVIS2();if(index===null)return;
    const site=this.activeSurfaceSite39(index),mesh=this.activeSurfaceMesh39(index);
    const radiusEarth=this.colonyInspectedMoonHF11R1?.radiusEarth??this.colonyInspectedPlanetHF11R1?.radiusEarth;
    if(!site||!mesh||!radiusEarth||!Number.isFinite(radiusEarth)||radiusEarth<=0)return;
    const context=this.colonySurfaceContextT7e;
    const aerial=this.aerialPoseCacheHF1;
    const pose=aerial&&aerial.site===site.site?aerial.pose:null;
    const eye=this.colonyCameraModeN2()==='FREE'?this.colonyFreeEyeLocalN2:pose?.eye;
    const anchor=this.surfaceNavAnchor39??this.surfaceObserverLocal39;
    const key=[eye?.x,eye?.y,eye?.z,anchor?.x,anchor?.y,anchor?.z,radiusEarth,site.bodyRadiusScene,this.colonyCameraModeN2()].join(':');
    const cached=this.skyObserverCache402;
    let sample=cached&&cached.site===site.site&&cached.mesh===mesh&&cached.context===context&&cached.key===key?cached.sample:null;
    if(!sample){
      const ground=eye?context?.sampleGroundAt(eye.x,eye.z)??null:null;
      const measured=eye&&ground!==null&&Number.isFinite(ground);
      // If the aerial eye lies outside loaded terrain, retain the navigable
      // anchor, not an invented physical height or camera projection distance.
      const point=measured&&eye&&ground!==null?new THREE.Vector3(eye.x,ground,eye.z):anchor?.clone()??new THREE.Vector3();
      const contact=context?.environmentWaterContact396?.(point.x,point.z);
      if(contact?.referenceY!=null)point.y=contact.referenceY;
      const local=mesh.worldToLocal(site.site.localToWorld(point));
      const frame=skyFrameFromDirection402(local);if(!frame)return;
      const height=measured&&eye&&ground!==null?aerialAltitudeMetersHF4i(eye.y,ground,site.bodyRadiusScene,radiusEarth):null;
      // The global elevation maps are reconstructed and their zero is not
      // calibrated to the scientific mean radius. Preserve the reference
      // sphere instead of adding exaggerated terrain or an unknown datum.
      sample=skyObserver402(frame,radiusEarth*SKY_EARTH_RADIUS_KM_402*1000,null,height);
      if(!sample)return;
      this.skyObserverCache402={site:site.site,mesh,context,key,sample};
    }
    this.skyObserverSample402=sample;
    const v=sample.positionBodyRadii;
    this.skyObserverOffsetWorld402=new THREE.Vector3(v.x,v.y,v.z).applyQuaternion(mesh.getWorldQuaternion(new THREE.Quaternion()));
  }

  private updateColonyMoonProjectionN2():void{
    this.colonyMegaHF5=null;
    const site=this.colonyNightSiteN1;
    if(!this.colonyNightN1||!site||!this.camera||!this.root||
      (this.model.kind!==ScientificBodyPreviewKind.PLANET&&this.model.kind!==ScientificBodyPreviewKind.MOON))return;
    this.scene?.updateMatrixWorld(true);
    this.root.updateWorldMatrix(true,false);
    site.updateWorldMatrix(true,false);
    const entry=this.naturalSurfaceSite39?.site===site?this.surfaceHost39:
      this.infrastructureVisuals.find(e=>e.visual.colonialSitesCOLVIS2.some(c=>c.site===site));
    if(!entry)return;
    const centre=entry.surfaceMesh.getWorldPosition(new THREE.Vector3());
    const siteWorld=site.getWorldPosition(new THREE.Vector3());
    const rotation=this.root.getWorldQuaternion(new THREE.Quaternion());
    this.updateSkyObserver402();
    const observerOffset=this.skyObserverOffsetWorld402?.clone()??siteWorld.clone().sub(centre).normalize();
    const siteUnit=observerOffset.clone().applyQuaternion(rotation.clone().invert());
    const moons:ColsurfN1Moon[]=[];
    // Replicas in the sky use the same body orientation as the orbital view.
    // Includes axial tilt and the HF11R3 synchronous phase, never camera time.
    const skyOrientationHF12=(kind:'planet'|'moon',spin:ScientificMoonPreviewVisual['spin']|ScientificPlanetPreviewVisual['spin'])=>
      rotation.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),systemSceneBodyAxialTiltRadians(spin)))
        .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),this.displaySpinRadians(kind,spin)));
    const orientation=site.getWorldQuaternion(new THREE.Quaternion());
    const up=new THREE.Vector3(0,1,0).applyQuaternion(orientation).normalize();
    const tangentX=new THREE.Vector3(1,0,0).applyQuaternion(orientation).normalize();
    const tangentZ=new THREE.Vector3(0,0,1).applyQuaternion(orientation).normalize();
    const horizon=(direction:THREE.Vector3,angle:number)=>hf11r3Horizon(direction,up,tangentX,tangentZ,angle)??undefined;
    this.colonyHostGeometryHF11R3=null;
    const activePlanet=this.colonyInspectedPlanetHF11R1;
    const activeMoon=this.colonyInspectedMoonHF11R1;
    if(activePlanet)for(const {moon,motion} of this.colonyMoonOrbitsN1){
      // HF11R3: conservar la fase individual visible al entrar. Todas las
      // lunas avanzan por el mismo incremento físico durante la inspección.
      const pos=SystemOrbitalMotionEngine.positionAtSimulationDay(
        motion,this.lunarDayHF11R3(moon));
      if(!(activePlanet.radiusEarth>0&&moon.radiusEarth>0))continue;
      const geometry=skyRelative402({x:pos.xAu,y:pos.yAu,z:pos.zAu},siteUnit,moon.radiusEarth/activePlanet.radiusEarth,{x:0,y:0,z:0});
      if(!geometry||geometry.angularRadiusRadians===null||geometry.angularRadiusRadians<=0)continue;
      const direction=new THREE.Vector3(geometry.direction.x,geometry.direction.y,geometry.direction.z).applyQuaternion(rotation);
      const angularRadius=geometry.angularRadiusRadians;
      moons.push({id:String(moon.moonOrdinal),label:moon.title,
        directionWorld:direction,horizonHF11R3:horizon(direction,angularRadius),
        angularRadiusRadians:angularRadius,distancePlanetRadii:geometry.distance,parallaxRadians402:geometry.parallaxRadians,
        // Explicit physical angle selects the exact full-volume sky projection.
        ...(lunarvisSolidHostRadius(activePlanet.surfaceStyle,activePlanet.giantAtmosphere,activePlanet.radiusEarth)!==undefined
          ?{visualAngularRadiusRadians:angularRadius}:{}),
        centrePlanetRadiiWorld:new THREE.Vector3(pos.xAu,pos.yAu,pos.zAu).applyQuaternion(rotation),
        hostRadiusEarth:activePlanet.radiusEarth,
        colorHex:moon.presentationBaseColorHex,
        albedo4011:nightMoonAlbedo4011(moon.surfaceStyle,moon.presentationIceCoverage01,moon.presentationLiquidCoverage01),
        orientationWorldHF12:skyOrientationHF12('moon',moon.spin),
        presentation:moonPresentation(moon)});
    }
    const planet=this.colonyHostPlanetHF11R1();
    if(activeMoon&&planet&&activeMoon.orbit.orbitalPeriodDays>0&&activeMoon.orbit.semiMajorAxisPlanetRadii>0){
      const pos=SystemOrbitalMotionEngine.positionAtSimulationDay(localScientificMoonMotion(activeMoon,1),this.lunarDayHF11R3(activeMoon));
      const physicalCentre=new THREE.Vector3(pos.xAu,pos.yAu,pos.zAu).applyQuaternion(rotation);
      const geometry=hf11r1HostGeometry(physicalCentre,observerOffset,activeMoon.radiusEarth*observerOffset.length(),planet.radiusEarth);
      if(geometry){
        const directionWorld=new THREE.Vector3(geometry.direction.x,geometry.direction.y,geometry.direction.z);
        const rank=hf11r2Rank(activeMoon,this.lunarModelsHF11R3());
        this.colonyHostGeometryHF11R3={distance:geometry.distancePlanetRadii,rank,planetRadiusEarth:planet.radiusEarth};
        // The reflected palette is a deterministic optical proxy, not a
        // persisted albedo. Weight the available atlas coverage in linear RGB.
        const ocean=THREE.MathUtils.clamp(planet.surface?.surfaceLiquidWaterCoverageFraction01??0,0,1);
        const ice=THREE.MathUtils.clamp(planet.surface?.surfaceIceCoverageFraction01??0,0,1-ocean);
        const clouds=THREE.MathUtils.clamp(planet.surface?.presentationCloudCoverageFraction01??0,0,1);
        const base=hf11r4LinearHex(planet.baseColorHex);
        const color=new THREE.Color(base.r,base.g,base.b);
        const oceanColor=new THREE.Color('#287ac6'),iceColor=new THREE.Color('#bfd8e9');
        color.multiplyScalar(1-ocean-ice);
        const surfaceColor=new THREE.Color(color.r+oceanColor.r*ocean+iceColor.r*ice,
          color.g+oceanColor.g*ocean+iceColor.g*ice,color.b+oceanColor.b*ocean+iceColor.b*ice);
        surfaceColor.lerp(new THREE.Color('#d2dbe4'),clouds*.32);
        const albedo=planet.giantAtmosphere?planet.giantAtmosphere.referenceBondAlbedo01*2/3:THREE.MathUtils.clamp(.22*(1-ocean-ice)+.12*ocean+.65*ice+clouds*.18,.06,.75);
        const occluders:{centre:THREE.Vector3;radius:number}[]=[{centre:physicalCentre.clone(),radius:activeMoon.radiusEarth/planet.radiusEarth}];
        const solidHost=lunarvisSolidHostRadius(planet.surfaceStyle,planet.giantAtmosphere,planet.radiusEarth)!==undefined;
        const hostVisualAngle=solidHost?hf11r2SolidHostAngleHF1(geometry.angularRadiusRadians,planet.radiusEarth,rank):hf11r2HostAngle(geometry.angularRadiusRadians,planet.radiusEarth,rank);
        // Fiche and local sky must use the same presentation ruler for the
        // relative placement of ring bands. No change to physical coordinates.
        let ringReferenceDistance405HF2:number|undefined;
        if(planet.ring&&!solidHost){
          if(this.hostRingFicheLayout405HF2?.model!==this.model){
            this.hostRingFicheLayout405HF2={model:this.model,layout:viscorbLocalOrbitLayoutV1(this.lunarModelsHF11R3().map(moon=>({
              periapsisPlanetRadii:moon.orbit.periapsisPlanetRadii,apoapsisPlanetRadii:moon.orbit.apoapsisPlanetRadii,radiusEarth:moon.radiusEarth,
            })),planet.ring.outerRadiusPlanetRadii)};
          }
          ringReferenceDistance405HF2=hostRingFicheDistance405HF2(this.hostRingFicheLayout405HF2.layout,geometry.distancePlanetRadii,
            activeMoon.orbit.periapsisPlanetRadii,activeMoon.radiusEarth*observerOffset.length()/planet.radiusEarth,
            Math.max(planet.equatorialScale,planet.polarScale));
        }
        const hostMoon:ColsurfN1Moon={id:'host-planet',label:planet.title,directionWorld,orientationWorldHF12:skyOrientationHF12('planet',planet.spin),horizonHF11R3:horizon(directionWorld,geometry.angularRadiusRadians),
          angularRadiusRadians:geometry.angularRadiusRadians,distancePlanetRadii:geometry.distancePlanetRadii,ringReferenceDistance405HF2,
          parallaxRadians402:skyRelative402({x:0,y:0,z:0},geometry.observer,1,physicalCentre)?.parallaxRadians,
          visualAngularRadiusRadians:hostVisualAngle,colorHex:planet.baseColorHex,
          reflectionHF11R4:{albedo,color:{r:surfaceColor.r,g:surfaceColor.g,b:surfaceColor.b},
            observer:new THREE.Vector3(geometry.observer.x,geometry.observer.y,geometry.observer.z),occluders},hostRadiusEarth:planet.radiusEarth,createVisual:()=>this.createColonyHostVisualHF11(planet)};
        const fittedHostAngle405HF1=planet.ring&&this.camera?
          this.colonyNightN1?.hostOpticalAngle405HF1?.(hostMoon,this.camera):undefined;
        const effectiveHostAngle=fittedHostAngle405HF1??hostVisualAngle;
        moons.push(fittedHostAngle405HF1===undefined?hostMoon:{...hostMoon,requestedHostAngularRadius405HF1:hostVisualAngle,visualAngularRadiusRadians:effectiveHostAngle});
        // Same physical observer for the host and all sibling moons.
        const observer=new THREE.Vector3(geometry.observer.x,geometry.observer.y,geometry.observer.z);
        for(const {moon,motion} of this.colonyMoonOrbitsN1){
          const p=SystemOrbitalMotionEngine.positionAtSimulationDay(motion,this.lunarDayHF11R3(moon));
          const siblingCentre=new THREE.Vector3(p.xAu,p.yAu,p.zAu).applyQuaternion(rotation);
          const radius=moon.radiusEarth/planet.radiusEarth;
          if(!(radius>0))continue;
          const sibling=skyRelative402(siblingCentre,observer,radius,physicalCentre);
          if(!sibling||sibling.angularRadiusRadians===null)continue;
          const distance=sibling.distance,angle=sibling.angularRadiusRadians;
          const visualAngle=solidHost?hf11r2SolidSiblingAngleHF1(angle):hf11r2SiblingAngle(angle);
          const physicalDirection=new THREE.Vector3(sibling.direction.x,sibling.direction.y,sibling.direction.z);
          const visualDirection=solidHost?hf11r6SiblingDirection(directionWorld,physicalDirection,geometry.angularRadiusRadians,effectiveHostAngle,angle,visualAngle):hf11r6SiblingDirection(directionWorld,physicalDirection,geometry.angularRadiusRadians,effectiveHostAngle,angle,visualAngle);
          occluders.push({centre:siblingCentre,radius});
          moons.push({id:String(moon.moonOrdinal),label:moon.title,directionWorld:physicalDirection,visualDirectionWorldHF6:visualDirection,horizonHF11R3:horizon(physicalDirection,angle),
            angularRadiusRadians:angle,distancePlanetRadii:distance,parallaxRadians402:sibling.parallaxRadians,visualAngularRadiusRadians:visualAngle,
            centrePlanetRadiiWorld:siblingCentre,hostRadiusEarth:planet.radiusEarth,
            colorHex:moon.presentationBaseColorHex,albedo4011:nightMoonAlbedo4011(moon.surfaceStyle,moon.presentationIceCoverage01,moon.presentationLiquidCoverage01),orientationWorldHF12:skyOrientationHF12('moon',moon.spin),presentation:moonPresentation(moon)});
        }
      }
    }
    const mega=planet&&this.surfaceOrbitalVisible39()?this.megaPlanHF5(planet):null;
    const megaObserver=activePlanet?observerOffset:moons.find(m=>m.id==='host-planet')?.reflectionHF11R4?.observer;
    if(mega&&planet&&megaObserver){
      const axial=rotation.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),systemSceneBodyAxialTiltRadians(planet.spin)));
      const days=this.localSimulationDay-(this.colonyPlanetSkyHF14?.simulation.epochSimulationDay??this.localOrbitEpochSimulationDay);
      const radiusHF6=megaSurfaceOrbitRadiusHF6(mega.plan,this.lunarModelsHF11R3(),planet.radiusEarth);
      const orbit=megaOrbitHF5(mega.plan,days,axial,radiusHF6);
      const direction=orbit.centre.clone().sub(megaObserver),distance=direction.length();
      if(Number.isFinite(distance)&&distance>0)this.colonyMegaHF5={id:`mega:${mega.plan.id}`,label:mega.label,plan:mega.plan,seed:mega.seed,
        direction:direction.normalize(),distancePlanetRadii:distance,orientation:orbit.orientation,centre:orbit.centre,hostRadiusEarth:planet.radiusEarth};
    }
    this.colonyProjectedMoonsN2=moons;
    const moonTargets=colsurfN2HF8MoonTargets(moons,[...(activeMoon&&planet?[{id:'host-planet',label:planet.title}]:[]),...this.colonyMoonOrbitsN1.map(({moon})=>({id:String(moon.moonOrdinal),label:moon.title}))]);
    const targets=this.colonyMegaHF5?[...moonTargets,{id:this.colonyMegaHF5.id,label:this.colonyMegaHF5.label}]:moonTargets;
    const previous=this.colonyMoonTargetsN2();
    if(targets.length!==previous.length||targets.some((target,i)=>target.id!==previous[i]?.id||target.label!==previous[i]?.label)){
      this.colonyMoonTargetsN2.set(targets);
      const selected=this.colonyMoonSelectedIdN2();
      if(selected!==null&&!targets.some(target=>target.id===selected))this.resetColonyMoonFocusN2();
    }
  }

  toggleColonyHostDiagnosticHF11R3():void{
    this.colonyHostDiagnosticOpenHF11R3.update(open=>!open);
    this.colonyHostDiagnosticTickHF11R3=-Infinity;
  }
  private updateColonyHostDiagnosticHF11R3():void{
    if(!this.colonyHostDiagnosticOpenHF11R3()||!this.colonyInspectedMoonHF11R1)return;
    const now=performance.now();
    if(now-this.colonyHostDiagnosticTickHF11R3<250)return;
    this.colonyHostDiagnosticTickHF11R3=now;
    const moon=this.colonyInspectedMoonHF11R1,planet=this.colonyHostPlanetHF11R1();
    const host=this.colonyProjectedMoonsN2.find(m=>m.id==='host-planet');
    const geom=this.colonyHostGeometryHF11R3,horizon=host?.horizonHF11R3;
    const render=this.colonyNightN1?.moonRenderStateHF11R3('host-planet');
    const referenceReflectionHF4=this.colonyNightN1?.reflectionHF11R4();
    const reflection=this.colonyNightN1?.effectiveReflectionHF4();
    const degrees=(rad:number)=>`${(rad*180/Math.PI).toFixed(2)}°`;
    const labels={ABOVE:'Disco sobre el horizonte',PARTIAL:'Disco parcialmente visible',TANGENT:'Tangente al horizonte',BELOW:'Bajo el horizonte'};
    const rows=[
      {label:'Reloj astronómico',value:skyClockSummary401(this.skyTimeMode401(),this.colonySpeedHF12().factor,this.colonyTimeDirectionHF15(),this.colonyAnimationPausedN2())},
      {label:'Tiempo de presentación acumulado',value:`${this.colonySkyElapsedRealSecondsN1.toFixed(5)} s equivalentes a la cadencia máxima`},
      {label:'Factor del ritmo de exploración respecto al máximo',value:this.skyTimeMode401()==='INSPECTION'?String((this.visualClock407?this.colonySpeedHF12().factor/2880:hf12RelativeSpeed(this.colonySpeedIndexHF12()))*this.colonyTimeDirectionHF15()):'No aplicable'},
      {label:'Planeta anfitrión',value:planet?.title??'No disponible'},
      {label:'Luna colonizada',value:moon.title},
      {label:'Orden orbital',value:geom?String(geom.rank):'No disponible'},
      {label:'Rotación',value:moon.spin.isSynchronized?'Sincronizada':'Independiente'},
      {label:'Elevación',value:horizon?degrees(horizon.elevation):'No disponible'},
      {label:'Azimut local (+Z → +X)',value:horizon?.azimuth!=null?degrees(horizon.azimuth):'Indefinido / no disponible'},
      {label:'Distancia',value:geom?`${geom.distance.toFixed(5)} radios planetarios · ${Math.round(geom.distance*geom.planetRadiusEarth*6371).toLocaleString('es-ES')} km`:'No disponible'},
      {label:'Diámetro físico',value:host?degrees(2*host.angularRadiusRadians):'No disponible'},
      {label:'Diámetro visual (envolvente)',value:host?degrees(2*(host.visualAngularRadiusRadians??host.angularRadiusRadians)):'No disponible'},
      {label:'Magnificación efectiva',value:host?`×${((host.visualAngularRadiusRadians??host.angularRadiusRadians)/host.angularRadiusRadians).toFixed(2)}`:'No disponible'},
      {label:'Horizonte',value:horizon?labels[horizon.state]:'Datos astronómicos insuficientes'},
      {label:'Iluminación del disco',value:render?.illumination??'No evaluada'},
      {label:'Proyección',value:render?.reason??'No disponible'},
      {label:'Recorte visual',value:render?.horizonHF11R4??'No disponible'},
      {label:'Tránsitos / ocultaciones',value:render?.compositionHF11R4??'No disponible'},
      {label:'Luz reflejada relativa (aprox.)',value:reflection?`${(100*reflection.physical01).toFixed(4)} %`:'No disponible'},
      {label:'Luz reflejada visual de referencia',value:referenceReflectionHF4?`${(100*referenceReflectionHF4.visual01).toFixed(2)} %`:'No disponible'},
      {label:'Luz reflejada visual efectiva',value:reflection?`${(100*reflection.visual01).toFixed(2)} %`:'No disponible'},
      {label:'Ganancia direccional / hemisférica',value:reflection?`${hf11r5ReflectionLights(reflection.visual01).directional.toFixed(4)} / ${hf11r5ReflectionLights(reflection.visual01).hemisphere.toFixed(4)}`:'No disponible'},
      {label:'Fase reflectante ponderada',value:reflection?`${(100*reflection.phase01).toFixed(2)} %`:'No disponible'},
      {label:'Fuentes directas (ganancia relativa)',value:this.colonyNightN1?.directDiagnosticHF11R4()??'No disponible'},
      {label:'Color reflejado',value:reflection&&reflection.visual01>0?`#${new THREE.Color(reflection.color.r,reflection.color.g,reflection.color.b).getHexString()}`:'Sin contribución'},
      {label:'Visibilidad del objeto',value:render?.active?'Habilitado (sin verificar píxeles)': 'No habilitado'},
      {label:'Encuadre',value:render?.active?(render.inFrame?'Volumen en el frustum':'Fuera del campo de visión'):'No evaluado'},
    ];
    this.colonyHostDiagnosticHF11R3.set(rows);
  }
  toggleColonyEclipseDiagnosticHF14():void{
    this.colonyEclipseDiagnosticOpenHF14.update(open=>!open);
    this.colonyEclipseDiagnosticTickHF14=-Infinity;
    if(this.colonyEclipseDiagnosticOpenHF14())this.updateColonyEclipseDiagnosticHF14();
  }
  private updateColonyEclipseDiagnosticHF14():void{
    if(!this.colonyEclipseDiagnosticOpenHF14())return;
    const now=performance.now();
    if(now-this.colonyEclipseDiagnosticTickHF14<250)return;
    this.colonyEclipseDiagnosticTickHF14=now;
    const rows=this.colonyNightN1?.eclipseDiagnosticHF14?.()??[];
    const sources=this.colonyNightN1?.localSourcesHF11R4()??[];
    const namedBodies=[...(this.colonyPlanetSkyHF14?.stars??[]).map(star=>({id:star.id,label:star.title})),
      ...this.colonyProjectedMoonsN2.map(moon=>({id:moon.id,label:moon.label})),
      ...this.colonyProjectedPlanetsHF14.map(planet=>({id:planet.id,label:planet.label}))];
    const summary4011=surfaceLightSummaryHF4(rows,sources,namedBodies,
      this.colonyNightN1?.dayState401?.()?.state??null,this.colonyAnimationPausedN2(),this.colonyTimeDirectionHF15());
    this.surfaceLightSummaryHF4.set({...summary4011,rows:[...summary4011.rows,...(this.colonyNightN1?.naturalNightDiagnostic4011?.()??[])]});
    const site=this.colonyNightSiteN1;
    const exposure=site?colsurfN2HF7Exposure(new THREE.Vector3(0,1,0).applyQuaternion(site.getWorldQuaternion(new THREE.Quaternion())),sources,true):null;
    const activity=colsurfN2HF10Activity(exposure);
    this.colonyEclipseDiagnosticHF14.set([...rows,
      {label:'Luces coloniales HF10 (intensidad relativa)',value:this.colonyLightingHF10?`${(100*(activity-.08)/.92).toFixed(2)} %`:'No disponible (balizas de respaldo)'},
      {label:'Control de luces',value:exposure===null?'Fuentes sin resolver; señalización mínima':'Exposición directa y difusa restante; independiente de planetshine'},
      {label:'Reloj astronómico',value:skyClockSummary401(this.skyTimeMode401(),this.colonySpeedHF12().factor,this.colonyTimeDirectionHF15(),this.colonyAnimationPausedN2())}]);
  }
  private updateColonyPlanetProjectionHF14():void{
    this.colonyProjectedStars402=[];
    this.colonyExtraOccluders403=[];
    // Never use the preceding frame as the reference: time reversal and
    // changes of observer must reconstruct the same field deterministically.
    this.colonyStellarSourcesN1=this.colonyReferenceSources403;
    this.colonyHostSources403=this.colonyReferenceSources403;
    const snapshot=this.colonyPlanetSkyHF14,site=this.colonyNightSiteN1;
    const planet=this.colonyInspectedPlanetHF11R1??this.colonyHostPlanetHF11R1();
    if(!snapshot||!site||!this.colonyNightN1||!planet||!(planet.radiusEarth>0)){
      this.colonyProjectedPlanetsHF14=[];return;
    }
    // The local host/moon geometry already uses the shared clock, including
    // synchronous spin and the lunar observer's offset from the host centre.
    const up=new THREE.Vector3(0,1,0).applyQuaternion(site.getWorldQuaternion(new THREE.Quaternion()));
    const hostObserver=this.colonyProjectedMoonsN2.find(m=>m.id==='host-planet')?.reflectionHF11R4?.observer;
    if(this.colonyInspectedMoonHF11R1&&!hostObserver){this.colonyProjectedPlanetsHF14=[];return;}
    const offset=(hostObserver?.clone()??this.skyObserverOffsetWorld402?.clone()??up.multiplyScalar(1.000001)).multiplyScalar(planet.radiusEarth*EARTH_RADIUS_AU_HF14);
    this.colonyProjectedPlanetsHF14=projectColsurfPlanetsHF14(snapshot,planet.planetId,this.localSimulationDay,this.colonyReferenceSources403,offset,
      stars=>{this.colonyProjectedStars402=stars;},{referenceDay:this.colonyOrbitEpochSimulationDayN1,previous:this.colonyStellarFrame403,
        ...(this.visualClock407?{physical407:true,orientation407:this.orientation407()}:{}),
        onFrame:frame=>{this.colonyStellarFrame403=frame;},nightReflection4011:true});
    this.colonyStellarSourcesN1=skyDynamicSources403(this.colonyReferenceSources403,this.colonyProjectedStars402,snapshot.stars.length,!!this.visualClock407);
    this.colonyHostSources403=skyHostSources403(this.colonyStellarSourcesN1);
    // A non-emitting or otherwise unbound stellar body may occult another
    // source, but must never become a synthetic DirectionalLight.
    const bound=new Set(this.colonyStellarSourcesN1.filter(s=>s.geometry403&&s.physicallyResolved!==false).map(s=>s.sourceStarId));
    this.colonyExtraOccluders403=this.colonyProjectedStars402.flatMap(star=>{
      if(bound.has(star.id)||star.angularRadius===null||star.angularRadius<=0)return [];
      // Do not duplicate an unresolved legacy luminous source.
      if(this.colonyStellarSourcesN1.some(s=>s.sourceStarId===star.id&&s.weight01>0))return [];
      return [{id:`physical-star:${star.id}`,direction:star.direction,physicalAngle:star.angularRadius,visualAngle:0,
        distance:star.distanceAu/EARTH_RADIUS_AU_HF14,physicalOnly403:true}];
    });
  }

  private colonyOrbitalNightFillSourcesHF4():readonly OrbitalNightFillSource39[]{
    const site=this.colonyNightSiteN1;
    const planet=this.colonyInspectedPlanetHF11R1;
    if(!site||!planet)return [];
    const observer=site.getWorldPosition(new THREE.Vector3());
    const stars=this.colonyHostSources403.filter(source=>source.physicallyResolved!==false&&source.weight01>0)
      .map(source=>({direction:new THREE.Vector3(source.x,source.y,source.z),weight:source.weight01,color:source.sourceStarColorHex}));
    const result:OrbitalNightFillSource39[]=[];
    for(const binding of this.artificialSatelliteBindings){
      if(binding.ownerPlanetId!==String(planet.planetId))continue;
      const ring=binding.ringVisualVISCIV6g;
      const root=binding.infrastructureRoot39;
      const centre=root.getWorldPosition(new THREE.Vector3());
      // Radius is in the same scene units as the actual ring mesh.
      const worldScale=root.getWorldScale(new THREE.Vector3()).x;
      const hostRadius=ring?.planetShadowVISCIV6m
        ?ring.planetShadowVISCIV6m.planetRadiusScene*worldScale:observer.distanceTo(centre);
      if(!Number.isFinite(hostRadius)||hostRadius<=0)continue;
      const occluders:OrbitalReflectingOccluderHF4a[]=[{centre,radius:hostRadius}];
      for(const moon of this.colonyProjectedMoonsN2){
        if(!moon.centrePlanetRadiiWorld||!moon.distancePlanetRadii)continue;
        const radius=Math.sin(moon.angularRadiusRadians)*moon.distancePlanetRadii*hostRadius;
        if(radius>0)occluders.push({centre:moon.centrePlanetRadiiWorld.clone().multiplyScalar(hostRadius).add(centre),radius});
      }
      if(ring?.nightBeaconsVISCIV6g){
        const points=orbitalRingSamplePointsHF4a(ring.nightBeaconsVISCIV6g);
        if(!points.length)continue;
        for(const point of points){
          // Effective reflecting strip; visual approximation, not photometry.
          const arc=2*Math.PI*point.distanceTo(centre)/points.length;
          const area=arc*hostRadius*.16;
          const sample=orbitalReflectingSampleHF4a(point,observer,area,stars,occluders,.27,
            ring.beaconColorVISCIV6g??0xb7cffd);
          if(sample)result.push(sample);
        }
      }else{
        const child=binding.orbitPivot.children[0];
        if(!child)continue;
        const point=child.getWorldPosition(new THREE.Vector3());
        // Small satellites/stations must never contribute like a giant ring.
        const sample=orbitalReflectingSampleHF4a(point,observer,hostRadius**2*.0004,stars,occluders,.035,0xb7cffd);
        if(sample)result.push(sample);
      }
    }
    return result;
  }

  private naturalNightContext4011():NightContext4011|undefined{
    const planet=this.colonyInspectedPlanetHF11R1??this.colonyHostPlanetHF11R1();
    const moon=this.colonyInspectedMoonHF11R1,offset=this.skyObserverOffsetWorld402;
    if(!planet||!offset||!this.root||!(planet.radiusEarth>0))return undefined;
    const radius=moon?.radiusEarth??planet.radiusEarth;
    if(!(radius>0))return undefined;
    const observerBody={id:'observer-body',centre:offset.clone().multiplyScalar(-radius),radius};
    const host=this.colonyProjectedMoonsN2.find(m=>m.id==='host-planet');
    const centre=moon?host?.directionWorld.clone().multiplyScalar((host.distancePlanetRadii??0)*planet.radiusEarth):observerBody.centre;
    const ring=planet.ring;
    const normal=host?.orientationWorldHF12?new THREE.Vector3(0,1,0).applyQuaternion(host.orientationWorldHF12):
      new THREE.Vector3(0,1,0).applyQuaternion(this.root.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),systemSceneBodyAxialTiltRadians(planet.spin))));
    return {observerBody,...(centre&&ring?{ring:{centre,normal,inner:ring.innerRadiusPlanetRadii*planet.radiusEarth,
      outer:ring.outerRadiusPlanetRadii*planet.radiusEarth,opacity:ring.opticalDepth01*ring.bandCount/Math.max(1,ring.bandCount+ring.gapCount),
      albedo:.12+.38*ring.iceFraction01,colorHex:ring.presentationBaseColorHex}}:{})};
  }

  private updateColonyNightSceneN1():void{
    const night=this.colonyNightN1;
    const camera=this.camera;
    if(!night||!camera)return;
    const moons=this.colonyProjectedMoonsN2;
    // The free eye is stored in colony-local coordinates. Pan/zoom, spin,
    // clock direction and camera aim cannot change its measured silhouette.
    const eye=this.colonyCameraModeN2()==='FREE'?this.colonyFreeEyeLocalN2:null;
    const observerHorizonHF15=eye?this.colonySurfaceContextT7e?.horizonHF16(eye):undefined;
    // HF5R3: the aerial sky is centred on the real eye too, not the fixed
    // enclave observer. Reuse its stable local pose and the cached HF16 BVH;
    // do not change the existing stellar, colony or orbital-light horizon.
    const hostEyeHF5R3=eye??this.aerialPoseCacheHF1?.pose.eye;
    const hostObserverHorizonHF5R3=moons.some(m=>m.id==='host-planet'&&m.reflectionHF11R4)&&hostEyeHF5R3
      ?(eye?observerHorizonHF15:this.colonySurfaceContextT7e?.horizonHF16(hostEyeHF5R3))??null:undefined;
    // The info panel may inspect the measured aerial silhouette without
    // changing the approved legacy aerial stellar-light distribution.
    if(this.skyPanelOpen401()&&performance.now()-this.skyPanelTick401>=300){
      const measuredEye=this.skyObserverSample402?.heightMeters!=null?hostEyeHF5R3:null;
      this.skyHorizonProfile402=measuredEye?
        (observerHorizonHF15??hostObserverHorizonHF5R3??this.colonySurfaceContextT7e?.horizonHF16(measuredEye))??null:null;
      this.skyHostHorizonProfile402=this.skyHorizonProfile402;
    }else if(!this.skyPanelOpen401()){this.skyHorizonProfile402=null;this.skyHostHorizonProfile402=null;}
    const observerEarth402=this.colonyInspectedPlanetHF11R1&&this.skyObserverOffsetWorld402?
      this.skyObserverOffsetWorld402.clone().multiplyScalar(this.colonyInspectedPlanetHF11R1.radiusEarth):undefined;
    // Optional identification uses the measured silhouette without altering illumination.
    const identify4010=this.labelsOpen4010?.()===true;
    night.enableSkyCentres4010?.(identify4010,identify4010&&hostEyeHF5R3?
      (observerHorizonHF15??hostObserverHorizonHF5R3??this.colonySurfaceContextT7e?.horizonHF16(hostEyeHF5R3))??null:undefined);
    if(night.configurePhenomena4013){
      const snapshot=this.colonyPlanetSkyHF14,planet=this.colonyInspectedPlanetHF11R1??this.colonyHostPlanetHF11R1();
      const moon=this.colonyInspectedMoonHF11R1;
      const body=moon?undefined:snapshot?.planets.find(p=>p.id===planet?.planetId);
      const gases=moon?lunarOpticalColumn419(moon.environmentFacts396)?.retainedGasComposition:planet?.surface?.retainedGasComposition;
      const gas=(name:string)=>gases?.find(g=>g.gas===name)?.moleFraction01??0;
      const activitySources=(snapshot?.stars??[]).filter(s=>!s.compactHostKind).map(s=>({activity:s.skyActivity4013,distanceAu:this.colonyStellarSourcesN1.find(source=>source.sourceStarId===s.id&&source.physicallyResolved!==false)?.distanceAuHF14}));
      const knownActivity=activitySources.filter(s=>typeof s.activity==='number'&&Number.isFinite(s.activity)&&s.activity>=0&&s.activity<=1).length;
      const surfaceIndex=this.colonyInspectionIndexCOLVIS2();
      const surfaceMesh=surfaceIndex===null?null:this.activeSurfaceMesh39(surfaceIndex);
      night.configurePhenomena4013({galaxy:snapshot?.galaxySky4013??null,magnetic:body?.skyMagnetic4013??null,activity:auroraActivity4013(activitySources),oxygen:gas('OXYGEN'),nitrogen:gas('NITROGEN'),water:gas('WATER_VAPOR'),irradiance:moon?moon.environmentFacts396?.referenceInsolationEarth??null:planet?.opticalReferenceInsolationEarth??null,latitude:this.skyObserverSample402?.frame.latitudeDegrees??null,day:this.localSimulationDay,orientation:this.root?.getWorldQuaternion(new THREE.Quaternion())??null,options:this.phenomenaOptions4013?.()??DEFAULT_PHENOMENA4013,
        auroraBody:!moon&&planet&&snapshot?{identity:`${snapshot.universeSeed}|${snapshot.proceduralIdentity}|${planet.planetId}`,radiusKm:planet.radiusEarth*SKY_EARTH_RADIUS_KM_402,gravity:planet.opticalSurfaceGravityMetersPerSecondSquared??null,hydrogen:gas('HYDROGEN')}:null,
        auroraBodyOrientation:surfaceMesh?.getWorldQuaternion(new THREE.Quaternion())??null,activityCoverage:`${knownActivity}/${activitySources.length} fuentes con perfil disponible`});
    }
    night.update(camera,this.colonyStellarSourcesN1,moons,
      this.canvasRef.nativeElement.clientHeight,this.dysonColonySky,this.colonyProjectedPlanetsHF14,observerHorizonHF15,this.colonyOrbitalNightFillSourcesHF4(),hostObserverHorizonHF5R3,observerEarth402,this.colonyExtraOccluders403,
      this.skyObserverSample402?.altitudeMeters??this.skyObserverSample402?.heightMeters??null,this.skyObserverOffsetWorld402,this.colonyMegaHF5,this.naturalNightContext4011());
    if(this.phenomenaPanel4013&&performance.now()-this.phenomenaTick4013>=300){this.phenomenaTick4013=performance.now();this.phenomenaRows4013?.set(night.phenomenaRows4013?.()??[]);}
    this.updateCalendar409();this.updateSkyPanel401();
    this.colonySurfaceContextT7e?.updateOrbitalNightHF4b?.(night.orbitalObserverHF1b?.(),camera);
    const targets=this.colonyProjectedPlanetsHF14.map(p=>({id:p.id,label:p.label,visible:night.planetVisibleHF14?.(p.id)??false}));
    const previous=this.colonyPlanetTargetsHF14();
    if(targets.length!==previous.length||targets.some((p,i)=>p.id!==previous[i]?.id||p.label!==previous[i]?.label||p.visible!==previous[i]?.visible)){
      this.colonyPlanetTargetsHF14.set(targets);
      const selected=this.colonyPlanetSelectedHF14();
      if(selected!==null&&!targets.some(p=>p.id===selected))this.resetColonyPlanetFocusHF14();
    }
    this.updateColonyHostDiagnosticHF11R3();
    this.updateColonyEclipseDiagnosticHF14();
  }

  /**
   * Solo superficie colonial: N1 publica las transmisiones HF16 medidas
   * desde el enclave y combinadas con HF14. La cámara no interviene en la
   * exposición; la normal local conserva el contrato legado sin perfil.
   */
  private updateColonyStellarHorizonLightingN2():void{
    const gate=this.colonyStellarHorizonGateN2;
    if(!gate)return;
    const site=this.colonyLightingHF10?.site??this.colonyNightSiteN1;
    if(this.colonyInspectionIndexCOLVIS2()===null||!site){
      gate.update(null);
      if(this.visualClock407){
        const sources=this.previewStellarSources()??[];
        this.previewSceneLights.filter((light):light is THREE.DirectionalLight=>light instanceof THREE.DirectionalLight).forEach((light,i)=>{
          const source=sources[i];if(source)light.position.set(source.x,source.y,source.z).multiplyScalar(5);
        });
      }
      return;
    }
    site.updateWorldMatrix(true,false);
    const localUp=new THREE.Vector3(0,1,0)
      .applyQuaternion(site.getWorldQuaternion(new THREE.Quaternion())).normalize();
    const localSources=this.colonyNightN1?.localSourcesHF11R4();
    gate.update(localUp,localSources);
    // Only the aerial ground uses a spatially distributed stellar horizon.
    // Keep the free eye, settlements and the approved orbital bounce intact.
    if(this.camera)this.colonySurfaceContextT7e?.updateAerialStellarHF4d?.(
      this.colonyCameraModeN2()==='ORBIT'&&localSources?(gate.aerialTerrainSourcesHF4d?.(localSources)??[]):[],this.camera,
      this.colonyCameraModeN2()==='ORBIT'?gate.aerialTerrainAmbientHF4e?.():undefined);
  }

  private installFicheOrbitalCivilHF4hR3(visual:Vida38InfrastructureVisual386,light:SystemScenePlanetLightBindingV1):void{
    visual.enableUrbanNightGpuHF4g?.((material,kind,radius)=>installSystemSceneUrbanNightHF4g(material,kind,radius,light));
    // Only new orbital bridge decks receive this material hook. Local solids,
    // roads and facade lights keep the original CPU/material path.
    visual.group.traverse(object=>{
      if(object instanceof THREE.Mesh&&object.name==='HF4h-R2 physical bridges over water only'&&object.material instanceof THREE.MeshStandardMaterial){
        installSystemSceneDayNightMaterialV1(object.material,{...v2SmallBodyDayNightProfile(false),nightFloor01:0},light);
      }
    });
  }

  private updateColonyNightLightsT7c():void{
    if(!this.camera||this.infrastructureVisuals.length===0)return;
    this.camera.updateMatrixWorld(true);
    this.scene?.updateMatrixWorld(true);
    const sources=(this.colonyNightN1?this.colonyHostSources403:this.previewStellarSources());
    const directions:THREE.Vector3[]=[];
    const weights=new THREE.Vector3();
    if(sources?.length){
      for(const source of sources.slice(0,3)){
        const d=new THREE.Vector3(source.x,source.y,source.z);
        if(d.lengthSq()<=1e-12)continue;
        directions.push(d.normalize().transformDirection(this.camera.matrixWorldInverse));
        weights.setComponent(directions.length-1,Math.max(0,Math.min(1,source.weight01)));
      }
    }
    if(directions.length===0){
      directions.push(new THREE.Vector3(4.5,3,5).normalize()
        .transformDirection(this.camera.matrixWorldInverse));
      weights.x=1;
    }
    const exterior=this.colonyInspectionIndexCOLVIS2()===null;
    const nightPreview=this.ficheNightActiveHF4hR4();
    if(exterior)updatePreviewStellarLightBindingVISSURF6(this.orbitalInfrastructureLightHF4hR3,sources??[],this.camera.matrixWorldInverse,nightPreview);
    if(nightPreview)weights.set(0,0,0);
    const height=exterior?(this.canvasRef.nativeElement.clientHeight||500):undefined;
    // A surface's sampled eclipse belongs to the inspected body only.
    // Its geographically distributed emitters use their own radial incidence.
    // Keep the host sky replica and ordinary orbital fiches on their own path.
    const inspection=this.colonyInspectionIndexCOLVIS2();
    const localSources408=inspection!==null?this.colonyNightN1?.localSourcesHF11R4():undefined;
    const activeMesh408=inspection!==null?this.activeSurfaceMesh39(inspection):null;
    const localDirections408:THREE.Vector3[]=localSources408?[]:directions;
    const localWeights408=localSources408?new THREE.Vector3():weights;
    const localBaseWeights408=localSources408?new THREE.Vector3():weights;
    if(localSources408){
      for(const source of localSources408){
        if(localDirections408.length>=3)break;
        if(source.physicallyResolved===false)continue;
        const direction=new THREE.Vector3(source.x,source.y,source.z);
        if(!Number.isFinite(direction.lengthSq())||direction.lengthSq()<=1e-12)continue;
        localBaseWeights408.setComponent(localDirections408.length,Number.isFinite(source.weight01)?Math.max(0,source.weight01):0);
        localWeights408.setComponent(localDirections408.length,artificialRemainingWeight408(source));
        localDirections408.push(direction.normalize().transformDirection(this.camera.matrixWorldInverse));
      }
    }
    for(const {visual,surfaceMesh} of this.infrastructureVisuals){
      const local=localSources408!==undefined&&surfaceMesh===activeMesh408;
      visual.updateColonialNightLighting386c3(local?localDirections408:directions,local?localBaseWeights408:weights,
        this.camera.matrixWorldInverse,exterior?this.camera:undefined,height,local?()=>localWeights408:undefined);
    }
  }

  private updateInfrastructureLod386(): void {
    if (!this.camera || this.infrastructureVisuals.length === 0) return;
    this.scene?.updateMatrixWorld(true);
    const height = this.canvasRef.nativeElement.clientHeight || 500;
    const cameraPosition = new THREE.Vector3();
    this.camera.getWorldPosition(cameraPosition);
    const center = new THREE.Vector3();
    for (const {visual,radius} of this.infrastructureVisuals) {
      visual.group.getWorldPosition(center);
      const distance = Math.max(radius*1.05,cameraPosition.distanceTo(center));
      const pixels = 2*radius*height/(2*distance*Math.tan(this.camera.fov*Math.PI/360));
      visual.updateProjectedDiameterPixels(pixels);
    }
  }

  /** Keep the emissive-night mask aligned with the actual preview's stellar lights. */
  private updateStellarLightBinding(): void {
    const binding = this.stellarLightBinding;
    const camera = this.camera;
    if (binding === null || camera === null) return;
    const sources = (this.colonyNightN1?this.colonyHostSources403:this.previewStellarSources()) ?? [];
    const nightPreview=this.ficheNightActiveHF4hR4();
    const naturalRing=this.naturalRingPreviewRINGVIS1;
    if(naturalRing)naturalRing.light.update(this.colonyNightN1?this.colonyHostSources403:colsurfN1CalibrateStellarSources(sources,naturalRing.planet.opticalReferenceInsolationEarth),
      this.naturalRingMoonsRINGVIS1(naturalRing.planet),nightPreview,true);
    if (this.model.kind !== ScientificBodyPreviewKind.PLANET &&
        (!this.visualClock407||this.model.kind!==ScientificBodyPreviewKind.MOON) &&
        !sources.some(source => source.compactFieldORBVIS3)) {
      // A host planet in a legacy lunar context did not use this updater.
      // Restore its exact previous mask instead of changing its normal view.
      if(nightPreview){
        this.ficheNightLegacyBindingHF4hR4??={weights:binding.lightWeightsView.clone(),homeFlags:binding.orbitalHomeFlagsView?.clone()};
        suppressPreviewStellarLightHF4hR4(binding);
      }else if(this.ficheNightLegacyBindingHF4hR4){
        const previous=this.ficheNightLegacyBindingHF4hR4;
        binding.lightWeightsView.copy(previous.weights);
        if(previous.homeFlags)binding.orbitalHomeFlagsView?.copy(previous.homeFlags);
        this.ficheNightLegacyBindingHF4hR4=null;
      }
      return;
    }
    camera.updateMatrixWorld();
    updatePreviewStellarLightBindingVISSURF6(
      binding,
      sources,
      camera.matrixWorldInverse,
      nightPreview,
    );
  }

  private applyArtificialSatelliteVisibility():
    void {
    const local=this.colonyInspectionIndexCOLVIS2()!==null;
    const owner=local?this.colonyInspectedPlanetHF11R1?.planetId:null;
    for (const binding of this.artificialSatelliteBindings) {
      const visible=local?this.surfaceOrbitalVisible39()&&owner!==null&&owner!==undefined&&binding.ownerPlanetId===String(owner):this.artificialSatellitesVisible();
      binding.orbitPivot.parent!.visible = visible&&!(local&&binding.megaHF5);
      if(binding.orbitLine39)binding.orbitLine39.visible=!local;
    }
  }

  private naturalRingMoonsRINGVIS1(planet:ScientificPlanetPreviewVisual):OrbitalPreviewMoonHF2R2[]{
    if(!this.root||!(planet.radiusEarth>0))return [];
    const orientation=this.root.getWorldQuaternion(new THREE.Quaternion());
    const moons:OrbitalPreviewMoonHF2R2[]=[];
    for(const moon of this.lunarModelsHF11R3()){
      if(!(moon.radiusEarth>0)||!(moon.orbit.orbitalPeriodDays>0)||!(moon.orbit.semiMajorAxisPlanetRadii>0))continue;
      const pos=SystemOrbitalMotionEngine.positionAtSimulationDay(localScientificMoonMotion(moon,1),this.lunarDayHF11R3(moon));
      const point=new THREE.Vector3(pos.xAu,pos.yAu,pos.zAu).applyQuaternion(orientation);
      moons.push({id:`moon:${moon.moonOrdinal}`,center:[point.x,point.y,point.z],radius:moon.radiusEarth/planet.radiusEarth});
    }
    return moons;
  }

  /** Use host-centred lunar geometry, never the projected sky replica or the
   * observer's eclipsed illumination. All preview modes use the native lunar
   * ephemeris in host radii, including the moon the observer stands on. */
  private updatePreviewRingHullSourcesHF2R2(ring:SystemSceneOrbitalRingVisualV1,
    planet:ScientificPlanetPreviewVisual, _nativeGeometry:boolean):void {
    if(!this.root || !hasOrbitalHullLightingHF2R2(ring))return;
    const orientation=this.root.getWorldQuaternion(new THREE.Quaternion());
    if(!(planet.radiusEarth>0))return;
    const moons:OrbitalPreviewMoonHF2R2[]=[];
    for(const moon of this.lunarModelsHF11R3()){
      if(!(moon.radiusEarth>0)||!(moon.orbit.orbitalPeriodDays>0)||!(moon.orbit.semiMajorAxisPlanetRadii>0))continue;
      const pos=SystemOrbitalMotionEngine.positionAtSimulationDay(localScientificMoonMotion(moon,1),this.lunarDayHF11R3(moon));
      const point=new THREE.Vector3(pos.xAu,pos.yAu,pos.zAu).applyQuaternion(orientation);
      const radius=moon.radiusEarth/planet.radiusEarth;
      moons.push({id:`moon:${moon.moonOrdinal}`,center:[point.x,point.y,point.z],radius});
    }
    updatePreviewRingHullHF2R2(ring,this.colonyNightN1?this.colonyHostSources403:colsurfN1CalibrateStellarSources(this.previewStellarSources()??[],planet.opticalReferenceInsolationEarth),moons,planet.radiusEarth);
  }

  private updateArtificialSatelliteBinding(): void {
    if (
      (!this.artificialSatellitesVisible() && this.colonyInspectionIndexCOLVIS2()===null) ||
      this.camera === null ||
      this.root === null
    ) {
      return;
    }
    this.root.updateMatrixWorld(true);
    // The historical moon fiche does not animate the host traffic here.
    // Its newly installed hull uniforms still need the host's stellar field.
    if(this.model.kind!==ScientificBodyPreviewKind.PLANET&&this.colonyInspectionIndexCOLVIS2()===null){
      const planet=this.colonyHostPlanetHF11R1();
      if(planet)for(const binding of this.artificialSatelliteBindings){
        if(binding.ringVisualVISCIV6g)this.updatePreviewRingHullSourcesHF2R2(binding.ringVisualVISCIV6g,planet,false);
      }
      return;
    }
    this.camera.updateMatrixWorld(true);
    this.camera.getWorldPosition(this.cameraWorldPositionScratch());
    this.artificialSatellitePlanetWorldPosition.setFromMatrixPosition(this.root.matrixWorld);
    this.artificialSatelliteCameraDirection
      .subVectors(this.cameraWorldPositionScratch(), this.artificialSatellitePlanetWorldPosition)
      .normalize();
    const sources = (this.colonyNightN1?this.colonyHostSources403:this.previewStellarSources()) ?? [];
    let weightedNight = 0;
    let totalWeight = 0;
    for (const source of sources) {
      this.artificialSatelliteLightDirection.set(source.x, source.y, source.z).normalize();
      const viewDot = this.artificialSatelliteCameraDirection.dot(this.artificialSatelliteLightDirection);
      const nightFactor = THREE.MathUtils.clamp((-viewDot + 0.15) / 1.15, 0, 1);
      const weight = source.compactFieldORBVIS3 ? Math.max(0, source.weight01) : Math.max(source.weight01, 0.001);
      weightedNight += nightFactor * weight;
      totalWeight += weight;
    }
    const visibility = totalWeight <= 0 ? 0.34 : 0.12 + 0.88 * THREE.MathUtils.clamp(weightedNight / totalWeight, 0, 1);
    const ringStellarSourcesVISCIV6g = sources.map(source => ({
      direction: new THREE.Vector3(source.x, source.y, source.z),
      weight: source.weight01,
    }));
    for (const binding of this.artificialSatelliteBindings) {
      binding.orbitPivot.rotation.y = binding.basePhaseRadians + binding.angularSpeedRadiansPerDay * (binding.megaHF5
        ?this.localSpinSimulationDay-(this.colonyPlanetSkyHF14?.simulation.epochSimulationDay??this.localOrbitEpochSimulationDay):this.localSpinSimulationDay);
      if (binding.ringVisualVISCIV6g) {
        updateOrbitalRingTrafficVISCIV6k(binding.ringVisualVISCIV6g, this.localSpinSimulationDay);
        const planet=this.colonyHostPlanetHF11R1();
        if(planet)this.updatePreviewRingHullSourcesHF2R2(binding.ringVisualVISCIV6g,planet,this.colonyInspectionIndexCOLVIS2()!==null);
      }
      const brightness = 0.24 + 0.76 * visibility;
      for (const materialBinding of binding.materials) {
        // Static ring metal now receives explicit stellar BRDF contributions;
        // rotating the inspection camera must never repaint its base colour.
        if(binding.ringVisualVISCIV6g)continue;
        const roleGain = materialBinding.role === 'panel'
          ? 0.78
          : materialBinding.role === 'accent'
            ? 1
            : 0.88;
        materialBinding.material.color.copy(materialBinding.baseColor).multiplyScalar(
          Math.max(0.22, brightness * roleGain),
        );
      }
      if (binding.orbitMaterial !== null) {
        binding.orbitMaterial.opacity = binding.baseLineOpacity01 * visibility;
      }
      if (binding.ringVisualVISCIV6g) {
        updateOrbitalRingNightLightsVISCIV6g(
          binding.ringVisualVISCIV6g, ringStellarSourcesVISCIV6g,
          hasOrbitalHullLightingHF2R2(binding.ringVisualVISCIV6g),
        );
      }
    }
  }

  /** Local optical profile is updated after N1 resolves the current observer's
   * daylight and eclipse. The canonical orbital/planet shadow update stays in
   * its original position in the frame. */
  private updateSurfaceOrbitalOpticsHF1b():void{
    if(this.colonyInspectionIndexCOLVIS2()===null)return;
    const observer=this.colonyNightN1?.orbitalObserverHF1b?.();
    const sources=((this.colonyNightN1?this.colonyHostSources403:this.previewStellarSources())??[]).map(source=>({
      direction:new THREE.Vector3(source.x,source.y,source.z),weight:source.weight01}));
    for(const binding of this.artificialSatelliteBindings){
      if(!binding.orbitPivot.parent?.visible)continue;
      enhanceSurfaceOrbitalLights39(binding.materials,binding.ringVisualVISCIV6g,this.surfaceOrbitalEmission39,
        binding.orbitPivot,binding.infrastructureRoot39,sources,observer);
    }
  }

  private readonly previewCameraWorldPosition =
    new THREE.Vector3();

  private cameraWorldPositionScratch(): THREE.Vector3 {
    return this.previewCameraWorldPosition;
  }

  private stopAnimation():
    void {

    if (
      this.animationFrameId ===
        null ||
      !isPlatformBrowser(
        this.platformId,
      )
    ) {
      return;
    }

    window.cancelAnimationFrame(
      this.animationFrameId,
    );

    this.animationFrameId =
      null;
    this.lastAnimationTimestampMs =
      null;
  }

  private disposeSceneResources():
    void {
    this.disposeFicheMegaHF5();this.ficheMegaAnchorHF5=null;
    this.clearSurfaceNavigation39();this.surfaceNavAnchor39=null;
    this.clearSurfaceSelection39();this.surfaceOpenPERF1=null;
    this.cancelEnvironmentMap396();this.seasonMapMode4012?.set(false);this.seasonMapState4012=null;this.seasonMapGrid4012=null;this.seasonMapEpoch4012?.set('');this.seasonPanelOpen4012?.set(false);this.seasonRows4012?.set([]);this.seasonCurrent4012=null;this.seasonLastDay4012=NaN;this.seasonTick4012=0;this.environmentWorld396=null;this.environmentGrid396=null;this.environmentRasters398=null;this.environmentTone396=undefined;this.environmentMapOpen396.set(false);this.environmentLocalOpen396.set(false);
    this.environmentImage396.set(null);this.environmentLegend396.set(null);this.environmentPointRows396.set([]);this.environmentLocalRows396.set([]);this.environmentLocalKey396='';
    this.surfaceMesh39=null;this.surfaceHost39=null;this.surfaceTemporal39=null;this.surfaceAnchorPERF403=null;
    this.surfaceOrbitalReturn39=null;this.surfaceOrbitalPlaceholderHeight39.set(0);
    this.naturalSurfaceSite39?.site.removeFromParent();this.naturalSurfaceSite39=null;
    this.surfaceExplorationActive39.set(false);this.activeSurfaceRegion39.set(null);
    this.surfaceNearbyColony39=false;this.surfaceObserverLocal39=null;
    this.aerialPoseCacheHF1=null;this.aerialAltitudeLabelHF4i.set(null);

    for (
      const resource of
      this.resources
    ) {
      resource.dispose();
    }

    this.resources =
      [];
    this.gasvisPreviewHF3=null;
    this.localMoonBindings =
      [];
    this.localSpinBindings =
      [];
    this.infrastructureVisuals = [];
    this.colonyInspectionIndexCOLVIS2.set(null);
    this.stellarLightBinding = null;
    this.naturalRingPreviewRINGVIS1=null;
    this.ficheNightLegacyBindingHF4hR4=null;
    this.ficheNightUniformHF4hR4.value=0;
    this.orbitalSurfaceShadowVISCIV6n = null;
    this.artificialSatelliteBindings =
      [];
    this.localDaysPerRealSecond =
      0;
    releaseVisualSkyClock407(this.visualClock407);this.visualClock407=null;this.sharedClockFactor407?.set(null);this.ficheSky407=null;
    this.colonySpinAnchors405.clear();
    this.colonySkyCadenceN1=null;
    this.colonySkyElapsedRealSecondsN1=0;
    this.skyTimeMode401.set('INSPECTION');
    this.resetOrientation4010();this.closeSkyPanel401();this.eventsOpen407?.set(false);this.invalidateCalendar409('');
    this.colonySpeedIndexHF12.set(0);
    this.colonyTimeDirectionHF15.set(1);
    this.colonyClockBoundaryHF12=false;
    this.colonyAnimationPausedN2.set(false);
    this.colonyBodySpinOffsetsHF11R1.clear();
    this.lunarPhaseOffsetsHF11R3.clear();
    this.lunarEntryPhasesHF11R3.clear();
    this.colonyPreviousAutoRotateHF11R3=null;
    this.colonyInspectedMoonHF11R1=null;
    this.colonyInspectedPlanetHF11R1=null;
  }
}


function moonPresentation(
  moon: ScientificMoonPreviewVisual,
): SystemSceneMoonPresentationV1 {
  // D.3: the scientific fiche must use the exact immutable SystemScene
  // appearance. Reconstructing its scientific inputs with zero placeholders
  // incorrectly erased morphology and atmospheric chemistry.
  if (moon.sourceMoonPresentation !== undefined) {
    // D.3 parity: reconstruct the exact original render contract only here.
    // The fiche's serialized model exposes no procedural seed field name.
    return Object.freeze({
      ...moon.sourceMoonPresentation,
      presentationSeedUint32: moon.visualVariantUint32,
    });
  }
  // Backward-compatible older scientific-preview fixtures.
  return Object.freeze({
    version: 1 as const,
    sourceMoonIdentity: moon.title,
    sourceHostPlanetType: 'SCIENTIFIC_PREVIEW',
    sourceRadiusEarth: moon.radiusEarth,
    sourceMassEarth: 0,
    sourceMeanDensityGramsPerCubicCentimeter: 0,
    sourceSurfaceGravityEarth: 0,
    sourceAtmosphereRetentionIndex01: 0,
    sourceAtmosphereRegime: 'NONE',
    sourceWaterInventoryIndex01: 0,
    sourceInferredIceRichnessIndex01: 0,
    sourceSubsurfaceOceanPotentialIndex01: 0,
    sourceSurfaceLiquidWaterPotentialIndex01: 0,
    sourceWaterRegime: 'NONE',
    sourceEstimatedSurfaceTemperatureKelvin: 0,
    sourceGeologicalActivityIndex01: 0,
    sourceTidalHeatingIndex01: 0,
    sourceGeologyRegime: 'INERT',
    sourceOverallHabitabilityIndex01: 0,
    sourceIsPotentiallyHabitable: false,
    sourceGiantHostSpecialization: false,
    sourceGiantCompositionRegime: 'NOT_APPLICABLE',
    sourceIsLargeGiantMoon: false,
    sourceIsTidallyActiveGiantMoon: false,
    sourceIsOceanBearingGiantMoonCandidate: false,
    shapeClass: moon.shapeClass,
    surfaceStyle: moon.surfaceStyle,
    presentationRadiusScene: moon.presentationRadiusScene,
    presentationIrregularity01: moon.presentationIrregularity01,
    presentationLiquidCoverage01: moon.presentationLiquidCoverage01,
    presentationIceCoverage01: moon.presentationIceCoverage01,
    presentationVolcanicCoverage01: moon.presentationVolcanicCoverage01,
    presentationCloudCoverage01: moon.presentationCloudCoverage01,
    presentationAtmospherePresent: moon.presentationAtmospherePresent,
    presentationAtmosphereStrength01: moon.presentationAtmosphereStrength01,
    presentationAtmosphereShellScale: moon.presentationAtmosphereShellScale,
    presentationBaseColorHex: moon.presentationBaseColorHex,
    presentationAccentColorHex: moon.presentationAccentColorHex,
    presentationAtmosphereColorHex: moon.presentationAtmosphereColorHex,
    presentationSeedUint32: moon.visualVariantUint32,
  });
}

function scientificRingPresentation(
  ring: import('../scientific/scientific-body-preview').ScientificPlanetRingPreviewVisual,
): SystemScenePlanetRingPresentationV1 {
  return Object.freeze({
    source: 'GIANT_RING_PRESENTATION_PROXY_25_9' as const,
    presenceAuthoritative: false as const,
    sourceMoonCount: 0,
    sourceSatelliteCapacityIndex01: 0,
    sourceMoonRichnessIndex01: 0,
    sourceMoonArchitectureRegime: 'SCIENTIFIC_PREVIEW',
    sourceIceBearingFractionOfSolids01: ring.iceFraction01,
    sourceReferenceBondAlbedo01: 0,
    innerRadiusPlanetRadii: ring.innerRadiusPlanetRadii,
    outerRadiusPlanetRadii: ring.outerRadiusPlanetRadii,
    opticalDepth01: ring.opticalDepth01,
    iceFraction01: ring.iceFraction01,
    dustFraction01: ring.dustFraction01,
    bandCount: ring.bandCount,
    gapCount: ring.gapCount,
    presentationSeedUint32: ring.visualVariantUint32,
    presentationBaseColorHex: ring.presentationBaseColorHex,
    presentationAccentColorHex: ring.presentationAccentColorHex,
  });
}

function asteroidPresentation(
  asteroid: ScientificAsteroidPreviewVisual,
): SystemSceneAsteroidPresentationV1 {
  // The exact visual seed stays inside the renderer; no raw procedural ID is
  // exposed through the scientific card. The remaining parameters are the
  // same physical snapshot attributes used in SystemScene (A.6 parity).
  return Object.freeze({
    ...asteroid,
    shapeSeedUint32: asteroid.visualVariantUint32,
    source: 'PHASE_22_4_ASTEROID_TAXONOMY' as const,
    proceduralId: 'SCIENTIFIC-PREVIEW',
    sourceDiameterKilometers: asteroid.diameterKilometers ?? 100,
    carbonaceousFraction01: asteroid.carbonaceousFraction01 ?? 0.25,
    silicateFraction01: asteroid.silicateFraction01 ?? 0.25,
    metalFraction01: asteroid.metalFraction01 ?? 0.25,
    iceFraction01: asteroid.iceFraction01 ?? 0.25,
    porosityIndex01: asteroid.porosityIndex01 ?? 0,
    geometricAlbedo01: asteroid.geometricAlbedo01 ?? 0.1,
    bulkDensityGramsPerCubicCentimeter: 1,
    binaryMassRatio01: null,
    binarySeparationPrimaryRadii: null,
  });
}

function cometPresentation(
  comet: ScientificCometPreviewVisual,
): SystemSceneCometPresentationV1 {
  return Object.freeze({
    ...comet,
    shapeSeedUint32: comet.visualVariantUint32,
    source: 'PHASE_22_6_COMET_ACTIVITY' as const,
    proceduralId: 'SCIENTIFIC-PREVIEW',
    sourceDiameterKilometers: 1,
    iceFraction01: 0.5,
    dustFraction01: 0.5,
    porosityIndex01: 0.5,
    bulkDensityGramsPerCubicCentimeter: 0.6,
    geometricAlbedo01: 0.04,
    volatileRichnessIndex01: 0.5,
    periodRegime: 'SHORT_PERIOD' as const,
    referenceLuminositySolar: 1,
    semiMajorAxisAu: 1,
    eccentricity: 0,
    periapsisAu: 1,
    apoapsisAu: 1,
    orbitalPeriodYears: 1,
    epochMeanAnomalyDegrees: 0,
    presentationTimeScale: 1,
  });
}

function cometActivityPresentation(
  activity: ScientificCometActivityPreviewVisual,
): SystemSceneCometActivityPresentationV1 {
  return Object.freeze({
    ...activity,
    sourceDistanceAu: 1,
    solarEquivalentDistanceAu: 1,
    incidentFluxEarth: 1,
    equilibriumTemperatureKelvin: 278.33,
    waterIceActivitySupportIndex01: 0,
    supervolatileActivitySupportIndex01: 0,
    activityIndex01: 0,
    presentationDustTailLengthRadii: 0,
    presentationDustTailWidthRadii: 0,
    presentationIonTailLengthRadii: 0,
    presentationIonTailWidthRadii: 0,
  });
}

function localScientificMoonMotion(
  moon:
    ScientificMoonPreviewVisual,

  localScenePerPlanetRadius:
    number,
): SystemOrbitalMotionDefinition {

  return Object.freeze({
    id:
      `scientific-local-moon-${moon.moonOrdinal}`,
    semiMajorAxisAu:
      moon.orbit.semiMajorAxisPlanetRadii *
      localScenePerPlanetRadius,
    eccentricity:
      moon.orbit.eccentricity,
    periodDays:
      moon.orbit.orbitalPeriodDays,
    rotationDegrees:
      moon.orbit.rotationDegrees,
    inclinationDegrees:
      moon.orbit.inclinationDegrees,
    epochMeanAnomalyDegrees:
      moon.orbit.epochMeanAnomalyDegrees,
  });
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.max(minimum, Math.min(maximum, value));
}
