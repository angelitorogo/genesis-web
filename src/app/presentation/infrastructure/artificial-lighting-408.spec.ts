import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {artificialRemainingWeight408,artificialRegionalExposure408,artificialNight408,artificialColonialExposure408} from './artificial-lighting-408';
import {surfaceArtificialNightXYZ39} from './surface-settlement-catalog-39';
import {colsurfN2HF7Exposure} from './colsurf-n2-stellar-horizon-occlusion';
import {colsurfN2HF10Activity} from './colsurf-n2-hf10-colony-lighting';
import {vida38ColonialDirectStellarExposure386c3} from './vida38-colonial-night-lighting-38-6c3';
import {civilizedLightsVisibilityVISCIV6d} from '../system/system-scene-civilization-host-light-visciv6d';
import {buildSystemScenePlanetNightLightsV1,type SystemSceneNightLightsInputV1} from '../system/system-scene-planet-night-lights-visciv1';
const up=new THREE.Vector3(0,1,0);
const source={x:0,y:1,z:0,weight01:1,physicallyResolved:true};
describe('GENESIS 40.8 — presupuesto de iluminación artificial',()=>{
 it('conserva la pérdida de flujo durante eclipses simples, binarios y triples',()=>{
  for(const weights of [[1],[.7,.3],[.6,.3,.1]])for(const t of [0,.15,.5,.9,1]){
   const sources=weights.map((weight01,i)=>({...source,weight01,directTransmissionHF14:i===0?t:1}));
   const expected=1-weights[0]!*(1-t);
   expect(artificialRegionalExposure408(0,1,0,sources)).toBeCloseTo(expected,12);
   expect(surfaceArtificialNightXYZ39(0,1,0,sources)).toBeCloseTo(artificialNight408(expected),12);
   const remaining=new THREE.Vector3(weights[0]!*t,weights[1]??0,weights[2]??0);
   expect(vida38ColonialDirectStellarExposure386c3(up,weights.map(()=>up),remaining)).toBeCloseTo(expected,12);
  }
 });
 it('no renormaliza el flujo superviviente de una colonia',()=>{
  expect(vida38ColonialDirectStellarExposure386c3(up,[up],new THREE.Vector3(.2,0,0))).toBeCloseTo(.2);
  expect(artificialColonialExposure408(1.2,2)).toBeCloseTo(.6);
 });
 it('distingue horizonte del observador y transmisión regional sin duplicar eclipses',()=>{
  const star={...source,transmission01:.6,directTransmissionHF14:.4,horizonTransmissionHF16:.5,atmosphereDirect404:.8};
  expect(artificialRemainingWeight408(star)).toBeCloseTo(.48);
  expect(artificialRemainingWeight408(star,true)).toBeCloseTo(.16);
  expect(artificialRemainingWeight408({...star,physicallyResolved:false})).toBe(0);
 });
 it('añade atenuación atmosférica solo a la actividad artificial de servicio',()=>{
  const star={...source,atmosphereDirect404:.5,horizonTransmissionHF16:1,horizonDiffuseHF16:1};
  expect(colsurfN2HF7Exposure(up,[star])).toBeCloseTo(1);
  expect(colsurfN2HF7Exposure(up,[star],true)).toBeCloseTo(.59);
  expect(colsurfN2HF10Activity(colsurfN2HF7Exposure(up,[star],true))).toBeGreaterThan(.08);
  expect(colsurfN2HF7Exposure(up,[{...star,physicallyResolved:false}],true)).toBeNull();
 });
 it('mantiene la emisión urbana aprobada y el eclipse del anfitrión',()=>{
  expect(civilizedLightsVisibilityVISCIV6d([1],[1],[true],[1])).toBe(0);
  expect(civilizedLightsVisibilityVISCIV6d([1],[1],[true],[0])).toBe(1);
  expect(civilizedLightsVisibilityVISCIV6d([1,1],[.7,.3],[true,false],[0,1])).toBeCloseTo(.22);
 });
 it('rechaza un nivel tecnológico inexistente sin generar ciudades ni carreteras',()=>{
  const input={width:64,height:32,maskWidth:33,maskHeight:16,landMask:new Uint8Array(33*16).fill(1),seedUint32:12};
  const atlas=buildSystemScenePlanetNightLightsV1({...input,tier:undefined as unknown as SystemSceneNightLightsInputV1['tier']});
  expect(atlas.cityCount).toBe(0);expect(atlas.connectionCount).toBe(0);
  expect(atlas.rgba.every((v,i)=>v===(i%4===3?255:0))).toBe(true);
 });
});
