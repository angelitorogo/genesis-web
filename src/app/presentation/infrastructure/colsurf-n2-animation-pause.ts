/**
 * GENESIS COLSURF.N2.P1 — reloj visual pausado sin detener requestAnimationFrame.
 * El tiempo colonial se acumula exclusivamente cuando la animación está activa.
 * Esto mantiene las posiciones de soles y lunas, el giro y la luz en una única fase.
 */
export function colsurfN2AdvanceVisibleSeconds(
  elapsedSeconds:number,
  frameSeconds:number,
  paused:boolean,
):number{
  if(!Number.isFinite(elapsedSeconds)||elapsedSeconds<0||
     !Number.isFinite(frameSeconds)||frameSeconds<0){
    throw new RangeError('Duración de animación colonial inválida.');
  }
  return paused?elapsedSeconds:elapsedSeconds+frameSeconds;
}