import {describe,it,expect} from 'vitest';
import {lunarvisLocalStellarWeightHF2,lunarvisStellarScaleHF2} from './system-scene-local-stellar-optics-lunarvis1-hf2';
import {applyStellarOpticalLayerORBVIS1R3,bindStellarOpticalLayerORBVIS1R3,stellarPointWeightORBVIS1R3} from './system-scene-stellar-optics-orbvis1r3';

describe('GENESIS 40.7-LUNARVIS.1-HF2 · óptica estelar local',()=>{
  it('solo reduce la fotosfera cuando la estrella es lejana y el observador está cerca de la luna',()=>{
    const near=lunarvisLocalStellarWeightHF2(.1,1);
    expect(near).toBe(1);
    const result=lunarvisStellarScaleHF2(near,1,.002,1,100,2,.1);
    expect(result.discScale).toBeCloseTo((695700/149597870.7)*50,12);
    expect(result.pointFloorScale).toBe(.5);
    expect(lunarvisStellarScaleHF2(near,.01,.002,1,100,2,.1)).toEqual({discScale:1,pointFloorScale:1});
    expect(lunarvisStellarScaleHF2(0,1,.002,1,100,2,.1)).toEqual({discScale:1,pointFloorScale:1});
    expect(lunarvisStellarScaleHF2(near,1,.002,1,100,.001,.1).discScale).toBe(1);
    expect(lunarvisStellarScaleHF2(near,NaN,.002,1,100,2,.1)).toEqual({discScale:1,pointFloorScale:1});
  });
  it('recupera la escala global continuamente y nunca acumula la reducción',()=>{
    let last=0;
    for(let i=0;i<=300;i++){
      const d=i/100;
      const w=lunarvisLocalStellarWeightHF2(d,1);
      const a=lunarvisStellarScaleHF2(w,1,.002,1,100,2,d);
      expect(a.discScale).toBeGreaterThanOrEqual(last);
      expect(a.discScale).toBeLessThanOrEqual(1);
      expect(lunarvisStellarScaleHF2(w,1,.002,1,100,2,d)).toEqual(a);
      last=a.discScale;
    }
    expect(last).toBe(1);
  });
  it('mantiene halos legibles sin superar el tamaño de referencia ni cambiar materiales',()=>{
    const sprite={scale:{x:.5,set(x:number){this.x=x;}},material:{opacity:.4}};
    const layer=bindStellarOpticalLayerORBVIS1R3(sprite,'glare');
    const material=sprite.material;
    for(const units of [.001,.01,.1,1,10]){
      const reference=stellarPointWeightORBVIS1R3(.2/units);
      applyStellarOpticalLayerORBVIS1R3(layer,units,reference,.9,1);
      const global=sprite.scale.x,opacity=sprite.material.opacity;
      applyStellarOpticalLayerORBVIS1R3(layer,units,stellarPointWeightORBVIS1R3(.02/units),.9,1,.1,.5,reference);
      expect(sprite.scale.x).toBeGreaterThan(0);
      expect(sprite.scale.x).toBeLessThanOrEqual(global);
      expect(sprite.material).toBe(material);
      applyStellarOpticalLayerORBVIS1R3(layer,units,reference,.9,1);
      expect(sprite.scale.x).toBe(global);
      expect(sprite.material.opacity).toBe(opacity);
      applyStellarOpticalLayerORBVIS1R3(layer,units,reference,.9,0,.1,.5,reference);
      expect(sprite.material.opacity).toBe(0);
    }
  });
});
