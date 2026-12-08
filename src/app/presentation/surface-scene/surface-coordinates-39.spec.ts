import {describe,expect,it} from 'vitest';
import {surfaceCoordinate39,surfaceCoordinateFromDirection39,surfaceDirection39,surfaceRegion39,surfaceChunkKey39,SURFACE_LODS_39} from './surface-coordinates-39';
import {colsurf6SampleTerrain} from '../infrastructure/colsurf6-heightfield';

describe('GENESIS 39.1 — identidad geográfica determinista',()=>{
  it('normaliza el meridiano, los polos y la resolución sin perder la identidad',()=>{
    expect(surfaceCoordinate39(0,180)).toEqual({latitude:0,longitude:-180});
    expect(surfaceCoordinate39(0,540)).toEqual(surfaceCoordinate39(0,-180));
    expect(surfaceCoordinate39(90,83)).toEqual({latitude:90,longitude:0});
    expect(surfaceCoordinate39(-90,-132)).toEqual({latitude:-90,longitude:0});
    for(const lat of [-90,-65,-1,0,1,65,90])for(const lon of [-180,-89.2345,0,90,179.9999]){
      const p=surfaceCoordinate39(lat,lon)!;
      expect(surfaceCoordinateFromDirection39(...surfaceDirection39(p))).toEqual(p);
    }
  });
  it('rechaza coordenadas e identidades inválidas',()=>{
    expect(surfaceCoordinate39(91,0)).toBeNull();
    expect(surfaceCoordinate39(0,Infinity)).toBeNull();
    expect(surfaceCoordinateFromDirection39(0,0,0)).toBeNull();
    expect(surfaceRegion39('',1,0,0)).toBeNull();
    expect(surfaceRegion39('world',NaN,0,0)).toBeNull();
    expect(surfaceRegion39('world',-1,0,0)).toBeNull();
  });
  it('mantiene la semilla al cambiar LOD o sesión y diferencia mundos y coordenadas',()=>{
    const region=surfaceRegion39('G1/S2/O3/B4',458,24.37,38.15)!;
    for(const lod of SURFACE_LODS_39){
      const again=surfaceRegion39(region.worldKey,458,24.37,398.15,lod)!;
      expect(again.seed).toBe(region.seed);expect(again.key).toBe(region.key);
    }
    expect(surfaceRegion39('G1/S2/O3/B4/M1',458,24.37,38.15)!.key).not.toBe(region.key);
    expect(surfaceRegion39(region.worldKey,459,24.37,38.15)!.seed).not.toBe(region.seed);
    expect(surfaceRegion39(region.worldKey,458,24.3701,38.15)!.seed).not.toBe(region.seed);
    expect(surfaceChunkKey39(region,2,-3,'LOCAL')).toBe(surfaceChunkKey39(region,2,-3,'LOCAL'));
    expect(surfaceChunkKey39(region,2,-3,'LOCAL')).not.toBe(surfaceChunkKey39(region,2,-3,'DETAIL'));
    expect(surfaceChunkKey39(region,.5,0,'LOCAL')).toBeNull();
  });
  it('reconstruye terreno natural sin caminos y preserva el modo colonial por defecto',()=>{
    const region=surfaceRegion39('G1/S2/O3/B4',458,24.37,38.15)!;
    const config={seed:region.seed,radius:122,landform:'GENERAL' as const};
    for(let x=-60;x<=60;x+=6)for(let z=-60;z<=60;z+=6){
      const natural=colsurf6SampleTerrain(x,z,{...config,naturalRegion39:true});
      expect(natural.road).toBe(0);
      expect(natural).toEqual(colsurf6SampleTerrain(x,z,{...config,naturalRegion39:true}));
      expect(colsurf6SampleTerrain(x,z,config)).toEqual(colsurf6SampleTerrain(x,z,{...config,naturalRegion39:false}));
    }
  });
});
