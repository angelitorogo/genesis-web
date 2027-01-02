import {describe,it,expect} from 'vitest';
import {indexedDB,IDBKeyRange} from 'fake-indexeddb';
import {ScientificMilestonesStore,initialCheckpoint} from './scientific-milestones-4113-hf1.store';
import {accumulator,collectGalaxy} from './scientific-milestones-4113-hf1.model';
const make=(scope:string,g:string,mass:number,signature='1')=>{const a=accumulator();collectGalaxy(a,g,'Galaxia '+g,{mass});return {...initialCheckpoint(scope,'galaxies',g,signature,1,true),examined:1,accepted:1,complete:true,winners:a.winners,resolved:a.resolved};};
describe('41.13-HF1 · almacenamiento independiente de récords',()=>{
  it('persiste candidatos, reanuda, compara y elimina ganadores obsoletos sin cruzar universos',async()=>{
    const name='milestones-test-'+Date.now();let db=new ScientificMilestonesStore(name,{indexedDB,IDBKeyRange});
    try{
      const a=make('u','0',8),b=make('u','1',5),hidden=make('other','0',999);
      expect(await db.save(a,{},undefined)).toBe(true);expect(await db.save(b,{},undefined)).toBe(true);expect(await db.save(hidden,{},undefined)).toBe(true);
      const valid=new Map([[a.id,a.signature],[b.id,b.signature]]);
      expect((await db.publishRecords('u',valid,100)).find(r=>r.definitionId==='galaxies:mass:max')?.value).toBe(8);
      db.close();db=new ScientificMilestonesStore(name,{indexedDB,IDBKeyRange});expect((await db.list('u')).length).toBe(2);
      expect((await db.publishRecords('u',valid,200)).find(r=>r.definitionId==='galaxies:mass:max')?.recordedAt).toBe(100);
      const c=make('u','0',3,'2');expect(await db.save(c,{},undefined)).toBe(false);expect(await db.save(c,{},a)).toBe(true);valid.set(c.id,c.signature);
      expect((await db.publishRecords('u',valid,300)).find(r=>r.definitionId==='galaxies:mass:max')?.value).toBe(5);
      await db.remove('u',[hidden.id,c.id]);expect(await db.checkpoints.get(hidden.id)).toBeDefined();
      expect((await db.publishRecords('u',new Map(),400)).length).toBe(0);
    }finally{db.close();await db.delete();}
  });
});
