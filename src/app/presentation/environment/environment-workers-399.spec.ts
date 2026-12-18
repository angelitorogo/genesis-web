import {describe,expect,it,vi} from 'vitest';
import {environmentWorkerSnapshot398,runEnvironment398} from './environment-parallel-398';
import type {Job398,Result398} from './environment-parallel-398-core';

describe('GENESIS 39.9 — aislamiento de peticiones asíncronas',()=>{
 it('descarta el resultado de una región cerrada y mantiene la petición de la nueva vista',async()=>{
  vi.useFakeTimers();
  type Message={id:number;job:Job398};
  const workers:FakeWorker[]=[];
  class FakeWorker{messages:Message[]=[];terminated=false;onmessage?: (e:{data:{id:number;result:Result398|null}})=>void;onerror?:()=>void;onmessageerror?:()=>void;constructor(){workers.push(this);}postMessage(m:Message){this.messages.push(m);}terminate(){this.terminated=true;}}
  vi.stubGlobal('Worker',FakeWorker);
  const result={kind:'material',terrain:new Uint8Array([9]),mineral:new Uint8Array([8])} as const;
  let cancelled=false;
  try{
   const first=runEnvironment398({kind:'material',seed:1,moon:false},()=>cancelled,1);
   const old=workers[0]!,oldId=old.messages[0]!.id;cancelled=true;await vi.advanceTimersByTimeAsync(60);expect(await first).toBeNull();expect(old.terminated).toBe(true);
   const second=runEnvironment398({kind:'material',seed:2,moon:false},()=>false,1),next=workers.find(w=>!w.terminated&&w.messages.some(m=>m.job.kind==='material'&&m.job.seed===2))!;
   expect(next).toBeDefined();old.onmessage?.({data:{id:oldId,result}});expect(environmentWorkerSnapshot398().active).toBe(1);
   const id=next.messages.at(-1)!.id;next.onmessage?.({data:{id:oldId,result}});expect(environmentWorkerSnapshot398().active).toBe(1);
   next.onmessage?.({data:{id,result}});expect(await second).toBe(result);expect(environmentWorkerSnapshot398().active).toBe(0);
   await vi.advanceTimersByTimeAsync(16000);expect(environmentWorkerSnapshot398().workers).toBe(0);expect(environmentWorkerSnapshot398().pendingInputBytes).toBe(0);
  }finally{vi.unstubAllGlobals();vi.useRealTimers();}
 },15_000);
});
