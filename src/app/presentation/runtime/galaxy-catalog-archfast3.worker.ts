import {UniverseSeed} from '../../domain/universe/universe-seed';
import {UniverseGenerationKey} from '../../domain/generation/universe-generation-key';
import {GeneratorVersion} from '../../domain/generation/generator-version';
import {KnownDiscovery} from '../../domain/discovery/known-discovery';
import {DiscoveryState} from '../../domain/discovery/discovery-state';
import {SystemLocator,BodyLocator} from '../../domain/generation/procedural-locator';
import {buildGalaxyPlanetMoonCatalogSnapshot} from './galaxy-planet-moon-catalog-builder-archfast3';
import {buildGalaxyMinorBodyCatalogSnapshot} from './galaxy-minor-body-catalog-builder-archfast3';
import type {ArchiveCatalogWorkerRequestArchfast3,ArchiveCatalogWorkerReplyArchfast3} from './galaxy-catalog-worker-protocol-archfast3';
const scope=globalThis as unknown as {onmessage:(e:MessageEvent<ArchiveCatalogWorkerRequestArchfast3>)=>void;postMessage:(reply:ArchiveCatalogWorkerReplyArchfast3)=>void};
scope.onmessage=({data})=>{
  try{
    const key=new UniverseGenerationKey(UniverseSeed.parse(data.seed),GeneratorVersion.fromCode(data.version));
    const discoveries=data.discoveries.map(d=>new KnownDiscovery(key,d.body===undefined
      ?new SystemLocator(data.galaxy,d.sector,d.object):new BodyLocator(data.galaxy,d.sector,d.object,d.body),DiscoveryState.fromCode(d.state)));
    const value=data.kind==='planet-moon'?buildGalaxyPlanetMoonCatalogSnapshot(key,data.galaxy,discoveries)
      :buildGalaxyMinorBodyCatalogSnapshot(key,data.galaxy,discoveries);
    scope.postMessage({id:data.id,value});
  }catch(error){scope.postMessage({id:data.id,error:error instanceof Error?error.message:String(error)});}
};
