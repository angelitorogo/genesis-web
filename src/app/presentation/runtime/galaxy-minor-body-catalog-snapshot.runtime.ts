import { legacyCompactCaptureProjection417 } from '../scientific/nonconventional-worlds-417';
import {buildArchiveCatalogInWorkersArchfast3} from './galaxy-catalog-worker-pool-archfast3';
import type {ArchivePerformanceModeArchfast3} from './galaxy-catalog-worker-protocol-archfast3';
import {buildGalaxyMinorBodyCatalogSnapshot, type GalaxyKnowledgeMinorBodyKind, type GalaxyKnowledgeMinorBodyCatalogEntry, type GalaxyKnowledgeMinorBodyCatalogSnapshot} from './galaxy-minor-body-catalog-builder-archfast3';
export * from './galaxy-minor-body-catalog-builder-archfast3';
import { canonicalGalaxyKnownDiscoveries } from '../../domain/exploration/galaxy-known-discoveries-canonical';
import { InjectionToken } from '@angular/core';
import { MinorBodyKind } from '../../domain/planetary/minor-body-kind';
import { CompactHostPlanetarySystemGenerator } from '../../simulation/planetary/compact-host-planetary-system-generator';

import { DiscoveryState } from '../../domain/discovery/discovery-state';
import { type KnownDiscovery } from '../../domain/discovery/known-discovery';
import { SystemLocator } from '../../domain/generation/procedural-locator';
import { type UniverseGenerationKey } from '../../domain/generation/universe-generation-key';
import { type GalaxyKnowledgeSnapshotEntity } from '../../data/local/entity/galaxy-knowledge-snapshot.entity';
import { GenesisIndexedDb } from '../../data/local/indexed-db/genesis-indexed-db';
import {
  DexieGalaxyKnowledgeSnapshotRepository,
  type GalaxyKnowledgeSnapshotRepository,
} from '../../data/local/repository/dexie-galaxy-knowledge-snapshot.repository';
import { CapturedExtrasolarObjectGenerator } from '../../simulation/planetary/captured-extrasolar-object-generator';
import { CometGenerator } from '../../simulation/planetary/comet-generator';
import { TransNeptunianObjectGenerator } from '../../simulation/planetary/trans-neptunian-object-generator';
import {
  StellarMultihostFormation,
  type GeneratedSingleHost,
} from '../../simulation/stellar/stellar-multihost-formation';
import { multihostPhysicalSourceKey } from '../../simulation/stellar/stellar-multihost-physical-source-key';
import { StellarDesignationGenerator } from '../../simulation/stellar/stellar-designation-generator';
import {
  GALAXY_SCIENTIFIC_MODEL_VERSION,
  galaxyKnowledgeRevision,
  parseBigIntTree,
  stringifyBigIntTree,
} from './galaxy-knowledge-snapshot.runtime';

export interface GalaxyMinorBodyCatalogSnapshotRuntime {
  resolve(
    generationKey: UniverseGenerationKey,
    galaxyIndex: bigint,
    knownDiscoveries: readonly KnownDiscovery[],
    archiveBatchArchfast3?: ArchivePerformanceModeArchfast3,
  ): Promise<GalaxyKnowledgeMinorBodyCatalogSnapshot>;
}

export const GALAXY_MINOR_BODY_CATALOG_SNAPSHOT_RUNTIME =
  new InjectionToken<GalaxyMinorBodyCatalogSnapshotRuntime>(
    'GALAXY_MINOR_BODY_CATALOG_SNAPSHOT_RUNTIME',
    {
      providedIn: 'root',
      factory: () => new DexieGalaxyMinorBodyCatalogSnapshotRuntime(
        new DexieGalaxyKnowledgeSnapshotRepository(new GenesisIndexedDb()),
      ),
    },
  );

interface GalaxyMinorBodyHotSnapshot {
  readonly generationKey: UniverseGenerationKey;
  readonly galaxyIndex: bigint;
  readonly knowledgeRevision: string;
  readonly snapshot: GalaxyKnowledgeMinorBodyCatalogSnapshot;
}

/**
 * 26.1c.5 derived read-model for individually materialized minor bodies.
 *
 * Knowledge boundary: only persisted CONFIRMED systems may expose their phase-22
 * individually addressable inventory. This mirrors the expanded galaxy knowledge
 * counters and never scans undiscovered systems to complete the catalogue.
 */
