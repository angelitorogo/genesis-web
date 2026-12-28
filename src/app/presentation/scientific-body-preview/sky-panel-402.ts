import type {SkyAtmosphereRay404} from '../../simulation/astronomy/sky-atmosphere-404';
import {skyAngles402,skyContact402,skyHorizonDepression402,skyShadow402,skyUnit402,skyDot402,SKY_AU_KM_402,
  type SkyFrame402,type SkyVector402} from '../../simulation/astronomy/sky-geometry-402';
import {hf16DiscVisibility,type HF16HorizonProfile} from '../infrastructure/colsurf-n2-hf16-topographic-horizon';

/** A pure adapter of the same sampled directions and HF16 profile used by
 * the local sky. No orbit evaluation, WebGL, discovery or persistence. */
export interface SkyBodyDetails402 {
  readonly id:string;readonly name:string;readonly kind:string;readonly elevation:string;
  readonly rows:readonly {label:string;value:string}[];readonly note:string|null;
}
export interface SkyBodyInput402 {
  readonly id:string;readonly name:string;readonly kind:string;
  readonly physicalDirection:SkyVector402|null;readonly visualDirection?:SkyVector402|null;
  readonly distanceKm:number|null;readonly physicalRadiusRadians:number|null;
  readonly visualRadiusRadians?:number|null;readonly parallaxRadians?:number|null;
  /** Observer-space site tangent basis of HF16 (not geographical east/north). */
  readonly horizonDirection?:SkyVector402|null;readonly horizonProfile?:HF16HorizonProfile|null;
  readonly directGain01?:number;readonly ringOuterRadiusKm?:number|null;
  readonly approximation?:string;
  readonly hostRows405?:readonly {label:string;value:string}[];
  readonly stellar403?:Readonly<{kind:'NONE'|'CONTACT'|'PARTIAL'|'ANNULAR'|'TOTAL';coverage:number;calibrated:boolean;ringTransmission:number|null}>;
  readonly directRemaining403?:number;
  readonly fluxEarth403?:number|null;
  readonly atmosphere404?:SkyAtmosphereRay404;
  readonly physicalAtmosphere404HF1?:SkyAtmosphereRay404;
}
const RAD=180/Math.PI;
const number=(n:number,digits=2)=>n.toLocaleString('es-ES',{maximumFractionDigits:digits});
const valid=(n:number|null|undefined):n is number=>typeof n==='number'&&Number.isFinite(n);
const angle=(n:number|null|undefined)=>valid(n)?`${number(n*RAD)}°`:'No definido';
const angularSize=(r:number|null|undefined):string=>{
  if(!valid(r)||r<=0)return 'No resuelto';
  const deg=2*r*RAD;
  if(deg>=.01)return `${number(deg,3)}°`;
  if(deg*3600>=.001)return `${number(deg*3600,3)}″`;
  return `${number(deg*3.6e6,3)} mas`;
};
export function skyDistanceLabel402(km:number|null):string{
  if(!valid(km)||km<=0)return 'No resuelto';
  return km>=.1*SKY_AU_KM_402?`${number(km/SKY_AU_KM_402,4)} UA`:
    km>=1?`${number(km,km<100?2:0)} km`:`${number(km*1000,2)} m`;
}
export function skyBodyDetails402(body:SkyBodyInput402,frame:SkyFrame402,radiusMeters:number|null,altitudeMeters:number|null):SkyBodyDetails402 {
  const p=body.physicalDirection?skyAngles402(body.physicalDirection,frame):null;
  const visual=body.visualDirection?skyAngles402(body.visualDirection,frame):null;
  const rows:{label:string;value:string}[]=[
    {label:'Azimut geográfico',value:p?angle(p.azimuthRadians):'No resuelto'},
    {label:'Elevación geométrica',value:p?angle(p.elevationRadians):'No resuelto'},
    {label:'Distancia al centro',value:skyDistanceLabel402(body.distanceKm)},
    {label:'Diámetro angular de referencia',value:angularSize(body.physicalRadiusRadians)},
  ];
  const pUnit=body.physicalDirection&&skyUnit402(body.physicalDirection),vUnit=body.visualDirection&&skyUnit402(body.visualDirection);
  const distinct=pUnit&&vUnit&&skyDot402(pUnit,vUnit)<1-1e-10;
  if(visual&&(!p||distinct))rows.push({label:'Azimut representado',value:angle(visual.azimuthRadians)},
    {label:'Elevación representada',value:angle(visual.elevationRadians)});
  if(valid(body.visualRadiusRadians)&&valid(body.physicalRadiusRadians)&&Math.abs(body.visualRadiusRadians-body.physicalRadiusRadians)>1e-7)
    rows.push({label:'Diámetro angular de inspección',value:angularSize(body.visualRadiusRadians)});
  if(valid(body.parallaxRadians)&&body.parallaxRadians>1e-8)rows.push({label:'Paralaje respecto al centro de referencia',value:body.parallaxRadians*RAD>=.01?angle(body.parallaxRadians):`${number(body.parallaxRadians*RAD*3600,3)}″`});
  if(valid(body.ringOuterRadiusKm)&&valid(body.distanceKm)&&body.ringOuterRadiusKm>0&&body.distanceKm>body.ringOuterRadiusKm)
    rows.push({label:'Envolvente angular de los anillos (máxima)',value:angularSize(Math.asin(body.ringOuterRadiusKm/body.distanceKm))});
  const labels={ABOVE:'Disco sobre el horizonte',PARTIAL:'Disco parcialmente visible',TANGENT:'Contacto con el horizonte',BELOW:'Disco bajo el horizonte'};
  if(p&&valid(body.physicalRadiusRadians)&&body.physicalRadiusRadians>=0){
    const h=skyHorizonDepression402(radiusMeters,altitudeMeters);
    const status=skyContact402(p.elevationRadians,body.physicalRadiusRadians,h??0);
    if(status)rows.push({label:h===null?'Horizonte tangente de referencia':'Horizonte esférico estimado',value:labels[status]});
    if(body.horizonProfile&&body.horizonDirection&&body.physicalRadiusRadians>0&&body.physicalRadiusRadians<Math.PI/2){
      const available=hf16DiscVisibility({id:body.id,direction:body.horizonDirection,angularRadius:body.physicalRadiusRadians,
        distance:body.distanceKm??Infinity},[],body.horizonProfile,1).available;
      rows.push({label:'Disco físico sobre el relieve (estimado)',value:`${number(available*100,1)} %`});
    }
  }
  if(body.stellar403){
    const e=body.stellar403;
    rows.push({label:'Eclipse físico',value:e.calibrated?({NONE:'Sin eclipse',CONTACT:'Contacto',PARTIAL:'Parcial',ANNULAR:'Anular',TOTAL:'Total'} as const)[e.kind]:'No resuelto'});
    if(e.calibrated)rows.push({label:'Cobertura física',value:`${number(e.coverage*100,2)} %`});
    if(valid(e.ringTransmission))rows.push({label:'Transmisión anular de la luz disponible',value:`${number(e.ringTransmission*100,2)} %`});
  }
  if(body.atmosphere404){
    const atmosphere=body.atmosphere404;
    const physical=body.physicalAtmosphere404HF1??atmosphere;
    rows.push({label:'Transmisión atmosférica en tres bandas (estimada)',value:valid(physical.estimatedTransmission01)?`${number(physical.estimatedTransmission01*100,2)} %`:'No resuelta'});
    rows.push({label:'Ganancia atmosférica directa (visor)',value:`${number(atmosphere.directGain01*100,1)} %`});
  }
  if(valid(body.directRemaining403))rows.push({label:'Luz directa local restante (visor)',value:`${number(body.directRemaining403*100,2)} %`});
  if(valid(body.fluxEarth403))rows.push({label:'Irradiancia sin ocultar (relativa a Tierra)',value:number(body.fluxEarth403,6)});
  // Geometric shadow of a vertical element relative to the local tangent,
  // consuming the *same* relative direct gain as the existing light gate.
  if(body.visualDirection&&valid(body.directGain01)){
    const shadow=skyShadow402(body.visualDirection,frame.up,body.directGain01);
    if(shadow){
      rows.push({label:'Contribución directa relativa',value:`${number(shadow.directGain01*100,1)} %`});
      if(shadow.direction){const a=skyAngles402(shadow.direction,frame);rows.push({label:'Dirección de la sombra geométrica',value:angle(a?.azimuthRadians)});}
    }
  }
  if(body.hostRows405)rows.push(...body.hostRows405);
  return {id:body.id,name:body.name,kind:body.kind,elevation:angle((visual??p)?.elevationRadians),rows,
    note:body.approximation??null};
}
