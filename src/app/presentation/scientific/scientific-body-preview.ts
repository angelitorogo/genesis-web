import {auditPlanetSurfaceWaterPersistenceV3, type PlanetWaterPersistenceAuditStatus} from '../planet-detail/planet-surface-water-persistence-audit-v3';
import {stellarLightPresentationSTARVIS2R3} from '../system/system-scene-starvis2r3-contract';
import {stellarVisualIdentitySURF2,type StellarVisualIdentitySURF2} from '../system/system-scene-stellar-visual-surf2';
import {planetEnvironmentFacts396,moonEnvironmentFacts396,sceneSnowStarDirectionHF4} from '../environment/environment-facts-396';
import type {EnvironmentFacts396} from '../environment/regional-environment-396';
import { compactPreviewStellarSourcesORBVIS3 } from '../scientific-body-preview/compact-preview-stellar-light-orbvis3';
import type { Vida9BiologyRecord } from '../../domain/life/vida9-biology-exploration';
import { vida38InfrastructurePlansFromConfirmed386, type Vida38InfrastructurePlan386 } from '../infrastructure/vida38-infrastructure-plan-38-6';
import { resolveOrbitalHomeStarIdsVISCIV6d } from '../system/system-scene-civilization-host-light-visciv6d';
import { isCometActivityUnresolvedInSceneV1, systemSceneCometActivityVisualParityV1 } from '../system/system-scene-comet-activity-parity';
import { resolveSystemSceneAtmospherePhotosphereKelvinV4 } from '../system/system-scene-atmosphere-photosphere-v4';
import {
  type PlanetScientificResolvedTarget,
} from '../../simulation/planetary/planet-scientific-target-resolver';

import {
  MinorBodyScientificTargetKind,
  type MinorBodyScientificResolvedTarget,
} from '../../simulation/planetary/minor-body-scientific-target-resolver';

import {
  type MoonScientificResolvedTarget,
} from '../../simulation/planetary/moon-scientific-target-resolver';

import {
  type ArchiveDiscoveryDetailModel,
} from '../genesis-archive/archive-discovery-detail.facade';

import {
  type SystemSceneBodySpinSnapshot,
  type SystemSceneBodySnapshot,
  type SystemSceneMinorBodySnapshot,
  type SystemSceneMoonSnapshot,
  type SystemSceneSnapshot,
  SystemSceneSnapshotBuilder,
} from '../system/system-scene-snapshot';

import {
  type SystemScenePlanetSurfacePresentationSnapshot,
} from '../system/system-scene-planet-surface-presentation';

import {
  type SystemSceneGiantAtmospherePresentationSnapshot,
} from '../system/system-scene-giant-atmosphere-presentation';

import {
  systemScenePlanetTextureSeed,
} from '../system/system-scene-planet-texture';

import {
  systemScenePlanetSurfaceTextureSeedV1,
} from '../system/system-scene-planet-surface-texture';

import {
  systemSceneGiantAtmosphereTextureSeedV1,
} from '../system/system-scene-giant-atmosphere-texture';

import {
  type SystemSceneAsteroidCompositionRegime,
  type SystemSceneAsteroidMultiplicityRegime,
  type SystemSceneAsteroidPresentationV1,
  type SystemSceneAsteroidStructureRegime,
} from '../system/system-scene-asteroid-presentation';

import {
  systemSceneCometActivityAtDistanceV1,
  type SystemSceneCometActivityRegimeV1,
  type SystemSceneCometPeriodRegimeV1,
  type SystemSceneCometPresentationV1,
} from '../system/system-scene-comet-presentation';

export const ScientificBodyPreviewKind =
  Object.freeze({
    PLANET:
      'PLANET',
    MOON:
      'MOON',
    ASTEROID:
      'ASTEROID',
    COMET:
      'COMET',
    TRANS_NEPTUNIAN_OBJECT:
      'TRANS_NEPTUNIAN_OBJECT',
    CAPTURED_EXTRASOLAR_OBJECT:
      'CAPTURED_EXTRASOLAR_OBJECT',
  } as const);

export type ScientificBodyPreviewKind =
  typeof ScientificBodyPreviewKind[
    keyof typeof ScientificBodyPreviewKind
  ];

export const SCIENTIFIC_COMET_PREVIEW_RADIUS_SCENE =
  0.42;

export type ScientificPlanetSurfaceStyle =
  | 'rocky'
  | 'oceanic'
  | 'icy'
  | 'gaseous'
  | 'volcanic';

export interface ScientificPlanetRingPreviewVisual {
  readonly innerRadiusPlanetRadii:
    number;
  readonly outerRadiusPlanetRadii:
    number;
  readonly opticalDepth01:
    number;
  readonly iceFraction01:
    number;
  readonly dustFraction01:
    number;
  readonly bandCount:
    number;
  readonly gapCount:
    number;
  readonly visualVariantUint32:
    number;
  readonly presentationBaseColorHex:
    string;
  readonly presentationAccentColorHex:
    string;
}

export interface ScientificPlanetPreviewVisual {
  readonly waterDiagnostic415?: PlanetWaterPersistenceAuditStatus | 'PHASE_UNRESOLVED';
  readonly environmentFacts396?:EnvironmentFacts396;
  readonly snowEnvironmentHF4?:EnvironmentFacts396;
  readonly title:
    string;

  readonly planetId:
    string;

  readonly radiusEarth:
    number;

  readonly sourceRadiusScene:
    number;

  readonly baseColorHex:
    string;

  readonly surfaceStyle:
    ScientificPlanetSurfaceStyle;

  readonly spin:
    SystemSceneBodySpinSnapshot;

  readonly surface:
    SystemScenePlanetSurfacePresentationSnapshot | null;

  /** ATM-VIS.2: same physical atmospheric inputs as SystemScene. */
  readonly opticalSurfaceGravityMetersPerSecondSquared?: number | null;
  readonly opticalReferenceInsolationEarth?: number | null;
  readonly opticalPhotosphereTemperatureKelvin?: number | null;

  readonly giantAtmosphere:
    SystemSceneGiantAtmospherePresentationSnapshot | null;

  readonly ring:
    ScientificPlanetRingPreviewVisual | null;

  readonly equatorialScale:
    number;

  readonly polarScale:
    number;

