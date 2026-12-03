import {
  signal,
} from '@angular/core';

import {
  TestBed,
} from '@angular/core/testing';

import {
  provideRouter,
  ActivatedRoute,
  convertToParamMap,
} from '@angular/router';

import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';

import {
  DiscoveryState,
} from '../../domain/discovery/discovery-state';

import {
  ExplorationResultKind,
} from '../../domain/exploration/exploration-sector-result';

import {
  GalacticObjectScientificActionType,
} from '../../domain/galactic-object/galactic-object-scientific-action';

import {
  ObservationInstrumentType,
} from '../../domain/observation/observation-instrument';

import {
  StellarSystemScientificObservationRuleCode,
} from '../../simulation/observation/stellar-system-scientific-observation-catalog';


import {
  GalacticObjectScientificSubject,
  GalacticObjectScientificSurveyFamily,
} from '../../domain/galactic-object/galactic-object-scientific-subject';

import {
  ArchiveDiscoveryDetail,
} from './archive-discovery-detail';

import {
  ArchiveDiscoveryDetailFacade,
  ArchiveDiscoveryLocatorKind,
  type ArchiveDiscoveryDetailModel,
} from './archive-discovery-detail.facade';

import {
  ArchiveGalacticObjectKnowledgeLevel,
  ArchiveGalacticObjectRenderKind,
  type ArchiveGalacticObjectCardModel,
} from './archive-galactic-object-card';

import {
  ArchiveStellarSystemKnowledgeLevel,
  type ArchiveStellarSystemCardModel,
} from './archive-stellar-system-card';

