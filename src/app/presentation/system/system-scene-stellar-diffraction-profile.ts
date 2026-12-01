/** STARVIS optical diffraction profile, shared without changing the orbital canvas.
 * Values are in the original 512 px texture coordinate system. */
export const STARVIS_DIFFRACTION_TEXTURE_SIZE=512;
export const STARVIS_DIFFRACTION_BEAMS:readonly (readonly [angleRadians:number,halfLength:number,lineWidth:number,opacity:number,blurPixels:number])[]=Object.freeze([
  [0,158,5.4,.20,14], [Math.PI/2,226,5.8,.22,15],
  [0,172,1.15,.92,4.5], [Math.PI/2,232,1.15,.96,4.5],
  [Math.PI/4,105,.95,.48,3.2], [-Math.PI/4,105,.95,.48,3.2],
  [Math.PI/8,72,.72,.28,2.4], [Math.PI/8+Math.PI/2,72,.72,.28,2.4],
] as const);
