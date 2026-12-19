#!/usr/bin/env node
'use strict';
/** NAMEGEN.1-HF1 — permanent read-only auditor. Real V2 locators (including
 * the eight galaxies observed in the incident), complete historical reservation
 * catalogue, phonetic grammar, full-domain round trips and synthetic names.
 * Run: node scripts/audit-namegen1.cjs [sequentialGalaxies=11] [sample=1000000]. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{fileName:f,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,experimentalDecorators:true}}).outputText,f);
const load=p=>require(path.join(__dirname,'../src/app',p+'.ts'));
const n=load('domain/nomenclature/namegen1');
const {NAMEGEN1_HISTORICAL_OWNERS,NAMEGEN1_HISTORICAL_SEED,NAMEGEN1_ANDROID_OWNERS,NAMEGEN1_ANDROID_SEED}=load('domain/nomenclature/namegen1-historical-reservations');
const {NAMEGEN1_HF1_COMPACT_GALAXIES,NAMEGEN1_HF1_EXTRA_OWNERS}=load('domain/nomenclature/namegen1-hf1-reservations');
const {NAMEGEN1_HF1_DENSE_CENSUS}=load('domain/nomenclature/namegen1-hf1-census');
const {UniverseSeed}=load('domain/universe/universe-seed');
const {GeneratorVersion}=load('domain/generation/generator-version');
const {UniverseGenerationKey}=load('domain/generation/universe-generation-key');
const {GalaxyGenerator}=load('simulation/universe/galaxy-generator');
const {GalaxyDesignationGenerator}=load('simulation/universe/galaxy-designation-generator');
const {GalaxySectorGridGenerator}=load('simulation/sector/galaxy-sector-grid-generator');
const {GalaxySectorContentGenerator}=load('simulation/sector/galaxy-sector-content-generator');
const {GalaxySectorCoordinates}=load('domain/sector/galaxy-sector-coordinates');
const {StellarDesignationGenerator}=load('simulation/stellar/stellar-designation-generator');
const {GalacticObjectDesignationGenerator}=load('simulation/galactic-object/galactic-object-designation-generator');
const {SystemLocator}=load('domain/generation/procedural-locator');
const {ProceduralTargetResolver}=load('simulation/regeneration/procedural-target-resolver');
const {namegen1HistoricalPublicAlias}=load('simulation/nomenclature/namegen1-hf1-alias');
const bio=load('domain/nomenclature/namegen1-biology');
const key1=new UniverseGenerationKey(UniverseSeed.parse('7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5'),GeneratorVersion.V1);
const key2=new UniverseGenerationKey(key1.universeSeed,GeneratorVersion.V2);
assert.equal(key1.universeSeed.normalizedValue,NAMEGEN1_HISTORICAL_SEED);
const count=Number(process.argv[2]??11), sample=Number(process.argv[3]??1000000);
assert.ok(Number.isSafeInteger(count)&&count>0&&count<=1000&&Number.isSafeInteger(sample)&&sample>0);
const observed=[['Phaquium','618136846955087647'],['Thalveloria','1429005600170949080'],['Phazenyria','1946996987221881615'],['Thalvelea','2207335489457098810'],['Helquiaris','2209834986306538672'],['Orinarelis','2646183519195992948'],['Cormonelis','4724385831350389329'],['Lyrdraa','5450495998943460108']];
const reservationMap={...NAMEGEN1_HISTORICAL_OWNERS,...NAMEGEN1_HF1_EXTRA_OWNERS};
const owners=new Set();
function auditReservations(entries,key){const localOwners=new Set();for(const [root,owner] of Object.entries(entries)){
 assert.ok(!localOwners.has(owner),`Reserva múltiple: ${owner}`);localOwners.add(owner);
 assert.equal(n.namegen1IsGeneratedNamespace(root),false,`Solapamiento con gramática: ${root}`);
 const [kind,g,s,o]=owner.split(':');
 const value=kind==='g'?GalaxyDesignationGenerator.generate(key,BigInt(g)).name:StellarDesignationGenerator.generate(key,new SystemLocator(BigInt(g),BigInt(s),BigInt(o))).name;
 assert.equal(value.toLowerCase(),root,`Reserva histórica: ${owner}`);
 }return localOwners;}
for(const o of auditReservations(reservationMap,key1))owners.add(o);
const androidKey=new UniverseGenerationKey(UniverseSeed.parse('7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B1'),GeneratorVersion.V1);
assert.equal(androidKey.universeSeed.normalizedValue,NAMEGEN1_ANDROID_SEED);auditReservations(NAMEGEN1_ANDROID_OWNERS,androidKey);
const max=(1n<<63n)-1n,min=-(1n<<63n), families=['galaxy','system','galactic-object','species','civilization','colony','settlement'];
for(const g of [0n,1n,618136846955087647n,max]){
 assert.equal(n.namegen1GalaxyFromRank(n.namegen1GalaxyRank(g)),g);
 for(const s of [min,-1n,0n,1n,max])for(const o of [0n,7n,8n,31n,32n,max]){
 const address={galaxyIndex:g,sectorKey:s,galacticObjectIndex:o};
 const rank=n.namegen1AddressRank(address);assert.deepEqual(n.namegen1AddressFromRank(rank),address);
 const compact=n.namegen1CompactAddressRank(address);assert.deepEqual(n.namegen1CompactAddressFromRank(compact),address);
 for(const family of families)assert.equal(n.namegen1DecodeRank(n.namegen1EncodeRank(compact,family),family),compact);
 }}
const synthetic=new Set(),styles=new Set();for(let i=0;i<sample;i++){
 const rank=BigInt(i),family=families[i%families.length];const value=n.namegen1EncodeRank(rank,family);const decoded=n.namegen1DecodeIdentity(value);
 assert.equal(decoded.rank,rank);assert.equal(decoded.family,family);styles.add(decoded.phoneticFamily);
 assert.ok(/^[A-Z][a-z]+$/u.test(value)&&!synthetic.has(value),`Colisión sintética: ${value}`);synthetic.add(value);
}synthetic.clear();if(sample>=100)assert.equal(styles.size,12);
const publicNames=new Map(),oldNames=new Map();const perGalaxy=[];let total=0,objects=0,retained=0,aliases=0;const collisions=[];
const lengths={galaxy:{},system:{},'galactic-object':{},species:{},civilization:{},colony:{},settlement:{}};
function record(name,owner,family){const norm=name.normalize('NFKC').toLowerCase();assert.ok(/^[A-Z][a-z]+$/u.test(name),`Formato: ${name}`);assert.ok(!publicNames.has(norm),`Colisión: ${name}: ${publicNames.get(norm)} / ${owner}`);publicNames.set(norm,owner);lengths[family][name.length]=(lengths[family][name.length]??0)+1;}
for(const g of NAMEGEN1_HF1_COMPACT_GALAXIES){const name=GalaxyDesignationGenerator.generate(key2,BigInt(g)).name;record(name,`g:${g}`,'galaxy');assert.equal(n.namegen1GalaxyFromRank(n.namegen1GalaxyRank(BigInt(g))),BigInt(g));}
const realSystems=[],realDense=new Set();
const galaxyIndices=[...new Set([...Array.from({length:count},(_,i)=>String(i)),...observed.map(x=>x[1])])];
for(const i of galaxyIndices){
 const g=BigInt(i),gal=GalaxyGenerator.generate(key2,g),name=gal.designation.name;
 if(!NAMEGEN1_HF1_COMPACT_GALAXIES.includes(i))record(name,`g:${i}`,'galaxy');
 const expected=observed.find(x=>x[1]===i);if(expected)assert.equal(name,expected[0]);
 const half=GalaxySectorGridGenerator.generate(gal).halfExtentInSectors;let systems=0,localObjects=0,localRetained=0;const localExamples=[];
 for(let x=-half;x<=half;x++)for(let y=-half;y<=half;y++){
  const sector=GalaxySectorContentGenerator.generate(gal,new GalaxySectorCoordinates(x,y));
  for(const l of sector.systemLocators){
   const d=StellarDesignationGenerator.generate(key1,l),root=StellarDesignationGenerator.historicalName(key1,l),owner=`s:${l.galaxyIndex}:${l.sectorKey}:${l.galacticObjectIndex}`;
   realSystems.push(l);const denseRank=n.namegen1CompactAddressRank(l);if(denseRank%5n===0n)realDense.add(denseRank.toString());
   record(d.name,owner,'system');assert.equal(d.proceduralCode,`GEN-V1-G${l.galaxyIndex}-S${l.sectorKey}-O${l.galacticObjectIndex}-SYS-${ProceduralTargetResolver.resolveTargetSeed(key1,l).normalizedValue}`);
   if(root!==d.name){assert.equal(namegen1HistoricalPublicAlias(key2,d.name+' b II'),root+' b II');aliases++;if(localExamples.length<4)localExamples.push({old:root,new:d.name,owner});}
   const prior=oldNames.get(root);if(prior){prior.count++;if(prior.examples.length<8)prior.examples.push({owner,name:d.name});}else oldNames.set(root,{count:1,examples:[{owner,name:d.name}]});
   if(root===d.name){retained++;localRetained++;}systems++;total++;
  }
  for(const l of sector.galacticObjectLocators??[]){
   const denseRank=n.namegen1CompactAddressRank(l);if(denseRank%5n===0n)realDense.add(denseRank.toString());
   const name=GalacticObjectDesignationGenerator.generate(key1,l);record(name,`o:${l.galaxyIndex}:${l.sectorKey}:${l.galacticObjectIndex}`,'galactic-object');objects++;localObjects++;
  }
 }
 perGalaxy.push({index:i,name,systems,objects:localObjects,retained:localRetained,examples:localExamples});
}
for(const [root,group] of oldNames)if(group.count>1)collisions.push({root,...group});
collisions.sort((a,b)=>b.count-a.count||a.root.localeCompare(b.root));
const denseSize=NAMEGEN1_HF1_DENSE_CENSUS.reduce((s,[,v])=>s+v.length,0);
for(let i=0;i<denseSize;i++){const rank=5n*BigInt(i);assert.equal(n.namegen1CompactAddressRank(n.namegen1CompactAddressFromRank(rank)),rank);}
if(count>=11)assert.equal(realDense.size,denseSize,'Censo denso real incompleto');
const biologicalNames=new Set();
const bioSamples=Math.min(10000,realSystems.length);
for(let i=0;i<bioSamples;i++){
 const l=realSystems[Math.floor(i*realSystems.length/bioSamples)],key=`${l.galaxyIndex}:${l.sectorKey}:${l.galacticObjectIndex}:${i%8}:${i%2===0?'PLANET:-':'MOON:'+i%8}`;
 for(const group of ['MICROORGANISMS','FUNGI','REPTILES','HUMANOIDS']){
  const name=bio.namegen1SpeciesName(key,{group,proceduralName:'Aelix ia1'});assert.ok(!biologicalNames.has(name)&&!publicNames.has(name.toLowerCase()));biologicalNames.add(name);lengths.species[name.length]=(lengths.species[name.length]??0)+1;
 }
 for(const family of ['civilization','colony','settlement']){const name=bio.namegen1LocalBiologicalName(key,0,family);assert.ok(name&&!biologicalNames.has(name)&&!publicNames.has(name.toLowerCase()));biologicalNames.add(name);lengths[family][name.length]=(lengths[family][name.length]??0)+1;}
}
// Deliberate large biological locators: preserve uniqueness even if a longer
// name is mathematically necessary. They are NOT normal-length samples.
const extremes=new Set();for(const g of [0n,max])for(const s of [min,max])for(const o of [0n,max]){
 const key=`${g}:${s}:${o}:${max}:MOON:${max}`;
 for(const family of ['civilization','colony','settlement']){const value=bio.namegen1LocalBiologicalName(key,1,family);assert.ok(value&&!extremes.has(value));extremes.add(value);}
}
function summary(hist){const entries=Object.entries(hist).map(([k,v])=>[Number(k),v]);const total=entries.reduce((s,[,v])=>s+v,0);return {total,min:Math.min(...entries.map(([k])=>k)),max:Math.max(...entries.map(([k])=>k)),within5to12:entries.reduce((s,[k,v])=>s+(k>=5&&k<=12?v:0),0),within16:entries.reduce((s,[k,v])=>s+(k<=16?v:0),0),hist};}
const result={revision:n.NAMEGEN1_REVISION,denseAddresses:denseSize,extremeBiologicalNames:extremes.size,biologicalSyntheticNames:biologicalNames.size,galaxies:galaxyIndices.length,compactGalaxies:NAMEGEN1_HF1_COMPACT_GALAXIES.length,systems:total,objects,syntheticRanks:sample,reserved:owners.size,retained,aliases,styles:styles.size,oldDistinct:oldNames.size,oldDuplicateGroups:collisions.length,oldExcess:total-oldNames.size,newCollisions:0,lengths:Object.fromEntries(Object.entries(lengths).map(([family,hist])=>[family,summary(hist)])),perGalaxy,gliaroria:collisions.find(c=>c.root==='Gliaroria')??null,examples:collisions.slice(0,12)};
console.log(JSON.stringify(result,null,2));
