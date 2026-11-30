import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {
  attachColsurfN1LocalNight,
  colsurfN1SkyDistance,
  colsurfN1StellarDiscPresentation,
  type ColsurfN1Source,
} from './colsurf-n1-local-night';
import {colsurfN2HF5OpticalFloorPixels} from './colsurf-n2-hf5-star-targets';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
import {buildPreviewStellarLightSourcesVISSURF6} from '../scientific/scientific-body-preview';

const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,
  baseColorHex:'#79684b',pressurePascal:88000,temperatureKelvin:281,
  atmospherePresent:true,cloudCoverageFraction01:0,function:'HABITATION'};
const camera=()=>{
  const result=new THREE.PerspectiveCamera(60,16/9,.001,.3);
  result.lookAt(1,.15,0);
  result.updateMatrixWorld(true);
  return result;
};
const source=(id:string,direction:THREE.Vector3,weight01:number,radius:number):ColsurfN1Source=>({
  sourceStarId:id,physicallyResolved:true,
  sourceStarColorHex:id==='B'?'#9bc7ff':'#ffe6b4',
  ...{x:direction.x,y:direction.y,z:direction.z},
  weight01,angularRadiusRadians:radius,
});

describe('GENESIS COLSURF.N2-HF4 · visibilidad óptica de soles binarios y triples',()=>{
  it('el contrato científico proporciona dos fuentes distintas aunque una ilumine poco',()=>{
    const stars=[
      {id:'A',position:{x:0,y:0,z:0},sourceLuminositySolar:1,sourceRadiusSolar:1,colorHex:'#ffe3ae'},
      {id:'B',position:{x:2,y:3,z:0},sourceLuminositySolar:.08,sourceRadiusSolar:.3,colorHex:'#b7caff'},
    ];
    const lights=buildPreviewStellarLightSourcesVISSURF6(stars,
      {x:1,y:0,z:0},new Set(['A']));
    expect(lights).toHaveLength(2);
    expect(new Set(lights.map(light=>light.sourceStarId)).size).toBe(2);
    expect(lights.every(light=>light.physicallyResolved===true&&light.weight01>0)).toBe(true);
    expect(lights[0]!.weight01).toBeGreaterThan(lights[1]!.weight01);
  });

  it('un astro real lejano no desaparece por proyectar un disco menor que un píxel',()=>{
    const cam=camera();
    const representation=colsurfN1StellarDiscPresentation(cam,colsurfN1SkyDistance(cam),.00004,900);
    expect(representation.physicalPixels).toBeLessThan(1);
    expect(representation.renderedPixels).toBeCloseTo(2.75,7);
    expect(representation.physicalDiameter).toBeLessThan(representation.renderedDiameter);
  });

  it('mantiene el diámetro de un sol físicamente resuelto, sin reducirlo',()=>{
    const cam=camera();
    const representation=colsurfN1StellarDiscPresentation(cam,colsurfN1SkyDistance(cam),.015,900);
    expect(representation.physicalPixels).toBeGreaterThan(2.75);
    expect(representation.renderedDiameter).toBeCloseTo(representation.physicalDiameter,9);
  });

  it('escala el mínimo óptico con la altura real del viewport',()=>{
    const cam=camera();
    const small=colsurfN1StellarDiscPresentation(cam,.12,.00001,320);
    const large=colsurfN1StellarDiscPresentation(cam,.12,.00001,1080);
    expect(small.renderedPixels).toBeCloseTo(2.75,7);
    expect(large.renderedPixels).toBeCloseTo(2.75,7);
    expect(small.renderedDiameter).toBeGreaterThan(large.renderedDiameter);
  });

  it('binario real: discos separados, secundarios tenues visibles y color original',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group();scene.add(site);
    const binding=attachColsurfN1LocalNight(scene,site,.0001,321,env)!;
    const cam=camera();
    binding.update(cam,[
      source('A',new THREE.Vector3(1,.2,-.08).normalize(),.92,.005),
      source('B',new THREE.Vector3(1,.1,.18).normalize(),.08,.00002),
    ],[],900);
    const a=scene.getObjectByName('COLSURF.N1R1 disco estelar 0:A') as THREE.Sprite;
    const b=scene.getObjectByName('COLSURF.N1R1 disco estelar 1:B') as THREE.Sprite;
    expect(a.visible).toBe(true);
    expect(b.visible).toBe(true);
    expect(b.scale.x).toBeGreaterThan(0);
    expect(b.position.distanceTo(a.position)).toBeGreaterThan(0);
    const floor=colsurfN2HF5OpticalFloorPixels(.08);
    expect(floor).toBeCloseTo(8+8*Math.sqrt(.08),9);
    const predicted=colsurfN1StellarDiscPresentation(cam,colsurfN1SkyDistance(cam),.0004,900,floor);
    expect(predicted.renderedPixels).toBeCloseTo(floor,9);
    expect(b.scale.x).toBeCloseTo(predicted.renderedDiameter,9);
    expect(a.material.color.getHexString()).not.toBe(b.material.color.getHexString());
    expect(b.material.opacity).toBeGreaterThan(0);
    site.rotation.z=Math.PI;
    binding.update(cam,[
      source('A',new THREE.Vector3(1,.2,-.08).normalize(),.92,.005),
      source('B',new THREE.Vector3(1,.1,.18).normalize(),.08,.00002),
    ],[],900);
    expect(a.visible).toBe(false);
    expect(b.visible).toBe(false);
    binding.dispose();
    expect(scene.getObjectByName('COLSURF.N1R1 disco estelar 1:B')).toBeUndefined();
  });

  it('triple: los tres astros conservan su propio origen y no se inventan luces',()=>{
    const scene=new THREE.Scene(),site=new THREE.Group();scene.add(site);
    const binding=attachColsurfN1LocalNight(scene,site,.0001,123,env)!;
    const list=[
      source('A',new THREE.Vector3(1,.15,0).normalize(),.7,.006),
      source('B',new THREE.Vector3(1,.16,.15).normalize(),.2,.00002),
      source('C',new THREE.Vector3(1,.08,-.13).normalize(),.1,.00004),
    ];
    binding.update(camera(),list,[],900);
    for(let i=0;i<list.length;i++){
      const id=list[i]!.sourceStarId!;
      expect((scene.getObjectByName(`COLSURF.N1R1 disco estelar ${i}:${id}`) as THREE.Sprite).visible).toBe(true);
    }
    binding.update(camera(),[{...list[0]!,physicallyResolved:false}],[],900);
    for(let i=0;i<list.length;i++){
      const id=list[i]!.sourceStarId!;
      expect((scene.getObjectByName(`COLSURF.N1R1 disco estelar ${i}:${id}`) as THREE.Sprite).visible).toBe(false);
    }
    binding.dispose();
  });
});
