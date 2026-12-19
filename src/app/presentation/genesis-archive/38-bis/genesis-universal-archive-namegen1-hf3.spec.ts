import {describe,it,expect} from 'vitest';
import {createArchiveTestStore38Bis} from './genesis-universal-archive-test-db-38bis';
import {GENESIS_UNIVERSAL_ARCHIVE_REVISION_38BIS,universalArchiveSearchKey38Bis,
  type UniversalArchiveRow38Bis,type UniversalArchiveSection38Bis,type UniversalArchiveFilter38Bis} from './genesis-universal-archive-38-bis.model';
import {namegen1PreviousRevisionHF3} from './genesis-universal-archive-38-bis.store';
import {archiveNamegen1ProjectorHF3} from './genesis-universal-archive-namegen1-hf3';
import {UniverseSeed} from '../../../domain/universe/universe-seed';
import {GeneratorVersion} from '../../../domain/generation/generator-version';
import {UniverseGenerationKey} from '../../../domain/generation/universe-generation-key';
import {SystemLocator} from '../../../domain/generation/procedural-locator';
import {frozenPhysicalSourceKey} from '../../../domain/generation/frozen-physical-source-key';
import {StellarDesignationGenerator} from '../../../simulation/stellar/stellar-designation-generator';

const seed='7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5';
const key=new UniverseGenerationKey(UniverseSeed.parse(seed),GeneratorVersion.V3);
const suffix=`|${seed}|3`;
const scope=GENESIS_UNIVERSAL_ARCHIVE_REVISION_38BIS+suffix;
const v2='GENESIS/38.bis/scientific-confirmed/v2'+suffix;
const v3='GENESIS/38.bis/scientific-confirmed/v3-namegen1'+suffix;
const v1='GENESIS/38.bis/observed-index/v1'+suffix;
const galaxy='0',category='planets' as const;
const revision=GENESIS_UNIVERSAL_ARCHIVE_REVISION_38BIS+'|18|KNOWLEDGE|2|BIO|public-numeric-sort-b3-v1|-';
const physical=frozenPhysicalSourceKey(key);
let counter=0;
const makeStore=()=>createArchiveTestStore38Bis('namegen-hf3-'+Date.now()+'-'+(++counter));
function row(s:string,object:string,mass:number):UniversalArchiveRow38Bis{
  const locator=new SystemLocator(0n,2n,BigInt(object));
  const root=StellarDesignationGenerator.historicalName(physical,locator);
  const title=root+' b',id=JSON.stringify([s,category,galaxy,'body-'+object]);
  return {id,scope:s,category,galaxyIndex:galaxy,subtype:'ALL',title,
    sortTitle:universalArchiveSearchKey38Bis(title)+'\u0000body-'+object,subtitle:'locator',
    cells:{system:root,mass:mass+' M⊕',radius:'1 R⊕'},sortNumbers:{mass,radius:1},
    actions:[{label:'Abrir ficha',route:['/system',galaxy,'2',object,'planet','0']}]};
}
function section(s:string,count:number,rev=namegen1PreviousRevisionHF3(revision,s)??'obsolete'):UniversalArchiveSection38Bis{
  return {scope:s,category,galaxyIndex:galaxy,count,sourceRevision:rev,indexedAtEpochMs:7,knowledgeComplete:true};
}
const filter=(sortKey:string,search=''):UniversalArchiveFilter38Bis=>({scope,category,galaxyIndex:galaxy,
  subtype:null,search,descending:false,sortKey,page:1,pageSize:25});

