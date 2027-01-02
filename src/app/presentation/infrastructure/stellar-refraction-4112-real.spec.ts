import {describe,it,expect} from 'vitest';
import {UniverseSeed} from '../../domain/universe/universe-seed';
import {UniverseGenerationKey} from '../../domain/generation/universe-generation-key';
import {GeneratorVersion} from '../../domain/generation/generator-version';
import {BodyLocator,SystemLocator} from '../../domain/generation/procedural-locator';
import {vida9V3ConfirmedPhysicalTargets} from '../runtime/vida9-v3-confirmed-physical-targets';
import {colsurfAtmosphere404} from './colsurf-atmosphere-404';
import {refraction4013} from '../../simulation/astronomy/sky-phenomena-4013';
import {refractionDisplayScale4112} from './stellar-refraction-4112';

// Real atmospheric columns from the V3 inventory; the test viewing geometry
// (angular radius and elevation) is controlled, not an observed ephemeris.
describe('41.12 · columnas atmosféricas reales V3 y exploración',()=>{
  it('Baetia B-5 y Phaephae b admiten el adaptador sin alterar su ficha física',()=>{
    const key=new UniverseGenerationKey(UniverseSeed.parse('7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5'),GeneratorVersion.V3);
    for(const [sector,index,name] of [[-30064771048n,12n,'Baetia B-5'],[184683593782n,0n,'Phaephae b']] as const){
      const target=vida9V3ConfirmedPhysicalTargets(key,new SystemLocator(0n,sector,0n))?.resolvePlanet(new BodyLocator(0n,sector,0n,index));
      if(!target)throw Error('Mundo V3 no resuelto');
      expect(target.identity.designation).toBe(name);
      const {atmosphere,climate,general,surface}=target.detail;
      const pressure=atmosphere.retainedSurfacePressurePascal,temperature=climate.meanSurfaceTemperatureKelvin;
      const snapshot=JSON.stringify({atmosphere,climate,general,surface});
      const gases=atmosphere.retainedGasComposition;
      expect(gases.filter(g=>g.gas==='NITROGEN'||g.gas==='OXYGEN').reduce((s,g)=>s+g.moleFraction01,0)).toBeGreaterThan(.5);
      const optical=colsurfAtmosphere404({moon:false,surfaceStyle:'rocky',baseColorHex:'#888888',iceCoverage01:0,pressurePascal:pressure,temperatureKelvin:temperature,atmospherePresent:true,function:'RECONSTRUCTION'},general.radiusEarth*6371000,
        {solidSurfaceAvailable:surface.hasDefinedSolidSurfaceBase,retainedSurfacePressurePascal:pressure,retainedGasComposition:gases,meanSurfaceTemperatureKelvin:temperature},general.surfaceGravityMetersPerSecondSquared);
      expect(optical.column.status).toBe('MOLECULAR');
      const ratio=refractionDisplayScale4112({eligible:true,elevation:.05,physicalRadius:.004,visualRadius:.004,pressure,temperature,column:1,
        shift:refraction4013(.05,pressure,temperature,1),transmission:1,horizonTransmission:1,ringPresent:false,clearance:Infinity});
      expect(ratio<1&&ratio>=.5).toBe(true);
      expect(JSON.stringify({atmosphere,climate,general,surface})).toBe(snapshot);
      console.log('41.12',name,pressure,temperature,`/system/0/${sector}/0/planet/${index}`,ratio);
    }
  });
});
