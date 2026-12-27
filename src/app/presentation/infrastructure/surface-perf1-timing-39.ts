/** Wall clock from the real button event, not from the end of preparation.
 * Measure submission and the next RAF boundary separately, never claim GPU
 * presentation or hardware-independent FPS from a CPU timestamp. */
export const SURFACE_PERF1_MEASURE='GENESIS.39.5.PERF1.open';
export class SurfaceOpenPERF1{
 private readonly start=performance.now();
 private last=this.start;
 private readonly phases:Record<string,number>={};
 private submitted:number|null=null;
 private detailLast403:number|null=null;
 private readonly detailPhases403:Record<string,number>={};
 private ended=false;
 private readonly counters:Record<string,unknown>={};
 private rayStats:Readonly<{queries:number;originalTriangles:number;candidateTriangles:number;fallbacks:number}>|undefined;
 constructor(private readonly region:string){}
 step(name:string):void{const now=performance.now();this.phases[name]=(this.phases[name]??0)+now-this.last;this.last=now;}
 /** Nested detail of firstFrame; not added to the legacy phase totals. */
 beginDetails403():void{this.detailLast403=performance.now();}
 detailStep403(name:string):void{if(this.detailLast403===null||this.submitted!==null)return;const now=performance.now();this.detailPhases403[name]=(this.detailPhases403[name]??0)+now-this.detailLast403;this.detailLast403=now;}
 counter(name:string,value:unknown):void{if(value!==undefined)this.counters[name]=value;}
 rays(stats:SurfaceOpenPERF1['rayStats']):void{this.rayStats=stats;}
 submit():void{if(this.submitted===null){this.step('firstFrame');this.submitted=performance.now();}}
 get ready():boolean{return this.submitted!==null;}
 finish():void{
  if(this.ended||this.submitted===null)return;this.ended=true;
  const end=performance.now(),detail={region:this.region,submittedMs:this.submitted-this.start,nextFrameMs:end-this.start,phases:{...this.phases},detailPhases403:{...this.detailPhases403},remoteRays:this.rayStats,counters:{...this.counters}};
  // Retain a bounded history via the performance timeline; no data saved to DB.
  try{const prior=performance.getEntriesByName(SURFACE_PERF1_MEASURE);if(prior.length>=30)performance.clearMeasures(SURFACE_PERF1_MEASURE);
   performance.measure(SURFACE_PERF1_MEASURE,{start:this.start,end,detail});}catch{/* Optional instrumentation must not block opening. */}
  console.info('[GENESIS PERF.1] superficie completa',detail);
 }
}
