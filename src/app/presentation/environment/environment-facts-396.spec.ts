import {describe,it,expect} from 'vitest';
import {moonEnvironmentFacts396} from './environment-facts-396';
import type {MoonScientificResolvedTarget} from '../../simulation/planetary/moon-scientific-target-resolver';
import type {ScientificMoonPreviewVisual} from '../scientific/scientific-body-preview';
const target=(physicalSurfacePressurePascal:number|null,conditional:number)=>({detail:{general:{radiusEarth:.3,surfaceGravityEarth:.2},orbit:{semiMajorAxisKilometers:100000,eccentricity:.01},tides:{isTidallyLocked:true,rotationPeriodHours:100,tidalHeatingIndex01:.1},environment:{estimatedSurfaceTemperatureKelvin:250,referenceMeanInsolationEarth:.8,hasAtmosphere:true,atmosphereRegime:'THIN',hasSubsurfaceOcean:false,subsurfaceOceanPotentialIndex01:0,atmosphereAssessment:{physicalBalance32F1:{sourceKind:'CONDITIONAL_FORMATION_ENDMEMBER',surfacePressurePascal:conditional,gasResults:[]}},atmosphereBalancePRE3306:{physicalSurfacePressurePascal,physicalPartialPressuresPascal:physicalSurfacePressurePascal===null?[]:[{gas:'NITROGEN',pressurePascal:physicalSurfacePressurePascal}]}}}} as unknown as MoonScientificResolvedTarget);
const visual={spin:{axialTiltDegrees:null},stellarLightSources:[],presentationLiquidCoverage01:0} as unknown as ScientificMoonPreviewVisual;
describe('GENESIS 39.6 · physical lunar adapter',()=>{
 it('never promotes a conditional endmember to an atmosphere or stellar synchronization',()=>{
  const facts=moonEnvironmentFacts396(target(null,50000),null,visual,null)!;
  expect(facts.lunarMolecularGases419).toBeUndefined();expect(facts.pressurePa).toBeNull();expect(facts.pressureBasis).toBe('UNKNOWN');expect(facts.rotation).toBe('PLANET_LOCKED');expect(facts.biology).toBeNull();expect(facts.tiltDegrees).toBeNull();
 });
 it('propagates actual physical pressure without altering geometry inputs',()=>{
  const input=target(20000,50000),before=JSON.stringify(input);const facts=moonEnvironmentFacts396(input,null,visual,null)!;
  expect(facts.pressurePa).toBe(20000);expect(facts.pressureBasis).toBe('MODELED');expect(facts.heatCapacity).toBeCloseTo(1040);expect(facts.lunarMolecularGases419).toEqual([{gas:'NITROGEN',moleFraction01:1}]);expect(JSON.stringify(input)).toBe(before);
 });
});
