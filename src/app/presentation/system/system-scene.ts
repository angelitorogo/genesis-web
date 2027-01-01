import {galaxyStars4013,GALAXY_STAR_COUNT4013} from '../../simulation/astronomy/sky-phenomena-4013';
import {createPhenomenaShell4013} from '../infrastructure/sky-phenomena-render-4013';
import {attachSeasonalMaterial4012,type SeasonalMaterial4012} from '../environment/seasonal-material-4012';
import {bodySeason4012} from '../environment/seasonal-climate-4012';
import type {EnvironmentFacts396} from '../environment/regional-environment-396';
import {buildColonialHubPlanHF5} from './system-scene-colonial-hub-plan-hf5';
import {SKY_SPEEDS407,visualSkyClock407,bindVisualSkyClock407,releaseVisualSkyClock407,visualSkySpin407,type SkyClock407} from '../../simulation/astronomy/sky-clock-407';
import type {SkyTimeMode401} from '../../simulation/astronomy/sky-model-401';
import {systemScenePhysicalTime407,systemSceneInspectionRate407,SystemSceneDecorativeClock407,SystemSceneInspectionScope407} from './system-scene-time-407';
import {bindStellarExteriorOpticsSURF2HF1} from './system-scene-stellar-exterior-optics-surf2-hf1';
import {bindVolsurfOrbitalHF3} from '../infrastructure/surface-volcanism-orbital-material-hf3';
import {buildVolsurfOrbitalAtlasHF3,VOLSURF_ORBITAL_RADIANCE_SCALE_HF3} from '../infrastructure/surface-volcanism-orbital-volsurf1-hf3';
import {attachSnowMaterialHF4} from '../environment/environment-snow-material-hf4-396';
import {canonicalSurfaceGeology396,createEnvironmentWorld396} from '../environment/environment-world-396';
import {sceneSnowStarDirectionHF4} from '../environment/environment-facts-396';
import {buildRiverNetwork395,riverAlbedo395} from '../infrastructure/surface-rivers-39-5';
import { hasOrbitalHullLightingHF2R2, installOrbitalHullLightingHF2R2 } from './system-scene-orbital-hull-light-hf2r2';
import { SystemSceneDysonShipPreview } from './system-scene-dyson-ship-preview';
import { createSystemSceneDysonTrafficVisual, type SystemSceneDysonTrafficVisual, type DysonShipInspection } from './system-scene-dyson-traffic-visual';
import { createSystemSceneDysonVisual, type SystemSceneDysonVisual } from './system-scene-dyson-visual';
import { v2PhysicalPositionAu } from './system-scene-v2-comet-stellar-flux';
import { applyStellarOpticalLayerORBVIS1R3, bindStellarOpticalLayerORBVIS1R3, stellarPointEnergyORBVIS1R3, stellarPointWeightORBVIS1R3, stellarSceneUnitsPerPixelORBVIS1R3, stellarSphereTransmissionORBVIS1R3, type StellarOpticalLayerORBVIS1R3 } from './system-scene-stellar-optics-orbvis1r3';
import { freeDollyAnchor, preferFreeDollyAnchor, type FreeDollyAnchor, type FreeDollyResolution } from './system-scene-free-dolly-orbvis1';
import { stellarCanonicalOpticsSURF2 } from './system-scene-stellar-visual-surf2';
import { stellarPhotosphereMaterial, stellarSpriteMaterial, stellarDiffractionColor, createRadialGlowTexture, createStellarGlareTexture } from './system-scene-stellar-artwork-surf2';
export { stellarPhotosphereMaterial, createRadialGlowTexture, createStellarGlareTexture } from './system-scene-stellar-artwork-surf2';
import { lunarvisSolidHostRadius } from './viscorb-local-orbit-projection';
import { lunarvisLocalStellarWeightHF2, lunarvisStellarScaleHF2 } from './system-scene-local-stellar-optics-lunarvis1-hf2';
import { ViscorbSystemLocalPresentationV1, viscorbOrbitGeometryRadiiV1 } from './viscorb-system-local-presentation';
import { viscorbStellarViewDirectionV1 } from './viscorb-stellar-frame';
import { AtmosphereGas } from '../../domain/planetary/atmosphere-gas';
import { buildAtmosphereOpticalScienceV1 } from './system-scene-atmosphere-optical-science';
import { resolveSystemSceneAtmospherePhotosphereKelvinV4 } from './system-scene-atmosphere-photosphere-v4';
import { systemSceneCometActivityVisualParityV1 } from './system-scene-comet-activity-parity';
import { createSystemSceneTnoRenderableV1 } from './system-scene-tno-renderable';
import { genesisVisualSceneTrace388 } from '../visual-provenance/genesis-visual-provenance-38-8';
import { createSystemSceneCapturedRenderableV1 } from './system-scene-captured-renderable';
import { attachScientificMinorBodyAtlasVis3d2e, type ScientificMinorBodySurfaceKindVis3d2e } from '../scientific-body-preview/scientific-minor-body-texture-vis3d2e';
import { systemSceneMinorBodyAtlasSource387x, systemSceneMinorBodyNeedsAtlas387x } from './system-scene-minor-body-parity-38-7x';
import { v2CometStellarIrradianceAtDay } from './system-scene-v2-comet-stellar-flux';
import {
  isPlatformBrowser,
} from '@angular/common';

import {
  RouterLink,
} from '@angular/router';

import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  EventEmitter,
  inject,
  InjectionToken,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  PLATFORM_ID,
  signal,
  SimpleChanges,
  ViewChild,
} from '@angular/core';

import * as THREE from 'three';
import { systemSceneHasConfirmedColonyT7n, systemSceneColonyBodyRingDiameterT7n } from './system-scene-colonies-t7n';
import { systemSceneColonySiteMarkerPresentationT7t,
  systemSceneColonySiteMarkerWorldDiameterT7t } from './system-scene-colony-sites-t7t';
import { installVida38ColonialRadialOcclusion386c4 } from '../infrastructure/vida38-colonial-radial-occlusion-38-6c4';
import { createVida38InfrastructureSurfaceVisual386, vida38MoonVisibleInfrastructurePlans386c2, type Vida38InfrastructureVisual386 } from '../infrastructure/vida38-infrastructure-render-38-6';
import {stellarPresentationColorSTARVIS2R1} from './system-scene-stellar-calibration-starvis2r1';
import {stellarLightPresentationSTARVIS2R3} from './system-scene-starvis2r3-contract';
import { createEclipseBindingR8, updateEclipseBindingR8, eclipsePointWeightsR8, type EclipseBindingR8 } from './system-scene-eclipse-binding-orbvis1r8';
import { EclipseIndexR8, eclipseTransmissionR8, type EclipseSphereR8, type EclipseRingR8 } from './system-scene-eclipses-orbvis1r8';
import { usesPhysicalMultistellarLightingORBVIS1R7, orbvis1r7Sources, orbvis1r7BodyContributions, type Orbvis1r7Contribution, type Orbvis1r7Source } from './system-scene-multistellar-light-orbvis1r7';
import {compactHostVisualLightReferenceSTARVIS2R5l, orbitalHostDisplayFluxSTARVIS2R5l, secondaryOrbitalLightFluxSTARVIS2R5l, orbitalHomeLightingIndexSTARVIS2R5l} from './system-scene-orbital-host-light-starvis2r5l';
import {compactBlackHoleDiskTimeSTARVIS2R5} from './system-scene-starvis2r5-contract';
import {compactEnergeticTierSTARVIS2R4,compactVisualTimeSTARVIS2R4,
  stellarHostChromaMixSTARVIS2R4} from './system-scene-starvis2r4-contract';
import { createCompactHostLaboratoryVisual, orientCompactBlackHoleToCamera } from './system-compact-host-laboratory-visual';
import { installBlackHoleBackdropLensingSTARVIS2R5m, type BackdropBlackHoleLensingSTARVIS2R5m,
  type IsolatedBlackHoleLensSTARVIS2R5m } from './system-scene-black-hole-background-lensing-starvis2r5m';
import { prepareCompactBlackHoleBodyOcclusion, updateCompactBlackHoleBodyOcclusion, type CompactBlackHoleBodyOcclusionBinding } from './system-compact-black-hole-occlusion';
import { ExtremeType } from '../../domain/galactic-object/extreme-object-type';
import { type LaboratoryCompactSceneGraph } from '../laboratory/galactic-objects/laboratory-compact-scene-graph';

import {
  type MinorBodyKindValue,
} from '../../domain/planetary/minor-body-kind';

import {
  scientificRouteQueryParams,
} from '../scientific/scientific-route-identity';

import {
  type SystemSceneAsteroidBeltSnapshot,
  type SystemSceneBodySnapshot,
  type SystemSceneHabitableZoneSnapshot,
  type SystemSceneMoonSnapshot,
  type SystemSceneMinorBodySnapshot,
  type SystemSceneMotionContributionSnapshot,
  type SystemSceneOrbitalRiskTargetSnapshot,
  type SystemSceneOrbitalMotionSnapshot,
  type SystemSceneOrbitSnapshot,
  type SystemSceneSnapshot,
} from './system-scene-snapshot';

import { Orbvis2Clock } from './system-scene-clock-orbvis2';
import { orbvis2ScaleSceneMoons } from './system-scene-moon-scale-orbvis2';
import { orbvis2Destinations, orbvis2DestinationGroups, type Orbvis2Destination } from './system-scene-object-navigator-orbvis2';
import { Orbvis2LabelOverlay, type Orbvis2LabelCandidate } from './system-scene-labels-orbvis2';

import {
  systemSceneScientificAccess,
} from './system-scene-scientific-access';

import {
  SystemSceneCameraController,
} from './system-scene-camera-controller';

import {
  laboratoryStarDistances,
  laboratorySubsystemRadius,
  productionStarFocusRadius,
  type LaboratoryStarDistance,
} from './system-scene-laboratory-controls';
import { ArchiveStellarSystemKnowledgeLevel } from '../genesis-archive/archive-stellar-system-card';
import { systemSceneGameplayHostLayout, systemSceneHabitableZoneHostLabel } from './system-scene-gameplay-hosts';
import { systemScenePlanetNavigationGroupsORBVIS1R6 } from './system-scene-planet-navigator-orbvis1r6';
import { systemScenePlanetFicheRoute, systemSceneMoonFicheRoute } from './system-scene-scientific-route';

import {
  buildSystemSceneBodyCard,
  type SystemSceneBodyCard,
} from './system-scene-body-card';

import {
  SystemSceneActiveTime,
  systemSceneAnimationLoopRequired,
} from './system-scene-active-time';

import {
  projectSystemSceneMotionContributions,
  sampleSystemSceneOrbitLocalAu,
} from './system-scene-motion-projection';

import {
  assertSystemSceneProjectionSnapshot,
} from './system-scene-projection-contract';

import {
  SystemSceneHabitableZoneVisualRegimeV4,
} from './system-scene-multistellar-presentation';

import {
  systemSceneBodyAxialTiltRadians,
  systemSceneBodyDisplaySpinRadians,
  systemSceneSphereSegments,
} from './system-scene-body-render-state';

import { refinePlanetRgbaTextureV1, PLANET_TEXTURE_DETAIL_SIZES_V1, type PlanetTextureRefinementKind } from './system-scene-planet-texture-refinement';
import { SOLID_PLANET_DETAIL_WIDTH_VISSURF2 } from './system-scene-planet-surface-detail-vissurf2';
import { buildCoherentSolidPlanetSurfaceVISSURF5 } from './system-scene-planet-coherent-geography-vissurf5';
import { composeSolidPlanetMaterialsVISSURF5d } from './system-scene-planet-material-composition-vissurf5d';
import {
  calibrateSolidRoughnessForRendererVISSURF5c,
  configureSolidSurfaceNormalDetailVISSURF5c,
  installSolidSurfaceDebugShaderVISSURF5c,
  prepareSolidSurfaceDataTextureVISSURF5c,
  readPlanetSurfaceRenderModeVISSURF5c,
  showPlanetOpticalLayerVISSURF5c,
} from './system-scene-planet-render-pipeline-vissurf5c';

import {
  applySystemSceneArtificialOrbitGuideVisibilityV1,
} from './system-scene-artificial-orbit-guide-visibility-visciv5c';

import {
  createSystemSceneArtificialSatelliteVisualV1,
  createSystemSceneOrbitalRingVisualV1,
  updateOrbitalRingNightLightsVISCIV6g,
  updateOrbitalRingTrafficVISCIV6k,
  type SystemSceneOrbitalRingVisualV1,
  createSystemSceneOrbitalStationVisualV1,
  supportsSystemSceneArtificialSatellitesV1,
  type SystemSceneArtificialSatelliteMaterialBindingV1,
} from './system-scene-artificial-satellites-visciv2';
import { buildSystemSceneOrbitalInfrastructureManifestVISCIV6e } from './system-scene-orbital-infrastructure-visciv6e';
import { createSystemSceneColonialHubVisualVISCIV7, type SystemSceneColonialHubDockVISCIV7, type SystemSceneColonialHubPlanVISCIV7, type SystemSceneColonialHubInspectionVISCIV7 } from './system-scene-colonial-hub-visciv7';
import {
  installOrbitalSurfaceShadowVISCIV6n,
  type OrbitalSurfaceShadowBindingVISCIV6n,
  type OrbitalSurfaceShadowRingVISCIV6n,
} from './system-scene-orbital-surface-shadow-visciv6n';

import {
  buildSystemScenePlanetTextureV1,
  systemScenePlanetTextureSeed,
  type SystemScenePlanetTextureSurfaceStyle,
} from './system-scene-planet-texture';

import {
  buildSystemScenePlanetSurfaceTextureV1,
  systemScenePlanetSurfaceTextureSeedV1,
  type SystemScenePlanetVegetationProfileV1,
  type SystemScenePlanetSurfaceTextureData,
} from './system-scene-planet-surface-texture';
import { buildSystemScenePlanetNightLightsV1 } from './system-scene-planet-night-lights-visciv1';
import {buildMetroNightDisplayHF6i,metroNightAuthorityHF6i} from './system-scene-metro-night-hf6i';
import {installSystemSceneUrbanNightHF4g} from './system-scene-urban-night-hf4g';
import { systemScenePlanetTextureCacheKeyVISCIV1b } from './system-scene-planet-civilization-cache-visciv1b';
import type { Vida7CivilizationTier } from '../../domain/life/vida7-intelligence-civilizations';

import { GIANT_ATMOSPHERE_FINE_SEGMENTS_VISCATM1C,
  giantAtmosphereFineShellRequiredVISCATM1c,
} from './system-scene-giant-atmosphere-geometry-viscatm1c';

import {GasvisProgressiveAtlasHF3,gasvisCanonicalSeedHF3,gasvisCloudMaterialHF3} from './system-scene-giant-atmosphere-progressive-gasvis1-hf3';
import {gasvisHighWidthHF3} from './system-scene-giant-atmosphere-native-gasvis1-hf3';
import {
  buildSystemSceneGiantAtmosphereTextureV1,
  type SystemSceneGiantAtmosphereTextureData,
} from './system-scene-giant-atmosphere-texture';
import {
  refineGiantAtmosphereMultiresVISCATM1,
  GIANT_ATMOSPHERE_DETAIL_VERSION_VISCATM1,
  giantAtmosphereFocusWidthVISCATM1,
} from './system-scene-giant-atmosphere-multires-viscatm1';

import {
  buildSystemSceneGlslMaterialProfileV1,
  installSystemSceneGlslMaterialV1,
} from './system-scene-glsl-material';

import {
  buildSystemSceneAtmosphereOpticsV1,
  type SystemSceneAtmosphereOpticsV1,
} from './system-scene-atmosphere-optics';

import {
  createSystemSceneAsteroidRenderableV1,
} from './system-scene-asteroid-geometry';

import {
  systemSceneCometActivityAtSimulationDayV1,
} from './system-scene-comet-presentation';

import {
  applySystemSceneCometActivityVisualV1,
  createSystemSceneCometRenderableV1,
  type SystemSceneCometActivityBindingV1,
} from './system-scene-comet-renderable';

import {
  createSystemSceneRingRenderableV1,
} from './system-scene-ring-renderable';

import {
  createSystemSceneMoonRenderableV1,
  type SystemSceneMoonTextureResourceV1,
} from './system-scene-moon-renderable';
import { buildSystemSceneMoonTextureV1 } from './system-scene-moon-texture';
import type { SystemSceneMoonPresentationV1 } from './system-scene-moon-presentation';
import { shouldUseMoonDetailLUNSURF1 } from './system-scene-moon-surface-detail-lunsurf1';
import { PlanetaryLodGroupControllerV1, lodgrpEstimateBytesV1,
  type LodgrpGroupV1 } from './system-scene-planetary-lod-group-lodgrp1';
import { LodgrpTimingsV2, lodgrpProximityV2, lodgrpPrioritiseMoonsV2,
  lodgrpUnstagedAtlasesV2, lodgrpTerminateWorkerV2 }
  from './system-scene-planetary-lod-acceleration-lodgrp2';
import type { LodgrpAtlasRequestV1, LodgrpAtlasResultV1,
  LodgrpAtlasRoleV1, LodgrpSourceTextureV1 } from './system-scene-group-atlas-lodgrp1';

import {
  systemSceneMoonDisplaySpinRadiansV2,
} from './system-scene-moon-spin-presentation';

import {
  SystemSceneBoundedResourceCacheV1,
} from './system-scene-resource-cache';

import {
  SystemSceneSphereGeometryPoolV1,
} from './system-scene-geometry-pool';

import {
  systemSceneBodyLodLevelV1,
  systemSceneProjectedDiameterPixelsV1,
  type SystemSceneBodyLodKindV1,
  type SystemSceneBodyLodLevelV1,
} from './system-scene-lod';

import {
  buildSystemSceneDayNightMaterialProfileV1,
  createSystemSceneAtmosphereShellMaterialV1,
  installSystemSceneDayNightMaterialV1,
  ORBVIS1R7_DIRECT_IRRADIANCE,
  type SystemScenePlanetLightBindingV1,
} from './system-scene-atmosphere-material';

import {
  createV2BodyLightBinding,
  installV2BodyLightingOnSurfaces,
  installV2MoonAtmosphereLighting,
  v2SmallBodyDayNightProfile,
  systemSceneLightingTargets,
  v2TripleBodyLightFluxes,
  v2TripleLightingSources,
} from './system-scene-v2-body-lighting';

import {
  buildSystemSceneRenderBackendAssessmentV1,
  systemSceneWebGpuApiAvailable,
  type SystemSceneRenderBackendAssessmentV1,
  type SystemSceneShaderPipeline,
  type SystemSceneWebGpuEvaluation,
} from './system-scene-render-backend';

import {
  SystemSceneProjectionSpace,
  systemSceneProjectAuVectorInSpace,
  type SystemSceneScaleSnapshot,
} from './system-scene-scale-projection';


const MAX_DEVICE_PIXEL_RATIO =
  2;

const ORBIT_SEGMENT_COUNT =
  160;

export type SystemSceneRenderState =
  | 'initializing'
  | 'ready'
  | 'unavailable'
  | 'error';

export interface SystemSceneRenderInfo {
  readonly renderer:
    'WEBGL2';

  readonly shaderPipeline:
    SystemSceneShaderPipeline;

  readonly webGpuEvaluation:
    SystemSceneWebGpuEvaluation;

  readonly physicalBodyCount:
    number;

  readonly sceneObjectCount:
    number;
}

export interface SystemSceneSelection {
  readonly bodyId:
    string;

  readonly kind:
    'star' |
    'planet' |
    'moon' |
    'minor-body' |
    'artificial' |
    'ship';

  readonly label:
    string;

  readonly title:
    string;
}

export type SystemSceneSelectionChangeHandler =
  (
    selection:
      SystemSceneSelection | null,
  ) => void;

export type SystemSceneMinorBodyLayerKey =
  | 'asteroids'
  | 'comets'
  | 'transNeptunianObjects'
  | 'capturedObjects';

export interface SystemSceneLayerVisibility {
  /** T7n: cuerpos colonizados; desactivado por defecto y opcional para runtimes previos. */
  readonly colonies?: boolean;
  /** Only supplied by the binary/triple laboratory. */
  readonly orbits?: boolean;
  readonly planets:
    boolean;

  readonly moons:
    boolean;

  readonly habitableZone:
    boolean;

  readonly orbitalRisk:
    boolean;

  readonly asteroids:
    boolean;

  readonly comets:
    boolean;

  readonly transNeptunianObjects:
    boolean;

  readonly capturedObjects:
    boolean;

  readonly artificialSatellites:
    boolean;
}

type SystemSceneSelectableBodySnapshot =
  | SystemSceneBodySnapshot
  | SystemSceneMoonSnapshot
  | SystemSceneMinorBodySnapshot;

interface SystemSceneMinorBodyInstanceBatchV1 {
  readonly mesh: THREE.InstancedMesh;
  readonly groups: THREE.Group[];
  readonly radiiScene: number[];
}

interface SystemScenePendingMoonVisualV1 {
  readonly moon: SystemSceneMoonSnapshot;
  readonly spinPivot: THREE.Group;
}

/** Read-only distances in rendered scene units, never physical AU. */
export interface SystemSceneCameraDistanceORBVIS1R4 {
  readonly bodyId: string;
  readonly centerDistanceScene: number;
  readonly pivotDistanceScene: number;
  readonly minimumPivotDistanceScene: number;
  readonly freeWheelAvailable: boolean;
}

export interface SystemSceneRuntime {
  readCameraDistanceORBVIS1R4?(bodyId: string): SystemSceneCameraDistanceORBVIS1R4 | null;

  resize(
    width:
      number,

    height:
      number,

    devicePixelRatio:
      number,
  ): void;

  render(
    snapshot:
      SystemSceneSnapshot,
    laboratoryCloseZoom?: boolean,
    stellarOpticsEnabled?: boolean,
    freeNavigationEnabled?: boolean,
  ): SystemSceneRenderInfo;

  resetView?():
    void;

  followBody?(
    bodyId:
      string,
  ): boolean;

  focusLaboratorySystem?(starId: string, radiusScene: number): boolean;
  orientSystemAfterPlanetORBVIS1R9?(starId: string | null): boolean;

  stopFollowing?():
    void;

  deselectBody?(): void;
  holdTrackingFramingORBVIS1R9HF2?(): void;
  setManualFreeWheelORBVIS1R6?(enabled: boolean | null): void;
  navigateToPlanetORBVIS1R6?(bodyId: string): boolean;
  navigateToObjectORBVIS2?(bodyId:string):boolean;
  setOrbvis2Context?(enabled:boolean):void;
  setClockRateORBVIS2?(rate:number):void;
  resetDecorativeClock407?():void;
  setLabelsORBVIS2?(visible:boolean):void;
  setDysonShipMarkersVisible?(visible:boolean):void;
  readDysonShip?(id:string):DysonShipInspection|null;
  shipCountHF11?():number;
  readColonialHubVISCIV7?(id:string):SystemSceneColonialHubInspectionVISCIV7|null;
  setDysonRemainingRoute?(id:string|null):void;
  artificialDestinationsORBVIS2?():readonly Orbvis2Destination[];

  setLayerVisibility?(
    visibility:
      SystemSceneLayerVisibility,
  ): void;

  setPageVisible?(
    visible:
      boolean,
  ): void;

  dispose():
    void;
}

export type SystemSceneRuntimeFactory =
  (
    canvas:
      HTMLCanvasElement,

    onSelectionChange?:
      SystemSceneSelectionChangeHandler,
    onSimulationDay?: (simulationDay: number) => void,
  ) => SystemSceneRuntime;

export class SystemSceneWebGl2UnavailableError
  extends Error {

  constructor() {
    super(
      'WebGL2 is unavailable for the GENESIS stellar-system scene.',
    );

    this.name =
      'SystemSceneWebGl2UnavailableError';
  }
}

export const SYSTEM_SCENE_RUNTIME_FACTORY =
  new InjectionToken<SystemSceneRuntimeFactory>(
    'SYSTEM_SCENE_RUNTIME_FACTORY',
    {
      providedIn:
        'root',

      factory:
        () =>
          (
            canvas:
              HTMLCanvasElement,

            onSelectionChange?:
              SystemSceneSelectionChangeHandler,
            onSimulationDay?: (simulationDay: number) => void,
          ) =>
            createThreeSystemSceneRuntime(
              canvas,
              onSelectionChange,
              onSimulationDay,
            ),
    },
  );

/**
 * Through point-25.2 Angular host for the stellar-system Three.js scene.
 *
 * The component owns browser lifecycle, canvas sizing and renderer disposal.
 * It receives a frozen presentation snapshot and never computes authoritative
 * stellar or planetary physics.
 */
@Component({
  selector:
    'app-system-scene',

  standalone:
    true,

  imports: [
    RouterLink,
    SystemSceneDysonShipPreview,
  ],

  templateUrl:
    './system-scene.html',

  styleUrl:
    './system-scene.scss',

  changeDetection:
    ChangeDetectionStrategy.OnPush,
})
export class SystemScene
  implements
    AfterViewInit,
    OnChanges,
    OnDestroy {

  @Input({
    required:
      true,
  })
  snapshot!:
    SystemSceneSnapshot;

  /** Camera-only close-up, shared by the laboratory and the scientific system page. */
  @Input()
  laboratoryCloseZoom = false;

  /** Opt-in controls for composed multiples, never enabled by /system. */
  @Input()
  laboratoryMultipleControls = false;

  /** Opt-in orbit-guide toggle for SINGLE laboratory previews as well. */
  @Input()
  laboratoryOrbitControls = false;

  /** Gameplay controls operate on the canonical snapshot, never on lab fixtures. */
  @Input()
  gameplaySceneControls = false;

  /** Temporary QA panel: enabled by /system?...&debugOrbital=1. */
  @Input()
  orbitalInfrastructureDebug = false;

  /**
   * Optional QA-only route exposed by hosts that deliberately allow opening
   * the phase-26.2 stellar scientific fiche from a selected star. Production
   * SystemPage leaves this null, so the navigation sheet stays gameplay-safe.
   */
  @Input()
  stellarFicheQaRoute:
    string | null =
    null;

  @Output()
  readonly renderInfoChange =
    new EventEmitter<SystemSceneRenderInfo>();

  @Output()
  readonly bodySelectionChange =
    new EventEmitter<SystemSceneSelection | null>();

  @ViewChild(
    'sceneHost',
    {
      static:
        true,
    },
  )
  private sceneHostRef!:
    ElementRef<HTMLElement>;

  @ViewChild(
    'sceneCanvas',
    {
      static:
        true,
    },
  )
  private sceneCanvasRef!:
    ElementRef<HTMLCanvasElement>;

  private readonly platformId =
    inject(
      PLATFORM_ID,
    );

  private readonly runtimeFactory =
    inject(
      SYSTEM_SCENE_RUNTIME_FACTORY,
    );

  private runtime:
    SystemSceneRuntime | null =
    null;

  private resizeObserver:
    ResizeObserver | null =
    null;

  private listeningToWindowResize =
    false;

  private listeningToDocumentVisibility =
    false;

  private readonly onWindowResize =
    () => {
      this.resizeRuntime();
    };

  private readonly onDocumentVisibilityChange =
    () => {
      this.applyDocumentVisibility();
    };

  private readonly renderStateSignal =
    signal<SystemSceneRenderState>(
      'initializing',
    );

  private readonly renderInfoSignal =
    signal<SystemSceneRenderInfo | null>(
      null,
    );

  private readonly selectionSignal =
    signal<SystemSceneSelection | null>(
      null,
    );

  private readonly trackingSelectionSignal =
    signal<SystemSceneSelection | null>(
      null,
    );

  private readonly cameraDistanceSignalORBVIS1R4 = signal<SystemSceneCameraDistanceORBVIS1R4 | null>(null);
  readonly cameraDistanceORBVIS1R4 = this.cameraDistanceSignalORBVIS1R4.asReadonly();
  private cameraDistanceTimerORBVIS1R4: ReturnType<typeof setInterval> | null = null;

  private stopCameraDistanceORBVIS1R4(): void {
    if (this.cameraDistanceTimerORBVIS1R4 !== null) {
      clearInterval(this.cameraDistanceTimerORBVIS1R4);
      this.cameraDistanceTimerORBVIS1R4 = null;
    }
    this.cameraDistanceSignalORBVIS1R4.set(null);
  }

  private startCameraDistanceORBVIS1R4(): void {
    this.stopCameraDistanceORBVIS1R4();
    if ((!this.runtime?.readCameraDistanceORBVIS1R4 && !this.runtime?.readDysonShip) || !this.selectionSignal() || !this.bodyCardOpenSignal()) return;
    const sample = () => {
      const selection = this.selectionSignal();
      if(selection?.kind==='ship'){
        const ship=this.runtime?.readDysonShip?.(selection.bodyId)??null;
        const old=this.selectedDysonShip();
        if(ship?.id!==old?.id||ship?.phase!==old?.phase||ship?.visible!==old?.visible)this.selectedDysonShip.set(ship);
        return;
      }
      const next = selection && this.bodyCardOpenSignal()
        ? this.runtime?.readCameraDistanceORBVIS1R4?.(selection.bodyId) ?? null : null;
      const previous = this.cameraDistanceSignalORBVIS1R4();
      if (next === null && previous === null) return;
      if (next && previous && next.bodyId === previous.bodyId &&
          next.centerDistanceScene === previous.centerDistanceScene &&
          next.pivotDistanceScene === previous.pivotDistanceScene &&
          next.minimumPivotDistanceScene === previous.minimumPivotDistanceScene &&
          next.freeWheelAvailable === previous.freeWheelAvailable) return;
      this.cameraDistanceSignalORBVIS1R4.set(next);
    };
    sample();
    this.cameraDistanceTimerORBVIS1R4 = setInterval(sample, 200);
  }

  formatCameraDistanceORBVIS1R4(value: number): string {
    return value !== 0 && Math.abs(value) < 0.000001
      ? value.toExponential(6).replace('.', ',')
      : value.toLocaleString('es-ES', { minimumFractionDigits: 6, maximumFractionDigits: 6 });
  }

  private readonly bodyCardOpenSignal =
    signal(
      false,
    );

  private readonly planetsVisibleSignal =
    signal(
      true,
    );

  private readonly coloniesVisibleSignalT7n=signal(false);
  private lastColonySystemIdentityT7n:string|null=null;

  private readonly moonsVisibleSignal =
    signal(
      false,
    );

  private readonly habitableZoneVisibleSignal =
    signal(
      false,
    );

  private readonly orbitalRiskVisibleSignal =
    signal(
      false,
    );

  private readonly asteroidsVisibleSignal =
    signal(
      false,
    );

  private readonly cometsVisibleSignal =
    signal(
      false,
    );

  private readonly transNeptunianObjectsVisibleSignal =
    signal(
      false,
    );

  private readonly capturedObjectsVisibleSignal =
    signal(
      false,
    );

  private readonly artificialSatellitesVisibleSignal =
    signal(
      false,
    );

  private readonly orbitLinesVisibleSignal = signal(true);
  private readonly focusedLaboratoryStarSignal = signal<string | null>(null);
  private readonly laboratoryDistancesSignal = signal<readonly LaboratoryStarDistance[]>([]);

  readonly orbitLinesVisible = this.orbitLinesVisibleSignal.asReadonly();
  readonly focusedLaboratoryStar = this.focusedLaboratoryStarSignal.asReadonly();
  readonly laboratoryDistances = this.laboratoryDistancesSignal.asReadonly();
  private readonly manualFreeWheelSignalORBVIS1R6 = signal(true);
  readonly manualFreeWheelORBVIS1R6 = this.manualFreeWheelSignalORBVIS1R6.asReadonly();
  private readonly stellarDistancesVisibleSignalORBVIS1R6 = signal(false);
  readonly stellarDistancesVisibleORBVIS1R6 = this.stellarDistancesVisibleSignalORBVIS1R6.asReadonly();
  private readonly planetNavigatorOpenSignalORBVIS1R6 = signal(false);
  readonly planetNavigatorOpenORBVIS1R6 = this.planetNavigatorOpenSignalORBVIS1R6.asReadonly();
  readonly clockPanelORBVIS2=signal(false);
  readonly labelsORBVIS2=signal(false);
  readonly dysonShipMarkersVisible=signal(false);
  readonly selectedDysonShip=signal<DysonShipInspection|null>(null);
  readonly dysonShipFicheOpen=signal(false);
  readonly dysonRemainingRouteVisible=signal(false);
  readonly selectedColonialHub=signal<SystemSceneColonialHubInspectionVISCIV7|null>(null);
  toggleDysonRemainingRoute():void{
    const ship=this.selectedDysonShip();if(!ship)return;
    const enabled=!this.dysonRemainingRouteVisible();
    this.dysonRemainingRouteVisible.set(enabled);
    this.runtime?.setDysonRemainingRoute?.(enabled?ship.id:null);
  }
  dysonShipCurrentDestination(ship:DysonShipInspection):string{
    return ship.phase==='RETURNING'||ship.phase==='AT_ORIGIN'?ship.originTitle:this.dysonShipDestinationLabel(ship);
  }
  dysonShipCurrentOrigin(ship:DysonShipInspection):string{
    return ship.phase==='RETURNING'?this.dysonShipDestinationLabel(ship):ship.originTitle;
  }
  colonialHubLineageLabel(hub:SystemSceneColonialHubInspectionVISCIV7):string{
    return hub.plan.lineage==='HUMANOID'?'Humanoide':hub.plan.lineage==='REPTILIAN'?'Reptiliana':'Insectoide';
  }
  colonialHubOrbitLabel(hub:SystemSceneColonialHubInspectionVISCIV7):string{
    return this.formatDysonNumber(hub.plan.orbitRadiusPlanetRadii,2)+' radios planetarios (representación)';
  }
  colonialHubInclinationLabel(hub:SystemSceneColonialHubInspectionVISCIV7):string{
    return this.formatDysonNumber(Math.abs(hub.plan.inclinationRadians)*180/Math.PI,2)+'°';
  }
  colonialHubPeriodLabel(hub:SystemSceneColonialHubInspectionVISCIV7):string{
    const speed=Math.abs(hub.plan.angularSpeedRadiansPerDay);
    return speed>0?this.formatDysonNumber(2*Math.PI/speed,1)+' días de simulación':'No disponible';
  }
  openDysonShipFiche():void{if(this.selectedDysonShip())this.dysonShipFicheOpen.set(true);}
  closeDysonShipFiche():void{this.dysonShipFicheOpen.set(false);}
  dysonShipPhaseLabel(ship:DysonShipInspection):string{
    const towardDestination = ship.destinationKind === 'MEGASTATION' ? 'En tránsito hacia la megaestación' : 'En tránsito hacia Dyson';
    const docked = ship.destinationKind === 'MEGASTATION' ? 'Acoplada a la megaestación' : 'Acoplada a Dyson';
    return !ship.visible?'Fuera del corredor visible':ship.waiting?'Esperando corredor seguro':ship.phase==='DOCKED'?docked:ship.phase==='AT_ORIGIN'?'Detenida en origen':ship.phase==='RETURNING'?'Regresando al origen':towardDestination;
  }
  dysonShipLineageLabel(ship:DysonShipInspection):string{return ship.lineage==='HUMANOID'?'Humanoide':ship.lineage==='REPTILIAN'?'Reptiliana':'Insectoide';}
  dysonShipTechnologyLabel(ship:DysonShipInspection):string{return ship.tier === 'VERY_ADVANCED' ? 'Muy avanzada' : 'Avanzada';}
  dysonShipOriginKindLabel(ship:DysonShipInspection):string{return ship.originKind === 'NATIVE' ? 'Planeta natal' : ship.originKind === 'MOON' ? 'Colonia lunar' : 'Colonia planetaria';}
  dysonShipMissionLabel(ship:DysonShipInspection):string{return ship.service==='COLONIAL_COMMERCIAL'?'Transporte intercolonial de pasajeros':'Transporte de construcción de megaestructuras';}
  dysonShipDestinationLabel(ship:DysonShipInspection):string{return ship.destinationKind==='MEGASTATION'?`Megaestación orbital · ${ship.hostTitle}`:`Dyson · ${ship.hostTitle}`;}
  dysonShipFleetLabel(ship:DysonShipInspection):string{return ship.service==='COLONIAL_COMMERCIAL'?'TRANSPORTE COLONIAL · CIVILIZACIÓN MUY AVANZADA':'TRANSPORTE LOGÍSTICO · DYSON';}
  dysonShipClassLabel(ship:DysonShipInspection):string{return ship.service==='COLONIAL_COMMERCIAL'?'Nave de pasaje y enlace colonial':'Nave de transporte';}
  dysonShipDistanceLabel(ship:DysonShipInspection):string{
    const au = ship.physical.distanceAu;
    if (au >= .1) return `${this.formatDysonNumber(au, au >= 100 ? 0 : au >= 10 ? 1 : 2)} UA`;
    const km = ship.physical.distanceKilometers;
    return km >= 1_000_000 ? `${this.formatDysonNumber(km / 1_000_000, 2)} M km` : `${this.formatDysonNumber(km, 0)} km`;
  }
  dysonShipSpeedLabel(kmS: number):string{return `${this.formatDysonNumber(kmS, kmS >= 10_000 ? 0 : 1)} km/s`; }
  dysonShipLightFractionLabel(fraction: number):string{return `${this.formatDysonNumber(fraction, 4)} c`; }
  dysonShipDurationLabel(seconds: number):string{
    if (seconds >= 86400 * 365) return `${this.formatDysonNumber(seconds / (86400 * 365), 1)} años`;
    if (seconds >= 86400 * 30) return `${this.formatDysonNumber(seconds / (86400 * 30), 1)} meses`;
    if (seconds >= 86400) return `${this.formatDysonNumber(seconds / 86400, seconds >= 86400 * 10 ? 0 : 1)} días`;
    if (seconds >= 3600) return `${this.formatDysonNumber(seconds / 3600, seconds >= 3600 * 10 ? 0 : 1)} h`;
    if (seconds >= 60) return `${this.formatDysonNumber(seconds / 60, seconds >= 600 ? 0 : 1)} min`;
    return `${this.formatDysonNumber(seconds, seconds >= 10 ? 0 : 1)} s`;
  }
  private formatDysonNumber(value:number, maximumFractionDigits:number):string{
    return new Intl.NumberFormat('es-ES',{maximumFractionDigits,minimumFractionDigits:0}).format(value);
  }
  readonly clockSpeedsORBVIS2=SKY_SPEEDS407;
  readonly clockMode407=signal<SkyTimeMode401>('INSPECTION');
  private syncClock407():void{
    if(!this.gameplaySceneControls||!this.snapshot)return;
    const state=visualSkyClock407(this.snapshot).state;
    this.clockSpeedIndexORBVIS2.set(SKY_SPEEDS407.findIndex(v=>v===state.factor));
    this.clockDirectionORBVIS2.set(state.direction);this.clockPausedORBVIS2.set(state.paused);this.clockMode407.set(state.mode);
  }
  setClockMode407(mode:SkyTimeMode401):void{this.syncClock407();this.clockMode407.set(mode);this.applyClockORBVIS2();}
  resetClockInstant407():void{if(!this.gameplaySceneControls||!this.snapshot)return;visualSkyClock407(this.snapshot).reset(currentHighResolutionTimestampMilliseconds());this.runtime?.resetDecorativeClock407?.();this.syncClock407();this.applyClockORBVIS2();}
  readonly clockSpeedIndexORBVIS2=signal(3);
  readonly clockDirectionORBVIS2=signal<1|-1>(1);
  readonly clockPausedORBVIS2=signal(false);
  readonly navigatorSearchORBVIS2=signal('');
  readonly navigatorCategoryORBVIS2=signal('Planetas');
  readonly navigatorEntriesORBVIS2=signal<readonly Orbvis2Destination[]>([]);
  clockSpeedORBVIS2():number{return SKY_SPEEDS407[this.clockSpeedIndexORBVIS2()]??1;}
  toggleClockPanelORBVIS2():void{this.syncClock407();this.clockPanelORBVIS2.update(v=>!v);}
  toggleLabelsORBVIS2():void{this.labelsORBVIS2.update(v=>!v);this.runtime?.setLabelsORBVIS2?.(this.labelsORBVIS2());}
  toggleDysonShipMarkers():void{
    if(!this.artificialSatellitesVisibleSignal())return;
    this.dysonShipMarkersVisible.update(v=>!v);
    this.runtime?.setDysonShipMarkersVisible?.(this.dysonShipMarkersVisible());
  }
  changeClockSpeedORBVIS2(delta:number):void{
    this.clockSpeedIndexORBVIS2.update(i=>Math.max(0,Math.min(SKY_SPEEDS407.length-1,i+delta)));this.applyClockORBVIS2();
  }
  changeClockDirectionORBVIS2(direction:1|-1):void{this.clockDirectionORBVIS2.set(direction);this.applyClockORBVIS2();}
  toggleClockPauseORBVIS2():void{this.clockPausedORBVIS2.update(v=>!v);this.applyClockORBVIS2();}
  resetClockRateORBVIS2():void{this.clockSpeedIndexORBVIS2.set(3);this.clockDirectionORBVIS2.set(1);this.applyClockORBVIS2();}
  private applyClockORBVIS2():void{
    if(this.gameplaySceneControls&&this.snapshot){const clock=visualSkyClock407(this.snapshot),now=currentHighResolutionTimestampMilliseconds();
      if(clock.state.mode!==this.clockMode407()&&this.clockMode407()==='INSPECTION')clock.setInspectionRate(systemSceneInspectionRate407(this.snapshot),now);
      clock.configure({mode:this.clockMode407(),factor:this.clockSpeedORBVIS2(),direction:this.clockDirectionORBVIS2(),paused:this.clockPausedORBVIS2()},now);}
    this.runtime?.setClockRateORBVIS2?.(this.clockPausedORBVIS2()?0:this.clockSpeedORBVIS2()*this.clockDirectionORBVIS2());
  }
  readonly navigatorGroupsORBVIS2=computed(()=>orbvis2DestinationGroups(this.navigatorEntriesORBVIS2(),this.navigatorSearchORBVIS2()));
  navigateToObjectORBVIS2(id:string):void{
    const entry=this.navigatorEntriesORBVIS2().find(e=>e.id===id);
    if(!this.gameplaySceneControls||!entry||!this.runtime)return;
    if(entry.kind==='planet'){this.navigateToPlanetORBVIS1R6(id);return;}
    if(entry.kind==='moon')this.moonsVisibleSignal.set(true);
    if(entry.kind==='artificial'){this.planetsVisibleSignal.set(true);this.artificialSatellitesVisibleSignal.set(true);}
    if(entry.kind==='minor-body'){
      const body=this.snapshot.minorBodies.find(b=>b.id===id);if(!body)return;
      switch(minorBodyLayerKeyForKind(body.minorBodyKind)){
        case 'asteroids':this.asteroidsVisibleSignal.set(true);break;
        case 'comets':this.cometsVisibleSignal.set(true);break;
        case 'transNeptunianObjects':this.transNeptunianObjectsVisibleSignal.set(true);break;
        case 'capturedObjects':this.capturedObjectsVisibleSignal.set(true);break;
      }
    }
    this.applyLayerVisibility();
    if(this.runtime.navigateToObjectORBVIS2?.(id)){
      this.focusedLaboratoryStarSignal.set(null);
      this.trackingSelectionSignal.set({bodyId:id,kind:entry.kind,label:entry.label,title:entry.title});
      if(entry.kind==='artificial' && entry.category==='Megaestaciones orbitales'){
        this.manualFreeWheelSignalORBVIS1R6.set(false);
        this.runtime?.setManualFreeWheelORBVIS1R6?.(false);
      }
      this.planetNavigatorOpenSignalORBVIS1R6.set(false);
    }
  }

  toggleManualFreeWheelORBVIS1R6(): void {
    if (!this.gameplaySceneControls) return;
    this.manualFreeWheelSignalORBVIS1R6.update(value => !value);
    this.runtime?.setManualFreeWheelORBVIS1R6?.(this.manualFreeWheelORBVIS1R6());
  }

  toggleStellarDistancesORBVIS1R6(): void {
    if (!this.gameplaySceneControls || !this.stellarDistanceControlsAvailable()) return;
    this.stellarDistancesVisibleSignalORBVIS1R6.update(value => !value);
  }

  togglePlanetNavigatorORBVIS1R6(): void {
    if (!this.gameplaySceneControls || (!this.navigatorEntriesORBVIS2().length && !this.planetNavigatorOpenORBVIS1R6())) return;
    this.planetNavigatorOpenSignalORBVIS1R6.update(value => !value);
  }

  planetNavigationGroupsORBVIS1R6() {
    return systemScenePlanetNavigationGroupsORBVIS1R6(this.snapshot);
  }

  navigateToPlanetORBVIS1R6(bodyId: string): void {
    if (!this.gameplaySceneControls || !this.runtime?.navigateToPlanetORBVIS1R6) return;
    const body = [...this.snapshot.planets, ...(this.snapshot.pulsarPlanetVisuals ?? [])].find(planet => planet.id === bodyId);
    if (!body) return;
    // A listed, disclosed planet remains reachable even with its layer hidden.
    if (!this.planetsVisible()) {
      this.planetsVisibleSignal.set(true);
      this.applyLayerVisibility();
    }
    if (this.runtime.navigateToPlanetORBVIS1R6(bodyId)) {
      this.focusedLaboratoryStarSignal.set(null);
      this.trackingSelectionSignal.set({bodyId, kind: 'planet', label: body.label, title: body.title});
      this.planetNavigatorOpenSignalORBVIS1R6.set(false);
    }
  }

  /** Rendered host population only; the simulation/scientific sources stay authoritative. */
  gameplayHostLayout() {
    return this.gameplaySceneControls ? systemSceneGameplayHostLayout(this.snapshot) : [];
  }

  habitableZoneHostLabel(zone: SystemSceneHabitableZoneSnapshot): string {
    return systemSceneHabitableZoneHostLabel(this.snapshot, zone);
  }


  toggleOrbitLines(): void {
    if (!this.laboratoryOrbitControls && !this.laboratoryMultipleControls &&
        !this.gameplaySceneControls) return;
    this.orbitLinesVisibleSignal.update(value => !value);
    this.applyLayerVisibility();
  }

  /** Production reveals stellar telemetry only when its orbit is catalogued. */
  stellarDistanceControlsAvailable(): boolean {
    if (this.snapshot.stars.length < 2) return false;
    if (this.laboratoryMultipleControls) return true;
    return this.gameplaySceneControls &&
      (this.snapshot.knowledgeLevel === ArchiveStellarSystemKnowledgeLevel.CATALOGUED ||
       this.snapshot.knowledgeLevel === ArchiveStellarSystemKnowledgeLevel.CONFIRMED) &&
      this.snapshot.orbits.some(orbit => orbit.kind === 'stellar') &&
      this.snapshot.stars.every(star => star.motionContributions.length > 0) &&
      this.snapshot.motions.length > 0;
  }

  centerLaboratorySystem(starId: string): boolean {
    if ((!this.laboratoryMultipleControls && !this.gameplaySceneControls) ||
        this.snapshot.stars.length < 2 ||
        !this.snapshot.stars.some(star => star.id === starId)) return false;
    const radius = this.laboratoryMultipleControls
      ? laboratorySubsystemRadius(this.snapshot, starId)
      : productionStarFocusRadius(this.snapshot, starId);
    if (this.runtime?.focusLaboratorySystem?.(starId, radius)) {
      this.focusedLaboratoryStarSignal.set(starId);
      this.trackingSelectionSignal.set(null);
      return true;
    }
    return false;
  }

  private updateLaboratoryDistances(day: number): void {
    if (this.stellarDistanceControlsAvailable()) {
      this.laboratoryDistancesSignal.set(laboratoryStarDistances(this.snapshot, day));
    } else {
      this.laboratoryDistancesSignal.set([]);
    }
  }

  readonly planetsVisible =
    this.planetsVisibleSignal.asReadonly();

  readonly coloniesVisibleT7n=this.coloniesVisibleSignalT7n.asReadonly();

  colonialBodiesCountT7n():number{
    return [...this.snapshot.planets,...this.snapshot.moons]
      .filter(body=>systemSceneHasConfirmedColonyT7n(body.visualInfrastructurePlans)).length;
  }

  toggleColoniesT7n():void{
    if(this.colonialBodiesCountT7n()===0)return;
    this.coloniesVisibleSignalT7n.update(value=>!value);
    this.applyLayerVisibility();
  }

  readonly moonsVisible =
    this.moonsVisibleSignal.asReadonly();

  readonly habitableZoneVisible =
    this.habitableZoneVisibleSignal.asReadonly();

  readonly orbitalRiskVisible =
    this.orbitalRiskVisibleSignal.asReadonly();

  readonly asteroidsVisible =
    this.asteroidsVisibleSignal.asReadonly();

  readonly cometsVisible =
    this.cometsVisibleSignal.asReadonly();

  readonly transNeptunianObjectsVisible =
    this.transNeptunianObjectsVisibleSignal.asReadonly();

  readonly capturedObjectsVisible =
    this.capturedObjectsVisibleSignal.asReadonly();

  readonly artificialSatellitesVisible =
    this.artificialSatellitesVisibleSignal.asReadonly();

  readonly selection =
    this
      .selectionSignal
      .asReadonly();

  readonly trackingSelection =
    this
      .trackingSelectionSignal
      .asReadonly();

  readonly bodyCardOpen =
    this
      .bodyCardOpenSignal
      .asReadonly();

  readonly renderState =
    this
      .renderStateSignal
      .asReadonly();

  readonly renderInfo =
    this
      .renderInfoSignal
      .asReadonly();

  scientificBodyFichesUnlocked():
    boolean {
    return systemSceneScientificAccess(
      this.snapshot.discoveryStateCode,
    ).scientificBodyFichesUnlocked;
  }

  scientificBodyFicheAccessCode():
    'LOCKED' |
    'UNLOCKED' {
    return this.scientificBodyFichesUnlocked()
      ? 'UNLOCKED'
      : 'LOCKED';
  }

  planetScientificFicheRoute(): readonly string[] | null {
    const selection = this.selectionSignal();
    return this.scientificBodyFichesUnlocked() && selection?.kind === 'planet'
      ? systemScenePlanetFicheRoute(this.snapshot, selection.bodyId) : null;
  }

  moonScientificFicheRoute(): readonly string[] | null {
    const selection = this.selectionSignal();
    return this.scientificBodyFichesUnlocked() && selection?.kind === 'moon'
      ? systemSceneMoonFicheRoute(this.snapshot, selection.bodyId) : null;
  }

  minorBodyScientificFicheRoute():
    readonly string[] | null {

    if (
      !this.scientificBodyFichesUnlocked()
    ) {
      return null;
    }

    const selection =
      this.selectionSignal();

    if (
      selection ===
        null ||
      selection.kind !==
        'minor-body'
    ) {
      return null;
    }

    const body =
      this.snapshot.minorBodies.find(
        candidate =>
          candidate.id ===
          selection.bodyId,
      );

    if (
      body ===
        undefined
    ) {
      return null;
    }

    const targetKind =
      body.minorBodyKind.name ===
        'ASTEROID'
        ? 'asteroid'
        : body.minorBodyKind.name ===
          'COMET'
          ? 'comet'
          : body.minorBodyKind.name ===
            'TRANS_NEPTUNIAN_OBJECT'
            ? 'tno'
            : body.minorBodyKind.name === 'CAPTURED_EXTRASOLAR_OBJECT'
              ? 'captured'
              : null;

    if (
      targetKind ===
        null
    ) {
      return null;
    }

    const match =
      /^(?:mh-[abc]-)?minor-\d+-([0-9A-F]{32})$/.exec(
        body.id,
      );

    if (
      match ===
        null
    ) {
      return null;
    }

    return Object.freeze([
      '/system',
      this.snapshot.address.galaxyIndex,
      this.snapshot.address.sectorKey,
      this.snapshot.address.galacticObjectIndex,
      'minor-body',
      targetKind,
      match[1]!,
    ]);
  }

  planetScientificFicheQueryParams():
    Readonly<{
      u: string;
    }> {

    return scientificRouteQueryParams(
      this.snapshot.universeSeed,
      this.snapshot.generatorVersionCode,
    );
  }

  planetCount():
    number {
    return this.snapshot.planets.length + (this.snapshot.pulsarPlanetVisuals?.length ?? 0);
  }

  habitableZoneCount():
    number {
    return this.snapshot.habitableZones?.length ??
      (this.snapshot.layers.habitableZoneAvailable ? 1 : 0);
  }

  asteroidBeltCount():
    number {
    return this.snapshot.asteroidBelts
      ?.length ??
      0;
  }

  asteroidLayerAvailable():
    boolean {
    return this.asteroidCount() >
      0 ||
      this.asteroidBeltCount() >
      0;
  }

  asteroidBeltLegend():
    string {
    return (
      this.snapshot.asteroidBelts ?? []
    )
      .map(
        belt =>
          `${belt.region} ${this.formatAu(belt.innerEdgeAu)}–${this.formatAu(belt.outerEdgeAu)} AU · pico ${this.formatAu(belt.peakAu)} AU`,
      )
      .join(' · ');
  }

  orbitalRiskTargetCount():
    number {
    return this.snapshot.layers.orbitalRiskTargetCount;
  }

  orbitalRiskRelevantTargetCount():
    number {
    return this.snapshot.orbitalRiskTargets.length;
  }

  orbitalRiskLayerAvailable(): boolean {
    return this.snapshot.orbitalRiskEvaluated === true ||
      this.snapshot.orbitalRiskTargets.length > 0;
  }

  orbitalCrossingTargetCount():
    number {
    return this.snapshot.layers.orbitalCrossingTargetCount;
  }

  orbitalApproachTargetCount():
    number {
    return this.snapshot.layers.orbitalApproachTargetCount;
  }

  orbitalCollisionGeometryTargetCount():
    number {
    return this.snapshot.layers.orbitalCollisionGeometryTargetCount;
  }

  selectedOrbitalRiskTarget():
    SystemSceneOrbitalRiskTargetSnapshot | null {
    const selection =
      this.selectionSignal();

    if (
      selection === null
    ) {
      return null;
    }

    return this.snapshot.orbitalRiskTargets.find(
      target =>
        target.targetBodyId === selection.bodyId,
    ) ?? null;
  }

  formatAu(
    value:
      number | null,
  ): string {
    if (
      value === null
    ) {
      return '—';
    }

    return value < 0.1
      ? value.toFixed(3)
      : value < 10
        ? value.toFixed(2)
        : value.toFixed(1);
  }

  asteroidCount():
    number {
    return this.minorBodyCountForLayer(
      'asteroids',
    );
  }

  cometCount():
    number {
    return this.minorBodyCountForLayer(
      'comets',
    );
  }

  transNeptunianObjectCount():
    number {
    return this.minorBodyCountForLayer(
      'transNeptunianObjects',
    );
  }

  capturedObjectCount():
    number {
    return this.minorBodyCountForLayer(
      'capturedObjects',
    );
  }

  artificialSatellitePlanetCount():
    number {
    return this.snapshot.planets.filter(
      planet => supportsSystemSceneArtificialSatellitesV1(
        planet.visualCivilizationTier ?? null,
      ),
    ).length;
  }

  artificialLayerAvailableHF11():boolean {
    return this.artificialSatellitePlanetCount()>0 || (this.runtime?.shipCountHF11?.()??0)>0;
  }

  artificialSatelliteCount():
    number {
    const systemIdentity =
      `${this.snapshot.universeSeed}|v${this.snapshot.generatorVersionCode}|${this.snapshot.proceduralIdentity}`;
    return this.snapshot.planets.reduce((count, planet) => {
      const tier = planet.visualCivilizationTier ?? null;
      if (!supportsSystemSceneArtificialSatellitesV1(tier)) {
        return count;
      }
      const seed = systemScenePlanetSurfaceTextureSeedV1(systemIdentity, planet.id);
      // The shared VISCIV.6e manifest powers both count and actual meshes.
      return count + buildSystemSceneOrbitalInfrastructureManifestVISCIV6e(
        seed, tier, planet.radiusScene,
      ).totalCount;
    }, 0);
  }

  /** QA-only projection. Never reads private biology or non-confirmed objects. */
  orbitalInfrastructureDiagnosticRowsVISCIV6e() {
    if (!this.orbitalInfrastructureDebug) return [];
    const identity = `${this.snapshot.universeSeed}|v${this.snapshot.generatorVersionCode}|${this.snapshot.proceduralIdentity}`;
    return this.snapshot.planets.map(planet => {
      const tier = planet.visualCivilizationTier ?? null;
      const manifest = buildSystemSceneOrbitalInfrastructureManifestVISCIV6e(
        systemScenePlanetSurfaceTextureSeedV1(identity, planet.id), tier, planet.radiusScene,
      );
      return Object.freeze({
        bodyId: planet.id, label: planet.label, tier: tier ?? 'SIN TIER VISUAL',
        satellites: manifest.satelliteCount, stations: manifest.stationCount,
        rings: manifest.ringCount,
      });
    });
  }

  togglePlanets():
    void {

    if (
      this.snapshot.planets.length + (this.snapshot.pulsarPlanetVisuals?.length ?? 0) ===
        0
    ) {
      return;
    }

    this.planetsVisibleSignal.update(
      value =>
        !value,
    );

    this.applyLayerVisibility();
  }

  toggleMoons():
    void {

    if (
      this.snapshot.layers.moonCount ===
        0
    ) {
      return;
    }

    this.moonsVisibleSignal.update(
      value =>
        !value,
    );

    this.applyLayerVisibility();
  }

  toggleHabitableZone():
    void {

    if (
      !this.snapshot.layers.habitableZoneAvailable
    ) {
      return;
    }

    this.habitableZoneVisibleSignal.update(
      value =>
        !value,
    );

    this.applyLayerVisibility();
  }

  toggleOrbitalRisk():
    void {

    if (!this.orbitalRiskLayerAvailable()) {
      return;
    }

    this.orbitalRiskVisibleSignal.update(
      value =>
        !value,
    );

    this.applyLayerVisibility();
  }

  toggleAsteroids():
    void {
    this.toggleMinorBodyLayer(
      'asteroids',
    );
  }

  toggleComets():
    void {
    this.toggleMinorBodyLayer(
      'comets',
    );
  }

  toggleTransNeptunianObjects():
    void {
    this.toggleMinorBodyLayer(
      'transNeptunianObjects',
    );
  }

  toggleCapturedObjects():
    void {
    this.toggleMinorBodyLayer(
      'capturedObjects',
    );
  }

  toggleArtificialSatellites():
    void {

    if (!this.artificialLayerAvailableHF11()) return;

    this.artificialSatellitesVisibleSignal.update(
      value =>
        !value,
    );

    if(!this.artificialSatellitesVisibleSignal()){
      this.dysonShipMarkersVisible.set(false);
      this.runtime?.setDysonShipMarkersVisible?.(false);
    }
    this.applyLayerVisibility();
  }

  selectionKindLabel(
    kind:
      SystemSceneSelection['kind'],
  ): string {
    switch (
      kind
    ) {
      case 'star':
        return 'ESTRELLA';
      case 'planet':
        return 'PLANETA';
      case 'moon':
        return 'LUNA';
      case 'ship':
        return 'NAVE ESPACIAL';
      case 'artificial':
        return 'INFRAESTRUCTURA ORBITAL';
      default:
        return 'CUERPO MENOR';
    }
  }

  selectedBodyCard():
    SystemSceneBodyCard | null {
    const selection =
      this.selectionSignal();

    if (
      selection ===
        null
    ) {
      return null;
    }

    if(selection.kind==='ship')return null;
    if(selection.kind==='artificial'){
      const entry=this.navigatorEntriesORBVIS2().find(e=>e.id===selection.bodyId&&e.kind==='artificial');
      return entry?{bodyId:entry.id,kind:'artificial',kindLabel:entry.category,title:entry.title,designation:entry.label,
        colorHex:entry.colorHex,hostTitle:entry.host,subtypeLabel:'Reconstrucción visual procedural',orbitLabel:null,orbitKindLabel:null,orbitalRisk:null}:null;
    }
    return buildSystemSceneBodyCard(
      this.snapshot,
      selection.bodyId,
    );
  }

  openSelectedBodyCard():
    void {
    if (
      this.selectionSignal() !==
        null
    ) {
      this.bodyCardOpenSignal.set(
        true,
      );
      this.startCameraDistanceORBVIS1R4();
    }
  }

  closeSelectedBodyCard():
    void {
    // In the scientific viewer closing the card is a true deselection.
    // Preserve the laboratory's existing inspection-only close action.
    if (this.gameplaySceneControls) {
      if (this.runtime?.deselectBody) this.runtime.deselectBody();
      else this.handleBodySelectionChange(null);
      return;
    }
    this.bodyCardOpenSignal.set(
      false,
    );
    this.stopCameraDistanceORBVIS1R4();
  }

  private handleBodySelectionChange(selection: SystemSceneSelection | null): void {
    const previous = this.selectionSignal();
    this.selectionSignal.set(selection);
    this.bodyCardOpenSignal.set(selection !== null);
    if(previous?.bodyId!==selection?.bodyId)this.dysonRemainingRouteVisible.set(false);
    this.selectedColonialHub.set(selection?.kind==='artificial'?this.runtime?.readColonialHubVISCIV7?.(selection.bodyId)??null:null);
    if(selection?.kind==='ship'||previous?.kind==='ship'){
      this.dysonShipFicheOpen.set(false);
      this.selectedDysonShip.set(selection?.kind==='ship'?this.runtime?.readDysonShip?.(selection.bodyId)??null:null);
    }
    if (selection === null && previous !== null && this.gameplaySceneControls &&
        this.isSelectionVisible(previous)) {
      // Closing an inspection is not a camera navigation request. Keep the
      // active tracking target, local lunar frame and exact current framing.
      // If an approach was still running, freeze that framing, not the orbit.
      if (this.manualFreeWheelSignalORBVIS1R6()) {
        this.manualFreeWheelSignalORBVIS1R6.set(false);
        this.runtime?.setManualFreeWheelORBVIS1R6?.(false);
      }
      // HF10: a mega-station fiche is modal. Returning to the scene after
      // explicitly following the station must let its approach finish, not
      // freeze the old target before the first animation frame.
      const centeringHub = previous.kind==='artificial' &&
        this.trackingSelectionSignal()?.bodyId===previous.bodyId &&
        !!this.runtime?.readColonialHubVISCIV7?.(previous.bodyId);
      if(!centeringHub)this.runtime?.holdTrackingFramingORBVIS1R9HF2?.();
    }
    this.startCameraDistanceORBVIS1R4();
    this.bodySelectionChange.emit(selection);
  }

  isSelectedBodyTracked():
    boolean {
    const selection =
      this.selectionSignal();

    const trackingSelection =
      this.trackingSelectionSignal();

    return (
      selection !== null &&
      trackingSelection !== null &&
      selection.bodyId ===
        trackingSelection.bodyId
    );
  }

  followSelectedBody():
    void {
    const selection =
      this.selectionSignal();

    if (
      selection === null
    ) {
      return;
    }

    const followed =
      this.runtime
        ?.followBody
        ?.(
          selection.bodyId,
        ) ??
      false;

    if (
      followed
    ) {
      this.focusedLaboratoryStarSignal.set(null);
      this.trackingSelectionSignal.set(
        selection,
      );
      if(selection.kind==='ship' || (selection.kind==='artificial' &&
        !!this.runtime?.readColonialHubVISCIV7?.(selection.bodyId))){
        this.manualFreeWheelSignalORBVIS1R6.set(false);
        this.runtime?.setManualFreeWheelORBVIS1R6?.(false);
      }
    }
  }

  ngAfterViewInit():
    void {

    if (
      !isPlatformBrowser(
        this.platformId,
      )
    ) {
      this
        .renderStateSignal
        .set(
          'unavailable',
        );

      return;
    }

    try {
      this.runtime =
        this
          .runtimeFactory(
            this
              .sceneCanvasRef
              .nativeElement,
            selection => this.handleBodySelectionChange(selection),
            day => {this.syncClock407();this.updateLaboratoryDistances(day);},
          );

      this.installResizeHandling();
      this.installVisibilityHandling();
      this.resizeRuntime();
      this.renderSnapshot();
    } catch (
      error
    ) {
      this
        .runtime
        ?.dispose();

      this.runtime =
        null;

      this
        .renderStateSignal
        .set(
          error instanceof
            SystemSceneWebGl2UnavailableError
            ? 'unavailable'
            : 'error',
        );
    }
  }

  ngOnChanges(
    changes:
      SimpleChanges,
  ):
    void {

    if(changes['snapshot']!==undefined){
      // No reiniciar la capa si el mismo sistema emite un snapshot nuevo.
      const identity=`${this.snapshot.universeSeed}|${this.snapshot.proceduralIdentity}`;
      if(identity!==this.lastColonySystemIdentityT7n){
        this.coloniesVisibleSignalT7n.set(false);
        if(this.gameplaySceneControls)this.moonsVisibleSignal.set(this.snapshot.layers.moonCount>0);
        this.planetNavigatorOpenSignalORBVIS1R6.set(false);
        this.stellarDistancesVisibleSignalORBVIS1R6.set(false);
        this.clockPanelORBVIS2.set(false);this.labelsORBVIS2.set(false);
        this.dysonShipMarkersVisible.set(false);
        this.clockSpeedIndexORBVIS2.set(3);this.clockDirectionORBVIS2.set(1);this.clockPausedORBVIS2.set(false);
        this.navigatorSearchORBVIS2.set('');this.navigatorCategoryORBVIS2.set('Planetas');
        this.lastColonySystemIdentityT7n=identity;
      }
    }
    if(changes['gameplaySceneControls']!==undefined && this.gameplaySceneControls)
      this.moonsVisibleSignal.set(this.snapshot.layers.moonCount>0);
    if (
      (changes['snapshot'] !== undefined ||
        changes['laboratoryCloseZoom'] !== undefined ||
        changes['gameplaySceneControls'] !== undefined ||
        changes['laboratoryMultipleControls'] !== undefined ||
        changes['laboratoryOrbitControls'] !== undefined) &&
      this.runtime !==
        null
    ) {
      this.renderSnapshot();
    }
  }

  ngOnDestroy():
    void {

    this.stopCameraDistanceORBVIS1R4();
    this.removeResizeHandling();
    this.removeVisibilityHandling();

    // Disposal can emit a final null selection; it must not restart rendering.
    this.selectionSignal.set(null);
    this.bodyCardOpenSignal.set(false);
    this.trackingSelectionSignal.set(null);
    this
      .runtime
      ?.dispose();

    this.runtime =
      null;
  }

  resetView():
    void {

    this
      .runtime
      ?.resetView
      ?.();

    this.trackingSelectionSignal.set(
      null,
    );
    this.focusedLaboratoryStarSignal.set(null);
  }

  private applyLayerVisibility():
    void {

    this.runtime
      ?.setLayerVisibility?.({
        ...(this.laboratoryOrbitControls || this.laboratoryMultipleControls || this.gameplaySceneControls
          ? { orbits: this.orbitLinesVisibleSignal() } : {}),
        ...(this.coloniesVisibleSignalT7n()?{colonies:true}:{}),
        planets:
          this.planetsVisibleSignal() &&
          this.snapshot.planets.length + (this.snapshot.pulsarPlanetVisuals?.length ?? 0) >
            0,
        moons:
          this.moonsVisibleSignal() &&
          this.snapshot.layers.moonCount >
            0,
        habitableZone:
          this.habitableZoneVisibleSignal() &&
          this.snapshot.layers.habitableZoneAvailable,
        orbitalRisk:
          this.orbitalRiskVisibleSignal() &&
          this.snapshot.orbitalRiskTargets.length >
            0,
        asteroids:
          this.asteroidsVisibleSignal() &&
          this.asteroidLayerAvailable(),
        comets:
          this.cometsVisibleSignal() &&
          this.cometCount() >
            0,
        transNeptunianObjects:
          this.transNeptunianObjectsVisibleSignal() &&
          this.transNeptunianObjectCount() >
            0,
        capturedObjects:
          this.capturedObjectsVisibleSignal() &&
          this.capturedObjectCount() >
            0,
        artificialSatellites:
          this.artificialSatellitesVisibleSignal() && this.artificialLayerAvailableHF11(),
      });

    const trackingSelection =
      this.trackingSelectionSignal();

    if (
      trackingSelection !==
        null &&
      !this.isSelectionVisible(
        trackingSelection,
      )
    ) {
      this.trackingSelectionSignal.set(
        null,
      );
    }
  }

  private isSelectionVisible(
    selection:
      SystemSceneSelection,
  ): boolean {
    switch (
      selection.kind
    ) {
      case 'star':
        return true;
      case 'planet':
        return this.planetsVisibleSignal();
      case 'moon':
        return this.moonsVisibleSignal();
      case 'ship':
        return this.artificialSatellitesVisibleSignal();
      case 'artificial':
        return this.planetsVisibleSignal() && this.artificialSatellitesVisibleSignal();
      case 'minor-body': {
        const body =
          this.snapshot.minorBodies.find(
            candidate =>
              candidate.id ===
              selection.bodyId,
          );

        if (
          body ===
            undefined
        ) {
          return false;
        }

        switch (
          minorBodyLayerKeyForKind(
            body.minorBodyKind,
          )
        ) {
          case 'asteroids':
            return this.asteroidsVisibleSignal();
          case 'comets':
            return this.cometsVisibleSignal();
          case 'transNeptunianObjects':
            return this.transNeptunianObjectsVisibleSignal();
          case 'capturedObjects':
            return this.capturedObjectsVisibleSignal();
        }
      }
    }
  }

  private toggleMinorBodyLayer(
    layer:
      SystemSceneMinorBodyLayerKey,
  ): void {

    if (
      layer ===
        'asteroids'
        ? !this.asteroidLayerAvailable()
        : this.minorBodyCountForLayer(
            layer,
          ) === 0
    ) {
      return;
    }

    switch (
      layer
    ) {
      case 'asteroids':
        this.asteroidsVisibleSignal.update(
          value =>
            !value,
        );
        break;
      case 'comets':
        this.cometsVisibleSignal.update(
          value =>
            !value,
        );
        break;
      case 'transNeptunianObjects':
        this.transNeptunianObjectsVisibleSignal.update(
          value =>
            !value,
        );
        break;
      case 'capturedObjects':
        this.capturedObjectsVisibleSignal.update(
          value =>
            !value,
        );
        break;
    }

    this.applyLayerVisibility();
  }

  private minorBodyCountForLayer(
    layer:
      SystemSceneMinorBodyLayerKey,
  ): number {
    return this.snapshot.minorBodies.filter(
      body =>
        minorBodyLayerKeyForKind(
          body.minorBodyKind,
        ) === layer,
    ).length;
  }

  private installResizeHandling():
    void {

    const host =
      this
        .sceneHostRef
        .nativeElement;

    if (
      typeof ResizeObserver !==
        'undefined'
    ) {
      this.resizeObserver =
        new ResizeObserver(
          () => {
            this.resizeRuntime();
          },
        );

      this
        .resizeObserver
        .observe(
          host,
        );

      return;
    }

    window.addEventListener(
      'resize',
      this.onWindowResize,
      {
        passive:
          true,
      },
    );

    this.listeningToWindowResize =
      true;
  }

  private installVisibilityHandling():
    void {

    document.addEventListener(
      'visibilitychange',
      this.onDocumentVisibilityChange,
      {
        passive:
          true,
      },
    );

    this.listeningToDocumentVisibility =
      true;

    this.applyDocumentVisibility();
  }

  private removeVisibilityHandling():
    void {

    if (
      !this.listeningToDocumentVisibility ||
      !isPlatformBrowser(
        this.platformId,
      )
    ) {
      return;
    }

    document.removeEventListener(
      'visibilitychange',
      this.onDocumentVisibilityChange,
    );

    this.listeningToDocumentVisibility =
      false;
  }

  private applyDocumentVisibility():
    void {

    this.runtime
      ?.setPageVisible?.(
        document.visibilityState !==
          'hidden',
      );
  }

  private removeResizeHandling():
    void {

    this
      .resizeObserver
      ?.disconnect();

    this.resizeObserver =
      null;

    if (
      this.listeningToWindowResize &&
      isPlatformBrowser(
        this.platformId,
      )
    ) {
      window.removeEventListener(
        'resize',
        this.onWindowResize,
      );
    }

    this.listeningToWindowResize =
      false;
  }

  private resizeRuntime():
    void {

    if (
      this.runtime ===
        null
    ) {
      return;
    }

    const host =
      this
        .sceneHostRef
        .nativeElement;

    const bounds =
      host
        .getBoundingClientRect();

    const width =
      Math.max(
        1,
        Math.round(
          bounds.width ||
          host.clientWidth ||
          1,
        ),
      );

    const height =
      Math.max(
        1,
        Math.round(
          bounds.height ||
          host.clientHeight ||
          1,
        ),
      );

    this
      .runtime
      .resize(
        width,
        height,
        window.devicePixelRatio ||
          1,
      );
  }

  private renderSnapshot():
    void {

    if (
      this.runtime ===
        null
    ) {
      return;
    }

    this.trackingSelectionSignal.set(
      null,
    );
    this.focusedLaboratoryStarSignal.set(null);
    // A snapshot replacement is not a user deselection. The runtime can emit
    // null while disposing its old objects; never start a focus transition then.
    this.selectionSignal.set(null);
    this.bodyCardOpenSignal.set(false);
    this.selectedDysonShip.set(null);this.dysonShipFicheOpen.set(false);
    this.selectedColonialHub.set(null);this.dysonRemainingRouteVisible.set(false);
    this.laboratoryDistancesSignal.set([]);
    this.stopCameraDistanceORBVIS1R4();

    try {
      assertSystemSceneProjectionSnapshot(
        this.snapshot,
      );

      if (
        this.snapshot.planets.length + (this.snapshot.pulsarPlanetVisuals?.length ?? 0) ===
          0
      ) {
        this.planetsVisibleSignal.set(
          false,
        );
      }

      if (
        this.snapshot.layers.moonCount ===
          0
      ) {
        this.moonsVisibleSignal.set(
          false,
        );
      }

      if (
        !this.snapshot.layers.habitableZoneAvailable
      ) {
        this.habitableZoneVisibleSignal.set(
          false,
        );
      }

      if (!this.orbitalRiskLayerAvailable()) {
        this.orbitalRiskVisibleSignal.set(
          false,
        );
      }

      if (
        this.asteroidCount() ===
          0
      ) {
        this.asteroidsVisibleSignal.set(
          false,
        );
      }

      if (
        this.cometCount() ===
          0
      ) {
        this.cometsVisibleSignal.set(
          false,
        );
      }

      if (
        this.transNeptunianObjectCount() ===
          0
      ) {
        this.transNeptunianObjectsVisibleSignal.set(
          false,
        );
      }

      if (
        this.capturedObjectCount() ===
          0
      ) {
        this.capturedObjectsVisibleSignal.set(
          false,
        );
      }

      // ORBVIS.1R3-HF1: close zoom is a CAMERA option, not a laboratory flag.
      // SystemPage uses both close zoom and gameplay controls. Explicitly
      // enable the optical floor there; only actual laboratory controls opt out.
      this.runtime.setOrbvis2Context?.(this.gameplaySceneControls);
      const info = this.gameplaySceneControls
        ? this.runtime.render(this.snapshot, this.laboratoryCloseZoom, true, true)
        : this.laboratoryOrbitControls || this.laboratoryMultipleControls
          ? this.runtime.render(this.snapshot, this.laboratoryCloseZoom, false, false)
          : this.laboratoryCloseZoom
            ? this.runtime.render(this.snapshot, true)
            : this.runtime.render(this.snapshot);

      this.runtime.setManualFreeWheelORBVIS1R6?.(this.gameplaySceneControls ? this.manualFreeWheelORBVIS1R6() : null);
      if(this.gameplaySceneControls){
        this.navigatorEntriesORBVIS2.set(orbvis2Destinations(this.snapshot,this.runtime.artificialDestinationsORBVIS2?.()??[]));
        this.syncClock407();this.applyClockORBVIS2();this.runtime.setLabelsORBVIS2?.(this.labelsORBVIS2());
      }
      if(!this.artificialLayerAvailableHF11()){
        this.artificialSatellitesVisibleSignal.set(false);
        this.dysonShipMarkersVisible.set(false);
      }
      this.runtime.setDysonShipMarkersVisible?.(this.gameplaySceneControls && this.artificialSatellitesVisibleSignal() && this.dysonShipMarkersVisible());
      this.updateLaboratoryDistances(this.snapshot.simulation.epochSimulationDay);

      this.applyLayerVisibility();

      this
        .renderInfoSignal
        .set(
          info,
        );

      this
        .renderStateSignal
        .set(
          'ready',
        );

      this
        .renderInfoChange
        .emit(
          info,
        );
    } catch {
      this
        .renderStateSignal
        .set(
          'error',
        );
    }
  }
}

export function systemSceneDevicePixelRatio(
  devicePixelRatio:
    number,
): number {

  if (
    !Number.isFinite(
      devicePixelRatio,
    )
  ) {
    return 1;
  }

  return Math.min(
    MAX_DEVICE_PIXEL_RATIO,
    Math.max(
      1,
      devicePixelRatio,
    ),
  );
}

function systemSceneVisualExtentRadiusScene(
  body:
    SystemSceneSelectableBodySnapshot,
): number {

  if (
    body.kind ===
      'planet' &&
    body.specialPresentation !==
      null &&
    body.specialPresentation.rings !==
      null
  ) {
    return body.radiusScene *
      body.specialPresentation.rings
        .outerRadiusPlanetRadii;
  }

  return body.radiusScene;
}

export function systemScenePickingRadiusScene(
  kind:
    SystemSceneSelectableBodySnapshot['kind'],

  visibleRadiusScene:
    number,
): number {

  return kind ===
    'star'
    ? Math.max(
        visibleRadiusScene *
          1.45,
        0.13,
      )
    : Math.max(
        visibleRadiusScene *
          2.4,
        0.085,
      );
}

export function systemSceneCameraFovDegrees(
  aspect:
    number,
): number {

  if (
    !Number.isFinite(
      aspect,
    ) ||
    aspect <=
      0
  ) {
    return 44;
  }

  if (
    aspect <
      0.9
  ) {
    return 54;
  }

  if (
    aspect <
      1.2
  ) {
    return 48;
  }

  return 44;
}

function currentHighResolutionTimestampMilliseconds():
  number {

  if (
    typeof performance !==
      'undefined' &&
    typeof performance.now ===
      'function'
  ) {
    const value =
      performance.now();

    if (
      Number.isFinite(
        value,
      )
    ) {
      return value;
    }
  }

  return 0;
}

function minorBodyLayerKeyForKind(
  kind:
    MinorBodyKindValue,
): SystemSceneMinorBodyLayerKey {

  switch (
    kind.name
  ) {
    case 'ASTEROID':
      return 'asteroids';
    case 'COMET':
      return 'comets';
    case 'TRANS_NEPTUNIAN_OBJECT':
      return 'transNeptunianObjects';
    default:
      return 'capturedObjects';
  }
}

function createThreeSystemSceneRuntime(
  canvas:
    HTMLCanvasElement,

  onSelectionChange:
    SystemSceneSelectionChangeHandler =
    () => {},
  onSimulationDay?: (simulationDay: number) => void,
): SystemSceneRuntime {

  return new ThreeSystemSceneRuntime(
    canvas,
    onSelectionChange,
    onSimulationDay,
  );
}

class ThreeSystemSceneRuntime
  implements SystemSceneRuntime {

  private readonly renderer:
    THREE.WebGLRenderer;

  private readonly backendAssessment:
    SystemSceneRenderBackendAssessmentV1;

  private readonly scene =
    new THREE.Scene();

  private readonly camera =
    new THREE.PerspectiveCamera(
      44,
      1,
      0.01,
      1_000,
    );

  private readonly backdropRoot =
    new THREE.Group();
  private backdropPoints4013:THREE.Points<THREE.BufferGeometry,THREE.PointsMaterial>|null=null;
  private backdropOriginal4013:Float32Array|null=null;
  private galaxyShell4013:ReturnType<typeof createPhenomenaShell4013>|null=null;

  private readonly presentationRoot =
    new THREE.Group();

  private readonly starHaloTexture:
    THREE.CanvasTexture;

  private readonly starBloomTexture:
    THREE.CanvasTexture;

  private readonly starGlareTexture:
    THREE.CanvasTexture;

  private readonly persistentDisposables:
    Array<{ dispose(): void }> = [];

  private readonly frameDisposables:
    Array<{ dispose(): void }> = [];
  private readonly seasonal4012=new Map<string,{facts:EnvironmentFacts396;binding:SeasonalMaterial4012}>();
  private seasonDay4012=NaN;private seasonTick4012=0;
  private updateSeasonal4012(snapshot:SystemSceneSnapshot,day:number):void{
    if(!this.seasonal4012?.size||this.seasonDay4012===day)return;
    const now=performance.now();if(this.seasonTick4012!==0&&now-this.seasonTick4012<100)return;
    this.seasonTick4012=now;this.seasonDay4012=day;
    for(const [id,entry] of this.seasonal4012)entry.binding.update(bodySeason4012(entry.facts,snapshot,id,day));
  }

  /** Point-25.11 shared bounded geometry/texture resources. */
  private readonly sphereGeometryPool =
    new SystemSceneSphereGeometryPoolV1();

  private readonly planetTextureCache =
    new SystemSceneBoundedResourceCacheV1<SystemScenePlanetTextureResourceV1>(
      18,
      12 * 1024 * 1024,
    );

  private readonly moonTextureCache =
    new SystemSceneBoundedResourceCacheV1<SystemSceneMoonTextureResourceV1>(
      32,
      6 * 1024 * 1024,
    );

  /** Shared laboratory visuals driven by this runtime's simulation clock. */
  private readonly compactVisualBindings = new Map<string, LaboratoryCompactSceneGraph>();
  /** Only BH graphs are screen-facing: NS beams and fields keep genuine 3D rotation. */
  private readonly compactBlackHoleBillboards: THREE.Group[] = [];
  /** R5m: solo anfitriones negros aislados, sin disco activo ni planetas. */
  private readonly isolatedBlackHoleLensesSTARVIS2R5m: IsolatedBlackHoleLensSTARVIS2R5m[] = [];
  private backdropLensingSTARVIS2R5m: BackdropBlackHoleLensingSTARVIS2R5m | null = null;
  /** 31.4i.1: planets, moons and minor bodies share BH foreground/background ordering. */
  private readonly compactBlackHoleBodyOcclusion: CompactBlackHoleBodyOcclusionBinding[] = [];

  // ORBVIS.1R3: only the existing optical sprites, never solid or light bindings.
  private stellarOpticsEnabledORBVIS1R3 = true;
  private readonly stellarOpticsORBVIS1R3: Array<{
    readonly star: SystemSceneBodySnapshot;
    readonly group: THREE.Group;
    readonly layers: readonly StellarOpticalLayerORBVIS1R3[];
    readonly photosphere?: THREE.Mesh;
    readonly tier: number;
  }> = [];
  private readonly stellarOpticsCameraORBVIS1R3 = new THREE.Vector3();
  private readonly stellarOpticsDirectionORBVIS1R3 = new THREE.Vector3();
  private readonly stellarOpticsViewORBVIS1R3 = new THREE.Vector3();
  private readonly stellarOpticsOccultorORBVIS1R3 = new THREE.Vector3();
  private readonly stellarOpticsScaleORBVIS1R3 = new THREE.Vector3();
  private readonly lunarvisMoonPositionHF2 = new THREE.Vector3();
  private readonly lunarvisHostPositionHF2 = new THREE.Vector3();

  private readonly bodyLodBindings =
    new Map<string, SystemSceneBodyLodBindingV1>();

  /** VISCATM.1c: only the inspected giant uses high-tessellation geometry.
   * The resource is shared across cloud tops, translucent haze and shell. */
  private giantAtmosphereFineSphereVISCATM1c: THREE.SphereGeometry | null = null;
  private focusedGiantAtmosphereVISCATM1c: string | null = null;
  private readonly giantAtmosphereShellsVISCATM1c = new Map<string, readonly {
    mesh: THREE.Mesh;
    originalGeometry: THREE.SphereGeometry;
    originalScale: THREE.Vector3;
    radius: number;
  }[]>();

  /** 38.7x: one high-detail minor-body atlas at a time; restores native
   * materials when zooming away and frees the GPU texture on scene disposal. */
  private readonly minorBodyAtlasSources387x = new Map<string, {
    group: THREE.Group;
    radiusScene: number;
    body: SystemSceneMinorBodySnapshot;
    surfaces: readonly THREE.Mesh[];
    kind: ScientificMinorBodySurfaceKindVis3d2e;
    seedUint32: number;
  }>();
  private focusedMinorBodyAtlas387x: {
    id: string;
    texture: THREE.DataTexture;
    materials: readonly { material: THREE.MeshStandardMaterial; originalMap: THREE.Texture | null }[];
    detailedGeometry: {
      mesh: THREE.Mesh;
      originalGeometry: THREE.BufferGeometry;
      originalScale: THREE.Vector3;
      temporaryGeometry: THREE.BufferGeometry;
    } | null;
  } | null = null;

  /** T7n: indicadores verdes del cuerpo entero; T7t añade otra capa por emplazamiento. */
  private readonly colonyBodyMarkerBindingsT7n:Array<{marker:THREE.Sprite;kind:'planet'|'moon'}>=[];
  /** T7t: círculos pequeños por colonia, visibles SOLO al activar COLONIAS. */
  private readonly colonySiteMarkerBindingsT7t:Array<{
    marker:THREE.Sprite;anchor:THREE.Group;body:THREE.Group;
    kind:'planet'|'moon';radius:number;
  }>=[];
  private readonly colonySiteCameraT7t=new THREE.Vector3();
  private readonly colonySiteWorldT7t=new THREE.Vector3();
  private readonly colonySiteCenterT7t=new THREE.Vector3();
  private readonly colonySiteNormalT7t=new THREE.Vector3();
  private readonly colonySiteToCameraT7t=new THREE.Vector3();

  private readonly dysonVisuals: SystemSceneDysonVisual[] = [];
  private readonly colonialHubDocksVISCIV7: SystemSceneColonialHubDockVISCIV7[] = [];
  private dysonTraffic: SystemSceneDysonTrafficVisual | null = null;

  private readonly infrastructureVisualBindings386: Array<{bodyId:string;radius:number;visual:Vida38InfrastructureVisual386}> = [];

  /** VIS-3D.1: at most one near-camera planet carries extra GPU texture maps. */
  private gasvisHighHF3:{id:string;atlas:GasvisProgressiveAtlasHF3}|null=null;
  private detailedPlanetTexture: {
    id: string;
    detailWidth: number;
    material: THREE.MeshStandardMaterial;
    originalMap: THREE.Texture | null;
    originalRoughness: THREE.Texture | null;
    originalBump: THREE.Texture | null;
    originalNormal: THREE.Texture | null;
    originalEmissive: THREE.Texture | null;
    cloudMaterial: THREE.MeshStandardMaterial | null;
    originalCloud: THREE.Texture | null;
    detailTextures: readonly THREE.DataTexture[];
  } | null = null;


  /** LUNSURF.1 — one focused lunar atlas only, including irregular moons.
   * The regular orbital scene keeps its established lightweight textures. */
  private readonly lunarSurfaceFocusSourcesLUNSURF1 =
    new Map<string, {mesh: THREE.Mesh; presentation: SystemSceneMoonPresentationV1}>();

  private focusedLunarSurfaceLUNSURF1: {
    id: string;
    material: THREE.MeshPhysicalMaterial;
    map: THREE.Texture | null;
    normalMap: THREE.Texture | null;
    roughnessMap: THREE.Texture | null;
    roughness: number;
    normalScale: THREE.Vector2;
    textures: readonly THREE.DataTexture[];
  } | null = null;

  /** LODGRP.1: one planetary system at a time. HD CPU atlases are generated
   * by a real module Worker, GPU upload is metered, and visible maps swap in
   * one commit. Individual zoom refiners remain only as a graceful fallback. */
  private readonly planetaryLodGroupLODGRP1 = new PlanetaryLodGroupControllerV1();
  private planetaryLodWorkerLODGRP1: Worker | null = null;
  private planetaryLodBusyLODGRP1 = false;
  /** LODGRP.2: stage GPU maps as soon as each worker atlas arrives. */
  private readonly planetaryLodStagedIdsLODGRP2 = new Set<string>();
  private readonly planetaryLodTimingsLODGRP2 = new LodgrpTimingsV2();
  private planetaryLodJobStartLODGRP2 = 0;
  private planetaryLodLastCheckLODGRP1 = -Infinity;
  private planetaryLodEntryStateLODGRP1: 'OUT'|'PREPARING'|'IN' = 'OUT';
  private planetaryLodGpuQueueLODGRP1: Array<{id:string;role:LodgrpAtlasRoleV1;texture:THREE.DataTexture}> = [];
  private planetaryLodGpuReadyLODGRP1: Array<{id:string;role:LodgrpAtlasRoleV1;texture:THREE.DataTexture}> = [];
  private planetaryLodInstalledLODGRP1: Array<{
    material: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
    originalMap: THREE.Texture | null;
    originalRoughness: THREE.Texture | null;
    originalBump: THREE.Texture | null;
    originalNormal: THREE.Texture | null;
    originalEmissive: THREE.Texture | null;
    originalNormalScale: THREE.Vector2;
    originalRoughnessValue: number;
    cloudMaterial: THREE.MeshStandardMaterial | null;
    originalCloud: THREE.Texture | null;
  }> = [];
  private planetaryLodRequestFrameLODGRP1 = false;
  private planetaryLodPreparationStartLODGRP1 = 0;
  private readonly planetaryLodDebugLODGRP1 = typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('genesisLodGrpDebug') === '1';
  private planetaryLodLastFrameLODGRP1 = 0;
  private readonly planetaryLodFrameSamplesLODGRP1:number[]=[];
  private readonly planetaryLodApoapsisCacheLODGRP1=new Map<string,number>();

  /** Hidden moon layers defer 25.10 texture/material creation until first reveal. */
  private readonly pendingMoonVisuals =
    new Map<string, SystemScenePendingMoonVisualV1>();

  private viewportHeightPixels =
    720;

  /** One invisible instanced picking batch replaces one proxy mesh per body. */
  private selectionProxyBatch:
    THREE.InstancedMesh | null =
    null;

  private readonly selectionProxyBodyIds:
    string[] = [];

  private readonly selectionProxyGroups:
    THREE.Group[] = [];

  private readonly selectionProxyRadii:
    number[] = [];

  private readonly selectionProxyMatrix =
    new THREE.Matrix4();

  private readonly selectionProxyScale =
    new THREE.Vector3();

  private readonly freeDollyBodyPosition = new THREE.Vector3();

  private readonly selectionProxyPosition =
    new THREE.Vector3();

  private readonly selectionProxyQuaternion =
    new THREE.Quaternion();

  private readonly lodWorldPosition =
    new THREE.Vector3();

  private readonly cameraWorldPosition =
    new THREE.Vector3();

  private readonly animatedBodies =
    new Map<string, THREE.Group>();

  /** Spin pivot only; orbital translation remains on animatedBodies. */
  private readonly spinningBodies =
    new Map<string, THREE.Object3D>();

  /** Point-25.6 uniforms: planets plus each V2 moon and minor body use the same stellar pass. */
  private readonly bodyLightBindings =
    new Map<string, SystemScenePlanetLightBindingV1>();

  /** The actual presentation day applied to every animated body this frame. */
  private lightingSimulationDay = 0;
  private readonly eclipseRingBindingsR8 = new Map<string,{binding:EclipseBindingR8;extent:number;root:THREE.Group;bands:readonly {inner:number;outer:number;opacity:number}[]}>();
  private readonly eclipseArtificialBindingsR8 = new Map<string,{binding:EclipseBindingR8;extent:number;includeHost:boolean;extentHostRadiiHF2R2?:number;irradianceHF2R3?:THREE.Vector3}[]>();
  private orbvis1r7PhysicalDay = Number.NaN;
  private orbvis1r7PhysicalSources: readonly Orbvis1r7Source[] = [];
  private readonly orbvis1r7PhysicalByBody = new Map<string, readonly Orbvis1r7Contribution[]>();

  /** Internal diagnosis only, no UI and no changes to scientific state. */
  readStellarLightingORBVIS1R7(bodyId: string) {
    const body = this.animatedBodies.get(bodyId);
    const rows = this.orbvis1r7PhysicalByBody.get(bodyId);
    if (!body || !rows) return null;
    const bodyWorld = body.getWorldPosition(new THREE.Vector3());
    return rows.map(row => {
      const star = this.animatedBodies.get(row.starId);
      const direction = star?.getWorldPosition(new THREE.Vector3()).sub(bodyWorld);
      const visualDistanceScene = direction?.length() ?? null;
      const profile = this.stellarIlluminators389.get(row.starId);
      return {...row, visualDistanceScene,
        directionWorld: direction?.normalize().toArray() ?? null,
        colorHex: profile?.color.getHexString() ?? null,
        presentationIrradiance: direction && visualDistanceScene !== null && visualDistanceScene > 1e-6
          ? row.visualWeight * (profile?.scale ?? 1) * ORBVIS1R7_DIRECT_IRRADIANCE : 0};
    });
  }


  private readonly planetLightPlanetWorldPosition =
    new THREE.Vector3();

  private readonly planetLightStarWorldPosition =
    new THREE.Vector3();

  private readonly planetLightDirectionScratch =
    new THREE.Vector3();

  private readonly planetLightTopDirections =
    [
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
    ] as const;

  private readonly planetLightTopFluxes =
    [0, 0, 0];

  // HF2R5: R8 ring receivers must use the exact same ranked source slots as
  // their BRDF. Keep the existing planet/traffic eclipse contracts untouched.
  private readonly ringSourceSlotsHF2R5 = new Map<string, string[]>();

  private readonly planetLightTopColors = [
    new THREE.Color(1,1,1), new THREE.Color(1,1,1), new THREE.Color(1,1,1),
  ] as const;

  /** 38.9: precomputed per-star visual light, never recreated per frame/body. */
  private readonly stellarIlluminators389 = new Map<string,{color:THREE.Color;scale:number;compactReference:number}>();

  private readonly planetOrbitHomeDirectionScratch =
    new THREE.Vector3();

  private readonly artificialSatellitePlanetWorldPosition =
    new THREE.Vector3();

  private readonly artificialSatelliteCameraDirection =
    new THREE.Vector3();

  private readonly artificialSatelliteStarWorldPosition =
    new THREE.Vector3();

  private readonly artificialSatelliteLightDirection =
    new THREE.Vector3();

  /** VISCORB.1: transient local presentation of an already known moon system. */
  private readonly viscorbLocalPresentation = new ViscorbSystemLocalPresentationV1();

  private readonly animatedOrbits =
    new Map<string, THREE.LineLoop>();

  private readonly orbitLocalSamplesAu =
    new Map<
      string,
      readonly {
        readonly x:
          number;
        readonly y:
          number;
        readonly z:
          number;
      }[]
    >();

  private readonly selectableObjects:
    THREE.Object3D[] =
    [];

  private readonly bodySnapshotById =
    new Map<string, SystemSceneSelectableBodySnapshot>();

  private readonly planetLayerObjects:
    THREE.Object3D[] =
    [];

  private readonly moonLayerObjects:
    THREE.Object3D[] =
    [];

  private readonly habitableZoneLayerObjects:
    THREE.Object3D[] =
    [];

  private readonly orbitalRiskLayerObjects:
    THREE.Object3D[] =
    [];

  private readonly habitableZoneBindings:
    Array<{
      readonly group: THREE.Group;
      readonly snapshot: SystemSceneHabitableZoneSnapshot;
    }> = [];

  private readonly asteroidBeltLayerBindings:
    Array<{
      readonly group: THREE.Group;
      readonly snapshot: SystemSceneAsteroidBeltSnapshot;
    }> =
    [];

  private readonly orbitalRiskOrbitOverlays:
    Array<{
      readonly line: THREE.LineLoop;
      readonly orbit: SystemSceneOrbitSnapshot;
    }> = [];

  private readonly orbitalRiskMarkers:
    Array<{
      readonly sprite: THREE.Sprite;
      readonly targetBodyId: string;
    }> = [];

  private readonly artificialSatelliteLayerObjects:
    THREE.Object3D[] =
    [];

  /** Only the orbital guide lines, never physical satellite/station/ring meshes. */
  private readonly artificialSatelliteOrbitGuides:
    THREE.LineLoop[] =
    [];

  /** Planet surface ring-shadow shader bindings (only VERY_ADVANCED planets). */
  private readonly orbitalSurfaceShadowBindingsVISCIV6n: OrbitalSurfaceShadowBindingVISCIV6n[] = [];

  private readonly artificialSatelliteBindings:
    Array<{
      readonly hostBodyId: string;
      readonly orbitPivot: THREE.Group;
      readonly basePhaseRadians: number;
      readonly angularSpeedRadiansPerDay: number;
      readonly materials: readonly SystemSceneArtificialSatelliteMaterialBindingV1[];
      readonly orbitMaterial: THREE.LineBasicMaterial | null;
      readonly baseLineOpacity01: number;
      readonly ringVisualVISCIV6g?: SystemSceneOrbitalRingVisualV1;
    }> = [];

  private readonly asteroidLayerObjects:
    THREE.Object3D[] =
    [];

  private readonly cometLayerObjects:
    THREE.Object3D[] =
    [];

  /** Point-25.8 dynamic coma/tail bindings for relevant comets. */
  private readonly cometActivityBindings =
    new Map<string, SystemSceneCometActivityBindingV1>();

  private readonly cometLightDirectionAccumulator =
    new THREE.Vector3();

  private readonly cometLightDirectionScratch =
    new THREE.Vector3();

  private readonly cometWorldPosition =
    new THREE.Vector3();

  private readonly cometStarWorldPosition =
    new THREE.Vector3();

  private readonly transNeptunianObjectLayerObjects:
    THREE.Object3D[] =
    [];

  private readonly capturedObjectLayerObjects:
    THREE.Object3D[] =
    [];

  /** Point-25.11 visible instancing for generic TNO/captured minor bodies. */
  private readonly minorBodyInstanceBatches =
    new Map<SystemSceneMinorBodyLayerKey, SystemSceneMinorBodyInstanceBatchV1>();

  private readonly minorBodyInstanceMatrix =
    new THREE.Matrix4();

  private readonly minorBodyInstanceScale =
    new THREE.Vector3();

  private readonly minorBodyInstanceQuaternion =
    new THREE.Quaternion();

  private minorBodyOrbitLayerKeys =
    new Map<string, SystemSceneMinorBodyLayerKey>();

  private layerVisibility:
    SystemSceneLayerVisibility =
    Object.freeze({
      planets: true,
      colonies:false,
      orbits: true,
      moons: false,
      habitableZone: false,
      orbitalRisk: false,
      asteroids: false,
      comets: false,
      transNeptunianObjects: false,
      capturedObjects: false,
      artificialSatellites: false,
    });

  private readonly raycaster =
    new THREE.Raycaster();

  private readonly pointerNdc =
    new THREE.Vector2();

  private readonly selectionRingTexture:
    THREE.CanvasTexture;

  private selectionMarker:
    THREE.Sprite | null =
    null;

  private selectedBodyId:
    string | null =
    null;

  private trackedBodyId:
    string | null =
    null;

  private readonly trackedWorldPosition =
    new THREE.Vector3();

  private readonly cameraController:
    SystemSceneCameraController;

  /** 38.9: identities shared by all animation frames of the current snapshot.
   * This is NOT a scientific cache: rebuilding a snapshot rebuilds all lookups.
   * In particular, no planet/moon array or host-star Set is allocated per frame.
   */
  private lightingTargets389: readonly (
    SystemSceneSnapshot['planets'][number] |
    SystemSceneSnapshot['moons'][number] |
    SystemSceneSnapshot['minorBodies'][number]
  )[] = [];
  private readonly orbitalHomeStars389 = new Map<string, readonly string[]>();
  private readonly starsById389 = new Map<string, SystemSceneSnapshot['stars'][number]>();
  private hasCompactLightingHost389 = false;

  private currentSnapshot:
    SystemSceneSnapshot | null =
    null;

  private simulationClock:
    Orbvis2Clock | null =
    null;

  private readonly activeTime =
    new SystemSceneActiveTime();

  private pageVisible =
    true;
  private orbvis2Context=false;
  private visualClock407:SkyClock407|null=null;
  private readonly inspectionScope407=new SystemSceneInspectionScope407();
  private decorativeClock407:SystemSceneDecorativeClock407|null=null;
  private decorativeDay407=0;
  private trafficDay407():number{return this.decorativeClock407?this.decorativeDay407:this.lightingSimulationDay;}
  resetDecorativeClock407():void{
    const clock=this.decorativeClock407;if(!clock)return;
    const now=this.activeTime.project(currentHighResolutionTimestampMilliseconds());
    clock.reset(now);this.decorativeDay407=clock.read(now);
    if(this.visualClock407){this.applySimulationDay(this.visualClock407.read(currentHighResolutionTimestampMilliseconds()));this.renderFrame();}
  }
  setOrbvis2Context(enabled:boolean):void{this.orbvis2Context=enabled;}
  private labelsEnabledORBVIS2=false;
  private dysonShipMarkersEnabled=false;
  readDysonShip(id:string):DysonShipInspection|null{return this.dysonTraffic?.readShip(id)??null;}
  shipCountHF11():number{return this.dysonTraffic?.routeCount??0;}
  setDysonRemainingRoute(id:string|null):void{
    this.dysonTraffic?.setRemainingRoute(id!==null&&id===this.selectedBodyId?id:null);
    this.renderFrame();
  }
  readColonialHubVISCIV7(id:string):SystemSceneColonialHubInspectionVISCIV7|null{
    const asset=this.artificialObjectsORBVIS2.get(id);if(!asset)return null;
    const hub=this.colonialHubDocksVISCIV7.find(dock=>dock.anchor===asset.group);if(!hub)return null;
    return Object.freeze({id,title:asset.entry.title,hostTitle:asset.entry.host??hub.plan.natalPlanetId,
      plan:hub.plan,dockCount:hub.points.length,routeCount:this.dysonTraffic?.countHubRoutes(hub.anchor)??0,rotationY:hub.anchor.rotation.y});
  }
  setDysonShipMarkersVisible(visible:boolean):void {
    if(this.dysonShipMarkersEnabled===visible)return;
    this.dysonShipMarkersEnabled=visible;
    if(!visible)this.dysonTraffic?.clearMarkers();
    this.renderFrame();
  }
  private labelsOverlayORBVIS2:Orbvis2LabelOverlay|null=null;
  private readonly labelPositionORBVIS2=new THREE.Vector3();
  private readonly labelScaleORBVIS2=new THREE.Vector3();
  private readonly labelViewORBVIS2=new THREE.Vector3();
  private readonly artificialObjectsORBVIS2=new Map<string,{entry:Orbvis2Destination;group:THREE.Group;radius:number}>();
  setClockRateORBVIS2(rate:number):void {
    const now=this.activeTime.project(currentHighResolutionTimestampMilliseconds());
    this.simulationClock?.setRate(rate,now);
    if(this.decorativeClock407){this.decorativeClock407.setRate(rate,now);this.decorativeDay407=this.decorativeClock407.read(now);}
  }
  setLabelsORBVIS2(visible:boolean):void {
    if(this.labelsEnabledORBVIS2===visible)return;
    this.labelsEnabledORBVIS2=visible;
    if(!visible){this.labelsOverlayORBVIS2?.clear();this.labelsOverlayORBVIS2=null;}
    this.renderFrame();
  }
  artificialDestinationsORBVIS2():readonly Orbvis2Destination[]{return [...this.artificialObjectsORBVIS2.values()].map(x=>x.entry);}
  private updateLabelsORBVIS2():void{
    if(!this.labelsEnabledORBVIS2)return;
    const width=this.canvas.clientWidth,height=this.canvas.clientHeight;if(!width||!height)return;
    this.scene.updateMatrixWorld(true);this.camera.updateMatrixWorld(true);
    const candidates:Orbvis2LabelCandidate[]=[];
    const append=(id:string,title:string,kind:Orbvis2Destination['kind'],radius:number,object:THREE.Group)=>{
      if(!objectHierarchyVisible(object))return;
      object.getWorldPosition(this.labelPositionORBVIS2);object.getWorldScale(this.labelScaleORBVIS2);
      this.labelViewORBVIS2.copy(this.labelPositionORBVIS2).applyMatrix4(this.camera.matrixWorldInverse);
      const depth=-this.labelViewORBVIS2.z;if(depth<=this.camera.near||depth>this.camera.far)return;
      this.labelPositionORBVIS2.project(this.camera);
      const solid=radius*Math.max(Math.abs(this.labelScaleORBVIS2.x),Math.abs(this.labelScaleORBVIS2.y),Math.abs(this.labelScaleORBVIS2.z));
      const pixels=solid*height*this.camera.projectionMatrix.elements[5]!/(2*depth);
      const x=(this.labelPositionORBVIS2.x+1)*width/2,y=(1-this.labelPositionORBVIS2.y)*height/2;
      if(x+pixels<0||x-pixels>width||y+pixels<0||y-pixels>height)return;
      const focused=id===this.selectedBodyId||id===this.trackedBodyId;
      const priority=(focused?1000:kind==='star'?75:kind==='planet'?40:kind==='moon'?25:15)+Math.min(50,pixels*2);
      candidates.push({id,title,x,y,depth,radius:kind==='artificial'?0:pixels,priority,eligible:focused||kind==='star'||pixels>=(kind==='planet'?1.1:2.5)});
    };
    for(const [id,body] of this.bodySnapshotById){const object=this.animatedBodies.get(id);if(object&&this.isBodySnapshotVisible(body))append(id,body.title,body.kind,body.radiusScene,object);}
    for(const {entry,group,radius} of this.artificialObjectsORBVIS2.values())append(entry.id,entry.title,entry.kind,radius,group);
    this.labelsOverlayORBVIS2??=new Orbvis2LabelOverlay(this.canvas);this.labelsOverlayORBVIS2.draw(candidates);
  }

  private readonly moonMotion407=new Map<string,SystemSceneOrbitalMotionSnapshot>();
  private motionById =
    new Map<string, SystemSceneOrbitalMotionSnapshot>();

  private trafficFrameInProgressHF9=false;

  private readonly onAnimationFrame =
    (
      realTimestampMilliseconds:
        number,
    ): void => {

      if (
        !this.pageVisible ||
        this.currentSnapshot ===
          null ||
        this.simulationClock ===
          null
      ) {
        return;
      }

      const activeTimestampMilliseconds =
        this.activeTime.project(
          realTimestampMilliseconds,
        );

      const simulationState = this.visualClock407
        ? {simulationDay:this.visualClock407.read(realTimestampMilliseconds)}
        : this.simulationClock.read(activeTimestampMilliseconds);

      if(this.decorativeClock407)this.decorativeDay407=this.decorativeClock407.read(activeTimestampMilliseconds);
      // 40.7-HF5: publish one complete pose per animation frame, even in
      // systems WITHOUT a Dyson fleet. OrbitControls emits change synchronously
      // while tracking; an intermediate render must not publish that pose.
      this.trafficFrameInProgressHF9=true;
      try {
        this.applySimulationDay(simulationState.simulationDay);
        this.prepareLocalFrameHF5();
        const followingShip=!!(this.trackedBodyId&&this.dysonTraffic?.readShip(this.trackedBodyId));
        // A followed ship needs its new route position before the camera moves.
        // Otherwise preserve fleet LOD evaluation against the updated camera.
        if(followingShip)this.prepareTrafficFrameHF9(true,true,true);
        this.updateTrackedBodyCamera(activeTimestampMilliseconds);
        if(followingShip)this.dysonTraffic?.present(this.camera,this.canvas.clientHeight);
        else this.prepareTrafficFrameHF9(true,true);
        this.renderFrame(true,true);
      } finally {this.trafficFrameInProgressHF9=false;}

      if (this.onSimulationDay &&
          realTimestampMilliseconds - this.lastTelemetryTimestamp >= 250) {
        this.lastTelemetryTimestamp = realTimestampMilliseconds;
        this.onSimulationDay(simulationState.simulationDay);
      }
    };

  private disposed =
    false;

  private lastTelemetryTimestamp = Number.NEGATIVE_INFINITY;

  constructor(
    private readonly canvas:
      HTMLCanvasElement,

    private readonly onSelectionChange:
      SystemSceneSelectionChangeHandler,
    private readonly onSimulationDay?: (simulationDay: number) => void,
  ) {

    const context =
      canvas.getContext(
        'webgl2',
        {
          alpha:
            false,
          antialias:
            true,
          depth:
            true,
          stencil:
            false,
          preserveDrawingBuffer:
            false,
          powerPreference:
            'high-performance',
        },
      );

    if (
      context ===
        null
    ) {
      throw new SystemSceneWebGl2UnavailableError();
    }

    this.backendAssessment =
      buildSystemSceneRenderBackendAssessmentV1({
        webGl2Available:
          true,
        webGpuApiAvailable:
          systemSceneWebGpuApiAvailable(
            typeof navigator ===
              'undefined'
              ? null
              : navigator,
          ),
      });

    this.renderer =
      new THREE.WebGLRenderer({
        canvas,
        context,
        antialias:
          true,
        alpha:
          false,
        powerPreference:
          'high-performance',
      });

    this.renderer.outputColorSpace =
      THREE.SRGBColorSpace;

    this.renderer.toneMapping =
      THREE.ACESFilmicToneMapping;

    this.renderer.toneMappingExposure =
      1.10;

    this
      .renderer
      .setClearColor(
        0x010205,
        1,
      );

    this.scene.background =
      new THREE.Color(
        0x010205,
      );

    this.starHaloTexture =
      createRadialGlowTexture(
        'broad',
      );

    this.starBloomTexture =
      createRadialGlowTexture(
        'compact',
      );

    this.starGlareTexture =
      createStellarGlareTexture();

    this.selectionRingTexture =
      createSelectionRingTexture();

    this.persistentDisposables.push(
      this.starHaloTexture,
      this.starBloomTexture,
      this.starGlareTexture,
      this.selectionRingTexture,
    );

    this.backdropRoot.name =
      'GENESIS/SystemBackdrop';

    this.presentationRoot.name =
      'GENESIS/SystemPresentation';
    this.presentationRoot.rotation.x =
      -0.4;
    this.presentationRoot.rotation.z =
      0.08;

    this.scene.add(
      this.backdropRoot,
      this.presentationRoot,
      new THREE.AmbientLight(
        0x45627a,
        0.28,
      ),
      new THREE.HemisphereLight(
        0x7ca0c5,
        0x050608,
        0.18,
      ),
    );

    const backdropStarsSTARVIS2R5m = createBackdropStarField(
      this.backdropRoot,
      this.persistentDisposables,
    );
    this.backdropPoints4013=backdropStarsSTARVIS2R5m;
    this.backdropOriginal4013=new Float32Array(backdropStarsSTARVIS2R5m.geometry.getAttribute('position').array);
    this.galaxyShell4013=createPhenomenaShell4013();this.scene.add(this.galaxyShell4013.mesh);this.persistentDisposables.push(this.galaxyShell4013);
    // Alteramos los puntos existentes, NO duplicamos estrellas ni render targets.
    this.backdropLensingSTARVIS2R5m = installBlackHoleBackdropLensingSTARVIS2R5m(
      backdropStarsSTARVIS2R5m.material,
    );

    this.cameraController =
      new SystemSceneCameraController(
        this.camera,
        canvas,
        () => {
          // OrbitControls emits change synchronously during tracking. Do not
          // re-enter orbital layout/flight calculation mid-frame, fleet or not.
          if(!this.trafficFrameInProgressHF9)this.renderFrame();
        },
        (clientX, clientY) => {
          this.selectAtClientPoint(
            clientX,
            clientY,
          );
        },
        (origin, ray, tolerance) => this.resolveFreeDollyAnchor(origin, ray, tolerance),
      );

    this.cameraController.frameSystem(
      4.8,
    );
  }

  resize(
    width:
      number,

    height:
      number,

    devicePixelRatio:
      number,
  ):
    void {

    this.assertAlive();

    const safeWidth =
      Math.max(
        1,
        width,
      );

    const safeHeight =
      Math.max(
        1,
        height,
      );

    const aspect =
      safeWidth /
      safeHeight;

    this.viewportHeightPixels =
      safeHeight;

    this
      .renderer
      .setPixelRatio(
        systemSceneDevicePixelRatio(
          devicePixelRatio,
        ),
      );

    this
      .renderer
      .setSize(
        safeWidth,
        safeHeight,
        false,
      );

    this.camera.aspect =
      aspect;

    this.camera.fov =
      systemSceneCameraFovDegrees(
        aspect,
      );

    this
      .camera
      .updateProjectionMatrix();

    this.renderFrame();
  }

  private readonly cameraDistanceCameraORBVIS1R4 = new THREE.Vector3();
  private readonly cameraDistanceBodyORBVIS1R4 = new THREE.Vector3();

  readCameraDistanceORBVIS1R4(bodyId: string): SystemSceneCameraDistanceORBVIS1R4 | null {
    if (this.disposed || !this.currentSnapshot || this.selectedBodyId !== bodyId) return null;
    const object = this.animatedBodies.get(bodyId);
    if (!object || !objectHierarchyVisible(object)) return null;
    this.camera.getWorldPosition(this.cameraDistanceCameraORBVIS1R4);
    object.getWorldPosition(this.cameraDistanceBodyORBVIS1R4);
    const centerDistanceScene = this.cameraDistanceCameraORBVIS1R4.distanceTo(this.cameraDistanceBodyORBVIS1R4);
    const navigation = this.cameraController.readDistanceDiagnosticsORBVIS1R4();
    if (![centerDistanceScene, navigation.pivotDistanceScene, navigation.minimumPivotDistanceScene].every(Number.isFinite)) return null;
    return { bodyId, centerDistanceScene, ...navigation };
  }

  render(
    snapshot:
      SystemSceneSnapshot,
    laboratoryCloseZoom = false,
    stellarOpticsEnabled = true,
    freeNavigationEnabled = !laboratoryCloseZoom,
  ): SystemSceneRenderInfo {

    this.assertAlive();
    if(this.orbvis2Context)snapshot=orbvis2ScaleSceneMoons(snapshot);
    const previousClock407=this.visualClock407;
    this.visualClock407=bindVisualSkyClock407(this.visualClock407,this.orbvis2Context?snapshot:null);
    if(this.visualClock407){
      const now=currentHighResolutionTimestampMilliseconds();
      // On entry the shared clock can still carry the surface inspection rate.
      // Rebase its slope, not its instant, in BOTH modes.
      this.inspectionScope407.bind(this.visualClock407,systemSceneInspectionRate407(snapshot),now);
      if(!this.decorativeClock407||previousClock407!==this.visualClock407)
        this.decorativeClock407=new SystemSceneDecorativeClock407(snapshot.simulation.epochSimulationDay,snapshot.simulation.playbackDaysPerRealSecond);
      const activeNow=this.activeTime.project(now),state=this.visualClock407.state;
      this.decorativeClock407.setRate(state.paused?0:state.direction*state.factor,activeNow);
      this.decorativeDay407=this.decorativeClock407.read(activeNow);
    }else{this.inspectionScope407.release(currentHighResolutionTimestampMilliseconds());this.decorativeClock407=null;}

    assertSystemSceneProjectionSnapshot(
      snapshot,
    );

    if(this.visualClock407)snapshot=systemScenePhysicalTime407(snapshot);
    this.stellarOpticsEnabledORBVIS1R3 = stellarOpticsEnabled;

    this.scene.name =
      `GENESIS System ${snapshot.proceduralIdentity}`;
    // 38.8: informational provenance only; never a discovery gate or shader change.
    this.scene.userData['genesisVisualTrace38_8'] =
      genesisVisualSceneTrace388(snapshot.proceduralIdentity);

    this
      .renderer
      .setAnimationLoop(
        null,
      );

    this.clearFrameObjects();
    this.camera.near = laboratoryCloseZoom ? 0.003 : 0.01;
    this.camera.updateProjectionMatrix();
    this.lastTelemetryTimestamp = Number.NEGATIVE_INFINITY;
    this.currentSnapshot =
      snapshot;
    if(this.backdropPoints4013&&this.backdropOriginal4013){
      const g=snapshot.galaxySky4013,points=this.backdropPoints4013,position=points.geometry.getAttribute('position');
      if(g){const samples=galaxyStars4013(g,position.count),colors=new Float32Array(position.count*3);samples.forEach((star,i)=>{position.setXYZ(i,star.direction[0]*110,star.direction[1]*110,star.direction[2]*110);colors.set(star.color,i*3);});points.geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));points.material.vertexColors=true;points.material.color.setHex(0xffffff);}
      else{for(let i=0;i<position.count;i++)position.setXYZ(i,this.backdropOriginal4013[i*3]!,this.backdropOriginal4013[i*3+1]!,this.backdropOriginal4013[i*3+2]!);points.geometry.deleteAttribute('color');points.material.vertexColors=false;points.material.color.setHex(0xaec9dc);}
      position.needsUpdate=true;points.geometry.computeBoundingSphere();points.material.needsUpdate=true;points.frustumCulled=false;
      this.galaxyShell4013?.configure(g??null);
    }
    // 38.9: build identity-only lighting indexes once for this scene, not at
    // 60 FPS. Dynamics (positions, fluxes, weights) remain live and unchanged.
    this.lightingTargets389 = systemSceneLightingTargets(snapshot);
    if (usesPhysicalMultistellarLightingORBVIS1R7(snapshot) && snapshot.pulsarPlanetVisuals?.length) {
      this.lightingTargets389 = [...this.lightingTargets389, ...snapshot.pulsarPlanetVisuals];
    }
    this.starsById389.clear();
    this.stellarIlluminators389.clear();
    for (const star of snapshot.stars) {
      this.starsById389.set(star.id, star);
      const visual = stellarLightPresentationSTARVIS2R3({
        colorHex: star.colorHex, family: star.starvisFamily,
        effectiveTemperatureKelvin: star.sourceEffectiveTemperatureKelvin,
      });
      this.stellarIlluminators389.set(star.id, {
        color: new THREE.Color(star.compactHostKind === undefined ? visual.colorHex :
          star.compactHostKind === ExtremeType.STELLAR_MASS_BLACK_HOLE ? '#FFD4A3' : '#BCDFFF'),
        scale: visual.intensityScale,
        compactReference: compactHostVisualLightReferenceSTARVIS2R5l(
          star.compactHostKind, star.compactHostPresentationFlux,
          star.compactHostInspectionLightFlux,
          star.compactHostHasOrbitingPlanets !== false),
      });
    }
    this.orbitalHomeStars389.clear();
    for (const [bodyId, homeIds] of orbitalHomeLightingIndexSTARVIS2R5l(
      snapshot.planets, snapshot.moons, snapshot.stars)) {
      this.orbitalHomeStars389.set(bodyId, homeIds);
    }
    this.hasCompactLightingHost389 = snapshot.stars.some(
      star => star.compactHostKind !== undefined);
    this.simulationClock =
      new Orbvis2Clock(
        snapshot.simulation
          .playbackDaysPerRealSecond,
        snapshot.simulation
          .epochSimulationDay,
      );
    this.motionById =
      new Map(
        snapshot.motions.map(
          motion =>
            [
              motion.id,
              motion,
            ] as const,
        ),
      );

    this.moonMotion407.clear();
    if(this.visualClock407){
      const orbits=new Map(snapshot.orbits.map(o=>[o.id,o.motionId]));
      for(const moon of snapshot.moons){const id=orbits.get(moon.orbitId),motion=id?this.motionById.get(id):undefined;if(motion)this.moonMotion407.set(moon.id,motion);}
    }

    this.minorBodyOrbitLayerKeys =
      new Map(
        snapshot.minorBodies.map(
          body => [
            body.orbitId,
            minorBodyLayerKeyForKind(
              body.minorBodyKind,
            ),
          ] as const,
        ),
      );

    // STARVIS.2R3: follow presentation-only orbital expansion when framing
    // dense systems, rather than clipping large illustrated corridors.
    const presentationOuterScene = Math.max(snapshot.scale.targetOuterRadiusScene,
      ...snapshot.orbits.filter(orbit => orbit.kind === 'planetary')
        .map(orbit => orbit.semiMajorScene+orbit.focusOffsetScene));
    const layout = snapshot.orbitalLayoutORBVIS1;
    const navigationRadius = layout?.navigationRadiusScene ?? presentationOuterScene;
    // Keep the planetary overview readable; remote minor bodies stay reachable.
    // The background is decorative and must remain outside the navigable volume.
    const backdropScale = layout ? Math.max(1,navigationRadius*15/78) : 1;
    this.backdropRoot.scale.setScalar(backdropScale);
    this.backdropRoot.traverse(object => {
      if (object instanceof THREE.Points && object.material instanceof THREE.PointsMaterial) {
        object.material.size = 0.55*backdropScale;
      }
    });
    this.camera.far = Math.max(1000,layout ? navigationRadius*50+200 : 1000);
    this.camera.updateProjectionMatrix();
    this.cameraController.frameSystem(
      layout?.overviewRadiusScene ?? presentationOuterScene,
      laboratoryCloseZoom,
      navigationRadius,
      freeNavigationEnabled,
    );

    this.initializeSelectionProxyBatch(
      snapshot.stars.length +
      snapshot.planets.length +
      (snapshot.pulsarPlanetVisuals?.length ?? 0) +
      snapshot.moons.length +
      snapshot.minorBodies.length,
    );
    this.initializeMinorBodyInstanceBatches(
      snapshot.minorBodies,
    );

    for (const zone of snapshot.habitableZones ??
      (snapshot.habitableZone === null ? [] : [snapshot.habitableZone])) {
      this.addHabitableZone(zone);
    }

    for (
      const belt
      of snapshot.asteroidBelts ??
        []
    ) {
      this.addAsteroidBeltBand(
        belt,
      );
    }

    for (
      const orbit
      of snapshot.orbits
    ) {
      this.addOrbit(
        orbit,
        snapshot.scale,
      );
    }

    for (
      const star
      of snapshot.stars
    ) {
      this.addStar(
        star,
      );
      if (this.orbvis2Context && snapshot.visualDysonPlans?.some(plan => plan.hostStarId === star.id)) {
        const parent = this.animatedBodies.get(star.id);
        if (parent) {
          try {
            const visual = createSystemSceneDysonVisual(snapshot, star.id);
            if (visual) {
              parent.add(visual.root);
              this.dysonVisuals.push(visual);
              this.frameDisposables.push(visual);
            }
          } catch (error) {
            // A failed optional visual reconstruction must not break the scientific scene.
            console.warn('DYSON.1: no se pudo representar la megaestructura', star.id, error);
          }
        }
      }
    }

    const planetTextureSystemIdentity =
      `${snapshot.universeSeed}|v${snapshot.generatorVersionCode}|${snapshot.proceduralIdentity}`;

    for (
      const planet
      of snapshot.planets
    ) {
      this.addPlanet(
        planet,
        planetTextureSystemIdentity,
      );
    }

    for (const planet of snapshot.pulsarPlanetVisuals ?? []) {
      this.addPlanet(planet, planetTextureSystemIdentity);
    }

    for (
      const moon
      of snapshot.moons
    ) {
      this.addMoon(
        moon,
      );
    }

    for (
      const minorBody
      of snapshot.minorBodies
    ) {
      this.addMinorBody(
        minorBody,
      );
    }

    if (this.dysonVisuals.length || this.colonialHubDocksVISCIV7.length) {
      try {
        this.dysonTraffic = createSystemSceneDysonTrafficVisual(snapshot, this.dysonVisuals,
          this.presentationRoot, this.animatedBodies, this.colonialHubDocksVISCIV7);
        if (this.dysonTraffic) this.frameDisposables.push(this.dysonTraffic);
      } catch (error) {
        console.warn('DYSON.2: no se pudo representar el tráfico de construcción', error);
      }
    }

    for (
      const riskTarget
      of snapshot.orbitalRiskTargets
    ) {
      this.addOrbitalRiskTarget(
        riskTarget,
        snapshot,
      );
    }

    this.applyLayerVisibilityToObjects();

    this.applySimulationDay(this.visualClock407?.read(currentHighResolutionTimestampMilliseconds())??snapshot.simulation.epochSimulationDay);
    this.renderFrame();

    this.updateAnimationLoop();

    return Object.freeze({
      renderer:
        this.backendAssessment
          .selectedBackend,

      shaderPipeline:
        this.backendAssessment
          .shaderPipeline,

      webGpuEvaluation:
        this.backendAssessment
          .webGpuEvaluation,

      physicalBodyCount:
        snapshot.stars.length +
        snapshot.planets.length +
        (snapshot.pulsarPlanetVisuals?.length ?? 0) +
        snapshot.moons.length +
        snapshot.minorBodies.length,

      sceneObjectCount:
        countDescendants(
          this.scene,
        ),
    });
  }

  setPageVisible(
    visible:
      boolean,
  ): void {

    this.assertAlive();

    if (
      this.pageVisible ===
        visible
    ) {
      return;
    }

    const realTimestampMilliseconds =
      currentHighResolutionTimestampMilliseconds();

    this.pageVisible =
      visible;

    this.activeTime.setVisible(
      visible,
      realTimestampMilliseconds,
    );

    this.updateAnimationLoop();

    if (
      visible
    ) {
      this.renderFrame();
    }
  }

  setLayerVisibility(
    visibility:
      SystemSceneLayerVisibility,
  ): void {

    this.assertAlive();
    const previousMoonsLODGRP1=this.layerVisibility.moons;
    const previousPlanetsLODGRP1=this.layerVisibility.planets;
    this.layerVisibility =
      Object.freeze({
        ...visibility,
      });

    if (
      visibility.moons
    ) {
      this.materializePendingMoonVisuals();
      // Re-enable the local orbit frame while continuing to follow its host.
      const host = this.trackedBodyId === null ? null :
        this.bodySnapshotById.get(this.trackedBodyId);
      if (host?.kind === 'planet' && this.currentSnapshot &&
          !this.viscorbLocalPresentation.resume(host.id)) {
        this.viscorbLocalPresentation.begin(
          host, this.currentSnapshot.planets, this.currentSnapshot.moons,
          this.currentSnapshot.orbits, this.currentSnapshot.scale,
          this.animatedBodies, this.animatedOrbits,
        );
      }
    } else {
      this.viscorbLocalPresentation.release();
    }

    if (previousMoonsLODGRP1 !== visibility.moons ||
        previousPlanetsLODGRP1 !== visibility.planets)
      this.resetPlanetaryLodGroupLODGRP1(false);
    this.applyLayerVisibilityToObjects();
    this.renderFrame();
  }

  private applyLayerVisibilityToObjects():
    void {
    for(const {marker,kind} of this.colonyBodyMarkerBindingsT7n){
      marker.visible=!!this.layerVisibility.colonies &&
        (kind==='planet'?this.layerVisibility.planets:this.layerVisibility.moons);
    }
    // Sin marcas de emplazamientos cuando COLONIAS está desactivado.
    // La visibilidad por hemisferio y zoom se actualiza en cada fotograma.
    for(const {marker} of this.colonySiteMarkerBindingsT7t)marker.visible=false;
    for (
      const object
      of this.planetLayerObjects
    ) {
      object.visible =
        this.layerVisibility.planets;
    }

    for (
      const object
      of this.moonLayerObjects
    ) {
      object.visible =
        this.layerVisibility.moons;
    }

    for (
      const object
      of this.habitableZoneLayerObjects
    ) {
      object.visible =
        this.layerVisibility.habitableZone;
    }

    for (
      const object
      of this.orbitalRiskLayerObjects
    ) {
      object.visible =
        this.layerVisibility.orbitalRisk;
    }

    for (
      const object
      of this.asteroidLayerObjects
    ) {
      object.visible =
        this.layerVisibility.asteroids;
    }

    for (
      const object
      of this.cometLayerObjects
    ) {
      object.visible =
        this.layerVisibility.comets;
    }

    for (
      const object
      of this.transNeptunianObjectLayerObjects
    ) {
      object.visible =
        this.layerVisibility.transNeptunianObjects;
    }

    for (
      const object
      of this.capturedObjectLayerObjects
    ) {
      object.visible =
        this.layerVisibility.capturedObjects;
    }

    for (
      const object
      of this.artificialSatelliteLayerObjects
    ) {
      object.visible =
        this.layerVisibility.artificialSatellites &&
        this.layerVisibility.planets;
    }

    // The fleet and its route line share this root. Keep calculating the flights
    // while hidden so revealing the layer never resets HF10 navigation.
    if(this.dysonTraffic){
      this.dysonTraffic.root.visible=this.layerVisibility.artificialSatellites;
      if(!this.layerVisibility.artificialSatellites)this.dysonTraffic.clearMarkers();
    }

    // Satellite/station orbit TRACES follow the same global ORBITS switch as
    // natural paths; the satellite meshes and constructed orbital rings do not.
    applySystemSceneArtificialOrbitGuideVisibilityV1(
      this.artificialSatelliteOrbitGuides,
      this.layerVisibility,
    );

    // Apply last so turning off orbit GUIDES never hides their bodies, and
    // turning guides on cannot reveal an otherwise hidden moon/planet layer.
    for (const [id, line] of this.animatedOrbits) {
      const orbit = this.currentSnapshot?.orbits.find(candidate => candidate.id === id);
      const minorLayer = this.minorBodyOrbitLayerKeys.get(id);
      const hostLayerVisible = orbit?.kind === 'planetary'
        ? this.layerVisibility.planets
        : orbit?.kind === 'moon'
          ? this.layerVisibility.moons
          : orbit?.kind === 'minor-body'
            ? this.layerVisibility[minorLayer ?? 'capturedObjects']
            : true;
      line.visible = (this.layerVisibility.orbits ?? true) && hostLayerVisible;
    }

    if (
      this.trackedBodyId !==
        null
    ) {
      const tracked =
        this.bodySnapshotById.get(
          this.trackedBodyId,
        );

      const artificial=this.artificialObjectsORBVIS2.get(this.trackedBodyId);
      const trackedShip=this.dysonTraffic?.readShip(this.trackedBodyId);
      if (trackedShip ? !this.layerVisibility.artificialSatellites : (tracked ? !this.isBodySnapshotVisible(tracked) : !artificial || !objectHierarchyVisible(artificial.group))) {
        this.stopFollowing();
      }
    }

    if (
      this.selectedBodyId !==
        null
    ) {
      const selected =
        this.bodySnapshotById.get(
          this.selectedBodyId,
        );

      if(this.dysonTraffic?.readShip(this.selectedBodyId)&&!this.layerVisibility.artificialSatellites){this.selectBody(null);return;}
      const artificial=this.artificialObjectsORBVIS2.get(this.selectedBodyId);
      if(artificial&&!objectHierarchyVisible(artificial.group)){this.selectBody(null);return;}
      if (
        selected?.kind ===
          'planet' &&
        !this.layerVisibility.planets
      ) {
        this.selectBody(
          null,
        );
        return;
      }

      if (
        selected?.kind ===
          'moon' &&
        !this.layerVisibility.moons
      ) {
        this.selectBody(
          null,
        );
        return;
      }

      if (
        selected?.kind ===
          'minor-body' &&
        !this.isMinorBodySnapshotVisible(
          selected,
        )
      ) {
        this.selectBody(
          null,
        );
      }
    }
  }

  private minorBodyLayerObjectArray(
    minorBodyKind:
      MinorBodyKindValue,
  ): THREE.Object3D[] {
    switch (
      minorBodyLayerKeyForKind(
        minorBodyKind,
      )
    ) {
      case 'asteroids':
        return this.asteroidLayerObjects;
      case 'comets':
        return this.cometLayerObjects;
      case 'transNeptunianObjects':
        return this.transNeptunianObjectLayerObjects;
      case 'capturedObjects':
        return this.capturedObjectLayerObjects;
    }
  }

  private minorBodyLayerObjectArrayForKey(
    layerKey:
      SystemSceneMinorBodyLayerKey,
  ): THREE.Object3D[] {
    switch (
      layerKey
    ) {
      case 'asteroids':
        return this.asteroidLayerObjects;
      case 'comets':
        return this.cometLayerObjects;
      case 'transNeptunianObjects':
        return this.transNeptunianObjectLayerObjects;
      case 'capturedObjects':
        return this.capturedObjectLayerObjects;
    }
  }

  private minorBodyOrbitLayerObjectArray(
    orbitId:
      string,
  ): THREE.Object3D[] {
    const layerKey =
      this.minorBodyOrbitLayerKeys.get(
        orbitId,
      ) ?? 'capturedObjects';

    switch (
      layerKey
    ) {
      case 'asteroids':
        return this.asteroidLayerObjects;
      case 'comets':
        return this.cometLayerObjects;
      case 'transNeptunianObjects':
        return this.transNeptunianObjectLayerObjects;
      case 'capturedObjects':
        return this.capturedObjectLayerObjects;
    }
  }

  private isBodySnapshotVisible(
    body:
      SystemSceneSelectableBodySnapshot,
  ): boolean {
    switch (
      body.kind
    ) {
      case 'star':
        return true;
      case 'planet':
        return this.layerVisibility.planets;
      case 'moon':
        return this.layerVisibility.moons;
      case 'minor-body':
        return this.isMinorBodySnapshotVisible(
          body,
        );
    }
  }

  private isMinorBodySnapshotVisible(
    body:
      SystemSceneMinorBodySnapshot,
  ): boolean {
    switch (
      minorBodyLayerKeyForKind(
        body.minorBodyKind,
      )
    ) {
      case 'asteroids':
        return this.layerVisibility.asteroids;
      case 'comets':
        return this.layerVisibility.comets;
      case 'transNeptunianObjects':
        return this.layerVisibility.transNeptunianObjects;
      case 'capturedObjects':
        return this.layerVisibility.capturedObjects;
    }
  }

  dispose():
    void {

    if (
      this.disposed
    ) {
      return;
    }

    this
      .renderer
      .setAnimationLoop(
        null,
      );

    this.disposed =
      true;
    this.pageVisible =
      false;

    this.currentSnapshot =
      null;
    this.simulationClock =
      null;
    this.motionById.clear();this.moonMotion407.clear();this.inspectionScope407.release(currentHighResolutionTimestampMilliseconds());this.decorativeClock407=null;releaseVisualSkyClock407(this.visualClock407);this.visualClock407=null;

    this.clearFrameObjects();
    this.giantAtmosphereFineSphereVISCATM1c?.dispose();
    this.giantAtmosphereFineSphereVISCATM1c = null;
    this.cameraController.dispose();
    this.releaseDetailedPlanetTexture();
    this.releaseFocusedLunarSurfaceLUNSURF1();
    this.planetTextureCache.dispose();
    this.moonTextureCache.dispose();
    this.sphereGeometryPool.dispose();
    disposeResources(
      this.persistentDisposables,
    );

    this.backdropRoot.clear();
    this.presentationRoot.clear();
    this.scene.clear();

    this
      .renderer
      .renderLists
      .dispose();

    this
      .renderer
      .dispose();

    this
      .renderer
      .forceContextLoss();
  }

  followBody(
    bodyId:
      string,
  ): boolean {

    this.assertAlive();
    const ship=this.dysonTraffic?.readShip(bodyId);
    if(ship){
      if(!this.layerVisibility.artificialSatellites)return false;
      const fleet=this.dysonTraffic!;
      if(!fleet.readShipPosition(bodyId,this.trackedWorldPosition))return false;
      if(this.viscorbLocalPresentation.hostId!==null){this.viscorbLocalPresentation.endImmediately();this.applySimulationDay(this.lightingSimulationDay);fleet.update(this.trafficDay407(),this.camera,this.canvas.clientHeight);}
      if(!fleet.readShipPosition(bodyId,this.trackedWorldPosition))return false;
      this.trackedBodyId=bodyId;
      this.cameraController.setManualFreeWheelORBVIS1R6(false);
      this.cameraController.beginDysonShipTracking(this.trackedWorldPosition,fleet.shipRadius(bodyId));
      this.updateAnimationLoop();this.renderFrame();return true;
    }
    const artificial=this.artificialObjectsORBVIS2.get(bodyId);
    if(artificial){
      if(!objectHierarchyVisible(artificial.group))return false;
      if(this.viscorbLocalPresentation.hostId!==null){this.viscorbLocalPresentation.endImmediately();this.applySimulationDay(this.lightingSimulationDay);}
      this.scene.updateMatrixWorld(true);artificial.group.getWorldPosition(this.trackedWorldPosition);
      this.trackedBodyId=bodyId;
      if(artificial.entry.category==='Megaestaciones orbitales'){
        this.cameraController.beginOrbitalStationTracking(this.trackedWorldPosition,artificial.radius);
      }else this.cameraController.beginBodyTracking(this.trackedWorldPosition,artificial.radius,artificial.radius,null);
      this.updateAnimationLoop();this.renderFrame();return true;
    }

    const body =
      this.bodySnapshotById.get(
        bodyId,
      );

    const object =
      this.animatedBodies.get(
        bodyId,
      );

    if (
      body ===
        undefined ||
      object ===
        undefined ||
      !this.isBodySnapshotVisible(
        body,
      )
    ) {
      return false;
    }

    // Restore any previous local moon frame before following another body.
    if (this.viscorbLocalPresentation.hostId !== null) {
      this.viscorbLocalPresentation.endImmediately();
      this.applySimulationDay(this.lightingSimulationDay);
    }
    this.scene.updateMatrixWorld(true);
    object.getWorldPosition(this.trackedWorldPosition);
    this.trackedBodyId = bodyId;
    // Start worker module loading at the BEGINNING of the camera journey.
    // Heavy atlas work still starts only when the group proximity policy allows.
    if (body.kind === 'planet' || body.kind === 'moon')
      this.ensurePlanetaryLodWorkerLODGRP1();

    const localOrbitExtent =
      body.kind === 'planet' && this.layerVisibility.moons && this.currentSnapshot
        ? this.viscorbLocalPresentation.begin(
            body, this.currentSnapshot.planets,
            this.currentSnapshot.moons.filter(moon => this.isBodySnapshotVisible(moon)),
            this.currentSnapshot.orbits, this.currentSnapshot.scale,
            this.animatedBodies, this.animatedOrbits,
          )
        : null;

    const stellarSources = this.currentSnapshot?.stars.flatMap(star => {
      const starObject = this.animatedBodies.get(star.id);
      if (!starObject) return [];
      const position = starObject.getWorldPosition(new THREE.Vector3());
      return [{id:star.id,x:position.x,y:position.y,z:position.z,
        sourceLuminositySolar:star.sourceLuminositySolar}];
    }) ?? [];
    const direction = body.kind === 'planet'
      ? viscorbStellarViewDirectionV1(
          this.trackedWorldPosition, stellarSources, body.orbitalHomeStarIds ?? [],
        ) : null;
    this.cameraController.beginBodyTracking(
      this.trackedWorldPosition,
      systemSceneVisualExtentRadiusScene(body),
      Math.max(systemSceneVisualExtentRadiusScene(body),
        localOrbitExtent === null ? 0 : localOrbitExtent * 0.34),
      direction === null ? null : new THREE.Vector3(direction.x,direction.y,direction.z),
    );

    this.updateAnimationLoop();
    this.renderFrame();
    return true;
  }

  focusLaboratorySystem(starId: string, radiusScene: number): boolean {
    this.assertAlive();
    const hostStar = this.currentSnapshot?.stars.find(star => star.id === starId);
    if (!hostStar || !Number.isFinite(radiusScene) || radiusScene <= 0) return false;
    const star = this.animatedBodies.get(starId);
    if (!star) return false;
    this.scene.updateMatrixWorld(true);
    star.getWorldPosition(this.trackedWorldPosition);
    this.trackedBodyId = starId;
    this.viscorbLocalPresentation.release();
    this.cameraController.beginSubsystemTracking(this.trackedWorldPosition, hostStar.radiusScene, radiusScene);
    this.updateAnimationLoop();
    this.renderFrame();
    return true;
  }

  /** Reorient in place on deselection; the explicit host buttons still frame the entire subsystem. */
  orientSystemAfterPlanetORBVIS1R9(starId: string | null): boolean {
    this.assertAlive();
    if (starId !== null && !this.currentSnapshot?.stars.some(star => star.id === starId)) return false;
    const star = starId === null ? null : this.animatedBodies.get(starId);
    if (starId !== null && !star) return false;
    this.scene.updateMatrixWorld(true);
    if (star) star.getWorldPosition(this.trackedWorldPosition);
    else this.trackedWorldPosition.set(0, 0, 0);
    if (!this.cameraController.orientSystemKeepingPositionORBVIS1R9(this.trackedWorldPosition, starId !== null)) return false;
    this.trackedBodyId = starId;
    this.viscorbLocalPresentation.release();
    this.updateAnimationLoop();
    this.renderFrame();
    return true;
  }

  stopFollowing():
    void {

    this.assertAlive();

    this.trackedBodyId =
      null;
    this.viscorbLocalPresentation.release();

    this.cameraController.stopBodyTracking();

    this.updateAnimationLoop();
    this.renderFrame();
  }

  resetView():
    void {

    this.assertAlive();
    this.stopFollowing();
    this.cameraController.resetView();
  }

  private addHabitableZone(
    habitableZone:
      SystemSceneHabitableZoneSnapshot,
  ): void {

    const group =
      new THREE.Group();

    group.name =
      'Habitable zone';

    const visualRegime =
      habitableZone.visualRegime ??
      (
        habitableZone.topology ===
          'CIRCUMSTELLAR'
          ? SystemSceneHabitableZoneVisualRegimeV4
              .CIRCUMSTELLAR
          : habitableZone.dynamicallyHabitableInnerRadiusScene ===
                null ||
              habitableZone.dynamicallyHabitableOuterRadiusScene ===
                null
            ? SystemSceneHabitableZoneVisualRegimeV4
                .CIRCUMBINARY_RADIATIVE_ONLY
            : habitableZone.dynamicalOverlapFraction01 >=
                1 -
                  1e-9
              ? SystemSceneHabitableZoneVisualRegimeV4
                  .CIRCUMBINARY_FULLY_STABLE
              : SystemSceneHabitableZoneVisualRegimeV4
                  .CIRCUMBINARY_PARTIALLY_STABLE
      );

    const radiativeOnly =
      visualRegime ===
      SystemSceneHabitableZoneVisualRegimeV4
        .CIRCUMBINARY_RADIATIVE_ONLY;

    const radiativeNotApplicable =
      visualRegime ===
      SystemSceneHabitableZoneVisualRegimeV4
        .CIRCUMBINARY_RADIATIVE_NOT_APPLICABLE;

    const partiallyStable =
      visualRegime ===
      SystemSceneHabitableZoneVisualRegimeV4
        .CIRCUMBINARY_PARTIALLY_STABLE;

    const circumstellar =
      visualRegime ===
      SystemSceneHabitableZoneVisualRegimeV4
        .CIRCUMSTELLAR;

    if (
      !radiativeNotApplicable
    ) {
      const radiativeGeometry =
        new THREE.RingGeometry(
          habitableZone.radiativeInnerRadiusScene,
          habitableZone.radiativeOuterRadiusScene,
          192,
        );

      const radiativeMaterial =
        new THREE.MeshBasicMaterial({
          color:
            radiativeOnly
              ? 0x7c98a2
              : 0x4c9fb2,
          transparent:
            true,
          opacity:
            circumstellar
              ? 0.14
              : radiativeOnly
                ? 0.024
                : partiallyStable
                  ? 0.052
                  : 0.08,
          side:
            THREE.DoubleSide,
          depthWrite:
            false,
          depthTest:
            false,
          blending:
            radiativeOnly
              ? THREE.NormalBlending
              : THREE.AdditiveBlending,
        });

      const radiativeBand =
        new THREE.Mesh(
          radiativeGeometry,
          radiativeMaterial,
        );

      radiativeBand.rotation.x =
        -Math.PI / 2;
      radiativeBand.renderOrder =
        70;

      group.add(
        radiativeBand,
      );

      this.frameDisposables.push(
        radiativeGeometry,
        radiativeMaterial,
      );

      const radiativeBoundaryOpacity =
        circumstellar
          ? 0.58
          : radiativeOnly
            ? 0.34
            : partiallyStable
              ? 0.42
              : 0.48;

      this.addHabitableZoneBoundary(
        group,
        habitableZone.radiativeInnerRadiusScene,
        radiativeOnly
          ? 0x8ca8b1
          : 0x5eb6c8,
        radiativeBoundaryOpacity,
        {
          dashed:
            radiativeOnly,
        },
      );

      this.addHabitableZoneBoundary(
        group,
        habitableZone.radiativeOuterRadiusScene,
        radiativeOnly
          ? 0x8ca8b1
          : 0x5eb6c8,
        radiativeBoundaryOpacity,
        {
          dashed:
            radiativeOnly,
        },
      );

    }

    const dynamicInner =
      habitableZone.dynamicallyHabitableInnerRadiusScene;

    const dynamicOuter =
      habitableZone.dynamicallyHabitableOuterRadiusScene;

    if (
      dynamicInner !==
        null &&
      dynamicOuter !==
        null
    ) {
      const dynamicGeometry =
        new THREE.RingGeometry(
          dynamicInner,
          dynamicOuter,
          192,
        );

      const dynamicMaterial =
        new THREE.MeshBasicMaterial({
          color:
            0x63d79d,
          transparent:
            true,
          opacity:
            0.24,
          side:
            THREE.DoubleSide,
          depthWrite:
            false,
          depthTest:
            false,
          blending:
            THREE.AdditiveBlending,
        });

      const dynamicBand =
        new THREE.Mesh(
          dynamicGeometry,
          dynamicMaterial,
        );

      dynamicBand.rotation.x =
        -Math.PI / 2;
      dynamicBand.position.y =
        0.003;
      dynamicBand.renderOrder =
        72;

      group.add(
        dynamicBand,
      );

      this.frameDisposables.push(
        dynamicGeometry,
        dynamicMaterial,
      );

      this.addHabitableZoneBoundary(
        group,
        dynamicInner,
        0x74e5aa,
        0.88,
      );

      this.addHabitableZoneBoundary(
        group,
        dynamicOuter,
        0x74e5aa,
        0.88,
      );
    }

    if (
      !circumstellar &&
      habitableZone.circumbinaryStabilityInnerRadiusScene !==
        undefined &&
      habitableZone.circumbinaryStabilityInnerRadiusScene !==
        null
    ) {
      this.addHabitableZoneBoundary(
        group,
        habitableZone.circumbinaryStabilityInnerRadiusScene,
        0xe3af64,
        radiativeNotApplicable
          ? 0.78
          : 0.52,
        {
          dashed:
            true,
          dashSize:
            0.075,
          gapSize:
            0.045,
          renderOrder:
            76,
        },
      );

      if (
        habitableZone.circumbinaryStabilityOuterRadiusScene !==
          undefined &&
        habitableZone.circumbinaryStabilityOuterRadiusScene !==
          null
      ) {
        this.addHabitableZoneBoundary(
          group,
          habitableZone.circumbinaryStabilityOuterRadiusScene,
          0xe3af64,
          0.38,
          {
            dashed:
              true,
            dashSize:
              0.06,
            gapSize:
              0.055,
            renderOrder:
              75,
          },
        );
      }
    }

    this.habitableZoneBindings.push({
      group,
      snapshot: habitableZone,
    });

    this.habitableZoneLayerObjects.push(
      group,
    );

    this.presentationRoot.add(
      group,
    );
  }

  private addHabitableZoneBoundary(
    group:
      THREE.Group,

    radiusScene:
      number,

    color:
      number,

    opacity:
      number,

    options?:
      Readonly<{
        dashed?:
          boolean;

        dashSize?:
          number;

        gapSize?:
          number;

        renderOrder?:
          number;
      }>,
  ): void {

    const points =
      Array.from(
        {
          length:
            160,
        },
        (
          _,
          index,
        ) => {
          const angle =
            Math.PI *
            2 *
            index /
            160;

          return new THREE.Vector3(
            Math.cos(angle) *
              radiusScene,
            0.006,
            Math.sin(angle) *
              radiusScene,
          );
        },
      );

    const geometry =
      new THREE.BufferGeometry()
        .setFromPoints(
          points,
        );

    const material:
      THREE.LineBasicMaterial |
      THREE.LineDashedMaterial =
      options
        ?.dashed ===
        true
        ? new THREE.LineDashedMaterial({
            color,
            transparent:
              true,
            opacity,
            dashSize:
              options.dashSize ??
              0.052,
            gapSize:
              options.gapSize ??
              0.042,
            depthWrite:
              false,
            depthTest:
              false,
            blending:
              THREE.AdditiveBlending,
          })
        : new THREE.LineBasicMaterial({
            color,
            transparent:
              true,
            opacity,
            depthWrite:
              false,
            depthTest:
              false,
            blending:
              THREE.AdditiveBlending,
          });

    const line =
      new THREE.LineLoop(
        geometry,
        material,
      );

    if (
      material instanceof
      THREE.LineDashedMaterial
    ) {
      line.computeLineDistances();
    }

    line.renderOrder =
      options
        ?.renderOrder ??
      74;

    group.add(
      line,
    );

    this.frameDisposables.push(
      geometry,
      material,
    );
  }


  private addAsteroidBeltBand(
    belt:
      SystemSceneAsteroidBeltSnapshot,
  ): void {

    const group =
      new THREE.Group();

    group.name =
      `Asteroid belt ${belt.region}`;

    const bandGeometry =
      new THREE.RingGeometry(
        belt.innerRadiusScene,
        belt.outerRadiusScene,
        256,
      );

    const bandMaterial =
      new THREE.MeshBasicMaterial({
        color:
          belt.colorHex,
        transparent:
          true,
        opacity:
          belt.opacity,
        side:
          THREE.DoubleSide,
        depthWrite:
          false,
        depthTest:
          true,
      });

    const bandMesh =
      new THREE.Mesh(
        bandGeometry,
        bandMaterial,
      );

    bandMesh.rotation.x =
      -Math.PI / 2;
    bandMesh.renderOrder =
      34;

    group.add(
      bandMesh,
    );

    this.frameDisposables.push(
      bandGeometry,
      bandMaterial,
    );

    if (
      belt.peakRadiusScene !==
        null
    ) {
      this.addAsteroidBeltBoundary(
        group,
        belt.peakRadiusScene,
        belt.colorHex,
        belt.peakOpacity,
        0.002,
      );
    }

    this.addAsteroidBeltBoundary(
      group,
      belt.innerRadiusScene,
      belt.colorHex,
      belt.boundaryOpacity,
      0.001,
    );

    this.addAsteroidBeltBoundary(
      group,
      belt.outerRadiusScene,
      belt.colorHex,
      belt.boundaryOpacity,
      0.001,
    );

    this.asteroidLayerObjects.push(
      group,
    );

    this.asteroidBeltLayerBindings.push({
      group,
      snapshot:
        belt,
    });

    this.presentationRoot.add(
      group,
    );
  }

  private addAsteroidBeltBoundary(
    group:
      THREE.Group,

    radiusScene:
      number,

    colorHex:
      string,

    opacity:
      number,

    offsetY:
      number,
  ): void {

    const points: THREE.Vector3[] = [];

    const segmentCount =
      256;

    for (
      let index =
        0;
      index <
        segmentCount;
      index +=
        1
    ) {
      const angle =
        index /
        segmentCount *
        Math.PI *
        2;

      points.push(
        new THREE.Vector3(
          Math.cos(angle) *
            radiusScene,
          offsetY,
          Math.sin(angle) *
            radiusScene,
        ),
      );
    }

    const geometry =
      new THREE.BufferGeometry().setFromPoints(
        points,
      );

    const material =
      new THREE.LineBasicMaterial({
        color:
          colorHex,
        transparent:
          true,
        opacity,
        depthWrite:
          false,
        depthTest:
          true,
      });

    const line =
      new THREE.LineLoop(
        geometry,
        material,
      );

    line.renderOrder =
      36;

    group.add(
      line,
    );

    this.frameDisposables.push(
      geometry,
      material,
    );
  }

  private addOrbitalRiskTarget(
    riskTarget:
      SystemSceneOrbitalRiskTargetSnapshot,

    snapshot:
      SystemSceneSnapshot,
  ): void {

    const sourceOrbit =
      snapshot.orbits.find(
        orbit =>
          orbit.id ===
          riskTarget.targetOrbitId,
      ) ??
      null;

    if (
      sourceOrbit !==
        null
    ) {
      const geometry =
        new THREE.BufferGeometry();

      geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(
          new Float32Array(
            ORBIT_SEGMENT_COUNT *
            3,
          ),
          3,
        ),
      );

      const material =
        new THREE.LineBasicMaterial({
          color:
            riskTarget.colorHex,
          transparent:
            true,
          opacity:
            riskTarget.severity === 'COLLISION_GEOMETRY'
              ? 0.78
              : riskTarget.severity === 'APPROACH'
                ? 0.52
                : 0.20,
          depthWrite:
            false,
          depthTest:
            false,
          blending:
            THREE.AdditiveBlending,
        });

      const line =
        new THREE.LineLoop(
          geometry,
          material,
        );

      line.name =
        `Orbital risk ${riskTarget.targetLabel}`;
      line.renderOrder =
        20;

      this.updateOrbitGeometry(
        line,
        sourceOrbit,
        snapshot.scale,
        snapshot.simulation.epochSimulationDay,
      );

      this.orbitalRiskOrbitOverlays.push({
        line,
        orbit:
          sourceOrbit,
      });

      this.orbitalRiskLayerObjects.push(
        line,
      );

      this.frameDisposables.push(
        geometry,
        material,
      );

      this.presentationRoot.add(
        line,
      );
    }

    const targetBody =
      [
        ...snapshot.planets,
        ...snapshot.moons,
      ].find(
        body =>
          body.id ===
          riskTarget.targetBodyId,
      ) ??
      null;

    if (
      targetBody ===
        null
    ) {
      return;
    }

    const markerMaterial =
      new THREE.SpriteMaterial({
        map:
          this.selectionRingTexture,
        color:
          riskTarget.colorHex,
        transparent:
          true,
        opacity:
          riskTarget.severity === 'COLLISION_GEOMETRY'
            ? 0.86
            : riskTarget.severity === 'APPROACH'
              ? 0.64
              : 0.32,
        depthWrite:
          false,
        depthTest:
          false,
        blending:
          THREE.AdditiveBlending,
      });

    const marker =
      new THREE.Sprite(
        markerMaterial,
      );

    const markerScale =
      riskTarget.severity === 'COLLISION_GEOMETRY'
        ? 6.2
        : riskTarget.severity === 'APPROACH'
          ? 5.2
          : 3.8;

    const diameter =
      Math.max(
        targetBody.radiusScene *
          markerScale,
        riskTarget.targetKind ===
          'planet'
          ? riskTarget.severity === 'CROSSING'
            ? 0.22
            : 0.30
          : riskTarget.severity === 'CROSSING'
            ? 0.14
            : 0.18,
      );

    marker.scale.set(
      diameter,
      diameter,
      1,
    );
    marker.position.set(
      targetBody.position.x,
      targetBody.position.y,
      targetBody.position.z,
    );
    marker.renderOrder =
      120;
    marker.name =
      `Risk marker ${riskTarget.targetLabel}`;

    this.orbitalRiskMarkers.push({
      sprite:
        marker,
      targetBodyId:
        riskTarget.targetBodyId,
    });

    this.orbitalRiskLayerObjects.push(
      marker,
    );

    this.frameDisposables.push(
      markerMaterial,
    );

    this.presentationRoot.add(
      marker,
    );
  }

  private addOrbit(
    orbit:
      SystemSceneOrbitSnapshot,

    sceneScale:
      SystemSceneScaleSnapshot,
  ):
    void {

    const motion =
      orbit.motionId ===
        null
        ? null
        : this.motionById.get(
            orbit.motionId,
          ) ??
          null;

    if (
      motion !==
      null
    ) {
      this.orbitLocalSamplesAu.set(
        orbit.id,
        sampleSystemSceneOrbitLocalAu(
          orbit.presentationEccentricity === undefined ? motion :
            { ...motion, eccentricity: orbit.presentationEccentricity },
          orbit.kind,
          ORBIT_SEGMENT_COUNT,
        ),
      );
    }

    const geometry =
      new THREE.BufferGeometry();

    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(
        new Float32Array(
          ORBIT_SEGMENT_COUNT *
          3,
        ),
        3,
      ),
    );

    const material:
      THREE.LineBasicMaterial |
      THREE.LineDashedMaterial =
      orbit.kind ===
        'stellar'
        ? new THREE.LineDashedMaterial({
            color:
              orbit.colorHex,
            transparent:
              true,
            opacity:
              orbit.opacity,
            dashSize:
              0.055,
            gapSize:
              0.035,
          })
        : new THREE.LineBasicMaterial({
            color:
              orbit.colorHex,
            transparent:
              true,
            opacity:
              orbit.opacity,
          });

    this.frameDisposables.push(
      geometry,
      material,
    );

    const line =
      new THREE.LineLoop(
        geometry,
        material,
      );

    line.name =
      `Orbit ${orbit.label}`;

    this.updateOrbitGeometry(
      line,
      orbit,
      sceneScale,
      0,
    );

    this.animatedOrbits.set(
      orbit.id,
      line,
    );

    if (
      orbit.kind ===
      'planetary'
    ) {
      this.planetLayerObjects.push(
        line,
      );
    } else if (
      orbit.kind ===
      'moon'
    ) {
      this.moonLayerObjects.push(
        line,
      );
    } else if (
      orbit.kind ===
      'minor-body'
    ) {
      this.minorBodyOrbitLayerObjectArray(
        orbit.id,
      ).push(
        line,
      );
    }

    this
      .presentationRoot
      .add(
        line,
      );
  }

  private updateOrbitGeometry(
    line:
      THREE.LineLoop,

    orbit:
      SystemSceneOrbitSnapshot,

    sceneScale:
      SystemSceneScaleSnapshot,

    simulationDay:
      number,
  ):
    void {

    const positionAttribute =
      line.geometry.getAttribute(
        'position',
      ) as THREE.BufferAttribute;

    const localSamplesAu =
      this.orbitLocalSamplesAu.get(
        orbit.id,
      ) ??
      null;

    const projectionSpace =
      orbit.projectionSpace ??
      SystemSceneProjectionSpace.GLOBAL;

    const orbitPostProjectionScale =
      orbit.postProjectionScale ??
      1;

    for (
      let index = 0;
      index <
        ORBIT_SEGMENT_COUNT;
      index += 1
    ) {
      let xScene:
        number;
      let yScene:
        number;
      let zScene:
        number;

      if (
        localSamplesAu !==
        null
      ) {
        const sample =
          localSamplesAu[
            index
          ]!;

        const linearScenePerAu =
          orbit.linearScenePerAu ??
          null;

        if (
          linearScenePerAu !==
            null &&
          Number.isFinite(
            linearScenePerAu,
          ) &&
          linearScenePerAu >
            0
        ) {
          xScene =
            sample.x *
            orbit.motionScale *
            linearScenePerAu *
            orbitPostProjectionScale;
          yScene =
            sample.y *
            orbit.motionScale *
            linearScenePerAu *
            orbitPostProjectionScale;
          zScene =
            sample.z *
            orbit.motionScale *
            linearScenePerAu *
            orbitPostProjectionScale;
        } else {
          const rawSample =
            projectionSpace ===
              SystemSceneProjectionSpace.GLOBAL
              ? {
                  x:
                    sample.x *
                    orbit.motionScale,
                  y:
                    sample.y *
                    orbit.motionScale,
                  z:
                    sample.z *
                    orbit.motionScale,
                }
              : {
                  x:
                    sample.x,
                  y:
                    sample.y,
                  z:
                    sample.z,
                };

          const projected =
            systemSceneProjectAuVectorInSpace(
              rawSample,
              sceneScale,
              projectionSpace,
            );

          const physicalScaleAfterProjection =
            projectionSpace ===
              SystemSceneProjectionSpace.GLOBAL
              ? 1
              : orbit.motionScale;

          const postProjectionScale =
            physicalScaleAfterProjection *
            orbitPostProjectionScale;

          xScene =
            projected.x *
            postProjectionScale;
          yScene =
            projected.y *
            postProjectionScale;
          zScene =
            projected.z *
            postProjectionScale;
        }
      } else {
        const phase =
          (index /
            ORBIT_SEGMENT_COUNT) *
          Math.PI *
          2;

        const localX =
          orbit.semiMajorScene *
            Math.cos(
              phase,
            ) -
          orbit.focusOffsetScene;

        const localZ =
          orbit.semiMinorScene *
          Math.sin(
            phase,
          );

        const position =
          rotateOrbitPoint(
            localX,
            localZ,
            orbit.rotationDegrees,
            orbit.inclinationDegrees,
          );

        xScene =
          position.x;
        yScene =
          position.y;
        zScene =
          position.z;
      }

      positionAttribute.setXYZ(
        index,
        xScene,
        yScene,
        zScene,
      );
    }

    positionAttribute.needsUpdate =
      true;
    line.geometry.computeBoundingSphere();

    if (
      line.material instanceof
      THREE.LineDashedMaterial
    ) {
      line.computeLineDistances();
    }

    const anchorPosition =
      this.positionFromContributions(
        orbit.anchorMotionContributions,
        simulationDay,
        sceneScale,
      );

    line.position.set(
      anchorPosition.x,
      anchorPosition.y,
      anchorPosition.z,
    );
  }

  private addStar(
    star:
      SystemSceneBodySnapshot,
  ):
    void {

    const group =
      new THREE.Group();

    group.name =
      `Star ${star.label}`;
    group.position.set(
      star.position.x,
      star.position.y,
      star.position.z,
    );

    // 31.4c: the host is NOT a luminous conventional star. Reuse the EXACT
    // validated laboratory Three.js graph and keep the system's one renderer.
    if (star.compactHostKind !== undefined) {
      const graph = createCompactHostLaboratoryVisual(
        star.compactHostKind,
        this.currentSnapshot?.proceduralIdentity ?? star.id,
        star.radiusScene,
        star.compactHostAccretionLuminositySolar ?? null,
        star.compactHostHasOrbitingPlanets !== false,
      );
      group.add(graph.root);
      // The laboratory graph stays canonical. Presentation-only sprites add
      // a readable optical signature without inventing physical luminosity.
      const compactTier = compactEnergeticTierSTARVIS2R4(star.compactHostKind);
      if (compactTier.glareOpacity > 0) {
        const coronaMaterial = stellarSpriteMaterial(
          this.starHaloTexture, star.colorHex, compactTier.coronaOpacity,
        );
        const corona = new THREE.Sprite(coronaMaterial);
        const coronaDiameter = star.radiusScene * compactTier.coronaDiameter;
        corona.scale.set(coronaDiameter, coronaDiameter, 1);
        corona.name = `${star.label} compact corona`;
        const glareMaterial = stellarSpriteMaterial(
          this.starGlareTexture, star.colorHex, compactTier.glareOpacity,
        );
        const glare = new THREE.Sprite(glareMaterial);
        const glareDiameter = star.radiusScene * compactTier.glareDiameter;
        glare.scale.set(glareDiameter, glareDiameter, 1);
        glare.name = `${star.label} compact glare`;
        const bloomMaterial = stellarSpriteMaterial(
          this.starBloomTexture, star.colorHex, compactTier.bloomOpacity,
        );
        const bloom = new THREE.Sprite(bloomMaterial);
        const bloomDiameter = star.radiusScene * compactTier.bloomDiameter;
        bloom.scale.set(bloomDiameter,bloomDiameter,1);
        bloom.name = `${star.label} compact bloom`;
        group.add(corona, glare, bloom);
        this.stellarOpticsORBVIS1R3.push({star, group, tier:compactTier.glareOpacity,
          layers:[bindStellarOpticalLayerORBVIS1R3(bloom,'core'),
            bindStellarOpticalLayerORBVIS1R3(corona,'outer'),
            bindStellarOpticalLayerORBVIS1R3(glare,'glare')]});
        this.frameDisposables.push(coronaMaterial, glareMaterial, bloomMaterial);
      }
      this.compactVisualBindings.set(star.id, graph);
      if (star.compactHostKind === ExtremeType.STELLAR_MASS_BLACK_HOLE) {
        this.compactBlackHoleBillboards.push(graph.root);
        if (star.compactHostHasOrbitingPlanets === false) {
          // La lente solo acompaña a la variante oscura del laboratorio.
          this.isolatedBlackHoleLensesSTARVIS2R5m.push({
            object: group, horizonRadiusScene: star.radiusScene,
          });
        }
      }
      this.frameDisposables.push(graph);
      const referenceVisualFlux = compactHostVisualLightReferenceSTARVIS2R5l(
        star.compactHostKind, star.compactHostPresentationFlux,
        star.compactHostInspectionLightFlux, star.compactHostHasOrbitingPlanets !== false,
      );
      if (referenceVisualFlux > 0) {
        // A presentation light only: scene-space compression of a *conditional*
        // radiation scenario, never a physical or optical luminosity claim.
        const visualLight = new THREE.PointLight(
          star.compactHostKind === ExtremeType.STELLAR_MASS_BLACK_HOLE ? 0xffd6ab : 0xbadfff,
          12 * referenceVisualFlux, 0, 1.35,
        );
        visualLight.name = `${star.label} conditional presentation irradiance`;
        group.add(visualLight);
      }
      this.animatedBodies.set(star.id, group);
      this.registerSelectableBody(star, group);
      this.presentationRoot.add(group);
      return;
    }

    const initialLod:
      SystemSceneBodyLodLevelV1 =
      'MEDIUM';

    const sphereGeometry =
      this.sphereGeometryPool.get(
        'star',
        initialLod,
      );

    const sphereMaterial =
      stellarPhotosphereMaterial(
        star,
        stellarPresentationColorSTARVIS2R1(star.colorHex,star.starvisFamily,
          star.sourceEffectiveTemperatureKelvin),
      );

    const photosphere =
      new THREE.Mesh(
        sphereGeometry,
        sphereMaterial,
      );

    photosphere.scale.setScalar(
      star.radiusScene,
    );
    photosphere.name =
      `${star.label} photosphere`;

    // STARVIS.2R5k: the solid photosphere itself writes depth. Do not create
    // an overlapping invisible prepass: coplanar faces can flicker with LOD.
    // Halos and diffraction remain additive, independent transparent sprites.

    this.bodyLodBindings.set(
      star.id,
      {
        mesh: photosphere,
        kind: 'star',
        radiusScene: star.radiusScene,
        level: initialLod,
      },
    );

    const optics = stellarCanonicalOpticsSURF2(star);
    const visualColor = optics.visualColor;

    const coronaMaterial =
      stellarSpriteMaterial(
        this.starHaloTexture,
        visualColor,
        optics.coronaOpacity,
      );

    const corona =
      new THREE.Sprite(
        coronaMaterial,
      );

    const coronaDiameter =
      optics.coronaDiameter;

    corona.scale.set(
      coronaDiameter,
      coronaDiameter,
      1,
    );
    corona.name =
      `${star.label} corona`;

    const bloomMaterial =
      stellarSpriteMaterial(
        this.starBloomTexture,
        visualColor,
        optics.bloomOpacity,
      );

    const bloom =
      new THREE.Sprite(
        bloomMaterial,
      );

    const bloomDiameter =
      optics.bloomDiameter;

    bloom.scale.set(
      bloomDiameter,
      bloomDiameter,
      1,
    );
    bloom.name =
      `${star.label} bloom`;

    const aureoleMaterial =
      stellarSpriteMaterial(
        this.starBloomTexture,
        visualColor,
        optics.aureoleOpacity,
      );

    const aureole =
      new THREE.Sprite(
        aureoleMaterial,
      );

    const aureoleDiameter =
      optics.aureoleDiameter;

    aureole.scale.set(
      aureoleDiameter,
      aureoleDiameter,
      1,
    );
    aureole.name =
      `${star.label} aureole`;

    const glareMaterial =
      stellarSpriteMaterial(
        this.starGlareTexture,
        star.starvisFamily === 'BROWN_DWARF'
          ? visualColor
          : stellarDiffractionColor(visualColor, optics.energy01),
        optics.glareOpacity,
      );

    const glare =
      new THREE.Sprite(
        glareMaterial,
      );

    glare.scale.set(
      optics.glareDiameter,
      optics.glareDiameter,
      1,
    );
    glare.name =
      `${star.label} diffraction glare`;

    // 41.8-HF3: use the same soft-limb masking path everywhere, but give
    // ordinary stars a slightly stronger raster overlap than white dwarfs so
    // the additive envelope fully hides the dark contour without changing the
    // star's established colour, glare or geometry.
    const stellarLimbInset = star.starvisFamily === 'WHITE_DWARF' ? 1 : 1.9;
    for (const layer of [corona, bloom, aureole, glare]) {
      bindStellarExteriorOpticsSURF2HF1(layer, photosphere, 1, true, stellarLimbInset);
    }

    const visualIlluminator = stellarLightPresentationSTARVIS2R3({
      colorHex: star.colorHex, family: star.starvisFamily,
      effectiveTemperatureKelvin: star.sourceEffectiveTemperatureKelvin,
    });
    const light =
      new THREE.PointLight(
        visualIlluminator.colorHex,
        star.lightIntensity * visualIlluminator.intensityScale,
        0,
        1.45,
      );

    light.name =
      `${star.label} illumination`;

    group.add(
      corona,
      glare,
      bloom,
      aureole,
      photosphere,
      light,
    );

    this.stellarOpticsORBVIS1R3.push({star, group, photosphere, tier:1,
      layers:[bindStellarOpticalLayerORBVIS1R3(bloom,'core'),
        bindStellarOpticalLayerORBVIS1R3(aureole,'inner'),
        bindStellarOpticalLayerORBVIS1R3(corona,'outer'),
        bindStellarOpticalLayerORBVIS1R3(glare,'glare')]});

    this.frameDisposables.push(
      sphereMaterial,
      coronaMaterial,
      bloomMaterial,
      aureoleMaterial,
      glareMaterial,
    );

    this.animatedBodies.set(
      star.id,
      group,
    );

    this.registerSelectableBody(
      star,
      group,
    );

    this
      .presentationRoot
      .add(
        group,
      );
  }

  private addPlanet(
    planet:
      SystemSceneBodySnapshot,

    systemIdentity:
      string,
  ):
    void {

    const group =
      new THREE.Group();

    group.name =
      `Planet ${planet.label}`;
    group.position.set(
      planet.position.x,
      planet.position.y,
      planet.position.z,
    );

    const initialLod:
      SystemSceneBodyLodLevelV1 =
      'MEDIUM';

    const sphereGeometry =
      this.sphereGeometryPool.get(
        'planet',
        initialLod,
      );

    const appearance =
      createSystemScenePlanetAppearanceV1(
        planet,
        systemIdentity,
        this.planetTextureCache,
        null,
        // ORBVIS.3: directional reflected light replaces the compact-only
        // albedo-as-emission fill in the scientific scene. True volcanic and
        // city emission remain independent of stellar eclipse transmission.
        this.hasCompactLightingHost389 && usesPhysicalMultistellarLightingORBVIS1R7(this.currentSnapshot)
          ? false : (planet.compactPlanetPresentationFill01 ??
            (this.hasCompactLightingHost389 ? 0.08 : false)),
        this.currentSnapshot === null
          ? null
          : resolveSystemSceneAtmospherePhotosphereKelvinV4(this.currentSnapshot.stars),
        undefined,
        usesPhysicalMultistellarLightingORBVIS1R7(this.currentSnapshot),
        this.eclipseEnabledORBVIS1R8(),
      );

    this.bodyLightBindings.set(
      planet.id,
      appearance.lightBinding,
    );

    const axialPivot =
      new THREE.Group();
    axialPivot.name =
      `${planet.label} axial tilt`;
    axialPivot.rotation.z =
      systemSceneBodyAxialTiltRadians(
        planet.spin,
      );

    const spinPivot =
      new THREE.Group();
    spinPivot.name =
      `${planet.label} domain spin`;

    const sphere =
      new THREE.Mesh(
        sphereGeometry,
        appearance.material,
      );
    sphere.scale.setScalar(
      planet.radiusScene,
    );

    this.bodyLodBindings.set(
      planet.id,
      {
        mesh: sphere,
        kind: 'planet',
        radiusScene: planet.radiusScene,
        level: initialLod,
        planetSystemIdentity: systemIdentity,
      },
    );

    spinPivot.add(
      sphere,
    );
    if (planet.visualInfrastructurePlans?.length && planet.surfaceStyle !== 'gaseous') {
      const infra = createVida38InfrastructureSurfaceVisual386(planet.visualInfrastructurePlans,planet.radiusScene,appearance.nightLightsTexture,null,true,planet.physicalRadiusEarthCOLVIS1??null,{
        temperatureKelvin:planet.surfaceEnvironment?.meanSurfaceTemperatureKelvin??null,
        pressurePascal:planet.surfaceEnvironment?.retainedSurfacePressurePascal??null,
        iceCoverage01:planet.surfaceEnvironment?.surfaceIceCoverageFraction01??null},false,false,true,appearance.material.map);
      this.installColonialNaturalShading386c3(infra,appearance.lightBinding);
      spinPivot.add(infra.group);
      this.addColonySiteMarkersT7t(spinPivot,infra,planet.radiusScene,'planet');
      if(systemSceneHasConfirmedColonyT7n(planet.visualInfrastructurePlans))
        this.addColonyBodyMarkerT7n(spinPivot,planet.radiusScene,'planet');
      this.frameDisposables.push(...infra.resources);
      this.infrastructureVisualBindings386.push({bodyId:planet.id,radius:planet.radiusScene,visual:infra});
    }

    if (planet.giantAtmosphere !== null) {
      const shellBindings = appearance.overlays.filter(
        (overlay): overlay is THREE.Mesh<THREE.SphereGeometry> =>
          overlay instanceof THREE.Mesh && overlay.geometry instanceof THREE.SphereGeometry,
      ).map(mesh => ({
        mesh,
        originalGeometry: mesh.geometry,
        originalScale: mesh.scale.clone(),
        radius: mesh.geometry.parameters.radius,
      }));
      this.giantAtmosphereShellsVISCATM1c.set(planet.id, shellBindings);
    }

    for (
      const overlay
      of appearance.overlays
    ) {
      spinPivot.add(
        overlay,
      );
    }

    const specialPresentation =
      planet.specialPresentation;

    if (
      specialPresentation !==
        null &&
      specialPresentation.oblateness
        .presentationAdjusted
    ) {
      spinPivot.scale.set(
        specialPresentation.oblateness
          .presentationEquatorialScale,
        specialPresentation.oblateness
          .presentationPolarScale,
        specialPresentation.oblateness
          .presentationEquatorialScale,
      );
    }

    axialPivot.add(
      spinPivot,
    );

    const ringEclipse = specialPresentation?.rings && appearance.lightBinding.eclipseORBVIS1R8 ? createEclipseBindingR8() : undefined;
    const ringRenderable =
      specialPresentation ===
        null ||
      specialPresentation.rings ===
        null
        ? null
        : createSystemSceneRingRenderableV1(
            planet.radiusScene,
            specialPresentation.rings,
            {...appearance.lightBinding,eclipseORBVIS1R8:ringEclipse},
          );

    if (
      ringRenderable !==
        null
    ) {
      if ((this.currentSnapshot?.generatorVersionCode === 2 || this.currentSnapshot?.generatorVersionCode === 3)) {
        const eclipse = ringEclipse;
        if(eclipse) this.eclipseRingBindingsR8.set(planet.id,{binding:eclipse,extent:planet.radiusScene*(specialPresentation?.rings?.outerRadiusPlanetRadii ?? 1),root:ringRenderable.group,
          bands:ringRenderable.bandSpecs.map(b=>({inner:b.innerRadiusPlanetRadii*planet.radiusScene,outer:b.outerRadiusPlanetRadii*planet.radiusScene,opacity:b.opacity01}))});
      }
      axialPivot.add(
        ringRenderable.group,
      );
    }

    const artificialSatellites = this.createArtificialSatelliteVisuals(
      planet,
      systemIdentity,
    );

    if (
      artificialSatellites !==
        null
    ) {
      if (appearance.lightBinding.eclipseORBVIS1R8) {
        const entries:{binding:EclipseBindingR8;extent:number;includeHost:boolean;extentHostRadiiHF2R2?:number;irradianceHF2R3?:THREE.Vector3}[]=[];
        for(const asset of artificialSatellites.bindings){
          const ring=asset.ringVisualVISCIV6g;
          const root=ring?.group??asset.orbitPivot;
          const box=new THREE.Box3().setFromObject(root);
          const extent=Math.max(planet.radiusScene,box.min.length(),box.max.length());
          const eclipse=createEclipseBindingR8();
          entries.push({binding:eclipse,extent,includeHost:!ring});
          if(ring){
            // Preserve the original traffic shader and eclipse policy. Static
            // metal gets an independent R8 receiver with the real host included.
            if(ring.orbitalTrafficVISCIV6k)installV2BodyLightingOnSurfaces(ring.orbitalTrafficVISCIV6k.group,{...appearance.lightBinding,eclipseORBVIS1R8:eclipse});
            const hullEclipse=createEclipseBindingR8();
            const hullExtent=Math.max(extent,Math.hypot(Math.max(Math.abs(box.min.x),Math.abs(box.max.x)),
              Math.max(Math.abs(box.min.y),Math.abs(box.max.y)),Math.max(Math.abs(box.min.z),Math.abs(box.max.z))));
            const irradianceHF2R3=new THREE.Vector3();
            entries.push({binding:hullEclipse,extent:hullExtent,includeHost:true,extentHostRadiiHF2R2:hullExtent/planet.radiusScene,irradianceHF2R3});
            installOrbitalHullLightingHF2R2(ring,{...appearance.lightBinding,eclipseORBVIS1R8:hullEclipse},irradianceHF2R3);
          }else installV2BodyLightingOnSurfaces(root,{...appearance.lightBinding,eclipseORBVIS1R8:eclipse});
        }
        this.eclipseArtificialBindingsR8.set(planet.id,entries);
      } else if (appearance.lightBinding.physicalDirectORBVIS1R7) {
        installV2BodyLightingOnSurfaces(artificialSatellites.group, appearance.lightBinding);
      }
      axialPivot.add(
        artificialSatellites.group,
      );
      this.artificialSatelliteLayerObjects.push(
        artificialSatellites.group,
      );
      this.artificialSatelliteBindings.push(
        ...artificialSatellites.bindings,
      );
      this.frameDisposables.push(
        ...artificialSatellites.resources,
      );
      if (artificialSatellites.colonialHubsVISCIV7.length > 0) {
        this.colonialHubDocksVISCIV7.push(...artificialSatellites.colonialHubsVISCIV7);
      }
    }

    if (artificialSatellites !== null && artificialSatellites.ringShadowRingsVISCIV6n.length > 0) {
      this.orbitalSurfaceShadowBindingsVISCIV6n.push(
        installOrbitalSurfaceShadowVISCIV6n(
          appearance.material, sphere,
          artificialSatellites.ringShadowRingsVISCIV6n, planet.radiusScene,
        ),
      );
    }

    group.add(
      axialPivot,
    );

    // The lab BH has intentionally depth-independent layers; all orbital
    // surfaces need consistent front/back compositing, not only planets.
    this.registerCompactBlackHoleBodyOcclusion(group);

    this.spinningBodies.set(
      planet.id,
      spinPivot,
    );

    const sourceFactsHF4=planet.snowEnvironmentHF4,sourceMapHF4=appearance.material.map;
    if(sourceFactsHF4&&sourceMapHF4&&planet.surfaceEnvironment?.solidSurfaceAvailable&&planet.giantAtmosphere===null&&planet.physicalRadiusEarthCOLVIS1){
      const facts=this.currentSnapshot?sceneSnowStarDirectionHF4(sourceFactsHF4,planet,this.currentSnapshot):sourceFactsHF4;
      let world4012:ReturnType<typeof createEnvironmentWorld396>|null|undefined;
      const factory4012=()=>{
        if(world4012!==undefined)return world4012;
        const profile=canonicalSurfaceGeology396({planetId:planet.id,surfaceVisualVariantUint32:systemScenePlanetSurfaceTextureSeedV1(systemIdentity,planet.id),radiusEarth:planet.physicalRadiusEarthCOLVIS1!,opticalSurfaceGravityMetersPerSecondSquared:planet.opticalSurfaceGravityMetersPerSecondSquared,surface:planet.surfaceEnvironment,giantAtmosphere:planet.giantAtmosphere,surfaceStyle:planet.surfaceStyle==='emissive'?'rocky':planet.surfaceStyle},undefined,sourceMapHF4);
        return world4012=profile?createEnvironmentWorld396(facts,profile,sourceMapHF4):null;
      };
      const snow=attachSnowMaterialHF4(appearance.material,facts,factory4012);if(snow)this.frameDisposables.push(snow);
      const seasonal=attachSeasonalMaterial4012(appearance.material,facts,factory4012,(planet.visualVegetationProfile?.floraSpeciesCount??0)>0);
      if(seasonal){this.seasonal4012.set(planet.id,{facts,binding:seasonal});this.seasonDay4012=NaN;this.seasonTick4012=0;
        this.frameDisposables.push({dispose:()=>{seasonal.dispose();if(this.seasonal4012.get(planet.id)?.binding===seasonal)this.seasonal4012.delete(planet.id);}});
      }
    }
    this.frameDisposables.push(
      appearance.material,
      ...appearance.resources,
      ...(
        ringRenderable?.resources ??
        []
      ),
    );

    this.animatedBodies.set(
      planet.id,
      group,
    );

    this.registerSelectableBody(
      planet,
      group,
    );

    this.planetLayerObjects.push(
      group,
    );

    this
      .presentationRoot
      .add(
        group,
      );
  }

  private createArtificialSatelliteVisuals(
    planet:
      SystemSceneBodySnapshot,
    systemIdentity:
      string,
  ):
    {
      readonly group: THREE.Group;
      readonly bindings: readonly {
        readonly hostBodyId: string;
        readonly orbitPivot: THREE.Group;
        readonly basePhaseRadians: number;
        readonly angularSpeedRadiansPerDay: number;
        readonly materials: readonly SystemSceneArtificialSatelliteMaterialBindingV1[];
        readonly orbitMaterial: THREE.LineBasicMaterial | null;
        readonly baseLineOpacity01: number;
        readonly ringVisualVISCIV6g?: SystemSceneOrbitalRingVisualV1;
      }[];
      readonly resources: readonly { dispose(): void }[];
      readonly ringShadowRingsVISCIV6n: readonly OrbitalSurfaceShadowRingVISCIV6n[];
      readonly colonialHubsVISCIV7: readonly SystemSceneColonialHubDockVISCIV7[];
    } | null {

    const tier =
      planet.visualCivilizationTier ??
      null;

    if (
      !supportsSystemSceneArtificialSatellitesV1(
        tier,
      )
    ) {
      return null;
    }

    const seed = systemScenePlanetSurfaceTextureSeedV1(
      systemIdentity,
      planet.id,
    );

    // VISCIV.6e restores the visual station/ring branches deleted in 38.6.
    // They are procedural *visuals*, not catalogued observational evidence.
    const manifest = buildSystemSceneOrbitalInfrastructureManifestVISCIV6e(
      seed, tier, planet.radiusScene,
    );
    const plans = manifest.satellites;
    const stationPlans = manifest.stations;
    const ringPlans = manifest.rings;
    const colonialHubPlanVISCIV7 = this.buildColonialHubPlanVISCIV7(planet, seed, manifest);

    if (
      plans.length ===
        0 &&
      stationPlans.length ===
        0 &&
      ringPlans.length ===
        0 &&
      colonialHubPlanVISCIV7 === null
    ) {
      return null;
    }

    const group =
      new THREE.Group();
    group.name =
      `${planet.label} orbital infrastructure`;

    const bindings: Array<{
      readonly hostBodyId: string;
      readonly orbitPivot: THREE.Group;
      readonly basePhaseRadians: number;
      readonly angularSpeedRadiansPerDay: number;
      readonly materials: readonly SystemSceneArtificialSatelliteMaterialBindingV1[];
      readonly orbitMaterial: THREE.LineBasicMaterial | null;
      readonly baseLineOpacity01: number;
      readonly ringVisualVISCIV6g?: SystemSceneOrbitalRingVisualV1;
    }> = [];
    const resources: Array<{ dispose(): void }> = [];
    const ringShadowRingsVISCIV6n: OrbitalSurfaceShadowRingVISCIV6n[] = [];
    const colonialHubsVISCIV7: SystemSceneColonialHubDockVISCIV7[] = [];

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
        resources: readonly { dispose(): void }[];
      }>,
      category:string, ordinal:number, radius:number,
    ): void => {
      const orbitPlane =
        new THREE.Group();
      orbitPlane.rotation.z =
        ascendingNodeRadians;
      orbitPlane.rotation.x =
        inclinationRadians;

      const orbitPivot =
        new THREE.Group();
      orbitPivot.rotation.y =
        phaseRadians;

      const orbitRadiusScene =
        planet.radiusScene * orbitRadiusPlanetRadii;

      const orbitGeometry =
        new THREE.BufferGeometry();
      const orbitVertices =
        new Float32Array(
          ORBIT_SEGMENT_COUNT *
          3,
        );

      for (
        let i = 0;
        i < ORBIT_SEGMENT_COUNT;
        i += 1
      ) {
        const angle =
          (i / ORBIT_SEGMENT_COUNT) *
          Math.PI * 2;
        orbitVertices[i * 3] =
          Math.cos(angle) * orbitRadiusScene;
        orbitVertices[i * 3 + 1] =
          0;
        orbitVertices[i * 3 + 2] =
          Math.sin(angle) * orbitRadiusScene;
      }

      orbitGeometry.setAttribute(
        'position',
        new THREE.BufferAttribute(
          orbitVertices,
          3,
        ),
      );

      const orbitMaterial =
        new THREE.LineBasicMaterial({
          color: orbitColorHex,
          transparent: true,
          opacity: orbitOpacity01,
          depthWrite: false,
          toneMapped: false,
        });
      const orbitLine =
        new THREE.LineLoop(
          orbitGeometry,
          orbitMaterial,
        );
      this.artificialSatelliteOrbitGuides.push(orbitLine);

      assetVisual.group.position.set(
        orbitRadiusScene,
        0,
        0,
      );

      orbitPivot.add(
        assetVisual.group,
      );
      orbitPlane.add(
        orbitLine,
      );
      orbitPlane.add(
        orbitPivot,
      );
      group.add(
        orbitPlane,
      );
      const id=`${planet.id}:infra:${ordinal}`;
      const label = category==='Satélites artificiales' ? 'Satélite' : category==='Megaestaciones orbitales' ? 'Megaestación' : category==='Anillos artificiales' ? 'Anillo' : 'Estación';
      const title=`${planet.title} · ${label} ${ordinal+1}`;
      this.artificialObjectsORBVIS2.set(id,{entry:{id,title,label:title,kind:'artificial',category,host:planet.title,colorHex:orbitColorHex},group:assetVisual.group,radius:Math.max(radius,1e-6)});

      resources.push(
        orbitMaterial,
        ...assetVisual.resources,
      );
      bindings.push(
        Object.freeze({
          hostBodyId: planet.id,
          orbitPivot,
          basePhaseRadians: phaseRadians,
          angularSpeedRadiansPerDay,
          materials: assetVisual.materials,
          orbitMaterial,
          baseLineOpacity01: orbitOpacity01,
        }),
      );
      this.frameDisposables.push(
        orbitGeometry,
      );
    };

    let assetIndex = 0;

    for (
      const plan
      of plans
    ) {
      const satelliteVisual =
        createSystemSceneArtificialSatelliteVisualV1(
          plan,
          seed + assetIndex * 131,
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
        'Satélites artificiales',assetIndex,plan.pointScaleScene,
      );
      assetIndex += 1;
    }

    for (
      const plan
      of stationPlans
    ) {
      const stationVisual =
        createSystemSceneOrbitalStationVisualV1(
          plan,
          seed + 10000 + assetIndex * 173,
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
        'Estaciones orbitales',assetIndex,plan.stationScaleScene,
      );
      assetIndex += 1;
    }

    for (const plan of ringPlans) {
      const ringVisual = createSystemSceneOrbitalRingVisualV1(
        plan,
        planet.radiusScene,
      );
      ringVisual.rotationPivot.rotation.y = plan.phaseRadians;
      group.add(ringVisual.group);
      const id=`${planet.id}:infra:${assetIndex}`,title=`${planet.title} · Anillo artificial ${assetIndex+1}`;
      this.artificialObjectsORBVIS2.set(id,{entry:{id,title,label:title,kind:'artificial',category:'Anillos artificiales',host:planet.title,colorHex:plan.structureColorHex},group:ringVisual.group,radius:planet.radiusScene*plan.orbitRadiusPlanetRadii});
      assetIndex++;
      ringShadowRingsVISCIV6n.push({
        root: ringVisual.group, rotor: ringVisual.rotationPivot, plan,
      });
      resources.push(...ringVisual.resources);
      bindings.push(Object.freeze({
        hostBodyId: planet.id,
        orbitPivot: ringVisual.rotationPivot,
        basePhaseRadians: plan.phaseRadians,
        angularSpeedRadiansPerDay: plan.angularSpeedRadiansPerDay,
        materials: ringVisual.materials,
        orbitMaterial: null,
        baseLineOpacity01: 0,
        ringVisualVISCIV6g: ringVisual,
      }));
    }

    if (colonialHubPlanVISCIV7 !== null) {
      const hubVisual = createSystemSceneColonialHubVisualVISCIV7(
        colonialHubPlanVISCIV7,
        seed + 20000 + assetIndex * 211,
      );
      appendOrbitalAsset(
        colonialHubPlanVISCIV7.orbitRadiusPlanetRadii,
        colonialHubPlanVISCIV7.inclinationRadians,
        colonialHubPlanVISCIV7.ascendingNodeRadians,
        colonialHubPlanVISCIV7.phaseRadians,
        colonialHubPlanVISCIV7.angularSpeedRadiansPerDay,
        colonialHubPlanVISCIV7.lineColorHex,
        colonialHubPlanVISCIV7.lineOpacity01,
        { group: hubVisual.group, materials: [], resources: hubVisual.resources },
        'Megaestaciones orbitales', assetIndex, hubVisual.dock.envelopeRadius,
      );
      colonialHubsVISCIV7.push(hubVisual.dock);
      assetIndex += 1;
    }

    return Object.freeze({
      group,
      bindings: Object.freeze(bindings),
      resources: Object.freeze(resources),
      ringShadowRingsVISCIV6n: Object.freeze(ringShadowRingsVISCIV6n),
      colonialHubsVISCIV7: Object.freeze(colonialHubsVISCIV7),
    });
  }

  private buildColonialHubPlanVISCIV7(
    planet: SystemSceneBodySnapshot,
    seed: number,
    manifest: ReturnType<typeof buildSystemSceneOrbitalInfrastructureManifestVISCIV6e>,
  ): SystemSceneColonialHubPlanVISCIV7 | null {
    return buildColonialHubPlanHF5(this.currentSnapshot,planet,seed,manifest);
  }

  private addMoon(
    moon:
      SystemSceneMoonSnapshot,
  ):
    void {

    const group =
      new THREE.Group();

    group.name =
      `Moon ${moon.title}`;
    group.position.set(
      moon.position.x,
      moon.position.y,
      moon.position.z,
    );

    const axialPivot =
      new THREE.Group();
    axialPivot.name =
      `${moon.title} axial frame`;
    axialPivot.rotation.z =
      systemSceneBodyAxialTiltRadians(
        moon.spin,
      );

    const spinPivot =
      new THREE.Group();
    spinPivot.name =
      `${moon.title} domain spin`;

    if ((this.currentSnapshot?.generatorVersionCode === 2 || this.currentSnapshot?.generatorVersionCode === 3)) {
      this.bodyLightBindings.set(moon.id, createV2BodyLightBinding(usesPhysicalMultistellarLightingORBVIS1R7(this.currentSnapshot),this.eclipseEnabledORBVIS1R8()));
    }

    if (
      this.layerVisibility.moons
    ) {
      this.materializeMoonVisual(
        moon,
        spinPivot,
      );
    } else {
      this.pendingMoonVisuals.set(
        moon.id,
        {
          moon,
          spinPivot,
        },
      );
    }

    axialPivot.add(
      spinPivot,
    );
    group.add(
      axialPivot,
    );

    // Visible moons already have their meshes. Hidden moons are prepared when
    // their geometry is materialized (never bind an empty deferred group).
    if (!this.pendingMoonVisuals.has(moon.id)) {
      this.registerCompactBlackHoleBodyOcclusion(group);
    }

    this.spinningBodies.set(
      moon.id,
      spinPivot,
    );

    this.animatedBodies.set(
      moon.id,
      group,
    );

    this.registerSelectableBody(
      moon,
      group,
    );

    this.moonLayerObjects.push(
      group,
    );

    this.presentationRoot.add(
      group,
    );
  }

  private materializePendingMoonVisuals(): void {
    for (
      const pending
      of [...this.pendingMoonVisuals.values()]
    ) {
      this.materializeMoonVisual(
        pending.moon,
        pending.spinPivot,
      );
    }
  }

  private materializeMoonVisual(
    moon:
      SystemSceneMoonSnapshot,

    spinPivot:
      THREE.Group,
  ): void {

    if (
      !this.pendingMoonVisuals.has(
        moon.id,
      ) &&
      spinPivot.children.length >
        0
    ) {
      return;
    }

    const moonInitialLod:
      SystemSceneBodyLodLevelV1 =
      'MEDIUM';
    const sharedMoonGeometry =
      moon.visualPresentation.shapeClass ===
        'MINOR_IRREGULAR'
        ? null
        : this.sphereGeometryPool.get(
            'moon',
            moonInitialLod,
          );

    const renderable =
      createSystemSceneMoonRenderableV1(
        moon.visualPresentation,
        this.moonTextureCache,
        sharedMoonGeometry,
      );

    const moonLight = this.bodyLightBindings.get(moon.id);
    if (moonLight !== undefined) {
      installV2BodyLightingOnSurfaces(
        renderable.root,
        moonLight,
        v2SmallBodyDayNightProfile(
          moon.visualPresentation.presentationAtmospherePresent,
          moon.visualPresentation.presentationAtmosphereColorHex,
        ),
      );
      installV2MoonAtmosphereLighting(renderable.root, moonLight);
    }

    const factsHF4=moon.snowEnvironmentHF4,mapHF4=renderable.surfaceMaterial.map;
    if(factsHF4&&mapHF4){
      const m=moon.visualPresentation;
      const snow=attachSnowMaterialHF4(renderable.surfaceMaterial,factsHF4,()=>{
        const profile=canonicalSurfaceGeology396(undefined,{sourceMoonPresentation:m,visualVariantUint32:m.presentationSeedUint32,radiusEarth:m.sourceRadiusEarth,presentationVolcanicCoverage01:m.presentationVolcanicCoverage01,presentationIceCoverage01:m.presentationIceCoverage01,presentationLiquidCoverage01:m.presentationLiquidCoverage01,presentationAtmospherePresent:m.presentationAtmospherePresent,surfaceStyle:m.surfaceStyle},mapHF4);
        return profile?createEnvironmentWorld396(factsHF4,profile,mapHF4):null;
      });if(snow)this.frameDisposables.push(snow);
    }
    spinPivot.add(
      renderable.root,
    );
    this.lunarSurfaceFocusSourcesLUNSURF1.set(moon.id, {
      mesh: renderable.surfaceMesh,
      presentation: moon.visualPresentation,
    });
    // 38.6c2: do not discard a verified colony because its destination moon
    // has irregular presentation geometry. Align to the real rendered mesh.
    const moonInfrastructure = vida38MoonVisibleInfrastructurePlans386c2(
      moon.visualInfrastructurePlans,moon.visualPresentation.shapeClass==='MINOR_IRREGULAR');
    if (moonInfrastructure.length) {
      const radius = moon.visualPresentation.presentationRadiusScene;
      const irregularSurface = moon.visualPresentation.shapeClass === 'MINOR_IRREGULAR'
        ? {geometry:renderable.surfaceMesh.geometry,geometryScale:1,
           radiusEarth:moon.visualPresentation.sourceRadiusEarth}
        : null;
      const infra = createVida38InfrastructureSurfaceVisual386(moonInfrastructure,radius,null,irregularSurface,true,moon.visualPresentation.sourceRadiusEarth,{
        temperatureKelvin:moon.visualPresentation.sourceEstimatedSurfaceTemperatureKelvin,
        pressurePascal:null,iceCoverage01:moon.visualPresentation.presentationIceCoverage01},false,false,true,
        renderable.surfaceMesh.material instanceof THREE.MeshStandardMaterial?renderable.surfaceMesh.material.map:null);
      if (moonLight) this.installColonialNaturalShading386c3(infra,moonLight);
      spinPivot.add(infra.group);
      this.addColonySiteMarkersT7t(spinPivot,infra,radius,'moon');
      if(systemSceneHasConfirmedColonyT7n(moonInfrastructure))
        this.addColonyBodyMarkerT7n(spinPivot,radius,'moon');
      this.frameDisposables.push(...infra.resources);
      this.infrastructureVisualBindings386.push({bodyId:moon.id,radius,visual:infra});
    }
    this.frameDisposables.push(
      ...renderable.resources,
    );

    if (
      renderable.surfaceUsesSharedUnitGeometry
    ) {
      this.bodyLodBindings.set(
        moon.id,
        {
          mesh: renderable.surfaceMesh,
          kind: 'moon',
          radiusScene:
            moon.visualPresentation
              .presentationRadiusScene,
          level: moonInitialLod,
        },
      );
    }

    this.pendingMoonVisuals.delete(
      moon.id,
    );

    // On initial construction the parent hierarchy does not exist yet; addMoon
    // registers afterwards. On deferred reveal the hierarchy already exists.
    const moonGroup = spinPivot.parent?.parent;
    if (moonGroup instanceof THREE.Group) {
      this.registerCompactBlackHoleBodyOcclusion(moonGroup);
    }
  }

  private initializeMinorBodyInstanceBatches(
    bodies:
      readonly SystemSceneMinorBodySnapshot[],
  ): void {
    // V2 requires a separate multistellar terminator for every object.
    // V1 retains captured-body instancing; TNO-R1 uses individual procedural surfaces.
    if ((this.currentSnapshot?.generatorVersionCode === 2 || this.currentSnapshot?.generatorVersionCode === 3)) return;

    for (
      const layerKey
      of ['capturedObjects'] as const
    ) {
      const candidates =
        bodies.filter(
          body =>
            minorBodyLayerKeyForKind(
              body.minorBodyKind,
            ) ===
              layerKey,
        );

      if (
        candidates.length ===
          0
      ) {
        continue;
      }

      const geometry =
        new THREE.IcosahedronGeometry(
          1,
          1,
        );
      const material =
        new THREE.MeshStandardMaterial({
          color:
            candidates[0]!.colorHex,
          roughness:
            0.92,
          metalness:
            0.02,
        });
      const mesh =
        new THREE.InstancedMesh(
          geometry,
          material,
          candidates.length,
        );

      mesh.name =
        `GENESIS ${layerKey} instanced batch 25.11`;
      mesh.count =
        0;
      mesh.frustumCulled =
        false;
      mesh.instanceMatrix.setUsage(
        THREE.DynamicDrawUsage,
      );

      const batch:
        SystemSceneMinorBodyInstanceBatchV1 =
        {
          mesh,
          groups: [],
          radiiScene: [],
        };

      this.minorBodyInstanceBatches.set(
        layerKey,
        batch,
      );
      this.minorBodyLayerObjectArrayForKey(
        layerKey,
      ).push(
        mesh,
      );
      this.presentationRoot.add(
        mesh,
      );
      this.frameDisposables.push(
        geometry,
        material,
      );
    }
  }

  private updateMinorBodyInstanceBatches(): void {
    for (
      const batch
      of this.minorBodyInstanceBatches.values()
    ) {
      for (
        let index =
          0;
        index <
          batch.groups.length;
        index +=
          1
      ) {
        const group =
          batch.groups[index]!;
        const radius =
          batch.radiiScene[index]!;

        this.minorBodyInstanceScale.set(
          radius,
          radius,
          radius,
        );
        this.minorBodyInstanceMatrix.compose(
          group.position,
          this.minorBodyInstanceQuaternion,
          this.minorBodyInstanceScale,
        );
        batch.mesh.setMatrixAt(
          index,
          this.minorBodyInstanceMatrix,
        );
      }

      batch.mesh.count =
        batch.groups.length;
      batch.mesh.instanceMatrix.needsUpdate =
        true;
    }
  }

  private addMinorBody(
    body:
      SystemSceneMinorBodySnapshot,
  ):
    void {

    const group =
      new THREE.Group();

    group.name =
      `Minor body ${body.title}`;
    group.position.set(
      body.position.x,
      body.position.y,
      body.position.z,
    );

    const minorLight = (this.currentSnapshot?.generatorVersionCode === 2 || this.currentSnapshot?.generatorVersionCode === 3)
      ? createV2BodyLightBinding(usesPhysicalMultistellarLightingORBVIS1R7(this.currentSnapshot),this.eclipseEnabledORBVIS1R8())
      : null;

    if (
      body.minorBodyKind.name ===
        'ASTEROID' &&
      body.asteroidPresentation !==
        null
    ) {
      const asteroidRenderable =
        createSystemSceneAsteroidRenderableV1(
          body.radiusScene,
          body.asteroidPresentation,
        );

      group.add(
        asteroidRenderable.object,
      );
      this.frameDisposables.push(
        ...asteroidRenderable.resources,
      );
    } else if (
      body.minorBodyKind.name ===
        'COMET' &&
      body.cometPresentation !==
        null
    ) {
      const cometRenderable =
        createSystemSceneCometRenderableV1(
          body.radiusScene,
          body.cometPresentation,
        );

      group.add(
        cometRenderable.object,
      );
      this.cometActivityBindings.set(
        body.id,
        cometRenderable.binding,
      );
      this.frameDisposables.push(
        ...cometRenderable.resources,
      );
    } else if (body.minorBodyKind.name === 'TRANS_NEPTUNIAN_OBJECT' && body.tnoPresentation != null) {
      const renderable = createSystemSceneTnoRenderableV1(body.radiusScene, body.tnoPresentation);
      group.add(renderable.object);
      this.frameDisposables.push(...renderable.resources);
    } else if (body.minorBodyKind.name === 'CAPTURED_EXTRASOLAR_OBJECT' && body.capturedPresentation != null) {
      const renderable = createSystemSceneCapturedRenderableV1(body.radiusScene, body.capturedPresentation);
      group.add(renderable.object);
      this.frameDisposables.push(...renderable.resources);
    } else {
      const layerKey =
        minorBodyLayerKeyForKind(
          body.minorBodyKind,
        );
      const batch =
        this.minorBodyInstanceBatches.get(
          layerKey,
        );

      if (
        batch !==
          undefined
      ) {
        batch.groups.push(
          group,
        );
        batch.radiiScene.push(
          body.radiusScene,
        );
        batch.mesh.count =
          batch.groups.length;
      } else {
        const geometry =
          new THREE.IcosahedronGeometry(
            body.radiusScene,
            1,
          );

        const material =
          new THREE.MeshStandardMaterial({
            color:
              body.colorHex,
            roughness:
              0.92,
            metalness:
              0.02,
          });

        group.add(
          new THREE.Mesh(
            geometry,
            material,
          ),
        );

        this.frameDisposables.push(
          geometry,
          material,
        );
      }
    }

    const atlasSource387x = systemSceneMinorBodyAtlasSource387x(body);
    if (atlasSource387x !== null) {
      const surfaces: THREE.Mesh[] = [];
      group.traverse(child => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
          surfaces.push(child);
        }
      });
      if (surfaces.length > 0) {
        this.minorBodyAtlasSources387x.set(body.id, {
          group, radiusScene: body.radiusScene, body, surfaces,
          kind: atlasSource387x.kind, seedUint32: atlasSource387x.seedUint32,
        });
      }
    }

    if (minorLight !== null) {
      this.bodyLightBindings.set(body.id, minorLight);
      installV2BodyLightingOnSurfaces(group, minorLight);
    }

    // Includes asteroid lobes, comet nucleus/coma/tails, TNO and captured
    // object meshes. Physics and selection objects remain untouched.
    this.registerCompactBlackHoleBodyOcclusion(group);

    this.animatedBodies.set(
      body.id,
      group,
    );

    this.registerSelectableBody(
      body,
      group,
    );

    this.minorBodyLayerObjectArray(
      body.minorBodyKind,
    ).push(
      group,
    );

    this.presentationRoot.add(
      group,
    );
  }

  /** 31.4i.1 — Bind only materialized meshes in BH host scenes. */
  private registerCompactBlackHoleBodyOcclusion(group: THREE.Group): void {
    if (this.compactBlackHoleBillboards.length === 0) return;
    const binding = prepareCompactBlackHoleBodyOcclusion(group);
    if (binding.drawables.length > 0) {
      this.compactBlackHoleBodyOcclusion.push(binding);
    }
  }

  private registerSelectableBody(
    body:
      SystemSceneSelectableBodySnapshot,

    group:
      THREE.Group,
  ):
    void {

    const pickRadius =
      systemScenePickingRadiusScene(
        body.kind,
        systemSceneVisualExtentRadiusScene(
          body,
        ),
      );

    this.bodySnapshotById.set(
      body.id,
      body,
    );

    const proxyBatch =
      this.selectionProxyBatch;

    if (
      proxyBatch ===
        null
    ) {
      return;
    }

    this.selectionProxyBodyIds.push(
      body.id,
    );
    this.selectionProxyGroups.push(
      group,
    );
    this.selectionProxyRadii.push(
      pickRadius,
    );
    proxyBatch.count =
      this.selectionProxyBodyIds.length;
  }

  private initializeSelectionProxyBatch(
    capacity:
      number,
  ): void {

    if (
      capacity <=
        0
    ) {
      return;
    }

    const material =
      new THREE.MeshBasicMaterial({
        transparent:
          true,
        opacity:
          0,
        depthWrite:
          false,
        colorWrite:
          false,
      });

    const mesh =
      new THREE.InstancedMesh(
        this.sphereGeometryPool.get(
          'moon',
          'LOW',
        ),
        material,
        capacity,
      );

    mesh.name =
      'GENESIS selection proxy batch 25.11';
    mesh.count =
      0;
    mesh.frustumCulled =
      false;
    mesh.instanceMatrix.setUsage(
      THREE.DynamicDrawUsage,
    );

    this.selectionProxyBatch =
      mesh;
    this.selectableObjects.push(
      mesh,
    );
    this.presentationRoot.add(
      mesh,
    );
    this.frameDisposables.push(
      material,
    );
  }

  private updateSelectionProxyBatch(): void {
    const mesh =
      this.selectionProxyBatch;

    if (
      mesh ===
        null
    ) {
      return;
    }

    for (
      let index =
        0;
      index <
        this.selectionProxyBodyIds.length;
      index +=
        1
    ) {
      const group =
        this.selectionProxyGroups[index]!;
      const visible =
        objectHierarchyVisible(
          group,
        );
      const calibratedRadius = visible && group.scale.x !== 1
        ? this.viscorbLocalPresentation.calibratedMoonRadiusLunarvis1(this.selectionProxyBodyIds[index]!)
        : undefined;
      const radius =
        visible
          ? calibratedRadius === undefined
            ? this.selectionProxyRadii[index]! * group.scale.x
            : systemScenePickingRadiusScene('moon',calibratedRadius)
          : 1e-6;

      if (visible) {
        this.selectionProxyPosition.copy(
          group.position,
        );
      } else {
        this.selectionProxyPosition.set(
          1_000_000,
          1_000_000,
          1_000_000,
        );
      }

      this.selectionProxyScale.set(
        radius,
        radius,
        radius,
      );
      this.selectionProxyMatrix.compose(
        this.selectionProxyPosition,
        this.selectionProxyQuaternion,
        this.selectionProxyScale,
      );
      mesh.setMatrixAt(
        index,
        this.selectionProxyMatrix,
      );
    }

    mesh.count =
      this.selectionProxyBodyIds.length;
    mesh.instanceMatrix.needsUpdate =
      true;
  }

  /** Resolve zoom depth without selecting a body, changing LOD or following it.
   * The same registered bodies are used for clicks, but the radius here is the
   * solid visible body, not the enlarged invisible picking proxy. */
  private resolveFreeDollyAnchor(origin: THREE.Vector3, ray: THREE.Vector3, tolerance: number): FreeDollyResolution {
    let best: FreeDollyAnchor | null = null;
    let region: FreeDollyAnchor | null = null;
    let nearestDistance = Infinity;
    for (let i = 0; i < this.selectionProxyGroups.length; i++) {
      const group = this.selectionProxyGroups[i]!;
      if (!objectHierarchyVisible(group)) continue;
      const body = this.bodySnapshotById.get(this.selectionProxyBodyIds[i]!);
      if (!body || !this.isBodySnapshotVisible(body)) continue;
      group.getWorldPosition(this.freeDollyBodyPosition);
      nearestDistance = Math.min(nearestDistance, origin.distanceTo(this.freeDollyBodyPosition));
      const radius = body.radiusScene * Math.abs(group.scale.x);
      // A wide cone supplies depth only. It never selects a body or redirects
      // the camera away from the cursor. Exact hits retain collision protection.
      const candidate = freeDollyAnchor(origin, ray, this.freeDollyBodyPosition,
        radius, tolerance * 6);
      if (!candidate) continue;
      if (candidate.intersects || candidate.angularError <= tolerance) {
        best = preferFreeDollyAnchor(best, candidate);
      }
      region = preferFreeDollyAnchor(region, candidate);
    }
    return {anchor: best, regionDepth: region?.distance ?? null, nearestDistance};
  }

  private selectAtClientPoint(
    clientX:
      number,

    clientY:
      number,
  ):
    void {

    const bounds =
      this.canvas
        .getBoundingClientRect();

    if (
      bounds.width <=
        0 ||
      bounds.height <=
        0
    ) {
      return;
    }

    this.pointerNdc.set(
      (
        (clientX -
          bounds.left) /
        bounds.width
      ) *
        2 -
        1,
      -(
        (
          clientY -
          bounds.top
        ) /
        bounds.height
      ) *
        2 +
        1,
    );

    this.scene.updateMatrixWorld(
      true,
    );
    this.camera.updateMatrixWorld(
      true,
    );

    this.raycaster.setFromCamera(
      this.pointerNdc,
      this.camera,
    );

    // Marker clicks intentionally take priority over underlying body proxies.
    const selectedShip=this.selectedBodyId&&this.dysonTraffic?.readShip(this.selectedBodyId)?this.selectedBodyId:null;
    const markerShip=this.layerVisibility.artificialSatellites&&this.dysonShipMarkersEnabled?this.dysonTraffic?.pickMarker(clientX-bounds.left,clientY-bounds.top,bounds.width,bounds.height,this.camera,undefined,selectedShip??undefined):null;
    if(markerShip){this.selectBody(markerShip);return;}
    this.updateSelectionProxyBatch();

    const intersection =
      this.raycaster.intersectObjects(
        this.selectableObjects.filter(
          object =>
            objectHierarchyVisible(
              object,
            ),
        ),
        false,
      )[0];

    const shipHit=this.layerVisibility.artificialSatellites?this.dysonTraffic?.pickMesh(this.raycaster):null;
    // HF7: actual terminal meshes are selectable, without enlarging their
    // collision/selection radius or changing existing body picking.
    let hubHit:{id:string;distance:number}|null=null;
    for(const hub of this.colonialHubDocksVISCIV7){
      if(!objectHierarchyVisible(hub.anchor))continue;
      const entry=[...this.artificialObjectsORBVIS2.entries()].find(([,asset])=>asset.group===hub.anchor);
      if(!entry)continue;
      const hit=this.raycaster.intersectObject(hub.anchor,true).find(result=>
        result.object instanceof THREE.Mesh&&objectHierarchyVisible(result.object));
      if(hit&&(!hubHit||hit.distance<hubHit.distance))hubHit={id:entry[0],distance:hit.distance};
    }
    if(shipHit&&(!intersection||shipHit.distance<=intersection.distance)&&(!hubHit||shipHit.distance<=hubHit.distance)){this.selectBody(shipHit.id);return;}
    if(hubHit&&(!intersection||hubHit.distance<=intersection.distance)){this.selectBody(hubHit.id);return;}
    const instancedBodyId =
      intersection !==
        undefined &&
      intersection.object ===
        this.selectionProxyBatch &&
      intersection.instanceId !==
        undefined
        ? this.selectionProxyBodyIds[
            intersection.instanceId
          ] ??
          null
        : null;

    const legacyBodyId =
      intersection
        ?.object
        .userData[
          'systemSceneBodyId'
        ];

    this.selectBody(
      instancedBodyId ??
      (
        typeof legacyBodyId ===
          'string'
          ? legacyBodyId
          : null
      ),
    );
  }

  setManualFreeWheelORBVIS1R6(enabled: boolean | null): void {
    this.cameraController.setManualFreeWheelORBVIS1R6(enabled);
  }

  navigateToPlanetORBVIS1R6(bodyId: string): boolean {
    this.assertAlive();
    const body = this.bodySnapshotById.get(bodyId);
    if (body?.kind !== 'planet' || !this.followBody(bodyId)) return false;
    this.selectBody(bodyId);
    return true;
  }

  navigateToObjectORBVIS2(bodyId:string):boolean{
    this.assertAlive();if(!this.followBody(bodyId))return false;this.selectBody(bodyId);return true;
  }

  deselectBody(): void {
    this.assertAlive();
    this.selectBody(null);
  }

  holdTrackingFramingORBVIS1R9HF2(): void {
    this.cameraController.holdTrackingFramingORBVIS1R9HF2();
  }

  private selectBody(
    bodyId:
      string | null,
  ):
    void {

    if (
      this.selectionMarker !==
      null
    ) {
      this.selectionMarker.removeFromParent();
      this.selectionMarker.material.dispose();
      this.selectionMarker =
        null;
    }

    if(this.selectedBodyId!==bodyId)this.dysonTraffic?.setRemainingRoute(null);
    this.selectedBodyId =
      bodyId;

    if (
      bodyId ===
        null
    ) {
      this.onSelectionChange(
        null,
      );
      this.renderFrame();
      return;
    }

    const ship=this.dysonTraffic?.readShip(bodyId);
    if(ship){
      this.onSelectionChange(Object.freeze({bodyId:ship.id,kind:'ship',label:'Transporte logístico',title:ship.title}));
      this.renderFrame();return;
    }
    const body =
      this.bodySnapshotById.get(
        bodyId,
      );

    const artificial=this.artificialObjectsORBVIS2.get(bodyId);
    const group = this.animatedBodies.get(bodyId)??artificial?.group;
    const selected=body??artificial?.entry;

    if (!selected || !group) {
      this.onSelectionChange(
        null,
      );
      this.renderFrame();
      return;
    }

    const markerMaterial =
      new THREE.SpriteMaterial({
        map:
          this.selectionRingTexture,
        color:
          0x8ce5ff,
        transparent:
          true,
        opacity:
          0.94,
        depthTest:
          false,
        depthWrite:
          false,
        toneMapped:
          false,
      });

    const marker =
      new THREE.Sprite(
        markerMaterial,
      );

    const visualExtentRadius = body ? systemSceneVisualExtentRadiusScene(body) : artificial!.radius;

    const diameter =
      selected.kind ===
        'star'
        ? Math.max(
            visualExtentRadius *
              4.5,
            0.46,
          )
        : Math.max(
            visualExtentRadius *
              4.8,
            body?.kind==='moon'&&body.visualScaleORBVIS2 ? 0.34*body.visualScaleORBVIS2 : 0.34,
          );

    marker.scale.set(
      diameter,
      diameter,
      1,
    );
    marker.renderOrder =
      100;
    marker.name =
      `${selected.title} selection marker`;

    group.add(
      marker,
    );

    this.selectionMarker =
      marker;

    this.onSelectionChange(
      Object.freeze({
        bodyId:
          selected.id,
        kind:
          selected.kind,
        label:
          selected.label,
        title:
          selected.title,
      }),
    );

    this.renderFrame();
  }

  private applySimulationDay(
    simulationDay:
      number,
  ):
    void {

    const snapshot =
      this.currentSnapshot;

    if (
      snapshot ===
      null
    ) {
      return;
    }

    const sceneScale =
      snapshot.scale;
    this.lightingSimulationDay = simulationDay;
    this.updateSeasonal4012(snapshot,simulationDay);
    const decorativeDay=this.trafficDay407();
    for (const visual of this.dysonVisuals) visual.update(decorativeDay);

    for (
      const body
      of [
        ...snapshot.stars,
        ...snapshot.planets,
        ...(snapshot.pulsarPlanetVisuals ?? []),
        ...snapshot.moons,
        ...snapshot.minorBodies,
      ]
    ) {
      const object =
        this.animatedBodies.get(
          body.id,
        );

      if (
        object ===
        undefined
      ) {
        continue;
      }

      const position =
        body.motionContributions.length ===
          0
          ? body.position
          : this.positionFromContributions(
              body.motionContributions,
              simulationDay,
              sceneScale,
            );

      object.position.set(
        position.x,
        position.y,
        position.z,
      );

      if (
        body.kind !==
          'minor-body'
      ) {
        const spinObject =
          this.spinningBodies.get(
            body.id,
          );

        if (
          spinObject !==
            undefined
        ) {
          spinObject.rotation.y = this.visualClock407&&(body.kind==='moon'||body.kind==='planet')
            ? visualSkySpin407(body.spin,body.kind,simulationDay,this.moonMotion407.get(body.id))
            : body.kind ===
              'moon'
              ? systemSceneMoonDisplaySpinRadiansV2(
                  body.spin,
                  simulationDay,
                  snapshot.simulation,
                )
              : systemSceneBodyDisplaySpinRadians(
                  body.spin,
                  simulationDay,
                  snapshot.simulation,
                );
        }
      }
    }

    for (
      const binding
      of this.artificialSatelliteBindings
    ) {
      binding.orbitPivot.rotation.y =
        binding.basePhaseRadians +
        binding.angularSpeedRadiansPerDay *
          (decorativeDay - snapshot.simulation.epochSimulationDay);
      if (binding.ringVisualVISCIV6g) {
        updateOrbitalRingTrafficVISCIV6k(
          binding.ringVisualVISCIV6g,
          decorativeDay - snapshot.simulation.epochSimulationDay,
        );
      }
    }

    for (
      const orbit
      of snapshot.orbits
    ) {
      const line =
        this.animatedOrbits.get(
          orbit.id,
        );

      if (
        line ===
        undefined
      ) {
        continue;
      }

      const anchorPosition =
        this.positionFromContributions(
          orbit.anchorMotionContributions,
          simulationDay,
          sceneScale,
        );

      line.position.set(
        anchorPosition.x,
        anchorPosition.y,
        anchorPosition.z,
      );
    }

    for (const binding of this.habitableZoneBindings) {
      const anchor = this.positionFromContributions(
        binding.snapshot.anchorMotionContributions,
        simulationDay,
        sceneScale,
      );
      binding.group.position.copy(anchor);
    }

    for (
      const binding
      of this.asteroidBeltLayerBindings
    ) {
      const anchorPosition =
        this.positionFromContributions(
          binding.snapshot
            .anchorMotionContributions,
          simulationDay,
          sceneScale,
        );

      binding.group.position.copy(
        anchorPosition,
      );
    }

    for (
      const overlay
      of this.orbitalRiskOrbitOverlays
    ) {
      const anchorPosition =
        this.positionFromContributions(
          overlay.orbit.anchorMotionContributions,
          simulationDay,
          sceneScale,
        );

      overlay.line.position.copy(
        anchorPosition,
      );
    }

    for (
      const marker
      of this.orbitalRiskMarkers
    ) {
      const targetBody =
        this.animatedBodies.get(
          marker.targetBodyId,
        ) ??
        null;

      if (
        targetBody !==
          null
      ) {
        marker.sprite.position.copy(
          targetBody.position,
        );
      }
    }

    for (const visual of this.compactVisualBindings.values()) {
      // STARVIS.2R1: preserve the exact laboratory mesh/shaders but use a
      // slow per-kind inspection clock in the scientific system scene only.
      const kind = visual.root.name.split('/')[2];
      const playbackDaysPerRealSecond =
        this.currentSnapshot?.simulation.playbackDaysPerRealSecond ?? 1;
      // R5: the R4 neutron-only tier returns zero for black holes. Their
      // canonical accretion shaders therefore became completely static.
      visual.update(kind === ExtremeType.STELLAR_MASS_BLACK_HOLE
        ? compactBlackHoleDiskTimeSTARVIS2R5(decorativeDay, playbackDaysPerRealSecond)
        : compactVisualTimeSTARVIS2R4(
          kind as Parameters<typeof compactVisualTimeSTARVIS2R4>[0], decorativeDay,
          playbackDaysPerRealSecond,
          Number(visual.root.userData['genesisLaboratoryRotationSeconds'] ?? 10)));
    }

    this.updateCometActivityPresentation(
      simulationDay,
    );
    this.updateMinorBodyInstanceBatches();
    this.updateSelectionProxyBatch();
  }

  private updateCometActivityPresentation(
    simulationDay:
      number,
  ): void {

    const snapshot =
      this.currentSnapshot;

    if (
      snapshot ===
        null ||
      this.cometActivityBindings.size ===
        0
    ) {
      return;
    }

    this.scene.updateMatrixWorld(
      true,
    );

    for (
      const body
      of snapshot.minorBodies
    ) {
      const presentation =
        body.cometPresentation;
      const binding =
        this.cometActivityBindings.get(
          body.id,
        );
      const cometObject =
        this.animatedBodies.get(
          body.id,
        );

      if (
        presentation ===
          null ||
        binding ===
          undefined ||
        cometObject ===
          undefined
      ) {
        continue;
      }

      const activity =
        systemSceneCometActivityAtSimulationDayV1(
          presentation,
          simulationDay,
          body.radiusScene,
        );

      cometObject.getWorldPosition(
        this.cometWorldPosition,
      );
      this.cometLightDirectionAccumulator.set(
        0,
        0,
        0,
      );
      const stellarFluxes = (snapshot.generatorVersionCode === 2 || snapshot.generatorVersionCode === 3)
        ? v2CometStellarIrradianceAtDay(snapshot, body, simulationDay)
        : null;
      const totalFlux = stellarFluxes?.reduce((sum, source) => sum + source.fluxEarth, 0)
        ?? activity.incidentFluxEarth;

      for (
        const star
        of snapshot.stars
      ) {
        const starObject =
          this.animatedBodies.get(
            star.id,
          );

        if (
          starObject ===
            undefined
        ) {
          continue;
        }

        starObject.getWorldPosition(
          this.cometStarWorldPosition,
        );
        this.cometLightDirectionScratch
          .subVectors(
            this.cometStarWorldPosition,
            this.cometWorldPosition,
          );

        const distanceSquared =
          Math.max(
            this.cometLightDirectionScratch
              .lengthSq(),
            0.0025,
          );
        const fluxWeight = stellarFluxes === null
          ? (star.compactHostKind === undefined ? Math.max(star.sourceLuminositySolar ?? 0.01, 0.01) : 0) / distanceSquared
          : (stellarFluxes.find(source => source.starId === star.id)?.fluxEarth ?? 0);

        if (
          this.cometLightDirectionScratch
            .lengthSq() >
          1e-12
        ) {
          this.cometLightDirectionScratch
            .normalize();
          this.cometLightDirectionAccumulator
            .addScaledVector(
              this.cometLightDirectionScratch,
              fluxWeight,
            );
        }
      }

      if (
        this.cometLightDirectionAccumulator
          .lengthSq() <=
        1e-12
      ) {
        this.cometLightDirectionAccumulator.set(
          -1,
          0,
          0,
        );
      } else {
        this.cometLightDirectionAccumulator
          .normalize()
          .negate();
      }

      applySystemSceneCometActivityVisualV1(
        binding,
        systemSceneCometActivityVisualParityV1(
          snapshot, presentation, activity, body.radiusScene, totalFlux,
        ),
        this.cometLightDirectionAccumulator,
      );
    }
  }

  private updateTrackedBodyCamera(
    realTimestampMilliseconds:
      number,
  ): void {

    if (
      this.trackedBodyId ===
        null
    ) {
      return;
    }

    if(this.dysonTraffic?.readShip(this.trackedBodyId)){
      // A temporarily hidden route retains its identity and resumes following
      // as soon as the existing safe-corridor planner yields a visible position.
      if(this.dysonTraffic.readShipPosition(this.trackedBodyId,this.trackedWorldPosition))
        this.cameraController.updateBodyTracking(this.trackedWorldPosition,realTimestampMilliseconds);
      return;
    }
    const object = this.animatedBodies.get(this.trackedBodyId)??this.artificialObjectsORBVIS2.get(this.trackedBodyId)?.group;

    if (
      object ===
        undefined
    ) {
      this.trackedBodyId =
        null;
      this.cameraController.stopBodyTracking();
      return;
    }

    this.scene.updateMatrixWorld(
      true,
    );

    object.getWorldPosition(
      this.trackedWorldPosition,
    );

    this.cameraController.updateBodyTracking(
      this.trackedWorldPosition,
      realTimestampMilliseconds,
    );
  }

  private positionFromContributions(
    contributions:
      readonly SystemSceneMotionContributionSnapshot[],

    simulationDay:
      number,

    sceneScale:
      SystemSceneScaleSnapshot,
  ): THREE.Vector3 {

    const projected =
      projectSystemSceneMotionContributions(
        contributions,
        motionId =>
          this.motionById.get(
            motionId,
          ),
        simulationDay,
        sceneScale,
      );

    return new THREE.Vector3(
      projected.x,
      projected.y,
      projected.z,
    );
  }

  private clearFrameObjects():
    void {
    this.releaseGasvisHighHF3();
    // 38.9: release snapshot identity lookups together with scene resources.
    this.lightingTargets389 = [];
    this.orbvis1r7PhysicalDay = Number.NaN;
    this.orbvis1r7PhysicalSources = [];
    this.orbvis1r7PhysicalByBody.clear();
    this.ringSourceSlotsHF2R5.clear();
    this.starsById389.clear();
    this.stellarIlluminators389.clear();
    this.orbitalHomeStars389.clear();
    this.hasCompactLightingHost389 = false;
    this.viscorbLocalPresentation.endImmediately();
    this.resetPlanetaryLodGroupLODGRP1(true);
    this.planetaryLodApoapsisCacheLODGRP1.clear();

    if (
      this.selectionMarker !==
        null
    ) {
      this.selectionMarker.removeFromParent();
      this.selectionMarker.material.dispose();
    }

    this.trackedBodyId =
      null;
    this.cameraController.stopBodyTracking();

    this.releaseFocusedMinorBodyAtlas387x();
    this.minorBodyAtlasSources387x.clear();

    disposeResources(
      this.frameDisposables,
    );

    if (
      this.selectedBodyId !==
        null
    ) {
      this.onSelectionChange(
        null,
      );
    }

    this.selectionMarker =
      null;
    this.selectedBodyId =
      null;
    this.selectionProxyBatch =
      null;
    this.selectionProxyBodyIds.length =
      0;
    this.selectionProxyGroups.length =
      0;
    this.selectionProxyRadii.length =
      0;
    this.selectableObjects.length =
      0;
    this.planetLayerObjects.length =
      0;
    this.moonLayerObjects.length =
      0;
    this.artificialSatelliteLayerObjects.length =
      0;
    this.artificialSatelliteOrbitGuides.length =
      0;
    this.artificialSatelliteBindings.length =
      0;
    this.artificialObjectsORBVIS2.clear();
    this.labelsOverlayORBVIS2?.clear();this.labelsOverlayORBVIS2=null;
    this.orbitalSurfaceShadowBindingsVISCIV6n.length = 0;
    this.habitableZoneLayerObjects.length =
      0;
    this.orbitalRiskLayerObjects.length =
      0;
    this.habitableZoneBindings.length =
      0;
    this.asteroidBeltLayerBindings.length =
      0;
    this.orbitalRiskOrbitOverlays.length =
      0;
    this.orbitalRiskMarkers.length =
      0;
    this.asteroidLayerObjects.length =
      0;
    this.cometLayerObjects.length =
      0;
    this.cometActivityBindings.clear();
    this.minorBodyInstanceBatches.clear();
    this.transNeptunianObjectLayerObjects.length =
      0;
    this.capturedObjectLayerObjects.length =
      0;
    this.minorBodyOrbitLayerKeys.clear();
    this.updateGiantAtmosphereFineGeometryVISCATM1c(null);
    this.giantAtmosphereShellsVISCATM1c.clear();
    this.bodySnapshotById.clear();
    this.releaseDetailedPlanetTexture();
    this.releaseFocusedLunarSurfaceLUNSURF1();
    this.lunarSurfaceFocusSourcesLUNSURF1.clear();
    this.bodyLodBindings.clear();
    this.stellarOpticsORBVIS1R3.length = 0;
    this.infrastructureVisualBindings386.length = 0;
    this.dysonVisuals.length = 0;
    this.colonialHubDocksVISCIV7.length = 0;
    this.dysonTraffic = null;
    this.colonyBodyMarkerBindingsT7n.length=0;
    this.colonySiteMarkerBindingsT7t.length=0;
    this.pendingMoonVisuals.clear();
    this.animatedBodies.clear();
    this.spinningBodies.clear();
    this.bodyLightBindings.clear();
    this.eclipseRingBindingsR8.clear();
    this.eclipseArtificialBindingsR8.clear();
    this.compactVisualBindings.clear();
    this.compactBlackHoleBillboards.length = 0;
    this.isolatedBlackHoleLensesSTARVIS2R5m.length = 0;
    this.backdropLensingSTARVIS2R5m?.update(this.camera, []);
    this.compactBlackHoleBodyOcclusion.length = 0;
    this.animatedOrbits.clear();
    this.orbitLocalSamplesAu.clear();

    while (
      this.presentationRoot.children.length >
      0
    ) {
      const child =
        this.presentationRoot
          .children[0];

      this.presentationRoot.remove(
        child,
      );
    }
  }

  private updateAnimationLoop():
    void {

    if (
      this.disposed
    ) {
      return;
    }

    const motionCount =
      this.currentSnapshot
        ?.motions.length ??
      0;

    this
      .renderer
      .setAnimationLoop(
        systemSceneAnimationLoopRequired(
          this.pageVisible,
          // Compact stars can pulse/rotate even when they have no planets.
          motionCount + this.compactVisualBindings.size,
          this.trackedBodyId !==
            null,
        )
          ? this.onAnimationFrame
          : null,
      );
  }

  /** R8 follows the scientific orbital snapshot, never the isolated laboratory
   * or a shared surface preview. Single-star legacy lighting stays intact. */
  private eclipseEnabledORBVIS1R8(): boolean {
    const snapshot=this.currentSnapshot;
    return !!snapshot && snapshot.orbitalLayoutORBVIS1!==undefined &&
      (snapshot.generatorVersionCode===2 || snapshot.generatorVersionCode===3);
  }

  private eclipseSceneSpheresR8(): EclipseSphereR8[] {
    const snapshot=this.currentSnapshot;
    if(!snapshot)return [];
    const objects:EclipseSphereR8[]=[];
    const position=new THREE.Vector3(),scale=new THREE.Vector3();
    // Snapshot contains only disclosed objects. LOD and camera visibility are
    // independent of layer switches; optical sprites/guides never enter here.
    for(const body of [...snapshot.stars,...snapshot.planets,...snapshot.moons,...snapshot.minorBodies,...(snapshot.pulsarPlanetVisuals??[])]){
      const object=this.animatedBodies.get(body.id);
      if(!object)continue;
      object.getWorldPosition(position);object.getWorldScale(scale);
      const radius=body.kind==='moon'?body.visualPresentation.presentationRadiusScene:body.radiusScene;
      const solidRadius=radius*Math.max(Math.abs(scale.x),Math.abs(scale.y),Math.abs(scale.z));
      if(solidRadius>0)objects.push({id:body.id,center:[position.x,position.y,position.z],radius:solidRadius});
    }
    return objects;
  }

  private updateEclipsesORBVIS1R8():void {
    if(!this.eclipseEnabledORBVIS1R8() || !this.currentSnapshot)return;
    const objects=this.eclipseSceneSpheresR8(), byId=new Map(objects.map(body=>[body.id,body]));
    // R9: the MOONS switch controls visual lunar shadows, not the physical
    // ephemeris or diagnostic. Keep receivers and source lookup independent.
    const hiddenMoons = this.layerVisibility.moons ? null : new Set(this.currentSnapshot.moons.map(moon => moon.id));
    const index = new EclipseIndexR8(hiddenMoons ? objects.filter(body => !hiddenMoons.has(body.id)) : objects);
    const rings:EclipseRingR8[]=[];
    const normal=new THREE.Vector3(),position=new THREE.Vector3(),scale=new THREE.Vector3();
    for(const [id,ring] of this.eclipseRingBindingsR8){
      ring.root.getWorldPosition(position);ring.root.getWorldScale(scale);
      normal.set(0,0,1).transformDirection(ring.root.matrixWorld);
      const k=Math.max(Math.abs(scale.x),Math.abs(scale.y));
      rings.push({id,center:[position.x,position.y,position.z],normal:[normal.x,normal.y,normal.z],radius:ring.extent*k,
        bands:ring.bands.map(b=>({inner:b.inner*k,outer:b.outer*k,opacity:b.opacity}))});
    }
    for(const [id,light] of this.bodyLightBindings){
      const eclipse=light.eclipseORBVIS1R8,receiver=byId.get(id);
      if(!eclipse || !receiver)continue;
      // Same slot order as R7, BEFORE any transmission is applied. Simple
      // systems use the only native stellar light in slot zero.
      const ids=this.orbvis1r7PhysicalByBody.get(id)?.map(row=>row.starId) ?? this.currentSnapshot.stars.map(star=>star.id);
      const sources=ids.map(star=>byId.get(star));
      const homes=this.orbitalHomeStars389.get(id)??[];
      updateEclipseBindingR8(eclipse,receiver,sources,index,this.camera.matrixWorldInverse,homes,false,rings);
      const ring=this.eclipseRingBindingsR8.get(id);
      if(ring)updateEclipseBindingR8(ring.binding,{...receiver,radius:Math.max(receiver.radius,ring.extent)},sources,index,this.camera.matrixWorldInverse,homes,true,rings,id);
      for(const artificial of this.eclipseArtificialBindingsR8.get(id)??[]){
        const extent=artificial.extentHostRadiiHF2R2===undefined?artificial.extent:receiver.radius*artificial.extentHostRadiiHF2R2;
        if(artificial.irradianceHF2R3){
          // Ring only: native star angular sizes and lunar ephemerides in host
          // radii. Presentation magnification must not enlarge an eclipse.
          const snapshot=this.currentSnapshot;
          const host=snapshot.planets.find(p=>p.id===id);
          const hostAU=(host?.physicalRadiusEarthCOLVIS1??0)*6371/149597870.7;
          const rows=this.orbvis1r7PhysicalByBody.get(id);
          const origin=host&&hostAU>0?v2PhysicalPositionAu(host.motionContributions,snapshot.motions,this.lightingSimulationDay):undefined;
          const ringIds=rows?.map(row=>row.starId)??this.ringSourceSlotsHF2R5.get(id)??ids;
          const nativeSources=ringIds.map(starId=>{
            const source=byId.get(starId);
            const star=snapshot.stars.find(s=>s.id===starId);
            if(!source||!star||!origin)return source;
            const native=v2PhysicalPositionAu(star.motionContributions,snapshot.motions,this.lightingSimulationDay);
            const distance=Math.hypot(native[0]-origin[0],native[1]-origin[1],native[2]-origin[2]);
            const ray=new THREE.Vector3(source.center[0]-receiver.center[0],source.center[1]-receiver.center[1],source.center[2]-receiver.center[2]);
            if(!(distance>0)||!(ray.lengthSq()>0))return source;
            ray.normalize().multiplyScalar(distance/hostAU*receiver.radius);
            const radiusAU=(star.sourceRadiusSolar??0)*695700/149597870.7;
            return {id:source.id,center:[receiver.center[0]+ray.x,receiver.center[1]+ray.y,receiver.center[2]+ray.z] as [number,number,number],radius:(radiusAU>0?radiusAU:distance*1e-5)/hostAU*receiver.radius};
          });
          const fluxes=ringIds.slice(0,3).map((starId,slot)=>{
            if(!starId)return 0;
            const row=rows?.find(r=>r.starId===starId);
            if(row)return row.fluxEarth;
            const star=snapshot.stars.find(s=>s.id===starId);
            const source=nativeSources[slot];
            const distance=source&&origin?Math.hypot(source.center[0]-receiver.center[0],source.center[1]-receiver.center[1],source.center[2]-receiver.center[2])/receiver.radius*hostAU:0;
            return star&&star.sourceLuminositySolar!=null&&distance>0?Math.max(0,star.sourceLuminositySolar)/distance**2:undefined;
          });
          const physicalFlux=fluxes.length>0&&fluxes.every(f=>f!==undefined&&Number.isFinite(f));
          for(let slot=0;slot<3;slot++)artificial.irradianceHF2R3.setComponent(slot,physicalFlux?(fluxes[slot]??0):light.lightWeightsView.getComponent(slot));
          const nativeOccultors:EclipseSphereR8[]=[receiver];
          if(origin&&hostAU>0)for(const moon of snapshot.moons){
            if(moon.hostPlanetId!==id||!(moon.visualPresentation.sourceRadiusEarth>0))continue;
            const native=v2PhysicalPositionAu(moon.motionContributions,snapshot.motions,this.lightingSimulationDay);
            const delta=new THREE.Vector3(native[0]-origin[0],native[1]-origin[1],native[2]-origin[2]);
            const length=delta.length();if(!(length>0))continue;
            delta.transformDirection(this.presentationRoot.matrixWorld).multiplyScalar(length/hostAU*receiver.radius);
            nativeOccultors.push({id:moon.id,center:[receiver.center[0]+delta.x,receiver.center[1]+delta.y,receiver.center[2]+delta.z],radius:moon.visualPresentation.sourceRadiusEarth*6371/149597870.7/hostAU*receiver.radius});
          }
          updateEclipseBindingR8(artificial.binding,{...receiver,radius:Math.max(receiver.radius,extent)},nativeSources,origin?nativeOccultors:index,this.camera.matrixWorldInverse,homes,true,rings.filter(r=>r.id===id));
        }else updateEclipseBindingR8(artificial.binding,{...receiver,radius:Math.max(receiver.radius,extent)},sources,index,this.camera.matrixWorldInverse,homes,artificial.includeHost,rings);
      }
    }
  }

  /** Internal diagnosis. Physical geometry is computed on demand in AU;
   * unknown physical radii are explicitly unavailable, never scene radii. */
  readEclipsesORBVIS1R8(bodyId:string) {
    const snapshot=this.currentSnapshot, binding=this.bodyLightBindings.get(bodyId);
    if(!snapshot||!binding?.eclipseORBVIS1R8)return null;
    const physical:EclipseSphereR8[]=[];
    for(const body of [...snapshot.stars,...snapshot.planets,...snapshot.moons,...snapshot.minorBodies,...(snapshot.pulsarPlanetVisuals??[])]){
      const radius=body.kind==='star'?(body.sourceRadiusSolar??0)*0.00465047:
        body.kind==='planet'?(body.physicalRadiusEarthCOLVIS1??0)*0.0000426352:
        body.kind==='moon'?body.visualPresentation.sourceRadiusEarth*0.0000426352:
        body.kind==='minor-body'?(body.asteroidPresentation?.sourceDiameterKilometers??body.cometPresentation?.sourceDiameterKilometers??body.tnoPresentation?.sourceDiameterKilometers??body.capturedPresentation?.sourceDiameterKilometers??0)/(2*149597870.7):0;
      if(radius>0)physical.push({id:body.id,center:v2PhysicalPositionAu(body.motionContributions,snapshot.motions,this.lightingSimulationDay),radius});
    }
    const receiver=physical.find(body=>body.id===bodyId);
    return binding.eclipseORBVIS1R8.diagnostics.map(row=>{
      const source=physical.find(body=>body.id===row.sourceId);
      const physicalResult=receiver&&source?eclipseTransmissionR8(receiver.center,source,physical.filter(body=>body.id!==bodyId)):null;
      const before=binding.lightWeightsView.getComponent(row.slot);
      return {...row,physicalResult,visualWeightBefore:before,visualWeightAfter:before*row.transmission};
    });
  }

  private updateBodyLightDirections():
    void {

    const snapshot =
      this.currentSnapshot;

    if (
      snapshot ===
        null ||
      this.bodyLightBindings.size ===
        0
    ) {
      return;
    }

    this.scene.updateMatrixWorld(
      true,
    );
    this.camera.updateMatrixWorld(
      true,
    );
    this.camera.matrixWorldInverse
      .copy(
        this.camera.matrixWorld,
      )
      .invert();

    const physicalDirect = usesPhysicalMultistellarLightingORBVIS1R7(snapshot);
    if (physicalDirect && this.orbvis1r7PhysicalDay !== this.lightingSimulationDay) {
      this.orbvis1r7PhysicalDay = this.lightingSimulationDay;
      this.orbvis1r7PhysicalSources = orbvis1r7Sources(snapshot, this.lightingSimulationDay);
      this.orbvis1r7PhysicalByBody.clear();
    }
    // Legacy unexpanded scenes keep their original V2 TRIPLE behaviour.
    const tripleSources = !physicalDirect && (snapshot.generatorVersionCode === 2 || snapshot.generatorVersionCode === 3) &&
      snapshot.multiplicityName === 'TRIPLE'
      ? v2TripleLightingSources(snapshot, this.lightingSimulationDay)
      : null;

    for (
      const body
      of this.lightingTargets389
    ) {
      const binding =
        this.bodyLightBindings.get(
          body.id,
        );
      const planetObject =
        this.animatedBodies.get(
          body.id,
        );

      if (
        binding ===
          undefined ||
        planetObject ===
          undefined
      ) {
        continue;
      }

      planetObject.getWorldPosition(
        this.planetLightPlanetWorldPosition,
      );
      // VISCORB.1: enlarged presentation orbits must not change the scientific
      // stellar direction/flux of a moon. Use its untouched projected position.
      if (!physicalDirect && body.kind === 'moon') {
        const physical = this.viscorbLocalPresentation.physicalMoonPosition(body.id);
        if (physical !== null) {
          this.planetLightPlanetWorldPosition.copy(physical)
            .applyMatrix4(this.presentationRoot.matrixWorld);
        }
      }
      let compressedWeightSum = 0;
      if (physicalDirect && binding.physicalDirectORBVIS1R7) {
        let contributions = this.orbvis1r7PhysicalByBody.get(body.id);
        if (contributions === undefined) {
          contributions = orbvis1r7BodyContributions(body.motionContributions,
            snapshot.motions, this.orbvis1r7PhysicalSources, this.lightingSimulationDay);
          this.orbvis1r7PhysicalByBody.set(body.id, contributions);
        }
        // Directions use the actual visible bodies; AU fluxes never use the
        // projected separation. Unavailable/zero emitters cannot acquire light.
        binding.lightWeightsView.set(0, 0, 0);
        for (let index = 0; index < 3; index++) {
          binding.lightDirectionsView[index]!.set(1, 0, 0);
          binding.lightColorsView?.[index]?.setRGB(1,1,1);
          const contribution = contributions[index];
          if (!contribution || contribution.visualWeight <= 0) continue;
          const starObject = this.animatedBodies.get(contribution.starId);
          if (!starObject) continue;
          starObject.getWorldPosition(this.planetLightStarWorldPosition);
          this.planetLightDirectionScratch.subVectors(this.planetLightStarWorldPosition,
            this.planetLightPlanetWorldPosition);
          if (this.planetLightDirectionScratch.lengthSq() <= 1e-12) continue;
          binding.lightDirectionsView[index]!.copy(this.planetLightDirectionScratch)
            .transformDirection(this.camera.matrixWorldInverse);
          const illuminator = this.stellarIlluminators389.get(contribution.starId);
          if (illuminator) binding.lightColorsView?.[index]?.copy(illuminator.color);
          const weight = contribution.visualWeight * (illuminator?.scale ?? 1);
          binding.lightWeightsView.setComponent(index, weight);
          compressedWeightSum += weight;
        }
      } else {
        const rankedIdsHF2R5 = this.eclipseArtificialBindingsR8.get(body.id)?.some(entry=>entry.irradianceHF2R3)
          ? this.ringSourceSlotsHF2R5.get(body.id)??['','',''] : undefined;
        rankedIdsHF2R5?.fill('');
        const tripleFluxes = tripleSources === null ? null : v2TripleBodyLightFluxes(
          body.motionContributions, snapshot.motions, tripleSources, this.lightingSimulationDay,
        );
        this.planetLightTopFluxes[0] =
          0;
        this.planetLightTopFluxes[1] =
          0;
        this.planetLightTopFluxes[2] =
          0;
        for(const color of this.planetLightTopColors) color.setRGB(1,1,1);

        // STARVIS.2R5l: the home star(s) enter the ranked lighting slots FIRST.
        // A remote brighter companion can only contribute subtle secondary
        // presentation light, never replace the local terminator. All physical
        // irradiance, climate and stellar motions remain unchanged.
        const homeIds = this.orbitalHomeStars389.get(body.id) ?? [];
        let strongestHomeFlux = 0;
        for (let lightPass = 0; lightPass < (homeIds.length > 0 ? 2 : 1); lightPass += 1) {
          for (const star of snapshot.stars) {
            const isHome = homeIds.includes(star.id);
            if (homeIds.length > 0 && isHome !== (lightPass === 0)) continue;
            const starObject = this.animatedBodies.get(star.id);
            if (starObject === undefined) continue;
            starObject.getWorldPosition(this.planetLightStarWorldPosition);
            this.planetLightDirectionScratch.subVectors(
              this.planetLightStarWorldPosition, this.planetLightPlanetWorldPosition);
            const distanceSquared = Math.max(this.planetLightDirectionScratch.lengthSq(), 0.0025);
            const physicalFlux = tripleFluxes === null
              ? (star.compactHostKind === undefined
                  ? Math.max(star.sourceLuminositySolar ?? 0.01, 0.01)
                  : Math.max(star.sourceLuminositySolar ?? 0, 0)) / distanceSquared
              : (tripleFluxes.find(source => source.starId === star.id)?.flux ?? 0);
            const visualIlluminator = this.stellarIlluminators389.get(star.id);
            const candidateFlux = orbitalHostDisplayFluxSTARVIS2R5l(
              physicalFlux, visualIlluminator?.compactReference ?? 0, distanceSquared) *
              (visualIlluminator?.scale ?? 1);
            const rankedFlux = homeIds.length > 0 && !isHome
              ? secondaryOrbitalLightFluxSTARVIS2R5l(candidateFlux, strongestHomeFlux)
              : candidateFlux;
            if (isHome) strongestHomeFlux = Math.max(strongestHomeFlux, rankedFlux);
            if (rankedFlux <= 0) continue;
            this.planetLightDirectionScratch.normalize();
            insertTopPlanetLightContribution(
              this.planetLightTopFluxes, this.planetLightTopDirections,
              rankedFlux, this.planetLightDirectionScratch,
              this.planetLightTopColors, visualIlluminator?.color, rankedIdsHF2R5, star.id);
          }
        }

        if(rankedIdsHF2R5)this.ringSourceSlotsHF2R5.set(body.id,rankedIdsHF2R5);
        compressedWeightSum =
          assignPlanetLightBindingView(
            binding,
            this.planetLightTopFluxes,
            this.planetLightTopDirections,
            this.camera.matrixWorldInverse,
          );
        if(binding.lightColorsView) {
          for(let index=0;index<3;index++) {
            binding.lightColorsView[index].copy(this.planetLightTopColors[index]);
          }
        }

      }

      if (body.kind === 'planet' && binding.orbitalHomeDirectionsView && binding.orbitalHomeFlagsView) {
        const homeIds = this.orbitalHomeStars389.get(body.id) ?? [];
        const homeFlags = binding.orbitalHomeFlagsView;
        homeFlags.set(0, 0);
        for (let hostIndex = 0; hostIndex < Math.min(2, homeIds.length); hostIndex += 1) {
          const homeId = homeIds[hostIndex]!;
          const homeStar = this.starsById389.get(homeId);
          if (!homeStar || (physicalDirect
              ? !this.orbvis1r7PhysicalByBody.get(body.id)?.some(source => source.starId === homeId && source.visualWeight > 0)
              : ((homeStar.sourceLuminositySolar ?? 0) <= 0 &&
                (this.stellarIlluminators389.get(homeId)?.compactReference ?? 0) <= 0))) continue;
          const homeObject = this.animatedBodies.get(homeId);
          if (!homeObject) continue;
          homeObject.getWorldPosition(this.planetLightStarWorldPosition);
          this.planetOrbitHomeDirectionScratch.subVectors(
            this.planetLightStarWorldPosition,
            this.planetLightPlanetWorldPosition,
          );
          if (this.planetOrbitHomeDirectionScratch.lengthSq() <= 1e-9) continue;
          binding.orbitalHomeDirectionsView[hostIndex]!.copy(
            this.planetOrbitHomeDirectionScratch,
          ).transformDirection(this.camera.matrixWorldInverse);
          if (hostIndex === 0) homeFlags.x = 1;
          else homeFlags.y = 1;
        }
      }

      if (
        compressedWeightSum <=
        1e-9
      ) {
        binding.lightDirectionsView[0].set(
          1,
          0,
          0,
        );
        binding.lightDirectionsView[1].set(
          1,
          0,
          0,
        );
        binding.lightDirectionsView[2].set(
          1,
          0,
          0,
        );
        // If no directional emission or separate disk-inspection lighting is
        // available, only the bounded albedo-following fill remains.
        binding.lightWeightsView.set(
          physicalDirect || this.hasCompactLightingHost389 ? 0 : 1,
          0,
          0,
        );
      }
    }
  }

  /** Visible bodies only. Neither private moon records nor undiscovered
   * infrastructure are ever consulted to build a group. */
  private planetaryLodMembersLODGRP1(hostId:string): readonly string[] {
    if (!this.currentSnapshot || !this.layerVisibility.moons) return [];
    return this.currentSnapshot.moons
      .filter(moon => moon.hostPlanetId === hostId && this.isBodySnapshotVisible(moon) &&
        this.lunarSurfaceFocusSourcesLUNSURF1.has(moon.id))
      .map(moon => moon.id);
  }

  private planetaryLodGroupGiantLODGRP1(hostId:string): boolean {
    const body = this.bodySnapshotById.get(hostId);
    return body?.kind === 'planet' && body.giantAtmosphere !== null;
  }

  /** Independent from each moon's pixel diameter. Following ANY moon keeps
   * its host group's LOD and prevents texture regeneration on a focus change. */
  private updatePlanetaryLodGroupLODGRP1(): void {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.planetaryLodLastCheckLODGRP1 < 120 &&
        this.planetaryLodGpuQueueLODGRP1.length === 0 &&
        this.planetaryLodGroupLODGRP1.status.phase !== 'READY') return;
    this.planetaryLodLastCheckLODGRP1 = now;
    if (!this.currentSnapshot || !this.layerVisibility.planets) {
      this.resetPlanetaryLodGroupLODGRP1(false);return;
    }
    const focusId = this.trackedBodyId;
    const focus = focusId ? this.bodySnapshotById.get(focusId) : null;
    const forcedHost = focus?.kind === 'planet' ? focus.id
      : focus?.kind === 'moon' ? focus.hostPlanetId : null;
    let best: {hostId:string;pixels:number;followed:boolean} | null = null;
    for (const host of this.currentSnapshot.planets) {
      const object = this.animatedBodies.get(host.id);
      if (!object || !objectHierarchyVisible(object)) continue;
      object.getWorldPosition(this.lodWorldPosition);
      const dist = this.cameraWorldPosition.distanceTo(this.lodWorldPosition);
      const centre = this.lodWorldPosition.project(this.camera);
      const explicit = forcedHost === host.id;
      const inView = centre.z >= -1 && centre.z <= 1 &&
        Math.abs(centre.x) <= 1.35 && Math.abs(centre.y) <= 1.35;
      const moonIds = this.planetaryLodMembersLODGRP1(host.id);
      // Apoapsis from existing VISCORB orbit geometry (no changed orbital
      // elements). The projected enquiry is bounded to prevent giant remote
      // orbits from preloading the entire stellar scene.
      let outerRadius=host.radiusScene;
      let nearestMoonPixels=0;
      for (const id of moonIds) {
        const moon=this.bodySnapshotById.get(id);
        if (moon?.kind !== 'moon') continue;
        const line=this.animatedOrbits.get(moon.orbitId);
        if (line) {
          let apoapsis=this.planetaryLodApoapsisCacheLODGRP1.get(moon.orbitId);
          if (apoapsis===undefined) {
            apoapsis=viscorbOrbitGeometryRadiiV1(line.geometry)?.apoapsis ?? 0;
            this.planetaryLodApoapsisCacheLODGRP1.set(moon.orbitId,apoapsis);
          }
          outerRadius=Math.max(outerRadius,apoapsis * Math.max(1,line.scale.x));
        }
        const moonObject=this.animatedBodies.get(id);
        if (!moonObject || !objectHierarchyVisible(moonObject)) continue;
        moonObject.getWorldPosition(this.lodWorldPosition);
        const moonCentre=this.lodWorldPosition.project(this.camera);
        if (moonCentre.z < -1 || moonCentre.z > 1 ||
          Math.abs(moonCentre.x) > 1.35 || Math.abs(moonCentre.y) > 1.35) continue;
        const moonDist=this.cameraWorldPosition.distanceTo(this.lodWorldPosition);
        const moonRadius=this.bodyLodBindings.get(id)?.radiusScene ?? moon.radiusScene;
        const effectiveRadius=moonRadius * moonObject.scale.x;
        nearestMoonPixels=Math.max(nearestMoonPixels,
          systemSceneProjectedDiameterPixelsV1(Math.max(effectiveRadius,host.radiusScene*.4),
            Math.max(moonDist,moonRadius*1.05),this.camera.fov,this.viewportHeightPixels));
      }
      if (!explicit && !inView && nearestMoonPixels < 35) continue;
      const visualEnvelope=Math.min(Math.max(host.radiusScene*2,outerRadius),host.radiusScene*24);
      const hostPixels=inView ? systemSceneProjectedDiameterPixelsV1(visualEnvelope,
        Math.max(dist,host.radiusScene*1.05),this.camera.fov,this.viewportHeightPixels):0;
      const pixels=Math.max(hostPixels,nearestMoonPixels);
      if (!explicit && pixels < 35) continue;
      if (!best || (explicit && !best.followed) ||
          (explicit === best.followed && pixels > best.pixels))
        best = {hostId:host.id,pixels,followed:explicit};
    }
    const currentlyActive = this.planetaryLodGroupLODGRP1.hostId;
    const sameHost = best?.hostId === currentlyActive;
    const proximity = best === null ? 'OUT' : lodgrpProximityV2(best.pixels,
      best.followed,
      sameHost ? this.planetaryLodEntryStateLODGRP1 : 'OUT');
    if (!best || proximity === 'OUT') {
      if (currentlyActive !== null) this.resetPlanetaryLodGroupLODGRP1(false);
      this.planetaryLodEntryStateLODGRP1='OUT';return;
    }
    this.planetaryLodEntryStateLODGRP1=proximity;
    const members=this.planetaryLodMembersLODGRP1(best.hostId);
    // Prioritise the moon being followed, then those nearer the camera. The
    // controller compares membership as a set: focus changes cannot restart it.
    const scores=new Map<string,number>();
    for (const moonId of members) {
      const moonObject=this.animatedBodies.get(moonId);
      if (!moonObject) continue;
      moonObject.getWorldPosition(this.lodWorldPosition);
      scores.set(moonId,-this.cameraWorldPosition.distanceTo(this.lodWorldPosition));
    }
    const orderedMembers=lodgrpPrioritiseMoonsV2(members,
      focus?.kind==='moon' ? focus.id : this.selectedBodyId,scores);
    const group:LodgrpGroupV1={hostId:best.hostId,moonIds:orderedMembers,
      requestedBytes:lodgrpEstimateBytesV1(members.length)};
    if (this.planetaryLodGroupLODGRP1.begin(group)) {
      this.cancelPlanetaryLodWorkerLODGRP1();
      this.releasePlanetaryLodGpuLODGRP1();
      this.releaseDetailedPlanetTexture();
      this.releaseFocusedLunarSurfaceLUNSURF1();
      this.planetaryLodPreparationStartLODGRP1=now;
      this.planetaryLodTimingsLODGRP2.begin(now);
      // Cache hits can be uploaded while the worker calculates missing moons.
      this.stagePlanetaryLodGpuLODGRP1();
      if (this.planetaryLodGroupLODGRP1.status.phase === 'READY')
        this.planetaryLodTimingsLODGRP2.cpuCompleted(now);
      this.debugPlanetaryLodLODGRP1('start');
      this.requestNextPlanetaryLodBodyLODGRP1();
    }
    // Queued maps are prepared concurrently with the remaining CPU atlases.
    // This is intentionally NOT gated on phase READY.
    if (this.planetaryLodGroupLODGRP1.status.phase === 'READY')
      this.stagePlanetaryLodGpuLODGRP1();
    // GPU upload one texture per frame. Map replacement is atomic only after
    // all required textures have already been uploaded.
    if (this.planetaryLodGpuQueueLODGRP1.length) {
      const entry=this.planetaryLodGpuQueueLODGRP1.shift()!;
      try {
        const gpuStart=typeof performance!=='undefined'?performance.now():Date.now();
        this.renderer.initTexture(entry.texture);
        this.planetaryLodTimingsLODGRP2.uploaded(
          (typeof performance!=='undefined'?performance.now():Date.now())-gpuStart);
        this.planetaryLodGpuReadyLODGRP1.push(entry);
      } catch {
        this.planetaryLodGroupLODGRP1.fail();
        this.releasePlanetaryLodGpuLODGRP1();
        this.cancelPlanetaryLodWorkerLODGRP1(true);
        this.debugPlanetaryLodLODGRP1('GPU upload failed; adaptive fallback');
      }
      this.wakePlanetaryLodFrameLODGRP1();
    }
    if (this.planetaryLodGroupLODGRP1.status.phase === 'READY' &&
        !this.planetaryLodGpuQueueLODGRP1.length &&
        this.planetaryLodGpuReadyLODGRP1.length) {
      this.planetaryLodTimingsLODGRP2.gpuCompleted(
        typeof performance!=='undefined'?performance.now():Date.now());
      this.commitPlanetaryLodGroupLODGRP1();
    }
  }

  /** Idle workers survive completed groups. Busy workers are terminated when
   * cancelling obsolete work; a stale result can never overwrite a new group. */
  private ensurePlanetaryLodWorkerLODGRP1(): void {
    if (this.planetaryLodWorkerLODGRP1 || typeof Worker === 'undefined') return;
    try {
      const worker=new Worker(
        new URL('./system-scene-group-atlas-lodgrp1.worker.ts',import.meta.url),{type:'module'});
      this.planetaryLodWorkerLODGRP1=worker;
      worker.onmessage=(event:MessageEvent<{
        ok:boolean;result?:(LodgrpAtlasResultV1 & {cpuMs?:number});generation?:number;
        error?:string;
      }>)=>{
        if (event.currentTarget !== this.planetaryLodWorkerLODGRP1) return;
        this.planetaryLodBusyLODGRP1=false;
        const now=typeof performance!=='undefined'?performance.now():Date.now();
        const msg=event.data;
        if (msg.ok && msg.result && this.planetaryLodGroupLODGRP1.accept(msg.result)) {
          this.planetaryLodTimingsLODGRP2.generated(msg.result.cpuMs ?? 0,
            now-this.planetaryLodJobStartLODGRP2,now);
          // 38.9: reject an over-budget active atlas group before any further
          // GPU staging. Restore native materials and release staged maps.
          if (this.planetaryLodGroupLODGRP1.status.phase === 'BUDGET_LIMITED') {
            this.releasePlanetaryLodGpuLODGRP1();
            this.debugPlanetaryLodLODGRP1('actual CPU atlas budget; adaptive fallback');
            this.wakePlanetaryLodFrameLODGRP1();
            return;
          }
          // The GPU can start while this same worker generates the NEXT moon.
          this.stagePlanetaryLodGpuLODGRP1();
          if (this.planetaryLodGroupLODGRP1.status.phase === 'READY')
            this.planetaryLodTimingsLODGRP2.cpuCompleted(now);
          this.requestNextPlanetaryLodBodyLODGRP1();
          this.wakePlanetaryLodFrameLODGRP1();
        } else if (!msg.ok && msg.generation === this.planetaryLodGroupLODGRP1.status.generation) {
          this.planetaryLodGroupLODGRP1.fail();
          this.releasePlanetaryLodGpuLODGRP1();
          this.debugPlanetaryLodLODGRP1(`worker: ${msg.error ?? 'failure'}`);
          this.cancelPlanetaryLodWorkerLODGRP1(true);
        }
      };
      worker.onerror=(event)=>{
        if (event.currentTarget !== this.planetaryLodWorkerLODGRP1) return;
        this.planetaryLodBusyLODGRP1=false;
        this.planetaryLodGroupLODGRP1.fail();
        this.releasePlanetaryLodGpuLODGRP1();
        this.cancelPlanetaryLodWorkerLODGRP1(true);
        this.debugPlanetaryLodLODGRP1('worker unavailable; adaptive fallback');
      };
    } catch {
      this.planetaryLodWorkerLODGRP1=null;
    }
  }

  private requestNextPlanetaryLodBodyLODGRP1(): void {
    if (!this.planetaryLodGroupLODGRP1.preparing || this.planetaryLodBusyLODGRP1) return;
    const id=this.planetaryLodGroupLODGRP1.pendingIds[0];
    if (!id) return;
    const body=this.bodySnapshotById.get(id);
    let request:LodgrpAtlasRequestV1 | null=null;
    if (body?.kind === 'planet') {
      const binding=this.bodyLodBindings.get(id);
      if (!binding?.planetSystemIdentity || !(binding.mesh.material instanceof THREE.MeshStandardMaterial)) {
        this.planetaryLodGroupLODGRP1.fail();return;
      }
      const material=binding.mesh.material;
      const spin=this.spinningBodies.get(id);
      const cloud=spin?.children.find(child => child !== binding.mesh && child instanceof THREE.Mesh &&
        child.material instanceof THREE.MeshStandardMaterial && child.material.transparent);
      const cloudMap=cloud instanceof THREE.Mesh && cloud.material instanceof THREE.MeshStandardMaterial
        ? cloud.material.map : null;
      const source=(map:THREE.Texture|null):LodgrpSourceTextureV1 | undefined => {
        if (!(map instanceof THREE.DataTexture)) return undefined;
        const image=map.image as {width:number;height:number;data:Uint8Array};
        return image?.data instanceof Uint8Array
          ? {width:image.width,height:image.height,pixels:image.data} : undefined;
      };
      const originalMap=material.map;
      const genericSeed=systemScenePlanetTextureSeed({systemIdentity:binding.planetSystemIdentity,
        planetId:id,surfaceStyle:planetTextureSurfaceStyle(body)});
      const seed=body.giantAtmosphere === null ? genericSeed :
        originalMap instanceof THREE.DataTexture
          ? (originalMap.userData['genesisGiantAtmosphereSeedVISCATM1'] as number | undefined) ?? genericSeed
          : genericSeed;
      const solidSource=originalMap instanceof THREE.DataTexture
        ? (originalMap.userData['genesisSolidSurfaceSourceVISSURF1'] as SystemScenePlanetSurfaceTextureData | undefined) ?? null
        : null;
      const solidSeed=originalMap instanceof THREE.DataTexture
        ? (originalMap.userData['genesisSolidSurfaceSeedVISSURF1'] as number | undefined) ?? seed : seed;
      request={type:'planet',generation:this.planetaryLodGroupLODGRP1.status.generation,
        bodyId:id,seed,solidSeed,giantAtmosphere:body.giantAtmosphere,
        solidSource:solidSource?.surfaceClassMask ? solidSource : null,
        source:{albedo:source(material.map),roughness:source(material.roughnessMap),
          relief:source(material.bumpMap),emissive:source(material.emissiveMap),
          cloud:source(cloudMap)}};
    } else if (body?.kind === 'moon') {
      const source=this.lunarSurfaceFocusSourcesLUNSURF1.get(id);
      if (!source) {this.planetaryLodGroupLODGRP1.fail();return;}
      request={type:'moon',generation:this.planetaryLodGroupLODGRP1.status.generation,
        bodyId:id,presentation:source.presentation};
    }
    if (!request) {this.planetaryLodGroupLODGRP1.fail();return;}
    try {
      this.ensurePlanetaryLodWorkerLODGRP1();
      if (!this.planetaryLodWorkerLODGRP1) throw new Error('Worker unavailable');
      this.planetaryLodBusyLODGRP1=true;
      this.planetaryLodJobStartLODGRP2=
        typeof performance!=='undefined'?performance.now():Date.now();
      this.planetaryLodWorkerLODGRP1.postMessage(request);
    } catch {
      this.planetaryLodBusyLODGRP1=false;
      this.planetaryLodGroupLODGRP1.fail();
      this.cancelPlanetaryLodWorkerLODGRP1();
    }
  }

  private stagePlanetaryLodGpuLODGRP1(): void {
    for (const atlas of lodgrpUnstagedAtlasesV2(
      this.planetaryLodGroupLODGRP1.prepared,this.planetaryLodStagedIdsLODGRP2)) {
      for (const [role,pixels] of Object.entries(atlas.maps) as [LodgrpAtlasRoleV1,Uint8Array][]) {
        if (!(pixels instanceof Uint8Array)) continue;
        const width=atlas.type==='moon' || (atlas.solid &&
          role!=='cloud' && role!=='emissive') ? 1024 : atlas.width;
        const texture=createRgbaDataTexture(width,width/2,pixels,`GENESIS LODGRP.1 ${atlas.bodyId} ${role}`);
        if (role==='normal'||role==='roughness'||role==='relief') texture.colorSpace=THREE.NoColorSpace;
        if (atlas.solid && (role==='albedo'||role==='normal'||role==='roughness'||role==='relief'))
          prepareSolidSurfaceDataTextureVISSURF5c(texture,
            role==='albedo'?'COLOR':role==='normal'?'NORMAL':role==='roughness'?'ROUGHNESS':'RELIEF');
        if (atlas.type==='moon') texture.anisotropy=4;
        this.planetaryLodGpuQueueLODGRP1.push({id:atlas.bodyId,role,texture});
      }
      this.planetaryLodStagedIdsLODGRP2.add(atlas.bodyId);
    }
    if (this.planetaryLodGpuQueueLODGRP1.length)
      this.wakePlanetaryLodFrameLODGRP1();
  }

  private commitPlanetaryLodGroupLODGRP1(): void {
    const staged=this.planetaryLodGpuReadyLODGRP1;
    const mats:Array<(typeof this.planetaryLodInstalledLODGRP1)[number]>=[];
    // Resolve all destination materials before applying any map, to prevent a
    // partial group activation when the scene or layer changed meanwhile.
    for (const id of this.planetaryLodGroupLODGRP1.memberIds) {
      const body=this.bodySnapshotById.get(id);
      const surface=body?.kind==='planet' ? this.bodyLodBindings.get(id)?.mesh
        : this.lunarSurfaceFocusSourcesLUNSURF1.get(id)?.mesh;
      if (!(surface?.material instanceof THREE.MeshStandardMaterial)) {
        this.planetaryLodGroupLODGRP1.fail();
        this.releasePlanetaryLodGpuLODGRP1();return;
      }
      const material=surface.material;
      const cloud=body?.kind==='planet' ? this.spinningBodies.get(id)?.children.find(child =>
        child !== surface && child instanceof THREE.Mesh &&
        child.material instanceof THREE.MeshStandardMaterial && child.material.transparent) : null;
      const cloudMaterial=cloud instanceof THREE.Mesh && cloud.material instanceof THREE.MeshStandardMaterial
        ? cloud.material : null;
      mats.push({material,originalMap:material.map,originalRoughness:material.roughnessMap,
        originalBump:material.bumpMap,originalNormal:material.normalMap,
        originalEmissive:material.emissiveMap,originalNormalScale:material.normalScale.clone(),
        originalRoughnessValue:material.roughness,cloudMaterial,originalCloud:cloudMaterial?.map ?? null});
    }
    const ids=this.planetaryLodGroupLODGRP1.memberIds;
    if (ids.some(id => !staged.some(x => x.id===id && x.role==='albedo'))) {
      this.planetaryLodGroupLODGRP1.fail();this.releasePlanetaryLodGpuLODGRP1();return;
    }
    // Record originals BEFORE the first swap; any later failure can restore.
    this.planetaryLodInstalledLODGRP1=mats;
    for (let index=0;index<ids.length;index++) {
      const id=ids[index]!;
      const entry=mats[index]!;
      const map=(role:LodgrpAtlasRoleV1)=>staged.find(x=>x.id===id&&x.role===role)?.texture ?? null;
      const main=map('albedo');
      if (!main) {this.planetaryLodGroupLODGRP1.fail();this.releasePlanetaryLodGpuLODGRP1();return;}
      entry.material.map=main;
      if (map('roughness')) entry.material.roughnessMap=map('roughness');
      if (map('relief')) entry.material.bumpMap=map('relief');
      if (map('normal')) {
        entry.material.normalMap=map('normal');
        if (this.bodySnapshotById.get(id)?.kind==='moon') entry.material.normalScale.set(.9,.9);
        else configureSolidSurfaceNormalDetailVISSURF5c(entry.material,map('normal'),map('relief'));
      }
      if (map('emissive')) entry.material.emissiveMap=map('emissive');
      if (entry.cloudMaterial && map('cloud')) {
        entry.cloudMaterial.map=map('cloud');entry.cloudMaterial.needsUpdate=true;
      }
      if (this.bodySnapshotById.get(id)?.kind==='moon') entry.material.roughness=1;
      entry.material.needsUpdate=true;
    }
    this.planetaryLodInstalledLODGRP1=mats;
    this.planetaryLodGroupLODGRP1.activate();
    this.planetaryLodTimingsLODGRP2.activated(
      typeof performance!=='undefined'?performance.now():Date.now());
    this.debugPlanetaryLodLODGRP1(`atomic HIGH after ${Math.round(
      (typeof performance!=='undefined'?performance.now():Date.now())-
        this.planetaryLodPreparationStartLODGRP1)} ms`);
  }

  private releasePlanetaryLodGpuLODGRP1(): void {
    this.releaseGasvisHighHF3();
    for (const entry of this.planetaryLodInstalledLODGRP1) {
      entry.material.map=entry.originalMap;
      entry.material.roughnessMap=entry.originalRoughness;
      entry.material.bumpMap=entry.originalBump;
      entry.material.normalMap=entry.originalNormal;
      entry.material.emissiveMap=entry.originalEmissive;
      entry.material.normalScale.copy(entry.originalNormalScale);
      entry.material.roughness=entry.originalRoughnessValue;
      entry.material.needsUpdate=true;
      if (entry.cloudMaterial) {
        entry.cloudMaterial.map=entry.originalCloud;
        entry.cloudMaterial.needsUpdate=true;
      }
    }
    this.planetaryLodInstalledLODGRP1=[];
    for (const entry of [...this.planetaryLodGpuQueueLODGRP1,
      ...this.planetaryLodGpuReadyLODGRP1]) entry.texture.dispose();
    this.planetaryLodGpuQueueLODGRP1=[];
    this.planetaryLodGpuReadyLODGRP1=[];
    this.planetaryLodStagedIdsLODGRP2.clear();
  }

  private cancelPlanetaryLodWorkerLODGRP1(force=false): void {
    // Reuse the module worker between successful groups; terminate only a
    // still-running obsolete job or on system disposal/reconstruction.
    if (lodgrpTerminateWorkerV2(this.planetaryLodBusyLODGRP1,force)) {
      this.planetaryLodWorkerLODGRP1?.terminate();
      this.planetaryLodWorkerLODGRP1=null;
    }
    this.planetaryLodBusyLODGRP1=false;
  }
  private resetPlanetaryLodGroupLODGRP1(clearCache:boolean): void {
    this.cancelPlanetaryLodWorkerLODGRP1(clearCache);
    this.releasePlanetaryLodGpuLODGRP1();
    if (clearCache) this.planetaryLodGroupLODGRP1.reset();
    else this.planetaryLodGroupLODGRP1.leave();
    this.planetaryLodEntryStateLODGRP1='OUT';
    this.planetaryLodLastCheckLODGRP1=-Infinity;
  }
  private wakePlanetaryLodFrameLODGRP1():void {
    if (this.planetaryLodRequestFrameLODGRP1 || this.disposed || !this.pageVisible) return;
    this.planetaryLodRequestFrameLODGRP1=true;
    requestAnimationFrame(()=>{
      this.planetaryLodRequestFrameLODGRP1=false;
      if (!this.disposed && this.pageVisible) this.renderFrame();
    });
  }
  private debugPlanetaryLodLODGRP1(message:string):void {
    if (!this.planetaryLodDebugLODGRP1) return;
    const samples=[...this.planetaryLodFrameSamplesLODGRP1].sort((a,b)=>a-b);
    const avg=samples.length?samples.reduce((a,b)=>a+b,0)/samples.length:0;
    const percentile=(p:number)=>samples[Math.min(samples.length-1,
      Math.floor((samples.length-1)*p))]??0;
    console.info('[GENESIS LODGRP.2]',message,this.planetaryLodGroupLODGRP1.status,
      this.planetaryLodGroupLODGRP1.cacheStats,{
        fps:avg>0?Math.round(1000/avg):null,
        avgMs:Math.round(avg*10)/10,p95Ms:percentile(.95),p99Ms:percentile(.99),
        gpuTextures:this.renderer.info.memory.textures,
        gpuGeometries:this.renderer.info.memory.geometries,
        drawCalls:this.renderer.info.render.calls,
        phases:this.planetaryLodTimingsLODGRP2.snapshot(
          typeof performance!=='undefined'?performance.now():Date.now()),
      });
  }

  private updateBodyLod(): void {
    if (
      this.bodyLodBindings.size ===
        0 && this.lunarSurfaceFocusSourcesLUNSURF1.size === 0 &&
        this.minorBodyAtlasSources387x.size === 0
    ) {
      return;
    }

    this.scene.updateMatrixWorld(
      true,
    );
    this.camera.getWorldPosition(
      this.cameraWorldPosition,
    );
    this.updatePlanetaryLodGroupLODGRP1();
    const groupStatusLODGRP1 = this.planetaryLodGroupLODGRP1.status;
    const groupHoldsLodLODGRP1 = groupStatusLODGRP1.hostId !== null &&
      groupStatusLODGRP1.phase !== 'FAILED';
    // 38.9: the controller owns a stable membership Set. No new Set per frame.

    let closestPlanet: { id: string; projectedDiameter: number; binding: SystemSceneBodyLodBindingV1 } | null = null;

    for (
      const [bodyId, binding]
      of this.bodyLodBindings
    ) {
      if (
        !objectHierarchyVisible(
          binding.mesh,
        )
      ) {
        continue;
      }

      binding.mesh.getWorldPosition(
        this.lodWorldPosition,
      );

      const distance =
        Math.max(
          this.lodWorldPosition.distanceTo(
            this.cameraWorldPosition,
          ),
          binding.radiusScene * 1.05,
        );

      const effectiveRadius = binding.radiusScene * (
        binding.kind === 'moon' ? this.animatedBodies.get(bodyId)?.scale.x ?? 1 : 1
      );
      const projectedDiameter =
        systemSceneProjectedDiameterPixelsV1(
          effectiveRadius,
          distance,
          this.camera.fov,
          this.viewportHeightPixels,
        );

      const isGroupedLODGRP1 = groupHoldsLodLODGRP1 &&
        this.planetaryLodGroupLODGRP1.hasMember(bodyId);
      const nextLevel = isGroupedLODGRP1
        ? groupStatusLODGRP1.phase === 'HIGH' ? 'HIGH' :
          groupStatusLODGRP1.phase === 'BUDGET_LIMITED' ? 'MEDIUM' : binding.level
        : systemSceneBodyLodLevelV1(projectedDiameter,binding.level);

      if (binding.kind === 'planet' && binding.planetSystemIdentity !== undefined &&
          projectedDiameter >= 210 &&
          (closestPlanet === null || projectedDiameter > closestPlanet.projectedDiameter)) {
        // Do not spend GPU memory on a larger planet behind the camera.
        const projectedCenter = this.lodWorldPosition.project(this.camera);
        if (projectedCenter.z >= -1 && projectedCenter.z <= 1 &&
            Math.abs(projectedCenter.x) <= 1.3 && Math.abs(projectedCenter.y) <= 1.3) {
          closestPlanet = { id: bodyId, projectedDiameter, binding };
        }
      }

      if (
        nextLevel ===
          binding.level
      ) {
        continue;
      }

      binding.mesh.geometry =
        this.sphereGeometryPool.get(
          binding.kind,
          nextLevel,
        );
      binding.level =
        nextLevel;
    }

    // LUNSURF.1: a single lunar focus uses the same near-camera policy as
    // planets. Irregular moons participate without swapping their geometry.
    let closestMoonLUNSURF1: {id:string; projectedDiameter:number;
      mesh:THREE.Mesh; presentation:SystemSceneMoonPresentationV1} | null = null;
    for (const [id, source] of this.lunarSurfaceFocusSourcesLUNSURF1) {
      if (!objectHierarchyVisible(source.mesh)) continue;
      source.mesh.getWorldPosition(this.lodWorldPosition);
      const distance = Math.max(source.presentation.presentationRadiusScene * 1.05,
        this.lodWorldPosition.distanceTo(this.cameraWorldPosition));
      const projectedDiameter = systemSceneProjectedDiameterPixelsV1(
        source.presentation.presentationRadiusScene, distance,
        this.camera.fov, this.viewportHeightPixels);
      if (projectedDiameter < 210 ||
          (closestMoonLUNSURF1 !== null &&
            closestMoonLUNSURF1.projectedDiameter >= projectedDiameter)) continue;
      const center = this.lodWorldPosition.project(this.camera);
      if (center.z < -1 || center.z > 1 || Math.abs(center.x) > 1.3 ||
          Math.abs(center.y) > 1.3) continue;
      closestMoonLUNSURF1 = {id, projectedDiameter, ...source};
    }
    const moonPrevious = this.focusedLunarSurfaceLUNSURF1;
    const moonFocus = !groupHoldsLodLODGRP1 && closestMoonLUNSURF1 !== null &&
      shouldUseMoonDetailLUNSURF1(closestMoonLUNSURF1.projectedDiameter,
        closestMoonLUNSURF1.id,moonPrevious?.id ?? null,
        closestPlanet?.projectedDiameter ?? null)
      ? closestMoonLUNSURF1 : null;
    if (moonFocus?.id !== moonPrevious?.id) {
      this.releaseFocusedLunarSurfaceLUNSURF1();
      if (moonFocus !== null) this.installFocusedLunarSurfaceLUNSURF1(moonFocus);
    }

    // Avoid generating high definition for distant planets or every body of
    // a dense system. Hysteresis prevents changes at the zoom boundary.
    const previous = this.detailedPlanetTexture;
    const candidate = closestPlanet?.projectedDiameter !== undefined &&
      !groupHoldsLodLODGRP1 &&
      closestPlanet.projectedDiameter >= (previous?.id === closestPlanet.id ? 210 : 300)
      ? (moonFocus === null ? closestPlanet : null) : null;
    // VISCATM.1: the same focused gas giant gains a final 1024 atlas only
    // at very close zoom. Solid bodies and distant planets keep their budgets.
    const candidateBody = candidate === null ? null : this.bodySnapshotById.get(candidate.id);
    const detailWidth = candidateBody?.kind === 'planet' && candidateBody.giantAtmosphere !== null
      ? giantAtmosphereFocusWidthVISCATM1(candidate!.projectedDiameter,
          previous?.id === candidate!.id ? previous.detailWidth : null)
      : PLANET_TEXTURE_DETAIL_SIZES_V1.closeSystem.width;
    if (candidate?.id !== previous?.id ||
        (candidate !== null && previous !== null && previous.detailWidth !== detailWidth)) {
      this.releaseDetailedPlanetTexture();
      if (candidate !== null) this.installDetailedPlanetTexture(candidate.id, candidate.binding, detailWidth);
    }

    // VISCATM.1c: the fine unit sphere fixes faceted haze/shell silhouettes.
    // This is independent of atlas width and limited to the visible focused
    // giant; 40x28 baseline meshes remain unchanged for all other bodies.
    const focusedBodyVISCATM1c = closestPlanet === null
      ? null : this.bodySnapshotById.get(closestPlanet.id);
    const visibleGiant = focusedBodyVISCATM1c?.kind === 'planet' &&
      focusedBodyVISCATM1c.giantAtmosphere !== null;
    const groupGiant = groupHoldsLodLODGRP1 && groupStatusLODGRP1.phase === 'HIGH' &&
      this.planetaryLodGroupGiantLODGRP1(groupStatusLODGRP1.hostId!);
    const geometryFocus = visibleGiant && !groupGiant && giantAtmosphereFineShellRequiredVISCATM1c(
      closestPlanet!.projectedDiameter,
      this.focusedGiantAtmosphereVISCATM1c === closestPlanet!.id,
    ) ? closestPlanet!.id : groupGiant ? groupStatusLODGRP1.hostId : null;
    this.updateGiantAtmosphereFineGeometryVISCATM1c(geometryFocus);

    // HF3 is an overlay of the approved 256/512 LOD. In a prepared LODGRP
    // group it upgrades ONLY the visible host, never its moons or all bodies.
    const highCandidate = groupHoldsLodLODGRP1
      ? groupStatusLODGRP1.phase==='HIGH'&&closestPlanet?.id===groupStatusLODGRP1.hostId?closestPlanet:null
      : candidate;
    this.updateGasvisHighHF3(highCandidate);

    // 38.7x: the same microstructure atlas as the fiche for a single nearby
    // asteroid/comet/TNO/captured body. At distance the canonical light LOD
    // continues unchanged; no atlas is generated for unseen bodies.
    let closestMinor: {id: string; projectedDiameter: number} | null = null;
    for (const [id, source] of this.minorBodyAtlasSources387x) {
      if (!objectHierarchyVisible(source.group)) continue;
      source.group.getWorldPosition(this.lodWorldPosition);
      const distance = Math.max(source.radiusScene * 1.05,
        this.lodWorldPosition.distanceTo(this.cameraWorldPosition));
      const projectedDiameter = systemSceneProjectedDiameterPixelsV1(
        source.radiusScene, distance, this.camera.fov, this.viewportHeightPixels);
      if (!systemSceneMinorBodyNeedsAtlas387x(projectedDiameter,
            id === this.focusedMinorBodyAtlas387x?.id)) continue;
      const centre = this.lodWorldPosition.project(this.camera);
      if (centre.z < -1 || centre.z > 1 || Math.abs(centre.x) > 1.3 ||
          Math.abs(centre.y) > 1.3) continue;
      if (closestMinor === null || projectedDiameter > closestMinor.projectedDiameter) {
        closestMinor = {id, projectedDiameter};
      }
    }
    if (closestMinor?.id !== this.focusedMinorBodyAtlas387x?.id) {
      this.releaseFocusedMinorBodyAtlas387x();
      if (closestMinor !== null) this.installFocusedMinorBodyAtlas387x(closestMinor.id);
    }
  }

  private releaseGasvisHighHF3():void {
    this.gasvisHighHF3?.atlas.dispose();this.gasvisHighHF3=null;
  }

  private updateGasvisHighHF3(candidate:{id:string;projectedDiameter:number;binding:SystemSceneBodyLodBindingV1}|null):void {
    const body=candidate?this.bodySnapshotById.get(candidate.id):null;
    const material=candidate?.binding.mesh.material;
    if(!candidate||body?.kind!=='planet'||body.giantAtmosphere===null||!(material instanceof THREE.MeshStandardMaterial)){
      this.releaseGasvisHighHF3();return;
    }
    if(this.gasvisHighHF3?.id!==candidate.id)this.releaseGasvisHighHF3();
    const group=this.planetaryLodGroupLODGRP1;
    const budget=group.cacheStats;
    const remaining=group.isHigh?budget.activeBudget-budget.activeBytes:Infinity;
    // Reserve room for both CPU atlas layers; never expand a saturated group.
    const cap=remaining>=16*1024*1024?2048:remaining>=4*1024*1024?1024:0;
    if(!this.gasvisHighHF3){
      if(!gasvisHighWidthHF3(candidate.projectedDiameter,0,Math.min(cap,this.renderer.capabilities.maxTextureSize)))return;
      const detailed=this.detailedPlanetTexture;
      const grouped=this.planetaryLodInstalledLODGRP1.find(entry=>entry.material===material);
      // Resolve the original canonical seed, not the generic solid atlas seed.
      const source=detailed?.id===candidate.id?detailed.originalMap:grouped?.originalMap??material.map;
      const seed=gasvisCanonicalSeedHF3(source);
      if(seed===undefined)return;
      const cloud=detailed?.id===candidate.id?detailed.cloudMaterial:grouped?.cloudMaterial??
        gasvisCloudMaterialHF3(this.giantAtmosphereShellsVISCATM1c.get(candidate.id)?.map(shell=>shell.mesh)??[]);
      this.gasvisHighHF3={id:candidate.id,atlas:new GasvisProgressiveAtlasHF3(body.giantAtmosphere,seed,material,cloud,()=>this.wakePlanetaryLodFrameLODGRP1())};
    }
    this.gasvisHighHF3.atlas.update(candidate.projectedDiameter,this.renderer,cap);
  }

  private updateGiantAtmosphereFineGeometryVISCATM1c(id: string | null): void {
    const oldId = this.focusedGiantAtmosphereVISCATM1c;
    if (oldId !== null && oldId !== id) {
      const previous = this.bodyLodBindings.get(oldId);
      if (previous !== undefined) {
        previous.mesh.geometry = this.sphereGeometryPool.get(previous.kind, previous.level);
      }
      for (const shell of this.giantAtmosphereShellsVISCATM1c.get(oldId) ?? []) {
        shell.mesh.geometry = shell.originalGeometry;
        shell.mesh.scale.copy(shell.originalScale);
      }
      this.focusedGiantAtmosphereVISCATM1c = null;
    }
    if (id === null) return;
    const binding = this.bodyLodBindings.get(id);
    if (binding?.kind !== 'planet') return;
    if (this.focusedGiantAtmosphereVISCATM1c === id &&
        this.giantAtmosphereFineSphereVISCATM1c !== null &&
        binding.mesh.geometry === this.giantAtmosphereFineSphereVISCATM1c) {
      return; // Keep shader and geometry stable; avoid writes each frame.
    }
    if (this.giantAtmosphereFineSphereVISCATM1c === null) {
      const segments = GIANT_ATMOSPHERE_FINE_SEGMENTS_VISCATM1C;
      this.giantAtmosphereFineSphereVISCATM1c = new THREE.SphereGeometry(
        1, segments.widthSegments, segments.heightSegments,
      );
    }
    // The base mesh already has planet radius in its scale. The overlay
    // spheres have their radius baked in their legacy geometry instead.
    binding.mesh.geometry = this.giantAtmosphereFineSphereVISCATM1c;
    for (const shell of this.giantAtmosphereShellsVISCATM1c.get(id) ?? []) {
      shell.mesh.geometry = this.giantAtmosphereFineSphereVISCATM1c;
      shell.mesh.scale.copy(shell.originalScale).multiplyScalar(shell.radius);
    }
    this.focusedGiantAtmosphereVISCATM1c = id;
  }

  private releaseFocusedMinorBodyAtlas387x(): void {
    const previous = this.focusedMinorBodyAtlas387x;
    if (previous === null) return;
    for (const binding of previous.materials) {
      binding.material.map = binding.originalMap;
      binding.material.needsUpdate = true;
    }
    if (previous.detailedGeometry !== null) {
      const detail = previous.detailedGeometry;
      detail.mesh.geometry = detail.originalGeometry;
      detail.mesh.scale.copy(detail.originalScale);
      detail.temporaryGeometry.dispose();
    }
    previous.texture.dispose();
    this.focusedMinorBodyAtlas387x = null;
  }

  private installFocusedMinorBodyAtlas387x(id: string): void {
    const source = this.minorBodyAtlasSources387x.get(id);
    if (!source) return;
    const uniqueMaterials = [...new Set(source.surfaces.map(surface => surface.material))]
      .filter((material): material is THREE.MeshStandardMaterial =>
        material instanceof THREE.MeshStandardMaterial);
    if (uniqueMaterials.length === 0) return;
    const materials = uniqueMaterials.map(material => ({material, originalMap: material.map}));
    // TNO/CAP small-diameter renderers use a low-poly orbital silhouette;
    // at close range reuse the *fiche* geometry (radius 1) scaled to the
    // physical scene radius, without altering its identity or composition.
    let detailedGeometry: {
      mesh: THREE.Mesh; originalGeometry: THREE.BufferGeometry;
      originalScale: THREE.Vector3; temporaryGeometry: THREE.BufferGeometry;
    } | null = null;
    if (source.radiusScene < 0.12 && source.surfaces.length === 1) {
      const body = source.body;
      const detailed = source.kind === 'TNO' && body.tnoPresentation != null
        ? createSystemSceneTnoRenderableV1(1, body.tnoPresentation)
        : source.kind === 'CAPTURED' && body.capturedPresentation != null
          ? createSystemSceneCapturedRenderableV1(1, body.capturedPresentation) : null;
      if (detailed !== null) {
        const surface = source.surfaces[0]!;
        detailedGeometry = {
          mesh: surface, originalGeometry: surface.geometry,
          originalScale: surface.scale.clone(), temporaryGeometry: detailed.surface.geometry,
        };
        surface.geometry = detailed.surface.geometry;
        surface.scale.multiplyScalar(source.radiusScene);
        // The temporary material is not used: the existing material retains
        // precisely the source's reflectance and is restored on release.
        const temporaryMaterial = detailed.surface.material;
        if (temporaryMaterial instanceof THREE.Material) temporaryMaterial.dispose();
      }
    }
    try {
      const atlas = attachScientificMinorBodyAtlasVis3d2e(
        source.surfaces, source.kind, source.seedUint32);
      this.focusedMinorBodyAtlas387x = {id, texture: atlas, materials, detailedGeometry};
    } catch (error) {
      if (detailedGeometry !== null) {
        detailedGeometry.mesh.geometry = detailedGeometry.originalGeometry;
        detailedGeometry.mesh.scale.copy(detailedGeometry.originalScale);
        detailedGeometry.temporaryGeometry.dispose();
      }
      throw error;
    }
  }

  /** 38.6c3: suppress unphysical ambient/star reflections from colony
   * structures on the dark hemisphere. Use the SAME top-three multi-star
   * terminator as the moon/planet; never touch the lights of native cities.
   * Self-luminous status lamps are MeshBasicMaterial and remain unaffected. */
  private installColonialNaturalShading386c3(
    visual: Vida38InfrastructureVisual386,
    light: SystemScenePlanetLightBindingV1,
  ): void {
    visual.enableUrbanNightGpuHF4g?.((material,kind,radius)=>installSystemSceneUrbanNightHF4g(material,kind,radius,light));
    const installed=new Set<THREE.MeshStandardMaterial>();
    visual.group.traverse(object=>{
      if(object instanceof THREE.Mesh&&object.name==='HF4h-R2 physical bridges over water only'&&object.material instanceof THREE.MeshStandardMaterial){
        installSystemSceneDayNightMaterialV1(object.material,{...v2SmallBodyDayNightProfile(false),nightFloor01:0},light);
        return;
      }
      if (!(object instanceof THREE.InstancedMesh) ||
          object.userData['colonialVisual386c']!==true ||
          !(object.material instanceof THREE.MeshStandardMaterial)) return;
      const mat=object.material;
      if(installed.has(mat)) return;
      installed.add(mat);
      installSystemSceneDayNightMaterialV1(mat,v2SmallBodyDayNightProfile(false),light);
      // The regular shader uses each building face normal. That is not the
      // moon horizon: a side wall can face a star BEHIND the moon.
      installVida38ColonialRadialOcclusion386c4(mat,light,visual.colonialBodyCenterView386c4);
    });
  }

  /** T7t: utiliza los pivotes ya empleados por los edificios de cada
   * colonia. NO recupera los anillos antiguos de COLVIS.2: hacerlo suprimiría
   * los emisores nocturnos de T7r en este mismo renderizador. */
  private addColonySiteMarkersT7t(
    pivot:THREE.Group,visual:Vida38InfrastructureVisual386,
    radius:number,kind:'planet'|'moon',
  ):void{
    const anchors=visual.colonialSiteAnchorsT7t??[];
    if(!anchors.length)return;
    const materials=new Map<number,THREE.SpriteMaterial>();
    for(const anchor of anchors){
      let material=materials.get(anchor.markerHex);
      if(!material){
        material=new THREE.SpriteMaterial({
          map:this.selectionRingTexture,color:anchor.markerHex,
          transparent:true,opacity:.96,toneMapped:false,
          depthTest:true,depthWrite:false,
        });
        materials.set(anchor.markerHex,material);
        this.frameDisposables.push(material);
      }
      const marker=new THREE.Sprite(material);
      marker.name='T7t confirmed colonial site marker (optional, no physical geometry)';
      // Los pivotes HIGH están en las coordenadas locales de spinPivot,
      // incluso si el LOD alto no se está dibujando actualmente.
      marker.position.copy(anchor.site.position).multiplyScalar(1.003);
      marker.visible=false;
      marker.renderOrder=93;
      // Un indicador informativo no debe interceptar la selección del cuerpo.
      marker.raycast=()=>{};
      pivot.add(marker);
      this.colonySiteMarkerBindingsT7t.push({
        marker,anchor:anchor.site,body:visual.group,kind,radius,
      });
    }
  }

  /** T7t: el anillo solo aparece en el hemisferio visible y cuando el globo
   * ya tiene tamaño en pantalla suficiente para distinguir asentamientos. */
  private updateColonySiteMarkersT7t():void{
    if(!this.colonySiteMarkerBindingsT7t.length)return;
    if(!this.layerVisibility.colonies){
      for(const {marker} of this.colonySiteMarkerBindingsT7t)marker.visible=false;
      return;
    }
    this.scene.updateMatrixWorld(true);
    this.camera.updateMatrixWorld(true);
    this.camera.getWorldPosition(this.colonySiteCameraT7t);
    for(const binding of this.colonySiteMarkerBindingsT7t){
      const {marker,anchor,body,kind,radius}=binding;
      const bodyLayer=kind==='planet'?this.layerVisibility.planets:this.layerVisibility.moons;
      if(!bodyLayer){marker.visible=false;continue;}
      body.getWorldPosition(this.colonySiteCenterT7t);
      anchor.getWorldPosition(this.colonySiteWorldT7t);
      this.colonySiteNormalT7t.subVectors(this.colonySiteWorldT7t,this.colonySiteCenterT7t).normalize();
      this.colonySiteToCameraT7t.subVectors(this.colonySiteCameraT7t,this.colonySiteWorldT7t);
      const distanceToSite=this.colonySiteToCameraT7t.length();
      const facing=distanceToSite>0
        ?this.colonySiteNormalT7t.dot(this.colonySiteToCameraT7t)/distanceToSite:-1;
      const bodyDistance=Math.max(radius*1.05,
        this.colonySiteCameraT7t.distanceTo(this.colonySiteCenterT7t));
      const bodyPixels=systemSceneProjectedDiameterPixelsV1(
        radius,bodyDistance,this.camera.fov,this.viewportHeightPixels);
      const presentation=systemSceneColonySiteMarkerPresentationT7t(
        true,bodyLayer,bodyPixels,facing);
      marker.visible=presentation.visible;
      if(!marker.visible)continue;
      const diameter=systemSceneColonySiteMarkerWorldDiameterT7t(
        presentation.diameterPixels,distanceToSite,this.camera.fov,
        this.viewportHeightPixels,radius);
      marker.scale.set(diameter,diameter,1);
    }
  }

  /** T7n: marca VERDE opcional del cuerpo anfitrión completo.
   * Sprite reutiliza el atlas de selección, sin instanciar círculos por colonia. */
  private addColonyBodyMarkerT7n(
    pivot:THREE.Group,radius:number,kind:'planet'|'moon',
  ):void{
    const diameter=systemSceneColonyBodyRingDiameterT7n(radius);
    if(!(diameter>0))return;
    const material=new THREE.SpriteMaterial({
      map:this.selectionRingTexture,color:0x33ff7a,transparent:true,opacity:.96,
      toneMapped:false,depthTest:false,depthWrite:false,
    });
    const marker=new THREE.Sprite(material);
    marker.name='T7n confirmed colonized body marker (optional green ring)';
    marker.scale.set(diameter,diameter,1);
    marker.renderOrder=95;
    marker.visible=false;
    pivot.add(marker);
    this.colonyBodyMarkerBindingsT7n.push({marker,kind});
    this.frameDisposables.push(material);
  }

  private updateColonialNightLighting386c3(): void {
    for(const {bodyId,visual} of this.infrastructureVisualBindings386) {
      const light=this.bodyLightBindings.get(bodyId);
      if(!light) continue;
      const eclipse=light.eclipseORBVIS1R8;
      const weights=new THREE.Vector3();
      visual.updateColonialNightLighting386c3(
        light.lightDirectionsView,light.lightWeightsView,this.camera.matrixWorldInverse,
        this.camera,this.viewportHeightPixels,eclipse?(point)=>eclipsePointWeightsR8(eclipse,point,light.lightWeightsView,weights):undefined);
    }
  }

  private updateInfrastructureLod386(): void {
    if (!this.infrastructureVisualBindings386.length) return;
    this.scene.updateMatrixWorld(true);
    this.camera.getWorldPosition(this.cameraWorldPosition);
    for (const {radius,visual} of this.infrastructureVisualBindings386) {
      visual.group.getWorldPosition(this.lodWorldPosition);
      const distance = Math.max(radius*1.05,
        this.lodWorldPosition.distanceTo(this.cameraWorldPosition));
      visual.updateProjectedDiameterPixels(systemSceneProjectedDiameterPixelsV1(
        radius,distance,this.camera.fov,this.viewportHeightPixels),this.viewportHeightPixels);
    }
  }

  private releaseFocusedLunarSurfaceLUNSURF1(): void {
    const current = this.focusedLunarSurfaceLUNSURF1;
    if (current === null) return;
    current.material.map = current.map;
    current.material.normalMap = current.normalMap;
    current.material.roughnessMap = current.roughnessMap;
    current.material.roughness = current.roughness;
    current.material.normalScale.copy(current.normalScale);
    current.material.needsUpdate = true;
    for (const texture of current.textures) texture.dispose();
    this.focusedLunarSurfaceLUNSURF1 = null;
  }

  private installFocusedLunarSurfaceLUNSURF1(source: {
    id: string;
    mesh: THREE.Mesh;
    presentation: SystemSceneMoonPresentationV1;
  }): void {
    if (!(source.mesh.material instanceof THREE.MeshPhysicalMaterial)) return;
    const material = source.mesh.material;
    // Only the visual D.3 projection is sampled at HD. No science or new
    // crater positions are generated: the original seed and body persist.
    const data = buildSystemSceneMoonTextureV1(source.presentation,
      {width:1024, height:512});
    if (data.normalRgba === null || data.roughnessRgba === null) return;
    const mk = (rgba:Uint8Array, name:string, color:boolean) => {
      const texture = createRgbaDataTexture(data.width,data.height,rgba,name);
      texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      texture.anisotropy = 4;
      return texture;
    };
    const albedo = mk(data.albedoRgba,'GENESIS LUNSURF.1 focus albedo',true);
    const normal = mk(data.normalRgba,'GENESIS LUNSURF.1 focus normal',false);
    const roughness = mk(data.roughnessRgba,'GENESIS LUNSURF.1 focus roughness',false);
    this.focusedLunarSurfaceLUNSURF1 = {
      id:source.id,material,map:material.map,normalMap:material.normalMap,
      roughnessMap:material.roughnessMap,roughness:material.roughness,
      normalScale:material.normalScale.clone(),textures:[albedo,normal,roughness],
    };
    material.map = albedo;
    material.normalMap = normal;
    material.normalScale.set(0.9,0.9);
    material.roughnessMap = roughness;
    material.roughness = 1;
    material.needsUpdate = true;
  }

  private releaseDetailedPlanetTexture(): void {
    this.releaseGasvisHighHF3();
    const previous = this.detailedPlanetTexture;
    if (previous === null) return;
    previous.material.map = previous.originalMap;
    previous.material.roughnessMap = previous.originalRoughness;
    previous.material.bumpMap = previous.originalBump;
    previous.material.normalMap = previous.originalNormal;
    previous.material.emissiveMap = previous.originalEmissive;
    previous.material.needsUpdate = true;
    if (previous.cloudMaterial !== null) {
      previous.cloudMaterial.map = previous.originalCloud;
      previous.cloudMaterial.needsUpdate = true;
    }
    for (const texture of previous.detailTextures) texture.dispose();
    this.detailedPlanetTexture = null;
  }

  private installDetailedPlanetTexture(
    id: string, binding: SystemSceneBodyLodBindingV1,
    detailWidth: number = PLANET_TEXTURE_DETAIL_SIZES_V1.closeSystem.width,
  ): void {
    const body = this.bodySnapshotById.get(id);
    if (body?.kind !== 'planet' || binding.planetSystemIdentity === undefined ||
        !(binding.mesh.material instanceof THREE.MeshStandardMaterial)) return;
    const material = binding.mesh.material;
    const originalMap = material.map;
    const originalRoughness = material.roughnessMap;
    const originalBump = material.bumpMap;
    const originalNormal = material.normalMap;
    const originalEmissive = material.emissiveMap;
    const spinPivot = this.spinningBodies.get(id);
    const cloudMesh = spinPivot?.children.find(child =>
      child !== binding.mesh && child instanceof THREE.Mesh &&
      child.material instanceof THREE.MeshStandardMaterial && child.material.transparent,
    );
    const cloudMaterial = cloudMesh instanceof THREE.Mesh &&
      cloudMesh.material instanceof THREE.MeshStandardMaterial
      ? cloudMesh.material : null;
    const originalCloud = cloudMaterial?.map ?? null;

    // Reuse the already computed D.4d atlas. No fresh physical projection,
    // planetary generation or high-cost semantic-mask classification on zoom.
    const genericSeed = systemScenePlanetTextureSeed({
      systemIdentity: binding.planetSystemIdentity,
      planetId: id,
      surfaceStyle: planetTextureSurfaceStyle(body),
    });
    const canonicalGiantSeed = originalMap instanceof THREE.DataTexture
      ? originalMap.userData['genesisGiantAtmosphereSeedVISCATM1'] as number | undefined
      : undefined;
    const seed = body.giantAtmosphere === null
      ? genericSeed
      : canonicalGiantSeed ?? genericSeed;
    const detailTextures: THREE.DataTexture[] = [];
    const solidSource = originalMap instanceof THREE.DataTexture
      ? originalMap.userData['genesisSolidSurfaceSourceVISSURF1'] as SystemScenePlanetSurfaceTextureData | undefined
      : undefined;
    // Reuse the existing classified D.4d atlas; never rebuild its semantic masks.
    const solidDetailSeed = originalMap instanceof THREE.DataTexture
      ? originalMap.userData['genesisSolidSurfaceSeedVISSURF1'] as number | undefined
      : undefined;
    const detailedSolid = solidSource?.surfaceClassMask && body.giantAtmosphere === null
      ? composeSolidPlanetMaterialsVISSURF5d(
          buildCoherentSolidPlanetSurfaceVISSURF5(solidSource,
            SOLID_PLANET_DETAIL_WIDTH_VISSURF2.closeSystem, solidDetailSeed ?? seed),
          solidDetailSeed ?? seed)
      : null;
    if (detailedSolid !== null) {
      calibrateSolidRoughnessForRendererVISSURF5c(detailedSolid.roughnessRgba, detailedSolid.classMask);
    }
    const refine = (old: THREE.Texture | null, kind: PlanetTextureRefinementKind): THREE.DataTexture | null => {
      if (!(old instanceof THREE.DataTexture)) return null;
      const image = old.image as { readonly width: number; readonly height: number; readonly data: Uint8Array };
      if (!(image.data instanceof Uint8Array) || image.width < 3 || image.height < 2) return null;
      const solidBytes = detailedSolid === null ? null
        : old === originalMap ? detailedSolid.rgba
          : old === originalRoughness ? detailedSolid.roughnessRgba
            : old === originalBump ? detailedSolid.reliefRgba : null;
      const width = solidBytes !== null
        ? SOLID_PLANET_DETAIL_WIDTH_VISSURF2.closeSystem
        : body.giantAtmosphere !== null && (kind === 'GAS' ||
            (kind === 'CLOUD' && old === originalCloud))
          ? detailWidth
          : PLANET_TEXTURE_DETAIL_SIZES_V1.closeSystem.width;
      const isGiantCloudDetail = body.giantAtmosphere !== null &&
        (kind === 'GAS' || (kind === 'CLOUD' && old === originalCloud));
      const pixels = solidBytes ?? (isGiantCloudDetail
        ? refineGiantAtmosphereMultiresVISCATM1(
            image.data, image.width, image.height, width, seed,
            body.giantAtmosphere!, kind === 'GAS' ? 'CLOUD_TOPS' : 'UPPER_HAZE',
          )
        : refinePlanetRgbaTextureV1(image.data, image.width, image.height, width, seed, kind));
      const refined = createRgbaDataTexture(width, width / 2,
        pixels,
        `GENESIS ${isGiantCloudDetail ? 'VISCATM.1' : solidBytes === null ? 'VIS-3D.1' : 'VISSURF.2'} ${kind} (zoom)`);
      if (kind === 'DATA') refined.colorSpace = THREE.NoColorSpace;
      if (solidBytes !== null) {
        prepareSolidSurfaceDataTextureVISSURF5c(refined,
          old === originalMap ? 'COLOR' : old === originalRoughness ? 'ROUGHNESS' : 'RELIEF');
      }
      detailTextures.push(refined);
      return refined;
    };
    const main = refine(originalMap, body.giantAtmosphere === null ? 'COLOR' : 'GAS');
    if (main === null) return;
    const roughness = refine(originalRoughness, 'DATA');
    const bump = refine(originalBump, 'DATA');
    const normal = detailedSolid?.normalRgba
      ? createRgbaDataTexture(SOLID_PLANET_DETAIL_WIDTH_VISSURF2.closeSystem,
          SOLID_PLANET_DETAIL_WIDTH_VISSURF2.closeSystem / 2, detailedSolid.normalRgba,
          'GENESIS VISSURF.5 coherent normals (zoom)')
      : null;
    if (normal !== null) {
      prepareSolidSurfaceDataTextureVISSURF5c(normal, 'NORMAL');
      detailTextures.push(normal);
    }
    const emissive = refine(originalEmissive, 'EMISSION');
    const cloud = refine(originalCloud, 'CLOUD');

    material.map = main;
    if (roughness !== null) material.roughnessMap = roughness;
    if (normal !== null) {
      configureSolidSurfaceNormalDetailVISSURF5c(material, normal, bump);
    } else if (bump !== null) {
      material.bumpMap = bump;
    }
    if (emissive !== null) material.emissiveMap = emissive;
    material.needsUpdate = true;
    if (cloudMaterial !== null && cloud !== null) {
      cloudMaterial.map = cloud;
      cloudMaterial.needsUpdate = true;
    }
    this.detailedPlanetTexture = {
      id, detailWidth, material, originalMap, originalRoughness, originalBump, originalNormal, originalEmissive,
      cloudMaterial, originalCloud, detailTextures,
    };
  }

  private updateArtificialSatelliteLighting():
    void {

    if (
      !this.layerVisibility.artificialSatellites ||
      this.artificialSatelliteBindings.length ===
        0
    ) {
      return;
    }

    this.scene.updateMatrixWorld(
      true,
    );
    this.camera.updateMatrixWorld(
      true,
    );
    this.camera.getWorldPosition(
      this.cameraWorldPosition,
    );

    for (
      const binding
      of this.artificialSatelliteBindings
    ) {
      const host = this.animatedBodies.get(
        binding.hostBodyId,
      );

      if (
        host ===
          undefined
      ) {
        continue;
      }

      host.getWorldPosition(
        this.artificialSatellitePlanetWorldPosition,
      );
      this.artificialSatelliteCameraDirection
        .subVectors(
          this.cameraWorldPosition,
          this.artificialSatellitePlanetWorldPosition,
        )
        .normalize();

      const physicalHost = this.orbvis1r7PhysicalByBody.get(binding.hostBodyId);
      const ringStellarSourcesVISCIV6g: { direction: THREE.Vector3; weight: number }[] = [];
      let weightedNight =
        0;
      let totalWeight =
        0;

      for (
        const star
        of this.currentSnapshot?.stars ??
          []
      ) {
        const physicalWeight = physicalHost?.find(source => source.starId === star.id)?.visualWeight;
        if (physicalHost ? !(physicalWeight && physicalWeight > 0) : (star.sourceLuminositySolar ?? 0) <= 0) {
          continue;
        }

        const starObject =
          this.animatedBodies.get(
            star.id,
          );

        if (
          starObject ===
            undefined
        ) {
          continue;
        }

        starObject.getWorldPosition(
          this.artificialSatelliteStarWorldPosition,
        );
        this.artificialSatelliteLightDirection
          .subVectors(
            this.artificialSatelliteStarWorldPosition,
            this.artificialSatellitePlanetWorldPosition,
          );
        const distanceSquared = Math.max(
          this.artificialSatelliteLightDirection.lengthSq(),
          1e-6,
        );
        this.artificialSatelliteLightDirection.normalize();
        const weight = physicalHost
          ? (physicalWeight ?? 0) * (this.stellarIlluminators389.get(star.id)?.scale ?? 1)
          : Math.max(star.sourceLuminositySolar ?? 0, 0.05) / distanceSquared;
        if (binding.ringVisualVISCIV6g) {
          ringStellarSourcesVISCIV6g.push({
            direction: this.artificialSatelliteLightDirection.clone(), weight,
          });
        }
        const viewDot =
          this.artificialSatelliteCameraDirection.dot(
            this.artificialSatelliteLightDirection,
          );
        const nightFactor = THREE.MathUtils.clamp(
          (-viewDot + 0.15) /
            1.15,
          0,
          1,
        );
        weightedNight +=
          nightFactor *
          weight;
        totalWeight +=
          weight;
      }

      const visibility =
        totalWeight <=
          0
          ? 0.34
          : 0.12 +
            0.88 *
            THREE.MathUtils.clamp(
              weightedNight /
                totalWeight,
              0,
              1,
            );

      const brightness =
        0.24 +
        0.76 * visibility;
      for (
        const materialBinding
        of binding.materials
      ) {
        // R7: albedo and intrinsic lamps must not change when the viewer turns.
        // Reflected metals use the per-host PBR directional binding instead.
        if (physicalHost || (binding.ringVisualVISCIV6g && hasOrbitalHullLightingHF2R2(binding.ringVisualVISCIV6g))) continue;
        const roleGain = materialBinding.role === 'panel'
          ? 0.78
          : materialBinding.role === 'accent'
            ? 1
            : 0.88;
        materialBinding.material.color.copy(
          materialBinding.baseColor,
        ).multiplyScalar(
          Math.max(
            0.22,
            brightness * roleGain,
          ),
        );
      }
      if (binding.orbitMaterial !== null) {
        binding.orbitMaterial.opacity =
          binding.baseLineOpacity01 *
          visibility;
      }
      if (binding.ringVisualVISCIV6g) {
        updateOrbitalRingNightLightsVISCIV6g(
          binding.ringVisualVISCIV6g, ringStellarSourcesVISCIV6g,
          hasOrbitalHullLightingHF2R2(binding.ringVisualVISCIV6g),
        );
      }
    }
  }

  /** Stable projection callback for the VISCORB blend (38.9). */
  private readonly projectLocalMotion389 = (
    contributions: readonly SystemSceneMotionContributionSnapshot[],
    day: number,
    scale: SystemSceneScaleSnapshot,
  ): THREE.Vector3 => this.positionFromContributions(contributions, day, scale);

  /** Local scientific scene only: a tracked natural moon of a solid host.
   * Do not substitute render distances for unresolved physical ephemerides. */
  private lunarvisStellarScopeHF2(): {weight:number;moonAu:readonly [number,number,number];
    lunarDistanceAu:number;cameraMoonDistance:number}|null {
    const snapshot=this.currentSnapshot;
    if(!this.orbvis2Context||!snapshot||!this.trackedBodyId)return null;
    const moon=this.bodySnapshotById.get(this.trackedBodyId);
    if(moon?.kind!=='moon'||!this.isBodySnapshotVisible(moon))return null;
    const host=this.bodySnapshotById.get(moon.hostPlanetId);
    if(host?.kind!=='planet'||lunarvisSolidHostRadius(host.surfaceStyle,host.giantAtmosphere,
      host.physicalRadiusEarthCOLVIS1)===undefined)return null;
    const moonObject=this.animatedBodies.get(moon.id),hostObject=this.animatedBodies.get(host.id);
    if(!moonObject||!hostObject)return null;
    moonObject.getWorldPosition(this.lunarvisMoonPositionHF2);
    hostObject.getWorldPosition(this.lunarvisHostPositionHF2);
    const cameraMoonDistance=this.lunarvisMoonPositionHF2.distanceTo(this.stellarOpticsCameraORBVIS1R3);
    const weight=lunarvisLocalStellarWeightHF2(cameraMoonDistance,
      this.lunarvisMoonPositionHF2.distanceTo(this.lunarvisHostPositionHF2));
    if(weight<=0||!moon.motionContributions.length||
      !moon.motionContributions.every(part=>this.motionById.has(part.motionId))||
      !host.motionContributions.every(part=>this.motionById.has(part.motionId)))return null;
    const moonAu=v2PhysicalPositionAu(moon.motionContributions,snapshot.motions,this.lightingSimulationDay);
    const hostAu=v2PhysicalPositionAu(host.motionContributions,snapshot.motions,this.lightingSimulationDay);
    const lunarDistanceAu=Math.hypot(moonAu[0]-hostAu[0],moonAu[1]-hostAu[1],moonAu[2]-hostAu[2]);
    return lunarDistanceAu>0&&Number.isFinite(lunarDistanceAu)?{weight,moonAu,lunarDistanceAu,cameraMoonDistance}:null;
  }

  /** Camera-dependent presentation of existing STARVIS sprites and the
   * ordinary-star photosphere only. Never scale the parent group (light,
   * Dyson geometry, picking and eclipse radius use the original group). */
  private updateStellarOpticsORBVIS1R3(): void {
    if (!this.stellarOpticsEnabledORBVIS1R3 || this.stellarOpticsORBVIS1R3.length === 0) return;
    this.camera.updateMatrixWorld(true);
    this.camera.getWorldPosition(this.stellarOpticsCameraORBVIS1R3);
    const localScopeHF2=this.lunarvisStellarScopeHF2();
    for (const binding of this.stellarOpticsORBVIS1R3) {
      binding.group.getWorldPosition(this.stellarOpticsDirectionORBVIS1R3);
      this.stellarOpticsViewORBVIS1R3.copy(this.stellarOpticsDirectionORBVIS1R3)
        .applyMatrix4(this.camera.matrixWorldInverse);
      this.stellarOpticsDirectionORBVIS1R3.sub(this.stellarOpticsCameraORBVIS1R3);
      const distance = this.stellarOpticsDirectionORBVIS1R3.length();
      const depth = -this.stellarOpticsViewORBVIS1R3.z;
      const radius = binding.star.radiusScene;
      let discScaleHF2=1,pointFloorScaleHF2=1;
      const snapshot=this.currentSnapshot;
      if(localScopeHF2&&snapshot&&binding.photosphere&&binding.star.sourceRadiusSolar!==undefined&&
        binding.star.motionContributions.every(part=>this.motionById.has(part.motionId))){
        const native=v2PhysicalPositionAu(binding.star.motionContributions,snapshot.motions,this.lightingSimulationDay);
        const moon=localScopeHF2.moonAu;
        const scale=lunarvisStellarScaleHF2(localScopeHF2.weight,
          Math.hypot(native[0]-moon[0],native[1]-moon[1],native[2]-moon[2]),
          localScopeHF2.lunarDistanceAu,binding.star.sourceRadiusSolar,distance,radius,localScopeHF2.cameraMoonDistance);
        discScaleHF2=scale.discScale;pointFloorScaleHF2=scale.pointFloorScale;
      }
      // Always start from the immutable snapshot radius, including on exit.
      // No previous-frame multiplication: paused frames cannot oscillate.
      binding.photosphere?.scale.setScalar(radius*discScaleHF2);
      const visualRadiusHF2=radius*discScaleHF2;
      const units = depth > this.camera.near && depth < this.camera.far
        ? stellarSceneUnitsPerPixelORBVIS1R3(depth,this.camera.projectionMatrix.elements[5]!,this.viewportHeightPixels)
        : 0;
      const referenceWeightHF2=units>0?stellarPointWeightORBVIS1R3(2*radius/units):0;
      const weight = units > 0 ? stellarPointWeightORBVIS1R3(2*visualRadiusHF2/units) : 0;
      const energy = stellarPointEnergyORBVIS1R3(binding.star.sourceLuminositySolar,
        distance,binding.star.starvisFamily,binding.tier);
      let transmission = 1;
      // A conservative screen bound includes all four texture extents (40px
      // maximum point-mode floor). Offscreen stars do not need a body scan.
      let opticalDiameter = 40*units;
      for (const layer of binding.layers) opticalDiameter = Math.max(opticalDiameter,layer.baseDiameter*discScaleHF2);
      const halfExtent = opticalDiameter*.5;
      const mayReachViewport = units > 0 &&
        Math.abs(this.stellarOpticsViewORBVIS1R3.x) <= depth/this.camera.projectionMatrix.elements[0]!+halfExtent &&
        Math.abs(this.stellarOpticsViewORBVIS1R3.y) <= depth/this.camera.projectionMatrix.elements[5]!+halfExtent;
      // Only actual resident sphere meshes, not invisible picking proxies or
      // orbital guides. Irregular objects and rings retain native GPU depth.
      if (mayReachViewport && distance > radius) {
        for (const [id,body] of this.bodyLodBindings) {
          if (id === binding.star.id || !objectHierarchyVisible(body.mesh)) continue;
          const snapshot = this.bodySnapshotById.get(id);
          if (!snapshot || !this.isBodySnapshotVisible(snapshot)) continue;
          const group = this.animatedBodies.get(id);
          if (!group) continue;
          body.mesh.getWorldPosition(this.stellarOpticsOccultorORBVIS1R3);
          this.stellarOpticsOccultorORBVIS1R3.sub(this.stellarOpticsCameraORBVIS1R3);
          // VISCORB can scale a moon's entire group; use the actual solid
          // radius, not the enlarged optical or selection envelope.
          group.getWorldScale(this.stellarOpticsScaleORBVIS1R3);
          const bodyRadius = body.radiusScene*Math.abs(this.stellarOpticsScaleORBVIS1R3.x);
          transmission = Math.min(transmission,stellarSphereTransmissionORBVIS1R3(
            this.stellarOpticsDirectionORBVIS1R3,distance,radius,
            this.stellarOpticsOccultorORBVIS1R3,bodyRadius));
          if (transmission === 0) break;
        }
      }
      for (const layer of binding.layers) {
        applyStellarOpticalLayerORBVIS1R3(layer,units,weight,energy,transmission,discScaleHF2,pointFloorScaleHF2,referenceWeightHF2);
      }
    }
  }

  private prepareLocalFrameHF5():void {
    this.viscorbLocalPresentation.update(
      this.lightingSimulationDay,
      typeof performance === 'undefined' ? 0 : performance.now(),
      this.projectLocalMotion389,
    );
  }

  private prepareTrafficFrameHF9(continuous:boolean,localPrepared=false,deferPresentation=false):void {
    // Input/resize/worker renders still prepare their own local pose. Animated
    // frames already did so before tracking, and must not blend it a second time.
    if(!localPrepared)this.prepareLocalFrameHF5();
    this.dysonTraffic?.update(this.trafficDay407(),this.camera,this.canvas.clientHeight,undefined,continuous,deferPresentation);
  }

  private renderFrame(trafficPrepared=false,continuousTraffic=false):
    void {

    if (
      this.disposed ||
      !this.pageVisible
    ) {
      return;
    }

    if (this.planetaryLodDebugLODGRP1) {
      const now=typeof performance!=='undefined'?performance.now():Date.now();
      if (this.planetaryLodLastFrameLODGRP1>0) {
        this.planetaryLodFrameSamplesLODGRP1.push(now-this.planetaryLodLastFrameLODGRP1);
        if (this.planetaryLodFrameSamplesLODGRP1.length>120)
          this.planetaryLodFrameSamplesLODGRP1.shift();
      }
      this.planetaryLodLastFrameLODGRP1=now;
    }
    if(!trafficPrepared)this.prepareTrafficFrameHF9(continuousTraffic);
    this.updateBodyLod();
    this.updateStellarOpticsORBVIS1R3();
    this.updateInfrastructureLod386();
    this.updateMinorBodyInstanceBatches();
    this.updateSelectionProxyBatch();
    if (this.viscorbLocalPresentation.hostId !== null) {
      for (const marker of this.orbitalRiskMarkers) {
        const object = this.animatedBodies.get(marker.targetBodyId);
        if (object) marker.sprite.position.copy(object.position);
      }
    }
    for (const blackHole of this.compactBlackHoleBillboards) {
      orientCompactBlackHoleToCamera(blackHole, this.camera);
    }
    // La distorsión se calcula según la cámara ACTUAL y el origen orbital.
    // Solo mueve estrellas de fondo que están detrás del horizonte aislado.
    if(this.currentSnapshot?.galaxySky4013&&this.backdropPoints4013){this.backdropRoot.updateWorldMatrix(true,false);this.backdropPoints4013.position.copy(this.backdropRoot.worldToLocal(this.camera.getWorldPosition(new THREE.Vector3())));}
    else this.backdropPoints4013?.position.set(0,0,0);
    this.galaxyShell4013?.update(this.camera,Math.min(this.camera.far*.85,110*this.backdropRoot.scale.x),1,null);
    this.backdropLensingSTARVIS2R5m?.update(
      this.camera, this.isolatedBlackHoleLensesSTARVIS2R5m,
    );
    this.updateBodyLightDirections();
    this.updateEclipsesORBVIS1R8();
    // Surface shadow uses the same up-to-date stellar directions/weights.
    for (const shadow of this.orbitalSurfaceShadowBindingsVISCIV6n) {
      shadow.update(this.camera, this.layerVisibility.artificialSatellites);
    }
    this.updateColonialNightLighting386c3();
    this.updateColonySiteMarkersT7t();
    this.updateArtificialSatelliteLighting();
    if (this.compactBlackHoleBodyOcclusion.length > 0) {
      // Camera and orbital motion can both reverse near/far order at any time.
      this.scene.updateMatrixWorld(true);
      this.camera.updateMatrixWorld(true);
      const blackHole = this.compactBlackHoleBillboards[0]!;
      for (const body of this.compactBlackHoleBodyOcclusion) {
        updateCompactBlackHoleBodyOcclusion(body, blackHole, this.camera);
      }
    }

    this
      .renderer
      .render(
        this.scene,
        this.camera,
      );
    this.updateLabelsORBVIS2();
    const selectedShip=this.selectedBodyId&&this.dysonTraffic?.readShip(this.selectedBodyId)?this.selectedBodyId:null;
    if(this.layerVisibility.artificialSatellites&&this.dysonShipMarkersEnabled)this.dysonTraffic?.drawMarkers(this.canvas,this.camera,selectedShip,true);
    else this.dysonTraffic?.clearMarkers();
  }

  private assertAlive():
    void {

    if (
      this.disposed
    ) {
      throw new Error(
        'SystemScene runtime has already been disposed.',
      );
    }
  }
}

interface SystemSceneBodyLodBindingV1 {
  readonly mesh: THREE.Mesh;
  readonly kind: SystemSceneBodyLodKindV1;
  readonly radiusScene: number;
  level: SystemSceneBodyLodLevelV1;
  readonly planetSystemIdentity?: string;
}

export interface SystemScenePlanetTextureResourceV1 {
  readonly giantAtmosphereTexture:
    SystemSceneGiantAtmosphereTextureData | null;
  readonly textureData:
    ReturnType<typeof buildSystemScenePlanetTextureV1> | null;
  readonly semanticSurface:
    SystemScenePlanetSurfaceTextureData | null;
  readonly surfaceTexture:
    THREE.DataTexture;
  readonly emissiveTexture:
    THREE.DataTexture | null;
  readonly volsurfThermalScaleHF3?:number;
  readonly nightLightsTexture:
    THREE.DataTexture | null;
  readonly urbanNightDisplayTextureHF4g?:THREE.DataTexture|null;
  readonly cloudTexture:
    THREE.DataTexture | null;
  readonly roughnessTexture:
    THREE.DataTexture | null;
  readonly reliefTexture:
    THREE.DataTexture | null;
  readonly normalTexture:
    THREE.DataTexture | null;
  readonly visualSeed:
    number;
  dispose(): void;
}

export interface SystemScenePlanetVisualSeedPackV1 {
  readonly planetTextureSeedUint32: number;
  readonly surfaceTextureSeedUint32: number;
  readonly giantAtmosphereTextureSeedUint32: number | null;
}

/** VIS-3D.2 — explicit equirectangular atlas dimensions for the detailed fiche.
 * SystemScene continues using its own adaptive numeric texture widths. */
export interface SystemScenePlanetTextureDimensionsV1 {
  readonly width: number;
  readonly height: number;
}

export interface PlanetAppearance {
  /** Optical presentation already used to render the orbital atmosphere.
   * Exposed read-only so the colonial sky cannot silently fall back to blue. */
  readonly presentationAtmosphereTintHex?: string|null;
  /** Read-only pointer to the *existing* canonical VISCIV.1c night atlas; 38.6a uses it
   * solely to align daytime structures. Never mutates or duplicates night lights. */
  readonly nightLightsTexture: THREE.DataTexture | null;
  readonly material:
    THREE.MeshStandardMaterial;

  readonly overlays:
    readonly THREE.Object3D[];

  readonly resources:
    readonly { dispose(): void }[];

  readonly lightBinding:
    SystemScenePlanetLightBindingV1;
}

/** Do not remove legacy optical roads when no confirmed reconstruction will
 * replace them. The canonical raster stays byte-identical in either case. */
function useSeparateUrbanRoadsHF4g(planet:SystemSceneBodySnapshot):boolean{
  if(planet.visualCivilizationTier!=='VERY_ADVANCED'||planet.surfaceStyle==='gaseous'||planet.surfaceEnvironment?.solidSurfaceAvailable!==true)return false;
  const native=(planet.visualInfrastructurePlans??[]).filter(p=>p.revision==='VIDA.38.6/physical-infrastructure/v1'&&p.provenance==='VIDA7_NATIVE_SETTLEMENT'&&p.locationStatus==='RECONSTRUCTED_NOT_OBSERVED'&&p.bodyStorageKey.endsWith(':PLANET:-')&&(p.tier==='ADVANCED'||p.tier==='VERY_ADVANCED'));
  return native.length>0&&native.every(p=>p.tier==='VERY_ADVANCED'&&p.bodyStorageKey===native[0]!.bodyStorageKey);
}

export function createSystemScenePlanetAppearanceV1(
  planet:
    SystemSceneBodySnapshot & {
      readonly visualVegetationProfile?: SystemScenePlanetVegetationProfileV1 | null;
      readonly visualCivilizationTier?: Vida7CivilizationTier | null;
    },

  systemIdentity:
    string,

  textureCache:
    SystemSceneBoundedResourceCacheV1<SystemScenePlanetTextureResourceV1> | null,

  visualSeeds:
    SystemScenePlanetVisualSeedPackV1 | null =
      null,
  /** Optical fill for bodies around compact hosts, not a physical heating term. */
  compactVisualFill: boolean | number = false,
  /** A physical stellar photosphere, never the shader's illustrative glow. */
  photosphereTemperatureKelvin: number | null = null,
  /** VIS-3D.2: inspected fiche can request 1024 × 512; normal scenes retain LOD. */
  textureDimensions: number | SystemScenePlanetTextureDimensionsV1 =
    PLANET_TEXTURE_DETAIL_SIZES_V1.distant.width,
  physicalDirectORBVIS1R7 = false,
  eclipsesORBVIS1R8 = false,
  retainColsurfAquaAtlas = false,
): PlanetAppearance {
  const textureWidth = typeof textureDimensions === 'number'
    ? textureDimensions
    : textureDimensions.width;
  if (typeof textureDimensions !== 'number' &&
      textureDimensions.height !== textureWidth / 2) {
    throw new RangeError('Planet preview atlas must be equirectangular (width = 2 × height).');
  }
  const compactFillStrength = typeof compactVisualFill === 'number'
    ? Math.max(0, Math.min(1, compactVisualFill))
    : compactVisualFill ? 0.20 : 0;
  const isCompactVisual = compactVisualFill !== false;

  const metroAuthorityHF6i=metroNightAuthorityHF6i(planet.visualInfrastructurePlans??[],planet.visualCivilizationTier);
  const textureLease =
    textureCache === null
      ? (() => {
          const resource =
            createSystemScenePlanetTextureResourceV1(
              planet,
              systemIdentity,
              visualSeeds,
              textureWidth,
              retainColsurfAquaAtlas,
            );
          let disposed = false;
          return Object.freeze({
            resource,
            cached: false,
            dispose: () => {
              if (disposed) {
                return;
              }
              disposed = true;
              resource.dispose();
            },
          });
        })()
      : textureCache.acquire(
          systemScenePlanetTextureCacheKeyVISCIV1b(systemIdentity, planet.id, textureWidth,
            planet.visualCivilizationTier, planet.visualVegetationProfile) +
            (planet.giantAtmosphere === null ? '' : `|VISCATM.${GIANT_ATMOSPHERE_DETAIL_VERSION_VISCATM1}|RINGVIS1`) +
            (useSeparateUrbanRoadsHF4g(planet)?'|HF4g-city-only':'') +
            (metroAuthorityHF6i===null?'':`|HF6i:${metroAuthorityHF6i}`),
          planet.giantAtmosphere === null
            ? (planet.visualCivilizationTier === null || planet.visualCivilizationTier === undefined
                ? 1280 * 1024
                : 3584 * 1024+(useSeparateUrbanRoadsHF4g(planet)?2048*1024:0)+(metroAuthorityHF6i!==null?2048*1024:0))
            : 512 * 1024,
          () => createSystemScenePlanetTextureResourceV1(
            planet,
            systemIdentity,
            visualSeeds,
            textureWidth,
          ),
        );

  const textureResource =
    textureLease.resource;
  const giantAtmosphereTexture =
    textureResource.giantAtmosphereTexture;
  const textureData =
    textureResource.textureData;
  const semanticSurface =
    textureResource.semanticSurface;
  const visualSeed =
    textureResource.visualSeed;

  const opticalSurface = planet.surfaceEnvironment;
  const composition = opticalSurface?.retainedGasComposition;
  const knownGases = composition !== undefined && composition.every(gas =>
    Object.values(AtmosphereGas).includes(gas.gas as AtmosphereGas));
  const opticalScience = opticalSurface?.solidSurfaceAvailable === true
    ? buildAtmosphereOpticalScienceV1({
        columnKind: 'SOLID_SURFACE',
        retainedGasComposition: composition === undefined || !knownGases
          ? null
          : composition.map(component => ({
          gas: component.gas as AtmosphereGas,
          moleFraction01: component.moleFraction01,
        })),
        retainedSurfacePressurePascal: opticalSurface.retainedSurfacePressurePascal,
        meanSurfaceTemperatureKelvin: opticalSurface.meanSurfaceTemperatureKelvin,
        surfaceGravityMetersPerSecondSquared:
          planet.opticalSurfaceGravityMetersPerSecondSquared ?? null,
        referenceBolometricFluxEarth:
          planet.opticalReferenceInsolationEarth ?? null,
        stellarEffectiveTemperatureKelvin: photosphereTemperatureKelvin,
      })
    : null;

  const atmosphereOptics =
    buildSystemSceneAtmosphereOpticsV1({
      opticalScience,
      baseColorHex:
        planet.colorHex,
      surfaceStyle:
        planetTextureSurfaceStyle(
          planet,
        ),
      surfaceEnvironment:
        planet.surfaceEnvironment ===
          null
          ? null
          : {
              solidSurfaceAvailable:
                planet.surfaceEnvironment
                  .solidSurfaceAvailable,
              retainedSurfacePressurePascal:
                planet.surfaceEnvironment
                  .retainedSurfacePressurePascal,
              retainedAtmosphericWaterVaporMoleFraction01:
                planet.surfaceEnvironment
                  .retainedAtmosphericWaterVaporMoleFraction01,
              presentationCloudCoverageFraction01:
                planet.surfaceEnvironment
                  .presentationCloudCoverageFraction01,
              surfaceIceCoverageFraction01:
                planet.surfaceEnvironment
                  .surfaceIceCoverageFraction01,
              retainedGasComposition:
                planet.surfaceEnvironment
                  .retainedGasComposition,
            },
      giantAtmosphere:
        planet.giantAtmosphere ===
          null
          ? null
          : {
              methaneMoleFraction01:
                planet.giantAtmosphere
                  .methaneMoleFraction01,
              waterVaporMoleFraction01:
                planet.giantAtmosphere
                  .waterVaporMoleFraction01,
              presentationMethaneBlueing01:
                planet.giantAtmosphere
                  .presentationMethaneBlueing01,
              presentationWarmChromophore01:
                planet.giantAtmosphere
                  .presentationWarmChromophore01,
              presentationPolarHaze01:
                planet.giantAtmosphere
                  .presentationPolarHaze01,
              presentationUpperHaze01:
                planet.giantAtmosphere
                  .presentationUpperHaze01,
            },
    });

  const lightBinding:
    SystemScenePlanetLightBindingV1 =
    Object.freeze({
      physicalDirectORBVIS1R7,
      eclipseORBVIS1R8: eclipsesORBVIS1R8 ? createEclipseBindingR8() : undefined,
      lightDirectionsView:
        [
          new THREE.Vector3(1, 0, 0),
          new THREE.Vector3(1, 0, 0),
          new THREE.Vector3(1, 0, 0),
        ] as const,
      lightWeightsView:
        new THREE.Vector3(1, 0, 0),
      lightColorsView: [
        new THREE.Color(1,1,1),new THREE.Color(1,1,1),new THREE.Color(1,1,1),
      ] as const,
      orbitalHomeDirectionsView: [
        new THREE.Vector3(1, 0, 0),
        new THREE.Vector3(1, 0, 0),
      ] as const,
      orbitalHomeFlagsView: new THREE.Vector2(0, 0),
    });

  const surfaceTexture =
    textureResource.surfaceTexture;

  const resources: Array<{ dispose(): void }> = [
    textureLease,
  ];

  const materialOptions: THREE.MeshStandardMaterialParameters = {
    color:
      0xffffff,
    map:
      surfaceTexture,
  };

  if (
    planet.giantAtmosphere !==
      null
  ) {
    materialOptions.roughness =
      clampValue(
        0.79 +
          0.14 *
            planet.giantAtmosphere
              .presentationUpperHaze01,
        0.76,
        0.95,
      );
    materialOptions.metalness =
      0;
  } else if (
    planet.surfaceEnvironment
      ?.solidSurfaceAvailable ===
      true
  ) {
    // Native Three.js per-pixel roughness/bump: water is glossy, ice has
    // fine relief, rock and regolith scatter more broadly. The field is purely
    // presentational and inherits the original fixed coverage masks.
    materialOptions.roughness = 1;
    if (textureResource.roughnessTexture !== null) {
      materialOptions.roughnessMap = textureResource.roughnessTexture;
    }
    if (textureResource.normalTexture !== null) {
      materialOptions.normalMap = textureResource.normalTexture;
      materialOptions.normalScale = new THREE.Vector2(0.98, 0.98);
    } else if (textureResource.reliefTexture !== null) {
      materialOptions.bumpMap = textureResource.reliefTexture;
      materialOptions.bumpScale = planet.radiusScene * 0.014;
    }
    materialOptions.metalness = 0.015;
  } else {
    switch (
      planet.surfaceStyle
    ) {
      case 'icy':
        materialOptions.roughness =
          0.34;
        materialOptions.metalness =
          0.01;
        break;

      case 'oceanic':
        materialOptions.roughness =
          0.56;
        materialOptions.metalness =
          0.02;
        break;

      case 'gaseous':
        materialOptions.roughness =
          0.78;
        materialOptions.metalness =
          0.01;
        break;

      default:
        materialOptions.roughness =
          0.86;
        materialOptions.metalness =
          0.03;
        break;
    }
  }

  if (
    semanticSurface
      ?.emissiveRgba !==
      null &&
    semanticSurface
      ?.emissiveRgba !==
      undefined
  ) {
      const emissiveTexture =
      textureResource.emissiveTexture;

    if (emissiveTexture !== null && textureResource.volsurfThermalScaleHF3 === undefined) {
      materialOptions.emissive =
        0xffffff;
      materialOptions.emissiveIntensity =
        0.45 +
        (
          planet.surfaceEnvironment
            ?.volcanismIndex01 ??
          0
        ) *
          0.9;
      materialOptions.emissiveMap =
        emissiveTexture;
    }
  }

  if (isCompactVisual) {
    // A bounded albedo-following visual fill, not endogenous planet emission.
    // Stronger reference irradiation raises legibility while the actual
    // PointLight + day/night shader preserve a directional day side.
    materialOptions.emissive = new THREE.Color(0xb7dfff);
    materialOptions.emissiveMap = surfaceTexture;
    materialOptions.emissiveIntensity = 0.12 + 0.32 * compactFillStrength;
  }

  const material =
    new THREE.MeshStandardMaterial(
      materialOptions,
    );

  if (
    planet.giantAtmosphere !==
      null
  ) {
    installSystemSceneGlslMaterialV1(
      material,
      buildSystemSceneGlslMaterialProfileV1({
        kind:
          'DEEP_ENVELOPE',
        giantJetSharpness01:
          planet.giantAtmosphere
            .presentationJetSharpness01,
        giantTurbulence01:
          planet.giantAtmosphere
            .presentationTurbulence01,
        giantMethaneBlueing01:
          planet.giantAtmosphere
            .presentationMethaneBlueing01,
        giantWarmChromophore01:
          planet.giantAtmosphere
            .presentationWarmChromophore01,
        giantPolarHaze01:
          planet.giantAtmosphere
            .presentationPolarHaze01,
        giantUpperHaze01:
          planet.giantAtmosphere
            .presentationUpperHaze01,
      }),
    );
  } else if (
    planet.surfaceEnvironment
      ?.solidSurfaceAvailable ===
      true
  ) {
    installSystemSceneGlslMaterialV1(
      material,
      buildSystemSceneGlslMaterialProfileV1({
        kind:
          'SOLID_SURFACE',
        liquidCoverageFraction01:
          planet.surfaceEnvironment
            .surfaceLiquidWaterCoverageFraction01 ??
          0,
        iceCoverageFraction01:
          planet.surfaceEnvironment
            .surfaceIceCoverageFraction01 ??
          0,
        desertCoverageFraction01:
          planet.surfaceEnvironment
            .presentationDesertCoverageFraction01 ??
          0,
        volcanismIndex01:
          planet.surfaceEnvironment
            .volcanismIndex01 ??
          0,
      }),
    );
  }

  installSystemSceneDayNightMaterialV1(
    material,
    isCompactVisual
      ? {
          ...buildSystemSceneDayNightMaterialProfileV1(atmosphereOptics),
          // Preserve a contrasting night side while making the planet visible.
          nightFloor01: 0.07 + 0.12 * compactFillStrength,
        }
      : {
          ...buildSystemSceneDayNightMaterialProfileV1(atmosphereOptics),
          stellarColorBlend01: stellarHostChromaMixSTARVIS2R4(planet.giantAtmosphere !== null),
          // DYSON.6-HF12: the non-illuminated hemisphere of ordinary planets
          // must remain truly dark (except for explicit night-lights handled by
          // the dedicated atlas). This avoids occasional albedo bleed-through
          // on the anti-stellar side that can make some bodies appear reddish
          // or partially lit when they should be fully in darkness.
          nightFloor01: 0,
        },
    lightBinding,
    textureResource.urbanNightDisplayTextureHF4g??textureResource.nightLightsTexture,
  );

  // Thermal emission must be composed AFTER the stellar night/eclipses mask.
  // The atlas is owned by textureLease, not the material or LOD group.
  if(textureResource.emissiveTexture!==null&&textureResource.volsurfThermalScaleHF3!==undefined){
    bindVolsurfOrbitalHF3(material,textureResource.emissiveTexture,textureResource.volsurfThermalScaleHF3);
  }

  // Diagnostic mode is opt-in only, never persisted. The default scene is unchanged.
  const surfaceRenderModeVISSURF5c = planet.surfaceEnvironment?.solidSurfaceAvailable === true
    ? readPlanetSurfaceRenderModeVISSURF5c()
    : 'COMPOSITE';
  installSolidSurfaceDebugShaderVISSURF5c(material, surfaceRenderModeVISSURF5c);

  const overlays: THREE.Object3D[] = [];
  const implicitDeepEnvelopeOptics = planet.giantAtmosphere !== null;

  // GASVIS.1-HF3-HF1: for non-rocky planets the visible atmosphere is already
  // encoded in the cloud-top texture itself. Keeping extra optical shells in
  // fiche and scientific scene produces an artificial halo around the body.
  const cloudLayer = implicitDeepEnvelopeOptics || !showPlanetOpticalLayerVISSURF5c(surfaceRenderModeVISSURF5c, 'CLOUDS') ? null :
    cloudLayerMeshOrNull(
      planet,
      semanticSurface,
      giantAtmosphereTexture,
      textureResource.cloudTexture,
      visualSeed,
      atmosphereOptics,
      lightBinding,
    );

  if (
    cloudLayer !==
    null
  ) {
    overlays.push(
      cloudLayer.mesh,
    );

    resources.push(
      cloudLayer.geometry,
      cloudLayer.material,
    );
  }

  const atmosphere = implicitDeepEnvelopeOptics || !showPlanetOpticalLayerVISSURF5c(surfaceRenderModeVISSURF5c, 'ATMOSPHERE') ? null :
    atmosphereLayerMeshOrNull(
      planet,
      atmosphereOptics,
      lightBinding,
      planet.giantAtmosphere !== null && textureWidth >= 512,
    );

  if (
    atmosphere !==
    null
  ) {
    overlays.push(
      atmosphere.mesh,
    );

    resources.push(
      atmosphere.geometry,
      atmosphere.material,
    );
  }

  return Object.freeze({
    material,
    presentationAtmosphereTintHex: atmosphereOptics.atmospherePresent
      ? atmosphereOptics.presentationDayTintHex : null,
    nightLightsTexture: textureResource.nightLightsTexture,
    overlays:
      Object.freeze(overlays),
    resources:
      Object.freeze(resources),
    lightBinding,
  });
}


function createSystemScenePlanetTextureResourceV1(
  planet:
    SystemSceneBodySnapshot & {
      readonly visualVegetationProfile?: SystemScenePlanetVegetationProfileV1 | null;
      readonly visualCivilizationTier?: Vida7CivilizationTier | null;
    },

  systemIdentity:
    string,

  visualSeeds:
    SystemScenePlanetVisualSeedPackV1 | null =
      null,
  textureWidth: number = PLANET_TEXTURE_DETAIL_SIZES_V1.distant.width,
  retainColsurfAquaAtlas = false,
): SystemScenePlanetTextureResourceV1 {

  const giantAtmosphereTexture =
    planet.giantAtmosphere ===
      null
      ? null
      : buildSystemSceneGiantAtmosphereTextureV1({
          systemIdentity,
          planetId: planet.id,
          atmosphere: planet.giantAtmosphere,
          visualSeedUint32:
            visualSeeds?.giantAtmosphereTextureSeedUint32 ??
            undefined,
        });

  const textureData =
    giantAtmosphereTexture ===
      null
      ? buildSystemScenePlanetTextureV1({
          systemIdentity,
          planetId: planet.id,
          surfaceStyle: planetTextureSurfaceStyle(planet),
          baseColorHex: planet.colorHex,
          visualSeedUint32:
            visualSeeds?.planetTextureSeedUint32,
        })
      : null;

  const semanticSurface =
    giantAtmosphereTexture !== null ||
    planet.surfaceEnvironment === null ||
    textureData === null
      ? null
      : buildSystemScenePlanetSurfaceTextureV1({
          systemIdentity,
          planetId: planet.id,
          baseTexture: textureData,
          surface: planet.surfaceEnvironment,
          vegetationProfile:
            planet.visualVegetationProfile ?? undefined,
          nightCivilizationTier:
            planet.visualCivilizationTier ?? null,
          visualSeedUint32:
            visualSeeds?.surfaceTextureSeedUint32,
        });

  const visualSeed =
    giantAtmosphereTexture?.seedUint32 ??
    textureData!.seedUint32;

  // VISSURF.2: generate subpixel geography in a shared UV domain, with
  // per-material coverage conserved and D.4d science/clouds unchanged.
  const detailedSolidSurface = semanticSurface?.surfaceClassMask && textureWidth > semanticSurface.width
    ? composeSolidPlanetMaterialsVISSURF5d(
        buildCoherentSolidPlanetSurfaceVISSURF5(semanticSurface, textureWidth,
          visualSeeds?.surfaceTextureSeedUint32 ??
            systemScenePlanetSurfaceTextureSeedV1(systemIdentity, planet.id)),
        visualSeeds?.surfaceTextureSeedUint32 ??
          systemScenePlanetSurfaceTextureSeedV1(systemIdentity, planet.id))
    : null;
  if (detailedSolidSurface !== null) {
    calibrateSolidRoughnessForRendererVISSURF5c(
      detailedSolidSurface.roughnessRgba, detailedSolidSurface.classMask);
  }
  // High resolution is a visual reconstruction of the frozen D.4d atlas.
  // The measured surface coverages and private biological records never change.
  const refine = (
    rgba: Uint8Array,
    width: number,
    height: number,
    kind: PlanetTextureRefinementKind,
  ): Uint8Array => textureWidth === width
    ? rgba
    : giantAtmosphereTexture !== null && kind === 'GAS'
      ? refineGiantAtmosphereMultiresVISCATM1(
          rgba, width, height, textureWidth, visualSeed,
          planet.giantAtmosphere!, 'CLOUD_TOPS',
        )
      : refinePlanetRgbaTextureV1(rgba, width, height, textureWidth, visualSeed, kind);
  const imageWidth = textureWidth;
  const imageHeight = textureWidth / 2;

  const riverNetwork395=semanticSurface?.surfaceClassMask&&semanticSurface.drainageElevation395&&planet.surfaceEnvironment
    ?buildRiverNetwork395({width:semanticSurface.width,height:semanticSurface.height,surfaceClassMask:semanticSurface.surfaceClassMask,elevation:semanticSurface.drainageElevation395},planet.surfaceEnvironment):null;
  const riverDisplayMask395=detailedSolidSurface?{width:detailedSolidSurface.width,height:detailedSolidSurface.height,mask:detailedSolidSurface.classMask}:semanticSurface?.surfaceClassMask?{width:semanticSurface.width,height:semanticSurface.height,mask:semanticSurface.surfaceClassMask}:null;
  const riverGroundRestore395:number[]=[];
  const surfaceTexture =
    giantAtmosphereTexture !== null
      ? createRgbaDataTexture(
          imageWidth,
          imageHeight,
          refine(giantAtmosphereTexture.albedoRgba, giantAtmosphereTexture.width, giantAtmosphereTexture.height, 'GAS'),
          `GENESIS cached deep-envelope cloud tops 25.11 v${giantAtmosphereTexture.version}`,
        )
      : createPlanetSurfaceTexture(
          {
            width: imageWidth,
            height: imageHeight,
            rgba: riverAlbedo395(detailedSolidSurface?.rgba ?? refine((semanticSurface ?? textureData!).rgba,
              (semanticSurface ?? textureData!).width,
              (semanticSurface ?? textureData!).height, 'COLOR'),imageWidth,imageHeight,riverNetwork395,
              (u,v)=>{
                const atlas=riverDisplayMask395;
                if(!atlas)return false;
                const kind=atlas.mask[Math.min(atlas.height-1,Math.floor(v*atlas.height))*atlas.width+Math.round(u*(atlas.width-1))];
                return kind===1||kind===2||kind===6;
              },riverGroundRestore395),
          },
          semanticSurface === null
            ? `GENESIS cached procedural planet albedo 25.11 v${textureData!.version}`
            : `GENESIS cached physical surface 25.11 v${semanticSurface.version}`,
        );

  // VISCATM.1: a zoomed SystemScene planet must reuse the exact canonical
  // cloud-top identity used by its fiche, not the generic rocky-planet seed.
  if (giantAtmosphereTexture !== null) {
    surfaceTexture.userData['genesisGiantAtmosphereSeedVISCATM1'] = visualSeed;
  }
  if (semanticSurface?.surfaceClassMask) {
    surfaceTexture.userData['genesisSolidSurfaceSourceVISSURF1'] = semanticSurface;
    if(riverNetwork395){surfaceTexture.userData['genesisRiverNetwork395']=riverNetwork395;
      surfaceTexture.userData['genesisRiverGroundRestore395']=Uint32Array.from(riverGroundRestore395);}
    if (detailedSolidSurface && (retainColsurfAquaAtlas || planet.visualInfrastructurePlans?.length)) {
      surfaceTexture.userData['genesisAqua1ClassAtlas'] = {
        width: detailedSolidSurface.width, height: detailedSolidSurface.height,
        mask: detailedSolidSurface.classMask,
      };
    }
    surfaceTexture.userData['genesisSolidSurfaceSeedVISSURF1'] =
      visualSeeds?.surfaceTextureSeedUint32 ??
        systemScenePlanetSurfaceTextureSeedV1(systemIdentity, planet.id);
  }

  // VOLSURF.1-HF3: reuse the existing emissive resource budget. The body
  // profile is identical to the one used by surface exploration; the atlas
  // is fixed at 256x128, even when the colour map is refined on zoom.
  const volcanicActivityHF3=planet.surfaceEnvironment?.volcanismIndex01??0;
  const thermalEligibleHF3=planet.giantAtmosphere===null&&
    planet.surfaceEnvironment?.solidSurfaceAvailable===true&&volcanicActivityHF3>.58&&
    !!semanticSurface?.surfaceClassMask;
  const volcanicProfileHF3=thermalEligibleHF3&&planet.physicalRadiusEarthCOLVIS1!==undefined
    ?canonicalSurfaceGeology396({planetId:planet.id,
      surfaceVisualVariantUint32:visualSeeds?.surfaceTextureSeedUint32??systemScenePlanetSurfaceTextureSeedV1(systemIdentity,planet.id),
      radiusEarth:planet.physicalRadiusEarthCOLVIS1,
      opticalSurfaceGravityMetersPerSecondSquared:planet.opticalSurfaceGravityMetersPerSecondSquared,
      surface:planet.surfaceEnvironment,giantAtmosphere:planet.giantAtmosphere,surfaceStyle:planet.surfaceStyle},undefined,surfaceTexture):null;
  const thermalSourceHF3=detailedSolidSurface?{flipY:surfaceTexture.flipY,userData:{...surfaceTexture.userData,
    genesisAqua1ClassAtlas:{width:detailedSolidSurface.width,height:detailedSolidSurface.height,mask:detailedSolidSurface.classMask}}}:surfaceTexture;
  const thermalAtlasHF3=volcanicProfileHF3?buildVolsurfOrbitalAtlasHF3(volcanicProfileHF3,thermalSourceHF3):null;
  const emissiveTexture = thermalAtlasHF3
    ?createRgbaDataTexture(thermalAtlasHF3.width,thermalAtlasHF3.height,thermalAtlasHF3.rgba,'GENESIS VOLSURF.1-HF3 thermal radiance')
    :volcanicProfileHF3||semanticSurface?.emissiveRgba==null
      ?null
      :createRgbaDataTexture(imageWidth,imageHeight,
        refine(semanticSurface.emissiveRgba,semanticSurface.width,semanticSurface.height,'EMISSION'),
        'GENESIS cached volcanism 25.11');
  if(thermalAtlasHF3&&emissiveTexture)emissiveTexture.colorSpace=THREE.NoColorSpace;
  // If a legacy visual fixture has no physical radius, preserve its original
  // emission map and intensity but still remove the erroneous night mask.
  const volsurfThermalScaleHF3=thermalAtlasHF3?VOLSURF_ORBITAL_RADIANCE_SCALE_HF3*1.35:
    thermalEligibleHF3&&emissiveTexture!==null?(.45+volcanicActivityHF3*.9):undefined;

  const canonicalNightLightsAtlas = planet.visualCivilizationTier &&
    semanticSurface?.nightLandMask &&
    planet.surfaceEnvironment?.solidSurfaceAvailable === true
    ? buildSystemScenePlanetNightLightsV1({
        landMask: semanticSurface.nightLandMask,
        maskWidth: semanticSurface.width,
        maskHeight: semanticSurface.height,
        width: PLANET_TEXTURE_DETAIL_SIZES_V1.scientificPreview.width,
        height: PLANET_TEXTURE_DETAIL_SIZES_V1.scientificPreview.height,
        seedUint32: visualSeeds?.surfaceTextureSeedUint32 ??
          systemScenePlanetSurfaceTextureSeedV1(systemIdentity, planet.id),
        tier: planet.visualCivilizationTier,
        separateUrbanRoadsHF4g:useSeparateUrbanRoadsHF4g(planet),
      })
    : null;

  const nightLightsTexture = canonicalNightLightsAtlas === null
    ? null
    : createRgbaDataTexture(
        canonicalNightLightsAtlas.width,
        canonicalNightLightsAtlas.height,
        // VISCIV.1c hotfix: the system scene must display the very same
        // deterministic city pattern as the planetary fiche. Keep the
        // canonical atlas instead of regenerating/downsampling another one.
        canonicalNightLightsAtlas.rgba,
        'GENESIS VISCIV.1c canonical civilization night lights',
      );

  // HF6i is only the optical display layer; the canonical atlas and its
  // city-only data still feed surface reconstruction and both road graphs.
  const metroDisplayHF6i=canonicalNightLightsAtlas
    ?buildMetroNightDisplayHF6i(planet.visualInfrastructurePlans??[],canonicalNightLightsAtlas,planet.visualCivilizationTier)
    :null;
  const displayRgbaHF6i=metroDisplayHF6i??canonicalNightLightsAtlas?.cityRgbaHF4g;
  const urbanNightDisplayTextureHF4g=canonicalNightLightsAtlas&&displayRgbaHF6i
    ?createRgbaDataTexture(canonicalNightLightsAtlas.width,canonicalNightLightsAtlas.height,displayRgbaHF6i,
      metroDisplayHF6i?'GENESIS HF6i metropolitan optical chroma':'GENESIS HF4g city lights without obsolete roads')
    :null;

  // HF6e: reuse the already allocated optical atlas; legacy road strokes are
  // not settlements. Keep the canonical texture and graph byte-for-byte.
  if(nightLightsTexture&&canonicalNightLightsAtlas?.cityRgbaHF4g)
    nightLightsTexture.userData['cityRgbaHF4g']=canonicalNightLightsAtlas.cityRgbaHF4g;

  // VISSURF.1: explicit cloud budget independent from new solid-surface detail.
  const cloudWidth = Math.min(textureWidth, PLANET_TEXTURE_DETAIL_SIZES_V1.scientificPreview.width);
  const refineCloud = (rgba: Uint8Array, width: number, height: number,
    kind: 'CLOUD' | 'WEATHER_CLOUD'): Uint8Array => cloudWidth === width
    ? rgba : giantAtmosphereTexture !== null && kind === 'CLOUD'
      ? refineGiantAtmosphereMultiresVISCATM1(
          rgba, width, height, cloudWidth, visualSeed,
          planet.giantAtmosphere!, 'UPPER_HAZE',
        )
      : refinePlanetRgbaTextureV1(rgba, width, height, cloudWidth, visualSeed, kind);
  const cloudTexture =
    semanticSurface?.cloudRgba !== null &&
    semanticSurface?.cloudRgba !== undefined
      ? createRgbaDataTexture(
          cloudWidth,
          cloudWidth / 2,
          refineCloud(semanticSurface.cloudRgba, semanticSurface.width, semanticSurface.height, 'WEATHER_CLOUD'),
          'GENESIS cached physical cloud projection 25.11',
        )
      : giantAtmosphereTexture?.upperHazeRgba !== null &&
        giantAtmosphereTexture?.upperHazeRgba !== undefined
        ? createRgbaDataTexture(
            cloudWidth,
            cloudWidth / 2,
            refineCloud(giantAtmosphereTexture.upperHazeRgba, giantAtmosphereTexture.width, giantAtmosphereTexture.height, 'CLOUD'),
            `GENESIS cached upper haze 25.11 v${giantAtmosphereTexture.version}`,
          )
        : null;

  const roughnessTexture = semanticSurface?.roughnessRgba
    ? createRgbaDataTexture(
        imageWidth, imageHeight,
        detailedSolidSurface?.roughnessRgba ??
          refine(semanticSurface.roughnessRgba, semanticSurface.width, semanticSurface.height, 'DATA'),
        'GENESIS D.4c visual surface roughness',
      )
    : null;
  const reliefTexture = semanticSurface?.reliefRgba
    ? createRgbaDataTexture(
        imageWidth, imageHeight,
        detailedSolidSurface?.reliefRgba ??
          refine(semanticSurface.reliefRgba, semanticSurface.width, semanticSurface.height, 'DATA'),
        'GENESIS D.4c visual microrelief',
      )
    : null;
  const normalTexture = detailedSolidSurface?.normalRgba
    ? createRgbaDataTexture(imageWidth, imageHeight, detailedSolidSurface.normalRgba,
        'GENESIS VISSURF.5 coherent surface normals')
    : null;
  // Distinct color/data color spaces and coherent filtering at grazing angles.
  // These settings apply only to solid surfaces; cloud textures are untouched.
  if (semanticSurface?.surfaceClassMask) {
    prepareSolidSurfaceDataTextureVISSURF5c(surfaceTexture, 'COLOR');
    prepareSolidSurfaceDataTextureVISSURF5c(roughnessTexture, 'ROUGHNESS');
    prepareSolidSurfaceDataTextureVISSURF5c(reliefTexture, 'RELIEF');
    prepareSolidSurfaceDataTextureVISSURF5c(normalTexture, 'NORMAL');
  } else {
    if (roughnessTexture !== null) roughnessTexture.colorSpace = THREE.NoColorSpace;
    if (reliefTexture !== null) reliefTexture.colorSpace = THREE.NoColorSpace;
    if (normalTexture !== null) normalTexture.colorSpace = THREE.NoColorSpace;
  }

  let disposed = false;
  return Object.freeze({
    giantAtmosphereTexture,
    textureData,
    semanticSurface,
    surfaceTexture,
    emissiveTexture,
    volsurfThermalScaleHF3,
    nightLightsTexture,
    urbanNightDisplayTextureHF4g,
    cloudTexture,
    roughnessTexture,
    reliefTexture,
    normalTexture,
    visualSeed,
    dispose: () => {
      if (disposed) {
        return;
      }
      disposed = true;
      surfaceTexture.dispose();
      emissiveTexture?.dispose();
      nightLightsTexture?.dispose();
      urbanNightDisplayTextureHF4g?.dispose();
      cloudTexture?.dispose();
      roughnessTexture?.dispose();
      reliefTexture?.dispose();
      normalTexture?.dispose();
    },
  });
}

function planetTextureSurfaceStyle(
  planet:
    SystemSceneBodySnapshot,
): SystemScenePlanetTextureSurfaceStyle {

  switch (
    planet.surfaceStyle
  ) {
    case 'rocky':
    case 'oceanic':
    case 'icy':
    case 'gaseous':
    case 'volcanic':
      return planet.surfaceStyle;

    case 'emissive':
      throw new RangeError(
        `Planet ${planet.id} cannot use the stellar emissive surface style.`,
      );
  }
}

interface RgbaTextureData {
  readonly width:
    number;

  readonly height:
    number;

  readonly rgba:
    Uint8Array;
}

function createPlanetSurfaceTexture(
  textureData:
    RgbaTextureData,

  name:
    string,
): THREE.DataTexture {

  return createRgbaDataTexture(
    textureData.width,
    textureData.height,
    textureData.rgba,
    name,
  );
}

function createRgbaDataTexture(
  width:
    number,

  height:
    number,

  rgba:
    Uint8Array,

  name:
    string,
): THREE.DataTexture {

  const texture =
    new THREE.DataTexture(
      rgba,
      width,
      height,
      THREE.RGBAFormat,
      THREE.UnsignedByteType,
    );

  texture.name =
    name;
  texture.colorSpace =
    THREE.SRGBColorSpace;
  texture.wrapS =
    THREE.RepeatWrapping;
  texture.wrapT =
    THREE.ClampToEdgeWrapping;
  texture.magFilter =
    THREE.LinearFilter;
  texture.minFilter =
    THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps =
    true;
  texture.flipY =
    true;
  texture.needsUpdate =
    true;

  return texture;
}

function cloudLayerMeshOrNull(
  planet:
    SystemSceneBodySnapshot,

  semanticSurface:
    SystemScenePlanetSurfaceTextureData | null,

  giantAtmosphereTexture:
    SystemSceneGiantAtmosphereTextureData | null,

  cachedCloudTexture:
    THREE.DataTexture | null,

  seed:
    number,

  atmosphereOptics:
    SystemSceneAtmosphereOpticsV1,

  lightBinding:
    SystemScenePlanetLightBindingV1,
): {
  readonly mesh:
    THREE.Mesh;

  readonly geometry:
    THREE.SphereGeometry;

  readonly material:
    THREE.MeshStandardMaterial;
} | null {

  if (
    semanticSurface !==
      null &&
    planet.surfaceEnvironment
      ?.solidSurfaceAvailable ===
      true
  ) {
    if (
      semanticSurface.cloudRgba ===
      null
    ) {
      return null;
    }

    const texture =
      cachedCloudTexture;

    if (texture === null) {
      return null;
    }

    const segments =
      systemSceneSphereSegments(
        'planet',
      );

    const geometry =
      new THREE.SphereGeometry(
        planet.radiusScene *
          1.024,
        segments.widthSegments,
        segments.heightSegments,
      );

    const material =
      new THREE.MeshStandardMaterial({
        color:
          0xffffff,
        map:
          texture,
        transparent:
          true,
        opacity:
          0.91,
        // VIS3D.2f: preserve the feathered cirrus alpha edge. The former
        // cutout threshold made faint vapor look like a hard-edged decal.
        alphaTest:
          0,
        depthWrite:
          false,
        roughness:
          0.96,
        metalness:
          0,
      });

    installSystemSceneDayNightMaterialV1(
      material,
      {
        ...buildSystemSceneDayNightMaterialProfileV1(
          atmosphereOptics,
        ),
        // Keep the night-side cloud deck fully unlit; any deliberate night
        // emission is handled elsewhere and should not come from a visual floor.
        nightFloor01: 0,
      },
      {...lightBinding, planetOpticalLayerHF2: true},
    );

    const mesh =
      new THREE.Mesh(
        geometry,
        material,
      );

    mesh.rotation.y =
      ((seed >>> 9) & 0xff) /
      255 *
      Math.PI *
      2;

    return Object.freeze({
      mesh,
      geometry,
      material,
    });
  }

  if (
    giantAtmosphereTexture ===
      null ||
    giantAtmosphereTexture.upperHazeRgba ===
      null
  ) {
    return null;
  }

  const texture =
    cachedCloudTexture;

  if (texture === null) {
    return null;
  }

  const giantCloudWidth = (cachedCloudTexture?.image as {width?: number} | undefined)?.width ?? 256;
  const segments = giantCloudWidth >= 512
    ? GIANT_ATMOSPHERE_FINE_SEGMENTS_VISCATM1C
    : systemSceneSphereSegments('planet');

  const geometry =
    new THREE.SphereGeometry(
      planet.radiusScene *
        1.018,
      segments.widthSegments,
      segments.heightSegments,
    );

  const material =
    new THREE.MeshStandardMaterial({
      color:
        0xffffff,
      map:
        texture,
      transparent:
        true,
      opacity:
        0.56, // VISCATM.1b: preserve cloud-top detail through upper haze
      // VISCATM.1c: preserve subpixel cloud-edge transparency instead of
      // hard alpha cutouts on individual triangles at the limb.
      alphaTest:
        0,
      depthWrite:
        false,
      roughness:
        0.98,
      metalness:
        0,
    });

  installSystemSceneDayNightMaterialV1(
    material,
    {
      ...buildSystemSceneDayNightMaterialProfileV1(atmosphereOptics),
      stellarColorBlend01: stellarHostChromaMixSTARVIS2R4(true),
      nightFloor01: 0,
    },
    {...lightBinding, planetOpticalLayerHF2: true},
  );

  const mesh =
    new THREE.Mesh(
      geometry,
      material,
    );

  mesh.rotation.y =
    ((seed >>> 9) & 0xff) /
    255 *
    Math.PI *
    2;

  return Object.freeze({
    mesh,
    geometry,
    material,
  });
}

function atmosphereLayerMeshOrNull(
  planet:
    SystemSceneBodySnapshot,

  optics:
    SystemSceneAtmosphereOpticsV1,

  lightBinding:
    SystemScenePlanetLightBindingV1,

  highDetailGiantVISCATM1c = false,
): {
  readonly mesh:
    THREE.Mesh;

  readonly geometry:
    THREE.SphereGeometry;

  readonly material:
    THREE.ShaderMaterial;
} | null {

  const material =
    createSystemSceneAtmosphereShellMaterialV1(
      optics,
      lightBinding,
    );

  if (
    material ===
      null
  ) {
    return null;
  }

  const segments = highDetailGiantVISCATM1c && optics.deepEnvelope
    ? GIANT_ATMOSPHERE_FINE_SEGMENTS_VISCATM1C
    : systemSceneSphereSegments('planet');

  const geometry =
    new THREE.SphereGeometry(
      planet.radiusScene *
        optics.presentationShellScale,
      segments.widthSegments,
      segments.heightSegments,
    );

  const mesh =
    new THREE.Mesh(
      geometry,
      material,
    );

  mesh.name =
    `${planet.label} atmosphere 25.6`;
  mesh.renderOrder =
    4;

  return Object.freeze({
    mesh,
    geometry,
    material,
  });
}


function insertTopPlanetLightContribution(
  topFluxes:
    [number, number, number] | number[],

  topDirections:
    readonly [
      THREE.Vector3,
      THREE.Vector3,
      THREE.Vector3,
    ],

  flux:
    number,

  direction:
    THREE.Vector3,
  topColors?: readonly [THREE.Color,THREE.Color,THREE.Color],
  color?: THREE.Color,
  topIdsHF2R5?: string[],
  sourceIdHF2R5?: string,
): void {

  if (
    !Number.isFinite(flux) ||
    flux <= 0
  ) {
    return;
  }

  for (
    let index =
      0;
    index < 3;
    index += 1
  ) {
    if (
      flux <=
      topFluxes[index]!
    ) {
      continue;
    }

    for (
      let shift =
        2;
      shift > index;
      shift -= 1
    ) {
      topFluxes[shift] =
        topFluxes[
          shift - 1
        ]!;
      topDirections[shift].copy(
        topDirections[
          shift - 1
        ],
      );
      if (topColors) topColors[shift].copy(topColors[shift-1]);
      if(topIdsHF2R5)topIdsHF2R5[shift]=topIdsHF2R5[shift-1]??'';
    }

    topFluxes[index] =
      flux;
    topDirections[index].copy(
      direction,
    );
    if (topColors && color) topColors[index].copy(color);
    if(topIdsHF2R5)topIdsHF2R5[index]=sourceIdHF2R5??'';
    return;
  }
}

function assignPlanetLightBindingView(
  binding:
    SystemScenePlanetLightBindingV1,

  topFluxes:
    readonly [number, number, number] | readonly number[],

  topDirections:
    readonly [
      THREE.Vector3,
      THREE.Vector3,
      THREE.Vector3,
    ],

  cameraMatrixWorldInverse:
    THREE.Matrix4,
): number {

  const compressed0 =
    Math.sqrt(
      Math.max(
        topFluxes[0] ?? 0,
        0,
      ),
    );
  const compressed1 =
    Math.sqrt(
      Math.max(
        topFluxes[1] ?? 0,
        0,
      ),
    );
  const compressed2 =
    Math.sqrt(
      Math.max(
        topFluxes[2] ?? 0,
        0,
      ),
    );

  const compressedSum =
    compressed0 +
    compressed1 +
    compressed2;

  if (
    compressedSum <=
    1e-9
  ) {
    return 0;
  }

  const weight0 =
    compressed0 /
    compressedSum;
  const weight1 =
    compressed1 /
    compressedSum;
  const weight2 =
    compressed2 /
    compressedSum;

  for (
    let index =
      0;
    index < 3;
    index += 1
  ) {
    binding.lightDirectionsView[index]
      .copy(
        topDirections[index],
      )
      .transformDirection(
        cameraMatrixWorldInverse,
      );
  }

  binding.lightWeightsView.set(
    weight0,
    weight1,
    weight2,
  );

  return compressedSum;
}

function clampValue(
  value:
    number,

  minimum:
    number,

  maximum:
    number,
): number {

  return Math.min(
    maximum,
    Math.max(
      minimum,
      value,
    ),
  );
}

function clamp01(
  value:
    number,
): number {

  return Math.min(
    1,
    Math.max(
      0,
      value,
    ),
  );
}

function createSelectionRingTexture():
  THREE.CanvasTexture {

  const size =
    256;

  const canvas =
    document.createElement(
      'canvas',
    );

  canvas.width =
    size;
  canvas.height =
    size;

  const context =
    canvas.getContext(
      '2d',
    );

  if (
    context ===
      null
  ) {
    throw new Error(
      'Unable to create system-scene selection texture.',
    );
  }

  const center =
    size /
    2;

  context.clearRect(
    0,
    0,
    size,
    size,
  );

  const glow =
    context.createRadialGradient(
      center,
      center,
      size *
        0.31,
      center,
      center,
      size *
        0.48,
    );

  glow.addColorStop(
    0,
    'rgba(255,255,255,0)',
  );
  glow.addColorStop(
    0.52,
    'rgba(255,255,255,0.04)',
  );
  glow.addColorStop(
    0.72,
    'rgba(255,255,255,0.72)',
  );
  glow.addColorStop(
    0.80,
    'rgba(255,255,255,0.98)',
  );
  glow.addColorStop(
    0.88,
    'rgba(255,255,255,0.28)',
  );
  glow.addColorStop(
    1,
    'rgba(255,255,255,0)',
  );

  context.fillStyle =
    glow;
  context.fillRect(
    0,
    0,
    size,
    size,
  );

  const texture =
    new THREE.CanvasTexture(
      canvas,
    );

  texture.colorSpace =
    THREE.SRGBColorSpace;
  texture.needsUpdate =
    true;

  return texture;
}

function rotateOrbitPoint(
  localX:
    number,

  localZ:
    number,

  rotationDegrees:
    number,

  inclinationDegrees:
    number,
): {
  readonly x:
    number;

  readonly y:
    number;

  readonly z:
    number;
} {

  const rotationRadians =
    rotationDegrees *
    Math.PI /
    180;

  const inclinationRadians =
    inclinationDegrees *
    Math.PI /
    180;

  const x1 =
    localX;

  const y1 =
    -localZ *
    Math.sin(
      inclinationRadians,
    );

  const z1 =
    localZ *
    Math.cos(
      inclinationRadians,
    );

  const cosRotation =
    Math.cos(
      rotationRadians,
    );

  const sinRotation =
    Math.sin(
      rotationRadians,
    );

  return Object.freeze({
    x:
      x1 *
        cosRotation -
      z1 *
        sinRotation,
    y:
      y1,
    z:
      x1 *
        sinRotation +
      z1 *
        cosRotation,
  });
}

function createBackdropStarField(
  root:
    THREE.Group,

  disposables:
    Array<{ dispose(): void }>,
): THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> {

  const positions =
    new Float32Array(
      GALAXY_STAR_COUNT4013 * 3,
    );

  for (
    let index = 0;
    index <
      GALAXY_STAR_COUNT4013;
    index += 1
  ) {
    const radius =
      78 +
      pseudoRandom(
        index,
        0,
      ) *
        54;

    const theta =
      pseudoRandom(
        index,
        1,
      ) *
      Math.PI *
      2;

    const phi =
      Math.acos(
        pseudoRandom(
          index,
          2,
        ) *
          2 -
          1,
      );

    const x =
      radius *
      Math.sin(
        phi,
      ) *
      Math.cos(
        theta,
      );

    const y =
      radius *
      Math.cos(
        phi,
      );

    const z =
      radius *
      Math.sin(
        phi,
      ) *
      Math.sin(
        theta,
      );

    positions[index * 3] =
      x;
    positions[index * 3 + 1] =
      y;
    positions[index * 3 + 2] =
      z;
  }

  const geometry =
    new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.BufferAttribute(
      positions,
      3,
    ),
  );

  const material =
    new THREE.PointsMaterial({
      color:
        0xaec9dc,
      size:
        0.55,
      sizeAttenuation:
        true,
      transparent:
        true,
      opacity:
        0.7,
      depthWrite:
        false,
    });

  const points =
    new THREE.Points(
      geometry,
      material,
    );

  points.name =
    'Backdrop stars';

  root.add(
    points,
  );

  disposables.push(
    geometry,
    material,
  );
  return points;
}



function pseudoRandom(
  index:
    number,

  salt:
    number,
): number {

  const x =
    Math.sin(
      index * 12.9898 +
      salt * 78.233,
    ) *
    43758.5453123;

  return x -
    Math.floor(
      x,
    );
}

function objectHierarchyVisible(
  object:
    THREE.Object3D,
): boolean {

  let current:
    THREE.Object3D | null =
    object;

  while (
    current !==
    null
  ) {
    if (
      !current.visible
    ) {
      return false;
    }

    current =
      current.parent;
  }

  return true;
}

function countDescendants(
  root:
    THREE.Object3D,
): number {

  let count =
    0;

  root.traverse(
    object => {
      if (
        object !==
        root
      ) {
        count += 1;
      }
    },
  );

  return count;
}

function disposeResources(
  resources:
    Array<{ dispose(): void }>,
): void {

  while (
    resources.length >
    0
  ) {
    resources
      .pop()
      ?.dispose();
  }
}
