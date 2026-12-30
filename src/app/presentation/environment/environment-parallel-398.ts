import type {Job398,Result398} from './environment-parallel-398-core';
type Task={id:number;job:Job398;cancel:()=>boolean;resolve:(r:Result398|null)=>void;priority:number;queued:number;transfer:Transferable[];bytes:number};
type Slot={worker:Worker;task:Task|null;idleSince:number};
const queue:Task[]=[],slots:Slot[]=[];let serial=0,timer:ReturnType<typeof setInterval>|undefined;
export const environmentParallelStats398={completed:0,cancelled:0,fallback:0,queueMs:0,workerMs:0};
const jobBytes398=(job:Job398):number=>{
 // Reserve the expected output too: 16 MiB for a 2048 two-layer atlas.
 if(job.kind==='gasvis')return job.input.width*job.input.width*(job.input.atmosphere.presentationUpperHaze01>0.06?4:2)+8192;
 if(job.kind==='terrain')return job.input.positions.byteLength+job.input.indices.byteLength+job.input.attributes.reduce((n,a)=>n+a.data.byteLength,0);
 if(job.kind==='atlas')return (job.input.atlas?.mask.byteLength??0)+(job.input.display?.byteLength??0)+(job.input.restore?.byteLength??0);
 if(job.kind==='material')return 1024;
 const raw=job.input.source?.userData;const semantic=raw?.['genesisSolidSurfaceSourceVISSURF1'] as {surfaceClassMask?:Uint8Array;reliefRgba?:Uint8Array}|undefined;
 const detail=raw?.['genesisAqua1ClassAtlas'] as {mask?:Uint8Array}|undefined;
 const restore=raw?.['genesisRiverGroundRestore395'];
 return (semantic?.surfaceClassMask?.byteLength??0)+(semantic?.reliefRgba?.byteLength??0)+(detail?.mask?.byteLength??0)+(restore instanceof Uint32Array?restore.byteLength:0)+(job.input.river?.reaches.length??0)*128+8192+(job.kind==='seasonal'?512*256*4:0);
};
const pendingBytes398=()=>queue.reduce((n,t)=>n+t.bytes,0)+slots.reduce((n,s)=>n+(s.task?.bytes??0),0);
export const environmentWorkerSnapshot398=()=>({...environmentParallelStats398,workers:slots.length,active:slots.filter(s=>s.task).length,queued:queue.length,pendingInputBytes:pendingBytes398()});
const limit=()=>typeof navigator==='undefined'?1:Math.max(1,Math.min(2,(navigator.hardwareConcurrency||2)-2));
function remove(slot:Slot){slot.worker.terminate();const i=slots.indexOf(slot);if(i>=0)slots.splice(i,1);}
function finish(slot:Slot,result:Result398|null,failed=false){const task=slot.task;if(!task)return;slot.task=null;slot.idleSince=performance.now();if(task.cancel()){environmentParallelStats398.cancelled++;task.resolve(null);}else{if(result)environmentParallelStats398.completed++;else environmentParallelStats398.fallback++;task.resolve(result);}if(failed)remove(slot);}
function pump(){
 for(let i=queue.length-1;i>=0;i--)if(queue[i]!.cancel()){queue.splice(i,1)[0]!.resolve(null);environmentParallelStats398.cancelled++;}
 for(const slot of [...slots]){if(slot.task?.cancel()||slot.task&&performance.now()-slot.idleSince>120000){finish(slot,null,true);}else if(!slot.task&&performance.now()-slot.idleSince>15000)remove(slot);}
 while(queue.length){let slot=slots.find(s=>!s.task);if(!slot&&slots.length<limit()){
  try{const worker=new Worker(new URL('./environment-parallel-398.worker',import.meta.url),{type:'module'});const created:Slot={worker,task:null,idleSince:performance.now()};slot=created;slots.push(created);
   worker.onmessage=({data}:MessageEvent<{id:number;result:Result398|null}>)=>{if(created.task?.id!==data.id)return;environmentParallelStats398.workerMs+=performance.now()-created.idleSince;finish(created,data.result);pump();};
   worker.onerror=()=>{if(created.task)finish(created,null,true);else remove(created);pump();};
   worker.onmessageerror=()=>{if(created.task)finish(created,null,true);else remove(created);pump();};
  }catch{for(const t of queue.splice(0)){environmentParallelStats398.fallback++;t.resolve(null);}break;}
 }
 if(!slot)break;
 queue.sort((a,b)=>(b.priority+Math.floor((performance.now()-b.queued)/5000))-(a.priority+Math.floor((performance.now()-a.queued)/5000))||a.id-b.id);
 const task=queue.shift()!;slot.task=task;slot.idleSince=performance.now();environmentParallelStats398.queueMs+=slot.idleSince-task.queued;
 try{slot.worker.postMessage({id:task.id,job:task.job},task.transfer);}catch{finish(slot,null,true);}
 }
 if(!slots.length&&!queue.length&&timer!==undefined){clearInterval(timer);timer=undefined;}
}
/** Null requests a deterministic caller fallback (unless cancelled). */
export function runEnvironment398(job:Job398,cancel:()=>boolean,priority=1,transfer:Transferable[]=[]):Promise<Result398|null>{
 if(cancel())return Promise.resolve(null);const bytes=jobBytes398(job);if(typeof Worker==='undefined'||queue.length>=8||pendingBytes398()+bytes>64*1024*1024){environmentParallelStats398.fallback++;return Promise.resolve(null);}
 return new Promise(resolve=>{queue.push({id:++serial,job,cancel,resolve,priority,queued:performance.now(),transfer,bytes});if(timer===undefined)timer=setInterval(pump,50);pump();});
}
