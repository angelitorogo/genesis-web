import Dexie,{type Table} from 'dexie';
import {MILESTONE_REVISION,combineWinners,fragmentId,type AggregateMap,type MilestoneCandidate,type MilestoneCategory,type Winners} from './scientific-milestones-4113-hf1.model';
export interface MilestoneCheckpoint {
  readonly id:string;readonly scope:string;readonly category:MilestoneCategory;readonly galaxyIndex:string;
  readonly signature:string;readonly phase?:'biology';readonly cursor:string|null;readonly examined:number;readonly count:number;
  readonly complete:boolean;readonly knowledgeComplete:boolean;readonly failed:number;readonly accepted:number;
  readonly winners:Winners;readonly resolved:Record<string,number>;
}
export interface MilestoneAggregates {readonly id:string;readonly values:AggregateMap;}
export interface StoredMilestone extends MilestoneCandidate {
  readonly id:string;readonly scope:string;readonly revision:string;readonly recordedAt:number;readonly resolved:number;
}
/** Separate disposable database. Do not increment either original Dexie version. */
export class ScientificMilestonesStore extends Dexie {
  readonly checkpoints!:Table<MilestoneCheckpoint,string>;
  readonly aggregates!:Table<MilestoneAggregates,string>;
  readonly records!:Table<StoredMilestone,string>;
  constructor(name='genesis-web-scientific-records',dependencies?:Readonly<{indexedDB:IDBFactory;IDBKeyRange:typeof IDBKeyRange}>){
    super(name,{autoOpen:false,...dependencies});
    this.version(1).stores({checkpoints:'id, scope',aggregates:'id',records:'id, scope'});
  }
  async list(scope:string):Promise<MilestoneCheckpoint[]>{await this.open();return this.checkpoints.where('scope').equals(scope).toArray();}
  async save(next:MilestoneCheckpoint,aggregates:AggregateMap,expected:MilestoneCheckpoint|undefined):Promise<boolean>{
    await this.open();return this.transaction('rw',[this.checkpoints,this.aggregates],async()=>{
      const current=await this.checkpoints.get(next.id);
      // CAS fallback if Web Locks are unavailable. A duplicate reader can
      // never double-count a batch or replace a newer checkpoint.
      if(current?.signature!==expected?.signature||current?.cursor!==expected?.cursor||current?.examined!==expected?.examined||current?.complete!==expected?.complete||current?.phase!==expected?.phase)return false;
      await this.checkpoints.put(next);await this.aggregates.put({id:next.id,values:aggregates});return true;
    });
  }
  async remove(scope:string,ids:readonly string[]):Promise<void>{
    if(!ids.length)return;await this.open();await this.transaction('rw',[this.checkpoints,this.aggregates],async()=>{
      const current=await this.checkpoints.bulkGet([...ids]);const owned=current.filter(c=>c?.scope===scope).map(c=>c!.id);
      await this.checkpoints.bulkDelete(owned);await this.aggregates.bulkDelete(owned);
    });
  }
  async publishRecords(scope:string,valid:ReadonlyMap<string,string>,now=Date.now()):Promise<StoredMilestone[]>{
    await this.open();return this.transaction('rw',[this.checkpoints,this.records],async()=>{
      const fragments=(await this.checkpoints.where('scope').equals(scope).toArray()).filter(c=>c.complete&&valid.get(c.id)===c.signature);
      const {winners,resolved}=combineWinners(fragments);
      const old=await this.records.where('scope').equals(scope).toArray(),byId=new Map(old.map(c=>[c.definitionId,c]));
      const next=Object.values(winners).map(c=>{const previous=byId.get(c.definitionId);return {...c,id:JSON.stringify([scope,c.definitionId]),scope,revision:MILESTONE_REVISION,
        recordedAt:previous?.ownerId===c.ownerId&&previous.value===c.value&&previous.exactInteger===c.exactInteger?previous.recordedAt:now,resolved:resolved[c.definitionId]??0};});
      const ids=new Set(next.map(c=>c.id));const obsolete=old.filter(c=>!ids.has(c.id)).map(c=>c.id);
      if(obsolete.length)await this.records.bulkDelete(obsolete);
      const changed=next.filter(c=>JSON.stringify(byId.get(c.definitionId))!==JSON.stringify(c));
      if(changed.length)await this.records.bulkPut(changed);
      return next;
    });
  }
  async readRecords(scope:string):Promise<StoredMilestone[]>{await this.open();return this.records.where('scope').equals(scope).toArray();}
}
export function initialCheckpoint(scope:string,category:MilestoneCategory,galaxyIndex:string,signature:string,count:number,knowledgeComplete:boolean):MilestoneCheckpoint{
  return {id:fragmentId(scope,category,galaxyIndex),scope,category,galaxyIndex,signature,count,knowledgeComplete,cursor:null,examined:0,complete:false,failed:0,accepted:0,winners:{},resolved:{}};
}
