import {aerialDistance39} from './surface-aerial-camera-39';
import {normalizedGases419} from '../scientific/atmospheric-extremes-419';
import {AtmosphereGas} from '../../domain/planetary/atmosphere-gas';
import {skyAtmosphereFrame404,type SkyAtmosphereFrame404,type SkyAtmosphere404,type SkyAerosols404} from '../../simulation/astronomy/sky-atmosphere-404';
import {buildAtmosphereOpticalScienceV1} from '../system/system-scene-atmosphere-optical-science';
import {buildSystemSceneMolecularAtmosphereVisualV2} from '../system/system-scene-atmosphere-optical-presentation-v2';
import type {SystemScenePlanetSurfacePresentationSnapshot} from '../system/system-scene-planet-surface-presentation';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

export interface ColsurfAtmosphere404 {readonly column:SkyAtmosphere404;readonly molecularTintHex:string|null}
const positive=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const nonnegative=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
/** Resolve only existing scientific inputs. Lunar scenario species and
 * retention flags are not retained pressure or measured aerosol opacity.
 * The old visual profile remains authoritative when the column is unresolved. */
export function colsurfAtmosphere404(env:Colsurf3Environment,radiusMeters:number|null,
  surface?:Pick<SystemScenePlanetSurfacePresentationSnapshot,'solidSurfaceAvailable'|'retainedSurfacePressurePascal'|'retainedGasComposition'|'meanSurfaceTemperatureKelvin'>|null,gravity?:number|null,
  referenceFlux?:number|null,temperature?:number|null,explicitAerosols?:SkyAerosols404|null):ColsurfAtmosphere404 {
  const pressure=nonnegative(env.pressurePascal)?env.pressurePascal:null;
  const radius=positive(radiusMeters)?radiusMeters:null;
  const vacuum=pressure===0||env.atmospherePresent===false&&pressure===null;
  const base:SkyAtmosphere404={status:vacuum?'VACUUM':'UNRESOLVED',pressurePascal:pressure,radiusMeters:radius,
    scaleHeightMeters:null,densityKgM3:vacuum?0:null,rayleigh:vacuum?{at450Nm:0,at550Nm:0,at650Nm:0}:null,aerosols:null};
  if(vacuum||env.atmospherePresent===false||!surface?.solidSurfaceAvailable||pressure===null||
    surface.retainedSurfacePressurePascal!==pressure)return {column:base,molecularTintHex:null};
  const composition=surface.retainedGasComposition;
  const known=composition?.every(g=>Object.values(AtmosphereGas).includes(g.gas as AtmosphereGas)&&nonnegative(g.moleFraction01)&&g.moleFraction01<=1);
  if(!known||!composition||new Set(composition.map(g=>g.gas)).size!==composition.length||composition.reduce((s,g)=>s+g.moleFraction01,0)>1.001)
    return {column:base,molecularTintHex:null};
  const t=positive(surface.meanSurfaceTemperatureKelvin)?surface.meanSurfaceTemperatureKelvin:null;
  const science=buildAtmosphereOpticalScienceV1({columnKind:'SOLID_SURFACE',retainedGasComposition:composition.map(g=>({gas:g.gas as AtmosphereGas,moleFraction01:g.moleFraction01})),
    retainedSurfacePressurePascal:pressure,meanSurfaceTemperatureKelvin:t,surfaceGravityMetersPerSecondSquared:positive(gravity)?gravity:null,
    referenceBolometricFluxEarth:nonnegative(referenceFlux)?referenceFlux:null,stellarEffectiveTemperatureKelvin:positive(temperature)?temperature:null});
  if(science.columnStatus!=='EVALUABLE'||!science.estimatedRayleighOpticalDepth||
    !Object.values(science.estimatedRayleighOpticalDepth).every(nonnegative))return {column:base,molecularTintHex:null};
  const aerosols=explicitAerosols&&nonnegative(explicitAerosols.opticalDepth550)&&Number.isFinite(explicitAerosols.exponent)&&Math.abs(explicitAerosols.exponent)<=8&&
    (explicitAerosols.scaleHeightMeters===null||positive(explicitAerosols.scaleHeightMeters))&&
    (explicitAerosols.singleScatteringAlbedo01===null||nonnegative(explicitAerosols.singleScatteringAlbedo01)&&explicitAerosols.singleScatteringAlbedo01<=1)&&
    (explicitAerosols.asymmetry===null||Number.isFinite(explicitAerosols.asymmetry)&&Math.abs(explicitAerosols.asymmetry)<1)?explicitAerosols:null;
  const density=t&&science.meanMolarMassGramsPerMole?pressure*science.meanMolarMassGramsPerMole/1000/(8.314462618*t):null;
  return {column:{...base,status:'MOLECULAR',rayleigh:science.estimatedRayleighOpticalDepth,aerosols,
    scaleHeightMeters:positive(science.approximateScaleHeightKilometers)?science.approximateScaleHeightKilometers*1000:null,
    densityKgM3:nonnegative(density)?density:null},
    molecularTintHex:buildSystemSceneMolecularAtmosphereVisualV2(science,env.cloudCoverageFraction01??null)?.dayTintHex??null};
}

