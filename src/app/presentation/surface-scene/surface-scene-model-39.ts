import type * as THREE from 'three';
import type {ScientificBodyPreviewModel} from '../scientific/scientific-body-preview';
import type {Colsurf3Environment} from '../infrastructure/colsurf3-colonial-geology';
import {colsurf4AtmosphereTintFromModel} from '../infrastructure/colsurf4-colonial-atmosphere';
import {colsurf6CloudCoverFromModel} from '../infrastructure/colsurf6-local-clouds';
import type {ColsurfN1Moon,ColsurfN1Source} from '../infrastructure/colsurf-n1-local-night';
import type {PlanetSkyPoint} from '../infrastructure/colsurf-hf14-planet-sky';
import type {ColsurfDysonSky} from '../infrastructure/colsurf-dyson-stellar-visual';
import type {SurfaceRegion39} from './surface-coordinates-39';
export interface SurfaceWorld39 {
  readonly title:string; readonly variant:number; readonly radiusEarth:number;
  readonly environment:Colsurf3Environment; readonly spinHours:number|null;
  readonly retrograde:boolean; readonly synchronized:boolean;
  readonly insolation:number|null; readonly equatorialScale:number; readonly polarScale:number;
}
/** Only the authorized scientific fiche can supply a characterized world. */
export function surfaceWorld39(model:ScientificBodyPreviewModel):SurfaceWorld39|null {
  if(model.kind==='PLANET') {
    const p=model.primary,s=p.surface;
    if(!s?.solidSurfaceAvailable||p.giantAtmosphere!==null||p.surfaceStyle==='gaseous'||!Number.isFinite(p.radiusEarth)||p.radiusEarth<=0)return null;
    return {title:p.title,variant:p.surfaceVisualVariantUint32,radiusEarth:p.radiusEarth,
      spinHours:p.spin.rotationPeriodHours,retrograde:p.spin.isRetrograde===true,synchronized:p.spin.isSynchronized,
      insolation:p.opticalReferenceInsolationEarth??null,equatorialScale:p.equatorialScale,polarScale:p.polarScale,
      environment:{moon:false,surfaceStyle:p.surfaceStyle,baseColorHex:p.baseColorHex,iceCoverage01:s.surfaceIceCoverageFraction01??0,
        pressurePascal:s.retainedSurfacePressurePascal??null,temperatureKelvin:s.meanSurfaceTemperatureKelvin??null,
        atmosphereTintHex:colsurf4AtmosphereTintFromModel(s,p),cloudCoverageFraction01:colsurf6CloudCoverFromModel(s,p),function:'RECONSTRUCTION'}};
  }
  if(model.kind==='MOON'){
    const m=model.primary,s=m.sourceMoonPresentation;
    const compact=m.compactSurface417HF5;
    // Identity-only/fallback moons do not qualify. Compact moons carry a
    // separate climate contract: unresolved temperature does not erase rock.
    if(!s||s.version!==1||!s.sourceMoonIdentity||!Number.isFinite(s.sourceMassEarth)||s.sourceMassEarth<=0||
      (!compact&&(!Number.isFinite(s.sourceEstimatedSurfaceTemperatureKelvin)||s.sourceEstimatedSurfaceTemperatureKelvin<=0))||!s.sourceGeologyRegime||
      !Number.isFinite(m.radiusEarth)||m.radiusEarth<=0)return null;
    const physical=m.environmentFacts396;
    const lunarPressure=!compact&&physical?.pressureBasis==='MODELED'&&(physical.pressurePa===0||physical.lunarMolecularGases419?.length)?physical.pressurePa:null;
    return {title:m.title,variant:m.visualVariantUint32,radiusEarth:m.radiusEarth,
      spinHours:m.spin.rotationPeriodHours,retrograde:m.spin.isRetrograde===true,synchronized:m.spin.isSynchronized,
      insolation:model.hostPlanet?.opticalReferenceInsolationEarth??null,equatorialScale:1,polarScale:1,
      environment:{moon:true,surfaceStyle:m.surfaceStyle,baseColorHex:m.presentationBaseColorHex,iceCoverage01:m.presentationIceCoverage01,
        pressurePascal:compact?null:lunarPressure??(m.presentationAtmospherePresent?null:0),
        atmospherePresent:compact?null:lunarPressure!==null?lunarPressure>0:m.presentationAtmospherePresent,
        temperatureKelvin:compact?compact.temperatureScenarioK:s.sourceEstimatedSurfaceTemperatureKelvin,
        atmosphereTintHex:compact?null:colsurf4AtmosphereTintFromModel(s,m),
        cloudCoverageFraction01:compact?null:m.presentationAtmospherePresent?m.presentationCloudCoverage01:0,function:'RECONSTRUCTION'}};
  }
  return null;
}
export interface SurfaceSceneRequest39 {
  readonly world:SurfaceWorld39; readonly region:SurfaceRegion39;
  readonly mesh:THREE.Mesh; readonly sources:readonly ColsurfN1Source[];
  readonly moons?:readonly ColsurfN1Moon[];
  readonly planets?:readonly PlanetSkyPoint[];
  readonly dysonSky:ColsurfDysonSky;
}
