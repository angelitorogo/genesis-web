import type {EnvironmentWorld396} from './environment-world-396';
import type {RegionalSample396} from './regional-environment-396';
import type {LocalWaterContact396} from './environment-elevation-hf3-396';
import {clamp4012,seasonFactor4012,seasonalDelta4012,vegetationActivity4012,waterIce4012,type SeasonState4012} from './seasonal-climate-4012';
import {temperatureLabel396,indexLabel396} from './environment-map-396';
/** Read-only snapshot for diagnostic and maps. Snow potential interpolates the
 * same climatological cold/reference/warm states used for optical masks. */
export function seasonalSample4012(world:EnvironmentWorld396,latitude:number,longitude:number,state:SeasonState4012,contact?:LocalWaterContact396){
 const delta=seasonalDelta4012(state,latitude);if(delta===null)return null;
 const factor=seasonFactor4012(state,latitude);
 const samples=world.sampleSeasonal4012(latitude,longitude,[0,factor<0?-state.amplitudeK:state.amplitudeK,delta],contact);
 const base=samples[0],end=samples[1],current=samples[2];if(!base||!end||!current||!base.localTemperatureResolved)return null;
 const blend=(key:'snow01'|'frost01')=>base[key]==null||end[key]==null?null:clamp4012(base[key]+(end[key]-base[key])*Math.abs(factor));
 const sample:RegionalSample396={...base,temperatureK:current.temperatureK,snow01:blend('snow01'),frost01:blend('frost01')};
 return {base,sample,delta,state,ice:waterIce4012(world.facts,base,delta),vegetation:vegetationActivity4012(world.facts,base,delta)};
}
export function seasonalRows4012(view:ReturnType<typeof seasonalSample4012>){
 if(!view)return [{label:'Estado estacional',value:'No resuelto'}];
 const {base,sample,delta,state,ice,vegetation}=view;
 return [{label:'Hemisferio',value:Math.abs(base.latitude)<.0001?'Ecuatorial':base.latitude>0?'Norte':'Sur'},
  {label:'Avance orbital',value:indexLabel396(state.progress01)},
  {label:'Régimen térmico estimado',value:delta>1?'Fase cálida':delta<-1?'Fase fría':'Próximo a la referencia'},
  {label:'Temperatura regional de referencia',value:temperatureLabel396(base.temperatureK)},
  {label:'Temperatura estacional estimada',value:temperatureLabel396(sample.temperatureK)},
  {label:'Anomalía térmica estimada',value:`${delta>=0?'+':''}${delta.toLocaleString('es-ES',{maximumFractionDigits:1})} °C`},
  {label:'Nieve temporal potencial',value:indexLabel396(sample.snow01??null)},
  {label:'Escarcha temporal potencial',value:indexLabel396(sample.frost01??null)},
  {label:'Hielo permanente de referencia',value:indexLabel396(base.existingIce01??null)},
  {label:'Hielo de agua temporal adicional',value:indexLabel396(ice)},
  {label:'Actividad vegetal visual relativa',value:indexLabel396(vegetation)}];
}
