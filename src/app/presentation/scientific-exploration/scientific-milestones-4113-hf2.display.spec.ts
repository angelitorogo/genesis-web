import {describe,it,expect} from 'vitest';
import {DEFINITION_BY_ID,MILESTONE_DEFINITIONS,type MilestoneCandidate} from './scientific-milestones-4113-hf1.model';
import {milestoneDisplayHF2,milestoneNoteHF2} from './scientific-milestones-4113-hf2.display';

function display(id:string,value:number,extra:Partial<MilestoneCandidate>={}){
  const candidate:MilestoneCandidate={definitionId:id,ownerId:'x',galaxyIndex:'0',title:'Mundo',value,action:{label:'Abrir',route:['/galaxies','0']},...extra};
  const before=JSON.stringify(candidate),result=milestoneDisplayHF2(candidate,DEFINITION_BY_ID.get(id)!);
  expect(JSON.stringify(candidate)).toBe(before);
  return result;
}
describe('41.13-HF2 — presentación de hitos sin alterar los valores científicos',()=>{
  it('limita decimales y conserva el valor completo',()=>{
    const d=display('galaxies:diameter:max',149068.946533);
    expect(d.value).toBe('149.068,95 años luz');expect(d.fullValue).toBe('149.068,946533 años luz');
  });
  it('no convierte magnitudes pequeñas en cero ni rompe las grandes en cifras sueltas',()=>{
    expect(display('moons:mass:min',3.18609554328e-9).value).toBe('3,19 × 10⁻⁹ M⊕');
    expect(display('moons:mass:max',.0661803994998).value).toBe('0,06618 M⊕');
    expect(display('asteroids:mass-estimated:max',2.23830683897e18).value).toBe('2,24 × 10¹⁸ kg');
  });
  it('conserva los recuentos exactos y los intervalos de población',()=>{
    expect(display('galaxies:stars:max',9007199254740992,{exactInteger:'9007199254740993'}).value).toBe('9.007.199.254.740.993 estrellas');
    const population=display('colonies:population:max',600000,{display:'120.001–1.500.000 habitantes'});
    expect(population.value).toBe('120.001–1.500.000 habitantes');expect(population.fullValue).toBe(population.value);
  });
  it('conserva ceros reales y genera presupuestos de anchura válidos',()=>{
    expect(display('planets:water:max',0).value).toBe('0 %');
    for(const def of MILESTONE_DEFINITIONS){
      const d=display(def.id,1234567.89);expect(Number.isFinite(d.widthFactor)).toBe(true);expect(d.widthFactor).toBeGreaterThan(0);
      expect(d.value).not.toMatch(/[\r\n]/);
    }
  });
  it('evita referencias internas en todas las aclaraciones vigentes',()=>{
    for(const def of MILESTONE_DEFINITIONS)expect(milestoneNoteHF2(def.note)).not.toMatch(/CT-0|VIDA\.9|IndexedDB|\bmodelo\b|\bpublicad[oa]s?\b/i);
  });
});
