import {surfaceWorld39} from './surface-scene-model-39';
import type {ScientificBodyPreviewModel, ScientificMoonPreviewVisual} from '../scientific/scientific-body-preview';
import {buildSystemSceneMoonPresentationV1} from '../system/system-scene-moon-presentation';
import {canonicalSurfaceGeology396} from '../environment/environment-world-396';
import {colsurfAtmosphere404} from '../infrastructure/colsurf-atmosphere-404';
import {sampleSurfaceGeology39} from '../infrastructure/surface-global-geology-39';

/** A visual 100 K fallback is not the physical climate of a compact moon. */
function fixture(temperatureScenarioK:number|null): Extract<ScientificBodyPreviewModel,{kind:'MOON'}>{
  const visual=buildSystemSceneMoonPresentationV1({moonIdentity:'compact-test-moon',hostPlanetType:'ROCKY',
    radiusEarth:.25,massEarth:.01,meanDensityGramsPerCubicCentimeter:3.5,surfaceGravityEarth:.16,
    atmosphereRetentionIndex01:0,atmosphereRegime:'NONE',waterInventoryIndex01:.1,inferredIceRichnessIndex01:.2,
    subsurfaceOceanPotentialIndex01:0,surfaceLiquidWaterPotentialIndex01:0,waterRegime:'NONE',
    estimatedSurfaceTemperatureKelvin:temperatureScenarioK??100,geologicalActivityIndex01:.3,tidalHeatingIndex01:.3,
    geologyRegime:'TIDALLY_ACTIVE',overallHabitabilityIndex01:0,isPotentiallyHabitable:false,
    giantHostSpecialization:false,giantCompositionRegime:'NOT_APPLICABLE',isLargeGiantMoon:false,
    isTidallyActiveGiantMoon:false,isOceanBearingGiantMoonCandidate:false});
  const {presentationSeedUint32,...safeVisual}=visual;
  const primary:ScientificMoonPreviewVisual={...safeVisual,title:'Luna compacta',moonOrdinal:1,
    semiMajorAxisPlanetRadii:5,orbit:{semiMajorAxisPlanetRadii:5,eccentricity:.01,inclinationDegrees:0,
      rotationDegrees:0,epochMeanAnomalyDegrees:0,orbitalPeriodDays:3,periapsisPlanetRadii:4.95,apoapsisPlanetRadii:5.05},
    sourceRadiusScene:visual.presentationRadiusScene,spin:{source:'MOON_21_4',rotationPeriodHours:72,axialTiltDegrees:null,
      isRetrograde:false,isSynchronized:true,epochPhaseDegrees:0},radiusEarth:.25,
    sourceMoonPresentation:safeVisual,compactSurface417HF5:{temperatureScenarioK},visualVariantUint32:presentationSeedUint32};
  return {kind:'MOON',accessibleLabel:'Luna compacta',primary,hostPlanet:null,moons:[primary],epochSimulationDay:0,spinPlaybackDaysPerRealSecond:1};
}

describe('41.7-HF5 · exploración lunar de anfitriones compactos',()=>{
  it('admits a characterized solid moon even if temperature is unknown',()=>{
    const model=fixture(null),world=surfaceWorld39(model)!;
    expect(world).not.toBeNull();
    expect(world.radiusEarth).toBe(.25);
    expect(world.variant).toBe(model.primary.visualVariantUint32);
    expect(world.environment.moon).toBe(true);
    expect(world.environment.temperatureKelvin).toBeNull();
    expect(world.environment.pressurePascal).toBeNull();
    expect(world.environment.atmospherePresent).toBeNull();
    expect(world.environment.cloudCoverageFraction01).toBeNull();
    expect(colsurfAtmosphere404(world.environment,world.radiusEarth*6371000).column.status).toBe('UNRESOLVED');
  });
  it('retains the conditional temperature when available, never the atmosphere of the host',()=>{
    const model=fixture(129.55378064365473),world=surfaceWorld39(model)!;
    expect(world.environment.temperatureKelvin).toBe(model.primary.compactSurface417HF5!.temperatureScenarioK);
    expect(world.environment.pressurePascal).toBeNull();
  });
  it('reuses the canonical lunar relief without converting a 100 K visual fallback into climate',()=>{
    const model=fixture(null),profile=canonicalSurfaceGeology396(undefined,model.primary,null)!;
    expect(profile).not.toBeNull();
    expect(profile.temperatureK).toBeNull();
    expect(profile.lunar39?.orbital).toBeDefined();
    const a=sampleSurfaceGeology39(profile,1,0,0,null);
    const b=sampleSurfaceGeology39(profile,1,0,0,null);
    expect(Number.isFinite(a!.elevationMeters)).toBe(true);
    expect(a).toEqual(b);
    expect(profile.reliefMeters).toBeGreaterThan(0);
  });
  it('keeps identity-only or physically invalid moons outside exploration',()=>{
    const model=fixture(null);
    for(const primary of [{...model.primary,sourceMoonPresentation:undefined},
      {...model.primary,radiusEarth:0},
      {...model.primary,sourceMoonPresentation:{...model.primary.sourceMoonPresentation!,sourceMassEarth:0}}]){
      expect(surfaceWorld39({...model,primary})).toBeNull();
      expect(canonicalSurfaceGeology396(undefined,primary,null)).toBeNull();
    }
  });
  it('preserves conventional lunar temperature and vacuum handling',()=>{
    const model=fixture(180),primary={...model.primary,compactSurface417HF5:undefined};
    const world=surfaceWorld39({...model,primary})!;
    expect(world.environment.temperatureKelvin).toBe(180);
    expect(world.environment.pressurePascal).toBe(0);
    expect(world.environment.atmospherePresent).toBe(false);
    expect(canonicalSurfaceGeology396(undefined,primary,null)?.temperatureK).toBe(180);
  });
});
