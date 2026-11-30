import {describe,expect,it} from 'vitest';
import {colsurf4AtmosphereTintFromModel,colsurf4SkyProfile} from './colsurf4-colonial-atmosphere';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const moon:Colsurf3Environment={moon:true,surfaceStyle:'rocky',iceCoverage01:.02,
 baseColorHex:'#999999',pressurePascal:0,temperatureKelvin:120,function:'HABITATION'};
const planet:Colsurf3Environment={...moon,moon:false,pressurePascal:101325};
const rgb=(value:string):number[]=>[1,3,5].map(i=>parseInt(value.slice(i,i+2),16));

describe('GENESIS COLSURF.4 · óptica del cielo colonial',()=>{
 it('ausencia de atmósfera: espacio negro, sin bruma',()=>{
  const profile=colsurf4SkyProfile(moon);
  expect(profile.hasAtmosphere).toBe(false);
  expect(profile.skyHex).toBe('#02040a');
  expect(profile.hazeFarFootprints).toBe(0);
 });
 it('azules, amarillas, rojizas, verdes y blancas respetan su tinte óptico',()=>{
  const blue=rgb(colsurf4SkyProfile({...planet,atmosphereTintHex:'#427dcd'}).skyHex);
  const yellow=rgb(colsurf4SkyProfile({...planet,atmosphereTintHex:'amarillenta'}).skyHex);
  const red=rgb(colsurf4SkyProfile({...planet,atmosphereTintHex:'rojiza'}).skyHex);
  const green=rgb(colsurf4SkyProfile({...planet,atmosphereTintHex:'verdosa'}).skyHex);
  const white=rgb(colsurf4SkyProfile({...planet,atmosphereTintHex:'blanquecina'}).skyHex);
  expect(blue[2]).toBeGreaterThan(blue[0]!);
  expect(yellow[0]).toBeGreaterThan(yellow[2]!);
  expect(red[0]).toBeGreaterThan(red[1]!);
  expect(green[1]).toBeGreaterThan(green[0]!);
  expect(Math.max(...white)-Math.min(...white)).toBeLessThan(50);
 });
 it('COLSURF.6H: cobertura nubosa local aclara el cielo sin convertir el suelo en cielo',()=>{
  const clear=colsurf4SkyProfile({...planet,atmosphereTintHex:'#668dc3',cloudCoverageFraction01:0});
  const cloudy=colsurf4SkyProfile({...planet,atmosphereTintHex:'#668dc3',cloudCoverageFraction01:.98});
  expect(rgb(cloudy.skyHex)[0]).toBeGreaterThan(rgb(clear.skyHex)[0]!);
  expect(Math.max(...rgb(cloudy.skyHex))-Math.min(...rgb(cloudy.skyHex))).toBeLessThan(
    Math.max(...rgb(clear.skyHex))-Math.min(...rgb(clear.skyHex)));
  expect(colsurf4SkyProfile({...planet,atmosphereTintHex:'blanquecina'}).skyHex)
    .not.toBe(colsurf4SkyProfile({...planet,atmosphereTintHex:'#668dc3'}).skyHex);
 });
 it('la presión atenúa cielos finos y estrecha la bruma cuando es muy densa',()=>{
  const thin=colsurf4SkyProfile({...planet,pressurePascal:180});
  const regular=colsurf4SkyProfile(planet);
  const thick=colsurf4SkyProfile({...planet,pressurePascal:850000});
  expect(thin.opticalDensity01).toBeLessThan(regular.opticalDensity01);
  expect(thin.hazeFarFootprints).toBeGreaterThan(thick.hazeFarFootprints);
  expect(rgb(thin.skyHex).reduce((a,b)=>a+b,0)).toBeLessThan(
    rgb(regular.skyHex).reduce((a,b)=>a+b,0));
 });
 it('no infiere la presión de la luna cuando solo consta atmósfera presente',()=>{
  const profile=colsurf4SkyProfile({...moon,pressurePascal:null,atmospherePresent:true});
  expect(profile.hasAtmosphere).toBe(true);
  expect(profile.hazeFarFootprints).toBeGreaterThan(0);
 });
 it('el albedo del suelo NO modifica el color del cielo',()=>{
  expect(colsurf4SkyProfile({...planet,baseColorHex:'#cc1100'}).skyHex)
   .toBe(colsurf4SkyProfile({...planet,baseColorHex:'#ddff00'}).skyHex);
 });
 it('prioriza datos ópticos explícitos sin confundirlos con baseColorHex',()=>{
  expect(colsurf4AtmosphereTintFromModel({baseColorHex:'#ffff00',
   atmosphere:{skyColorHex:'#bba044'}})).toBe('#bba044');
  expect(colsurf4AtmosphereTintFromModel({baseColorHex:'#ff0000'})).toBeNull();
  expect(colsurf4AtmosphereTintFromModel({atmosphereColorName:'turquesa'})).toBe('#4abac1');
 });
 it('la misma configuración devuelve exactamente el mismo cielo',()=>{
  expect(colsurf4SkyProfile(planet)).toEqual(colsurf4SkyProfile({...planet}));
 });
});