/** HF1: the local landscape camera is an inspection rig with an exaggerated
 * clearance/orbit, not a physical ascent through calibrated elevation maps.
 * Preserve the free-eye reference, then compress the additional inspection
 * height continuously. Both camera modes use the same height-only mapping.
 * The true geometric estimate remains separate for SkyModel and diagnostics.
 * This adapter is never used by the scientific column/ray functions themselves.
 */
export function colsurfInspectionHeight404HF1(column:SkyAtmosphere404,heightMeters:number|null,
  footprintScene:number,bodyRadiusScene:number|undefined,freeEyeScene:number|null):number|null {
  if(!nonnegative(heightMeters)||column.status!=='MOLECULAR'||!positive(column.scaleHeightMeters)||
    !positive(column.radiusMeters)||!positive(footprintScene)||!positive(bodyRadiusScene)||!positive(freeEyeScene))return heightMeters;
  const metersPerScene=column.radiusMeters/bodyRadiusScene;
  const safeEye=freeEyeScene*metersPerScene;
  const nominal=aerialDistance39(footprintScene,bodyRadiusScene,1)*metersPerScene;
  if(!positive(safeEye)||!positive(nominal))return heightMeters;
  const scale=column.scaleHeightMeters;
  // Retain the approved ground-eye appearance when already close to the
  // atmospheric reference; even very exaggerated rigs stay in a local sky.
  const groundReference=Math.min(safeEye,.20*scale);
  if(heightMeters<=safeEye)return heightMeters*(groundReference/safeEye);
  const slope=Math.min(1,.08*scale/Math.max(nominal-safeEye,safeEye));
  return groundReference+(heightMeters-safeEye)*slope;
}

/** Both frames come from the same existing optical model. The first is
 * the estimate using geometric height, the second is only for rendering.
 * No duplicated ephemerides, eclipse, cloud or terrain computations. */
export function colsurfAtmosphereFrames404HF1(column:SkyAtmosphere404,heightMeters:number|null,density01:number,
  footprintScene:number,bodyRadiusScene:number|undefined,freeEyeScene:number|null):Readonly<{
    physical:SkyAtmosphereFrame404;inspection:SkyAtmosphereFrame404;
  }> {
  const physical=skyAtmosphereFrame404(column,heightMeters,density01);
  const height=colsurfInspectionHeight404HF1(column,physical.heightMeters,footprintScene,bodyRadiusScene,freeEyeScene);
  return {physical,inspection:height===physical.heightMeters?physical:skyAtmosphereFrame404(column,height,density01)};
}

/** No conditional lunar gas or parent atmosphere may enter this adapter. */
export function lunarOpticalColumn419(facts:import('../environment/regional-environment-396').EnvironmentFacts396|undefined){
  if(facts?.pressureBasis!=='MODELED'||!positive(facts.pressurePa)||facts.pressurePa<100||!positive(facts.gravity)||!facts.lunarMolecularGases419)return null;
  const gases=normalizedGases419(facts.lunarMolecularGases419);if(!gases)return null;
  return {solidSurfaceAvailable:true,retainedSurfacePressurePascal:facts.pressurePa,retainedGasComposition:gases,meanSurfaceTemperatureKelvin:facts.temperatureK};
}