  /** Exact SystemScene texture identity, renamed so no seed contract leaks. */
  readonly albedoVisualVariantUint32:
    number;

  readonly surfaceVisualVariantUint32:
    number;

  readonly giantAtmosphereVisualVariantUint32:
    number | null;

  /** VISBIO.1b preview-only vegetation profile for fiche rendering. */
  readonly vegetationProfile?:
    ScientificPlanetVegetationPreviewProfile | null;
  /** VISCIV.1: present only when native civilization is revealed by confirmed system. */
  readonly nightCivilizationTier?: 'PRIMITIVE' | 'ADVANCED' | 'VERY_ADVANCED' | null;
  readonly infrastructurePlans?: readonly Vida38InfrastructurePlan386[];
  /** VISSURF.6: stellar directions of the confirmed physical system, independent of VIDA. */
  readonly stellarLightSources?: readonly ScientificPlanetStarLightSourceV1[];
  /** @deprecated Historical preview fixtures; use stellarLightSources. */
  readonly civilizationStarSources?: readonly ScientificPlanetStarLightSourceV1[];
}

export interface ScientificPlanetStarLightSourceV1 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly weight01: number;
  /** VISCIV.6d: true only for the star(s) the inspected planet orbits. */
  readonly isOrbitalHost?: boolean;
  /** N1R1: native stellar visual identity, never a new astronomical observation. */
  readonly sourceStarId?: string;
  readonly sourceStarColorHex?: string;
  readonly sourceRadiusSolar?: number | null;
  readonly sourceLuminositySolar?: number | null;
  /** HF13: read-only optical identity from the scientific scene. */
  readonly sourceStarvisFamily?: SystemSceneBodySnapshot['starvisFamily'];
  readonly sourceStarvisGlareScale?: number;
  readonly sourceStarvisVisualSURF2?: StellarVisualIdentitySURF2;
  readonly sourceCompactKind?: SystemSceneBodySnapshot['compactHostKind'];
  /** Visual disk disclosed by SystemScene, not a physical emission channel. */
  readonly sourceAccretionDiskVisual417HF3?: boolean;
  readonly sourceCompactVisualIdentity417HF4?: string;
  /** ORBVIS.3: real source identity with inspection-only energy, not measured luminosity. */
  readonly presentationOnlyORBVIS3?: boolean;
  /** Mark the compact preview field even when all weights are zero. */
  readonly compactFieldORBVIS3?: boolean;
  readonly distanceAuHF14?: number;
  readonly angularRadiusRadians?: number;
  /** False only for the historical fixture without a luminous source. */
  readonly physicallyResolved?: boolean;
}

export interface ScientificPlanetVegetationPreviewProfile {
  readonly coverageFraction01:
    number;

  readonly lushness01:
    number;

  readonly floraSpeciesCount:
    number;

  readonly paletteHexes:
    readonly string[];

  readonly paletteEntries?:
    readonly ScientificPlanetVegetationPalettePreviewEntry[];
}

export interface ScientificPlanetVegetationPalettePreviewEntry {
  readonly hex:
    string;

  readonly weight01:
    number;
}

export interface ScientificMoonOrbitPreviewVisual {
  /** Physical phase-21.3 semi-major axis, expressed in host-planet radii. */
  readonly semiMajorAxisPlanetRadii:
    number;

  readonly eccentricity:
    number;

  readonly inclinationDegrees:
    number;

  /** Same deterministic presentation-node orientation used by SystemScene. */
  readonly rotationDegrees:
    number;

  readonly epochMeanAnomalyDegrees:
    number;

  readonly orbitalPeriodDays:
    number;

  readonly periapsisPlanetRadii:
    number;

  readonly apoapsisPlanetRadii:
    number;
}

export interface ScientificMoonPreviewVisual {
  /** Compact lunar geology is characterized independently of climate. The raw
   * scene appearance may contain optical fallback values, never physical facts. */
  readonly compactSurface417HF5?: Readonly<{temperatureScenarioK:number|null}>;
  /** 41.5: CT-0 interior authority for the inspected lunar fiche; not a visual input. */
  readonly subsurfaceOceanState415?: import('../../domain/planetary/moon-ocean-reality-32-f-2c').MoonSimulatedOceanState32F2c;
  readonly environmentFacts396?:EnvironmentFacts396;
  readonly snowEnvironmentHF4?:EnvironmentFacts396;
  /** VISCORB.1: stellar field independent of life/civilization knowledge. */
  readonly stellarLightSources?: readonly ScientificPlanetStarLightSourceV1[];

  readonly title:
    string;

  readonly moonOrdinal:
    number;

  readonly semiMajorAxisPlanetRadii:
    number;

  /** Safe local-orbit projection copied from the exact SystemScene motion. */
  readonly orbit:
    ScientificMoonOrbitPreviewVisual;

  readonly sourceRadiusScene:
    number;

  readonly spin:
    SystemSceneBodySpinSnapshot;

  readonly radiusEarth:
    number;

  readonly shapeClass:
    'MINOR_IRREGULAR' | 'REGULAR_SMALL' | 'MAJOR_PLANETARY';

  readonly surfaceStyle:
    'ROCKY' | 'ICY' | 'OCEANIC' | 'VOLCANIC' | 'MIXED';

  readonly presentationRadiusScene:
    number;

  readonly presentationIrregularity01:
    number;

  readonly presentationLiquidCoverage01:
    number;

  readonly presentationIceCoverage01:
    number;

  readonly presentationVolcanicCoverage01:
    number;

  readonly presentationCloudCoverage01:
    number;

  readonly presentationAtmospherePresent:
    boolean;

  readonly presentationAtmosphereStrength01:
    number;

  /** Full SystemScene appearance except for its internal seed field.
   * The renderer restores that field from visualVariantUint32 locally. */
  readonly infrastructurePlans?: readonly Vida38InfrastructurePlan386[];

  readonly sourceMoonPresentation?:
    Omit<import('../system/system-scene-moon-presentation').SystemSceneMoonPresentationV1, 'presentationSeedUint32'>;

  readonly presentationAtmosphereShellScale:
    number;

  readonly presentationBaseColorHex:
    string;

  readonly presentationAccentColorHex:
    string;

  readonly presentationAtmosphereColorHex:
    string;

