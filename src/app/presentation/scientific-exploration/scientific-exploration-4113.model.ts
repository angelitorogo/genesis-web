/** CT-0: classification exclusively over published Archive rows. No generation,
 * no new persistent model, no inference from a missing magnitude. */
import type {UniversalArchiveRow38Bis,UniversalArchiveFilter38Bis,UniversalArchivePage38Bis,
  UniversalArchiveIndexedCategory38Bis,UniversalArchiveSection38Bis,UniversalArchiveAction38Bis}
  from '../genesis-archive/38-bis/genesis-universal-archive-38-bis.model';

export type WorldKind4113='planets'|'moons';
export const WORLD_TRAITS_4113=[
  {id:'super-earth',label:'Supertierras',note:'Clasificación planetaria publicada.'},
  {id:'ocean',label:'Mundos oceánicos',note:'Tipo oceánico o cobertura líquida superficial modelada ≥70 %. No incluye escenarios condicionales.'},
  {id:'cryogenic',label:'Mundos helados y criogénicos',note:'Tipo helado, composición lunar helada, riqueza de hielo lunar ≥80 % o temperatura planetaria ≤100 K.'},
  {id:'volcanic',label:'Mundos volcánicos',note:'Clasificación planetaria volcánica publicada.'},
  {id:'hot',label:'Temperaturas extremas',note:'Temperatura planetaria publicada ≥500 K.'},
  {id:'low-density',label:'Gigantes de baja densidad',note:'Gigante gaseoso o helado con densidad media derivada inferior a 0,5 g/cm³.'},
  {id:'mini-neptune',label:'Minineptunos',note:'Clasificación planetaria publicada.'},
  {id:'dense-atmosphere',label:'Atmósferas de alta presión',note:'Presión publicada ≥10 bar; criterio de catálogo, excluye escenarios condicionales.'},
  {id:'thin-atmosphere',label:'Presión atmosférica muy baja',note:'Presión publicada inferior a 0,01 bar, incluida ausencia de presión modelada; excluye escenarios condicionales.'},
  {id:'large-moon',label:'Lunas de gran masa',note:'Masa lunar ≥0,1 masas terrestres, umbral de selección.'},
  {id:'subsurface',label:'Potencial oceánico subsuperficial',note:'Índice lunar de potencial ≥50 %. No acredita un océano confirmado.'},
  {id:'compact',label:'Mundos de anfitriones compactos',note:'Anfitrión compacto indicado en la fila científica publicada.'},
  {id:'life-extreme',label:'Vida registrada en mundos extremos',note:'Vida autorizada por el registro biológico en un mundo con algún rasgo ambiental extremo. No distingue origen nativo de introducido.'},
  {id:'colonized-extreme',label:'Colonias en mundos extremos',note:'Colonización autorizada por el registro biológico y rasgo ambiental extremo. No certifica viabilidad de ingeniería.'},
] as const;
export type Trait4113=typeof WORLD_TRAITS_4113[number]['id'];
export type TraitFilter4113=Trait4113|'extraordinary'|'all';
export function rawNumber4113(row:UniversalArchiveRow38Bis,key:string):number|null {
  const value=row.sortNumbers?.[key];
  return typeof value==='number'&&Number.isFinite(value)?value:null;
}
export function density4113(row:UniversalArchiveRow38Bis):number|null {
  const m=rawNumber4113(row,'mass'),r=rawNumber4113(row,'radius');
  if(m===null||r===null||m<=0||r<=0)return null;
  const value=5.514*m/(r*r*r);
  return Number.isFinite(value)&&value>0?value:null;
}
/** Published pressure is rounded; do not treat '< 0,01' as a measurement
 * or a conditional atmosphere as a resolved one. */
