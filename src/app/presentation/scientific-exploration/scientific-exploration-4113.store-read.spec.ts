import {describe,it,expect} from 'vitest';
import {createArchiveTestStore38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-test-db-38bis';
import type {UniversalArchiveRow38Bis,UniversalArchiveSection38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-38-bis.model';
import {publishedFilter4113,publishedRecord4113,RECORDS_4113} from './scientific-exploration-4113.model';
import {scienceScanReader4113} from './scientific-exploration-4113.store-read';
import {scanRecord4113} from './scientific-exploration-4113.scan';
const scope='4113-read-only',ctx={scope,galaxies:['0','1'],galaxyIndex:null};
const row=(g:string,i:number,temp:number):UniversalArchiveRow38Bis=>({id:`${g}-${i}`,scope,category:'planets',galaxyIndex:g,subtype:'ALL',title:`Mundo ${i}`,sortTitle:`mundo-${String(i).padStart(5,'0')}\0${g}-${i}`,subtitle:'',cells:{type:'Rocoso'},sortNumbers:{temperature:temp},actions:[{label:'Abrir ficha científica',route:['/system',g,'0','0','planet',String(i)]}]});
const section=(g:string,count:number,revision='r1'):UniversalArchiveSection38Bis=>({scope,category:'planets',galaxyIndex:g,count,sourceRevision:revision,indexedAtEpochMs:1,knowledgeComplete:true});
describe('41.13 · contrato real del almacén existente',()=>{
  it('usa la publicación existente, no crea ordenaciones ni modifica ninguna tabla',async()=>{
    const db=createArchiveTestStore38Bis('4113-'+Date.now());
    try{
      const rows=Array.from({length:205},(_,i)=>row('0',i,i));
      await db.publish(section('0',rows.length),rows);
      await db.publish(section('1',1),[row('1',0,400)]);
      await db.publish(section('9',1),[row('9',0,9999)]);
      await db.ensureSortField(scope,'planets','0','temperature');
      const before=await Promise.all(db.tables.map(t=>t.toArray()));
      const fast=await publishedRecord4113(db,ctx,RECORDS_4113[0]);
      expect(fast.row?.sortNumbers?.['temperature']).toBe(204);
      expect(fast.page?.publishedCoverageArchfast4?.sorted).toBe(1);
      const scan=await scanRecord4113(scienceScanReader4113(db),ctx,RECORDS_4113[0],()=>true,()=>{},async()=>{});
      expect(scan?.row?.sortNumbers?.['temperature']).toBe(400);expect(scan?.scan?.examined).toBe(206);
      expect((await db.page(publishedFilter4113(ctx,'planets',{page:1,pageSize:25}))).total).toBe(206);
      expect(await Promise.all(db.tables.map(t=>t.toArray()))).toEqual(before);
      // A regular publication (performed by the existing indexer) is enough.
      await db.publish(section('1',1,'r2'),[row('1',1,800)]);
      expect((await scanRecord4113(scienceScanReader4113(db),ctx,RECORDS_4113[0],()=>true,()=>{},async()=>{}))?.row?.sortNumbers?.['temperature']).toBe(800);
      expect((await db.page(publishedFilter4113({...ctx,galaxyIndex:'9'},'planets'))).total).toBe(0);
      expect(await db.sortRevisions.where('scope').equals(scope).count()).toBe(1);
    }finally{db.close();await db.delete();}
  });
});
