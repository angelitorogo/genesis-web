import {describe,it,expect} from 'vitest';
import {createArchiveTestStore38Bis} from './genesis-universal-archive-test-db-38bis';
import {archiveResumeBatchesArchfast2,type ArchivePageBatchArchfast2,type ArchiveWorkTargetArchfast2}
  from './genesis-universal-archive-archfast2';
import type {UniversalArchiveRow38Bis,UniversalArchiveSection38Bis} from './genesis-universal-archive-38-bis.model';

const scope='GENESIS/38.bis/scientific-confirmed/v4-namegen1-hf1|7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5|3';
const seed=scope.split('|')[1]!;
const target:ArchiveWorkTargetArchfast2={category:'planets',galaxyIndex:'19'};
const row=(id:string,galaxy='19'):UniversalArchiveRow38Bis=>({id,scope,category:'planets',galaxyIndex:galaxy,
  subtype:'ALL',title:id,subtitle:'',sortTitle:id,cells:{mass:'4',radius:'2'},sortNumbers:{mass:4,radius:2},actions:[]});
const section=(galaxy:string,count:number,revision='r1'):UniversalArchiveSection38Bis=>({scope,category:'planets',
  galaxyIndex:galaxy,count,sourceRevision:revision,indexedAtEpochMs:1,knowledgeComplete:true});
const batch=(first:number,last:number):ArchivePageBatchArchfast2=>({id:`batch-${first}`,...target,scope,sourceRevision:'r1',
  firstPage:first,lastPage:last,totalPages:3,totalItems:5,pageSize:2,complete:true,
  rows:Array.from({length:Math.min(5,last*2)-(first-1)*2},(_,i)=>row('row-'+((first-1)*2+i)))});
let seq=0;
const db=()=>createArchiveTestStore38Bis('archfast2-'+Date.now()+'-'+(++seq));

