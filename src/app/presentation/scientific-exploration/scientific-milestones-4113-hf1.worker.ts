import {UniverseSeed} from '../../domain/universe/universe-seed';
import {GeneratorVersion} from '../../domain/generation/generator-version';
import {UniverseGenerationKey} from '../../domain/generation/universe-generation-key';
import type {UniversalArchiveRow38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-38-bis.model';
import {MilestonePhysicsReader,type MilestoneExtra} from './scientific-milestones-4113-hf1.physics';
export interface MilestoneWorkerRequest {readonly id:number;readonly seed:string;readonly version:number;readonly biologyOnly:boolean;readonly rows:readonly UniversalArchiveRow38Bis[];}
export type MilestoneWorkerReply={readonly id:number;readonly values:MilestoneExtra[]}|{readonly id:number;readonly error:string};
const scope=globalThis as unknown as {onmessage:(e:MessageEvent<MilestoneWorkerRequest>)=>void;postMessage:(reply:MilestoneWorkerReply)=>void};
const reader=new MilestonePhysicsReader();
scope.onmessage=({data})=>{
  void reader.read(new UniverseGenerationKey(UniverseSeed.parse(data.seed),GeneratorVersion.fromCode(data.version)),data.rows,data.biologyOnly)
    .then(values=>scope.postMessage({id:data.id,values})).catch(error=>scope.postMessage({id:data.id,error:String(error)}));
};
