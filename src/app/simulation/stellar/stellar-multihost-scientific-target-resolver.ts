import { PlanetaryHistoricalRuntime31Fi1 } from '../planetary-history/planetary-historical-runtime-31-f-i-1';
import { BodyLocator, MoonLocator } from '../../domain/generation/procedural-locator';
import { type UniverseGenerationKey } from '../../domain/generation/universe-generation-key';
import { GeneratorVersion } from '../../domain/generation/generator-version';
import {
  PlanetScientificTargetResolver,
  type PlanetScientificIdentitySource,
  type PlanetScientificResolvedTarget,
} from '../planetary/planet-scientific-target-resolver';
import {
  MoonScientificTargetResolver,
  type MoonScientificResolvedTarget,
} from '../planetary/moon-scientific-target-resolver';
import { StellarDesignationGenerator } from './stellar-designation-generator';
import { multihostPhysicalSourceKey } from './stellar-multihost-physical-source-key';
import { type GeneratedMultipleHost, type GeneratedPublicPlanet } from './stellar-multihost-formation';
import { StellarMultihostPublicTargetIndex } from './stellar-multihost-public-target-index';
import {
  stellarMultihostPublicMoonDesignation,
  stellarMultihostPublicPlanetDesignation,
} from './stellar-multihost-public-designation';

/**
 * Stage 5: read-only bridge from ONE generated physical aggregate to the
 * existing 26.3/26.4/26.5 scientific primitives. The same aggregate must
 * eventually be supplied to the renderer and scientific routes atomically.
 *
 * This resolver deliberately has NO global fallback: it cannot accidentally
 * resolve an internal B/C/P seed or return a legacy V1 body for an unknown
 * public locator. It does not switch any persisted route over by itself.
 */
export class StellarMultihostScientificTargetResolver {
  private readonly index: StellarMultihostPublicTargetIndex;
  private readonly parentDesignation: string;

  /** Adapter for MoonScientificCardAssembler's pre-existing injection seam. */
  readonly moonCardResolver: Readonly<{
    resolveDetailed: (key: UniverseGenerationKey, locator: BodyLocator, moonIndex: bigint) => MoonScientificResolvedTarget | null;
    resolveHostPlanetDetailed: (key: UniverseGenerationKey, locator: BodyLocator) => PlanetScientificResolvedTarget | null;
  }>;

  constructor(private readonly source: GeneratedMultipleHost) {
    this.index = StellarMultihostPublicTargetIndex.build(source);
    this.parentDesignation = StellarDesignationGenerator.generate(
      multihostPhysicalSourceKey(source.parentGenerationKey), source.parentLocator,
    ).name;
    this.moonCardResolver = Object.freeze({
      resolveDetailed: (key: UniverseGenerationKey, locator: BodyLocator, moonIndex: bigint) =>
        this.resolveMoonDetailed(key, locator, moonIndex),
      resolveHostPlanetDetailed: (key: UniverseGenerationKey, locator: BodyLocator) =>
        this.resolveDetailed(key, locator),
    });
  }

  resolve(generationKey: UniverseGenerationKey, locator: BodyLocator): PlanetScientificIdentitySource | null {
    const entry = this.findPlanet(generationKey, locator);
    return entry === null ? null : this.identity(entry);
  }

  /** Matches the existing planet card's injectable resolveDetailed contract. */
  resolveDetailed(generationKey: UniverseGenerationKey, locator: BodyLocator): PlanetScientificResolvedTarget | null {
    const entry = this.findPlanet(generationKey, locator);
    if (entry === null) return null;
    const projected = PlanetScientificTargetResolver.projectGenerated(
      this.identity(entry), entry.planet, entry.atmosphere, entry.moonSystem,
      this.retainedStellarReference(entry),
      { multiplicity: this.source.multiplicity.name as 'BINARY' | 'TRIPLE', component: entry.host },
      this.source.parentGenerationKey.generatorVersion.code,
    );
    return this.withPublicMoonDesignations(projected, entry);
  }

  /** Matches the existing moon card's optional host-planet resolver contract. */
  resolveHostPlanetDetailed(
    generationKey: UniverseGenerationKey, locator: BodyLocator,
  ): PlanetScientificResolvedTarget | null {
    return this.resolveDetailed(generationKey, locator);
  }

