import { compactMinorDesignation417, COMPACT_CAPTURE_CANDIDATE_417 } from '../scientific/nonconventional-worlds-417';
/** Pure projection extracted unchanged from the catalogue runtime for Web Workers. */
import { canonicalGalaxyKnownDiscoveries } from '../../domain/exploration/galaxy-known-discoveries-canonical';
import { MinorBodyKind } from '../../domain/planetary/minor-body-kind';
import { CompactHostPlanetarySystemGenerator } from '../../simulation/planetary/compact-host-planetary-system-generator';
import { DiscoveryState } from '../../domain/discovery/discovery-state';
import { type KnownDiscovery } from '../../domain/discovery/known-discovery';
import { SystemLocator } from '../../domain/generation/procedural-locator';
import { type UniverseGenerationKey } from '../../domain/generation/universe-generation-key';
import { CapturedExtrasolarObjectGenerator } from '../../simulation/planetary/captured-extrasolar-object-generator';
import { CometGenerator } from '../../simulation/planetary/comet-generator';
import { TransNeptunianObjectGenerator } from '../../simulation/planetary/trans-neptunian-object-generator';
import {
  StellarMultihostFormation,
  type GeneratedSingleHost,
} from '../../simulation/stellar/stellar-multihost-formation';
import { multihostPhysicalSourceKey } from '../../simulation/stellar/stellar-multihost-physical-source-key';
import { StellarDesignationGenerator } from '../../simulation/stellar/stellar-designation-generator';

export type GalaxyKnowledgeMinorBodyKind = 'ASTEROID' | 'COMET' | 'TNO' | 'CAPTURED';

export interface GalaxyKnowledgeMinorBodyCatalogEntry {
  readonly id: string;
  readonly kind: GalaxyKnowledgeMinorBodyKind;
  readonly proceduralId: string;
  readonly designation: string;
  readonly parentSystemLocator: SystemLocator;
  readonly systemDesignation: string;
  readonly hostLabel: string;
  readonly subtype: string;
  readonly secondarySubtype: string | null;
  readonly tertiarySubtype: string | null;
  readonly diameterKilometers: number;
  readonly semiMajorAxisAu: number;
  readonly eccentricity: number;
  readonly inclinationDegrees: number;
  readonly periapsisAu: number;
  readonly apoapsisAu: number;
  readonly orbitalPeriodYears: number | null;
  readonly densityGramsPerCubicCentimeter: number | null;
  readonly albedo01: number | null;
  readonly volatileOrIceFraction01: number | null;
  readonly incomingVelocityKmPerSecond: number | null;
}

export interface GalaxyKnowledgeMinorBodyCatalogSnapshot {
  readonly galaxyIndex: bigint;
  readonly asteroids: readonly GalaxyKnowledgeMinorBodyCatalogEntry[];
  readonly comets: readonly GalaxyKnowledgeMinorBodyCatalogEntry[];
  readonly transNeptunianObjects: readonly GalaxyKnowledgeMinorBodyCatalogEntry[];
  readonly capturedObjects: readonly GalaxyKnowledgeMinorBodyCatalogEntry[];
}