  /** Exact SystemScene visual variant; never a domain seed. */
  readonly visualVariantUint32:
    number;
}

export interface ScientificAsteroidPreviewVisual {
  /** Scientific inputs (not procedural seeds) needed for exact SystemScene terrain parity. */
  readonly diameterKilometers?: number;
  readonly carbonaceousFraction01?: number;
  readonly silicateFraction01?: number;
  readonly metalFraction01?: number;
  readonly iceFraction01?: number;
  readonly porosityIndex01?: number;
  readonly geometricAlbedo01?: number;

  readonly version:
    1;

  readonly compositionRegime:
    SystemSceneAsteroidCompositionRegime;

  readonly structureRegime:
    SystemSceneAsteroidStructureRegime;

  readonly multiplicityRegime:
    SystemSceneAsteroidMultiplicityRegime;

  readonly visualVariantUint32:
    number;

  readonly presentationColorHex:
    string;

  readonly presentationRoughness01:
    number;

  readonly presentationMetalness01:
    number;

  readonly presentationIrregularity01:
    number;

  readonly presentationFacetContrast01:
    number;

  readonly presentationAxisScaleX:
    number;

  readonly presentationAxisScaleY:
    number;

  readonly presentationAxisScaleZ:
    number;

  readonly presentationOrientationXRadians:
    number;

  readonly presentationOrientationYRadians:
    number;

  readonly presentationOrientationZRadians:
    number;

  readonly presentationContactSecondaryRadiusScale01:
    number | null;

  readonly presentationDetachedSecondaryRadiusScale01:
    number | null;

  readonly presentationDetachedSeparation01:
    number | null;

  readonly presentationSeparationAdjusted:
    boolean;
}

export interface ScientificCometPreviewVisual {
  readonly version:
    1;

  readonly visualVariantUint32:
    number;

  readonly presentationNucleusColorHex:
    string;

  readonly presentationComaColorHex:
    string;

  readonly presentationDustTailColorHex:
    string;

  readonly presentationIonTailColorHex:
    string;

  readonly presentationNucleusRoughness01:
    number;

  readonly presentationNucleusAxisScaleX:
    number;

  readonly presentationNucleusAxisScaleY:
    number;

  readonly presentationNucleusAxisScaleZ:
    number;

  readonly presentationNucleusIrregularity01:
    number;
}

export interface ScientificCometActivityPreviewVisual {
  readonly activityRegime:
    SystemSceneCometActivityRegimeV1;

  readonly hasComa:
    boolean;

  readonly hasDustTail:
    boolean;

  readonly hasIonTail:
    boolean;

  readonly presentationComaRadiusScale:
    number;

  readonly presentationComaOpacity01:
    number;

  readonly presentationDustTailOpacity01:
    number;

  readonly presentationIonTailOpacity01:
    number;

  readonly presentationComaRadiusScene:
    number;

  readonly presentationDustTailLengthScene:
    number;

  readonly presentationDustTailWidthScene:
    number;

  readonly presentationIonTailLengthScene:
    number;

  readonly presentationIonTailWidthScene:
    number;
}

export interface ScientificTransNeptunianPreviewVisual {
  readonly title:
    string;

  readonly colorHex:
    string;

  readonly sourceRadiusScene:
    number;
  readonly presentation?:
    import('../system/system-scene-tno-presentation').SystemSceneTnoPresentationV1 |
    import('../system/system-scene-captured-presentation').SystemSceneCapturedPresentationV1;
}

export type ScientificBodyPreviewModel =
  | Readonly<{
      kind:
        typeof ScientificBodyPreviewKind.PLANET;
      accessibleLabel:
        string;
      primary:
        ScientificPlanetPreviewVisual;
      moons:
        readonly ScientificMoonPreviewVisual[];
      /** SystemScene epoch used as the deterministic starting instant of the local scientific view. */
      epochSimulationDay:
        number;
      /** SystemScene playback cadence reused only for readable body-spin presentation. */
      spinPlaybackDaysPerRealSecond:
        number;
    }>
  | Readonly<{
      kind:
        typeof ScientificBodyPreviewKind.MOON;
      accessibleLabel:
        string;
      primary:
        ScientificMoonPreviewVisual;
      hostPlanet:
        ScientificPlanetPreviewVisual | null;
      moons:
        readonly ScientificMoonPreviewVisual[];
      /** SystemScene epoch used as the deterministic starting instant of the local scientific view. */
      epochSimulationDay:
        number;
      /** SystemScene playback cadence reused only for readable body-spin presentation. */
      spinPlaybackDaysPerRealSecond:
        number;
    }>
  | Readonly<{
      kind:
        typeof ScientificBodyPreviewKind.ASTEROID;
      accessibleLabel:
        string;
      title:
        string;
      readonly stellarLightSourcesORBVIS3?: readonly ScientificPlanetStarLightSourceV1[];
      primary:
        ScientificAsteroidPreviewVisual;
    }>
  | Readonly<{
      kind:
        typeof ScientificBodyPreviewKind.COMET;
      accessibleLabel:
        string;
      title:
        string;
      readonly stellarLightSourcesORBVIS3?: readonly ScientificPlanetStarLightSourceV1[];
      primary:
        ScientificCometPreviewVisual;
      activity:
        ScientificCometActivityPreviewVisual;
    }>
  | Readonly<{
      kind:
        typeof ScientificBodyPreviewKind.TRANS_NEPTUNIAN_OBJECT |
        typeof ScientificBodyPreviewKind.CAPTURED_EXTRASOLAR_OBJECT;
      accessibleLabel:
        string;
      title:
        string;
      readonly stellarLightSourcesORBVIS3?: readonly ScientificPlanetStarLightSourceV1[];
      primary:
        ScientificTransNeptunianPreviewVisual;
    }>;

export interface ScientificBodyPreviewSceneResolver {
  build(
    systemModel: ArchiveDiscoveryDetailModel,
  ): SystemSceneSnapshot;
  /** Optional public identity bridge for snapshots whose visual IDs are not legacy ordinals. */
  planetBodyId?(systemModel: ArchiveDiscoveryDetailModel, bodyIndex: bigint): string;
}

