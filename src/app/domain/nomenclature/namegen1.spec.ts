import {describe,expect,it} from 'vitest';
import {namegen1AddressRank,namegen1AddressFromRank,namegen1EncodeRank,namegen1DecodeRank,namegen1SystemName,namegen1GalaxyName,namegen1GalacticObjectName,namegen1HistoricalAlias} from './namegen1';
import {namegen1BodyLocalRank,namegen1SpeciesName,namegen1LocalBiologicalName} from './namegen1-biology';
import {NAMEGEN1_HISTORICAL_SEED} from './namegen1-historical-reservations';
describe('NAMEGEN.1 — nomenclatura inyectiva',()=>{
 it('conserva los 190 bits completos del localizador, incluso los extremos',()=>{
  const max=(1n<<63n)-1n,min=-(1n<<63n);
  for(const g of [0n,1n,max])for(const s of [min,-1n,0n,1n,max])for(const o of [0n,31n,32n,max]){
   const address={galaxyIndex:g,sectorKey:s,galacticObjectIndex:o};
   const rank=namegen1AddressRank(address);expect(namegen1AddressFromRank(rank)).toEqual(address);
   expect(namegen1DecodeRank(namegen1EncodeRank(rank,'system'),'system')).toBe(rank);
  }
 });
 it('resuelve raíces repetidas y separa familias sin consultar un registro mutable',()=>{
  const seed='test';const a={galaxyIndex:0n,sectorKey:-12n,galacticObjectIndex:1n},b={...a,galaxyIndex:1n};
  const aName=namegen1SystemName(seed,'Gliaroria',a),bName=namegen1SystemName(seed,'Gliaroria',b);
  expect(new Set([aName,bName,namegen1GalacticObjectName('Gliaroria',a),namegen1GalaxyName(seed,'Gliaroria',1n)]).size).toBe(4);
  expect(namegen1SystemName(seed,'Gliaroria',a)).toBe(aName);
  expect(namegen1HistoricalAlias('Gliaroria-Sababa b II')).toBe('Gliaroria b II');
  expect(aName).toMatch(/^[A-Z][a-z]+$/u);
  expect(bName).toMatch(/^[A-Z][a-z]+$/u);
  expect(namegen1GalaxyName(NAMEGEN1_HISTORICAL_SEED,'Elixisis',0n)).toBe('Elixisis');
 });
 it('proyecta especies y asentamientos por cuerpo y ordinal sin mutar el nombre científico',()=>{
  const a='0:1:2:3:PLANET:-',b='0:1:2:3:MOON:0';
  const sp={group:'FUNGI' as const,proceduralName:'Aelix ia1'};
  const names=[namegen1SpeciesName(a,sp),namegen1SpeciesName(b,sp),namegen1SpeciesName(a,{...sp,group:'MICROORGANISMS'}),namegen1LocalBiologicalName(a,0,'civilization'),namegen1LocalBiologicalName(a,0,'colony'),namegen1LocalBiologicalName(a,0,'settlement')];
  expect(new Set(names).size).toBe(names.length);expect(sp.proceduralName).toBe('Aelix ia1');
  expect(namegen1BodyLocalRank(a,0n)).not.toBe(namegen1BodyLocalRank(b,0n));
 });
});

import {namegen1CompactAddressRank,namegen1CompactAddressFromRank,namegen1GalaxyRank,namegen1GalaxyFromRank,namegen1DecodeIdentity,NAMEGEN1_PHONETIC_FAMILIES,namegen1IsGeneratedNamespace} from './namegen1';
import {NAMEGEN1_HF1_COMPACT_GALAXIES,NAMEGEN1_HF1_EXTRA_OWNERS} from './namegen1-hf1-reservations';
import {NAMEGEN1_HISTORICAL_OWNERS,NAMEGEN1_ANDROID_OWNERS} from './namegen1-historical-reservations';

describe('NAMEGEN.1-HF1 — palabras naturales y reservas históricas',()=>{
 it('conserva los índices de la captura sin añadir un sufijo',()=>{
  const observed=[['Phaquium',618136846955087647n],['Thalveloria',1429005600170949080n],['Phazenyria',1946996987221881615n],['Thalvelea',2207335489457098810n],['Helquiaris',2209834986306538672n],['Orinarelis',2646183519195992948n],['Cormonelis',4724385831350389329n],['Lyrdraa',5450495998943460108n]] as const;
  for(const [name,index] of observed){
   expect(namegen1GalaxyName(NAMEGEN1_HISTORICAL_SEED,name,index)).toBe(name);
   expect(namegen1GalaxyFromRank(namegen1GalaxyRank(index))).toBe(index);
  }
 });
 it('reconcilia ramas compactas y extremas sin perder ningún bit',()=>{
  const max=(1n<<63n)-1n,min=-(1n<<63n);
  for(const g of [0n,618136846955087647n,max])for(const s of [min,-1n,0n,1n,max])for(const o of [0n,7n,8n,max]){
   const address={galaxyIndex:g,sectorKey:s,galacticObjectIndex:o};
   const rank=namegen1CompactAddressRank(address);expect(namegen1CompactAddressFromRank(rank)).toEqual(address);
   expect(namegen1DecodeRank(namegen1EncodeRank(rank,'system'),'system')).toBe(rank);
  }
  expect(new Set(NAMEGEN1_HF1_COMPACT_GALAXIES).size).toBe(NAMEGEN1_HF1_COMPACT_GALAXIES.length);
 });
 it('separa las doce familias fonéticas, las categorías y las reservas',()=>{
  expect(NAMEGEN1_PHONETIC_FAMILIES).toHaveLength(12);
  const reservations={...NAMEGEN1_HISTORICAL_OWNERS,...NAMEGEN1_HF1_EXTRA_OWNERS};
  expect(new Set(Object.values(reservations)).size).toBe(Object.keys(reservations).length);
  for(const root of [...Object.keys(reservations),...Object.keys(NAMEGEN1_ANDROID_OWNERS)])expect(namegen1IsGeneratedNamespace(root)).toBe(false);
  const styles=new Set<number>(), names=new Set<string>();
  for(let i=0n;i<1000n;i++)for(const family of ['galaxy','system','galactic-object','species','civilization','colony','settlement'] as const){
   const name=namegen1EncodeRank(i,family),decoded=namegen1DecodeIdentity(name);
   expect(decoded?.rank).toBe(i);expect(decoded?.family).toBe(family);expect(name).toMatch(/^[A-Z][a-z]{4,15}$/u);
   expect(names.has(name.toLowerCase())).toBe(false);names.add(name.toLowerCase());styles.add(decoded!.phoneticFamily);
  }
  expect(styles.size).toBe(12);
 },15000);
 it('elimina el sufijo artificial biológico sin tocar el nombre científico',()=>{
  const species={group:'FUNGI' as const,proceduralName:'Aelix ia1'};
  const body='618136846955087647:1:0:1:PLANET:-';
  const name=namegen1SpeciesName(body,species);
  expect(name).toMatch(/^[A-Z][a-z]+$/u);expect(namegen1DecodeIdentity(name)?.family).toBe('species');
  expect(species.proceduralName).toBe('Aelix ia1');
 });
});
