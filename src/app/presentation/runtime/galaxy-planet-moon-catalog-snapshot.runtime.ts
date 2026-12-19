import {buildArchiveCatalogInWorkersArchfast3} from './galaxy-catalog-worker-pool-archfast3';
import type {ArchivePerformanceModeArchfast3} from './galaxy-catalog-worker-protocol-archfast3';
import {buildGalaxyPlanetMoonCatalogSnapshot, type GalaxyKnowledgePlanetCatalogSubtype, type GalaxyKnowledgeMoonComposition, type GalaxyKnowledgePlanetCatalogEntry, type GalaxyKnowledgeMoonCatalogEntry, type GalaxyKnowledgePlanetMoonCatalogSnapshot} from './galaxy-planet-moon-catalog-builder-archfast3';
export * from './galaxy-planet-moon-catalog-builder-archfast3';
import { resolveEffectivePlanetVIDA5, safeCatalogPlanetProjectionV3 } from './galaxy-catalog-effective-planet-vida5';
import { PlanetScientificTargetResolver, type PlanetScientificResolvedTarget } from '../../simulation/planetary/planet-scientific-target-resolver';
import { StellarMultihostScientificTargetResolver } from '../../simulation/stellar/stellar-multihost-scientific-target-resolver';
import { GeneratorVersion } from '../../domain/generation/generator-version';
import { Vida9ConfirmedSystemBiologyIndexer } from './vida9-confirmed-system-biology-indexer';
import { ensureVida9PlanetsInBackground, scheduleVida9MoonsInBackground } from './vida9-background-materializer';
import { canonicalGalaxyKnownDiscoveries } from '../../domain/exploration/galaxy-known-discoveries-canonical';
import { InjectionToken } from '@angular/core';
import { CompactHostPlanetarySystemGenerator } from '../../simulation/planetary/compact-host-planetary-system-generator';

import { DiscoveryState } from '../../domain/discovery/discovery-state';
import { type KnownDiscovery } from '../../domain/discovery/known-discovery';
import {
  BodyLocator,
  MoonLocator,
  SystemLocator,
} from '../../domain/generation/procedural-locator';
import { type UniverseGenerationKey } from '../../domain/generation/universe-generation-key';
import { moonRomanNumeralV1 } from '../../domain/planetary/moon-designation';
import { MoonWaterRegime } from '../../domain/planetary/moon-water-regime';
import { PlanetType } from '../../domain/planetary/planet-type';
import { type CatalogAtmosphereState } from '../galaxy-knowledge-catalog/galaxy-knowledge-atmosphere-filter';
import { GenesisIndexedDb } from '../../data/local/indexed-db/genesis-indexed-db';
import { type GalaxyKnowledgeSnapshotEntity } from '../../data/local/entity/galaxy-knowledge-snapshot.entity';
import {
  DexieGalaxyKnowledgeSnapshotRepository,
  type GalaxyKnowledgeSnapshotRepository,
} from '../../data/local/repository/dexie-galaxy-knowledge-snapshot.repository';
import {
  StellarMultihostFormation,
  type GeneratedMultipleHost,
  type GeneratedPublicPlanet,
  type GeneratedSingleHost,
} from '../../simulation/stellar/stellar-multihost-formation';
import { StellarMultihostPublicTargetIndex } from '../../simulation/stellar/stellar-multihost-public-target-index';
import { StellarDesignationGenerator } from '../../simulation/stellar/stellar-designation-generator';
import { multihostPhysicalSourceKey } from '../../simulation/stellar/stellar-multihost-physical-source-key';
import {
  stellarMultihostPublicMoonDesignation,
  stellarMultihostPublicPlanetDesignation,
} from '../../simulation/stellar/stellar-multihost-public-designation';
import {
  GALAXY_SCIENTIFIC_MODEL_VERSION,
  galaxyKnowledgeRevision,
  parseBigIntTree,
  stringifyBigIntTree,
} from './galaxy-knowledge-snapshot.runtime';

export interface GalaxyPlanetMoonCatalogSnapshotRuntime {
  resolve(
    generationKey: UniverseGenerationKey,
    galaxyIndex: bigint,
    knownDiscoveries: readonly KnownDiscovery[],
    archiveBatchArchfast3?: ArchivePerformanceModeArchfast3,
  ): Promise<GalaxyKnowledgePlanetMoonCatalogSnapshot>;
}