export const DEFAULT_SCIENTIFIC_BODY_PREVIEW_SCENE_RESOLVER:
  ScientificBodyPreviewSceneResolver =
  Object.freeze({
    build(
      systemModel: ArchiveDiscoveryDetailModel,
    ): SystemSceneSnapshot {
      return SystemSceneSnapshotBuilder.build(
        systemModel,
      );
    },
  });

/**
 * Absolute visual-parity bridge for the scientific fiche renderer.
 *
 * Intrinsic appearance is copied from the same immutable SystemScene snapshot
 * used by the full system renderer. Only camera/framing/local orbital spacing
 * may differ. Raw seeds/procedural ids are stripped before the model reaches UI.
 */
export class ScientificBodyPreviewAssembler {

  private constructor() {}

  static planet(
    target:
      PlanetScientificResolvedTarget,

    scene:
      SystemSceneSnapshot,
    sourceBodyId?: string,
    vegetationProfile:
      ScientificPlanetVegetationPreviewProfile | null = null,
    nightCivilizationTier: 'PRIMITIVE' | 'ADVANCED' | 'VERY_ADVANCED' | null = null,
    confirmedBiology: Vida9BiologyRecord | null = null,
  ): ScientificBodyPreviewModel {

    const planetId = sourceBodyId ??
      `planet-${target.identity.planetOrdinal}`;

    const sourcePlanet =
      requiredPlanet(
        scene,
        planetId,
      );

    const planetInfrastructure = vida38InfrastructurePlansFromConfirmed386(confirmedBiology);
    const visual396=planetVisual(scene,sourcePlanet,target.detail.general.radiusEarth,vegetationProfile,nightCivilizationTier);
    const facts396=planetEnvironmentFacts396(target,visual396,confirmedBiology,scene.simulation.epochSimulationDay,scene.simulation.playbackDaysPerRealSecond);
    const waterDiagnostic415=planetWaterDiagnostic415(target);
    const primary = Object.freeze({
      ...visual396,
      ...(waterDiagnostic415?{waterDiagnostic415}:{}),
      ...(facts396?{environmentFacts396:facts396}:{}),
      ...(planetInfrastructure.length ? {infrastructurePlans:planetInfrastructure} : {}),
    });

    const semiMajorByOrdinal =
      new Map(
        target.detail.moons.relevantMoons.map(
          moon => [
            moon.moonOrdinal,
            moon.semiMajorAxisPlanetRadii,
          ] as const,
        ),
      );

    const oceanStateByOrdinal415 = new Map(target.detail.moons.relevantMoons.map(moon=>[moon.moonOrdinal,moon.oceanReality32F2c?.state] as const));
    const moons =
      Object.freeze(
        scene.moons
          .filter(
            moon =>
              moon.hostPlanetId ===
                planetId,
          )
          .map(
            moon =>
              moonVisual(
                scene,
                moon,
                semiMajorByOrdinal.get(
                  moonOrdinalFromSnapshot(
                    moon,
                  ),
                ) ??
                  1,
                oceanStateByOrdinal415.get(moonOrdinalFromSnapshot(moon)),
              ),
          )
          .sort(
            (left, right) =>
              left.moonOrdinal -
              right.moonOrdinal,
          ),
      );

    return Object.freeze({
      kind:
        ScientificBodyPreviewKind.PLANET,
      accessibleLabel:
        `${target.identity.designation}. Representación tridimensional con paridad visual SystemScene${moons.length > 0 ? ` y ${moons.length} luna${moons.length === 1 ? '' : 's'} relevante${moons.length === 1 ? '' : 's'} disponible${moons.length === 1 ? '' : 's'} como contexto opcional.` : '.'}`,
      primary,
      moons,
      epochSimulationDay:
        scene.simulation.epochSimulationDay,
      spinPlaybackDaysPerRealSecond:
        scene.simulation.playbackDaysPerRealSecond,
    });
  }

