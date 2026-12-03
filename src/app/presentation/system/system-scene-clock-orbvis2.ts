/** Scene-local, signed, piecewise absolute clock. Camera keeps wall time. */
export const ORBVIS2_SPEEDS = [0.1,0.25,0.5,1,2,5,10,30,60,240,720,2880] as const;
export type Orbvis2Speed = typeof ORBVIS2_SPEEDS[number];
export class Orbvis2Clock {
  private anchorMs: number | null = null;
  private anchorDay: number;
  private rate = 1;
  constructor(readonly playbackDaysPerRealSecond:number, epochSimulationDay=0) {
    if (!Number.isFinite(playbackDaysPerRealSecond) || playbackDaysPerRealSecond<=0 || !Number.isFinite(epochSimulationDay)) throw new RangeError('Reloj orbital inválido');
    this.anchorDay=epochSimulationDay;
  }
  read(ms:number) {
    if(!Number.isFinite(ms)) throw new RangeError('Instante no finito');
    if(this.anchorMs===null)this.anchorMs=ms;
    return {simulationDay:this.anchorDay+Math.max(0,ms-this.anchorMs)/1000*this.playbackDaysPerRealSecond*this.rate,
      playbackDaysPerRealSecond:this.playbackDaysPerRealSecond};
  }
  setRate(rate:number,ms:number):void {
    if(!Number.isFinite(ms)|| (rate!==0 && !ORBVIS2_SPEEDS.some(s=>s===Math.abs(rate))))return;
    if(rate===this.rate)return;
    if(this.anchorMs!==null){this.anchorDay=this.read(ms).simulationDay;this.anchorMs=ms;}
    this.rate=rate;
  }
}
