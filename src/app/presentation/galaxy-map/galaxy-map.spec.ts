import {
  TestBed,
} from '@angular/core/testing';

import {
  provideRouter,
} from '@angular/router';

import {
  vi,
} from 'vitest';

import {
  KnownDiscovery,
} from '../../domain/discovery/known-discovery';

import {
  DiscoveryState,
} from '../../domain/discovery/discovery-state';

import {
  SectorLocator,
  SystemLocator,
} from '../../domain/generation/procedural-locator';

import {
  GeneratorVersion,
} from '../../domain/generation/generator-version';

import {
  UniverseGenerationKey,
} from '../../domain/generation/universe-generation-key';

import {
  GalaxyType,
} from '../../domain/universe/galaxy-type';

import {
  UniverseSeed,
} from '../../domain/universe/universe-seed';

import {
  type GalacticMapCameraState,
} from './galactic-map-camera-controller';

import {
  EXPLORATION_SECTOR_PROGRESS_RUNTIME,
} from '../runtime/exploration-sector-progress.runtime';

import {
  GENESIS_LOCAL_REPOSITORIES,
  type GenesisLocalRepositories,
} from '../runtime/genesis-local-repositories';

import {
  DEFAULT_UNIVERSE_SEED,
} from '../universe/universe-seed.facade';

import {
  GALACTIC_MAP_SCENE_RUNTIME_FACTORY,
  GalacticMapWorkerStatus,
  type GalacticMapSceneRuntime,
} from './galactic-map-scene';

import {
  GalacticMapLodLevel,
} from './galactic-map-visible-sector-lod';

import {
  GalacticMapPage,
} from './galaxy-map';