function publishedPressure4113(row:UniversalArchiveRow38Bis):number|null {
  const text=row.cells['pressure-atm']?.trim()??'';
  const match=/^(\d{1,3}(?:\.\d{3})*|\d+)(?:,(\d+))? bar$/u.exec(text);
  if(!match)return null;
  const n=Number(match[1]!.replaceAll('.','')+'.'+(match[2]??'0'));
  return Number.isFinite(n)&&n>=0?n:null;
}
function pressureClass4113(row:UniversalArchiveRow38Bis):'dense'|'thin'|null {
  if(row.cells['pressure-atm']?.trim()==='< 0,01 bar')return 'thin';
  const n=publishedPressure4113(row);
  return n===null?null:n>=10?'dense':n<.01?'thin':null;
}
export function bodyAction4113(row:UniversalArchiveRow38Bis):UniversalArchiveAction38Bis|undefined {
  const moon=row.category==='moons'||row.category==='colonized-moons';
  if(!moon&&row.category!=='planets'&&row.category!=='colonized-planets')return undefined;
  return row.actions.find(a=>{
    if(a.label!==(row.category==='planets'||row.category==='moons'?'Abrir ficha científica':'Abrir ficha del cuerpo'))return false;
    const r=a.route;
    return r.length===(moon?8:6)&&r[0]==='/system'&&r[1]===row.galaxyIndex&&r[4]==='planet'&&
      (moon?r[6]==='moon'&&/^(0|[1-9]\d*)$/.test(r[7]??''):true)&&
      [r[1],r[3],r[5]].every(x=>/^(0|[1-9]\d*)$/.test(x??''))&&/^-?(0|[1-9]\d*)$/.test(r[2]??'');
  });
}
export function traits4113(row:UniversalArchiveRow38Bis):readonly Trait4113[] {
  if(!bodyAction4113(row)||!['planets','moons'].includes(row.category))return [];
  const planet=row.category==='planets',type=row.cells['type'],composition=row.cells['composition'];
  const temp=planet?rawNumber4113(row,'temperature'):null,water=rawNumber4113(row,'water');
  const ice=rawNumber4113(row,'ice'),mass=rawNumber4113(row,'mass'),potential=rawNumber4113(row,'subsurface-ocean');
  const result:Trait4113[]=[];
  if(planet&&type==='Supertierra')result.push('super-earth');
  if(planet&&!row.cells['water']?.includes('(esc.)')&&(type==='Oceánico'||(water!==null&&water>=70&&water<=100)))result.push('ocean');
  if(type==='Helado'||composition==='Helada'||(!planet&&ice!==null&&ice>=80&&ice<=100)||
    (temp!==null&&temp>=-273.15&&temp<=-173.15))result.push('cryogenic');
  if(planet&&type==='Volcánico')result.push('volcanic');
  if(temp!==null&&temp>=226.85)result.push('hot');
  const density=density4113(row);
  if(planet&&(type==='Gigante gaseoso'||type==='Gigante helado')&&density!==null&&density<.5)result.push('low-density');
  if(planet&&type==='Mini-Neptuno')result.push('mini-neptune');
  const pressure=pressureClass4113(row);
  if(pressure==='dense')result.push('dense-atmosphere');
  if(pressure==='thin')result.push('thin-atmosphere');
  if(!planet&&mass!==null&&mass>=.1)result.push('large-moon');
  if(!planet&&potential!==null&&potential>=50&&potential<=100)result.push('subsurface');
  if(planet&&row.subtitle.startsWith('Anfitrión compacto ·'))result.push('compact');
  const extreme=result.some(t=>t==='cryogenic'||t==='volcanic'||t==='hot'||t==='compact'||t==='dense-atmosphere'||t==='thin-atmosphere');
  if(extreme&&row.cells['life']==='Sí')result.push('life-extreme');
  if(extreme&&row.cells['colonies']==='Sí')result.push('colonized-extreme');
  return result;
}
export function clearBiology4113(row:UniversalArchiveRow38Bis):UniversalArchiveRow38Bis {
  return {...row,cells:{...row.cells,life:'No evaluable',colonies:'No evaluable',civilization:'No evaluable'}};
}
export function matchesTrait4113(row:UniversalArchiveRow38Bis,filter:TraitFilter4113):boolean {
  if(!bodyAction4113(row)||!['planets','moons'].includes(row.category))return false;
  const tags=traits4113(row);
  return filter==='all'||(filter==='extraordinary'?tags.length>0:tags.includes(filter));
}
export interface ExplorationContext4113 {readonly scope:string;readonly galaxies:readonly string[];readonly galaxyIndex:string|null;}
export interface PublishedReader4113 {page(filter:UniversalArchiveFilter38Bis):Promise<UniversalArchivePage38Bis>;}
export function publishedFilter4113(context:ExplorationContext4113,category:UniversalArchiveIndexedCategory38Bis,
  options:Partial<Pick<UniversalArchiveFilter38Bis,'search'|'sortKey'|'descending'|'minimum'|'maximum'|'page'|'pageSize'>>={}):UniversalArchiveFilter38Bis {
  // The allowlist is ALWAYS present, including when empty. An unknown galaxy
  // never falls back to all galaxies. No sort creation or index maintenance.
  return {scope:context.scope,category,galaxyIndex:context.galaxyIndex,
    publishedGalaxiesArchfast4:context.galaxies.filter(g=>context.galaxyIndex===null||g===context.galaxyIndex),
    subtype:null,search:'',descending:false,sortKey:'name',page:1,pageSize:25,...options};
}
export function authorizedRow4113(row:UniversalArchiveRow38Bis,context:ExplorationContext4113,
  category:UniversalArchiveIndexedCategory38Bis):boolean {
  return row.scope===context.scope&&row.category===category&&context.galaxies.includes(row.galaxyIndex)&&
    (context.galaxyIndex===null||row.galaxyIndex===context.galaxyIndex);
}
export const RECORDS_4113=[
  {id:'hot',label:'Planeta más caliente',category:'planets',field:'temperature',descending:true},
  {id:'cold',label:'Planeta más frío',category:'planets',field:'temperature',descending:false},
  {id:'planet-mass',label:'Planeta más masivo',category:'planets',field:'mass',descending:true},
  {id:'planet-radius',label:'Planeta de mayor radio',category:'planets',field:'radius',descending:true},
  {id:'water',label:'Mayor cobertura líquida superficial planetaria',category:'planets',field:'water',descending:true},
  {id:'planet-period',label:'Período orbital planetario más corto',category:'planets',field:'period',descending:false},
  {id:'moon-mass',label:'Luna más masiva',category:'moons',field:'mass',descending:true},
  {id:'moon-radius',label:'Luna de mayor radio',category:'moons',field:'radius',descending:true},
  {id:'moon-ice',label:'Mayor riqueza de hielo lunar',category:'moons',field:'ice',descending:true},
  {id:'moon-period',label:'Período orbital lunar más corto',category:'moons',field:'period',descending:false},
  {id:'planet-pop',label:'Mayor población colonial planetaria (estimación)',category:'colonized-planets',field:'population',descending:true},
  {id:'moon-pop',label:'Mayor población colonial lunar (estimación)',category:'colonized-moons',field:'population',descending:true},
  {id:'planet-pressure',label:'Mayor presión planetaria publicada (aprox.)',category:'planets',field:'pressure-atm',descending:true},
  {id:'moon-pressure',label:'Mayor presión lunar publicada (aprox.)',category:'moons',field:'pressure-atm',descending:true},
] as const satisfies readonly {id:string;label:string;category:UniversalArchiveIndexedCategory38Bis;field:string;descending:boolean}[];
export type RecordDefinition4113=typeof RECORDS_4113[number];
export interface RecordScan4113 {readonly examined:number;readonly resolved:number;readonly published:number;readonly requested:number;}
export interface RecordResult4113 {readonly page:UniversalArchivePage38Bis|null;readonly row:UniversalArchiveRow38Bis|null;readonly reason:string;readonly scan?:RecordScan4113;}
export function recordNumber4113(row:UniversalArchiveRow38Bis,field:string):number|null {
  const raw=field==='pressure-atm'?publishedPressure4113(row):rawNumber4113(row,field);
  if(raw===null)return null;
  if(field==='temperature')return raw>=-273.15?raw:null;
  if(field==='water'||field==='ice')return raw>=0&&raw<=100&&!row.cells[field]?.includes('(esc.)')?raw:null;
  return raw>0?raw:null;
}
export function recordDisplay4113(row:UniversalArchiveRow38Bis,field:string):string {
  const n=recordNumber4113(row,field);
  if(n===null)return 'No determinado';
  if(field==='population')return row.cells[field]??`${formatNumber4113(n)} (punto medio estimado)`;
  if(field==='pressure-atm')return `${formatNumber4113(n)} bar (aprox.)`;
  const unit:Readonly<Record<string,string>>={temperature:'°C',mass:'M⊕',radius:'R⊕',water:'%',ice:'%',period:'días'};
  return `${formatNumber4113(n)} ${unit[field]??''}`.trim();
}

