import {describe,expect,it} from 'vitest';
import {surfaceCoordinate39,surfaceDirection39,surfaceRegion39} from './surface-coordinates-39';
import {surfaceAngularDistance39,surfaceBackgroundSeed39,surfaceColonyLocalDistance39,surfaceCoordinateEqual39,surfaceLegacyColonySeed39} from './surface-shared-context-39';
import {colsurf6SampleTerrain} from '../infrastructure/colsurf6-heightfield';

describe('GENESIS 39.1-HF2 — contratos compartidos de superficie',()=>{
  it('identifica un mismo centro geográfico en polos y meridiano',()=>{
    for(const lat of [-90,-47,0,47,90])for(const lon of [-180,0,180]){
      const a=surfaceCoordinate39(lat,lon)!,b=surfaceCoordinate39(lat,lon+360)!;
      expect(surfaceCoordinateEqual39(a,b)).toBe(true);
      expect(surfaceAngularDistance39(a,b)).toBe(0);
    }
    expect(surfaceAngularDistance39(surfaceCoordinate39(0,179.9999)!,surfaceCoordinate39(0,-179.9999)!)).toBeLessThan(.000004);
  });
  it('compara proximidad en huellas reales y no en el tamaño del marcador',()=>{
    const a=surfaceCoordinate39(0,0)!,b=surfaceCoordinate39(0,.001)!;
    expect(surfaceColonyLocalDistance39(a,b,.0001,1)).toBeCloseTo(Math.PI/18,6);
    expect(surfaceColonyLocalDistance39(a,b,0,1)).toBe(Infinity);
  });
  it('conserva exactamente el campo colonial heredado al resolver sus coordenadas',()=>{
    const coord=surfaceCoordinate39(-47.0087,-19.1162)!;
    const [x,y,z]=surfaceDirection39(coord);
    const id='colony-legacy';
    const legacy=(Array.from(id).reduce((hash,char)=>Math.imul(hash^char.charCodeAt(0),16777619)>>>0,2166136261)^Math.imul(Math.round(Math.asin(y)*100000),0x85ebca6b)^Math.imul(Math.round(Math.atan2(z,x)*100000),0xc2b2ae35))>>>0;
    const shared=surfaceLegacyColonySeed39(id,x,y,z);
    expect(shared).toBe(legacy);
    for(const surfaceClass of ['LAND','ICE','DESERT','LIQUID'] as const)for(const lunar of [true,false])for(let u=-80;u<=80;u+=8){
      const config={seed:legacy,radius:120,surfaceClass,lunar};
      expect(colsurf6SampleTerrain(u,u*.33,config)).toEqual(colsurf6SampleTerrain(u,u*.33,{...config,seed:shared}));
    }
  });
  it('mantiene el fondo estelar procedural del mundo al cambiar de región y LOD',()=>{
    const a=surfaceRegion39('G1/S2/O3/B4',458,0,0)!,b=surfaceRegion39('G1/S2/O3/B4',458,50,80,'DETAIL')!;
    expect(surfaceBackgroundSeed39(a.worldKey,a.worldVariant)).toBe(surfaceBackgroundSeed39(b.worldKey,b.worldVariant));
    expect(surfaceBackgroundSeed39(a.worldKey,a.worldVariant)).not.toBe(surfaceBackgroundSeed39('G1/S2/O3/B5',458));
  });
});