describe(
  'GalacticMapPage',
  () => {
    const generationKey =
      new UniverseGenerationKey(
        UniverseSeed.parse(
          DEFAULT_UNIVERSE_SEED,
        ),
        GeneratorVersion.V1,
      );

    const repositories:
      GenesisLocalRepositories =
      {
        universeRepository: {
          async createIfAbsent() {
            return false;
          },

          async exists() {
            return true;
          },

          async getAll() {
            return [
              generationKey,
            ];
          },

          async delete() {
            return false;
          },
        },

        navigationRepository: {
          async getNavigation() {
            return {
              activeGalaxyIndex:
                0n,

              recentGalaxyIndices:
                [],
            };
          },

          async setNavigation() {},
        },

        pointsRepository: {
          async getGlobalDiscoveryPoints() {
            throw new Error(
              '10.9 page must not read PD.',
            );
          },

          async setGlobalDiscoveryPoints() {},

          async getGalaxyDiscoveryPoints() {
            throw new Error(
              '10.9 page must not read galaxy PD.',
            );
          },

          async setGalaxyDiscoveryPoints() {},
        },

        discoveryRepository: {
          async getState() {
            return DiscoveryState
              .DISCOVERED;
          },

          async setState() {},

          async getKnownDiscoveries() {
            return [
              new KnownDiscovery(
                generationKey,
                new SectorLocator(
                  0n,
                  0n,
                ),
                DiscoveryState.DETECTED,
              ),
              new KnownDiscovery(
                generationKey,
                new SystemLocator(
                  0n,
                  0n,
                  0n,
                ),
                DiscoveryState.DETECTED,
              ),
            ];
          },

          async getKnownDiscoveriesInSector() {
            throw new Error(
              '10.9 page must not query or materialize physical sector content.',
            );
          },
        },
      };

    afterEach(
      () => {
        vi.restoreAllMocks();
      },
    );

    beforeEach(
      async () => {
        let cameraState:
          GalacticMapCameraState =
          Object.freeze({
            distance:
              3.5,
            azimuthRadians:
              0,
            polarRadians:
              0.9,
            targetX:
              0,
            targetY:
              0,
            targetZ:
              0,
            rotationEnabled:
              true,
          });

        let listener:
          ((state: GalacticMapCameraState) => void) | null =
          null;

        let galaxySpinRadians =
          0;

        let galaxySpinListener:
          ((radians: number) => void) | null =
          null;

        const runtime:
          GalacticMapSceneRuntime =
          {
            resize() {},

            render() {
              return {
                particleCount:
                  12_000,
              };
            },

            cameraState() {
              return cameraState;
            },

            galaxySpinRadians() {
              return galaxySpinRadians;
            },

            setCameraStateListener(
              value,
            ) {
              listener =
                value;
            },

            setGalaxySpinStateListener(
              value,
            ) {
              galaxySpinListener =
                value;

              galaxySpinListener?.(
                galaxySpinRadians,
              );
            },

            setLodStateListener(
              value,
            ) {
              value?.(
                Object.freeze({
                  sourceParticleCount:
                    182_000,
                  materializedParticleCount:
                    12_000,
                  visibleSectorCount:
                    84,
                  activeSectorCount:
                    112,
                  lodLevel:
                    GalacticMapLodLevel.OVERVIEW,
                  particleRetentionRatio:
                    0.88,
                  cacheEntryCount:
                    1,
                }),
              );
            },

            setWorkerStateListener(
              value,
            ) {
              value?.(
                Object.freeze({
                  status:
                    GalacticMapWorkerStatus.READY,
                  runtime:
                    'worker',
                  requestRevision:
                    3,
                  appliedRevision:
                    3,
                  pending:
                    false,
                }),
              );
            },

            setRotationEnabled(
              enabled,
            ) {
              cameraState =
                Object.freeze({
                  ...cameraState,
                  rotationEnabled:
                    enabled,
                });

              listener?.(
                cameraState,
              );
            },

            setLayerVisibility() {},

            resetView() {
              galaxySpinRadians =
                0;

              galaxySpinListener?.(
                galaxySpinRadians,
              );
            },

            selectDiscoveryMarkerAt() {
              return null;
            },

            selectAt() {
              return null;
            },

            selectSectorAt() {
              return null;
            },

            clearSelection() {},

            clearSectorSelection() {},

            dispose() {},
          };

        await TestBed
          .configureTestingModule({
            imports: [
              GalacticMapPage,
            ],

            providers: [
              provideRouter(
                [],
              ),

              {
                provide:
                  EXPLORATION_SECTOR_PROGRESS_RUNTIME,

                useValue: {
                  async commitResolvedResult() {
                    throw new Error(
                      'Unexpected inline sector exploration in this rendering test.',
                    );
                  },
                },
              },

              {
                provide:
                  GENESIS_LOCAL_REPOSITORIES,

                useValue:
                  repositories,
              },

              {
                provide:
                  GALACTIC_MAP_SCENE_RUNTIME_FACTORY,

                useValue: () =>
                  runtime,
              },
            ],
          })
          .compileComponents();
      },
    );

    async function renderedPage():
      Promise<HTMLElement> {

      const fixture =
        TestBed.createComponent(
          GalacticMapPage,
        );

      fixture.detectChanges();

      await fixture
        .componentInstance
        .facade
        .refresh();

      fixture.detectChanges();

      return fixture
        .nativeElement as
          HTMLElement;
    }

    it(
      'should expose the point-10.9 worker-backed map while preserving visible-sector LOD, marker navigation and relative position',
      async () => {
        const element =
          await renderedPage();

        expect(
          element.querySelector(
            '[data-testid="galaxy-map-page"]',
          ),
        ).toBeTruthy();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-scene"]',
          ),
        ).toBeTruthy();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-origin-operational-access"]',
          )?.textContent,
        ).toContain(
          'ACCESO NATAL',
        );

        expect(
          element.querySelector(
            '[data-testid="galactic-map-canvas"]',
          ),
        ).toBeTruthy();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-controls"]',
          ),
        ).toBeTruthy();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-rotation-toggle"]',
          ),
        ).toBeTruthy();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-reset-view"]',
          ),
        ).toBeTruthy();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-exploration-coverage"]',
          ),
        ).toBeTruthy();

        expect(
          element
            .querySelector(
              '[data-testid="galactic-map-scene"]',
            )
            ?.getAttribute(
              'data-explored-sector-count',
            ),
        ).toBe(
          '1',
        );

        expect(
          element.querySelector(
            '[data-testid="galactic-map-explored-sector-count"]',
          )?.textContent,
        ).toContain(
          '1',
        );

        expect(element.querySelector('[data-testid="galactic-map-markers"]')).toBeNull();
        expect(element.querySelector('[data-testid="galactic-map-unexplored-sector-count"]')).toBeTruthy();


        expect(
          element.querySelector(
            '[data-testid="galactic-map-layers"]',
          ),
        ).toBeTruthy();

        expect(element.querySelector('[data-testid="galactic-map-lod-status"]')).toBeNull();

        expect(
          element
            .querySelector(
              '[data-testid="galactic-map-scene"]',
            )
            ?.getAttribute(
              'data-lod-level',
            ),
        ).toBe(
          'OVERVIEW',
        );

        expect(
          element
            .querySelector(
              '[data-testid="galactic-map-scene"]',
            )
            ?.getAttribute(
              'data-worker-status',
            ),
        ).toBe(
          'READY',
        );

        expect(
          element
            .querySelector(
              '[data-testid="galactic-map-scene"]',
            )
            ?.getAttribute(
              'data-worker-runtime',
            ),
        ).toBe(
          'worker',
        );

        expect(
          element.querySelectorAll(
            '[data-testid^="galactic-map-layer-"]',
          ),
        ).toHaveLength(
          7,
        );

        expect(
          element.querySelector(
            '[data-testid="galactic-map-active-galaxy"]',
          )?.textContent,
        ).toContain(
          'Elixisis',
        );

        expect(element.querySelector('[data-testid="galactic-map-active-galaxy-index"]')).toBeNull();
      },
      30_000,
    );

    it(
      'should show the known galaxy name inside the scene and remove the external context card',
      async () => {
        const element = await renderedPage();
        const scene = element.querySelector('[data-testid="galactic-map-scene"]');
        expect(scene?.querySelector('[data-testid="galactic-map-active-galaxy"]')?.textContent).toContain('Elixisis');
        expect(scene?.textContent).not.toContain('THREE.JS / WEBGL2 / INTERACTIVO');
        expect(element.querySelector('[data-testid="galactic-map-context"]')).toBeNull();
        expect(element.querySelector('[data-testid="galactic-map-designation"]')).toBeNull();
      },
    );

    it(
      'should keep an external visited galaxy on its fiche without materializing the scene',
      async () => {
        vi.spyOn(
          repositories.navigationRepository,
          'getNavigation',
        ).mockResolvedValue({
          activeGalaxyIndex:
            7n,
          recentGalaxyIndices:
            [
              0n,
            ],
        });

        vi.spyOn(
          repositories.discoveryRepository,
          'getState',
        ).mockResolvedValue(
          DiscoveryState.VISITED,
        );

        vi.spyOn(
          repositories.discoveryRepository,
          'getKnownDiscoveries',
        ).mockResolvedValue([]);

        const element =
          await renderedPage();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-scene"]',
          ),
        ).toBeNull();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-detailed-scene-restricted"]',
          )?.textContent,
        ).toContain(
          'solo permite consultar su ficha',
        );

        expect(
          element.querySelector(
            '[data-testid="galactic-map-open-galaxy-fiche"]',
          )?.getAttribute(
            'href',
          ),
        ).toBe(
          '/galaxies/7',
        );
        expect(element.querySelector('[data-testid="galaxy-map-open-fiche-link"]')?.getAttribute('href'))
          .toBe('/galaxies/7');
      },
    );

    it(
      'should render an external catalogued galaxy as a read-only map',
      async () => {
        vi.spyOn(
          repositories.navigationRepository,
          'getNavigation',
        ).mockResolvedValue({
          activeGalaxyIndex:
            7n,
          recentGalaxyIndices:
            [
              0n,
            ],
        });

        vi.spyOn(
          repositories.discoveryRepository,
          'getState',
        ).mockResolvedValue(
          DiscoveryState.CATALOGUED,
        );

        vi.spyOn(
          repositories.discoveryRepository,
          'getKnownDiscoveries',
        ).mockResolvedValue([]);

        const element =
          await renderedPage();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-scene"]',
          ),
        ).toBeTruthy();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-read-only-notice"]',
          )?.textContent,
        ).toContain(
          'MAPA DE CONSULTA',
        );

        // GALMAP-UI-R1a: la leyenda antigua se eliminó por diseño.
        // El modo de consulta sigue identificado en su aviso específico.
        expect(
          element.querySelector(
            '[data-testid="galactic-map-read-only-notice"]',
          )?.textContent,
        ).toContain(
          'La galaxia está Catalogada',
        );

        // Un mapa catalogado permite inspección, no exploración por bloques.
        expect(element.querySelector('[data-testid="galaxy-map-open-fiche-link"]')?.getAttribute('href'))
          .toBe('/galaxies/7');

        expect(element.querySelector('[data-testid="galactic-map-block-toggle"]')).toBeNull();
        expect(
          element.querySelector(
            '[data-testid="galactic-map-block-controls"]',
          ),
        ).toBeNull();
      },
      30_000,
    );

    it(
      'should map every canonical GalaxyType to its Spanish UI label',
      () => {
        const fixture =
          TestBed.createComponent(
            GalacticMapPage,
          );

        const component =
          fixture.componentInstance;

        expect(
          component.galaxyTypeLabel(
            GalaxyType.BARRED_SPIRAL,
          ),
        ).toBe(
          'Espiral barrada',
        );

        expect(
          component.galaxyTypeLabel(
            GalaxyType.SPIRAL,
          ),
        ).toBe(
          'Espiral',
        );

        expect(
          component.galaxyTypeLabel(
            GalaxyType.ELLIPTICAL,
          ),
        ).toBe(
          'Elíptica',
        );

        expect(
          component.galaxyTypeLabel(
            GalaxyType.DWARF,
          ),
        ).toBe(
          'Enana',
        );

        expect(
          component.galaxyTypeLabel(
            GalaxyType.IRREGULAR,
          ),
        ).toBe(
          'Irregular',
        );
      },
    );

    it(
      'should preserve the consolidated presentation classes for the empty state',
      async () => {
        vi
          .spyOn(
            repositories
              .universeRepository,
            'getAll',
          )
          .mockResolvedValue(
            [],
          );

        const element =
          await renderedPage();

        const header =
          element.querySelector(
            '.galactic-map__header',
          );

        const homeLink =
          element.querySelector(
            '[data-testid="galaxy-map-home-link"]',
          );

        expect(element.querySelector('[data-testid="galaxy-map-open-fiche-link"]')).toBeNull();

        const emptyState =
          element.querySelector(
            '[data-testid="galaxy-map-empty"]',
          );

        const settingsLink =
          element.querySelector(
            '[data-testid="galaxy-map-settings-link"]',
          );

        expect(
          header?.classList.contains(
            'galactic-map__row',
          ),
        ).toBe(
          true,
        );

        expect(
          homeLink?.classList.contains(
            'galactic-map__link',
          ),
        ).toBe(
          true,
        );

        expect(
          emptyState?.classList.contains(
            'galactic-map__panel',
          ),
        ).toBe(
          true,
        );

        expect(
          emptyState?.classList.contains(
            'galactic-map__state',
          ),
        ).toBe(
          true,
        );

        expect(
          emptyState?.textContent,
        ).toContain(
          'SIN UNIVERSO ACTIVO',
        );

        expect(
          settingsLink?.classList.contains(
            'galactic-map__link',
          ),
        ).toBe(
          true,
        );

        expect(
          settingsLink?.getAttribute(
            'href',
          ),
        ).toBe(
          '/settings',
        );
      },
    );

    it(
      'should keep 10.7 relative position contextual while exposing the completed point-10.9 worker rendering boundary',
      async () => {
        const element =
          await renderedPage();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-controls"]',
          ),
        ).toBeTruthy();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-exploration-coverage"]',
          ),
        ).toBeTruthy();

        expect(element.querySelector('[data-testid="galactic-map-markers"]')).toBeNull();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-selection"]',
          ),
        ).toBeNull();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-layers"]',
          ),
        ).toBeTruthy();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-marker-link"]',
          ),
        ).toBeNull();

        expect(
          element.querySelector(
            '[data-testid="galactic-map-relative-position"]',
          ),
        ).toBeNull();

        expect(element.querySelector('[data-testid="galactic-map-point-boundary"]')).toBeNull();
      },
    );

    it(
      'should expose the existing real route back to Home',
      async () => {
        const element =
          await renderedPage();

        const link =
          element.querySelector(
            '[data-testid="galaxy-map-home-link"]',
          ) as HTMLAnchorElement | null;

        expect(
          link?.getAttribute(
            'href',
          ),
        ).toBe(
          '/',
        );

        const ficheLink = element.querySelector<HTMLAnchorElement>('[data-testid="galaxy-map-open-fiche-link"]');
        expect(ficheLink?.getAttribute('href')).toBe('/galaxies/0');
        expect(ficheLink?.parentElement).toBe(link?.parentElement);
        expect(ficheLink?.textContent?.trim()).toBe('Abrir ficha');
      },
    );
  },
);
