import type {GenesisUniversalArchiveStore38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-38-bis.store';
import type {UniversalArchiveSection38Bis,UniversalArchiveRow38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-38-bis.model';
import type {UniverseGenerationKey} from '../../domain/generation/universe-generation-key';
import {milestoneSignature,requiresExtra} from './scientific-milestones-4113-hf1.model';
import type {MilestoneExtra} from './scientific-milestones-4113-hf1.physics';
import type {MilestoneWorkerRequest,MilestoneWorkerReply} from './scientific-milestones-4113-hf1.worker';
export const MILESTONE_BATCH=256;
export async function publishedMilestoneChunk(store:GenesisUniversalArchiveStore38Bis,section:UniversalArchiveSection38Bis,cursor:string|null):Promise<UniversalArchiveRow38Bis[]>{
  await store.open();return store.transaction('r',[store.rows,store.sections],async()=>{
    const prefix:[string,string,string]=[section.scope,section.category,section.galaxyIndex];
    const header=await store.sections.get(prefix);
    if(!header||milestoneSignature(header)!==milestoneSignature(section))throw new Error('Publicación científica modificada');
    const rows=await store.rows.where('[scope+category+galaxyIndex+sortTitle]')
      .between([...prefix,cursor??''],[...prefix,[]],cursor===null,false).limit(MILESTONE_BATCH).toArray();
    let last=cursor;
    for(const row of rows){if(row.scope!==section.scope||row.category!==section.category||row.galaxyIndex!==section.galaxyIndex||last!==null&&row.sortTitle<=last)throw Error('Lote científico incoherente');last=row.sortTitle;}
    return rows;
  });
}
export async function sameMilestonePublication(store:GenesisUniversalArchiveStore38Bis,section:UniversalArchiveSection38Bis):Promise<boolean>{
  const header=await store.sections.get([section.scope,section.category,section.galaxyIndex]);return !!header&&milestoneSignature(header)===milestoneSignature(section);
}
/** One low-priority worker, bounded requests, no changes to the archive pool. */
export class MilestoneExtraReader {
  private worker:Worker|null=null;private seq=0;private cancel:(()=>void)|null=null;
  async read(key:UniverseGenerationKey,rows:readonly UniversalArchiveRow38Bis[],biologyOnly=false):Promise<MilestoneExtra[]>{
    const requested=rows.filter(requiresExtra);if(!requested.length)return [];
    if(typeof Worker!=='function')return requested.map(row=>({id:row.id,values:{},failed:true}));
    if(!this.worker)this.worker=new Worker(new URL('./scientific-milestones-4113-hf1.worker',import.meta.url),{type:'module'});
    const worker=this.worker,id=++this.seq;
    return new Promise((resolve,reject)=>{
      const finish=()=>{clearTimeout(timer);this.cancel=null;worker.onmessage=null;worker.onerror=null;worker.onmessageerror=null;};
      const fail=(message:string)=>{finish();this.worker?.terminate();this.worker=null;reject(new Error(message));};
      const timer=setTimeout(()=>fail('La proyección científica no responde'),300_000);
      this.cancel=()=>fail('Consulta científica interrumpida');
      worker.onmessage=(event:MessageEvent<MilestoneWorkerReply>)=>{const reply=event.data;if(reply.id!==id){fail('Respuesta de proyección fuera de orden');return;}
        if('error' in reply){fail(reply.error);return;}finish();resolve(reply.values);};
      worker.onerror=()=>fail('No se pudo ejecutar la proyección científica');worker.onmessageerror=()=>fail('Respuesta de proyección no válida');
      const request:MilestoneWorkerRequest={id,seed:key.universeSeed.serialize(),version:key.generatorVersionCode,biologyOnly,rows:requested};
      try{worker.postMessage(request);}catch{fail('No se pudo iniciar la proyección científica');}
    });
  }
  stop():void{this.cancel?.();this.worker?.terminate();this.worker=null;}
}
