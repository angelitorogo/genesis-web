import {describe,it,expect} from 'vitest';
import {UniverseSeed} from '../../domain/universe/universe-seed';
import {UniverseGenerationKey} from '../../domain/generation/universe-generation-key';
import {GeneratorVersion} from '../../domain/generation/generator-version';
import {SystemLocator,BodyLocator} from '../../domain/generation/procedural-locator';
import {KnownDiscovery} from '../../domain/discovery/known-discovery';
import {DiscoveryState} from '../../domain/discovery/discovery-state';
import {archiveCatalogGroupsArchfast3,mergeArchiveCatalogsArchfast3} from './galaxy-catalog-worker-core-archfast3';
import {buildGalaxyPlanetMoonCatalogSnapshot} from './galaxy-planet-moon-catalog-builder-archfast3';
import {buildGalaxyMinorBodyCatalogSnapshot} from './galaxy-minor-body-catalog-builder-archfast3';
import type {ArchiveCatalogDiscoveryArchfast3} from './galaxy-catalog-worker-protocol-archfast3';
const key=new UniverseGenerationKey(UniverseSeed.parse('7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B1'),GeneratorVersion.V2);
const known=[new KnownDiscovery(key,new SystemLocator(0n,0n,1n),DiscoveryState.CONFIRMED),
  new KnownDiscovery(key,new SystemLocator(0n,0n,2n),DiscoveryState.DISCOVERED),
  new KnownDiscovery(key,new BodyLocator(0n,0n,2n,0n),DiscoveryState.CATALOGUED)];
const reconstruct=(group:ArchiveCatalogDiscoveryArchfast3[])=>group.map(d=>new KnownDiscovery(key,d.body===undefined
  ?new SystemLocator(0n,d.sector,d.object):new BodyLocator(0n,d.sector,d.object,d.body),DiscoveryState.fromCode(d.state)));
// Compare wire-format content, since structured clone intentionally strips class prototypes.
const wire=(value:unknown)=>JSON.stringify(value,(_k,v)=>typeof v==='bigint'?{__genesisBigInt:String(v)}:v);
describe('ARCHFAST.3 — paridad de la proyección científica por sistemas',()=>{
  it('planetas y lunas: la partición conserva identidades, campos científicos y orden',()=>{
    const groups=archiveCatalogGroupsArchfast3(key,0n,known,'planet-moon',1);
    expect(groups.map(g=>g.length)).toEqual([1,2]);
    const parts=groups.map(group=>buildGalaxyPlanetMoonCatalogSnapshot(key,0n,reconstruct(group))).reverse();
    const merged=mergeArchiveCatalogsArchfast3('planet-moon',0n,parts);
    expect(wire(merged)).toBe(wire(buildGalaxyPlanetMoonCatalogSnapshot(key,0n,known)));
  },15_000);
  it('cuerpos menores: las cuatro familias se conservan sin revelar sistemas no confirmados',()=>{
    const groups=archiveCatalogGroupsArchfast3(key,0n,known,'minor-body',1);
    const parts=groups.map(group=>buildGalaxyMinorBodyCatalogSnapshot(key,0n,reconstruct(group))).reverse();
    expect(wire(mergeArchiveCatalogsArchfast3('minor-body',0n,parts))).toBe(wire(buildGalaxyMinorBodyCatalogSnapshot(key,0n,known)));
  },15_000);
});