export async function publishedRecord4113(reader:PublishedReader4113,context:ExplorationContext4113,
  definition:RecordDefinition4113):Promise<RecordResult4113> {
  if(definition.field==='pressure-atm')return {page:null,row:null,reason:'La presión no tiene ordenación pública. Puedes calcular el máximo de los valores publicados redondeados mediante una lectura voluntaria.'};
  const page=await reader.page(publishedFilter4113(context,definition.category,{sortKey:definition.field,descending:definition.descending}));
  const coverage=page.publishedCoverageArchfast4;
  if(!coverage||coverage.fallbackToName||coverage.sorted===0)return {page,row:null,reason:'Ordenación publicada no disponible. No se creará ni reconstruirá desde este centro.'};
  const first=page.items[0];
  if(!first||!authorizedRow4113(first,context,definition.category)||!bodyAction4113(first))return {page,row:null,reason:'No hay un primer cuerpo verificable en la ordenación publicada.'};
  const raw=recordNumber4113(first,definition.field);
  if(raw===null)
    return {page,row:null,reason:'La primera magnitud no tiene valor numérico comparable y resuelto. No se sustituye por cero.'};
  return {page,row:first,reason:''};
}
export const COMPARE_FIELDS_4113=[
  {key:'kind',label:'Tipo de cuerpo'},{key:'mass',label:'Masa (M⊕)'},{key:'radius',label:'Radio (km)'},
  {key:'density',label:'Densidad media derivada (g/cm³)'},{key:'temperature',label:'Temperatura superficial (°C)'},
  {key:'period',label:'Período orbital (días)'},{key:'orbit',label:'Semieje mayor (UA)'},
  {key:'pressure-atm',label:'Presión atmosférica'},{key:'water',label:'Cobertura líquida superficial (%) · planetas'},
  {key:'surface-water',label:'Potencial de agua superficial (%) · lunas'},{key:'subsurface-ocean',label:'Potencial oceánico interior (%) · lunas'},
  {key:'ice',label:'Riqueza de hielo (%) · lunas'},{key:'life',label:'Vida registrada'},{key:'colonies',label:'Colonias registradas'},
  {key:'civilization',label:'Civilización nativa'},
] as const;
export function formatNumber4113(value:number):string {return value.toLocaleString('es-ES',{maximumSignificantDigits:6});}
export function compareValue4113(row:UniversalArchiveRow38Bis,field:string):string {
  if(field==='kind')return (row.category==='planets'?'Planeta · ':'Luna · ')+(row.cells[row.category==='planets'?'type':'composition']??'Sin clasificar');
  if(field==='water'&&row.category!=='planets'||['surface-water','subsurface-ocean','ice'].includes(field)&&row.category!=='moons')return 'No aplica';
  if(field==='temperature'&&row.category==='moons'||field==='orbit'&&row.category==='moons')return 'No determinado';
  if(field==='density'){const n=density4113(row);return n===null?'No determinado':formatNumber4113(n);}
  if(field==='radius')return row.cells['radius']??'No determinado';
  if(['mass','temperature','period','orbit','water','surface-water','subsurface-ocean','ice'].includes(field)){
    if(field==='water'&&row.cells['water']?.includes('(esc.)'))return 'No determinado (escenario)';
    const n=rawNumber4113(row,field);return n===null?'No determinado':formatNumber4113(n);
  }
  return row.cells[field]??'No determinado';
}
export function selectWorld4113(selected:readonly UniversalArchiveRow38Bis[],row:UniversalArchiveRow38Bis):readonly UniversalArchiveRow38Bis[] {
  if(!bodyAction4113(row)||!['planets','moons'].includes(row.category))return selected;
  if(selected.some(x=>x.id===row.id))return selected.filter(x=>x.id!==row.id);
  return selected.length>=4||selected.some(x=>x.scope!==row.scope)?selected:[...selected,row];
}
export function publishedStats4113(sections:readonly UniversalArchiveSection38Bis[],context:ExplorationContext4113,
  category:UniversalArchiveIndexedCategory38Bis):{count:number|null;published:number;requested:number;complete:boolean} {
  const galaxies=context.galaxies.filter(g=>context.galaxyIndex===null||g===context.galaxyIndex);
  const rows=sections.filter(s=>s.scope===context.scope&&s.category===category&&galaxies.includes(s.galaxyIndex));
  return {count:rows.length?rows.reduce((n,r)=>n+r.count,0):null,published:rows.length,requested:galaxies.length,
    complete:rows.length===galaxies.length&&rows.every(r=>r.knowledgeComplete)};
}
