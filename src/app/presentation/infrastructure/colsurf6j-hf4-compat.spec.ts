import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import {
  attachColsurf6LocalClouds,
  colsurf6CloudPlanHF1,
  colsurf6HorizonCloudLayoutHF2,
  colsurf6LocalCloudContextFromOverlays,
} from './colsurf6-local-clouds';
import type { Colsurf3Environment } from './colsurf3-colonial-geology';

const atmosphere:Colsurf3Environment={
  moon:false,surfaceStyle:'rocky',iceCoverage01:0,baseColorHex:'#957857',
  pressurePascal:95000,temperatureKelvin:275,function:'HABITATION',
  atmospherePresent:true,cloudCoverageFraction01:1,
};

const adjacent:Colsurf3Environment={
  ...atmosphere,localCloudClassCOLSURF6JHF1:'CLOUD_ADJACENT',
  localCloudCoverageFraction01:.75,nearbyCloudCoverageFraction01:.8,
  cloudBearingRadiansCOLSURF6JHF1:.4,
};

describe('GENESIS COLSURF.6J-HF4 · calidad de nubes sin regresión de proximidad',()=>{
  it('conserva las exportaciones necesarias para la inspección colonial',()=>{
    expect(typeof colsurf6LocalCloudContextFromOverlays).toBe('function');
    expect(colsurf6LocalCloudContextFromOverlays(new THREE.Group(),[])).toEqual({});
    expect(colsurf6CloudPlanHF1(adjacent)?.count).toBe(12);
    expect(colsurf6HorizonCloudLayoutHF2(107,colsurf6CloudPlanHF1(adjacent)!,0).length).toBe(12);
  });

  it('genera texturas nubosas más definidas con distintas variantes',()=>{
    const site=new THREE.Group();
    const handler=attachColsurf6LocalClouds(site,777,.001,adjacent);
    expect(handler).not.toBeNull();
    const sprites=(site.children[0] as THREE.Group).children as THREE.Sprite[];
    expect(sprites).toHaveLength(12);
    const textures=[...new Set(sprites.map(s=>(s.material as THREE.SpriteMaterial).map))];
    expect(textures).toHaveLength(3);
    for(const texture of textures){
      const t=texture as THREE.DataTexture;
      expect(t.image.width).toBe(256);
      expect(t.image.height).toBe(256);
      expect(t.image.data?.length).toBe(256*256*4);
      expect(t.minFilter).toBe(THREE.LinearMipmapLinearFilter);
    }
    // El atlas debe ser orgánico, con variación interna y bordes transparentes.
    const raster=(textures[0] as THREE.DataTexture).image.data as Uint8Array;
    const alpha=(x:number,y:number)=>raster[(y*256+x)*4+3]!;
    for(const texture of textures){
      const data=(texture as THREE.DataTexture).image.data as Uint8Array;
      for(let i=0;i<256;i++){
        expect(data[i*4+3]).toBe(0);
        expect(data[(255*256+i)*4+3]).toBe(0);
        expect(data[i*256*4+3]).toBe(0);
        expect(data[(i*256+255)*4+3]).toBe(0);
      }
    }
    expect(alpha(0,0)).toBe(0);
    expect(alpha(255,255)).toBe(0);
    expect(alpha(128,128)).toBeGreaterThan(0);
    handler?.dispose();
    expect(site.children).toHaveLength(0);
  });

  it('no altera la exclusión de cielo despejado o mundo sin atmósfera',()=>{
    expect(colsurf6CloudPlanHF1({...atmosphere,localCloudClassCOLSURF6JHF1:'CLEAR'})).toBeNull();
    expect(colsurf6CloudPlanHF1(atmosphere)).toBeNull();
    expect(colsurf6CloudPlanHF1({...adjacent,moon:true})?.count).toBe(12);
    const site=new THREE.Group();
    expect(attachColsurf6LocalClouds(site,777,.001,{...adjacent,moon:true,atmospherePresent:false})).toBeNull();
    expect(attachColsurf6LocalClouds(site,777,.001,{...adjacent,atmospherePresent:false})).toBeNull();
    expect(site.children).toHaveLength(0);
  });
});
