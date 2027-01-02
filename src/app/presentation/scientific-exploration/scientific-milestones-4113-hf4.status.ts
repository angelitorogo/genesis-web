/** Read-only view of the existing progress. Coverage is not a work queue. */
export interface MilestoneStatusProgressHF4 {
  readonly completed:number;
  readonly published:number;
  readonly expected:number;
  readonly pending:number;
  readonly partial:number;
  readonly failed:number;
}
export type MilestoneUpdateStatusHF4='error'|'paused'|'updating'|'pending'|'updated';
export interface MilestoneStatusHF4 {
  readonly kind:MilestoneUpdateStatusHF4;
  readonly label:string;
  readonly message:string;
}
const states:Readonly<Record<MilestoneUpdateStatusHF4,MilestoneStatusHF4>>={
  error:{kind:'error',label:'Error',message:'No se ha podido completar la actualización.'},
  paused:{kind:'paused',label:'Pausado',message:'Cálculo pausado.'},
  updating:{kind:'updating',label:'Actualizando',message:'Actualizando récords.'},
  pending:{kind:'pending',label:'Pendiente',message:'Hay descubrimientos pendientes de procesar.'},
  updated:{kind:'updated',label:'Actualizado',message:'Todos los datos disponibles están revisados.'},
};
export function milestoneStatusHF4(progress:MilestoneStatusProgressHF4,flags:{readonly error:boolean;readonly paused:boolean;readonly busy:boolean;readonly galaxyCount:number}):MilestoneStatusHF4 {
  if(flags.error)return states.error;
  if(flags.paused)return states.paused;
  if(flags.busy)return states.updating;
  // Before the first progress report the galaxy list may already be loaded.
  // An empty universe, however, has no discoveries to process.
  if(progress.pending>0||progress.completed<progress.published||(flags.galaxyCount>0&&progress.expected===0))return states.pending;
  return states.updated;
}
export function milestoneCoverageIncompleteHF4(progress:MilestoneStatusProgressHF4):boolean {
  return progress.published<progress.expected||progress.partial>0||progress.failed>0;
}