describe(
  'ArchiveDiscoveryDetail',
  () => {
    const model:
      ArchiveDiscoveryDetailModel =
      Object.freeze({
        universeSeed:
          '7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B1',

        generatorVersionCode:
          1,

        routeUniverseRef:
          '96F17ABD83F31EF747FC750C996EB1C2',

        locatorKind:
          ArchiveDiscoveryLocatorKind.SYSTEM,

        locatorKindLabel:
          'SystemLocator',

        resultKind:
          ExplorationResultKind.SYSTEM,

        familyLabel:
          'Sistema',

        discoveryState:
          DiscoveryState.DETECTED,

        discoveryStateLabel:
          'Detectado',

        galaxyIndex:
          0n,

        sectorKey:
          0n,

        sectorX:
          0,

        sectorY:
          0,

        galacticObjectIndex:
          7n,

        proceduralIdentity:
          'G0 / S0 / O7',

        galacticObjectCard:
          null,

        stellarSystemCard:
          null,

        scientificAction:
          null,

        protoplanetaryDiskAnalysis:
          null,
      });

    let load:
      ReturnType<typeof vi.fn>;

    beforeEach(
      async () => {
        load =
          vi
            .fn()
            .mockResolvedValue(
              undefined,
            );

        await TestBed
          .configureTestingModule({
            imports: [
              ArchiveDiscoveryDetail,
            ],

            providers: [
              provideRouter(
                [],
              ),

              {
                provide:
                  ActivatedRoute,

                useValue: {
                  snapshot: {
                    data: {
                      archiveDiscoveryLocatorKind:
                        ArchiveDiscoveryLocatorKind.SYSTEM,
                    },

                    paramMap:
                      convertToParamMap({
                        galaxyIndex:
                          '0',
                        sectorKey:
                          '0',
                        galacticObjectIndex:
                          '7',
                      }),

                    queryParamMap:
                      convertToParamMap({
                        u:
                          '96F17ABD83F31EF747FC750C996EB1C2',
                      }),
                  },
                },
              },

              {
                provide:
                  ArchiveDiscoveryDetailFacade,

                useValue: {
                  state: () => ({
                    kind:
                      'content',
                    model,
                  }),

                  model: () =>
                    model,

                  errorMessage: () =>
                    '',

                  refreshRequired: () => false,
                  load,
                },
              },
            ],
          })
          .compileComponents();
      },
    );

    it(
      'should preserve the point-10.6 System Archive record while point 12.8 enhances only GalacticObject cards',
      () => {
        const fixture =
          TestBed.createComponent(
            ArchiveDiscoveryDetail,
          );

        fixture.detectChanges();

        expect(
          load,
        ).toHaveBeenCalledWith({
          locatorKind:
            ArchiveDiscoveryLocatorKind.SYSTEM,
          galaxyIndex:
            '0',
          sectorKey:
            '0',
          galacticObjectIndex:
            '7',
          universeRef:
            '96F17ABD83F31EF747FC750C996EB1C2',
          universeSeed:
            null,
          generatorVersionCode:
            null,
          includeStellarSystemScientificProgression:
            true,
          stellarSystemEntryKind:
            'DETAILED_CARD',
        });

        const element =
          fixture.nativeElement as
            HTMLElement;

        expect(
          element.querySelector(
            '[data-testid="archive-discovery-detail-record"]',
          )?.getAttribute(
            'data-result-kind',
          ),
        ).toBe(
          'SYSTEM',
        );

        expect(
          element.textContent,
        ).toContain(
          'Ficha científica del sistema',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-discovery-detail-universe-seed"]',
          ),
        ).toBeNull();

        expect(
          element.querySelector(
            '[data-testid="archive-discovery-detail-generator-version"]',
          ),
        ).toBeNull();

        expect(
          element.querySelector(
            '[data-testid="archive-discovery-detail-family"]',
          )?.textContent,
        ).toContain(
          'Sistema',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-discovery-detail-state"]',
          )?.textContent,
        ).toContain(
          'Detectado',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-discovery-detail-sector"]',
          )?.textContent,
        ).toContain(
          '(0, 0)',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-discovery-detail-identity"]',
          )?.textContent,
        ).toContain(
          'G0 / S0 / O7',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-discovery-detail-map-link"]',
          )?.getAttribute(
            'href',
          ),
        ).toBe(
          '/galaxy-map',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-discovery-detail-archive-link"]',
          )?.getAttribute(
            'href',
          ),
        ).toBe(
          '/archive',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-discovery-detail-boundary"]',
          )?.textContent,
        ).toContain(
          'únicamente conocimiento científico ya observado',
        );

        expect(
          element.textContent,
        ).not.toContain(
          'Ground Truth',
        );

        expect(
          element.textContent,
        ).not.toContain(
          'renderer-only',
        );
      },
    );

    it(
      'should execute stellar observations directly in the discovery fiche, refresh progress and expose SystemPage 3D',
      async () => {
        TestBed.resetTestingModule();

        const stellarSystemCard:
          ArchiveStellarSystemCardModel =
          Object.freeze({
            knowledgeLevel:
              ArchiveStellarSystemKnowledgeLevel.DETECTED,
            knowledgeLevelLabel:
              'Señal detectada',
            title:
              'Sistema estelar sin resolver',
            summary:
              'Existe una fuente estelar persistente, todavía sin resolver.',
            nextScientificStep:
              'Resolver naturaleza, identidad y arquitectura básica.',
            multiplicityLabel:
              null,
            componentCount:
              null,
            systemFacts:
              Object.freeze([]),
            components:
              Object.freeze([]),
            orbits:
              Object.freeze([]),
            circumbinaryFacts:
              Object.freeze([]),
            habitabilityFacts:
              Object.freeze([]),
            render:
              Object.freeze({
                accessibleLabel:
                  'Señal estelar detectada sin resolver.',
                knowledgeLevel:
                  ArchiveStellarSystemKnowledgeLevel.DETECTED,
                multiplicity:
                  null,
                components:
                  Object.freeze([]),
                innerOrbitEccentricity:
                  null,
                outerOrbitEccentricity:
                  null,
                stableHabitableZoneFraction:
                  null,
                hasStableHabitableZone:
                  false,
              }),
          });

        const ruleCode =
          StellarSystemScientificObservationRuleCode
            .RESOLVE_NATURE_OPTICAL;

        const baseCampaign =
          Object.freeze({
            discoveryState:
              DiscoveryState.DETECTED,
            discoveryStateLabel:
              'Detectado',
            stageLabel:
              'Resolución del descubrimiento',
            completionPercent:
              0,
            satisfiedRequirementCount:
              0,
            totalRequirementCount:
              3,
            evidenceCount:
              0,
            globalDiscoveryPoints:
              1_880n,
            galaxyDiscoveryPoints:
              402n,
            dimensions:
              Object.freeze([]),
            actions:
              Object.freeze([
                Object.freeze({
                  ruleCode,
                  label:
                    'Resolver naturaleza estelar',
                  dimensionLabel:
                    'Naturaleza estelar',
                  instrumentLabel:
                    'Óptico',
                  selectedLevelRank:
                    2,
                  minimumLevelRank:
                    1,
                  isAvailable:
                    true,
                  isCompleted:
                    false,
                  pendingRequirements:
                    Object.freeze([]),
                }),
              ]),
            stageAction:
              Object.freeze({
                label:
                  'Resolver descubrimiento del sistema',
                description:
                  'Integra la etapa en una sola campaña.',
                buttonLabel:
                  'RESOLVER DESCUBRIMIENTO',
                pendingObservationCount:
                  1,
                completedObservationCount:
                  0,
                totalObservationCount:
                  1,
                instrumentSummary:
                  'Óptico · L2',
                isAvailable:
                  true,
                isComplete:
                  false,
                pendingRequirements:
                  Object.freeze([]),
              }),
          });

        const modelSignal =
          signal<ArchiveDiscoveryDetailModel>(
            Object.freeze({
              ...model,
              stellarSystemCard,
              stellarSystemScientificCampaign:
                baseCampaign,
            }),
          );

        const performStellarSystemStageObservation =
          vi
            .fn()
            .mockImplementation(
              async () => {
                const current =
                  modelSignal();

                modelSignal.set(
                  Object.freeze({
                    ...current,
                    stellarSystemScientificCampaign:
                      Object.freeze({
                        ...baseCampaign,
                        completionPercent:
                          25,
                        satisfiedRequirementCount:
                          1,
                        evidenceCount:
                          1,
                        actions:
                          Object.freeze([
                            Object.freeze({
                              ...baseCampaign.actions[0]!,
                              isCompleted:
                                true,
                            }),
                          ]),
                        stageAction:
                          Object.freeze({
                            ...baseCampaign.stageAction!,
                            pendingObservationCount:
                              0,
                            completedObservationCount:
                              1,
                            isAvailable:
                              false,
                            isComplete:
                              true,
                          }),
                      }),
                  }),
                );
              },
            );

        await TestBed
          .configureTestingModule({
            imports: [
              ArchiveDiscoveryDetail,
            ],
            providers: [
              provideRouter([]),
              {
                provide:
                  ActivatedRoute,
                useValue: {
                  snapshot: {
                    data: {
                      archiveDiscoveryLocatorKind:
                        ArchiveDiscoveryLocatorKind.SYSTEM,
                    },
                    paramMap:
                      convertToParamMap({
                        galaxyIndex:
                          '0',
                        sectorKey:
                          '0',
                        galacticObjectIndex:
                          '7',
                      }),
                    queryParamMap:
                      convertToParamMap({
                        seed:
                          '7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B1',
                        version:
                          '1',
                      }),
                  },
                },
              },
              {
                provide:
                  ArchiveDiscoveryDetailFacade,
                useValue: {
                  state: () => ({
                    kind:
                      'content',
                    model:
                      modelSignal(),
                  }),
                  model:
                    modelSignal.asReadonly(),
                  errorMessage: () =>
                    '',
                  actionPending: () =>
                    false,
                  refreshRequired: () => false,
                  actionFeedback: () =>
                    null,
                  actionError: () =>
                    null,
                  performStellarSystemStageObservation,
                  performScientificAction:
                    vi.fn(),
                  load:
                    vi.fn()
                      .mockResolvedValue(
                        undefined,
                      ),
                },
              },
            ],
          })
          .compileComponents();

        const fixture =
          TestBed.createComponent(
            ArchiveDiscoveryDetail,
          );

        fixture.detectChanges();

        const element =
          fixture.nativeElement as
            HTMLElement;

        const actionButton =
          element.querySelector<HTMLButtonElement>(
            '[data-testid="archive-stellar-system-stage-action-button"]',
          );

        expect(
          actionButton?.disabled,
        ).toBe(false);

        expect(
          element.querySelector(
            '[data-testid="archive-stellar-system-campaign-percent"]',
          )?.textContent,
        ).toContain(
          '0%',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-stellar-system-system-page-link"]',
          )?.getAttribute(
            'href',
          ),
        ).toContain(
          '/system/0/0/7',
        );

        const systemPageHref =
          element.querySelector<HTMLAnchorElement>(
            '[data-testid="archive-stellar-system-system-page-link"]',
          )?.getAttribute(
            'href',
          ) ??
          '';

        expect(
          systemPageHref,
        ).toContain(
          'u=96F17ABD83F31EF747FC750C996EB1C2',
        );
        expect(
          systemPageHref,
        ).not.toContain(
          'seed=',
        );

        // HF18: both navigation bars expose the same destinations without
        // duplicating test IDs or discarding the active universe reference.
        const topNavigation = element.querySelector<HTMLElement>(
          '[data-testid="archive-system-navigation-top"]',
        );
        const bottomNavigation = element.querySelector<HTMLElement>(
          '[data-testid="archive-discovery-detail-navigation-bottom"]',
        );
        const topLinks = Array.from(topNavigation?.querySelectorAll('a') ?? []);
        const bottomLinks = Array.from(bottomNavigation?.querySelectorAll('a') ?? []);
        expect(topLinks).toHaveLength(4);
        expect(bottomLinks).toHaveLength(4);
        expect(topLinks.map(link => link.getAttribute('href'))).toEqual(
          bottomLinks.map(link => link.getAttribute('href')),
        );
        expect(topLinks[0]?.getAttribute('href')).toBe(systemPageHref);
        expect(topLinks[1]?.getAttribute('href')).toContain('/observatory/system/0/0/7');
        expect(topLinks[1]?.getAttribute('href')).toContain('u=96F17ABD83F31EF747FC750C996EB1C2');
        expect(topLinks[2]?.getAttribute('href')).toBe('/galaxy-map');
        expect(topLinks[3]?.getAttribute('href')).toBe('/archive');
        const navigationIds = [...topLinks, ...bottomLinks].map(link => link.getAttribute('data-testid'));
        expect(new Set(navigationIds).size).toBe(8);

        actionButton?.click();

        expect(
          performStellarSystemStageObservation,
        ).toHaveBeenCalledTimes(
          1,
        );

        fixture.detectChanges();

        const appliedButton =
          element.querySelector<HTMLButtonElement>(
            '[data-testid="archive-stellar-system-stage-action-button"]',
          );

        expect(
          appliedButton?.disabled,
        ).toBe(true);

        expect(
          appliedButton?.textContent,
        ).toContain(
          'ETAPA COMPLETADA',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-stellar-system-campaign-percent"]',
          )?.textContent,
        ).toContain(
          '25%',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-stellar-system-evidence-count"]',
          )?.textContent,
        ).toContain(
          '1',
        );
      },
    );

    it(
      'should render the point-12.8 procedural GalacticObject card and only its authorized physical facts',
      async () => {
        TestBed.resetTestingModule();

        const galacticObjectCard:
          ArchiveGalacticObjectCardModel =
          Object.freeze({
            coarseFamily:
              GalacticObjectScientificSurveyFamily.EXTREME_OBJECT,

            scientificSubject:
              GalacticObjectScientificSubject.SUPERNOVA_REMNANT,

            knowledgeLevel:
              ArchiveGalacticObjectKnowledgeLevel.CATALOGUED,

            knowledgeLevelLabel:
              'Caracterización catalogada',

            title:
              'Remanente de supernova',

            summary:
              'La onda de choque está caracterizada.',

            nextScientificStep:
              'Confirmación evolutiva del remanente',

            facts:
              Object.freeze([
                Object.freeze({
                  label:
                    'Radio',
                  value:
                    '12,4 pc',
                }),
              ]),

            scientificSections:
              Object.freeze([
                Object.freeze({
                  id:
                    'shock',
                  title:
                    'Onda de choque',
                  summary:
                    'Morfología y estado físico actual de la expansión.',
                  facts:
                    Object.freeze([
                      Object.freeze({
                        label:
                          'Radio',
                        value:
                          '12,4 pc',
                      }),
                    ]),
                }),
              ]),

            render:
              Object.freeze({
                kind:
                  ArchiveGalacticObjectRenderKind.SUPERNOVA_REMNANT,
                knowledgeLevel:
                  ArchiveGalacticObjectKnowledgeLevel.CATALOGUED,
                seed:
                  'GENESIS-12.8-ARCHIVE-COMPONENT',
                accessibleLabel:
                  'Representación científica de Remanente de supernova',
                variant:
                  'SHELL',
                scale:
                  0.5,
                density:
                  0.5,
                energy:
                  0.7,
                concentration:
                  0.5,
              }),
          });

        const performScientificAction =
          vi.fn()
            .mockResolvedValue(
              undefined,
            );

        const galacticModel:
          ArchiveDiscoveryDetailModel =
          Object.freeze({
            ...model,
            locatorKind:
              ArchiveDiscoveryLocatorKind.GALACTIC_OBJECT,
            locatorKindLabel:
              'GalacticObjectLocator',
            resultKind:
              ExplorationResultKind.EXTREME_OBJECT,
            familyLabel:
              'Objeto extremo',
            discoveryState:
              DiscoveryState.CATALOGUED,
            discoveryStateLabel:
              'Catalogado',
            galacticObjectIndex:
              0n,
            proceduralIdentity:
              'G0 / S0 / O0',
            galacticObjectCard,

            scientificAction:
              Object.freeze({
                actionType:
                  GalacticObjectScientificActionType.SUPERNOVA_REMNANT_EVOLUTION_CONFIRMATION,
                label:
                  'Confirmación evolutiva del remanente',
                targetDiscoveryStateLabel:
                  'Confirmado',
                awardedDiscoveryPoints:
                  96,
                minimumInstrumentLevelRank:
                  4,
                instrumentOptions:
                  Object.freeze([
                    Object.freeze({
                      instrumentType:
                        ObservationInstrumentType.RADIO,
                      label:
                        'Radio',
                      minimumLevelRank:
                        4,
                      highestUnlockedLevelRank:
                        4,
                      isAvailable:
                        true,
                      statusLabel:
                        'Disponible',
                    }),
                  ]),
                selectedInstrumentType:
                  ObservationInstrumentType.RADIO,
                selectedInstrumentLabel:
                  'Radio',
                canExecute:
                  true,
                pendingRequirements:
                  null,
                buttonLabel:
                  'Realizar confirmación',
              }),
          });

        const galacticModelSignal =
          signal<ArchiveDiscoveryDetailModel>(
            galacticModel,
          );

        await TestBed
          .configureTestingModule({
            imports: [
              ArchiveDiscoveryDetail,
            ],

            providers: [
              provideRouter(
                [],
              ),

              {
                provide:
                  ActivatedRoute,

                useValue: {
                  snapshot: {
                    data: {
                      archiveDiscoveryLocatorKind:
                        ArchiveDiscoveryLocatorKind.GALACTIC_OBJECT,
                    },

                    paramMap:
                      convertToParamMap({
                        galaxyIndex:
                          '0',
                        sectorKey:
                          '0',
                        galacticObjectIndex:
                          '0',
                      }),

                    queryParamMap:
                      convertToParamMap({
                        seed:
                          '7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B1',
                        version:
                          '1',
                      }),
                  },
                },
              },

              {
                provide:
                  ArchiveDiscoveryDetailFacade,

                useValue: {
                  state: () => ({
                    kind:
                      'content',
                    model:
                      galacticModelSignal(),
                  }),

                  model:
                    galacticModelSignal,

                  errorMessage: () =>
                    '',

                  actionPending: () =>
                    false,
                  refreshRequired: () => false,

                  actionFeedback: () =>
                    null,

                  actionError: () =>
                    null,

                  performScientificAction,

                  load:
                    vi.fn()
                      .mockResolvedValue(
                        undefined,
                      ),
                },
              },
            ],
          })
          .compileComponents();

        const fixture =
          TestBed.createComponent(
            ArchiveDiscoveryDetail,
          );

        fixture.detectChanges();

        const element =
          fixture.nativeElement as
            HTMLElement;

        expect(
          element.textContent,
        ).toContain(
          'Ficha científica del objeto galáctico',
        );

        expect(
          element.textContent,
        ).not.toContain(
          'Ficha de descubrimiento',
        );

        for (
          const internalLabel
          of [
            '12.8',
            'Ground Truth',
            'DiscoveryState',
            'renderer-only',
            'IDENTIDAD PROCEDURAL PERSISTENTE',
            'SECTOR KEY',
            'ÍNDICE PROCEDURAL',
          ]
        ) {
          expect(
            element.textContent,
          ).not.toContain(
            internalLabel,
          );
        }

        expect(
          element.textContent,
        ).toContain(
          'REFERENCIA DEL ARCHIVO',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-galactic-object-card"]',
          )?.getAttribute(
            'data-scientific-subject',
          ),
        ).toBe(
          'SUPERNOVA_REMNANT',
        );

        expect(
          element.querySelector(
            '[data-testid="galactic-object-procedural-render"]',
          ),
        ).toBeTruthy();

        expect(
          element.querySelector(
            '[data-testid="archive-galactic-object-title"]',
          )?.textContent,
        ).toContain(
          'Remanente de supernova',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-galactic-object-physical-facts"]',
          )?.textContent,
        ).toContain(
          '12,4 pc',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-galactic-object-scientific-fiche"]',
          )?.textContent,
        ).toContain(
          'Onda de choque',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-galactic-object-physical-restricted"]',
          ),
        ).toBeNull();

        const actionButton =
          element.querySelector<HTMLButtonElement>(
            '[data-testid="archive-galactic-object-action-button"]',
          );

        expect(
          element.querySelector(
            '[data-testid="archive-galactic-object-action-reward"]',
          )?.textContent,
        ).toContain(
          '+96 PD',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-galactic-object-action-availability"]',
          )?.textContent,
        ).toContain(
          'ACCIÓN CIENTÍFICA DISPONIBLE',
        );

        actionButton?.click();

        expect(
          performScientificAction,
        ).toHaveBeenCalledTimes(
          1,
        );

        galacticModelSignal.set(
          Object.freeze({
            ...galacticModel,
            scientificAction:
              Object.freeze({
                ...galacticModel.scientificAction!,
                actionType:
                  GalacticObjectScientificActionType.EXTREME_OBJECT_SURVEY,
                label:
                  'Caracterización del núcleo galáctico activo',
                awardedDiscoveryPoints:
                  24,
                minimumInstrumentLevelRank:
                  2,
                instrumentOptions:
                  Object.freeze([
                    Object.freeze({
                      instrumentType:
                        ObservationInstrumentType.RADIO,
                      label:
                        'Radio',
                      minimumLevelRank:
                        2,
                      highestUnlockedLevelRank:
                        1,
                      isAvailable:
                        false,
                      statusLabel:
                        'Bloqueado · faltan 936 PD',
                    }),
                    Object.freeze({
                      instrumentType:
                        ObservationInstrumentType.X_RAY,
                      label:
                        'Rayos X',
                      minimumLevelRank:
                        2,
                      highestUnlockedLevelRank:
                        1,
                      isAvailable:
                        false,
                      statusLabel:
                        'Bloqueado · faltan 4936 PD y faltan 2 hitos científicos',
                    }),
                    Object.freeze({
                      instrumentType:
                        ObservationInstrumentType.GAMMA_RAY,
                      label:
                        'Rayos gamma',
                      minimumLevelRank:
                        2,
                      highestUnlockedLevelRank:
                        1,
                      isAvailable:
                        false,
                      statusLabel:
                        'Bloqueado · faltan 7436 PD y faltan 3 hitos científicos',
                    }),
                  ]),
                selectedInstrumentType:
                  null,
                selectedInstrumentLabel:
                  null,
                canExecute:
                  false,
                pendingRequirements:
                  Object.freeze({
                    instrumentLabel:
                      'Radio',
                    minimumLevelRank:
                      2,
                    items:
                      Object.freeze([
                        '936 PD adicionales',
                      ]),
                  }),
              }),
          }),
        );

        fixture.detectChanges();

        expect(
          element.querySelector(
            '[data-testid="archive-galactic-object-action-availability"]',
          )?.textContent,
        ).toContain(
          'ACCIÓN CIENTÍFICA BLOQUEADA',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-galactic-object-action-button"]',
          ),
        ).toBeNull();

        const blockedCopy =
          element.querySelector(
            '[data-testid="archive-galactic-object-action-blocked"]',
          )?.textContent ??
          '';

        expect(
          blockedCopy,
        ).toContain(
          'Radio · Nivel 2',
        );

        expect(
          blockedCopy,
        ).toContain(
          '936 PD adicionales',
        );

        expect(
          blockedCopy,
        ).not.toContain(
          'no dispone de un instrumento compatible',
        );

        expect(
          element.querySelectorAll(
            '.archive-discovery-detail__instrument-list li',
          ),
        ).toHaveLength(
          3,
        );

        galacticModelSignal.set(
          Object.freeze({
            ...galacticModel,
            generatorVersionCode:
              2,
            discoveryState:
              DiscoveryState.CONFIRMED,
            discoveryStateLabel:
              'Confirmado',
            galacticObjectCard:
              Object.freeze({
                ...galacticObjectCard,
                scientificSubject:
                  GalacticObjectScientificSubject.ACTIVE_GALACTIC_NUCLEUS,
                knowledgeLevel:
                  ArchiveGalacticObjectKnowledgeLevel.CONFIRMED,
                knowledgeLevelLabel:
                  'Confirmación completa',
                nextScientificStep:
                  'Confirmar la galaxia y observar el disco de acreción desde su ficha',
              }),
            scientificAction:
              null,
            extremeScientificCompletion:
              Object.freeze({
                studies:
                  Object.freeze([
                    Object.freeze({
                      code: 'ACCRETION_DISK_28_1',
                      phaseLabel: '28.1',
                      label: 'Observar disco de acreción',
                      completed: true,
                      completedLabel: 'Evidencia científica registrada',
                      pendingLabel: 'Pendiente',
                    }),
                    Object.freeze({
                      code: 'EVENT_HORIZON_28_2',
                      phaseLabel: '28.2',
                      label: 'Aproximación externa al horizonte',
                      completed: false,
                      completedLabel: 'Simulación exterior completada y registrada',
                      pendingLabel: 'Pendiente · completar la aproximación exterior al límite seguro',
                    }),
                  ]),
                completedStudies: 1,
                totalStudies: 2,
                completionPercent: 50,
                complete: false,
                rewardDiscoveryPoints: 750n,
                rewardGranted: false,
                rewardGrantedNow: false,
              }),
            extremeScientificEpistemicBoundary:
              Object.freeze({
                evidence:
                  Object.freeze([
                    Object.freeze({
                      code: 'ACCRETION_DISK_28_1',
                      label: '28.1 · Observación del disco de acreción',
                      detail: 'Solo una campaña persistida cuenta como evidencia.',
                    }),
                  ]),
                verifiableModels:
                  Object.freeze([
                    Object.freeze({
                      code: 'SCHWARZSCHILD_EXTERIOR_28_2',
                      label: '28.2 · Aproximación exterior verificable',
                      detail: 'Solo se simula el dominio exterior.',
                    }),
                  ]),
                excludedSpeculation:
                  Object.freeze([
                    Object.freeze({
                      code: 'RENDERER_IS_NOT_EVIDENCE',
                      label: 'El renderer no es evidencia',
                      detail: 'La escena visual no aporta observaciones científicas.',
                    }),
                    Object.freeze({
                      code: 'NO_EVENT_HORIZON_INTERIOR',
                      label: 'Interior del horizonte excluido',
                      detail: 'No se simula el interior causalmente inaccesible.',
                    }),
                  ]),
                completionPolicy:
                  'La especulación nunca concede completitud ni PD.',
              }),
          }),
        );

        fixture.detectChanges();

        expect(
          element.querySelector(
            '[data-testid="archive-extreme-scientific-completion"]',
          )?.textContent,
        ).toContain(
          '1 / 2 estudios completados',
        );

        expect(
          element.querySelector(
            '[data-testid="archive-extreme-scientific-completion-reward-pending"]',
          )?.textContent,
        ).toContain(
          '+750 PD',
        );

        const scientificBoundary =
          element.querySelector(
            '[data-testid="archive-extreme-scientific-boundary"]',
          );

        expect(scientificBoundary?.textContent).toContain(
          '28.8 · LÍMITES CIENTÍFICOS',
        );
        expect(scientificBoundary?.textContent).toContain(
          'EVIDENCIA OBSERVACIONAL',
        );
        expect(scientificBoundary?.textContent).toContain(
          'MODELO / SIMULACIÓN VERIFICABLE',
        );
        expect(scientificBoundary?.textContent).toContain(
          'ESPECULACIÓN EXCLUIDA',
        );
        expect(
          element.querySelector(
            '[data-testid="archive-extreme-scientific-boundary-completion-policy"]',
          )?.textContent,
        ).toContain(
          'nunca concede completitud ni PD',
        );

        const galaxyLink =
          element.querySelector<HTMLAnchorElement>(
            '[data-testid="archive-active-nucleus-galaxy-link"]',
          );

        expect(galaxyLink?.textContent).toContain(
          'Abrir ficha galáctica para observar el disco',
        );
        expect(galaxyLink?.getAttribute('href')).toContain(
          '/galaxies/0',
        );
      },
    );
  },
);