describe('NAMEGEN.1-HF3 — recuperación no destructiva del índice confirmado',()=>{
  it('migra filas y ordenaciones certificadas sin recalcular ciencia ni perder búsquedas históricas',async()=>{
    const db=makeStore();
    try{
      const a=row(v2,'3',7),b=row(v2,'4',2);
      await db.publish(section(v2,2),[a,b]);
      await db.ensureSortField(v2,category,galaxy,'mass');
      await db.ensureSortField(v2,category,galaxy,'system');
      // Biological sort keys may be enriched separately from base rows.
      await db.ensureSortField(v2,category,galaxy,'life',async rows=>rows.map((r,i)=>({...r,cells:{...r.cells,life:i===0?'Sí':'No'}})));
      expect(await db.enqueueNamegen1Migration(1,scope)).toBe(1);
      expect(await db.enqueueNamegen1Migration(2,scope)).toBe(0);
      const recovered=await db.recoverNamegen1FragmentHF3(scope,category,galaxy,revision,'Elixisis',archiveNamegen1ProjectorHF3(key));
      expect(recovered?.count).toBe(2);expect(recovered?.sourceRevision).toBe(revision);
      const result=await db.page(filter('mass'));
      expect(result.items.map(r=>r.sortNumbers?.['mass'])).toEqual([2,7]);
      expect(result.items[1]?.actions).toEqual(a.actions);
      expect(result.items[1]?.title).toBe(StellarDesignationGenerator.generate(physical,new SystemLocator(0n,2n,3n)).name+' b');
      expect((await db.page(filter('name',a.title))).items.some(r=>r.actions[0]?.route[3]==='3')).toBe(true);
      expect(await db.outdatedSortFieldsArchfast1(scope,category,galaxy,['mass','life','system'])).toEqual([]);
      expect((await db.page(filter('life'))).items.map(r=>r.actions[0]?.route[3])).toEqual(['4','3']);
      expect(await db.recoverNamegen1FragmentHF3(scope,category,galaxy,revision,'Elixisis',()=>{throw new Error('no debe reproyectar');})).toEqual(recovered);
      expect(await db.rows.get(a.id)).toEqual(a);
      await db.discardLegacyScope38BisB7(scope);
      expect(await db.sections.get([v2,category,galaxy])).toBeDefined();
    }finally{db.close();await db.delete();}
  },15000);
  it('no publica fragmentos borrados parcialmente ni revisiones de conocimiento distintas',async()=>{
    const db=makeStore();try{
      const a=row(v2,'3',7);await db.publish(section(v2,1),[a]);
      await db.rows.delete(a.id);
      const project=archiveNamegen1ProjectorHF3(key);
      expect(await db.recoverNamegen1FragmentHF3(scope,category,galaxy,revision,'Elixisis',project)).toBeNull();
      await db.publish(section(v2,1,'incompatible'),[a]);
      expect(await db.recoverNamegen1FragmentHF3(scope,category,galaxy,revision,'Elixisis',project)).toBeNull();
      expect(await db.sections.get([scope,category,galaxy])).toBeUndefined();
    }finally{db.close();await db.delete();}
  },15000);
  it('mantiene las dos revisiones confirmadas, pero elimina el antiguo índice prematuro',async()=>{
    const db=makeStore();try{
      for(const s of [v1,v2,v3])await db.publish(section(s,1),[row(s,'3',7)]);
      await db.discardLegacyScope38BisB7(scope);
      expect(await db.sections.get([v1,category,galaxy])).toBeUndefined();
      for(const s of [v2,v3])expect(await db.sections.get([s,category,galaxy])).toBeDefined();
    }finally{db.close();await db.delete();}
  },15000);
  it('recupera la intención de una ordenación cuya revisión se borró pero cuyo checkpoint permanece',async()=>{
    const db=makeStore();try{
      await db.open();
      await db.checkpoint(v2,category,galaxy,'mass','DONE');
      expect(await db.enqueueNamegen1Migration(1,scope)).toBe(1);
      expect(await db.usedSortFields38BisT3(scope,category)).toEqual(['mass']);
      const migrated=(await db.progressFor(scope)).sortRevisions;
      expect(migrated[0]?.sourceRevision).toBe('stale|namegen-hf3-checkpoint');
      expect(await db.enqueueNamegen1Migration(2,scope)).toBe(0);
    }finally{db.close();await db.delete();}
  },15000);
  it('conserva los intentos de ordenación aun si el fragmento ya fue reconstruido',async()=>{
    const db=makeStore();try{
      const old=row(v2,'3',7);await db.publish(section(v2,1),[old]);
      await db.ensureSortField(v2,category,galaxy,'mass');
      const current={...row(scope,'3',7),title:'Nombre actualizado',sortTitle:'nombre actualizado'};
      await db.publish(section(scope,1,revision),[current]);
      expect(await db.enqueueNamegen1Migration(1,scope)).toBe(1);
      expect(await db.usedSortFields38BisT3(scope,category)).toEqual(['mass']);
      await db.recoverNamegen1FragmentHF3(scope,category,galaxy,revision,'Elixisis',()=>{throw new Error('no debe reproyectar');});
      expect((await db.page(filter('mass'))).items[0]).toEqual(current);
      expect(await db.outdatedSortFieldsArchfast1(scope,category,galaxy,['mass'])).toEqual([]);
    }finally{db.close();await db.delete();}
  },15000);
});
