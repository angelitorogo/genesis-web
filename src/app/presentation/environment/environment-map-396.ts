import {etiquetaVidaEs} from '../scientific/vida9-etiquetas-es';
import type {RegionalSample396} from './regional-environment-396';
import type {EnvironmentWorld396} from './environment-world-396';
export const ENVIRONMENT_MAPS_396=[
 {id:'biomes',label:'Regiones y biomas'},{id:'temperature',label:'Temperatura media (°C)'},{id:'variability',label:'Amplitud térmica estimada (°C)'},
 {id:'humidity',label:'Humedad potencial (índice %)'},{id:'aridity',label:'Aridez (índice %)'},{id:'elevation',label:'Elevación geográfica (m estimados)'},
 {id:'irradiation',label:'Irradiación media (S⊕)'},{id:'tides',label:'Potencial mareal regional (m²/s²)'},{id:'tidalScale',label:'Escala mareal teórica (m; no altura real)'},{id:'intertidal',label:'Costa intermareal potencial'},
 {id:'niches',label:'Hábitats VIDA compatibles'},{id:'snow',label:'Cobertura nival potencial (%)'},{id:'volcanism',label:'Provincias volcánicas (índice %)'}] as const;
export type EnvironmentMap396=typeof ENVIRONMENT_MAPS_396[number]['id'];
export const ENVIRONMENT_MAP_WIDTH_396=256,ENVIRONMENT_MAP_HEIGHT_396=128;
type RGB=readonly [number,number,number];
const UNKNOWN:RGB=[68,74,83];
const palette:Readonly<Record<string,RGB>>={
 'Sin cartografía':UNKNOWN,'Océano o mar':[43,96,164],'Lago o mar interior':[68,148,191],'Río':[56,142,190],'Agua superficial sin clasificar':[80,123,159],'Hielo superficial':[220,237,248],
 'Alta montaña nevada':[232,241,248],'Terreno nevado':[225,235,244],'Llanura mineral':[167,149,123],'Región elevada':[133,113,102],'Cuenca de impacto':[117,111,132],'Región volcánica':[182,78,59],
 'Región árida':[208,166,82],'Costa':[95,181,173],'Margen fluvial':[66,151,143],'Margen lacustre':[102,170,194],
 'Análogo de bosque cálido húmedo':[42,116,76],'Análogo de bosque templado':[93,149,82],'Análogo de bosque frío':[58,119,115],
 'Análogo de formación vegetal abierta':[162,183,94],'Análogo de tundra':[160,184,177]};
function mix(a:RGB,b:RGB,t:number):RGB{return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}
function blend(s:RegionalSample396):RGB{
 const weights=s.biomes.length?s.biomes:s.weights;if(!weights.length)return UNKNOWN;
 const result=[0,0,0];for(const w of weights){const c=palette[w.label]??UNKNOWN;for(let i=0;i<3;i++)result[i]=(result[i]??0)+(c[i]??0)*w.weight;}return [result[0]!,result[1]!,result[2]!];
}
/** Convert only presentation quantities; model and physics remain in SI. */
const displayNumber396=(n:number|null,digits:number,unit:string)=>n===null||!Number.isFinite(n)?'No resuelto':`${Number(n.toFixed(digits)).toLocaleString('es-ES',{useGrouping:false,maximumFractionDigits:digits})}${unit}`;
const celsius396=(k:number|null)=>k===null?null:k-273.15;
const percent396=(n:number|null)=>n===null?null:n*100;
export const temperatureLabel396=(k:number|null)=>displayNumber396(celsius396(k),1,' °C');
export const indexLabel396=(n:number|null)=>displayNumber396(percent396(n),1,' %');
function mapValueLabel396(key:EnvironmentMap396,n:number|null):string{
 switch(key){
  case 'temperature':case 'variability':return displayNumber396(n,1,' °C');
  case 'humidity':case 'aridity':case 'snow':case 'volcanism':return displayNumber396(n,1,' %');
  case 'elevation':return displayNumber396(n,0,' m');
  case 'irradiation':return displayNumber396(n,3,' S⊕');
  case 'tides':return displayNumber396(n,3,' m²/s²');
  case 'tidalScale':return displayNumber396(n,3,' m');
  case 'niches':return displayNumber396(n,0,' hábitats');
  default:return displayNumber396(n,0,'');
 }
}
function value(s:RegionalSample396,key:EnvironmentMap396):number|null{
 switch(key){case 'temperature':return s.localTemperatureResolved?celsius396(s.temperatureK):null;case 'variability':return s.maximumK===null||s.minimumK===null?null:s.maximumK-s.minimumK;
 case 'humidity':return percent396(s.humidity01);case 'aridity':return percent396(s.aridity01);case 'elevation':return s.elevationMeters;case 'irradiation':return s.irradiationEarth;
 case 'tides':return s.tidalPotentialM2S2;case 'tidalScale':return s.tidalScaleMeters;case 'intertidal':return s.intertidalPotential===null?null:Number(s.intertidalPotential);
 case 'snow':return percent396(s.snow01??null);
 case 'volcanism':return percent396(s.volcanicProvince01??null);
 case 'niches':return s.region==='Sin cartografía'?null:s.niches.length;case 'biomes':return null;}
}
export type EnvironmentMapSampler396=Pick<EnvironmentWorld396,'sample'>;
export function mapGrid396(world:EnvironmentMapSampler396,width=ENVIRONMENT_MAP_WIDTH_396,height=ENVIRONMENT_MAP_HEIGHT_396){
 const samples:(RegionalSample396|null)[]=[];for(let y=0;y<height;y++)for(let x=0;x<width;x++)samples.push(world.sample(90-(y+.5)*180/height,-180+(x+.5)*360/width));
 return {width,height,samples};
}
export type EnvironmentGrid396=ReturnType<typeof mapGrid396>;
/** Real samples, not bitmap enlargement. Yield to the browser between bounded
 * batches, and abandon a stale body or closed map before publishing its data. */
