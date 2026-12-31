import { describe, expect, it } from 'vitest';
import { GeneratorVersion } from '../../domain/generation/generator-version';
import { BodyLocator, SystemLocator } from '../../domain/generation/procedural-locator';
import { UniverseGenerationKey } from '../../domain/generation/universe-generation-key';
import { UniverseSeed } from '../../domain/universe/universe-seed';
import { planetSurfaceWaterRegimeForCoverage01 } from '../../domain/planetary/planet-surface-water-regime';
import { StellarMultihostFormation } from '../../simulation/stellar/stellar-multihost-formation';
import { StellarMultihostScientificTargetResolver } from '../../simulation/stellar/stellar-multihost-scientific-target-resolver';
import { PlanetScientificSectionsAssembler } from './planet-scientific-sections';
import type { PlanetScientificResolvedTarget } from '../../simulation/planetary/planet-scientific-target-resolver';
import { MoonScientificSectionsAssembler } from '../moon-detail/moon-scientific-sections';
import { compactMoonSectionsVIDA9e } from '../moon-detail/moon-scientific-compact-vida9e';
import { surfaceHydrologySummary39, surfaceHydrologyAt39 } from '../infrastructure/surface-hydrology-39';
import { buildCryosurfMask1 } from '../infrastructure/surface-cryosurf1';
import { volsurf1Province, sampleVolsurf1 } from '../infrastructure/surface-volcanism-volsurf1';
import { surfaceGeologyProfile39 } from '../infrastructure/surface-global-geology-39';
import { buildSystemSceneMoonPresentationV1 } from '../system/system-scene-moon-presentation';
import { buildSystemSceneMoonTextureV1 } from '../system/system-scene-moon-texture';
import { buildMoonSurfaceMorphologyD } from '../system/system-scene-moon-geomorphology';
import { buildSystemScenePlanetSurfacePresentationV1 } from '../system/system-scene-planet-surface-presentation';
import { buildSystemScenePlanetSurfaceTextureV1 } from '../system/system-scene-planet-surface-texture';

const seed = new UniverseGenerationKey(UniverseSeed.parse('7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5'), GeneratorVersion.V3);
const riakis = 42949672974n, baetia = -30064771048n;
function resolver(sector: bigint) {
  const source = StellarMultihostFormation.generateOrNull(seed, new SystemLocator(0n, sector, 0n));
  if (!source) throw new Error('Falta el sistema múltiple V3 de regresión');
  return new StellarMultihostScientificTargetResolver(source);
}
const locator = (sector: bigint, index: bigint) => new BodyLocator(0n, sector, 0n, index);
function planetField(target: PlanetScientificResolvedTarget, label: string) {
  const f = PlanetScientificSectionsAssembler.build(target).sections.flatMap(s => s.fields).find(f => f.label === label);
  if (!f) throw new Error(`Campo ausente: ${label}`);
  return f;
}

