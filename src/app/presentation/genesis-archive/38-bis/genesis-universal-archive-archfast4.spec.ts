import {describe,it,expect} from 'vitest';
import {createArchiveTestStore38Bis} from './genesis-universal-archive-test-db-38bis';
import type {UniversalArchiveFilter38Bis,UniversalArchiveRow38Bis,UniversalArchiveSection38Bis} from './genesis-universal-archive-38-bis.model';

const scope='archfast4-snapshot',seed='7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5';
const row=(id:string,galaxyIndex:string,mass:number):UniversalArchiveRow38Bis=>({id,scope,galaxyIndex,category:'planets',subtype:'ALL',title:id,sortTitle:id,subtitle:'',cells:{},sortNumbers:{mass},actions:[]});
const section=(galaxyIndex:string,count:number,sourceRevision='r1'):UniversalArchiveSection38Bis=>({scope,category:'planets',galaxyIndex,count,sourceRevision,indexedAtEpochMs:1,knowledgeComplete:true});
const filter=(extra:Partial<UniversalArchiveFilter38Bis>={}):UniversalArchiveFilter38Bis=>({scope,category:'planets',galaxyIndex:null,subtype:null,search:'',descending:false,page:1,pageSize:25,publishedGalaxiesArchfast4:['0','1'],...extra});
let sequence=0;
const db=()=>createArchiveTestStore38Bis('archfast4-'+Date.now()+'-'+(++sequence));

describe('ARCHFAST.4 — lectura de fragmentos publicados durante mantenimiento',()=>{
  it('lee el índice anterior aun con trabajos pendientes, en ejecución y pausados; no publica staging',async()=>{
    const store=db();try{
      await store.publish(section('0',1),[row('anterior','0',2)]);
      await store.publish(section('1',1),[row('b','1',3)]);
      await store.ensureSortField(scope,'planets','0','mass');
      await store.ensureSortField(scope,'planets','1','mass');
      await store.enqueueKnowledgeChange38BisB6({kind:'BODY',universeSeed:seed,generatorVersionCode:3,galaxyIndex:'0'},scope);
      await store.enqueueManualArchiveArchfast2(scope,seed,3,[{category:'planets',galaxyIndex:'1'}]);
      const claimed=await store.claimKnowledgeChange38BisB6();
      expect(claimed).not.toBeNull();
      await store.setArchivePausedArchfast2(scope,true);
      await store.saveArchiveBatchArchfast2({id:'staged',scope,category:'planets',galaxyIndex:'0',sourceRevision:'r2',firstPage:1,lastPage:1,totalPages:1,totalItems:1,pageSize:100,complete:true,rows:[row('todavia-no-publicado','0',1)]});
      const before=await store.dirtyJobs.toArray();
      for(const sortKey of ['name','mass']){
        const page=await store.page(filter({sortKey}));
        expect(page.items.map(r=>r.id)).toEqual(['anterior','b']);
        expect(page.publishedCoverageArchfast4).toEqual({requested:2,published:2,sorted:2,fallbackToName:false});
      }
      expect(await store.dirtyJobs.toArray()).toEqual(before);
      expect(await store.pageBatchesArchfast2.count()).toBe(1);
      await store.publish(section('0',1,'r2'),[row('nuevo','0',1)]);
      expect((await store.page(filter())).items.map(r=>r.id)).toEqual(['b','nuevo']);
      expect((await store.page(filter({sortKey:'mass'}))).items.map(r=>r.id)).toEqual(['b']);
      await store.ensureSortField(scope,'planets','0','mass');
      expect((await store.page(filter({sortKey:'mass'}))).items.map(r=>r.id)).toEqual(['nuevo','b']);
    }finally{store.close();await store.delete();}
  });
  it('limita la lectura a galaxias publicadas autorizadas y no inventa resultados de una ordenación ausente',async()=>{
    const store=db();try{
      await store.publish(section('0',1),[row('a','0',2)]);
      await store.publish(section('2',1),[row('oculta','2',1)]);
      await store.ensureSortField(scope,'planets','2','mass');
      const fallback=await store.page(filter({sortKey:'mass'}));
      expect(fallback.items.map(r=>r.id)).toEqual(['a']);
      expect(fallback.publishedCoverageArchfast4).toEqual({requested:2,published:1,sorted:0,fallbackToName:true});
      const ranged=await store.page(filter({sortKey:'mass',minimum:0}));
      expect(ranged.items).toEqual([]);expect(ranged.publishedCoverageArchfast4?.fallbackToName).toBe(false);
      expect((await store.page(filter({search:'oculta'}))).total).toBe(0);
      expect((await store.page(filter({galaxyIndex:'1'}))).items).toEqual([]);
      await store.ensureSortField(scope,'planets','0','mass');
      expect((await store.page(filter({sortKey:'mass',minimum:0}))).items.map(r=>r.id)).toEqual(['a']);
    }finally{store.close();await store.delete();}
  });
  it('mantiene filtros, orden global y paginación con fragmentos publicados parciales',async()=>{
    const store=db();try{
      const rows=Array.from({length:60},(_,i)=>row('p'+String(i).padStart(2,'0'),'0',60-i));
      await store.publish(section('0',60),rows);
      await store.ensureSortField(scope,'planets','0','mass');
      const page=await store.page(filter({sortKey:'mass',search:'p',page:2}));
      expect(page.total).toBe(60);expect(page.totalPages).toBe(3);
      expect(page.items.map(r=>r.id)).toEqual(rows.slice().reverse().slice(25,50).map(r=>r.id));
      expect(page.publishedCoverageArchfast4?.published).toBe(1);
      expect(page.publishedCoverageArchfast4?.sorted).toBe(1);
    }finally{store.close();await store.delete();}
  });
});