export const GALAXY_PLANET_MOON_CATALOG_SNAPSHOT_RUNTIME =
  new InjectionToken<GalaxyPlanetMoonCatalogSnapshotRuntime>(
    'GALAXY_PLANET_MOON_CATALOG_SNAPSHOT_RUNTIME',
    {
      providedIn: 'root',
      factory: () => new DexieGalaxyPlanetMoonCatalogSnapshotRuntime(
        new DexieGalaxyKnowledgeSnapshotRepository(new GenesisIndexedDb()),
        Date.now,
        buildGalaxyPlanetMoonCatalogSnapshot,
        new Vida9ConfirmedSystemBiologyIndexer(new GenesisIndexedDb()),
      ),
    },
  );

interface GalaxyPlanetMoonHotSnapshot {
  readonly generationKey: UniverseGenerationKey;
  readonly galaxyIndex: bigint;
  readonly knowledgeRevision: string;
  readonly snapshot: GalaxyKnowledgePlanetMoonCatalogSnapshot;
}

/**
 * Point-26.1c.3 derived read-model for listable planet/moon identities.
 *
 * The snapshot is knowledge-safe: only persisted CONFIRMED SystemLocators may
 * materialize their already-public planetary catalogue. Historical BodyLocator
 * discoveries outside such a parent remain listable but physically
 * unclassified, matching 26.1b telemetry. Unmaterialized minor moons remain an
 * aggregate count because the phase-21 model intentionally owns no individual
 * physical identity for them.
 */
