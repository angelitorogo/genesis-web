/** PERF.1: exact immutable atlas derivatives. No changes to the water mask. */
export interface PerfAtlas39 {width:number;height:number;mask:Uint8Array}
const offsets:{dx:number;dy:number;d:number}[]=[];
for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
 const d=Math.hypot(dx,dy);if(d>0&&d<5)offsets.push({dx,dy,d});
}
offsets.sort((a,b)=>a.d-b.d);
export function shoreCellPERF1(a:PerfAtlas39,x:number,y:number):number{
 const span=a.width-1,stride=a.mask.length===a.width*a.height?a.width:span;
 const wet=(xx:number,yy:number)=>a.mask[Math.max(0,Math.min(a.height-1,yy))*stride+((xx%span)+span)%span]===1;
 const water=wet(x,y);let distance=5;
 for(const o of offsets)if(wet(x+o.dx,y+o.dy)!==water){distance=o.d;break;}
 return (water?1:-1)*Math.max(.5,distance-.5);
}
export function validPerfAtlas39(a:PerfAtlas39):boolean{
 return Number.isInteger(a.width)&&Number.isInteger(a.height)&&a.width>=2&&a.height>=2&&
 (a.mask.length===a.width*a.height||a.mask.length===(a.width-1)*a.height);
}
export function shoreFieldPERF1(a:PerfAtlas39):Float64Array{
 if(!validPerfAtlas39(a))throw new Error('Invalid surface atlas');
 const span=a.width-1,result=new Float64Array(span*a.height);
 for(let y=0;y<a.height;y++)for(let x=0;x<span;x++)result[y*span+x]=shoreCellPERF1(a,x,y);
 return result;
}
// Atlas data is immutable in the compositor. Weak keys permit collection when
// the owning world is disposed; limit retained data per atlas to 8 MiB.
interface ShoreCache {width:number;height:number;data?:Float64Array;sparse:Map<number,number>}
const shores=new WeakMap<Uint8Array,ShoreCache>();
function shoreCache(a:PerfAtlas39):ShoreCache{
 let c=shores.get(a.mask);
 if(!c||c.width!==a.width||c.height!==a.height){c={width:a.width,height:a.height,sparse:new Map()};shores.set(a.mask,c);}
 return c;
}
export function installShorePERF1(a:PerfAtlas39,data:Float64Array):void{
 if(validPerfAtlas39(a)&&data.length===(a.width-1)*a.height&&data.byteLength<=8*1024*1024){
  const c=shoreCache(a);c.data=data;c.sparse.clear();
 }
}
export function hasShorePERF1(a:PerfAtlas39):boolean{
 const c=shores.get(a.mask);return !!c?.data&&c.width===a.width&&c.height===a.height;
}
export function shoreSamplerPERF1(a:PerfAtlas39):(x:number,y:number)=>number{
 const c=shoreCache(a),span=a.width-1;
 return (x,y)=>{
  const i=y*span+x;
  if(c.data)return c.data[i]!;
  let value=c.sparse.get(i);
  if(value===undefined){value=shoreCellPERF1(a,x,y);if(c.sparse.size>=65536)c.sparse.clear();c.sparse.set(i,value);}
  return value;
 };
}
export function restoreAlbedoPERF1(display:Uint8Array|Uint8ClampedArray,restore:Uint32Array):Uint8Array{
 const clean=new Uint8Array(display);
 for(let i=0;i+1<restore.length;i+=2){const p=restore[i]!*4,rgb=restore[i+1]!;if(p+3>=clean.length)continue;clean[p]=rgb&255;clean[p+1]=(rgb>>>8)&255;clean[p+2]=(rgb>>>16)&255;clean[p+3]=rgb>>>24;}
 return clean;
}
interface AlbedoCache {restore:Uint32Array;data:Uint8Array}
const albedos=new WeakMap<Uint8Array|Uint8ClampedArray,AlbedoCache>();
export function installAlbedoPERF1(display:Uint8Array|Uint8ClampedArray,restore:Uint32Array,data:Uint8Array):void{
 if(data.length===display.length&&data.byteLength<=16*1024*1024)albedos.set(display,{restore,data});
}
export function hasAlbedoPERF1(display:Uint8Array|Uint8ClampedArray,restore:Uint32Array):boolean{return albedos.get(display)?.restore===restore;}
export function albedoPERF1(display:Uint8Array|Uint8ClampedArray,restore:Uint32Array):Uint8Array{
 const prior=albedos.get(display);if(prior?.restore===restore)return prior.data;
 const data=restoreAlbedoPERF1(display,restore);installAlbedoPERF1(display,restore,data);return data;
}
export interface PerfAtlasJob39 {atlas?:PerfAtlas39;display?:Uint8Array;restore?:Uint32Array}
export interface PerfAtlasResult39 {shore?:Float64Array;albedo?:Uint8Array}
export function runAtlasJobPERF1(job:PerfAtlasJob39):PerfAtlasResult39{
 return {...(job.atlas?{shore:shoreFieldPERF1(job.atlas)}:{}),...(job.display&&job.restore?{albedo:restoreAlbedoPERF1(job.display,job.restore)}:{})};
}
