import {describe,it,expect} from 'vitest';
import {createArchiveTestStore38Bis} from './genesis-universal-archive-test-db-38bis';
import {archiveOnlyBiologyRevisionArchfast3,archiveRowDeltaArchfast3} from './genesis-universal-archive-archfast3';
import {archiveBatchWindowArchfast3,archiveBatchBoundsArchfast3,GalaxyArchiveReadArchfast3} from '../../galaxy-knowledge-catalog/galaxy-knowledge-archive-read-archfast3';
import {archiveWorkerCountArchfast3} from '../../runtime/galaxy-catalog-worker-protocol-archfast3';
import type {UniversalArchiveRow38Bis,UniversalArchiveSection38Bis} from './genesis-universal-archive-38-bis.model';
const scope='GENESIS/38.bis/scientific-confirmed/v4-namegen1-hf1|7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5|3';
const old='model|18|known|1|hash|contract|-',next='model|18|known|2|other|contract|-';
const row=(id:string):UniversalArchiveRow38Bis=>({id,scope,category:'planets',galaxyIndex:'19',subtype:'ALL',title:id,subtitle:'',sortTitle:id,cells:{mass:'4',life:'Sí'},sortNumbers:{mass:4},actions:[]});
const section:UniversalArchiveSection38Bis={scope,category:'planets',galaxyIndex:'19',count:2,sourceRevision:old,indexedAtEpochMs:1,knowledgeComplete:true};
let seq=0;
const db=()=>createArchiveTestStore38Bis('archfast3-'+Date.now()+'-'+(++seq));
describe('ARCHFAST.3 — lectura masiva y persistencia sin invalidación',()=>{
  it('mantiene las coordenadas del staging original y reanuda páginas no alineadas',()=>{
    expect(archiveBatchWindowArchfast3(1)).toEqual({page:1,pageSize:1200,pages:12});
    expect(archiveBatchWindowArchfast3(4)).toEqual({page:4,pageSize:100,pages:1});
    expect(archiveBatchWindowArchfast3(13)).toEqual({page:2,pageSize:1200,pages:12});
    expect(archiveBatchBoundsArchfast3(1,{kind:'page',page:{totalItems:0,totalPages:1,page:1,pageSize:1200,items:[]}})).toEqual({totalPages:1,totalItems:0,lastPage:1});
    expect(()=>archiveBatchBoundsArchfast3(1,{kind:'page',page:{totalItems:1201,totalPages:2,page:1,pageSize:1200,items:[]}})).toThrow('incoherente');
  });
  it('comparte una lectura y permite reintentar un fallo',async()=>{
    const read=new GalaxyArchiveReadArchfast3([]);let calls=0;
    expect(await Promise.all([read.read('p',()=>++calls),read.read('p',()=>++calls)])).toEqual([1,1]);
    await expect(read.read('x',()=>{throw Error('test');})).rejects.toThrow('test');
    expect(await read.read('x',()=>2)).toBe(2);
  });
  it('acota los Workers según el modo y memoria disponible',()=>{
    expect(archiveWorkerCountArchfast3('background',16,16)).toBe(1);
    expect(archiveWorkerCountArchfast3('balanced',16,16)).toBe(3);
    expect(archiveWorkerCountArchfast3('maximum',16,16)).toBe(6);
    expect(archiveWorkerCountArchfast3('maximum',8,2)).toBe(1);
  });
  it('persiste el modo y la pausa sin tocar filas ni ordenaciones',async()=>{
    let store=db();const name=store.name;
    try{
      await store.publish(section,[row('a'),row('b')]);await store.ensureSortField(scope,'planets','19','mass');
      await store.setArchiveModeArchfast3(scope,'maximum');await store.setArchivePausedArchfast2(scope,true);
      store.close();store=createArchiveTestStore38Bis(name);
      const snapshot=await store.openingSnapshot38BisT3b(scope);
      expect(snapshot.modeArchfast3).toBe('maximum');expect(snapshot.paused).toBe(true);
      expect(await store.rows.count()).toBe(2);
      expect(await store.outdatedSortFieldsArchfast1(scope,'planets','19',['mass'])).toEqual([]);
    }finally{await store.delete();}
  });
  it('un cambio solo de VIDA.9 conserva ciencia y ordenaciones físicas; vida se vuelve a proyectar',async()=>{
    const store=db();try{
      const rows=[row('a'),row('b')];await store.publish(section,rows);
      await store.ensureSortField(scope,'planets','19','mass');await store.ensureSortField(scope,'planets','19','life');
      const before=await store.rows.toArray();
      expect(await store.advanceBiologyRevisionArchfast3(scope,'planets','19',next)).not.toBeNull();
      expect(await store.rows.toArray()).toEqual(before);
      expect(await store.outdatedSortFieldsArchfast1(scope,'planets','19',['mass','life'])).toEqual(['life']);
      expect(await store.sortRows.where('[scope+category+galaxyIndex+field]').equals([scope,'planets','19','mass']).count()).toBe(2);
      expect(await store.sortRows.where('[scope+category+galaxyIndex+field]').equals([scope,'planets','19','life']).count()).toBe(0);
      expect(await store.advanceBiologyRevisionArchfast3(scope,'planets','19',next.replace('known','other'))).toBeNull();
    }finally{await store.delete();}
  });
  it('actualiza solo las filas diferentes y rechaza revisiones científicas distintas',()=>{
    expect(archiveRowDeltaArchfast3([row('a'),row('b')],[row('a'),row('c')])).toEqual({removed:['b'],changed:[row('c')]});
    expect(archiveOnlyBiologyRevisionArchfast3('planets',old,next)).toBe(true);
    expect(archiveOnlyBiologyRevisionArchfast3('planets',old,next.replace('18','19'))).toBe(false);
  });
});
