import { Habitability4110Panel } from '../scientific/habitability-4110-panel';
import { GenesisFieldInfo } from '../../ui/components/genesis-field-info/genesis-field-info';
import {colonyPlanetSkySourceHF14} from '../scientific-body-preview/colony-planet-sky-source';
import {injectDysonColonySky} from '../scientific-body-preview/dyson-colony-sky-source';
import { effect, signal } from '@angular/core';
import type { Vida9BiologyRecord } from '../../domain/life/vida9-biology-exploration';
import { PlanetConfirmedBiologyDataSource38BisT4 } from './planet-confirmed-biology-38bis-t4';
import { planetPreviewWithVerifiedBiology38BisT4 } from './planet-confirmed-preview-38bis-t4';
import { DiscoveryState } from '../../domain/discovery/discovery-state';
import { planetMoonColonizationView386b } from './planet-moon-colonization-38-6b';
import { PlanetMoonColonizationDataSource386b } from './planet-moon-colonization-data-source-38-6b';
import { Vida9FullSystemBiologyPanel } from '../scientific/vida9-full-system-biology-panel';
import { Vida3PrivateMicrobialRuntime } from '../runtime/vida3-private-microbial.runtime';
import { vida2SupportLabel } from '../../simulation/life/life-plausibility-physical-adapter-vida2';
import { Vida1CompactFiche } from '../scientific/vida-1-compact-fiche';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
} from '@angular/core';

import {
  ActivatedRoute,
  RouterLink,
} from '@angular/router';

import {
  GenesisScreen,
} from '../../ui/layout/genesis-screen/genesis-screen';

import {
  ArchiveDiscoveryDetailFacade,
  ArchiveDiscoveryLocatorKind,
} from '../genesis-archive/archive-discovery-detail.facade';

import {
  scientificRouteUniverseRef,
} from '../scientific/scientific-route-identity';
import { SystemMultihostGameCutover } from '../system/system-multihost-game-cutover';
import { SystemV2SingleScientificSession } from '../system/system-v2-single-scientific-session';
import { SystemCompactHostScientificSession } from '../system/system-compact-host-scientific-session';

import {
  ScientificBodyPreview,
} from '../scientific-body-preview/scientific-body-preview';

import {
  PlanetScientificCardAssembler,
  PlanetScientificFicheResolutionKind,
} from './planet-scientific-card';