export async function mapGridAsync396(world:EnvironmentMapSampler396,cancelled:()=>boolean,
 width=ENVIRONMENT_MAP_WIDTH_396,height=ENVIRONMENT_MAP_HEIGHT_396,
 yieldControl:()=>Promise<void>=()=>new Promise(resolve=>setTimeout(resolve,0))):Promise<EnvironmentGrid396|null>{
 const samples:(RegionalSample396|null)[]=[];
 let start=performance.now();
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  if(cancelled())return null;
  samples.push(world.sample(90-(y+.5)*180/height,-180+(x+.5)*360/width));
  if(performance.now()-start>=8){await yieldControl();start=performance.now();}
 }
 return cancelled()?null:{width,height,samples};
}
export function mapPixels396(grid:EnvironmentGrid396,key:EnvironmentMap396,biologyKnown=true){
 const {samples,width,height}=grid,values=samples.map(s=>s&&(key!=='niches'||biologyKnown)?value(s,key):null);
 let min:number|null=null,max:number|null=null;
 for(const n of values){if(n===null||!Number.isFinite(n))continue;min=min===null?n:Math.min(min,n);max=max===null?n:Math.max(max,n);}
 const percent=key==='humidity'||key==='aridity'||key==='snow'||key==='volcanism',fixed=percent||key==='intertidal';const lo=fixed?0:min,hi=percent?100:fixed?1:max;
 const rgba=new Uint8ClampedArray(width*height*4),legend=new Map<string,RGB>(),areas=new Map<string,number>();let area=0;
 for(let i=0;i<samples.length;i++){
  const s=samples[i],n=values[i],row=Math.floor(i/width);let color:RGB=UNKNOWN;
  if(s&&key==='biomes'){
   color=blend(s);const label=s.biome??s.region;legend.set(label,palette[label]??UNKNOWN);
   const weight=Math.cos((90-(row+.5)*180/height)*Math.PI/180);areas.set(label,(areas.get(label)??0)+weight);area+=weight;
  }else if(n!==null&&n!==undefined&&Number.isFinite(n)&&lo!==null&&hi!==null){const t=hi===lo?.5:Math.min(1,Math.max(0,(n-lo)/(hi-lo)));
   color=key==='volcanism'?mix([52,57,65],[234,83,27],t):key==='snow'?mix([55,82,112],[244,249,255],t):key==='intertidal'?(n>0?[64,211,197]:[105,119,131]):t<.5?mix([42,85,157],[225,225,172],t*2):mix([225,225,172],[192,57,38],(t-.5)*2);
  }
  rgba.set([Math.round(color[0]),Math.round(color[1]),Math.round(color[2]),255],i*4);
 }
 return {rgba,min:lo,max:hi,minLabel:mapValueLabel396(key,lo),maxLabel:mapValueLabel396(key,hi),available:key==='biomes'?samples.some(s=>s&&s.region!=='Sin cartografía'):min!==null,
  legend:[...legend].map(([label,c])=>({label,color:`rgb(${c.join(',')})`,coverage:area?(areas.get(label)??0)/area:null})),width,height};
}
/** Compact display: keeps unknowns explicit and distinguishes indices and
 * reference temperature from local estimate; no false precision. */