export class DexieGalaxyMinorBodyCatalogSnapshotRuntime
  implements GalaxyMinorBodyCatalogSnapshotRuntime {

  private hotSnapshot: GalaxyMinorBodyHotSnapshot | null = null;

  constructor(
    private readonly repository: GalaxyKnowledgeSnapshotRepository,
    private readonly clock: () => number = Date.now,
    private readonly builder: typeof buildGalaxyMinorBodyCatalogSnapshot =
      buildGalaxyMinorBodyCatalogSnapshot,
  ) {}

  async resolve(
    generationKey: UniverseGenerationKey,
    galaxyIndex: bigint,
    knownDiscoveries: readonly KnownDiscovery[],
    archiveBatchArchfast3?: ArchivePerformanceModeArchfast3,
  ): Promise<GalaxyKnowledgeMinorBodyCatalogSnapshot> {
    const knowledgeRevision = galaxyKnowledgeRevision(galaxyIndex, knownDiscoveries);
    if (
      this.hotSnapshot !== null &&
      this.hotSnapshot.galaxyIndex === galaxyIndex &&
      this.hotSnapshot.knowledgeRevision === knowledgeRevision &&
      this.hotSnapshot.generationKey.equals(generationKey)
    ) {
      return this.hotSnapshot.snapshot;
    }

    const existing = await this.repository.get(
      generationKey,
      galaxyIndex,
      GALAXY_SCIENTIFIC_MODEL_VERSION,
    );

    if (
      existing !== undefined &&
      existing.knowledgeRevision === knowledgeRevision &&
      existing.minorBodyCatalogJson !== undefined
    ) {
      const snapshot = restoreSnapshot(existing.minorBodyCatalogJson);
      this.hotSnapshot = Object.freeze({
        generationKey: generationKey.copy(),
        galaxyIndex,
        knowledgeRevision,
        snapshot,
      });
      return snapshot;
    }

    const parallel=archiveBatchArchfast3 && this.builder===buildGalaxyMinorBodyCatalogSnapshot
      ? await buildArchiveCatalogInWorkersArchfast3('minor-body',generationKey,galaxyIndex,knownDiscoveries,archiveBatchArchfast3)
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
      minorBodyCatalogJson: stringifyBigIntTree(snapshot),
      updatedAtEpochMs: this.clock(),
    });

    this.hotSnapshot = Object.freeze({
      generationKey: generationKey.copy(),
      galaxyIndex,
      knowledgeRevision,
      snapshot,
    });
    return snapshot;
  }
}

function restoreSnapshot(json: string): GalaxyKnowledgeMinorBodyCatalogSnapshot {
  const raw = parseBigIntTree(json) as RawSnapshot;
  return Object.freeze({
    galaxyIndex: raw.galaxyIndex,
    asteroids: Object.freeze(raw.asteroids.map(restoreEntry)),
    comets: Object.freeze(raw.comets.map(restoreEntry)),
    transNeptunianObjects: Object.freeze(raw.transNeptunianObjects.map(restoreEntry)),
    capturedObjects: Object.freeze(raw.capturedObjects.map(restoreEntry)),
  });
}

interface RawSystemLocator {
  readonly galaxyIndex: bigint;
  readonly sectorKey: bigint;
  readonly galacticObjectIndex: bigint;
}

interface RawEntry extends Omit<GalaxyKnowledgeMinorBodyCatalogEntry, 'parentSystemLocator'> {
  readonly parentSystemLocator: RawSystemLocator;
}

interface RawSnapshot {
  readonly galaxyIndex: bigint;
  readonly asteroids: readonly RawEntry[];
  readonly comets: readonly RawEntry[];
  readonly transNeptunianObjects: readonly RawEntry[];
  readonly capturedObjects: readonly RawEntry[];
}

function restoreEntry(raw: RawEntry): GalaxyKnowledgeMinorBodyCatalogEntry {
  // 41.7: migrate only the old derived compact candidate label, not IDs or physics.
  const oldCompact = legacyCompactCaptureProjection417(raw);
  return Object.freeze({
    ...raw,
    ...oldCompact,
    parentSystemLocator: new SystemLocator(
      raw.parentSystemLocator.galaxyIndex,
      raw.parentSystemLocator.sectorKey,
      raw.parentSystemLocator.galacticObjectIndex,
    ),
  });
}