export class DexieGalaxyPlanetMoonCatalogSnapshotRuntime
  implements GalaxyPlanetMoonCatalogSnapshotRuntime {

  private hotSnapshot: GalaxyPlanetMoonHotSnapshot | null = null;
  // VIDA.9 is independent of the legacy 33.F.3 biosphere production system,
  // which VIDA.0 intentionally retired. Background writes never block reads.
  private readonly vida9Pending = new Map<string, Promise<void>>();
  private readonly vida9Completed = new Set<string>();
  private vida9Queue: Promise<void> = Promise.resolve();

  constructor(
    private readonly repository: GalaxyKnowledgeSnapshotRepository,
    private readonly clock: () => number = Date.now,
    private readonly builder: typeof buildGalaxyPlanetMoonCatalogSnapshot =
      buildGalaxyPlanetMoonCatalogSnapshot,
    private readonly vida9Indexer: Pick<Vida9ConfirmedSystemBiologyIndexer, 'ensureConfirmedCatalog'> | null = null,
  ) {}

  async resolve(
    generationKey: UniverseGenerationKey,
    galaxyIndex: bigint,
    knownDiscoveries: readonly KnownDiscovery[],
    archiveBatchArchfast3?: ArchivePerformanceModeArchfast3,
  ): Promise<GalaxyKnowledgePlanetMoonCatalogSnapshot> {
    // Resolve the public knowledge-safe catalogue independently of biology.
    const knowledgeRevision = galaxyKnowledgeRevision(galaxyIndex, knownDiscoveries);
    if (
      this.hotSnapshot !== null &&
      this.hotSnapshot.galaxyIndex === galaxyIndex &&
      this.hotSnapshot.knowledgeRevision === knowledgeRevision &&
      this.hotSnapshot.generationKey.equals(generationKey)
    ) {
      this.scheduleVida9(generationKey, this.hotSnapshot.snapshot, knowledgeRevision, knownDiscoveries);
      return this.hotSnapshot.snapshot;
    }

    const existing = await this.repository.get(
      generationKey,
      galaxyIndex,
      GALAXY_SCIENTIFIC_MODEL_VERSION,
    );

    const storedJson=existing?.knowledgeRevision===knowledgeRevision?existing.planetMoonCatalogJson:undefined;
    const stored=storedJson===undefined?null:parseBigIntTree(storedJson) as RawPlanetMoonSnapshot;
    if(stored && stored.nomenclatureRevision===1 && stored.atmosphereProjectionVersion===1 &&
      (generationKey.generatorVersion!==GeneratorVersion.V3 ||
        (stored.effectivePhysicalProjectionVIDA5===2 && stored.identityCoveragePRE3310===1))){
      const snapshot=restoreSnapshot(stored);
      this.hotSnapshot = Object.freeze({
        generationKey: generationKey.copy(),
        galaxyIndex,
        knowledgeRevision,
        snapshot,
      });
      this.scheduleVida9(generationKey, snapshot, knowledgeRevision, knownDiscoveries);
      return snapshot;
    }

    const parallel=archiveBatchArchfast3 && this.builder===buildGalaxyPlanetMoonCatalogSnapshot
      ? await buildArchiveCatalogInWorkersArchfast3('planet-moon',generationKey,galaxyIndex,knownDiscoveries,archiveBatchArchfast3)
      : null;
    const snapshot=parallel===null ? this.builder(generationKey,galaxyIndex,knownDiscoveries)
      : restoreSnapshot(stringifyBigIntTree(parallel));
    const reusableExisting =
      existing !== undefined && existing.knowledgeRevision === knowledgeRevision
        ? existing
        : undefined;

    await this.repository.put({
      ...reusableExisting,
      universeSeed: generationKey.universeSeed.serialize(),
      generatorVersionCode: generationKey.generatorVersionCode,
      galaxyIndex: galaxyIndex.toString(10),
      scientificModelVersion: GALAXY_SCIENTIFIC_MODEL_VERSION,
      knowledgeRevision,
      planetMoonCatalogJson: stringifyBigIntTree({...snapshot,nomenclatureRevision:1}),
      updatedAtEpochMs: this.clock(),
    });

    this.hotSnapshot = Object.freeze({
      generationKey: generationKey.copy(),
      galaxyIndex,
      knowledgeRevision,
      snapshot,
    });
    this.scheduleVida9(generationKey, snapshot, knowledgeRevision, knownDiscoveries);
    return snapshot;
  }

  /** Writes private VIDA.9 records only after the public catalogue is available. */
  private scheduleVida9(
    generationKey: UniverseGenerationKey,
    snapshot: GalaxyKnowledgePlanetMoonCatalogSnapshot,
    knowledgeRevision: string,
    knownDiscoveries: readonly KnownDiscovery[],
  ): void {
    if (this.vida9Indexer === null || generationKey.generatorVersion !== GeneratorVersion.V3 ||
      !(snapshot.planets.some(planet => planet.stateName === 'CONFIRMED') ||
        snapshot.moons.some(moon => moon.stateName === 'CONFIRMED'))) return;
    // Trust the canonical confirmed *system*, not only a stale or test catalogue.
    if (!canonicalGalaxyKnownDiscoveries(generationKey, snapshot.galaxyIndex, knownDiscoveries)
      .some(discovery => discovery.locator instanceof SystemLocator &&
        discovery.state.code >= DiscoveryState.CONFIRMED.code)) return;

    const taskKey = [generationKey.universeSeed.serialize(), generationKey.generatorVersionCode,
      snapshot.galaxyIndex.toString(10), knowledgeRevision].join('|');
    if (this.vida9Pending.has(taskKey) || this.vida9Completed.has(taskKey)) return;

    const stableKey = generationKey.copy();
    const indexer = this.vida9Indexer;
    const work = this.vida9Queue.then(async () => {
      // Yield a browser task before procedural materialization / IndexedDB writes.
      await new Promise<void>(resolve => setTimeout(resolve, 0));
      // Production browsers index in a dedicated Worker. The legacy main-
      // thread 29,000-planet / 81,000-moon loop was competing with first fiche
      // navigation. Test doubles and runtimes without workers retain the
      // original code path for regression coverage.
      if(indexer instanceof Vida9ConfirmedSystemBiologyIndexer &&
          typeof Worker==='function' && typeof indexedDB!=='undefined'){
        const systems=new Set(canonicalGalaxyKnownDiscoveries(stableKey,snapshot.galaxyIndex,knownDiscoveries)
          .filter(d=>d.locator instanceof SystemLocator &&
            d.state.code>=DiscoveryState.CONFIRMED.code).map(d=>{
              const loc=d.locator as SystemLocator;
              return [loc.galaxyIndex,loc.sectorKey,loc.galacticObjectIndex].join('/');
            }));
        const planets=ensureVida9PlanetsInBackground(stableKey,snapshot.galaxyIndex,systems);
        if(planets!==null){
          await planets; // Planetary civilizations first, before any moon scan.
          await scheduleVida9MoonsInBackground(stableKey,snapshot.galaxyIndex,snapshot);
        }else{
          await indexer.ensureConfirmedCatalog(stableKey,snapshot);
        }
      }else{
        await indexer.ensureConfirmedCatalog(stableKey,snapshot);
      }
      this.vida9Completed.add(taskKey);
    }).catch((error: unknown) => {
      // A failed materialization may retry on the next resolve; public state is untouched.
      console.error('VIDA.9: persistencia biológica pendiente. El catálogo continúa disponible.', error);
    }).finally(() => {
      this.vida9Pending.delete(taskKey);
    });
    this.vida9Pending.set(taskKey, work);
    this.vida9Queue = work;
  }

}

