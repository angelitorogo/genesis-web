import {describe,expect,it} from 'vitest';
import {createArchiveTestStore38Bis} from './genesis-universal-archive-test-db-38bis';
import {GENESIS_UNIVERSAL_ARCHIVE_REVISION_38BIS} from './genesis-universal-archive-38-bis.model';
import {namegen1ArchiveTitleMatches} from './genesis-universal-archive-38-bis.store';
describe('NAMEGEN.1 — migración del índice nominal',()=>{
 it('encola una vez por fragmento previo y no modifica las filas originales',async()=>{
  const db=createArchiveTestStore38Bis('namegen1-'+Date.now());
  const old='GENESIS/38.bis/scientific-confirmed/v2|7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5|3';
  const current=GENESIS_UNIVERSAL_ARCHIVE_REVISION_38BIS+old.slice('GENESIS/38.bis/scientific-confirmed/v2'.length);
  try{
   await db.open();await db.sections.put({scope:old,category:'systems',galaxyIndex:'0',sourceRevision:'original',indexedAtEpochMs:0,count:0,knowledgeComplete:true});
   const oldNamegen='GENESIS/38.bis/scientific-confirmed/v3-namegen1'+old.slice('GENESIS/38.bis/scientific-confirmed/v2'.length);
   await db.sections.put({scope:oldNamegen,category:'systems',galaxyIndex:'0',sourceRevision:'namegen1',indexedAtEpochMs:0,count:0,knowledgeComplete:true});
   await db.sections.put({scope:oldNamegen,category:'planets',galaxyIndex:'1',sourceRevision:'namegen1',indexedAtEpochMs:0,count:0,knowledgeComplete:true});
   expect(await db.enqueueNamegen1Migration(1,current)).toBe(2);
   expect(await db.enqueueNamegen1Migration(2,current)).toBe(0);
   const jobs=await db.dirtyJobs.where('scope').equals(current).toArray();expect(jobs).toHaveLength(2);expect(new Set(jobs.map(j=>j.category))).toEqual(new Set(['systems','planets']));
   expect(await db.sections.get([old,'systems','0'])).toBeDefined();
   expect(await db.sections.get([oldNamegen,'planets','1'])).toBeDefined();
  }finally{db.close();await db.delete();}
 },15000);
 it('acepta el nombre anterior y la designación nueva sin confundir identidad',()=>{
  expect(namegen1ArchiveTitleMatches('gliaroria-sababa b\u0000id','gliaroria b')).toBe(true);
  expect(namegen1ArchiveTitleMatches('gliaroria-sababa b\u0000id','gliaroria-sababa b')).toBe(true);
  expect(namegen1ArchiveTitleMatches('gliaroria-sababa b\u0000id','gliaroria c')).toBe(false);
  expect(namegen1ArchiveTitleMatches('veloran b\u0000id','gliaroria b','gliaroria b')).toBe(true);
  expect(namegen1ArchiveTitleMatches('veloran b\u0000id','gliaroria c','gliaroria b')).toBe(false);
 });
});
