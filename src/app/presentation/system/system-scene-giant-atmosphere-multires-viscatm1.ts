import type { SystemSceneGiantAtmospherePresentationSnapshot } from './system-scene-giant-atmosphere-presentation';
import { gasvisFamilyHF2, gasvisDetailHF2, gasvisUnitHF2 } from './system-scene-giant-atmosphere-morphology-gasvis1-hf2';

/**
 * VISCATM.1 — Visual, not physical, multiscale cloud-top reconstruction.
 *
 * The canonical 25.4 atlas remains the source of the large-scale circulation
 * and palette. Additional detail is continuous in spherical UV coordinates,
 * periodic in longitude, deterministic and bounded. No solid relief or
 * biological/observational information is generated here.
 */
export type GiantAtmosphereDetailLayerVISCATM1 = 'CLOUD_TOPS' | 'UPPER_HAZE';

export const GIANT_ATMOSPHERE_DETAIL_VERSION_VISCATM1 = 4; // GASVIS.1-HF2: preserve morphology at every LOD

/**
 * LOD2.1 — Two atlas resolutions in SystemScene: 256x128 distant,
 * 512x256 focused (matching solid planets). The 1024x512 procedural
 * generator stays available to scientific fiches, which are unchanged.
 *
 * Scene selection is already gated by projected diameter (300px to enter,
 * 210px to leave) in system-scene.ts. Here we keep the focused resolution
 * constant, so the intermediate 512 -> 1024 transition and its expensive
 * synchronous regeneration are gone. `currentWidth` is retained for API
 * compatibility and is validated to catch accidental third-stage requests.
 */
export function giantAtmosphereFocusWidthVISCATM1(
  projectedDiameterPixels: number,
  currentWidth: number | null,
): 512 {
  if (!Number.isFinite(projectedDiameterPixels) || projectedDiameterPixels < 0) {
    throw new RangeError('Projected giant diameter must be non-negative and finite.');
  }
  if (currentWidth !== null && currentWidth !== 512 && currentWidth !== 1024) {
    throw new RangeError('Unexpected focused giant atlas width.');
  }
  return 512;
}

export function refineGiantAtmosphereMultiresVISCATM1(
  source: Uint8Array,
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  seedUint32: number,
  atmosphere: SystemSceneGiantAtmospherePresentationSnapshot,
  layer: GiantAtmosphereDetailLayerVISCATM1,
): Uint8Array {
  if (!Number.isInteger(targetWidth) || targetWidth < sourceWidth ||
      targetWidth > 2048 || (targetWidth & 1) !== 0 ||
      !Number.isInteger(sourceWidth) || !Number.isInteger(sourceHeight) ||
      sourceWidth < 8 || sourceHeight < 4 ||
      sourceWidth !== sourceHeight * 2 ||
      source.length !== sourceWidth * sourceHeight * 4) {
    throw new RangeError('VISCATM.1 requires a bounded 2:1 RGBA atlas.');
  }
  if (targetWidth === sourceWidth) return new Uint8Array(source);
  const height = targetWidth / 2;
  const result = new Uint8Array(targetWidth * height * 4);
  const family=gasvisFamilyHF2(atmosphere,seedUint32);
  // Smooth and multicolor families get no invented cloud fronts, bands or
  // eddies. Detail in other families is restricted to existing local edges.
  const detail=layer==='CLOUD_TOPS'?gasvisDetailHF2(family):0;
  const phase=gasvisUnitHF2(seedUint32,0x76219)*Math.PI*2;
  const span=targetWidth-1,sourceSpan=sourceWidth-1;
  const x0=new Uint16Array(span),x1=new Uint16Array(span),fx=new Float64Array(span);
  const wave=new Float64Array(span);
  for(let x=0;x<span;x++){
    const sx=x/span*sourceSpan;
    x0[x]=Math.floor(sx);x1[x]=Math.min(sourceSpan,x0[x]!+1);fx[x]=sx-x0[x]!;
    if(detail>0)wave[x]=Math.sin(x/span*Math.PI*2*17+phase);
  }
  for(let y=0;y<height;y++){
    const v=(y+.5)/height;
    const sy=Math.max(0,Math.min(sourceHeight-1,v*sourceHeight-.5));
    const y0=Math.floor(sy),y1=Math.min(sourceHeight-1,y0+1),fy=sy-y0;
    const row=y*targetWidth*4;
    const latitudeFade=Math.sin(v*Math.PI);
    const thread=v*Math.PI*2*(family==='STRONG_BANDS'||family==='TURBULENT'?83:39)+phase;
    for(let x=0;x<span;x++){
      const a=4*(y0*sourceWidth+x0[x]!),b=4*(y0*sourceWidth+x1[x]!);
      const c=4*(y1*sourceWidth+x0[x]!),d=4*(y1*sourceWidth+x1[x]!);
      const ax=fx[x]!,o=row+4*x;
      // Edge-supported, bounded detail: exactly zero in a constant field.
      // One pass over four source texels, not a generic GAS pass followed by
      // several noise octaves and another full-resolution warp.
      const local=Math.max(Math.abs(source[a]!-source[b]!),Math.abs(source[a]!-source[c]!),
        Math.abs(source[a+1]!-source[b+1]!),Math.abs(source[a+1]!-source[c+1]!));
      const signal=detail===0?0:Math.min(8,Math.max(0,local-1.5)*.8)*detail*latitudeFade*
        Math.sin(thread+wave[x]!*1.6);
      for(let k=0;k<4;k++){
        const top=source[a+k]!+(source[b+k]!-source[a+k]!)*ax;
        const bottom=source[c+k]!+(source[d+k]!-source[c+k]!)*ax;
        const base=top+(bottom-top)*fy;
        result[o+k]=Math.max(0,Math.min(255,Math.round(base+(k<3?signal:0))));
      }
    }
    result.set(result.subarray(row,row+4),row+span*4);
  }
  return result;
}
