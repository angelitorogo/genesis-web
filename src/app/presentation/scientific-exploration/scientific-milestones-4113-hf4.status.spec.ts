import {describe,it,expect} from 'vitest';
import {milestoneStatusHF4,milestoneCoverageIncompleteHF4} from './scientific-milestones-4113-hf4.status';
const progress={completed:32,published:32,expected:32,pending:0,partial:0,failed:0};
const flags={error:false,paused:false,busy:false,galaxyCount:2};
describe('41.13-HF4 · actualización y cobertura de hitos científicos',()=>{
  it('considera actualizado el conocimiento disponible incluso si no hay candidatos para alguna magnitud',()=>{
    expect(milestoneStatusHF4(progress,flags).kind).toBe('updated');
    for(const patch of [{partial:4},{failed:7},{expected:40},{partial:4,failed:7,expected:40}]){
      const p={...progress,...patch};
      expect(milestoneStatusHF4(p,flags).kind).toBe('updated');
      expect(milestoneCoverageIncompleteHF4(p)).toBe(true);
    }
    expect(milestoneCoverageIncompleteHF4(progress)).toBe(false);
  });
  it('mantiene pendiente el trabajo publicado sin completar o las publicaciones en cola',()=>{
    for(const p of [{...progress,completed:31},{...progress,pending:1},{...progress,completed:31,partial:4,failed:7}]){
      expect(milestoneStatusHF4(p,flags).kind).toBe('pending');
    }
  });
  it('distingue error, pausa y actualización con prioridad explícita',()=>{
    expect(milestoneStatusHF4(progress,{...flags,busy:true}).kind).toBe('updating');
    expect(milestoneStatusHF4(progress,{...flags,busy:true,paused:true}).kind).toBe('paused');
    expect(milestoneStatusHF4(progress,{...flags,busy:true,paused:true,error:true}).kind).toBe('error');
  });
  it('no deja un universo vacío pendiente y reconoce la espera del primer informe',()=>{
    const empty={completed:0,published:0,expected:0,pending:0,partial:0,failed:0};
    expect(milestoneStatusHF4(empty,{...flags,galaxyCount:0}).kind).toBe('updated');
    expect(milestoneStatusHF4(empty,flags).kind).toBe('pending');
  });
});
