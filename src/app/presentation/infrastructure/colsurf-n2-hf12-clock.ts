/** Seconds measured in the approved HF11R5 presentation cadence, not physical seconds. */
export const HF12_SPEEDS = Object.freeze([
  {factor:1,label:'Normal',cycle:'24 horas'},
  {factor:12,label:'Lenta',cycle:'2 horas'},
  {factor:60,label:'Moderada',cycle:'24 minutos'},
  {factor:240,label:'Rápida',cycle:'6 minutos'},
  {factor:720,label:'Muy rápida',cycle:'2 minutos'},
  {factor:2880,label:'Máxima',cycle:'30 segundos'},
] as const);
export const HF12_MAX_SPEED_INDEX=HF12_SPEEDS.length-1;
export const HF12_MAX_FRAME_GAP_SECONDS=2;

export function hf12SpeedIndex(index:number):number{
  if(!Number.isFinite(index))return 0;
  return Math.max(0,Math.min(HF12_MAX_SPEED_INDEX,Math.trunc(index)));
}
export function hf12RelativeSpeed(index:number):number{
  return HF12_SPEEDS[hf12SpeedIndex(index)]!.factor/2880;
}
export type HF15Direction = -1 | 1;
export interface HF12Frame {
  readonly astronomicalSeconds:number;
  readonly astronomicalDeltaSeconds:number;
  readonly realDeltaSeconds:number;
}
/** Pure clock integration. Speed changes only affect the next increment.
 * Long suspension gaps are discarded, not caught up. No camera state here. */
export function hf12AdvanceClock(astronomicalSeconds:number,wallSeconds:number,index:number,paused:boolean,direction:HF15Direction=1,physicalSecondsPerCadenceSecond?:number):HF12Frame{
  if(!Number.isFinite(wallSeconds)||wallSeconds<0)throw new RangeError('Delta temporal inválido.');
  if(!Number.isFinite(astronomicalSeconds)|| (direction!==1&&direction!==-1))throw new RangeError('Estado temporal inválido.');
  // Physical mode expresses its exact elapsed seconds in the same cadence
  // coordinate as legacy inspection. Never reset that coordinate on a switch.
  if(physicalSecondsPerCadenceSecond!==undefined&&(!Number.isFinite(physicalSecondsPerCadenceSecond)||physicalSecondsPerCadenceSecond<=0))throw new RangeError('Cadencia física inválida.');
  const rate=physicalSecondsPerCadenceSecond===undefined?hf12RelativeSpeed(index):HF12_SPEEDS[hf12SpeedIndex(index)]!.factor/physicalSecondsPerCadenceSecond;
  const delta=paused||wallSeconds>HF12_MAX_FRAME_GAP_SECONDS?0:wallSeconds*rate*direction;
  return {
    astronomicalSeconds:astronomicalSeconds+delta,
    astronomicalDeltaSeconds:delta,
    realDeltaSeconds:wallSeconds,
  };
}
