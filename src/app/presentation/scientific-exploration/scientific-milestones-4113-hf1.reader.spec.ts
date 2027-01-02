import {describe,it,expect} from 'vitest';
import {createArchiveTestStore38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-test-db-38bis';
import {subscribeArchivePublication4113,type ArchivePublicationDelta4113} from '../genesis-archive/38-bis/genesis-universal-archive-publication-4113-hf1';
import type {UniversalArchiveRow38Bis,UniversalArchiveSection38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-38-bis.model';
import {publishedMilestoneChunk,MILESTONE_BATCH} from './scientific-milestones-4113-hf1.reader';
const scope='milestones-reader';
const row=(i:number,g='0'):UniversalArchiveRow38Bis=>({id:g+'-'+i,scope,category:'planets',galaxyIndex:g,title:String(i),sortTitle:String(i).padStart(6,'0'),subtype:'ALL',subtitle:'',cells:{system:'S'},sortNumbers:{mass:i+1},actions:[{label:'Abrir ficha científica',route:['/system',g,'0','0','planet',String(i)]}]});
const section=(count:number,revision='r1',g='0'):UniversalArchiveSection38Bis=>({scope,category:'planets',galaxyIndex:g,count,sourceRevision:revision,indexedAtEpochMs:1,knowledgeComplete:true});
describe('41.13-HF1 · lectura publicada sin reconstrucción',()=>{
  it('recorre con cursor y rechaza una revisión sustituida, sin escribir índices',async()=>{
    const db=createArchiveTestStore38Bis('milestones-reader-'+Date.now());try{
      const rows=Array.from({length:2*MILESTONE_BATCH+3},(_,i)=>row(i));const s=section(rows.length);
      await db.publish(s,rows);await db.publish(section(1,'r1','9'),[row(0,'9')]);await db.ensureSortField(scope,'planets','0','mass');
      const before=await Promise.all(db.tables.map(t=>t.toArray()));let cursor:string|null=null;const ids:string[]=[];
      for(;;){const batch=await publishedMilestoneChunk(db,s,cursor);if(!batch.length)break;ids.push(...batch.map(r=>r.id));cursor=batch.at(-1)!.sortTitle;}
      expect(ids).toEqual(rows.map(r=>r.id));expect(await Promise.all(db.tables.map(t=>t.toArray()))).toEqual(before);
      await db.publish(section(1,'r2'),[row(5)]);await expect(publishedMilestoneChunk(db,s,null)).rejects.toThrow('Publicación científica modificada');
    }finally{db.close();await db.delete();}
  });
  it('recibe exclusivamente el delta tras la publicación automática y aísla un listener defectuoso',async()=>{
    const db=createArchiveTestStore38Bis('milestones-delta-'+Date.now());const events:ArchivePublicationDelta4113[]=[];
    const unsubscribe=subscribeArchivePublication4113(e=>events.push(e)),broken=subscribeArchivePublication4113(()=>{throw Error('test');});
    try{
      await db.publish(section(1),[row(0)]);
      await db.enqueueManualArchiveArchfast2(scope,'test',3,[{category:'planets',galaxyIndex:'0'}]);
      const claim=await db.claimKnowledgeChange38BisB6();expect(claim).not.toBeNull();
      await db.publish(section(2,'r2'),[row(0),row(1)],claim!);
      expect(events.length).toBe(1);expect(events[0]?.before).toEqual([]);expect(events[0]?.after.map(r=>r.id)).toEqual(['0-1']);
      expect((await db.sectionsFor(scope))[0]?.sourceRevision).toBe('r2');
    }finally{unsubscribe();broken();db.close();await db.delete();}
  });
});