@Component({
  selector:
    'app-planet-detail-page',

  standalone:
    true,

  imports: [
    GenesisFieldInfo,
    GenesisScreen,
    RouterLink,
    ScientificBodyPreview,
    Vida9FullSystemBiologyPanel,
    Habitability4110Panel,
  ],

  templateUrl:
    './planet-detail.html',

  styleUrl:
    './planet-detail.scss',

  changeDetection:
    ChangeDetectionStrategy.OnPush,
})
export class PlanetDetailPage
  implements OnInit {

  readonly vida2SupportLabel = vida2SupportLabel;

  private readonly vida3Private = inject(Vida3PrivateMicrobialRuntime);

  readonly facade =
    inject(
      ArchiveDiscoveryDetailFacade,
    );

  private readonly route =
    inject(
      ActivatedRoute,
    );

  readonly orbitalInfrastructureDebug = this.route.snapshot.queryParamMap.get('debugOrbital') === '1';

  private readonly requestedBodyIndex =
    parseNonNegativeBigIntOrNull(
      this
        .route
        .snapshot
        .paramMap
        .get(
          'bodyIndex',
        ),
    );

  readonly multihostSession = computed(() => {
    const model = this.facade.model();
    return model === null ? null : SystemMultihostGameCutover.sessionOrNull(model);
  });

  readonly compactSession = computed(() => {
    const model = this.facade.model();
    return model === null ? null : SystemCompactHostScientificSession.buildOrNull(model);
  });

  readonly v2SingleSession = computed(() => {
    const model = this.facade.model();
    return model === null || this.compactSession() !== null ? null : SystemV2SingleScientificSession.buildOrNull(model);
  });

  readonly colonyPlanetSkyHF14=computed(()=>colonyPlanetSkySourceHF14(this.facade.model(),()=>
    this.compactSession()?.scene??this.multihostSession()?.scene??this.v2SingleSession()?.scene??null));

  readonly dysonColonySky=injectDysonColonySky(()=>this.facade.model(),()=>
    this.compactSession()?.scene??this.multihostSession()?.scene??this.v2SingleSession()?.scene??null);

  readonly resolution =
    computed(
      () => {
        const model =
          this
            .facade
            .model();

        if (
          model ===
            null
        ) {
          return null;
        }

        if (
          this.requestedBodyIndex ===
            null
        ) {
          return Object.freeze({
            kind:
              PlanetScientificFicheResolutionKind.NOT_FOUND,
            reason:
              'El índice planetario indicado en la ruta no es válido.',
          } as const);
        }

        return this.compactSession()?.planetFiche(this.requestedBodyIndex) ??
          this.multihostSession()?.planetFiche(this.requestedBodyIndex) ??
          this.v2SingleSession()?.planetFiche(this.requestedBodyIndex) ??
          ((model.generatorVersionCode === 2 || model.generatorVersionCode === 3)
            ? PlanetScientificCardAssembler.build(model, this.requestedBodyIndex,
                { resolveDetailed: () => null })
            : PlanetScientificCardAssembler.build(model, this.requestedBodyIndex));
      },
    );

  /** 38.bis-T4: the Archive and the planet fiche must use the SAME persisted,
   * validated CT-0 planet record, just as moons do since 38.bis-a4. */
  private readonly planetBiologySource38BisT4=inject(PlanetConfirmedBiologyDataSource38BisT4);
  private readonly storedPlanetBiology38BisT4=signal<{
    readonly identityKey:string;readonly record:Vida9BiologyRecord|null;
  }|null>(null);

  private readonly planetBiologyRequest38BisT4=computed(()=>{
    const model=this.facade.model(),resolved=this.resolution(),body=this.requestedBodyIndex;
    if(!model || model.locatorKind!==ArchiveDiscoveryLocatorKind.SYSTEM ||
       model.discoveryState.code<DiscoveryState.CONFIRMED.code ||
       model.generatorVersionCode!==3 || body===null || resolved?.kind!=='AVAILABLE')return null;
    const request={confirmed:true,universeSeed:model.universeSeed,
      generatorVersionCode:model.generatorVersionCode,galaxyIndex:model.galaxyIndex,
      sectorKey:model.sectorKey,galacticObjectIndex:model.galacticObjectIndex,
      bodyIndex:body} as const;
    const identityKey=[model.universeSeed,model.generatorVersionCode,model.galaxyIndex,
      model.sectorKey,model.galacticObjectIndex,body].join('|');
    return {identityKey,request,generated:resolved.card.confirmedBiologyVIDA9??null};
  });

  private readonly planetBiologyLoad38BisT4=effect((onCleanup)=>{
    const context=this.planetBiologyRequest38BisT4();
    this.storedPlanetBiology38BisT4.set(null);
    if(!context)return;
    let obsolete=false;
    onCleanup(()=>{obsolete=true;});
    void (async()=>{
      let record=await this.planetBiologySource38BisT4.read(context.request);
      if(!record && context.generated){
        // The confirmed fiche may be opened before the async VIDA.9 indexer
        // inserts the record. Preserve an existing immutable row if present.
        // Never overwrite a different historic CT-0 projection.
        try {
          await this.vida3Private.ensureBiologyVIDA9(context.generated);
          record=await this.planetBiologySource38BisT4.read(context.request);
        }catch { /* A historical mismatch is UNKNOWN, not zero colonies. */ }
      }
      if(!obsolete)this.storedPlanetBiology38BisT4.set({identityKey:context.identityKey,record});
    })().catch(()=>{
      if(!obsolete)this.storedPlanetBiology38BisT4.set({identityKey:context.identityKey,record:null});
    });
  });

  readonly persistedPlanetPending38BisT4=computed(()=>{
    const context=this.planetBiologyRequest38BisT4();
    return context!==null && this.storedPlanetBiology38BisT4()?.identityKey!==context.identityKey;
  });
  readonly verifiedPlanetBiology38BisT4=computed(()=>{
    const context=this.planetBiologyRequest38BisT4();
    const value=this.storedPlanetBiology38BisT4();
    return context && value?.identityKey===context.identityKey?value.record:null;
  });
  readonly planetPreview38BisT4=computed(()=>{
    const resolved=this.resolution();
    if(resolved?.kind!=='AVAILABLE')return null;
    return planetPreviewWithVerifiedBiology38BisT4(
      resolved.card.preview,this.verifiedPlanetBiology38BisT4());
  });

  private readonly lunarColonySource386b = inject(PlanetMoonColonizationDataSource386b);
  private readonly lunarColonyCounts386b = signal<ReadonlyMap<number,number|null>|null>(null);

  /** Only verified counts; planet/multihost/compact cards keep their current contracts. */
  readonly lunarColonyView386b = computed(() => {
    const result=this.resolution();
    const moons=result?.kind==='AVAILABLE'?result.card.sections.allMoons:[];
    return planetMoonColonizationView386b(moons.map(m=>m.moonIndex),
      result?.kind==='AVAILABLE'?(result.card.sections.totalMoonCount??moons.length):0,
      this.lunarColonyCounts386b());
  });

  private readonly lunarColonyLoad386b = effect((onCleanup) => {
    const model=this.facade.model();
    const result=this.resolution();
    // A prior route's census must never remain visible during another load.
    this.lunarColonyCounts386b.set(null);
    if (!model || model.locatorKind!==ArchiveDiscoveryLocatorKind.SYSTEM ||
        model.discoveryState.code<DiscoveryState.CONFIRMED.code ||
        model.generatorVersionCode!==3 || this.requestedBodyIndex===null ||
        result?.kind!=='AVAILABLE' || result.card.sections.allMoons.length===0) return;
    const request={confirmed:true,universeSeed:model.universeSeed,
      generatorVersionCode:model.generatorVersionCode,galaxyIndex:model.galaxyIndex,
      sectorKey:model.sectorKey,galacticObjectIndex:model.galacticObjectIndex,
      bodyIndex:this.requestedBodyIndex,
      moonIndices:result.card.sections.allMoons.map(m=>m.moonIndex)} as const;
    let stale=false;
    onCleanup(()=>{stale=true;});
    void this.lunarColonySource386b.read(request).then(counts=>{
      if(!stale)this.lunarColonyCounts386b.set(counts);
    }).catch(()=>{
      if(!stale)this.lunarColonyCounts386b.set(null);
    });
  });

  readonly compactSections = computed(() => {
    const result = this.resolution();
    return result?.kind === 'AVAILABLE'
      ? Vida1CompactFiche.planet(result.card.sections.sections)
      : [];
  });

  /** VIDA.3: private deterministic insert, never expose a biosphere to player knowledge. */
  private readonly vida3Persistence = effect(() => {
    const model = this.facade.model();
    const resolved = this.resolution();
    if (!model || model.generatorVersionCode !== 3 || this.requestedBodyIndex === null ||
        resolved?.kind !== 'AVAILABLE' || !resolved.card.vida2) return;
    const identity = {
      universeSeed: model.universeSeed,
      generatorVersionCode: model.generatorVersionCode,
      kind: 'PLANET',
      galaxyIndex: model.galaxyIndex.toString(),
      sectorKey: model.sectorKey.toString(),
      galacticObjectIndex: model.galacticObjectIndex.toString(),
      bodyIndex: this.requestedBodyIndex.toString(),
      moonIndex: null,
    } as const;
    const calibrated = resolved.card.ecologicalCalibrationVIDA5c;
    const ecosystem = resolved.card.privateEcosystemVIDA6;
    const civilization = resolved.card.privateCivilizationVIDA7;
    const colonization = resolved.card.privateColonizationVIDA8;
    const biology9 = resolved.card.confirmedBiologyVIDA9;
    void this.vida3Private.ensure(identity, resolved.card.vida2)
      .then(() => calibrated ? this.vida3Private.ensureCalibrated(calibrated) : undefined)
      .then(() => ecosystem ? this.vida3Private.ensureEcosystem(ecosystem) : undefined)
      .then(() => civilization ? this.vida3Private.ensureIntelligenceCivilization(civilization) : undefined)
      .then(() => colonization ? this.vida3Private.ensureColonization(colonization) : undefined)
      .then(() => biology9 ? this.vida3Private.ensureBiologyVIDA9(biology9) : undefined)
      .catch((error: unknown) => {
        // Never claim that private Ground Truth has been saved if IndexedDB rejects it.
        console.error('VIDA.3–VIDA.8 private biology save failed', error);
      });
  });

  readonly systemRoute =
    computed(
      () => {
        const model =
          this
            .facade
            .model();

        if (
          model ===
            null
        ) {
          return null;
        }

        return [
          '/system',
          model.galaxyIndex.toString(),
          model.sectorKey.toString(),
          model.galacticObjectIndex.toString(),
        ] as const;
      },
    );

  readonly archiveRoute =
    computed(
      () => {
        const model =
          this
            .facade
            .model();

        if (
          model ===
            null
        ) {
          return null;
        }

        return [
          '/archive/system',
          model.galaxyIndex.toString(),
          model.sectorKey.toString(),
          model.galacticObjectIndex.toString(),
        ] as const;
      },
    );

  planetSectionHref(
    sectionId:
      string,
  ): string | null {

    const model =
      this
        .facade
        .model();

    if (
      model ===
        null ||
      this.requestedBodyIndex ===
        null
    ) {
      return null;
    }

    const path =
      [
        '',
        'system',
        model.galaxyIndex.toString(),
        model.sectorKey.toString(),
        model.galacticObjectIndex.toString(),
        'planet',
        this.requestedBodyIndex.toString(),
      ]
        .map(
          (segment, index) =>
            index === 0
              ? segment
              : encodeURIComponent(
                  segment,
                ),
        )
        .join('/');

    const query =
      new URLSearchParams({
        u:
          model.routeUniverseRef ??
          scientificRouteUniverseRef(
            model.universeSeed,
            model.generatorVersionCode,
          ),
      })
        .toString();

    return `${path}?${query}#planet-section-${encodeURIComponent(sectionId)}`;
  }

  moonRoute(
    moonIndex:
      number,
  ): readonly string[] | null {

    const model =
      this
        .facade
        .model();

    if (
      model ===
        null ||
      this.requestedBodyIndex ===
        null ||
      !Number.isInteger(
        moonIndex,
      ) ||
      moonIndex <
        0
    ) {
      return null;
    }

    return Object.freeze([
      '/system',
      model.galaxyIndex.toString(),
      model.sectorKey.toString(),
      model.galacticObjectIndex.toString(),
      'planet',
      this.requestedBodyIndex.toString(),
      'moon',
      moonIndex.toString(),
    ]);
  }

  readonly rutaBaseEspecies = computed((): readonly string[] | null => {
    const model = this.facade.model();
    return model && this.requestedBodyIndex !== null
      ? ['/system',model.galaxyIndex.toString(),model.sectorKey.toString(),
          model.galacticObjectIndex.toString(),'planet',this.requestedBodyIndex.toString(),'species']
      : null;
  });

  readonly sourceQueryParams =
    computed(
      () => {
        const model =
          this
            .facade
            .model();

        if (
          model ===
            null
        ) {
          return null;
        }

        return Object.freeze({
          u:
            model.routeUniverseRef ??
            scientificRouteUniverseRef(
              model.universeSeed,
              model.generatorVersionCode,
            ),
        });
      },
    );

  ngOnInit():
    void {

    void this
      .facade
      .load({
        locatorKind:
          ArchiveDiscoveryLocatorKind.SYSTEM,

        galaxyIndex:
          this
            .route
            .snapshot
            .paramMap
            .get(
              'galaxyIndex',
            ),

        sectorKey:
          this
            .route
            .snapshot
            .paramMap
            .get(
              'sectorKey',
            ),

        galacticObjectIndex:
          this
            .route
            .snapshot
            .paramMap
            .get(
              'galacticObjectIndex',
            ),

        universeRef:
          this
            .route
            .snapshot
            .queryParamMap
            .get(
              'u',
            ),

        universeSeed:
          this
            .route
            .snapshot
            .queryParamMap
            .get(
              'seed',
            ),

        generatorVersionCode:
          this
            .route
            .snapshot
            .queryParamMap
            .get(
              'version',
            ),

        includeStellarSystemScientificProgression:
          false,

        stellarSystemEntryKind:
          null,
      });
  }
}

function parseNonNegativeBigIntOrNull(
  value:
    string | null,
): bigint | null {

  if (
    value ===
      null ||
    !/^(0|[1-9]\d*)$/.test(
      value,
    )
  ) {
    return null;
  }

  try {
    return BigInt(
      value,
    );
  } catch {
    return null;
  }
}
