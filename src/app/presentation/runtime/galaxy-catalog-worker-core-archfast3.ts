import type {UniverseGenerationKey} from '../../domain/generation/universe-generation-key';
import type {KnownDiscovery} from '../../domain/discovery/known-discovery';
import {SystemLocator,BodyLocator} from '../../domain/generation/procedural-locator';
import type {GalaxyKnowledgePlanetMoonCatalogSnapshot} from './galaxy-planet-moon-catalog-builder-archfast3';
import type {GalaxyKnowledgeMinorBodyCatalogSnapshot} from './galaxy-minor-body-catalog-builder-archfast3';
import type {ArchiveCatalogKindArchfast3,ArchiveCatalogDiscoveryArchfast3,ArchiveCatalogSnapshotArchfast3} from './galaxy-catalog-worker-protocol-archfast3';
/** Never separate historical BodyLocator records from their parent SystemLocator. */
export function archiveCatalogGroupsArchfast3(key:UniverseGenerationKey,galaxy:bigint,known:readonly KnownDiscovery[],kind:ArchiveCatalogKindArchfast3,
  batchSystems=16):ArchiveCatalogDiscoveryArchfast3[][]{
  const systems=new Map<string,ArchiveCatalogDiscoveryArchfast3[]>();
  for(const d of known){
    if(!d.generationKey.equals(key))throw new RangeError('Conocimiento de otro universo');
    const l=d.locator;
    if(l.galaxyIndex!==galaxy||(!(l instanceof SystemLocator)&&!(kind==='planet-moon'&&l instanceof BodyLocator)))continue;
    // TS narrowing across a compound expression is explicit here.
    if(!(l instanceof SystemLocator)&&!(l instanceof BodyLocator))continue;
    const id=`${l.sectorKey}/${l.galacticObjectIndex}`;
    let rows=systems.get(id);if(!rows){rows=[];systems.set(id,rows);}
    rows.push({sector:l.sectorKey,object:l.galacticObjectIndex,state:d.state.code,...(l instanceof BodyLocator?{body:l.bodyIndex}:{})});
  }
  const result:ArchiveCatalogDiscoveryArchfast3[][]=[];
  let current:ArchiveCatalogDiscoveryArchfast3[]=[],count=0;
  for(const group of systems.values()){
    for(const record of group)current.push(record);if(++count===batchSystems){result.push(current);current=[];count=0;}
  }
  if(current.length)result.push(current);
  return result;
}
const order=(a:{parentSystemLocator:SystemLocator;id:string},b:{parentSystemLocator:SystemLocator;id:string})=>{
  const x=a.parentSystemLocator,y=b.parentSystemLocator;
  return x.sectorKey!==y.sectorKey?(x.sectorKey<y.sectorKey?-1:1):x.galacticObjectIndex!==y.galacticObjectIndex
    ?(x.galacticObjectIndex<y.galacticObjectIndex?-1:1):a.id.localeCompare(b.id,'en');
};
/** Reproduce the original canonical ordering, regardless of worker completion order. */
export function mergeArchiveCatalogsArchfast3(kind:ArchiveCatalogKindArchfast3,galaxy:bigint,parts:readonly ArchiveCatalogSnapshotArchfast3[]):ArchiveCatalogSnapshotArchfast3{
  if(parts.length===0||parts.some(p=>p.galaxyIndex!==galaxy))throw Error('Lotes científicos de otra galaxia');
  if(kind==='planet-moon'){
    if(parts.some(p=>!('planets' in p)))throw Error('Tipo de catálogo incorrecto');
    const chunks=parts as readonly GalaxyKnowledgePlanetMoonCatalogSnapshot[];
    const first=chunks[0]!;
    if(chunks.some(p=>p.atmosphereProjectionVersion!==first.atmosphereProjectionVersion||p.identityCoveragePRE3310!==first.identityCoveragePRE3310||p.effectivePhysicalProjectionVIDA5!==first.effectivePhysicalProjectionVIDA5))throw Error('Revisiones científicas distintas');
    return {...first,planets:chunks.flatMap(p=>p.planets).sort(order),moons:chunks.flatMap(p=>p.moons).sort(order),
      unmaterializedMinorMoonCount:chunks.reduce((sum,p)=>sum+p.unmaterializedMinorMoonCount,0n)};
  }
  if(parts.some(p=>!('asteroids' in p)))throw Error('Tipo de catálogo incorrecto');
  const chunks=parts as readonly GalaxyKnowledgeMinorBodyCatalogSnapshot[];
  return {galaxyIndex:galaxy,asteroids:chunks.flatMap(p=>p.asteroids).sort(order),comets:chunks.flatMap(p=>p.comets).sort(order),
    transNeptunianObjects:chunks.flatMap(p=>p.transNeptunianObjects).sort(order),capturedObjects:chunks.flatMap(p=>p.capturedObjects).sort(order)};
}