  static moon(
    target:
      MoonScientificResolvedTarget,

    hostPlanetTarget:
      PlanetScientificResolvedTarget | null,

    scene:
      SystemSceneSnapshot,
    sourceHostPlanetId?: string,
    confirmedBiology: Vida9BiologyRecord | null = null,
  ): ScientificBodyPreviewModel {

    const hostPlanetId = sourceHostPlanetId ??
      `planet-${target.identity.hostPlanetOrdinal}`;

    const sourceMoon =
      scene.moons.find(
        moon =>
          moon.hostPlanetId ===
            hostPlanetId &&
          moonOrdinalFromSnapshot(
            moon,
          ) ===
            target.identity.moonOrdinal,
      );

    if (
      sourceMoon ===
        undefined
    ) {
      throw new RangeError(
        'Scientific moon preview requires the exact SystemScene moon snapshot.',
      );
    }

    const moonInfrastructure = vida38InfrastructurePlansFromConfirmed386(confirmedBiology);
    const visual396 = Object.freeze({
      ...moonVisual(scene,sourceMoon,target.detail.orbit.semiMajorAxisPlanetRadii,target.detail.environment?.oceanReality32F2c?.state),
      stellarLightSources: compactPreviewStellarSourcesORBVIS3(scene, sourceMoon,
        new Set(scene.planets.find(planet => planet.id === hostPlanetId)?.orbitalHomeStarIds ?? [])) ??
        buildPreviewStellarLightSourcesVISSURF6(scene.stars, sourceMoon.position, new Set<string>()),
      ...(moonInfrastructure.length ? {infrastructurePlans:moonInfrastructure} : {}),
    });
    const hostAtEpoch396=scene.planets.find(p=>p.id===hostPlanetId);
    const moonTilt396=(visual396.spin.axialTiltDegrees??0)*Math.PI/180,moonSpin396=visual396.spin.epochPhaseDegrees*Math.PI/180;
    const hostDirection396=hostAtEpoch396?(()=>{
      const dx=hostAtEpoch396.position.x-sourceMoon.position.x,dy=hostAtEpoch396.position.y-sourceMoon.position.y,dz=hostAtEpoch396.position.z-sourceMoon.position.z;
      const x=dx*Math.cos(moonTilt396)+dy*Math.sin(moonTilt396),y=-dx*Math.sin(moonTilt396)+dy*Math.cos(moonTilt396);
      return [x*Math.cos(moonSpin396)-dz*Math.sin(moonSpin396),y,x*Math.sin(moonSpin396)+dz*Math.cos(moonSpin396)] as const;
    })():undefined;
    const facts396=moonEnvironmentFacts396(target,hostPlanetTarget,visual396,confirmedBiology,hostDirection396);
    const primary=Object.freeze({...visual396,...(facts396?{environmentFacts396:facts396}:{})});

    if (
      hostPlanetTarget ===
        null
    ) {
      return Object.freeze({
        kind:
          ScientificBodyPreviewKind.MOON,
        accessibleLabel:
          `${target.identity.designation}. Representación tridimensional con paridad visual SystemScene.`,
        primary,
        hostPlanet:
          null,
        moons:
          Object.freeze([
            primary,
          ]),
        epochSimulationDay:
          scene.simulation.epochSimulationDay,
        spinPlaybackDaysPerRealSecond:
          scene.simulation.playbackDaysPerRealSecond,
      });
    }

    const sourcePlanet =
      requiredPlanet(
        scene,
        hostPlanetId,
      );

    const hostWater415=planetWaterDiagnostic415(hostPlanetTarget);
    const hostPlanet=Object.freeze({
      ...planetVisual(scene,sourcePlanet,hostPlanetTarget.detail.general.radiusEarth),
      ...(hostWater415?{waterDiagnostic415:hostWater415}:{}),
    });

    const semiMajorByOrdinal =
      new Map(
        hostPlanetTarget.detail.moons.relevantMoons.map(
          moon => [
            moon.moonOrdinal,
            moon.semiMajorAxisPlanetRadii,
          ] as const,
        ),
      );

    const oceanStateByOrdinal415 = new Map(hostPlanetTarget.detail.moons.relevantMoons.map(moon=>[moon.moonOrdinal,moon.oceanReality32F2c?.state] as const));
    const moons =
      Object.freeze(
        scene.moons
          .filter(
            moon =>
              moon.hostPlanetId ===
                hostPlanetId,
          )
          .map(moon => moon.id === sourceMoon.id
            ? primary
            : moonVisual(scene,moon,semiMajorByOrdinal.get(moonOrdinalFromSnapshot(moon)) ?? 1,oceanStateByOrdinal415.get(moonOrdinalFromSnapshot(moon))))
          .sort(
            (left, right) =>
              left.moonOrdinal -
              right.moonOrdinal,
          ),
      );

    return Object.freeze({
      kind:
        ScientificBodyPreviewKind.MOON,
      accessibleLabel:
        `${target.identity.designation}. Representación tridimensional con paridad visual SystemScene. Puede activarse el planeta anfitrión y las demás lunas relevantes.`,
      primary,
      hostPlanet,
      moons,
      epochSimulationDay:
        scene.simulation.epochSimulationDay,
      spinPlaybackDaysPerRealSecond:
        scene.simulation.playbackDaysPerRealSecond,
    });
  }

  static minorBody(
    target:
      MinorBodyScientificResolvedTarget,

    proceduralId:
      string,

    scene:
      SystemSceneSnapshot,
  ): ScientificBodyPreviewModel {

    const source =
      requiredMinorBody(
        scene,
        target.detail.kind,
        proceduralId,
      );

    const compactSources = compactPreviewStellarSourcesORBVIS3(scene, source);
    const compactField = compactSources === undefined ? {} : {stellarLightSourcesORBVIS3: compactSources};
    if (
      target.detail.kind ===
        MinorBodyScientificTargetKind.ASTEROID
    ) {
      if (
        source.asteroidPresentation ===
          null
      ) {
        throw new RangeError(
          'Scientific asteroid preview requires the exact SystemScene asteroid presentation.',
        );
      }

      return Object.freeze({
        ...compactField,
        kind:
          ScientificBodyPreviewKind.ASTEROID,
        accessibleLabel:
          `${target.identity.designation}. Representación tridimensional con paridad visual SystemScene.`,
        title:
          target.identity.designation,
        primary:
          safeAsteroidVisual(
            source.asteroidPresentation,
          ),
      });
    }

    if (
      target.detail.kind ===
        MinorBodyScientificTargetKind.TRANS_NEPTUNIAN_OBJECT
    ) {
      if (
        source.minorBodyKind.name !==
          'TRANS_NEPTUNIAN_OBJECT'
      ) {
        throw new RangeError(
          'Scientific TNO preview requires the exact SystemScene trans-Neptunian snapshot.',
        );
      }

      return Object.freeze({
        ...compactField,
        kind:
          ScientificBodyPreviewKind.TRANS_NEPTUNIAN_OBJECT,
        accessibleLabel:
          `${target.identity.designation}. Representación tridimensional con paridad visual SystemScene del objeto transneptuniano.`,
        title:
          target.identity.designation,
        primary:
          Object.freeze({
            title:
              source.title,
            colorHex:
              source.colorHex,
            sourceRadiusScene:
              source.radiusScene,
            ...(source.tnoPresentation == null ? {} : { presentation: source.tnoPresentation }),
          }),
      });
    }

    if (
      source.cometPresentation ===
        null
    ) {
      throw new RangeError(
        'Scientific comet preview requires the exact SystemScene comet presentation.',
      );
    }

    const presentation =
      source.cometPresentation;

    const physicalActivity = systemSceneCometActivityAtDistanceV1(
      presentation, presentation.periapsisAu, SCIENTIFIC_COMET_PREVIEW_RADIUS_SCENE,
    );
    const activity = systemSceneCometActivityVisualParityV1(
      scene, presentation, physicalActivity, SCIENTIFIC_COMET_PREVIEW_RADIUS_SCENE,
    );

    return Object.freeze({
      ...compactField,
      kind:
        ScientificBodyPreviewKind.COMET,
      accessibleLabel:
        isCometActivityUnresolvedInSceneV1(scene.stars, scene.generatorVersionCode)
          ? `${target.identity.designation}. Núcleo procedural; la actividad cometaria no está resuelta en el snapshot del anfitrión compacto y no se representa coma ni cola.`
          : `${target.identity.designation}. Representación tridimensional con paridad visual SystemScene; la actividad se presenta en periastro.`,
      title:
        target.identity.designation,
      primary:
        safeCometVisual(
          presentation,
        ),
      activity:
        Object.freeze({
          activityRegime:
            activity.activityRegime,
          hasComa:
            activity.hasComa,
          hasDustTail:
            activity.hasDustTail,
          hasIonTail:
            activity.hasIonTail,
          presentationComaRadiusScale:
            activity.presentationComaRadiusScale,
          presentationComaOpacity01:
            activity.presentationComaOpacity01,
          presentationDustTailOpacity01:
            activity.presentationDustTailOpacity01,
          presentationIonTailOpacity01:
            activity.presentationIonTailOpacity01,
          presentationComaRadiusScene:
            activity.presentationComaRadiusScene,
          presentationDustTailLengthScene:
            activity.presentationDustTailLengthScene,
          presentationDustTailWidthScene:
            activity.presentationDustTailWidthScene,
          presentationIonTailLengthScene:
            activity.presentationIonTailLengthScene,
          presentationIonTailWidthScene:
            activity.presentationIonTailWidthScene,
        }),
    });
  }
}

