import {BodyLocator,GalacticObjectLocator,SystemLocator,type ProceduralLocator} from '../../domain/generation/procedural-locator';
import {DiscoveryTargetType} from '../../domain/discovery/discovery-target-type';
import {DiscoveryState} from '../../domain/discovery/discovery-state';
import type {UniverseGenerationKey} from '../../domain/generation/universe-generation-key';
import {GenesisIndexedDb} from '../../data/local/indexed-db/genesis-indexed-db';
import {DexieVida9BiologyExplorationRepository} from '../../data/local/repository/dexie-vida9-biology-exploration.repository';
import {ProceduralTargetResolver} from '../../simulation/regeneration/procedural-target-resolver';
import {vida9V3ConfirmedPhysicalTargets,type Vida9V3ConfirmedPhysicalTargets} from '../runtime/vida9-v3-confirmed-physical-targets';
import {resolveEffectivePlanetVIDA5,safeCatalogPlanetProjectionV3} from '../runtime/galaxy-catalog-effective-planet-vida5';
import {CompactHostPlanetarySystemGenerator} from '../../simulation/planetary/compact-host-planetary-system-generator';
import {IntermediateMassBlackHoleGenerator} from '../../simulation/galactic-object/intermediate-mass-black-hole-generator';
import {archivePageBiologyLocator38BisB1} from '../genesis-archive/38-bis/genesis-universal-archive-biology-page-38-bis-b1';
import type {UniversalArchiveRow38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-38-bis.model';
import type {Vida9BiologyRecord} from '../../domain/life/vida9-biology-exploration';
import {rowAction,type MetricValues} from './scientific-milestones-4113-hf1.model';

export interface MilestoneExtra {readonly id:string;readonly values:MetricValues;readonly failed?:boolean;}
/** Existing public CT-0 resolvers, no discovery writes and no new VIDA records
 * or persistence. Existing deterministic CT-0 projections are reused. Only physically materialized and independently confirmed rows
 * are evaluated. Never materialize identity-only minor moons for a record. */
export class MilestonePhysicsReader {
  private readonly db=new GenesisIndexedDb();
  private readonly biology=new DexieVida9BiologyExplorationRepository(this.db);
  private readonly sources=new Map<string,Vida9V3ConfirmedPhysicalTargets|null>();
  private readonly effective=new Map<string,MetricValues>();
  private scope='';
  close():void{this.sources.clear();this.effective.clear();this.db.close();}
  private async confirmed(key:UniverseGenerationKey,locator:ProceduralLocator):Promise<boolean>{
    const seed=ProceduralTargetResolver.resolveTargetSeed(key,locator).normalizedValue;
    const row=await this.db.discoveries.get([key.universeSeed.serialize(),key.generatorVersionCode,DiscoveryTargetType.fromLocator(locator).code,seed]);
    if(!row||row.discoveryStateCode!==DiscoveryState.CONFIRMED.code||row.galaxyIndex!==locator.galaxyIndex.toString())return false;
    if(locator instanceof SystemLocator||locator instanceof GalacticObjectLocator)return row.sectorKey===locator.sectorKey.toString()&&row.galacticObjectIndex===locator.galacticObjectIndex.toString();
    return false;
  }
  private source(key:UniverseGenerationKey,system:SystemLocator,id:string):Vida9V3ConfirmedPhysicalTargets|null{
    if(this.sources.has(id)){const value=this.sources.get(id)!;this.sources.delete(id);this.sources.set(id,value);return value;}
    const value=vida9V3ConfirmedPhysicalTargets(key,system);this.sources.set(id,value);
    if(this.sources.size>6)this.sources.delete(this.sources.keys().next().value!);
    return value;
  }
  async read(key:UniverseGenerationKey,rows:readonly UniversalArchiveRow38Bis[],biologyOnly=false):Promise<MilestoneExtra[]>{
    const scope=`${key.universeSeed.serialize()}|${key.generatorVersionCode}`;
    if(this.scope!==scope){this.sources.clear();this.effective.clear();this.scope=scope;}
    await this.db.openDatabase();
    const allowed=new Map<string,boolean>();
    const output:MilestoneExtra[]=[];
    const biological=rows.map(archivePageBiologyLocator38BisB1).filter(x=>x!==null);
    // Only confirmed systems may authorize private biology reads.
    for(const l of biological){if(allowed.has(l.systemStorageKey))continue;const system=new SystemLocator(BigInt(l.galaxyIndex),BigInt(l.sectorKey),BigInt(l.galacticObjectIndex));
      allowed.set(l.systemStorageKey,await this.confirmed(key,system));}
    const records=key.generatorVersionCode===3?await this.biology.getManyValidatedArchfast3(key.universeSeed.serialize(),key.generatorVersionCode,
      biological.filter(l=>allowed.get(l.systemStorageKey)).map(l=>l.bodyStorageKey)):new Map<string,Vida9BiologyRecord|null>();
    for(const row of rows){
      const values:Record<string,number|null|undefined>={};let failed=false;
      try{
        const l=archivePageBiologyLocator38BisB1(row);
        if(l&&allowed.get(l.systemStorageKey)){
          const route=rowAction(row)!.route;
          const body=new BodyLocator(BigInt(l.galaxyIndex),BigInt(l.sectorKey),BigInt(l.galacticObjectIndex),BigInt(route[5]!));
          const system=new SystemLocator(body.galaxyIndex,body.sectorKey,body.galacticObjectIndex);
          const record=records.get(l.bodyStorageKey);
          if(record&&record.nativeLifePresent&&record.ecosystem.biospherePresent)values['species']=record.ecosystem.species.length;
          if(biologyOnly){output.push({id:row.id,values});continue;}
          const source=this.source(key,system,l.systemStorageKey);
          if(row.category==='planets'){
            if(this.effective.has(l.bodyStorageKey))Object.assign(values,this.effective.get(l.bodyStorageKey));
            else {
              const planet=source?safeCatalogPlanetProjectionV3(()=>source.resolvePlanet(body)):null;
              if(planet){
                const detail=planet.detail;
                Object.assign(values,{rotation:detail.general.rotationPeriodHours,eccentricity:detail.orbit.eccentricity,
                  tilt:detail.general.axialTiltDegrees,metal:detail.general.metallicCoreMassFraction01*100,
                  tidal:detail.geology.tidalHeatingIndex01===null?null:detail.geology.tidalHeatingIndex01*100});
                // Match the exact public, effective CT-0 atmosphere already
                // used by the catalogue (read-only deterministic projection).
                const effective=resolveEffectivePlanetVIDA5(key,body,planet).detail;
                values['ice']=effective.surface.surfaceIceCoverageFraction01===null?null:effective.surface.surfaceIceCoverageFraction01*100;
                if(!effective.atmosphere.isDeepEnvelope&&effective.atmosphere.retainedSurfacePressurePascal!==null)
                  values['pressure']=effective.atmosphere.retainedSurfacePressurePascal/100000;
                const physical={...values};delete physical['species'];this.effective.set(l.bodyStorageKey,physical);
                if(this.effective.size>128)this.effective.delete(this.effective.keys().next().value!);
              }else if(row.subtitle.startsWith('Anfitrión compacto ·')){
                const p=CompactHostPlanetarySystemGenerator.generateOrNull(key,system)?.planets.find(p=>p.locator.bodyIndex===body.bodyIndex);
                if(p)values['eccentricity']=p.eccentricity;
              }
            }
          }else if(source){
            const moon=source.resolveMoon(body,BigInt(route[7]!));
            if(moon){const d=moon.detail;
              Object.assign(values,{temperature:d.environment.estimatedSurfaceTemperatureKelvin,rotation:d.tides.rotationPeriodHours,
                eccentricity:d.orbit.eccentricity,tidal:d.tides.tidalHeatingIndex01*100});
              const atmosphere=d.environment.atmosphereAssessment;
              if(atmosphere?.pressureBasis==='PHYSICAL_BALANCE'&&atmosphere.estimatedSurfacePressurePascal!==null)
                values['pressure']=atmosphere.estimatedSurfacePressurePascal/100000;
            }
          }
        }else if(row.category==='stars'){
          const a=rowAction(row);if(a){const r=a.route;const system=new SystemLocator(BigInt(r[1]!),BigInt(r[2]!),BigInt(r[3]!));
            if(await this.confirmed(key,system)){
              const host=CompactHostPlanetarySystemGenerator.generateOrNull(key,system)?.host;
              if(host&&/pulsar/i.test(host.type))values['pulsar-period']=host.scientificState.rotationPeriodSeconds;
              if(host&&/magnetar/i.test(host.type))values['magnetar-field']=host.scientificState.surfaceMagneticFieldTesla;
            }
          }
        }else if(row.category==='extremes'){
          const a=rowAction(row);if(a){const r=a.route;const locator=new GalacticObjectLocator(BigInt(r[1]!),BigInt(r[2]!),BigInt(r[3]!));
            if(await this.confirmed(key,locator))values['intermediate-black-hole']=IntermediateMassBlackHoleGenerator.generate(key,locator)?.physicalProperties.massSolar;
          }
        }
      }catch{failed=true;/* Report missing projections; never substitute an invented value. */}
      output.push({id:row.id,values,...(failed?{failed:true}:{})});
    }
    return output;
  }
}
