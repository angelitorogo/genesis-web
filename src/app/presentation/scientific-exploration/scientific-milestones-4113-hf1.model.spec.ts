import {describe,it,expect} from 'vitest';
import type {UniversalArchiveRow38Bis,UniversalArchiveSection38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-38-bis.model';
import {accumulator,collectRow,collectGalaxy,finishFragment,combineWinners,canApplyDelta,biologyRevisionChanged,resetBiology,collectBiology,rowMetric,publishedNumber,MILESTONE_DEFINITIONS,requiresExtra,milestoneSignature} from './scientific-milestones-4113-hf1.model';
const row=(id:string,mass:number|null,g='0'):UniversalArchiveRow38Bis=>({id,scope:'scope',category:'planets',galaxyIndex:g,title:id,sortTitle:id,subtype:'ALL',subtitle:'',cells:{system:'Sistema '+g},sortNumbers:{mass,radius:1,temperature:-230,water:0},actions:[{label:'Abrir ficha científica',route:['/system',g,'0','0','planet','0']}]});
const section=(count:number,g='0',revision='r1'):UniversalArchiveSection38Bis=>({scope:'scope',category:'planets',galaxyIndex:g,count,sourceRevision:revision,indexedAtEpochMs:1,knowledgeComplete:true});
describe('41.13-HF1 · récords científicos CT-0',()=>{
  it('define criterios únicos de todas las familias publicadas',()=>{
    expect(new Set(MILESTONE_DEFINITIONS.map(d=>d.id)).size).toBe(MILESTONE_DEFINITIONS.length);
    expect(MILESTONE_DEFINITIONS.length).toBeGreaterThan(100);
    for(const category of ['galaxies','systems','stars','planets','moons','asteroids','comets','tno','captured','clusters','nebulae','extremes','civilizations','colonies','colonized-planets','colonized-moons'])expect(MILESTONE_DEFINITIONS.some(d=>d.category===category)).toBe(true);
  });
  it('conserva unidades exactas, cero físico y desconocidos',()=>{
    const r=row('A',2);expect(rowMetric(r,'temperature')).toBeCloseTo(43.15,10);expect(rowMetric(r,'density')).toBeCloseTo(11.028,10);
    expect(rowMetric(r,'gravity')).toBe(2);expect(rowMetric(r,'water')).toBe(0);expect(rowMetric(row('B',null),'mass')).toBeNull();
    expect(publishedNumber('< 0,01 bar','bar')).toBeNull();expect(publishedNumber('2 bar (esc.)','bar')).toBeNull();
    expect(publishedNumber('1,23E+14 km','km')).toBe(1.23e14);
    expect(rowMetric({...r,cells:{'pressure-atm':'0 bar'}},'pressure')).toBe(0);
    expect(rowMetric({...r,cells:{water:'100 % (esc.)'}},'water')).toBeNull();
  });
  it('compara estrellas de galaxias con BigInt sin redondear empates',()=>{
    const a=accumulator(),b=accumulator();const x=9007199254740992n,y=x+1n;
    collectGalaxy(a,'0','A',{stars:Number(x)},x);collectGalaxy(b,'1','B',{stars:Number(y)},y);
    const result=combineWinners([a,b]);expect(result.winners['galaxies:stars:max']?.title).toBe('B');expect(result.winners['galaxies:stars:min']?.title).toBe('A');
  });
  it('actualiza altas puras con el mismo resultado que un cálculo completo',()=>{
    const a=accumulator(),initial=[row('A',10),row('B',5)];for(const r of initial)collectRow(a,r);
    finishFragment(a,section(2),'Galaxia');const added=[row('C',12),row('D',1)];
    expect(canApplyDelta(a,{previous:section(2),section:section(4,'0','r2'),before:[],after:added})).toBe(true);
    for(const r of added)collectRow(a,r);finishFragment(a,section(4),'Galaxia');
    const b=accumulator();for(const r of [...initial,...added])collectRow(b,r);finishFragment(b,section(4),'Galaxia');
    expect(a).toEqual(b);expect(a.winners['systems:count-planets:max']?.value).toBe(4);expect(a.winners['planets:mass:min']?.title).toBe('D');
  });
  it('recupera candidatos de la galaxia afectada cuando se elimina o modifica el ganador',()=>{
    const a=accumulator(),b=accumulator();collectRow(a,row('A',12));collectRow(b,row('B',8,'1'));
    expect(combineWinners([a,b]).winners['planets:mass:max']?.title).toBe('A');
    expect(canApplyDelta(a,{previous:section(1),section:section(0,'0','r2'),before:[row('A',12)],after:[]})).toBe(false);
    const recovered=accumulator();collectRow(recovered,row('C',3));expect(combineWinners([recovered,b]).winners['planets:mass:max']?.title).toBe('B');
  });
  it('no incluye rutas ajenas, escenarios post-colapso ni física lunar no materializada',()=>{
    const a=accumulator(),r=row('A',1);collectRow(a,{...r,actions:[{label:'x',route:['/system','9','0','0','planet','0']}]});
    collectRow(a,{...r,actions:[{label:'x',route:['/archive/system','0','0','0']}]});expect(a.accepted).toBe(0);
    const m:UniversalArchiveRow38Bis={...r,category:'moons',sortNumbers:{mass:null},actions:[{label:'x',route:['/system','0','0','0','planet','0','moon','0']}]};
    expect(requiresExtra(m)).toBe(false);collectRow(a,m);expect(a.winners['moons:mass:max']).toBeUndefined();
  });
  it('distingue revisiones biológicas y desempata de forma estable',()=>{
    const a=accumulator();collectRow(a,row('Z',5));collectRow(a,row('A',5));expect(a.winners['planets:mass:max']?.title).toBe('A');
    const old=section(2,'0','model|v|known|1|hash|contract|-'),next=section(3,'0','model|v|new|2|other|contract|-');
    expect(canApplyDelta(a,{previous:old,section:next,before:[],after:[row('C',2)]})).toBe(true);expect(biologyRevisionChanged('planets',old.sourceRevision,next.sourceRevision)).toBe(true);expect(milestoneSignature(old)).not.toBe(milestoneSignature(next));
  });
  it('reconcilia únicamente especies cuando cambia VIDA.9, conservando el récord físico',()=>{
    const a=accumulator(),r=row('A',8);collectRow(a,r,{species:3});const physical=a.winners['planets:mass:max'];
    resetBiology(a,'planets');collectBiology(a,r,{species:4});collectBiology(a,row('B',1),{species:9});
    expect(a.winners['planets:mass:max']).toEqual(physical);expect(a.winners['planets:species:max']?.title).toBe('B');expect(a.accepted).toBe(1);
  });
  it('agrega lunas por sistema y planeta sin contar el mismo ganador dos veces',()=>{
    const a=accumulator();for(let i=0;i<3;i++){const r=row('L'+i,0.01);collectRow(a,{...r,category:'moons',cells:{system:'S',planet:'P'},actions:[{label:'x',route:['/system','0','0','0','planet','0','moon',String(i)]}]},{temperature:90+i});}
    finishFragment(a,{...section(3),category:'moons'},'G');expect(a.winners['systems:count-moons:max']?.value).toBe(3);expect(a.winners['planets:count-moons:max']?.value).toBe(3);expect(a.winners['moons:temperature:min']?.value).toBe(90);
  });
  it('no confunde una población por intervalo con un número exacto',()=>{
    const a=accumulator(),r=row('C',null);collectRow(a,{...r,category:'colonized-planets',cells:{population:'12–150',count:'3'},sortNumbers:{population:81}});
    expect(a.winners['colonized-planets:population:max']?.display).toBe('12–150');expect(a.winners['colonized-planets:count:max']?.value).toBe(3);
  });
});