function requiredPlanet(
  scene:
    SystemSceneSnapshot,

  planetId:
    string,
): SystemSceneBodySnapshot {

  const source =
    scene.planets.find(
      planet =>
        planet.id ===
          planetId,
    );

  if (
    source ===
      undefined
  ) {
    throw new RangeError(
      `Scientific preview cannot resolve SystemScene planet ${planetId}.`,
    );
  }

  return source;
}

function requiredMinorBody(
  scene:
    SystemSceneSnapshot,

  kind:
    MinorBodyScientificTargetKind,

  proceduralId:
    string,
): SystemSceneMinorBodySnapshot {

  const domainKindName =
    kind ===
      MinorBodyScientificTargetKind.ASTEROID
      ? 'ASTEROID'
      : kind ===
        MinorBodyScientificTargetKind.COMET
        ? 'COMET'
        : kind === MinorBodyScientificTargetKind.CAPTURED_EXTRASOLAR_OBJECT
          ? 'CAPTURED_EXTRASOLAR_OBJECT'
          : 'TRANS_NEPTUNIAN_OBJECT';

  const source =
    scene.minorBodies.find(
      body =>
        body.minorBodyKind.name ===
          domainKindName &&
        body.id.endsWith(
          proceduralId,
        ),
    );

  if (
    source ===
      undefined
  ) {
    throw new RangeError(
      'Scientific preview cannot resolve the exact SystemScene minor body.',
    );
  }

  return source;
}

function planetVisual(
  scene:
    SystemSceneSnapshot,

  source:
    SystemSceneBodySnapshot,

  radiusEarth:
    number,

  vegetationProfile:
    ScientificPlanetVegetationPreviewProfile | null = null,
  nightCivilizationTier: 'PRIMITIVE' | 'ADVANCED' | 'VERY_ADVANCED' | null = null,
): ScientificPlanetPreviewVisual {

  if (
    source.surfaceStyle ===
      'emissive'
  ) {
    throw new RangeError(
      'Scientific planet preview cannot consume a stellar emissive body.',
    );
  }

  const systemIdentity =
    `${scene.universeSeed}|v${scene.generatorVersionCode}|${scene.proceduralIdentity}`;

  const special =
    source.specialPresentation;

  return Object.freeze({
    title:
      source.title,
    planetId:
      source.id,
    radiusEarth,
    sourceRadiusScene:
      source.radiusScene,
    baseColorHex:
      source.colorHex,
    surfaceStyle:
      source.surfaceStyle,
    spin:
      source.spin,
    surface:
      source.surfaceEnvironment,
    opticalSurfaceGravityMetersPerSecondSquared:
      source.opticalSurfaceGravityMetersPerSecondSquared ?? null,
    opticalReferenceInsolationEarth:
      source.opticalReferenceInsolationEarth ?? null,
    opticalPhotosphereTemperatureKelvin:
      resolveSystemSceneAtmospherePhotosphereKelvinV4(scene.stars),
    giantAtmosphere:
      source.giantAtmosphere,
    ring:
      special?.rings ===
        null ||
      special?.rings ===
        undefined
        ? null
        : Object.freeze({
            innerRadiusPlanetRadii:
              special.rings.innerRadiusPlanetRadii,
            outerRadiusPlanetRadii:
              special.rings.outerRadiusPlanetRadii,
            opticalDepth01:
              special.rings.opticalDepth01,
            iceFraction01:
              special.rings.iceFraction01,
            dustFraction01:
              special.rings.dustFraction01,
            bandCount:
              special.rings.bandCount,
            gapCount:
              special.rings.gapCount,
            visualVariantUint32:
              special.rings.presentationSeedUint32,
            presentationBaseColorHex:
              special.rings.presentationBaseColorHex,
            presentationAccentColorHex:
              special.rings.presentationAccentColorHex,
          }),
    equatorialScale:
      special?.oblateness.presentationEquatorialScale ??
      1,
    polarScale:
      special?.oblateness.presentationPolarScale ??
      1,
    albedoVisualVariantUint32:
      systemScenePlanetTextureSeed({
        systemIdentity,
        planetId:
          source.id,
        surfaceStyle:
          source.surfaceStyle,
      }),
    surfaceVisualVariantUint32:
      systemScenePlanetSurfaceTextureSeedV1(
        systemIdentity,
        source.id,
      ),
    giantAtmosphereVisualVariantUint32:
      source.giantAtmosphere ===
        null
        ? null
        : systemSceneGiantAtmosphereTextureSeedV1(
            systemIdentity,
            source.id,
            source.giantAtmosphere.regime,
          ),
    vegetationProfile,
    nightCivilizationTier,
    // Every planet needs its real stellar illumination, regardless of VIDA.
    stellarLightSources: resolvePreviewStellarLightSourcesVISSURF6(scene, source),
    ...(source.snowEnvironmentHF4?{snowEnvironmentHF4:sceneSnowStarDirectionHF4(source.snowEnvironmentHF4,source,scene)}:{}),
  });
}

/** Directions from the inspected planet to each luminous star at snapshot epoch. */
function resolvePreviewStellarLightSourcesVISSURF6(
  scene: SystemSceneSnapshot,
  planet: SystemSceneBodySnapshot,
): readonly ScientificPlanetStarLightSourceV1[] {
  const orbitalHomeStarIds = new Set(
    resolveOrbitalHomeStarIdsVISCIV6d(planet, scene.stars),
  );
  return compactPreviewStellarSourcesORBVIS3(scene, planet, orbitalHomeStarIds) ??
    buildPreviewStellarLightSourcesVISSURF6(scene.stars, planet.position, orbitalHomeStarIds);
}

