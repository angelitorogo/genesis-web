import {describe,expect,it} from 'vitest';
import {archiveGlobalProgressArchfast3HF1 as progress} from './genesis-universal-archive-global-progress-archfast3-hf1';
import type {ArchiveProgressSnapshot38BisB4} from './genesis-universal-archive-progress-38-bis-b4';
import type {ArchiveDirtyJob38BisB6} from './genesis-universal-archive-dirty-38-bis-b6';
import type {UniversalArchiveSection38Bis} from './genesis-universal-archive-38-bis.model';
const galaxies=[{index:'0'},{index:'1'}];
const categories=['planets'] as const;
const section=(galaxyIndex:string,sourceRevision='v1'):UniversalArchiveSection38Bis=>({
  scope:'u',galaxyIndex,category:'planets',sourceRevision,indexedAtEpochMs:0,count:100,knowledgeComplete:true,
});
const sort=(galaxyIndex:string,field:string,sourceRevision='v1')=>({scope:'u',galaxyIndex,
  category:'planets' as const,field,sourceRevision});
type Job=Pick<ArchiveDirtyJob38BisB6,'category'|'galaxyIndex'|'verificationOnly'|'phase'|'status'>;
const job=(galaxyIndex:string,extra:Partial<Job>={}):Job=>({category:'planets',galaxyIndex,status:'PENDING',...extra});
const snapshot=(sections:ArchiveProgressSnapshot38BisB4['sections']=[],
  sortRevisions:ArchiveProgressSnapshot38BisB4['sortRevisions']=[])=>({sections,sortRevisions});

describe('ARCHFAST.3-HF1 — progreso global persistido',()=>{
  it('no inventa trabajo ni finalización en un universo vacío',()=>{
    expect(progress([],categories,snapshot(),[])).toEqual({completed:0,total:0,percent:0,label:'0 %'});
    expect(progress(galaxies,categories,snapshot(),[]).percent).toBe(0);
  });
  it('cuenta solo fragmentos y ordenaciones solicitadas y vigentes',()=>{
    const data=snapshot([section('0')],[sort('0','mass'),sort('0','radius','old'),sort('1','mass','archfast2-pending')]);
    expect(progress(galaxies,categories,data,[])).toEqual({completed:2,total:5,percent:40,label:'40 %'});
    expect(progress(galaxies,categories,JSON.parse(JSON.stringify(data)),[])).toEqual(progress(galaxies,categories,data,[]));
  });
  it('no da por terminado un fragmento conservado pero pendiente de revisión',()=>{
    const data=snapshot([section('0'),section('1')],[sort('0','mass'),sort('1','mass')]);
    expect(progress(galaxies,categories,data,[job('0')]).percent).toBe(50);
    expect(progress(galaxies,categories,data,[job('0',{verificationOnly:true})]).percent).toBe(75);
    expect(progress(galaxies,categories,data,[job('0',{status:'RUNNING',phase:'SORTS'})]).percent).toBe(75);
    expect(progress(galaxies,categories,data,[job('0',{status:'ERROR'})]).percent).toBe(50);
    expect(progress(galaxies,categories,data,[]).percent).toBe(100);
  });
  it('incluye las ordenaciones heredadas que todavía no se han materializado en la cola',()=>{
    const data=snapshot([section('0'),section('1')],[sort('0','mass')]);
    expect(progress(galaxies,categories,data,[job('1')])).toEqual({completed:2,total:4,percent:50,label:'50 %'});
    const done=snapshot(data.sections,[sort('0','mass'),sort('1','mass')]);
    expect(progress(galaxies,categories,done,[job('1',{phase:'SORTS'})]).percent).toBe(75);
    expect(progress(galaxies,categories,done,[job('1',{phase:'SORTS',status:'RUNNING'})]).percent).toBe(75);
    expect(progress(galaxies,categories,done,[]).percent).toBe(100);
  });
  it('ignora metadatos de galaxias y categorías excluidas y deduplica unidades',()=>{
    const row=section('0'),revision=sort('0','mass');
    const data=snapshot([row,row,section('2'),{...row,category:'moons'}],
      [revision,revision,sort('2','mass'),sort('0','name'),sort('0','base')]);
    expect(progress(galaxies,categories,data,[job('2')])).toEqual({completed:2,total:3,percent:66.6,label:'66,6 %'});
  });
  it('nunca redondea una unidad pendiente a 100 y recalcula nuevos trabajos',()=>{
    const many=Array.from({length:2001},(_,i)=>({index:String(i)}));
    const data=snapshot(many.map(g=>section(g.index)));
    expect(progress(many,categories,data,[]).percent).toBe(100);
    expect(progress(many,categories,data,[job('0',{verificationOnly:true})]).percent).toBe(99.9);
    expect(progress(many,categories,snapshot(data.sections,[sort('0','mass','old')]),[]).percent).toBe(99.9);
  });
});