interface RawPlanetMoonSnapshot {
    galaxyIndex: bigint;
    planets: readonly RawPlanet[];
    moons: readonly RawMoon[];
    unmaterializedMinorMoonCount: bigint;
    atmosphereProjectionVersion?: 1;
    effectivePhysicalProjectionVIDA5?: 1 | 2;
    identityCoveragePRE3310?: 1;
    nomenclatureRevision?: number;
}
function restoreSnapshot(input: string|RawPlanetMoonSnapshot): GalaxyKnowledgePlanetMoonCatalogSnapshot {
  const raw=typeof input==='string'?parseBigIntTree(input) as RawPlanetMoonSnapshot:input;
  return Object.freeze({
    galaxyIndex: raw.galaxyIndex,
    planets: Object.freeze(raw.planets.map(restorePlanet)),
    moons: Object.freeze(raw.moons.map(restoreMoon)),
    unmaterializedMinorMoonCount: raw.unmaterializedMinorMoonCount,
    atmosphereProjectionVersion: raw.atmosphereProjectionVersion,
    effectivePhysicalProjectionVIDA5: raw.effectivePhysicalProjectionVIDA5,
    identityCoveragePRE3310: raw.identityCoveragePRE3310,
  });
}

interface RawSystemLocator {
  readonly galaxyIndex: bigint;
  readonly sectorKey: bigint;
  readonly galacticObjectIndex: bigint;
}

interface RawBodyLocator extends RawSystemLocator {
  readonly bodyIndex: bigint;
}

interface RawMoonLocator extends RawBodyLocator {
  readonly moonIndex: bigint;
}

interface RawPlanet extends Omit<GalaxyKnowledgePlanetCatalogEntry, 'locator' | 'parentSystemLocator'> {
  readonly locator: RawBodyLocator | null;
  readonly parentSystemLocator: RawSystemLocator;
}

interface RawMoon extends Omit<GalaxyKnowledgeMoonCatalogEntry, 'locator' | 'parentSystemLocator'> {
  readonly locator: RawMoonLocator;
  readonly parentSystemLocator: RawSystemLocator;
}

function restorePlanet(raw: RawPlanet): GalaxyKnowledgePlanetCatalogEntry {
  return Object.freeze({
    ...raw,
    locator: raw.locator === null ? null : new BodyLocator(
      raw.locator.galaxyIndex,
      raw.locator.sectorKey,
      raw.locator.galacticObjectIndex,
      raw.locator.bodyIndex,
    ),
    parentSystemLocator: restoreSystemLocator(raw.parentSystemLocator),
  });
}

function restoreMoon(raw: RawMoon): GalaxyKnowledgeMoonCatalogEntry {
  return Object.freeze({
    ...raw,
    locator: new MoonLocator(
      raw.locator.galaxyIndex,
      raw.locator.sectorKey,
      raw.locator.galacticObjectIndex,
      raw.locator.bodyIndex,
      raw.locator.moonIndex,
    ),
    parentSystemLocator: restoreSystemLocator(raw.parentSystemLocator),
  });
}

function restoreSystemLocator(raw: RawSystemLocator): SystemLocator {
  return new SystemLocator(raw.galaxyIndex, raw.sectorKey, raw.galacticObjectIndex);
}
