/** COLSURF.N2-HF6 — iluminación óptica de bancos nubosos, en RGB lineal.
 * Los pesos son los mismos pesos visuales de los focos de la ficha (no W/m²).
 * No renormalizar por estrellas visibles: ocultar una estrella resta su luz.
 */
export interface ColsurfN2HF6CloudLight {
  readonly weight01:number;
  readonly direct01:number;
  readonly diffuse01:number;
  readonly r:number;
  readonly g:number;
  readonly b:number;
}
const clamp=(v:number)=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
export const COLSURF_N2_HF6_CLOUD_NIGHT_FLOOR=.0025;
export function colsurfN2HF7SourceGain(source:Pick<ColsurfN2HF6CloudLight,'weight01'|'direct01'|'diffuse01'>):number{
  return clamp(source.weight01)*(.82*clamp(source.direct01)+.18*clamp(source.diffuse01));
}
export function colsurfN2HF6CloudLightRGB(sources:readonly ColsurfN2HF6CloudLight[]):{
  r:number;g:number;b:number;
}{
  let r=0,g=0,b=0;
  for(const source of sources){
    const gain=colsurfN2HF7SourceGain(source);
    r+=gain*clamp(source.r);g+=gain*clamp(source.g);b+=gain*clamp(source.b);
  }
  const floor=COLSURF_N2_HF6_CLOUD_NIGHT_FLOOR;
  // Fondo instrumental mínimo; no es una estrella, ni luz de la colonia.
  const channel=(v:number)=>floor+(1-floor)*clamp(v);
  return {r:channel(r),g:channel(g),b:channel(b)};
}