  /** Moon index is local to its public host planet; minor moons lack detailed data. */
  resolveMoonDetailed(
    generationKey: UniverseGenerationKey, planetLocator: BodyLocator, moonIndex: bigint,
  ): MoonScientificResolvedTarget | null {
    if (!this.matchesKey(generationKey) || moonIndex < 0n || moonIndex > BigInt(Number.MAX_SAFE_INTEGER) ||
      this.index.resolvePlanet(planetLocator) === null) return null;
    const publicMoon = this.index.resolveMoon(new MoonLocator(
      planetLocator.galaxyIndex, planetLocator.sectorKey, planetLocator.galacticObjectIndex,
      planetLocator.bodyIndex, moonIndex,
    ));
    if (publicMoon === null || publicMoon.relevantMoon === null) return null;
    // Existing moon projection consumes the EXACT same planet's already
    // materialized moon science; there is no second MoonGenerator invocation.
    const resolved = MoonScientificTargetResolver.resolveDetailed(
      generationKey, planetLocator, moonIndex,
      { resolveDetailed: (key, locator) => this.resolveDetailed(key, locator) },
    );
    if (resolved === null) return null;
    // Public B/C/P planet ordinals refer to slots in the parent system,
    // whereas 32.F.2c/3/4/5 models retain the private physical host ordinal.
    // The 32.F.6b validator must receive BOTH identifiers. Take the private
    // one exclusively from the indexed source population, never from the
    // ocean being validated or from an inferred public slot.
    return Object.freeze({
      ...resolved,
      physicalHostPlanetOrdinal: publicMoon.parent.sourcePlanetOrdinal,
    });
  }

  /** Phase-15 sources were materialized by the atomic V2 formation, not regenerated. */
  private retainedStellarReference(entry: GeneratedPublicPlanet) {
    // V3's coeval formation is real, but evolved current luminosity and
    // mass-loss orbital history are NOT source-backed yet. Never attach
    // a V2-style *dated* planetary history based on progenitor references.
    if (this.source.parentGenerationKey.generatorVersion === GeneratorVersion.V3) {
      return undefined;
    }
    if (entry.host !== 'AB') {
      const source = this.source.components.find(c => c.label === entry.host);
      return source ? Object.freeze({ physical: source.physical, lifetime: source.lifetime }) : undefined;
    }
    // P-type uses the greater-mass A/B source as its phase-16 primary. The
    // 31.F.i.3 model independently verifies all companions are coeval before
    // allowing a joint history. Distinct private-seed ages fail closed.
    const [a, b] = this.source.components;
    if (!a || !b) return undefined;
    const primary = a.physical.initialMassSolar >= b.physical.initialMassSolar ? a : b;
    return Object.freeze({ physical: primary.physical, lifetime: primary.lifetime });
  }

  private findPlanet(generationKey: UniverseGenerationKey, locator: BodyLocator): GeneratedPublicPlanet | null {
    if (!this.matchesKey(generationKey)) return null;
    return this.index.resolvePlanet(locator);
  }

  private matchesKey(key: UniverseGenerationKey): boolean {
    return key.equals(this.source.parentGenerationKey);
  }

  private withPublicMoonDesignations(
    target: PlanetScientificResolvedTarget,
    entry: GeneratedPublicPlanet,
  ): PlanetScientificResolvedTarget {
    const relevantMoons = Object.freeze(target.detail.moons.relevantMoons.map(moon => Object.freeze({
      ...moon,
      designation: stellarMultihostPublicMoonDesignation(
        this.parentDesignation, entry.host, entry.sourcePlanetOrdinal, moon.moonOrdinal,
      ),
    })));
    // Identity-only V3 moons retain their private physical lineage, just like
    // relevant moons. Publish the same parent-system alias without changing
    // their ordinal, index, or the absence of detailed physics.
    const minorMoonIdentities = target.detail.moons.minorMoonIdentities;
    const publicMinorMoonIdentities = minorMoonIdentities === undefined
      ? undefined
      : Object.freeze(minorMoonIdentities.map(moon => Object.freeze({
          ...moon,
          designation: stellarMultihostPublicMoonDesignation(
            this.parentDesignation, entry.host, entry.sourcePlanetOrdinal, moon.moonOrdinal,
          ),
        })));
    const publicTarget = Object.freeze({
      ...target,
      detail: Object.freeze({
        ...target.detail,
        moons: Object.freeze({
          ...target.detail.moons,
          relevantMoons,
          ...(publicMinorMoonIdentities === undefined ? {} : { minorMoonIdentities: publicMinorMoonIdentities }),
        }),
      }),
    });
    // Forward the private WeakMap record across the presentation-only alias;
    // never attach private environmental history to the public DTO.
    PlanetaryHistoricalRuntime31Fi1.forwardPrivateTarget(target, publicTarget);
    return publicTarget;
  }

  private identity(entry: GeneratedPublicPlanet): PlanetScientificIdentitySource {
    return Object.freeze({
      locator: entry.publicLocator,
      planetOrdinal: Number(entry.publicLocator.bodyIndex) + 1,
      // Parent-system names are public aliases. Internal child universe keys,
      // planet seeds and private child system designations never reach cards.
      designation: stellarMultihostPublicPlanetDesignation(
        this.parentDesignation, entry.host, entry.sourcePlanetOrdinal,
      ),
      hostSystemDesignation: this.parentDesignation,
      orbitTopology: entry.planet.hostPlanetarySystem.architecture.orbitTopology,
      hostPlanetCount: this.index.planets.length,
    });
  }
}
