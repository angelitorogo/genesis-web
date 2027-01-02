import { Routes } from '@angular/router';

export const genesisRoutes: Routes = [
  {
    path: 'laboratory/dyson',
    loadComponent: () => import('./presentation/laboratory/dyson/dyson-laboratory')
      .then(module => module.DysonLaboratoryPage),
    title: 'Esferas de Dyson | Laboratorios GENESIS',
  },
  {
    path: 'laboratorio/colvis1',
    loadComponent: () => import('./presentation/colvis1-laboratory/colvis1-laboratory')
      .then(module => module.Colvis1Laboratory),
    title: 'Arquitectura colonial | Laboratorio GENESIS',
  },
  // VIDA38_2OE5B_LAB_INDEX: acceso directo desde el índice de Laboratorio.
  {
    path: 'laboratorio/reptilianos-civilizados',
    loadComponent: () => import('./presentation/life-species-visual/vida38-reptilian-gallery-laboratory-38-2oe5b.component').then(m => m.Vida38ReptilianGalleryLaboratory38OE5BComponent),
  },
  // GENESIS 32.11: demo sintÃ©tica, no historia canÃ³nica del jugador.
  {
    path: 'laboratory/planetary-history',
    loadComponent: () => import('./presentation/planetary-history/planetary-history-lab-32-11')
      .then(module => module.PlanetaryHistoryLab32_11),
    title: 'Timeline histÃ³rico | Laboratorio GENESIS',
  },
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import(
        './presentation/home/home'
      ).then(
        (module) => module.Home,
      ),
    title: 'GENESIS',
  },
  {
    path: 'exploration',
    loadComponent: () =>
      import(
        './presentation/exploration/exploration'
      ).then(
        (module) => module.Exploration,
      ),
    title: 'Exploración | GENESIS',
  },
  {
    path: 'galaxy-map',
    loadComponent: () =>
      import(
        './presentation/galaxy-map/galaxy-map'
      ).then(
        (module) => module.GalacticMapPage,
      ),
    title: 'Mapa galáctico | GENESIS',
  },
  {
    path: 'system/:galaxyIndex/:sectorKey/:galacticObjectIndex/minor-body/:minorBodyKind/:proceduralId',
    loadComponent: () =>
      import(
        './presentation/minor-body-detail/minor-body-detail'
      ).then(
        (module) => module.MinorBodyDetailPage,
      ),
    title: 'Ficha de asteroide / cometa | GENESIS',
  },
  {
    path: 'system/:galaxyIndex/:sectorKey/:galacticObjectIndex/planet/:bodyIndex/moon/:moonIndex/species/:speciesId',
    loadComponent: () => import('./presentation/life-species-detail/life-species-detail')
      .then(module => module.LifeSpeciesDetailPage),
    title: 'Ficha de especie lunar | GENESIS',
  },
  {
    path: 'system/:galaxyIndex/:sectorKey/:galacticObjectIndex/planet/:bodyIndex/species/:speciesId',
    loadComponent: () => import('./presentation/life-species-detail/life-species-detail')
      .then(module => module.LifeSpeciesDetailPage),
    title: 'Ficha de especie | GENESIS',
  },
  {
    path: 'system/:galaxyIndex/:sectorKey/:galacticObjectIndex/planet/:bodyIndex/moon/:moonIndex',
    loadComponent: () =>
      import(
        './presentation/moon-detail/moon-detail'
      ).then(
        (module) => module.MoonDetailPage,
      ),
    title: 'Ficha de luna | GENESIS',
  },
  {
    path: 'system/:galaxyIndex/:sectorKey/:galacticObjectIndex/planet/:bodyIndex',
    loadComponent: () =>
      import(
        './presentation/planet-detail/planet-detail'
      ).then(
        (module) => module.PlanetDetailPage,
      ),
    title: 'Ficha de planeta | GENESIS',
  },
  {
    path: 'system/:galaxyIndex/:sectorKey/:galacticObjectIndex',
    loadComponent: () =>
      import(
        './presentation/system/system'
      ).then(
        (module) => module.SystemPage,
      ),
    title: 'Sistema estelar | GENESIS',
  },
  {
    path: 'galaxies/:galaxyIndex/knowledge/:category',
    loadComponent: () =>
      import(
        './presentation/galaxy-knowledge-catalog/galaxy-knowledge-catalog'
      ).then(
        (module) => module.GalaxyKnowledgeCatalogPage,
      ),
    title: 'Explorador de conocimiento galáctico | GENESIS',
  },
  {
    path: 'galaxies/:galaxyIndex/water-worlds',
    loadComponent: () =>
      import(
        './presentation/galaxy-water-world-index/galaxy-water-world-index'
      ).then(
        (module) => module.GalaxyWaterWorldIndexPage,
      ),
    title: 'Mundos con agua líquida | GENESIS',
  },
  {
    path: 'galaxies/:galaxyIndex/water-moons',
    loadComponent: () =>
      import(
        './presentation/galaxy-water-moon-index/galaxy-water-moon-index'
      ).then(
        (module) => module.GalaxyWaterMoonIndexPage,
      ),
    title: 'Lunas con agua | GENESIS',
  },
  {
    path: 'galaxies/:galaxyIndex',
    loadComponent: () =>
      import(
        './presentation/galaxy-detail/galaxy-detail'
      ).then(
        (module) => module.GalaxyDetailPage,
      ),
    title: 'Ficha general de galaxia | GENESIS',
  },
  {
    path: 'galaxies',
    loadComponent: () =>
      import(
        './presentation/discovered-galaxies/discovered-galaxies'
      ).then(
        (module) => module.DiscoveredGalaxiesPage,
      ),
    title: 'Galaxias descubiertas | GENESIS',
  },
  {
    path: 'archive/system/:galaxyIndex/:sectorKey/:galacticObjectIndex',
    data: {
      archiveDiscoveryLocatorKind:
        'system',
    },
    loadComponent: () =>
      import(
        './presentation/genesis-archive/archive-discovery-detail'
      ).then(
        (module) => module.ArchiveDiscoveryDetail,
      ),
    title: 'Ficha de sistema | Archivo GENESIS',
  },
  {
    path: 'archive/galactic-object/:galaxyIndex/:sectorKey/:galacticObjectIndex',
    data: {
      archiveDiscoveryLocatorKind:
        'galactic-object',
    },
    loadComponent: () =>
      import(
        './presentation/genesis-archive/archive-discovery-detail'
      ).then(
        (module) => module.ArchiveDiscoveryDetail,
      ),
    title: 'Ficha de objeto galáctico | Archivo GENESIS',
  },
  {
    path: 'archive/catalog/:category',
    loadComponent: () =>
      import('./presentation/genesis-archive/genesis-archive')
        .then(module => module.GenesisArchive),
    title: 'Catálogo universal | Archivo GENESIS',
  },
  {
    path: 'archive',
    loadComponent: () =>
      import(
        './presentation/genesis-archive/genesis-archive'
      ).then(
        (module) => module.GenesisArchive,
      ),
    title: 'Archivo GENESIS',
  },
  {
    path: 'observatory/system/:galaxyIndex/:sectorKey/:galacticObjectIndex',
    data: {
      observatoryTargetKind:
        'system',
    },
    loadComponent: () =>
      import(
        './presentation/observatory/observatory'
      ).then(
        (module) => module.Observatory,
      ),
    title: 'Observación de sistema | GENESIS',
  },
  {
    path: 'observatory',
    loadComponent: () =>
      import(
        './presentation/observatory/observatory'
      ).then(
        (module) => module.Observatory,
      ),
    title: 'Observatorio | GENESIS',
  },
  {
    path: 'laboratory/galaxies',
    loadComponent: () =>
      import(
        './presentation/laboratory/galaxies/galaxy-laboratory'
      ).then(
        (module) => module.GalaxyLaboratoryPage,
      ),
    title: 'Galaxias | Laboratorios GENESIS',
  },
  {
    path: 'laboratory/galactic-objects',
    loadComponent: () =>
      import(
        './presentation/laboratory/galactic-objects/galactic-object-laboratory'
      ).then(
        (module) => module.GalacticObjectLaboratoryPage,
      ),
    title: 'Objetos galácticos | Laboratorios GENESIS',
  },
  {
    path: 'laboratory/spectroscopy',
    loadComponent: () =>
      import(
        './presentation/spectroscopy-validation/spectroscopy-validation'
      ).then(
        (module) => module.SpectroscopyValidationPage,
      ),
    title: 'Espectroscopía | Laboratorios GENESIS',
  },
  {
    path: 'laboratory/stellar-systems/fiche-qa',
    loadComponent: () =>
      import(
        './presentation/laboratory/stellar-systems/fiche-qa/stellar-system-fiche-qa'
      ).then(
        (module) => module.StellarSystemFicheQaPage,
      ),
    title: 'Ficha estrella/sistema 26.2 | QA GENESIS',
  },
  {
    path: 'laboratory/stellar-systems',
    loadComponent: () =>
      import(
        './presentation/laboratory/stellar-systems/stellar-system-laboratory'
      ).then(
        (module) => module.StellarSystemLaboratoryPage,
      ),
    title: 'Sistemas estelares | Laboratorios GENESIS',
  },
  {
    path: 'laboratory/planetary-formation',
    loadComponent: () =>
      import(
        './presentation/laboratory/planetary-formation/planetary-formation-laboratory'
      ).then(
        (module) => module.PlanetaryFormationLaboratoryPage,
      ),
    title: 'Formación planetaria | Laboratorios GENESIS',
  },
  {
    path: 'laboratory',
    loadComponent: () =>
      import(
        './presentation/laboratory/laboratory'
      ).then(
        (module) => module.LaboratoryPage,
      ),
    title: 'Laboratorios | GENESIS',
  },
  {
    path: 'spectroscopy-validation',
    pathMatch: 'full',
    redirectTo: 'laboratory/spectroscopy',
  },
  {
    path: 'scientific-exploration',
    loadComponent: () => import('./presentation/scientific-exploration/scientific-exploration')
      .then(module => module.ScientificExploration),
    title: 'Hitos científicos | GENESIS',
  },
  {
    path: 'statistics',
    loadComponent: () =>
      import(
        './presentation/statistics/statistics'
      ).then(
        (module) => module.Statistics,
      ),
    title: 'Estadísticas | GENESIS',
  },
  {
    path: 'codes',
    loadComponent: () =>
      import('./presentation/codes/codes').then((module) => module.CodesPage),
    title: 'Códigos | GENESIS',
  },
  {
    path: 'settings',
    loadComponent: () =>
      import(
        './presentation/settings/settings'
      ).then(
        (module) => module.Settings,
      ),
    title: 'Ajustes | GENESIS',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