/**
 * Visual weights follow the sqrt(flux) compression used by SystemScene.
 * This function does not read biology, colonies or civilization tiers.
 */
export function buildPreviewStellarLightSourcesVISSURF6(
  stars: readonly ({
    readonly id: string;
    readonly position: { readonly x: number; readonly y: number; readonly z: number };
    readonly sourceLuminositySolar?: number | null;
    readonly sourceRadiusSolar?: number | null;
    readonly colorHex?: string;
    readonly starvisFamily?: SystemSceneBodySnapshot['starvisFamily'];
    readonly starvisGlareScale?: number;
    readonly compactHostKind?: SystemSceneBodySnapshot['compactHostKind'];
  } & Partial<StellarVisualIdentitySURF2>)[],
  planetPosition: { readonly x: number; readonly y: number; readonly z: number },
  orbitalHomeStarIds: ReadonlySet<string>,
): readonly ScientificPlanetStarLightSourceV1[] {
  const entries = stars
    .filter(star => (star.sourceLuminositySolar ?? 0) > 0)
    .map(star => {
      const dx = star.position.x - planetPosition.x;
      const dy = star.position.y - planetPosition.y;
      const dz = star.position.z - planetPosition.z;
      const length = Math.max(0.0001, Math.hypot(dx, dy, dz));
      const flux = Math.max(0, star.sourceLuminositySolar ?? 0) /
        Math.max(0.05, length * length);
      return {
        x: dx / length, y: dy / length, z: dz / length,
        flux, isOrbitalHost: orbitalHomeStarIds.has(star.id),
        sourceStarId:star.id,
        sourceStarColorHex:star.colorHex === undefined && star.starvisFamily === undefined ? undefined :
          stellarLightPresentationSTARVIS2R3({colorHex:star.colorHex??'#ffffff',family:star.starvisFamily,
            effectiveTemperatureKelvin:star.sourceEffectiveTemperatureKelvin}).colorHex,
        sourceRadiusSolar:star.sourceRadiusSolar??null,
        sourceLuminositySolar:star.sourceLuminositySolar??null,
        sourceStarvisFamily:star.starvisFamily,
        sourceStarvisGlareScale:star.starvisGlareScale,
        sourceCompactKind:star.compactHostKind,
        sourceStarvisVisualSURF2:stellarVisualIdentitySURF2(star),
      };
    })
    .sort((a, b) => b.flux - a.flux)
    .slice(0, 3);
  const total = entries.reduce((sum, entry) => sum + Math.sqrt(entry.flux), 0);
  // Legacy starless preview fixtures retain a stable inspection light.
  if (total <= 0) {
    return Object.freeze([Object.freeze({
      x: 0.53, y: 0.35, z: 0.77, weight01: 1, isOrbitalHost: true,
      physicallyResolved:false,
    })]);
  }
  return Object.freeze(entries.map(entry => Object.freeze({
    x: entry.x, y: entry.y, z: entry.z,
    weight01: Math.sqrt(entry.flux) / total,
    isOrbitalHost: entry.isOrbitalHost,
    physicallyResolved:true,
    sourceStarId:entry.sourceStarId,
    ...(entry.sourceStarColorHex ? {sourceStarColorHex:entry.sourceStarColorHex}:{}),
    sourceRadiusSolar:entry.sourceRadiusSolar,
    sourceLuminositySolar:entry.sourceLuminositySolar,
    ...(entry.sourceStarvisFamily ? {sourceStarvisFamily:entry.sourceStarvisFamily}:{}),
    ...(entry.sourceStarvisGlareScale !== undefined ? {sourceStarvisGlareScale:entry.sourceStarvisGlareScale}:{}),
    ...(entry.sourceCompactKind ? {sourceCompactKind:entry.sourceCompactKind}:{}),
    ...(entry.sourceStarvisVisualSURF2 ? {sourceStarvisVisualSURF2:entry.sourceStarvisVisualSURF2}:{}),
  })));
}

/** Presentation-only projection; no climate or hydrology recomputation. */
function planetWaterDiagnostic415(target: PlanetScientificResolvedTarget): ScientificPlanetPreviewVisual['waterDiagnostic415'] {
  const {surface,atmosphere,climate}=target.detail;
  if(!surface?.hasDefinedSolidSurfaceBase || !atmosphere || !climate)return undefined;
  if(surface.pre33WaterPhaseLimitation==='NON_CONVERGED_PHASE_MODEL')return 'PHASE_UNRESOLVED';
  return auditPlanetSurfaceWaterPersistenceV3({
    hasDefinedSolidSurfaceBase:surface.hasDefinedSolidSurfaceBase,
    hasPersistentSurfaceLiquidWater:surface.hasPersistentSurfaceLiquidWater,
    retainedSurfacePressurePascal:atmosphere.retainedSurfacePressurePascal,
    meanSurfaceTemperatureKelvin:climate.meanSurfaceTemperatureKelvin,
    retainedGasComposition:atmosphere.retainedGasComposition,
  }).status;
}