export function environmentRows396(s:RegionalSample396){
 const format=displayNumber396;
 return [{label:'Coordenadas',value:`${s.latitude.toFixed(4)}° / ${s.longitude.toFixed(4)}°`},
 {label:'Región ambiental',value:s.region},{label:'Bioma potencial',value:s.biome??'No resuelto / no aplicable'},
 {label:'Elevación geográfica (reconstrucción)',value:format(s.elevationMeters,0,' m')},
 ...(s.elevationReference?[{label:'Referencia de elevación',value:s.elevationReference==='SEA'?'Nivel del mar reconstruido':s.elevationReference==='BODY'?'Referencia propia del relieve, no nivel del mar':'Cota física no resuelta'}]:[]),
 ...(s.waterKind&&s.waterKind!=='LAND'?[{label:'Tipo de agua superficial',value:s.waterKind==='OCEAN'?'Océano o mar extenso':s.waterKind==='LAKE'?'Lago o mar interior':s.waterKind==='RIVER'?'Río':'Masa líquida sin clasificación física'},{label:'Profundidad del agua',value:'No resuelta; no se deduce del fondo visual'}]:[]),
 {label:s.localTemperatureResolved?'Temperatura media regional estimada':'Temperatura global de referencia (sin anomalía resuelta)',value:temperatureLabel396(s.temperatureK)},
 ...(s.elevationReference==='UNKNOWN'?[{label:'Corrección térmica por altitud',value:'No aplicada: cota no resuelta'}]:[]),
 {label:'Rango térmico aproximado',value:s.minimumK===null||s.maximumK===null?'No resuelto':`${temperatureLabel396(s.minimumK)} — ${temperatureLabel396(s.maximumK)}`},
 {label:s.lockedExposure412?'Irradiación regional reconstruida (CT-0)':'Irradiación media sobre superficie horizontal',value:format(s.irradiationEarth,3,' S⊕')},
 ...(s.lockedExposure412?[{label:'Exposición al anfitrión (CT-0)',value:s.lockedExposure412.basis==='UNRESOLVED'?'No resuelta':`${s.lockedExposure412.zone==='ILLUMINATED'?'Hemisferio iluminado':s.lockedExposure412.zone==='DARK'?'Hemisferio oscuro':'Terminador geométrico'} · ${s.lockedExposure412.basis==='HOST_ONLY'?'solo la estrella anfitriona; contribución de las demás no resuelta':'geometría reconstruida'}`},{label:'Elevación geométrica del anfitrión',value:format(s.lockedExposure412.elevationDegrees,2,'°')},{label:'Variación térmica temporal local',value:'No resuelta; el contraste día/noche no equivale a un ciclo local'}]:[]),
 {label:'Cobertura nival potencial',value:indexLabel396(s.snow01??null)},{label:'Escarcha de agua potencial',value:indexLabel396(s.frost01??null)},{label:'Hielo superficial existente (máscara reconstruida)',value:indexLabel396(s.existingIce01??null)},
 {label:'Humedad potencial (no relativa)',value:indexLabel396(s.humidity01)},{label:'Aridez',value:indexLabel396(s.aridity01)},
 {label:'Continentalidad (índice)',value:indexLabel396(s.continentality01)},{label:'Influencia costera (índice)',value:indexLabel396(s.coast01)},{label:'Influencia hídrica',value:indexLabel396(s.waterInfluence01)},{label:'Influencia fluvial',value:indexLabel396(s.river01)},
 ...(s.volcanicProvince01===undefined?[]:[{label:'Provincia volcánica (máscara reconstruida)',value:indexLabel396(s.volcanicProvince01)},{label:'Potencial de incandescencia (reconstrucción visual, no cobertura de lava)',value:indexLabel396(s.lavaPotential01??null)}]),
 ...(s.volcanicTerrain01===undefined?[]:[{label:'Terreno volcánico local (incluye coladas antiguas)',value:indexLabel396(s.volcanicTerrain01)}]),
 {label:'Influencia geotérmica potencial',value:indexLabel396(s.geothermal01)},{label:'Escala mareal teórica de equilibrio (no altura de agua)',value:format(s.tidalScaleMeters,3,' m')},
 {label:'Potencial mareal regional',value:format(s.tidalPotentialM2S2,2,' m²/s²')},{label:'Región intermareal potencial',value:s.intertidalPotential===null?'No resuelta':s.intertidalPotential?'Potencial, no inundación confirmada':'No indicada por esta aproximación'},
 {label:'Regiones secundarias',value:s.weights.slice(1,4).map(w=>`${w.label} (${indexLabel396(w.weight)})`).join(' · ')||'Sin otra región dominante'},
 {label:'Biomas secundarios',value:s.biomes.slice(1,4).map(w=>`${w.label} (${indexLabel396(w.weight)})`).join(' · ')||'No resueltos'},
 {label:'Potencial subsuperficial global',value:s.subsurfacePotential===null?'No resuelto':s.subsurfacePotential?'Indicio en el modelo; sin localización':'Sin indicio en el modelo'},{label:'Nichos superficiales VIDA compatibles',value:s.niches.map(etiquetaVidaEs).join(' · ')||'Ninguno acreditado / no resuelto'}];
}
