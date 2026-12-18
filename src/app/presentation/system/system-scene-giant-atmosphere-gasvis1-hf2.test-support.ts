import type { SystemSceneGiantAtmospherePresentationSnapshot } from './system-scene-giant-atmosphere-presentation';
import { gasvisFamilyHF2, type GasvisFamilyHF2 } from './system-scene-giant-atmosphere-morphology-gasvis1-hf2';

export function gasvisSeedForFamilyHF2(atmosphere:SystemSceneGiantAtmospherePresentationSnapshot,family:GasvisFamilyHF2):number {
  for(let seed=1;seed<10000;seed++)if(gasvisFamilyHF2(atmosphere,seed)===family)return seed;
  throw new Error('Missing deterministic family fixture');
}
// All bytes are checked, but do not ask Vitest to recursively traverse millions
// of individual properties or create hundreds of thousands of assertions.
export function gasvisEqualBytesHF2(a:Uint8Array|null,b:Uint8Array|null):boolean {
  if(a===null||b===null)return a===b;
  if(a.length!==b.length)return false;
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;
  return true;
}
export function gasvisSeamHF2(pixels:Uint8Array,width:number):boolean {
  for(let y=0;y<width/2;y++)for(let c=0;c<4;c++)if(pixels[4*y*width+c]!==pixels[4*(y*width+width-1)+c])return false;
  return true;
}
function luminance(pixels:Uint8Array,i:number):number {
  return .2126*pixels[i]!+.7152*pixels[i+1]!+.0722*pixels[i+2]!;
}
// Fixed normalized sampling grid, independent of atlas dimensions; measures
// grayscale structure rather than colour identity, on the real pixel buffers.
export function gasvisMeasureHF2(pixels:Uint8Array,width:number){
  const rowMeans:number[]=[];
  let within=0,all=0,allSq=0,changed=0,edges=0;
  const height=width/2;
  for(let y=0;y<64;y++){
    const row:number[]=[];
    for(let x=0;x<96;x++){
      const iy=Math.min(height-1,Math.floor((y+.5)/64*height));
      const ix=Math.min(width-2,Math.floor((x+.5)/96*(width-1)));
      const l=luminance(pixels,4*(iy*width+ix));
      row.push(l);all+=l;allSq+=l*l;
    }
    const mean=row.reduce((a,b)=>a+b,0)/row.length;
    rowMeans.push(mean);
    for(const l of row){within+=(l-mean)**2;if(Math.abs(l-mean)>12)changed++;}
  }
  const n=64*96,mean=all/n;
  const zonal=Math.sqrt(rowMeans.reduce((a,b)=>a+(b-mean)**2,0)/64);
  for(let y=1;y<64;y++)if(Math.abs(rowMeans[y]!-rowMeans[y-1]!)>4)edges++;
  return {zonal,longitudinal:Math.sqrt(within/n),contrast:Math.sqrt(Math.max(0,allSq/n-mean*mean)),perturbed:changed/n,edges};
}
// Independent bilinear reference at a normalized target texel centre. The
// refinement may add at most 8 bytes of edge-supported detail to RGB only.
export function gasvisRefinementErrorHF2(base:Uint8Array,baseWidth:number,high:Uint8Array,width:number){
  const h=width/2,bh=baseWidth/2;
  let max=0,mean=0,changed=0,n=0,alphaMax=0;
  for(let y=0;y<h;y+=3)for(let x=0;x<width-1;x+=3){
    const sx=x/(width-1)*(baseWidth-1),sy=Math.max(0,Math.min(bh-1,(y+.5)/h*bh-.5));
    const x0=Math.floor(sx),x1=Math.min(baseWidth-1,x0+1),y0=Math.floor(sy),y1=Math.min(bh-1,y0+1);
    const fx=sx-x0,fy=sy-y0;
    for(let k=0;k<4;k++){
      const a=base[4*(y0*baseWidth+x0)+k]!,b=base[4*(y0*baseWidth+x1)+k]!;
      const c=base[4*(y1*baseWidth+x0)+k]!,d=base[4*(y1*baseWidth+x1)+k]!;
      const ref=Math.round((a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy);
      const err=Math.abs(ref-high[4*(y*width+x)+k]!);
      if(k===3){alphaMax=Math.max(alphaMax,err);continue;}
      max=Math.max(max,err);mean+=err;n++;if(err>1)changed++;
    }
  }
  return {max,mean:mean/n,changed,alphaMax};
}