export function buildGalaxyMinorBodyCatalogSnapshot(
  generationKey: UniverseGenerationKey,
  galaxyIndex: bigint,
  knownDiscoveries: readonly KnownDiscovery[],
): GalaxyKnowledgeMinorBodyCatalogSnapshot {
  const asteroids: GalaxyKnowledgeMinorBodyCatalogEntry[] = [];
  const comets: GalaxyKnowledgeMinorBodyCatalogEntry[] = [];
  const transNeptunianObjects: GalaxyKnowledgeMinorBodyCatalogEntry[] = [];
  const capturedObjects: GalaxyKnowledgeMinorBodyCatalogEntry[] = [];

  for (const discovery of canonicalGalaxyKnownDiscoveries(generationKey, galaxyIndex, knownDiscoveries)) {
    if (
      !(discovery.locator instanceof SystemLocator) ||
      discovery.locator.galaxyIndex !== galaxyIndex ||
      discovery.state.code < DiscoveryState.CONFIRMED.code
    ) {
      continue;
    }

    const locator = discovery.locator;
    const systemDesignation = safeSystemDesignation(generationKey, locator);
    const compact=CompactHostPlanetarySystemGenerator.generateOrNull(generationKey,locator);
    if (compact!==null) {
      for (const body of compact.secondaries.minorBodies) {
        const kind:GalaxyKnowledgeMinorBodyKind=body.kind===MinorBodyKind.ASTEROID?'ASTEROID':
          body.kind===MinorBodyKind.COMET?'COMET':
            body.kind===MinorBodyKind.TRANS_NEPTUNIAN_OBJECT?'TNO':'CAPTURED';
        const entry:GalaxyKnowledgeMinorBodyCatalogEntry=Object.freeze({
          id:minorBodyId(locator,kind,body.proceduralId),kind,proceduralId:body.proceduralId,
          designation:kind==='CAPTURED'?compactMinorDesignation417(systemDesignation,body.kind,body.ordinal):`${systemDesignation} ${kind} ${body.ordinal}` ,
          parentSystemLocator:locator,systemDesignation,hostLabel:'A',
          subtype:kind==='ASTEROID'?'SILICACEOUS':kind==='COMET'?(body.orbitalPeriodDays<200*365.25?'SHORT_PERIOD':'LONG_PERIOD'):
            kind==='TNO'?'COLD_CLASSICAL':COMPACT_CAPTURE_CANDIDATE_417,
          secondarySubtype:null,tertiarySubtype:null,
          diameterKilometers:body.diameterKilometers,semiMajorAxisAu:body.semiMajorAxisAu,
          eccentricity:body.eccentricity,inclinationDegrees:body.inclinationDegrees,
          periapsisAu:body.periapsisAu,apoapsisAu:body.apoapsisAu,
          orbitalPeriodYears:body.orbitalPeriodDays/365.25,
          densityGramsPerCubicCentimeter:body.bulkDensityGramsCm3,
          albedo01:body.geometricAlbedo01,volatileOrIceFraction01:body.iceFraction01,
          incomingVelocityKmPerSecond:null,
        });
        switch(kind) {case 'ASTEROID':asteroids.push(entry);break;
          case 'COMET':comets.push(entry);break;
          case 'TNO':transNeptunianObjects.push(entry);break;
          case 'CAPTURED':capturedObjects.push(entry);break;}
      }
      continue; // Never classify the same host through its conventional V2 single.
    }
    const multiple = StellarMultihostFormation.generateOrNull(generationKey, locator);
    const hosts = multiple?.components ?? [StellarMultihostFormation.generateSingleOrNull(generationKey, locator)];

    for (const host of hosts) {
      if (host === null || host.planetarySystem === null) continue;
      projectHost(
        locator,
        systemDesignation,
        host,
        asteroids,
        comets,
        transNeptunianObjects,
        capturedObjects,
      );
    }
  }

  const compare = (left: GalaxyKnowledgeMinorBodyCatalogEntry, right: GalaxyKnowledgeMinorBodyCatalogEntry) =>
    compareSystemThenBody(left.parentSystemLocator, left.id, right.parentSystemLocator, right.id);
  asteroids.sort(compare);
  comets.sort(compare);
  transNeptunianObjects.sort(compare);
  capturedObjects.sort(compare);

  return Object.freeze({
    galaxyIndex,
    asteroids: Object.freeze(asteroids),
    comets: Object.freeze(comets),
    transNeptunianObjects: Object.freeze(transNeptunianObjects),
    capturedObjects: Object.freeze(capturedObjects),
  });
}

