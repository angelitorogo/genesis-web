import {describe,it,expect} from 'vitest';
import type {UniversalArchiveRow38Bis,UniversalArchiveFilter38Bis,UniversalArchiveSection38Bis,UniversalArchivePage38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-38-bis.model';
import {bodyAction4113,traits4113,clearBiology4113,compareValue4113,density4113,matchesTrait4113,publishedFilter4113,publishedRecord4113,
  RECORDS_4113,recordNumber4113,recordDisplay4113,selectWorld4113,publishedStats4113,authorizedRow4113} from './scientific-exploration-4113.model';
import {scanRecord4113,walkPublished4113,type ScienceScanReader4113} from './scientific-exploration-4113.scan';
const ctx={scope:'u-v3',galaxies:['0','1'],galaxyIndex:null};
const row=(id:string,extra:Partial<UniversalArchiveRow38Bis>={}):UniversalArchiveRow38Bis=>({id,scope:ctx.scope,category:'planets',galaxyIndex:'0',subtype:'ALL',title:id,sortTitle:id,subtitle:'',cells:{},actions:[{label:'Abrir ficha científica',route:['/system','0','-1','0','planet','0']}],...extra});
const section=(g:string,count:number,revision='r1'):UniversalArchiveSection38Bis=>({scope:ctx.scope,category:'planets',galaxyIndex:g,count,sourceRevision:revision,indexedAtEpochMs:1,knowledgeComplete:true});
const page=(items:readonly UniversalArchiveRow38Bis[],sorted=1,fallback=false):UniversalArchivePage38Bis=>({items,total:items.length,page:1,pageSize:25,totalPages:1,publishedCoverageArchfast4:{requested:2,published:1,sorted,fallbackToName:fallback}});
const scanReader=(rows:readonly UniversalArchiveRow38Bis[],sections:readonly UniversalArchiveSection38Bis[]):ScienceScanReader4113=>({sectionsFor:async()=>sections,chunk:async(s,after)=>rows.filter(r=>r.scope===s.scope&&r.category===s.category&&r.galaxyIndex===s.galaxyIndex&&(after===null||r.sortTitle>after)).slice(0,100)});
const noYield=async()=>{};
describe('41.13 · centro científico sobre conocimiento publicado',()=>{
  it('clasifica varias familias sin modificar la fila publicada',()=>{
    const r=row('a',{cells:{type:'Supertierra','pressure-atm':'11,25 bar',water:'85 %'},sortNumbers:{water:85,temperature:-200,mass:6,radius:2}});
    const before=JSON.stringify(r);
    expect(traits4113(r)).toEqual(['super-earth','ocean','cryogenic','dense-atmosphere']);
    expect(JSON.stringify(r)).toBe(before);
  });
  it('no confunde valores desconocidos, potencial lunar ni escenarios con observaciones',()=>{
    const r=row('a',{cells:{type:'Oceánico',water:'85 % (esc.)','pressure-atm':'17 bar (esc.)'},sortNumbers:{water:85,temperature:null,mass:1,radius:null}});
    expect(traits4113(r)).toEqual([]);expect(density4113(r)).toBeNull();
    expect(compareValue4113(r,'water')).toBe('No determinado (escenario)');
    expect(compareValue4113(r,'temperature')).toBe('No determinado');
    const moon=row('m',{category:'moons',cells:{composition:'Helada'},sortNumbers:{ice:95,'subsurface-ocean':70,mass:.15},actions:[{label:'Abrir ficha científica',route:['/system','0','-1','0','planet','0','moon','0']}]});
    expect(traits4113(moon)).toEqual(['cryogenic','large-moon','subsurface']);
    expect(compareValue4113(moon,'water')).toBe('No aplica');
    expect(compareValue4113(moon,'subsurface-ocean')).toBe('70');
  });
  it('no acepta vida obsoleta ni un modelo sin ruta científica',()=>{
    const r=row('a',{cells:{type:'Volcánico',life:'Sí',colonies:'Sí'}});
    expect(traits4113(clearBiology4113(r))).toEqual(['volcanic']);
    expect(traits4113(r)).toEqual(['volcanic','life-extreme','colonized-extreme']);
    expect(matchesTrait4113({...r,actions:[]},'all')).toBe(false);
    expect(bodyAction4113({...r,actions:[{label:'Ficha',route:['/system','9','0','0','planet','0']}]})).toBeUndefined();
  });
  it('mantiene ámbito y universo explícitos incluso si no hay galaxias autorizadas',()=>{
    expect(publishedFilter4113(ctx,'planets').publishedGalaxiesArchfast4).toEqual(['0','1']);
    expect(publishedFilter4113({...ctx,galaxyIndex:'9'},'moons').publishedGalaxiesArchfast4).toEqual([]);
    expect(authorizedRow4113(row('a',{scope:'otro'}),ctx,'planets')).toBe(false);
    expect(authorizedRow4113(row('a',{galaxyIndex:'9'}),ctx,'planets')).toBe(false);
  });
  it('limita el comparador a cuatro identidades de un mismo universo',()=>{
    const items=[0,1,2,3,4].map(i=>row(String(i)));
    let selected:readonly UniversalArchiveRow38Bis[]=[];
    for(const item of items)selected=selectWorld4113(selected,item);
    expect(selected.map(r=>r.id)).toEqual(['0','1','2','3']);
    selected=selectWorld4113(selected,items[0]!);
    expect(selectWorld4113(selected,row('other',{scope:'other'}))).toEqual(selected);
    expect(selectWorld4113(selected,items[4]!).map(r=>r.id)).toEqual(['1','2','3','4']);
  });
  it('no presenta como récord la primera fila alfabética ni un número inválido',async()=>{
    const r=row('a',{sortNumbers:{temperature:100}});const filters:UniversalArchiveFilter38Bis[]=[];
    const result=await publishedRecord4113({page:async f=>{filters.push(f);return page([r],0,true);}},ctx,RECORDS_4113[0]);
    expect(result.row).toBeNull();expect(filters[0]?.sortKey).toBe('temperature');expect(filters[0]?.publishedGalaxiesArchfast4).toEqual(['0','1']);
    expect((await publishedRecord4113({page:async()=>page([r])},ctx,RECORDS_4113[0])).row).toBe(r);
    expect((await publishedRecord4113({page:async()=>page([row('b',{sortNumbers:{temperature:-500}})])},ctx,RECORDS_4113[0])).row).toBeNull();
  });
  it('calcula récords voluntarios sin consultar campos de ordenación inexistentes',async()=>{
    const pressure=RECORDS_4113.find(x=>x.id==='planet-pressure')!;
    const unavailable=await publishedRecord4113({page:async()=>{throw new Error('No debe consultar');}},ctx,pressure);
    expect(unavailable.page).toBeNull();
    const rows=[row('a',{cells:{'pressure-atm':'9,99 bar'}}),row('b',{cells:{'pressure-atm':'11,2 bar'}}),row('c',{cells:{'pressure-atm':'100 bar (esc.)'}}),row('d',{cells:{'pressure-atm':'< 0,01 bar'}})];
    const r=await scanRecord4113(scanReader(rows,[section('0',4)]),ctx,pressure,()=>true,()=>{},noYield);
    expect(r?.row?.id).toBe('b');expect(r?.scan).toEqual({examined:4,resolved:2,published:1,requested:2});
    expect(recordNumber4113(rows[3]!,'pressure-atm')).toBeNull();expect(recordDisplay4113(rows[1]!,'pressure-atm')).toBe('11,2 bar (aprox.)');
  });
  it('recorre sólo lotes de 100, excluye otras galaxias y admite cancelación',async()=>{
    const rows=Array.from({length:203},(_,i)=>row(String(i).padStart(3,'0'),{sortNumbers:{temperature:i}}));
    const reader=scanReader(rows,[section('0',203),section('9',999)]);const sizes:number[]=[];
    const result=await walkPublished4113(reader,ctx,'planets',()=>true,()=>{},rs=>{sizes.push(rs.length);},noYield);
    expect(sizes).toEqual([100,100,3]);expect(result?.examined).toBe(203);
    let active=true;
    expect(await walkPublished4113(reader,ctx,'planets',()=>active,()=>{},()=>{active=false;},noYield)).toBeNull();
  });
  it('rechaza una publicación modificada durante la lectura',async()=>{
    const base=scanReader([row('a')],[section('0',1)]);let read=0;
    const reader={...base,sectionsFor:async()=>[section('0',1,++read===1?'r1':'r2')]};
    await expect(walkPublished4113(reader,ctx,'planets',()=>true,()=>{},()=>{},noYield)).rejects.toThrow('Publicación modificada');
  });
  it('estadísticas separan ausencia de índice de un censo publicado vacío',()=>{
    expect(publishedStats4113([],ctx,'planets')).toEqual({count:null,published:0,requested:2,complete:false});
    expect(publishedStats4113([section('0',0),section('9',99)],ctx,'planets')).toEqual({count:0,published:1,requested:2,complete:false});
    expect(publishedStats4113([section('0',4),section('1',3)],ctx,'planets')).toEqual({count:7,published:2,requested:2,complete:true});
  });
});
