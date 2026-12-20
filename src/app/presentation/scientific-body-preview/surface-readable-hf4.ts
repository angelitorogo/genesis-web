/** Read-only presentation adapter for the existing optical diagnostics.
 * Raw diagnostic rows stay available to internal callers. No orbital or lighting calculations. */
export interface SurfaceDiagnosticRowHF4 {readonly label:string;readonly value:string;}
export interface SurfaceDiagnosticSourceHF4 {readonly sourceStarId?:string;readonly physicallyResolved?:boolean;readonly weight01:number;}
export interface SurfaceNamedBodyHF4 {readonly id:string;readonly label?:string;}
export interface SurfaceLightSummaryHF4 {
  readonly rows:readonly SurfaceDiagnosticRowHF4[];
  readonly stars:readonly {id:string;name:string;state:string;rows:readonly SurfaceDiagnosticRowHF4[];color:string|null}[];
}
const decimal=(value:number,min=0,max=2)=>value.toLocaleString('es-ES',{minimumFractionDigits:min,maximumFractionDigits:max});
export function surfacePressureLabelHF4(pa:number|null|undefined):string {
  if(typeof pa!=='number'||!Number.isFinite(pa)||pa<0)return 'No disponible';
  if(pa===0)return '0 Pa';
  // Preserve tiny nonzero pressures rather than rounding them to a vacuum.
  if(pa<1)return pa<.001?`${pa.toExponential(2).replace('.',',')} Pa`:`${decimal(pa,0,3)} Pa`;
  if(pa<1000)return `${decimal(pa)} Pa`;
  if(pa<10000)return `${decimal(pa/1000)} kPa`;
  if(pa<10000000)return `${decimal(pa/100000,2)} bar`;
  return `${decimal(pa/1000000,0,2)} MPa`;
}
const percent=(value:string|undefined):number|null=>{
  if(!value||!/^\s*\d+(?:\.\d+)?\s*%\s*$/.test(value))return null;
  const n=Number.parseFloat(value);return Number.isFinite(n)?n:null;
};
const pctLabel=(value:string|undefined)=>{
  const n=percent(value);return n===null?'No disponible':`${decimal(n)} %`;
};
const states:Readonly<Record<string,string>>={DAY:'Día',NIGHT:'Noche',SUNRISE:'Amanecer',SUNSET:'Atardecer',CIVIL_TWILIGHT:'Crepúsculo',ASTRONOMICAL_TWILIGHT:'Crepúsculo'};
export function surfaceLightSummaryHF4(raw:readonly SurfaceDiagnosticRowHF4[],sources:readonly SurfaceDiagnosticSourceHF4[],names:readonly SurfaceNamedBodyHF4[],skyState:string|null,paused=false,direction:1|-1=1):SurfaceLightSummaryHF4 {
  if(!raw.length)return {rows:[],stars:[]};
  const values=new Map(raw.map(row=>[row.label,row.value]));
  const get=(key:string)=>values.get(key);
  const knownName=(id:string)=>{const label=names.find(b=>b.id===id)?.label?.trim();return label&&label!==id?label:undefined;};
  const starName=(id:string,index:number)=>knownName(id)||`Estrella ${index+1}`;
  const real=sources.map((source,index)=>({source,index,id:source.sourceStarId??String(index+1)}))
    .filter(({source,id})=>source.physicallyResolved!==false&&Number.isFinite(source.weight01)&&source.weight01>0&&values.has(`${id} · estado`));
  const safeOccultors=new Map(names.filter(b=>!!knownName(b.id)).map(b=>[b.id,knownName(b.id)!]));
  for(const s of real){safeOccultors.set(s.id,starName(s.id,s.index));safeOccultors.set(`star:${s.index}`,starName(s.id,s.index));}
  // Legacy diagnostics already resolve some occultors to display names. Only
  // accept names from the existing snapshot; never print an unknown technical ID.
  const knownLabels=new Set(safeOccultors.values());
  const sky=!real.length||!skyState?'No resuelto':paused&&(skyState==='SUNRISE'||skyState==='SUNSET')?'Estrella próxima al horizonte':direction===-1&&skyState==='SUNRISE'?'Atardecer':direction===-1&&skyState==='SUNSET'?'Amanecer':states[skyState]??'No resuelto';
  const reduction=get('Reducción por ocultaciones');
  const rows:SurfaceDiagnosticRowHF4[]=[
    {label:'Estado del cielo',value:sky},
    {label:'Luz directa disponible',value:pctLabel(get('Luz directa restante (ganancia)'))},
    {label:'Reducción por ocultaciones',value:reduction==='Sin luz directa sobre el horizonte'?reduction:pctLabel(reduction)},
    {label:'Luz reflejada estimada',value:pctLabel(get('Luz reflejada visual efectiva'))},
    {label:'Estrellas con luz directa',value:get('Estrellas con luz directa')??'No disponible'},
    {label:'Estrellas eclipsadas',value:get('Estrellas eclipsadas (óptica)')??'No disponible'},
  ];
  const stars=real.flatMap(({index,id})=>{
    const field=(key:string)=>get(`${id} · ${key}`);
    const rawState=field('estado');
    const state=rawState&&['Sin eclipse','Contacto','Parcial','Anular','Total'].includes(rawState)?rawState:'No resuelto';
    const [elevationRaw,colorRaw]=field('elevación / color')?.split(' · ')??[];
    const e=elevationRaw&&/^-?\d+(?:\.\d+)?°$/.test(elevationRaw)?Number.parseFloat(elevationRaw):null;
    // Include a below-horizon star only when its disk is relevant to the
    // existing lighting/eclipses diagnostic. Do not equate elevation with visibility.
    const light=percent(field('luz restante'));
    const horizon=percent(field('disco visual sobre relieve'));
    if(e!==null&&e<0&&!(light!==null&&light>0)&&!(horizon!==null&&horizon>0)&&state==='Sin eclipse')return [];
    const color=colorRaw&&/^#[0-9a-f]{6}$/i.test(colorRaw)?colorRaw.toUpperCase():null;
    const occultors=field('ocultadores');
    const labels=occultors&&occultors!=='Ninguno'?[...new Set(occultors.split(', ').map(v=>safeOccultors.get(v)??(knownLabels.has(v)?v:'Cuerpo ocultador sin identificar')))]:[];
    return [{id,name:starName(id,index),state, color,rows:[
      {label:'Elevación',value:e===null?'No disponible':`${decimal(e)}°`},
      {label:'Luz directa restante',value:pctLabel(field('luz restante'))},
      ...(labels.length?[{label:'Ocultadores',value:labels.join(', ')}]:[]),
    ]}];
  });
  return {rows,stars};
}

/** The lunar-host panel also uses an allowlist, without exposing renderer internals. */
export function surfaceHostRowsHF4(rows:readonly SurfaceDiagnosticRowHF4[]):readonly SurfaceDiagnosticRowHF4[]{
  const labels=new Map([['Planeta anfitrión','Planeta anfitrión'],['Luna colonizada','Luna'],['Rotación','Rotación'],['Elevación','Elevación'],['Distancia','Distancia'],['Diámetro físico','Diámetro angular'],['Horizonte','Horizonte'],['Luz reflejada relativa (aprox.)','Luz reflejada estimada'],['Fase reflectante ponderada','Fase iluminada estimada']]);
  return rows.filter(r=>labels.has(r.label)).map(r=>({label:labels.get(r.label)!,value:r.value}));
}