function projectHost(
  parentSystemLocator: SystemLocator,
  systemDesignation: string,
  host: GeneratedSingleHost,
  asteroids: GalaxyKnowledgeMinorBodyCatalogEntry[],
  comets: GalaxyKnowledgeMinorBodyCatalogEntry[],
  transNeptunianObjects: GalaxyKnowledgeMinorBodyCatalogEntry[],
  capturedObjects: GalaxyKnowledgeMinorBodyCatalogEntry[],
): void {
  const planetarySystem = host.planetarySystem;
  if (planetarySystem === null) return;

  if (host.asteroidBelts !== null) {
    for (const body of host.asteroidBelts.relevantAsteroids) {
      asteroids.push(Object.freeze({
        id: minorBodyId(parentSystemLocator, 'ASTEROID', body.proceduralId),
        kind: 'ASTEROID' as const,
        proceduralId: body.proceduralId,
        designation: `${systemDesignation} ${host.label} ${body.localDesignation}`,
        parentSystemLocator,
        systemDesignation,
        hostLabel: host.label,
        subtype: body.compositionRegime,
        secondarySubtype: body.structureRegime,
        tertiarySubtype: body.multiplicityRegime,
        diameterKilometers: body.diameterKilometers,
        semiMajorAxisAu: body.orbit.semiMajorAxisAu,
        eccentricity: body.orbit.eccentricity,
        inclinationDegrees: body.orbit.inclinationDegrees,
        periapsisAu: body.orbit.periapsisAu,
        apoapsisAu: body.orbit.apoapsisAu,
        orbitalPeriodYears: null,
        densityGramsPerCubicCentimeter: body.taxonomy.bulkDensityGramsPerCubicCentimeter,
        albedo01: body.taxonomy.geometricAlbedo01,
        volatileOrIceFraction01: body.taxonomy.iceFraction01,
        incomingVelocityKmPerSecond: null,
      }));
    }
  }

  const cometSystem = CometGenerator.generate(host.internalGenerationKey, planetarySystem);
  for (const body of cometSystem.relevantComets) {
    comets.push(Object.freeze({
      id: minorBodyId(parentSystemLocator, 'COMET', body.proceduralId),
      kind: 'COMET' as const,
      proceduralId: body.proceduralId,
      designation: `${systemDesignation} ${host.label} ${body.localDesignation}`,
      parentSystemLocator,
      systemDesignation,
      hostLabel: host.label,
      subtype: body.periodRegime,
      secondarySubtype: null,
      tertiarySubtype: null,
      diameterKilometers: body.diameterKilometers,
      semiMajorAxisAu: body.orbit.semiMajorAxisAu,
      eccentricity: body.orbit.eccentricity,
      inclinationDegrees: body.orbit.inclinationDegrees,
      periapsisAu: body.periapsisAu,
      apoapsisAu: body.apoapsisAu,
      orbitalPeriodYears: body.orbitalPeriodYears,
      densityGramsPerCubicCentimeter: body.nucleusProperties.bulkDensityGramsPerCubicCentimeter,
      albedo01: body.nucleusProperties.geometricAlbedo,
      volatileOrIceFraction01: body.nucleusProperties.volatileRichnessIndex01,
      incomingVelocityKmPerSecond: null,
    }));
  }

  const tnoSystem = TransNeptunianObjectGenerator.generate(host.internalGenerationKey, planetarySystem);
  for (const body of tnoSystem.relevantObjects) {
    transNeptunianObjects.push(Object.freeze({
      id: minorBodyId(parentSystemLocator, 'TNO', body.proceduralId),
      kind: 'TNO' as const,
      proceduralId: body.proceduralId,
      designation: `${systemDesignation} ${host.label} ${body.localDesignation}`,
      parentSystemLocator,
      systemDesignation,
      hostLabel: host.label,
      subtype: body.dynamicalRegime,
      secondarySubtype: body.properties.isDwarfPlanetScaleCandidate ? 'DWARF_PLANET_SCALE' : null,
      tertiarySubtype: null,
      diameterKilometers: body.diameterKilometers,
      semiMajorAxisAu: body.properties.semiMajorAxisAu,
      eccentricity: body.properties.eccentricity,
      inclinationDegrees: body.properties.inclinationDegrees,
      periapsisAu: body.properties.periapsisAu,
      apoapsisAu: body.properties.apoapsisAu,
      orbitalPeriodYears: body.properties.orbitalPeriodYears,
      densityGramsPerCubicCentimeter: body.properties.bulkDensityGramsPerCubicCentimeter,
      albedo01: body.properties.geometricAlbedo,
      volatileOrIceFraction01: body.properties.iceFraction01,
      incomingVelocityKmPerSecond: null,
    }));
  }

  const capturedSystem = CapturedExtrasolarObjectGenerator.generate(host.internalGenerationKey, planetarySystem);
  for (const body of capturedSystem.relevantObjects) {
    capturedObjects.push(Object.freeze({
      id: minorBodyId(parentSystemLocator, 'CAPTURED', body.proceduralId),
      kind: 'CAPTURED' as const,
      proceduralId: body.proceduralId,
      designation: `${systemDesignation} ${host.label} ${body.localDesignation}`,
      parentSystemLocator,
      systemDesignation,
      hostLabel: host.label,
      subtype: body.compositionRegime,
      secondarySubtype: body.captureRegime,
      tertiarySubtype: null,
      diameterKilometers: body.diameterKilometers,
      semiMajorAxisAu: body.orbit.semiMajorAxisAu,
      eccentricity: body.orbit.eccentricity,
      inclinationDegrees: body.orbit.inclinationDegrees,
      periapsisAu: body.orbit.periapsisAu,
      apoapsisAu: body.orbit.apoapsisAu,
      orbitalPeriodYears: body.orbit.periodYears,
      densityGramsPerCubicCentimeter: body.properties.bulkDensityGramsPerCubicCentimeter,
      albedo01: body.properties.geometricAlbedo,
      volatileOrIceFraction01: body.properties.volatileFraction01,
      incomingVelocityKmPerSecond: body.properties.incomingHyperbolicExcessVelocityKmPerSecond,
    }));
  }
}

function safeSystemDesignation(
  generationKey: UniverseGenerationKey,
  locator: SystemLocator,
): string {
  return StellarDesignationGenerator.generate(
    multihostPhysicalSourceKey(generationKey),
    locator,
  ).name;
}

function minorBodyId(
  locator: SystemLocator,
  kind: GalaxyKnowledgeMinorBodyKind,
  proceduralId: string,
): string {
  return `${locator.galaxyIndex}:${locator.sectorKey}:${locator.galacticObjectIndex}:${kind}:${proceduralId}`;
}

function compareSystemThenBody(
  leftSystem: SystemLocator,
  leftId: string,
  rightSystem: SystemLocator,
  rightId: string,
): number {
  if (leftSystem.sectorKey !== rightSystem.sectorKey) {
    return leftSystem.sectorKey < rightSystem.sectorKey ? -1 : 1;
  }
  if (leftSystem.galacticObjectIndex !== rightSystem.galacticObjectIndex) {
    return leftSystem.galacticObjectIndex < rightSystem.galacticObjectIndex ? -1 : 1;
  }
  return leftId.localeCompare(rightId, 'en');
}

