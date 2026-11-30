/** GENESIS COLSURF.4R6 — atlas mineral periódico, determinista y exclusivo de presentación.
 * Canales RGBA: albedo granular, microaltura, depósitos/poros y rugosidad.
 * No reemplaza la información orbital ni altera la física del anfitrión.
 */
import { colsurf3Hash } from './colsurf3-colonial-geology';
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const smooth=(n:number)=>n*n*(3-2*n);

interface PeriodicGrid { readonly period:number; readonly samples:Float32Array; }
function makePeriodicGrid(period:number,seed:number):PeriodicGrid{
  const samples=new Float32Array(period*period);
  for(let y=0;y<period;y++)for(let x=0;x<period;x++)
    samples[y*period+x]=colsurf3Hash(x,y,seed);
  return {period,samples};
}
function tileNoise(u:number,v:number,grid:PeriodicGrid):number{
  const {period,samples}=grid;
  const xx=u*period,yy=v*period;
  const ix=Math.floor(xx),iy=Math.floor(yy),fx=smooth(xx-ix),fy=smooth(yy-iy);
  const ixNext=ix+1===period?0:ix+1;
  const iyNext=iy+1===period?0:iy+1;
  const a=samples[iy*period+ix]!;
  const b=samples[iy*period+ixNext]!;
  const c=samples[iyNext*period+ix]!;
  const d=samples[iyNext*period+ixNext]!;
  return (a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy;
}

export function colsurf4r6MineralAtlas(seed:number,moon:boolean,size=512):Uint8Array{
  if(!Number.isFinite(seed)||!Number.isInteger(size)||size<64||size>1024)
    throw new RangeError('Atlas COLSURF.4R6: tamaño o semilla no válidos');
  const result=new Uint8Array(size*size*4);
  const salt=(seed|0)^(moon?0x359e4b1d:0x4bd92f71);
  // Se calculan los 80.000 nodos una sola vez, NO millones de hashes por píxel.
  const grids=[7,19,53,127,251].map((period,i)=>
    makePeriodicGrid(period,salt+[31,103,191,313,487][i]!));
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size;
    const macro=tileNoise(u,v,grids[0]!)-.5;
    const strata=tileNoise(u,v,grids[1]!)-.5;
    const gravel=tileNoise(u,v,grids[2]!)-.5;
    const granule=tileNoise(u,v,grids[3]!)-.5;
    const pores=tileNoise(u,v,grids[4]!);
    // Las fracturas se obtienen de la misma familia de campos periódicos;
    // nunca dependen de la posición de cámara ni de un Math.random volátil.
    const fracture=Math.pow(1-Math.abs(strata*2),10);
    const pit=Math.pow(1-pores,5);
    const mineral=clamp(.50+macro*.40+strata*.43+gravel*.29+granule*.26-fracture*.24);
    const relief=clamp(.50+macro*.20+gravel*.48+granule*.40-fracture*.27-pit*.27);
    const deposit=clamp(.48+strata*.38+gravel*.36+granule*.36-fracture*.20);
    const roughness=clamp(.62+granule*.27+gravel*.25+pit*.12);
    const i=(y*size+x)*4;
    result[i]=Math.round(mineral*255);
    result[i+1]=Math.round(relief*255);
    result[i+2]=Math.round(deposit*255);
    result[i+3]=Math.round(roughness*255);
  }
  return result;
}
