import {describe,expect,it} from 'vitest';
import {buildSystemScenePlanetSurfacePresentationV1,type SystemScenePlanetSurfacePresentationInput} from './system-scene-planet-surface-presentation';
import {buildSystemScenePlanetTextureV1} from './system-scene-planet-texture';
import {buildSystemScenePlanetSurfaceTextureV1} from './system-scene-planet-surface-texture';

// Vriothum 1's disclosed inputs: temperature, pressure and hydrology unknown.
const unresolved: SystemScenePlanetSurfacePresentationInput = {
  source:'COMPACT_HOST_CONDITIONAL_31_4F',waterInventoryIndex01:.42058,
  surfaceLiquidWaterCoverageFraction01:null,surfaceIceCoverageFraction01:null,
  waterVaporFraction01:null,retainedAtmosphericWaterVaporMoleFraction01:0,
  meanSurfaceTemperatureKelvin:null,climateStabilityIndex01:null,retainedSurfacePressurePascal:null,
  geologicalActivityIndex01:.6,volcanismIndex01:.37726,
  surfaceWaterRegime:'UNRESOLVED',volcanismRegime:'MODELED',
};
const base=buildSystemScenePlanetTextureV1({systemIdentity:'compact-surface-fixture',planetId:'planet-1',
  surfaceStyle:'rocky',baseColorHex:'#9C8D83',width:64,height:32});
const render=(surface:ReturnType<typeof buildSystemScenePlanetSurfacePresentationV1>)=>
  buildSystemScenePlanetSurfaceTextureV1({systemIdentity:'compact-surface-fixture',planetId:'planet-1',baseTexture:base,surface});

describe('41.7-HF2: sustrato mineral de anfitriones compactos sin clima resuelto',()=>{
  it('habilita la superficie sólida sin sustituir incertidumbres por ceros físicos',()=>{
    const surface=buildSystemScenePlanetSurfacePresentationV1(unresolved);
    expect(surface.solidSurfaceAvailable).toBe(true);
    expect(surface.surfaceLiquidWaterCoverageFraction01).toBeNull();
    expect(surface.surfaceIceCoverageFraction01).toBeNull();
    expect(surface.exposedLandCoverageFraction01).toBeNull();
    expect(surface.meanSurfaceTemperatureKelvin).toBeNull();
    expect(surface.retainedSurfacePressurePascal).toBeNull();
    expect(surface.presentationCloudCoverageFraction01).toBeNull();
    expect(surface.waterInventoryIndex01).toBe(unresolved.waterInventoryIndex01);
    expect(surface.volcanismIndex01).toBe(unresolved.volcanismIndex01);
    expect(Object.isFrozen(surface)).toBe(true);
  });
  it('genera atlas mineral, relieve y rugosidad deterministas sin hielo, océano ni nubes inventadas',()=>{
    const surface=buildSystemScenePlanetSurfacePresentationV1(unresolved);
    const a=render(surface),b=render(surface);
    expect(a.rgba).not.toEqual(base.rgba);
    expect(a.rgba).toEqual(b.rgba);
    expect(a.reliefRgba).toEqual(b.reliefRgba);
    expect(a.surfaceClassMask).not.toBeNull();
    expect(new Set(a.surfaceClassMask!)).toEqual(new Set([3]));
    expect(new Set(a.reliefRgba!).size).toBeGreaterThan(10);
    expect(a.roughnessRgba).not.toBeNull();
    expect(a.emissiveRgba).toBeNull();
    expect(a.cloudRgba).toBeNull();
    expect(a.measuredLiquidCoverageFraction01).toBe(0);
    expect(a.measuredIceCoverageFraction01).toBe(0);
    for(let y=0;y<a.height;y++){
      const x=y*a.width*4,z=x+(a.width-1)*4;
      expect(a.rgba.slice(x,x+4)).toEqual(a.rgba.slice(z,z+4));
    }
    expect(surface.surfaceLiquidWaterCoverageFraction01).toBeNull();
    expect(surface.surfaceIceCoverageFraction01).toBeNull();
  });
  it('mantiene el bloqueo de las envolventes profundas convencionales',()=>{
    const surface=buildSystemScenePlanetSurfacePresentationV1({...unresolved,source:undefined});
    expect(surface.solidSurfaceAvailable).toBe(false);
    const a=render(surface);
    expect(a.rgba).toEqual(base.rgba);
    expect(a.surfaceClassMask).toBeNull();
    expect(a.reliefRgba).toBeNull();
  });
  it('preserva la misma composición visual de compactos con coberturas resueltas',()=>{
    const input={...unresolved,surfaceLiquidWaterCoverageFraction01:.2,surfaceIceCoverageFraction01:.3,
      meanSurfaceTemperatureKelvin:250,retainedSurfacePressurePascal:5000};
    const compact=buildSystemScenePlanetSurfacePresentationV1(input);
    const ordinary=buildSystemScenePlanetSurfacePresentationV1({...input,source:undefined});
    expect(compact.solidSurfaceAvailable).toBe(true);
    expect(compact.surfaceLiquidWaterCoverageFraction01).toBe(.2);
    expect(compact.surfaceIceCoverageFraction01).toBe(.3);
    expect(render(compact)).toEqual(render(ordinary));
  });
  it('no acepta una pareja de coberturas inconsistente ni siquiera para compactos',()=>{
    expect(()=>buildSystemScenePlanetSurfacePresentationV1({...unresolved,surfaceIceCoverageFraction01:0})).toThrow();
  });
});
