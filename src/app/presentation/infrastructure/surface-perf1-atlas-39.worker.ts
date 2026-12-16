import {runAtlasJobPERF1,type PerfAtlasJob39,type PerfAtlasResult39} from './surface-perf1-atlas-39';
const scope=globalThis as unknown as {onmessage:(event:MessageEvent<PerfAtlasJob39>)=>void;postMessage:(data:PerfAtlasResult39,transfer:Transferable[])=>void};
scope.onmessage=({data})=>{
 const result=runAtlasJobPERF1(data),transfer:Transferable[]=[];
 if(result.shore)transfer.push(result.shore.buffer as ArrayBuffer);
 if(result.albedo)transfer.push(result.albedo.buffer as ArrayBuffer);
 scope.postMessage(result,transfer);
};