describe('GENESIS 41.5 — agua, hielo, actividad interna y representación CT-0', () => {
  it('Baetia: distingue mares, líquido no persistente, mundo criogénico y volcánico sin modificar el snapshot', () => {
    const r = resolver(baetia);
    for (const [index, type, regime, persistent] of [[12n,'ROCKY','SEAS',true],[0n,'VOLCANIC','LOCAL_LIQUID',false],[4n,'ICE','NONE',false],[8n,'VOLCANIC','NONE',false]] as const) {
      const t = r.resolveDetailed(seed, locator(baetia,index))!;
      const d = t.detail, before = JSON.stringify(d);
      expect(d.general.planetType).toBe(type);
      expect(d.surface.surfaceWaterRegime).toBe(regime);
      expect(d.surface.hasPersistentSurfaceLiquidWater).toBe(persistent);
      expect(planetField(t,'Índice de inventario de agua').note).toContain('no es una fracción másica');
      expect(planetField(t,'Distribución hielo / líquido / vapor').note).toContain('inventario accesible');
      expect(planetField(t,'Cobertura de hielo').note).toContain('no determina el espesor');
      expect(planetField(t,'Cobertura de agua').note).toContain('no masa ni profundidad');
      if (index === 0n) expect(planetField(t,'Cobertura de agua').note).toContain('Cobertura potencial');
      if (index === 4n) {
        expect(d.surface.surfaceIceCoverageFraction01).toBe(1);
        expect(d.surface.surfaceLiquidWaterCoverageFraction01).toBe(0);
        expect(planetField(t,'Cobertura de agua').note).toContain('Hielo de alta presión posible');
      }
      if (index === 8n) expect(planetField(t,'Vulcanismo').note).toContain('No determina cobertura de lava');
      expect(JSON.stringify(d)).toBe(before);
    }
  });
  it('no certifica persistencia cuando falta evidencia o el modelo de fases no converge; conserva las magnitudes', () => {
    const t = resolver(baetia).resolveDetailed(seed, locator(baetia,12n))!;
    const d = t.detail;
    const unknown = {...t, detail:{...d, atmosphere:{...d.atmosphere, retainedGasComposition:[]}}};
    expect(planetField(unknown,'Agua líquida superficial').note).toContain('faltan datos suficientes');
    const tooCold = {...t, detail:{...d, climate:{...d.climate,meanSurfaceTemperatureKelvin:100}}};
    expect(planetField(tooCold,'Agua líquida superficial').value).toBe('Persistencia no acreditada');
    const nonConverged = {...t, detail:{...d, surface:{...d.surface,pre33WaterPhaseLimitation:'NON_CONVERGED_PHASE_MODEL' as const}}};
    expect(planetField(nonConverged,'Agua líquida superficial').value).toBe('Fases no resueltas');
    expect(planetField(nonConverged,'Cobertura de agua').value).toBe(planetField(t,'Cobertura de agua').value);
    expect(planetField(nonConverged,'Distribución hielo / líquido / vapor').note).toContain('no ha convergido');
    expect(d.surface.hasPersistentSurfaceLiquidWater).toBe(true);
    for (const [status,label] of [['PHASE_UNRESOLVED','Fases no resueltas'],['THERMAL_INCONSISTENCY','Persistencia no acreditada'],['NOT_EVALUABLE','Persistencia no verificada'],['EVAPORATION_REPLENISHMENT_UNRESOLVED','Persistencia no verificada'],['THERMALLY_ADMISSIBLE_UNCONFIRMED','Líquido térmicamente admisible']] as const) {
      const summary=surfaceHydrologySummary39({liquidCoverage01:.12,persistent:true,waterDiagnostic415:status});
      expect(summary.surface).toContain(label);
      expect(summary.liquid).toBe(.12);
    }
  });
  it('océano global es una clase de cobertura, no un planeta necesariamente sin tierras emergidas', () => {
    const t = resolver(baetia).resolveDetailed(seed, locator(baetia,12n))!;
    for (const coverage of [.8499,.85,1]) {
      const regime = planetSurfaceWaterRegimeForCoverage01(coverage,false);
      const target = {...t, detail:{...t.detail, surface:{...t.detail.surface, surfaceWaterRegime:regime,surfaceLiquidWaterCoverageFraction01:coverage,surfaceIceCoverageFraction01:0}}};
      expect(planetField(target,'Cobertura de agua').note?.includes('85 %')).toBe(coverage>=.85);
      expect(planetField(target,'Cobertura de agua').value).toBe(`${new Intl.NumberFormat('es-ES',{maximumFractionDigits:1}).format(coverage*100)} %`);
    }
    const giant = resolver(riakis).resolveDetailed(seed, locator(riakis,14n))!;
    expect(planetField(giant,'Agua líquida superficial').value).toBe('No aplicable');
    expect(planetField(giant,'Cobertura de agua').value).toBe('No aplicable');
  });
  it('Riakis: océanos ausentes, presentes y fuera del dominio físico; conserva calor, fases, habitabilidad e identidad', () => {
    const r = resolver(riakis);
    for (const [host,index,state] of [[4n,1n,'ABSENT_IN_SIMULATED_MODEL'],[4n,3n,'PRESENT_IN_SIMULATED_MODEL'],[4n,6n,'PRESENT_IN_SIMULATED_MODEL'],[14n,0n,'UNRESOLVED_IN_SIMULATED_MODEL']] as const) {
      const t = r.resolveMoonDetailed(seed,locator(riakis,host),index)!;
      const before = JSON.stringify(t.detail), e = t.detail.environment, model = e.oceanReality32F2c!;
      expect(model.state).toBe(state);
      const full = MoonScientificSectionsAssembler.build(t);
      const visible = compactMoonSectionsVIDA9e(full).flatMap(s => s.fields);
      const find = (label:string) => visible.find(f=>f.label===label)!;
      const panel = surfaceHydrologySummary39({liquidCoverage01:0,iceCoverage01:.9,visualCoverageOnly415:true,subsurfaceRegime:e.waterRegime,subsurfacePotential01:e.subsurfaceOceanPotentialIndex01,subsurfaceOceanState415:model.state});
      expect(panel.liquid).toBe(0);
      expect(panel.surface).toContain('representada');
      expect(find('Flujo térmico interior').note).toContain('calor radiogénico');
      expect(find('Balance de agua interior').note).toContain('no se ha creado agua adicional');
      if (state === 'PRESENT_IN_SIMULATED_MODEL') {
        expect(find('Océano subsuperficial').value).toContain('presente');
        expect(panel.internal).toContain('presente');
        expect((model.simulatedLiquidWaterMassKilograms!+model.simulatedSolidWaterMassKilograms!)/model.waterInventoryKilograms!).toBeCloseTo(1,10);
        expect(model.liquidLayerThicknessKilometers!).toBeGreaterThan(0);
      } else if (state === 'ABSENT_IN_SIMULATED_MODEL') {
        expect(find('Océano subsuperficial').value).toContain('Sin océano');
        expect(panel.internal).toContain('Sin océano');
        expect(find('Criovulcanismo').value).toContain('Sin H₂O');
      } else {
        expect(find('Agua').value).toContain('no resuelto');
        expect(panel.internal).toContain('no resuelto');
        expect(find('Océano subsuperficial').note).toContain('inferior a 100 K');
        expect(full.badges).toContain('Estado del océano subsuperficial no resuelto');
        expect(model.generatedTotalSurfaceHeatFluxWattsPerSquareMeter!).toBeCloseTo(3.0644,4);
        expect(model.reason).toBe('THERMAL_TRANSPORT_OUTSIDE_DOMAIN');
        expect(model.simulatedLiquidWaterMassKilograms).toBeNull();
      }
      expect(JSON.stringify(t.detail)).toBe(before);
    }
  });
  it('el atlas no convierte hielo o agua en lava y mantiene la costura, incluso con actividad extrema', () => {
    const atlas = {width:5,height:2,mask:Uint8Array.of(1,2,6,3,1,1,2,6,3,1)};
    const before = [...atlas.mask];
    const source={userData:{genesisAqua1ClassAtlas:{width:5,height:2,mask:atlas.mask}},flipY:false};
    const mask = buildCryosurfMask1({moon:false,surfaceStyle:'icy',iceCoverage01:.8,temperatureKelvin:100},source)!;
    expect([...mask.data]).toEqual([0,255,0,166,0,0,255,0,166,0]);
    expect(surfaceHydrologyAt39(atlas,0,.25).kind).toBe('OPEN_WATER');
    expect(surfaceHydrologyAt39(atlas,.25,.25).kind).toBe('ICE_COAST');
    expect([...atlas.mask]).toEqual(before);
    const profile=surfaceGeologyProfile39({identity:'415-mask',variant:13,radiusEarth:1,style:'VOLCANIC',moon:false,volcanism01:1})!;
    for (const sample of [{ice:1,liquid:0},{ice:0,liquid:1}]) {
      const mineral={...sample,volcanic:1,desert:0,relief:.5};
      expect(volsurf1Province(mineral)).toBe(0);
      expect(sampleVolsurf1(profile,mineral,1,0,0,0)).toBeNull();
    }
    const dry={ice:0,liquid:0,volcanic:1,desert:0,relief:.5};
    expect(sampleVolsurf1(profile,dry,1,0,0,0)!.heat).toBeGreaterThan(0);
  });
  it('las lunas criogénicas no obtienen mares expuestos ni lava por su calentamiento mareal', () => {
    const common = {moonIdentity:'415-ice',hostPlanetType:'GAS_GIANT',radiusEarth:.138,massEarth:.000623,meanDensityGramsPerCubicCentimeter:1.29,surfaceGravityEarth:.033,atmosphereRetentionIndex01:0,atmosphereRegime:'NONE',waterInventoryIndex01:.8,inferredIceRichnessIndex01:1,subsurfaceOceanPotentialIndex01:1,surfaceLiquidWaterPotentialIndex01:0,waterRegime:'ICE_AND_SUBSURFACE_OCEAN',estimatedSurfaceTemperatureKelvin:40.8,geologicalActivityIndex01:.67,tidalHeatingIndex01:1,geologyRegime:'EXTREME',overallHabitabilityIndex01:0,isPotentiallyHabitable:false,giantHostSpecialization:true,giantCompositionRegime:'ICE_RICH',isLargeGiantMoon:false,isTidallyActiveGiantMoon:true,isOceanBearingGiantMoonCandidate:true};
    const ice=buildSystemSceneMoonPresentationV1(common);
    expect(ice.surfaceStyle).toBe('ICY');
    expect(ice.presentationLiquidCoverage01).toBe(0);
    expect(buildMoonSurfaceMorphologyD(ice).silicateActivity01).toBe(0);
    expect(buildSystemSceneMoonTextureV1(ice,{width:32,height:16}).emissiveRgba).toBeNull();
    const rock=buildSystemSceneMoonPresentationV1({...common,moonIdentity:'415-rock',inferredIceRichnessIndex01:.12,waterInventoryIndex01:.04,waterRegime:'NONE',giantCompositionRegime:'ROCK_RICH',estimatedSurfaceTemperatureKelvin:178,geologicalActivityIndex01:.98});
    expect(rock.surfaceStyle).toBe('VOLCANIC');
    expect(buildSystemSceneMoonTextureV1(rock,{width:32,height:16}).emissiveRgba).not.toBeNull();
  });
  it('el compositor de planetas conserva la separación de las clases para océano global y mundo helado sintéticos', () => {
    for (const [liquid,ice,water,temperature] of [[.9,.05,'GLOBAL_OCEAN',290],[0,1,'NONE',40]] as const) {
      const surface=buildSystemScenePlanetSurfacePresentationV1({waterInventoryIndex01:.9,surfaceLiquidWaterCoverageFraction01:liquid,surfaceIceCoverageFraction01:ice,waterVaporFraction01:0,retainedAtmosphericWaterVaporMoleFraction01:0,meanSurfaceTemperatureKelvin:temperature,climateStabilityIndex01:.7,retainedSurfacePressurePascal:100000,geologicalActivityIndex01:.9,volcanismIndex01:.9,hasPersistentSurfaceLiquidWater:liquid>0,surfaceWaterRegime:water,volcanismRegime:'EXTREME'});
      const baseTexture={width:65,height:32,rgba:new Uint8Array(65*32*4).fill(150)} as Parameters<typeof buildSystemScenePlanetSurfaceTextureV1>[0]['baseTexture'];
      const input={systemIdentity:'415-surface',planetId:'p',baseTexture,surface};
      const a=buildSystemScenePlanetSurfaceTextureV1(input),b=buildSystemScenePlanetSurfaceTextureV1(input);
      expect(a).toEqual(b);
      expect(a.measuredLiquidCoverageFraction01).toBeCloseTo(liquid,2);
      expect(a.measuredIceCoverageFraction01).toBeCloseTo(ice,2);
      const atlas=a.surfaceClassMask!;
      for(let y=0;y<a.height;y++) expect(atlas[y*a.width]).toBe(atlas[(y+1)*a.width-1]);
      if(ice===1) expect(atlas.every(x=>x===2)).toBe(true);
    }
  });
});