function moonVisual(
  scene:
    SystemSceneSnapshot,

  source:
    SystemSceneMoonSnapshot,

  semiMajorAxisPlanetRadii:
    number,
  subsurfaceOceanState415?: ScientificMoonPreviewVisual['subsurfaceOceanState415'],
): ScientificMoonPreviewVisual {

  const visual =
    source.visualPresentation;
  // Do not nest the raw SystemScene seed name inside the public fiche model.
  // The unsigned value survives unchanged as the existing visual variant.
  const { presentationSeedUint32: visualVariant, ...safeVisual } = visual;

  const orbit =
    requiredMoonOrbit(
      scene,
      source,
      semiMajorAxisPlanetRadii,
    );

  return Object.freeze({
    title:
      source.title,
    moonOrdinal:
      moonOrdinalFromSnapshot(
        source,
      ),
    semiMajorAxisPlanetRadii,
    orbit,
    sourceRadiusScene:
      source.radiusScene,
    spin:
      source.spin,
    radiusEarth:
      visual.sourceRadiusEarth,
    shapeClass:
      visual.shapeClass,
    surfaceStyle:
      visual.surfaceStyle,
    presentationRadiusScene:
      visual.presentationRadiusScene,
    presentationIrregularity01:
      visual.presentationIrregularity01,
    presentationLiquidCoverage01:
      visual.presentationLiquidCoverage01,
    presentationIceCoverage01:
      visual.presentationIceCoverage01,
    presentationVolcanicCoverage01:
      visual.presentationVolcanicCoverage01,
    presentationCloudCoverage01:
      visual.presentationCloudCoverage01,
    presentationAtmospherePresent:
      visual.presentationAtmospherePresent,
    presentationAtmosphereStrength01:
      visual.presentationAtmosphereStrength01,
    sourceMoonPresentation:
      Object.freeze(safeVisual),
    presentationAtmosphereShellScale:
      visual.presentationAtmosphereShellScale,
    presentationBaseColorHex:
      visual.presentationBaseColorHex,
    presentationAccentColorHex:
      visual.presentationAccentColorHex,
    presentationAtmosphereColorHex:
      visual.presentationAtmosphereColorHex,
    visualVariantUint32:
      visualVariant,
    ...(source.snowEnvironmentHF4?{snowEnvironmentHF4:source.snowEnvironmentHF4}:{}),
    ...(subsurfaceOceanState415?{subsurfaceOceanState415}:{}),
  });
}

function requiredMoonOrbit(
  scene:
    SystemSceneSnapshot,

  moon:
    SystemSceneMoonSnapshot,

  semiMajorAxisPlanetRadii:
    number,
): ScientificMoonOrbitPreviewVisual {

  const orbit =
    scene.orbits.find(
      candidate =>
        candidate.id ===
          moon.orbitId,
    );

  if (
    orbit ===
      undefined ||
    orbit.motionId ===
      null
  ) {
    throw new RangeError(
      `Scientific local moon view requires one SystemScene orbit for ${moon.id}.`,
    );
  }

  const motion =
    scene.motions.find(
      candidate =>
        candidate.id ===
          orbit.motionId,
    );

  if (
    motion ===
      undefined
  ) {
    throw new RangeError(
      `Scientific local moon view requires SystemScene motion ${orbit.motionId}.`,
    );
  }

  return Object.freeze({
    semiMajorAxisPlanetRadii,
    eccentricity:
      motion.eccentricity,
    inclinationDegrees:
      motion.inclinationDegrees,
    rotationDegrees:
      motion.rotationDegrees,
    epochMeanAnomalyDegrees:
      motion.epochMeanAnomalyDegrees,
    orbitalPeriodDays:
      motion.periodDays,
    periapsisPlanetRadii:
      semiMajorAxisPlanetRadii *
      (1 - motion.eccentricity),
    apoapsisPlanetRadii:
      semiMajorAxisPlanetRadii *
      (1 + motion.eccentricity),
  });
}

function moonOrdinalFromSnapshot(
  moon:
    SystemSceneMoonSnapshot,
): number {

  const match =
    /moon-(\d+)-(\d+)$/.exec(
      moon.id,
    );

  if (
    match ===
      null
  ) {
    throw new RangeError(
      `Unexpected SystemScene moon id: ${moon.id}.`,
    );
  }

  return Number(
    match[2],
  );
}

function safeAsteroidVisual(
  presentation:
    SystemSceneAsteroidPresentationV1,
): ScientificAsteroidPreviewVisual {

  return Object.freeze({
    version:
      1 as const,
    diameterKilometers: presentation.sourceDiameterKilometers,
    carbonaceousFraction01: presentation.carbonaceousFraction01,
    silicateFraction01: presentation.silicateFraction01,
    metalFraction01: presentation.metalFraction01,
    iceFraction01: presentation.iceFraction01,
    porosityIndex01: presentation.porosityIndex01,
    geometricAlbedo01: presentation.geometricAlbedo01,
    compositionRegime:
      presentation.compositionRegime,
    structureRegime:
      presentation.structureRegime,
    multiplicityRegime:
      presentation.multiplicityRegime,
    visualVariantUint32:
      presentation.shapeSeedUint32,
    presentationColorHex:
      presentation.presentationColorHex,
    presentationRoughness01:
      presentation.presentationRoughness01,
    presentationMetalness01:
      presentation.presentationMetalness01,
    presentationIrregularity01:
      presentation.presentationIrregularity01,
    presentationFacetContrast01:
      presentation.presentationFacetContrast01,
    presentationAxisScaleX:
      presentation.presentationAxisScaleX,
    presentationAxisScaleY:
      presentation.presentationAxisScaleY,
    presentationAxisScaleZ:
      presentation.presentationAxisScaleZ,
    presentationOrientationXRadians:
      presentation.presentationOrientationXRadians,
    presentationOrientationYRadians:
      presentation.presentationOrientationYRadians,
    presentationOrientationZRadians:
      presentation.presentationOrientationZRadians,
    presentationContactSecondaryRadiusScale01:
      presentation.presentationContactSecondaryRadiusScale01,
    presentationDetachedSecondaryRadiusScale01:
      presentation.presentationDetachedSecondaryRadiusScale01,
    presentationDetachedSeparation01:
      presentation.presentationDetachedSeparation01,
    presentationSeparationAdjusted:
      presentation.presentationSeparationAdjusted,
  });
}

function safeCometVisual(
  presentation:
    SystemSceneCometPresentationV1,
): ScientificCometPreviewVisual {

  return Object.freeze({
    version:
      1 as const,
    visualVariantUint32:
      presentation.shapeSeedUint32,
    presentationNucleusColorHex:
      presentation.presentationNucleusColorHex,
    presentationComaColorHex:
      presentation.presentationComaColorHex,
    presentationDustTailColorHex:
      presentation.presentationDustTailColorHex,
    presentationIonTailColorHex:
      presentation.presentationIonTailColorHex,
    presentationNucleusRoughness01:
      presentation.presentationNucleusRoughness01,
    presentationNucleusAxisScaleX:
      presentation.presentationNucleusAxisScaleX,
    presentationNucleusAxisScaleY:
      presentation.presentationNucleusAxisScaleY,
    presentationNucleusAxisScaleZ:
      presentation.presentationNucleusAxisScaleZ,
    presentationNucleusIrregularity01:
      presentation.presentationNucleusIrregularity01,
  });
}
