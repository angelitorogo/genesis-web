import type {Texture} from 'three';
import {hasShorePERF1,hasAlbedoPERF1,installShorePERF1,installAlbedoPERF1,validPerfAtlas39,type PerfAtlas39,type PerfAtlasJob39,type PerfAtlasResult39} from './surface-perf1-atlas-39';
/** Only immutable atlas copies cross the worker boundary. No scene objects,
 * shaders, live matrices, renderer or simulation state. Opening never waits. */
export function prewarmSurfacePERF1(map:Texture|null):(()=>void)|null{
 if(!map||typeof Worker==='undefined')return null;
 const detail=map.userData['genesisAqua1ClassAtlas'] as Partial<PerfAtlas39>|undefined;
 const source=map.userData['genesisSolidSurfaceSourceVISSURF1'] as {width?:number;height?:number;surfaceClassMask?:Uint8Array}|undefined;
 const mask=detail?.mask??source?.surfaceClassMask,width=detail?.width??source?.width,height=detail?.height??source?.height;
 const atlas=mask instanceof Uint8Array&&typeof width==='number'&&typeof height==='number'?{mask,width,height}:undefined;
 const image=map.image as {data?:unknown}|undefined,display=image?.data,restore=map.userData['genesisRiverGroundRestore395'];
 const job:PerfAtlasJob39={};const transfer:Transferable[]=[];
 if(atlas&&validPerfAtlas39(atlas)&&(atlas.width-1)*atlas.height<=1048576&&!hasShorePERF1(atlas)&&atlas.mask.includes(1)){
  const copy=atlas.mask.slice();job.atlas={...atlas,mask:copy};transfer.push(copy.buffer as ArrayBuffer);
 }
 if((display instanceof Uint8Array||display instanceof Uint8ClampedArray)&&restore instanceof Uint32Array&&restore.length&&display.byteLength<=16*1024*1024&&!hasAlbedoPERF1(display,restore)){
  job.display=new Uint8Array(display);job.restore=restore.slice();transfer.push(job.display.buffer as ArrayBuffer,job.restore.buffer as ArrayBuffer);
 }
 if(!job.atlas&&!job.display)return null;
 let worker:Worker;
 try{worker=new Worker(new URL('./surface-perf1-atlas-39.worker',import.meta.url),{type:'module'});}catch{return null;}
 let active=true;const cancel=()=>{if(active){active=false;worker.terminate();}};
 const version=map.version;
 worker.onmessage=({data}:MessageEvent<PerfAtlasResult39>)=>{
  if(active&&map.version===version){
   if(atlas&&data.shore instanceof Float64Array)installShorePERF1(atlas,data.shore);
   if((display instanceof Uint8Array||display instanceof Uint8ClampedArray)&&restore instanceof Uint32Array&&data.albedo instanceof Uint8Array)installAlbedoPERF1(display,restore,data.albedo);
  }
  cancel();
 };
 worker.onerror=cancel;
 try{worker.postMessage(job,transfer);}catch{cancel();return null;}
 return cancel;
}