describe('ARCHFAST.2 — plan durable y reanudación',()=>{
  it('guarda todos los fragmentos de una vez y conserva los completados al reabrir la base',async()=>{
    let store=db();const name=store.name;
    try{
      const tasks=Array.from({length:21},(_,g)=>['planets','moons','stars','systems','colonies','civilizations',
        'colonized-planets','colonized-moons','extremes','clusters','nebulae','asteroids','comets','tno','captured'] as const)
        .flatMap((categories,g)=>categories.map(category=>({category,galaxyIndex:String(g)})));
      expect(await store.enqueueManualArchiveArchfast2(scope,seed,3,tasks,undefined,1000,true)).toBe(315);
      expect(await store.enqueueManualArchiveArchfast2(scope,seed,3,tasks,undefined,1001,true)).toBe(0);
      const first=await store.claimKnowledgeChange38BisB6(1002);expect(first).not.toBeNull();
      await store.finishKnowledgeChange38BisB6(first!);
      const interrupted=await store.claimKnowledgeChange38BisB6(1003);expect(interrupted).not.toBeNull();
      store.close();store=createArchiveTestStore38Bis(name);
      expect(await store.recoverKnowledgeChanges38BisB6(1004,0)).toBe(1);
      expect(await store.dirtyJobs.count()).toBe(314);
      expect(await store.dirtyJobs.get(first!.id)).toBeUndefined();
      const resumed=await store.claimKnowledgeChange38BisB6(1005);
      expect(resumed?.id).toBe(interrupted?.id);
      expect(resumed?.claimToken).not.toBe(interrupted?.claimToken);
    }finally{await store.delete();}
  });

  it('mantiene la pausa por universo tras recargar; otro universo puede continuar',async()=>{
    let store=db();const name=store.name;
    try{
      await store.enqueueManualArchiveArchfast2(scope,seed,3,[target]);
      await store.enqueueManualArchiveArchfast2(scope+'-other',seed,3,[target]);
      await store.setArchivePausedArchfast2(scope,true);
      store.close();store=createArchiveTestStore38Bis(name);
      expect((await store.openingSnapshot38BisT3b(scope)).paused).toBe(true);
      const other=await store.claimKnowledgeChange38BisB6();
      expect(other?.scope).toBe(scope+'-other');await store.finishKnowledgeChange38BisB6(other!);
      expect(await store.claimKnowledgeChange38BisB6()).toBeNull();
      await store.setArchivePausedArchfast2(scope,false);
      expect((await store.claimKnowledgeChange38BisB6())?.scope).toBe(scope);
    }finally{await store.delete();}
  });

  it('dos conexiones no reclaman simultáneamente y una ejecución abandonada no puede publicar',async()=>{
    const store=db(),other=createArchiveTestStore38Bis(store.name);
    try{
      await store.enqueueManualArchiveArchfast2(scope,seed,3,[target,{category:'moons',galaxyIndex:'19'}]);
      const claims=await Promise.all([store.claimKnowledgeChange38BisB6(1000),other.claimKnowledgeChange38BisB6(1000)]);
      expect(claims.filter(Boolean)).toHaveLength(1);
      const old=claims.find(job=>job!==null)!;
      expect(await other.recoverKnowledgeChanges38BisB6(1001,0)).toBe(1);
      const newer=await other.claimKnowledgeChange38BisB6(1002);
      expect(newer?.id).toBe(old.id);
      await expect(store.publish(section('19',1),[row('late')],old)).rejects.toThrow('reemplazado');
      await store.finishKnowledgeChange38BisB6(old);
      expect((await other.dirtyJobs.get(newer!.id))?.claimToken).toBe(newer?.claimToken);
      await other.publish(section('19',1),[row('fresh')],newer!);
      expect((await store.rows.toArray()).map(r=>r.id)).toEqual(['fresh']);
    }finally{other.close();await store.delete();}
  });

  it('una confirmación nueva durante la indexación conserva el trabajo e impide publicar con la revisión anterior',async()=>{
    const store=db();try{
      await store.enqueueManualArchiveArchfast2(scope,seed,3,[target],undefined,100,true);
      const active=await store.claimKnowledgeChange38BisB6(101);
      await store.enqueueKnowledgeChange38BisB6({kind:'BODY',universeSeed:seed,generatorVersionCode:3,galaxyIndex:'19'},scope,102);
      expect(await store.claimKnowledgeChange38BisB6(103)).toBeNull();
      await expect(store.publish(section('19',1),[row('old')],active!)).rejects.toThrow('reemplazado');
      await store.finishKnowledgeChange38BisB6(active!);
      const current=await store.dirtyJobs.get(active!.id);
      expect(current?.status).toBe('PENDING');expect(current?.manualRequested).toBe(true);
      expect(current?.verificationOnly).not.toBe(true);
    }finally{await store.delete();}
  });

  it('conserva una ordenación válida y todas las intenciones pendientes tras cerrar/reabrir',async()=>{
    let store=db();const name=store.name;try{
      await store.publish(section('19',1),[row('a')]);
      await store.publish(section('20',1),[row('b','20')]);
      await store.ensureSortField(scope,'planets','19','mass');
      const targets=[target,{...target,galaxyIndex:'20'}];
      expect(await store.enqueueManualArchiveArchfast2(scope,seed,3,targets,'mass')).toBe(1);
      expect(await store.enqueueManualArchiveArchfast2(scope,seed,3,targets,'radius')).toBe(2);
      store.close();store=createArchiveTestStore38Bis(name);
      expect(await store.usedSortFields38BisT3(scope,'planets')).toEqual(expect.arrayContaining(['mass','radius']));
      expect(await store.outdatedSortFieldsArchfast1(scope,'planets','19',['mass','radius'])).toEqual(['radius']);
      expect(await store.outdatedSortFieldsArchfast1(scope,'planets','20',['mass','radius'])).toEqual(['mass','radius']);
      expect(await store.dirtyJobs.count()).toBe(2);
      expect(await store.rows.count()).toBe(2);
    }finally{await store.delete();}
  });

  it('no reinicia un trabajo fallido por consultar repetidamente la ordenación',async()=>{
    const store=db();try{
      await store.enqueueManualArchiveArchfast2(scope,seed,3,[target],'mass');
      const job=await store.claimKnowledgeChange38BisB6();await store.finishKnowledgeChange38BisB6(job!,'Prueba');
      expect(await store.enqueueManualArchiveArchfast2(scope,seed,3,[target],'mass')).toBe(0);
      expect((await store.dirtyJobs.get(job!.id))?.attempts).toBe(1);
    }finally{await store.delete();}
  });

  it('reanuda lotes de páginas, no publica datos incompletos y borra staging solo tras publicar',async()=>{
    let store=db();const name=store.name;try{
      await store.saveArchiveBatchArchfast2(batch(1,2));
      store.close();store=createArchiveTestStore38Bis(name);
      // El almacén usa autoOpen: false; las consultas directas a tablas
      // requieren abrir explícitamente la nueva conexión.
      await store.open();
      expect(await store.rows.count()).toBe(0);
      const resumed=archiveResumeBatchesArchfast2(await store.archiveBatchesArchfast2(scope,'planets','19'),scope,'planets','19','r1');
      expect(resumed?.nextPage).toBe(3);expect(resumed?.rows).toHaveLength(4);
      await store.saveArchiveBatchArchfast2(batch(3,3));
      const all=archiveResumeBatchesArchfast2(await store.archiveBatchesArchfast2(scope,'planets','19'),scope,'planets','19','r1');
      expect(all?.nextPage).toBe(4);
      await store.publish(section('19',5),all!.rows);
      expect(await store.rows.count()).toBe(5);
      expect(await store.pageBatchesArchfast2.count()).toBe(0);
    }finally{await store.delete();}
  });

  it('rechaza lotes obsoletos, truncados, repetidos o no contiguos',()=>{
    const resume=(batches:ArchivePageBatchArchfast2[],revision='r1')=>archiveResumeBatchesArchfast2(batches,scope,'planets','19',revision);
    expect(resume([batch(1,2)],'r2')).toBeNull();
    expect(resume([batch(2,3)])).toBeNull();
    expect(resume([{...batch(1,2),rows:[row('a')]}])).toBeNull();
    expect(resume([batch(1,2),{...batch(3,3),rows:[row('row-1')]}])).toBeNull();
    expect(resume([batch(3,3),batch(1,2)])?.rows).toHaveLength(5);
  });
});
