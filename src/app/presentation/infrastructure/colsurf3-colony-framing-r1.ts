/** GENESIS COLSURF.3R1 — encuadre colonial basado en geometría real.
 * No cambia la colonia ni el terreno; sólo traduce sus dimensiones a un
 * encuadre inicial más útil para la inspección local y la panorámica.
 */
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));

export function colsurf3RecommendedInspectionZoomR1(
  bandLabel:string|null|undefined,boundingRadiusScene:number,footprintScene:number,
):number{
  if(!Number.isFinite(boundingRadiusScene)||boundingRadiusScene<=0||
     !Number.isFinite(footprintScene)||footprintScene<=0)return .56;
  const base=bandLabel==='Puesto avanzado'?.39:
    bandLabel==='Asentamiento'?.47:
    bandLabel==='Ciudad'?.62:.54;
  const ratio=clamp(boundingRadiusScene/footprintScene,.045,.42);
  const factor=clamp(ratio/.16,.54,1.34);
  return clamp(base*factor,.34,.92);
}

export function colsurf3RecommendedInspectionFootprintR1(
  footprintScene:number,boundingRadiusScene:number,panorama:boolean,
):number{
  if(!Number.isFinite(footprintScene)||footprintScene<=0)return 0;
  if(!Number.isFinite(boundingRadiusScene)||boundingRadiusScene<=0)return footprintScene;
  const minLocal=panorama?.62:.38;
  const maxLocal=panorama?.96:.72;
  const inferred=boundingRadiusScene*(panorama?9.5:5.6);
  return clamp(inferred,footprintScene*minLocal,footprintScene*maxLocal);
}
