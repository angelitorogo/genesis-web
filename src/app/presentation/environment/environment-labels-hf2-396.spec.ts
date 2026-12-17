import {describe,it,expect} from 'vitest';
import type {Vida6HabitatKind} from '../../domain/life/vida6-ecosystems-species';
import {etiquetaVidaEs,etiquetaNichoVidaEs} from '../scientific/vida9-etiquetas-es';
import {environmentRows396} from './environment-map-396';
import type {RegionalSample396} from './regional-environment-396';

const labels:Record<Vida6HabitatKind,string>={
 AQUIFER:'Acuífero',SUBSURFACE_CAVERN:'Caverna subterránea',PROTECTED_SEEP:'Filtración protegida',
 SURFACE_ROCK_SHELTER:'Refugio rocoso',SURFACE_SOIL:'Suelo superficial',SURFACE_CANOPY:'Dosel vegetal',
 SURFACE_WET_MARGIN:'Margen húmedo',SURFACE_OPEN_TERRAIN:'Terreno abierto',SURFACE_AIR:'Medio aéreo'
};
const ids=Object.keys(labels) as Vida6HabitatKind[];
const sample:RegionalSample396={latitude:0,longitude:0,elevationMeters:100,temperatureK:280,globalReferenceK:280,localTemperatureResolved:true,minimumK:270,maximumK:290,irradiationEarth:.5,exposureRelative:1,humidity01:.6,aridity01:.4,waterInfluence01:.5,coast01:.3,river01:.2,continentality01:.7,tidalScaleMeters:null,tidalPotentialM2S2:null,intertidalPotential:null,geothermal01:0,subsurfacePotential:null,region:'Llanura mineral',weights:[{label:'Llanura mineral',weight:1}],biome:null,biomes:[],niches:ids,reconstruction:'39.6/v1'};
const row=(s:RegionalSample396)=>environmentRows396(s).find(r=>r.label==='Nichos superficiales VIDA compatibles')?.value;

describe('GENESIS 39.6-HF2 · presentación ambiental en español',()=>{
 it('traduce los nueve hábitats VIDA con el diccionario común',()=>{
  for(const id of ids)expect(etiquetaVidaEs(id)).toBe(labels[id]);
 });
 it('traduce las filas compartidas por mapa y superficie sin modificar los identificadores',()=>{
  const before=JSON.stringify(sample);
  expect(row(sample)).toBe(ids.map(id=>labels[id]).join(' · '));
  expect(JSON.stringify(sample)).toBe(before);
  expect(row({...sample,niches:[]})).toBe('Ninguno acreditado / no resuelto');
 });
 it('no muestra códigos desconocidos, incluso en los nichos compuestos',()=>{
  for(const code of ['FUTURE_HABITAT','constructor','__proto__','toString',''])expect(etiquetaVidaEs(code)).toBe('Sin denominación disponible');
  expect(etiquetaNichoVidaEs('SURFACE_SOIL/PHOTOSYNTHETIC')).toBe('Suelo superficial / Fotosintético');
  expect(etiquetaNichoVidaEs('SURFACE_SOIL/FUTURE_NUTRITION')).toBe('Suelo superficial / Sin denominación disponible');
 });
});
