import type {UniversalArchiveAction38Bis,UniversalArchiveCategory38Bis,UniversalArchiveRow38Bis,UniversalArchiveSection38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-38-bis.model';
import type {ArchivePublicationDelta4113} from '../genesis-archive/38-bis/genesis-universal-archive-publication-4113-hf1';

export const MILESTONE_REVISION='CT0/41.13-HF1/v1';
export type MilestoneCategory=UniversalArchiveCategory38Bis;
export type MetricValues=Readonly<Record<string,number|null|undefined>>;
export interface MilestoneDefinition {readonly id:string;readonly category:MilestoneCategory;readonly source:MilestoneCategory;readonly field:string;readonly label:string;readonly unit:string;readonly min:boolean;readonly note?:string;}
const definitions:MilestoneDefinition[]=[];
function add(category:MilestoneCategory,field:string,label:string,unit:string,min=false,note?:string,source=category){
  definitions.push({id:`${category}:${field}:${min?'min':'max'}`,category,source,field,label,unit,min,note});
}
function pair(category:MilestoneCategory,field:string,label:string,unit:string,note?:string){
  add(category,field,`Mayor ${label}`,unit,false,note);add(category,field,`Menor ${label}`,unit,true,note);
}
const published='Magnitud del conocimiento científico publicado.';
const rounded='Máximo o mínimo de los valores públicos redondeados; no es una precisión física adicional.';
const countNote='Cuenta los objetos autorizados y publicados, no los que todavía no se han confirmado.';
const potential='Índice de potencial del modelo; no equivale a cobertura ni confirma la presencia de agua.';
for(const [field,label,unit] of [['diameter','diámetro','años luz'],['mass','masa total','M☉'],['age','edad','Ga'],['stars','población estelar','estrellas'],['metallicity','metalicidad','Z☉'],['formation','tasa de formación estelar','M☉/año']] as const)pair('galaxies',field,label,unit);
add('galaxies','smbh','Agujero negro central más masivo','M☉');
for(const [category,label] of [['systems','sistemas'],['stars','estrellas individuales'],['planets','planetas'],['moons','lunas'],['asteroids','asteroides'],['comets','cometas'],['tno','objetos transneptunianos'],['captured','cuerpos capturados'],['clusters','cúmulos'],['nebulae','nebulosas'],['extremes','objetos extremos'],['civilizations','civilizaciones'],['colonies','colonias']] as const){
  add('galaxies',`count-${category}`,`Mayor número de ${label} confirmados`,'',false,countNote,category);
  if(['stars','planets','moons','asteroids','comets','tno','captured','civilizations','colonies'].includes(category))
    add('systems',`count-${category}`,`Mayor número de ${label} confirmados`,'',false,countNote,category);
}
add('systems','components','Mayor número de componentes estelares','');
for(const [field,label,unit] of [['mass','masa','M☉'],['radius','radio','R☉'],['temperature','temperatura efectiva','K'],['luminosity','luminosidad','L☉'],['age','edad','Ga']] as const)pair('stars',field,label,unit,published);
for(const c of ['planets','moons'] as const){
  for(const [field,label,unit] of [['mass','masa','M⊕'],['radius','radio','R⊕'],['density','densidad media','g/cm³'],['gravity','gravedad superficial','g⊕'],['temperature','temperatura superficial','K'],['pressure','presión atmosférica','bar'],['period','período orbital','días'],['rotation','período de rotación','h'],['eccentricity','excentricidad','']] as const){
    pair(c,field,label,unit,field==='temperature'&&c==='moons'?'Temperatura superficial estimada por el modelo lunar.':field==='pressure'?'Presión física si está disponible; los valores públicos redondeados son aproximados. Se excluyen escenarios y límites censurados.':undefined);
  }
  if(c==='planets')pair(c,'orbit','semieje mayor','UA');
  add(c,'tidal','Mayor índice de calentamiento mareal','%',false,'Índice adimensional del modelo, no flujo térmico en W/m².');
  add(c,'species','Mayor número de especies nativas','',false,'Sólo registros VIDA.9 persistidos, validados y autorizados.');
}
add('planets','water','Mayor cobertura de agua líquida superficial','%');
add('planets','ice','Mayor cobertura de hielo superficial','%');
add('planets','tilt','Mayor oblicuidad axial','°');
add('planets','metal','Mayor fracción de núcleo metálico','%');
add('planets','count-moons','Mayor número de lunas confirmadas','',false,countNote,'moons');
add('moons','ice','Mayor riqueza inferida de hielo','%',false,'Índice de riqueza de hielo lunar, no cobertura superficial.');
add('moons','surface-water','Mayor potencial de agua superficial','%',false,potential);
add('moons','subsurface-ocean','Mayor potencial oceánico interior','%',false,potential);
for(const c of ['asteroids','comets','tno','captured'] as const){
  pair(c,'diameter','diámetro','km');pair(c,'mass-estimated','masa esférica estimada','kg','Estimación a partir del diámetro y densidad publicados; no es una masa observada.');pair(c,'semi-major-axis','semieje mayor','UA');add(c,'eccentricity','Mayor excentricidad orbital','');add(c,'inclination','Mayor inclinación orbital','°');
  if(c!=='asteroids')pair(c,'period','período orbital','años');
  if(c==='asteroids'){pair(c,'density','densidad','g/cm³');add(c,'albedo','Mayor albedo','%');}
  if(c==='comets'||c==='captured')add(c,'volatile','Mayor fracción volátil','%');
  if(c==='tno')add(c,'ice','Mayor fracción de hielo','%');
  if(c==='captured')add(c,'incoming-velocity','Mayor velocidad de llegada','km/s');
}
for(const c of ['clusters','nebulae'] as const){pair(c,'radius','radio','km',rounded);pair(c,'mass','masa','M☉',rounded);}
add('clusters','stars','Mayor número de estrellas','');pair('clusters','age','edad','Ga',rounded);
pair('nebulae','temperature','temperatura del gas','K',rounded);pair('nebulae','density','densidad del gas','cm⁻³',rounded);
add('extremes','black-hole-mass','Agujero negro estelar más masivo','M☉',false,'Componentes compactos confirmados del catálogo estelar.','stars');
add('extremes','neutron-mass','Estrella de neutrones más masiva','M☉',false,'Componentes compactos confirmados del catálogo estelar.','stars');
add('extremes','intermediate-black-hole','Agujero negro de masa intermedia más masivo','M☉');
add('extremes','pulsar-period','Púlsar de rotación más rápida','s',true,undefined,'stars');
add('extremes','magnetar-field','Magnétar con mayor campo magnético','T',false,undefined,'stars');
add('extremes','central-black-hole','Mayor masa de agujero negro central','M☉',false,undefined,'galaxies');
add('civilizations','founder-colonies','Civilización con más colonias verificadas','',false,'Sólo colonias cuya procedencia se ha verificado; no se atribuyen las no resueltas.','colonies');
for(const c of ['colonies','colonized-planets','colonized-moons'] as const){add(c,'population','Mayor población colonial estimada','habitantes',false,'Ordenación por punto medio del intervalo registrado, no un censo exacto.');if(c!=='colonies')add(c,'count','Mayor número de colonias','');}
export const MILESTONE_DEFINITIONS:readonly MilestoneDefinition[]=Object.freeze(definitions);
export const MILESTONE_SOURCES=Object.freeze([...new Set(definitions.map(d=>d.source))]);
const BY_SOURCE=new Map(MILESTONE_SOURCES.map(c=>[c,definitions.filter(d=>d.source===c)]));
export const DEFINITION_BY_ID=new Map(definitions.map(d=>[d.id,d]));
export interface MilestoneCandidate {readonly definitionId:string;readonly ownerId:string;readonly galaxyIndex:string;readonly title:string;readonly value:number;readonly action:UniversalArchiveAction38Bis;readonly display?:string;readonly exactInteger?:string;}
export type Winners=Record<string,MilestoneCandidate>;
export interface AggregateEntry {readonly ownerId:string;readonly galaxyIndex:string;readonly title:string;readonly action:UniversalArchiveAction38Bis;count:number;}
export type AggregateMap=Record<string,AggregateEntry>;
export interface MilestoneAccumulator {winners:Winners;aggregates:AggregateMap;resolved:Record<string,number>;accepted:number;}
export function accumulator():MilestoneAccumulator{return {winners:{},aggregates:{},resolved:{},accepted:0};}
export const fragmentId=(scope:string,category:MilestoneCategory,galaxy:string)=>JSON.stringify([scope,category,galaxy]);
export function milestoneSignature(section:UniversalArchiveSection38Bis):string{return JSON.stringify([MILESTONE_REVISION,section.sourceRevision,section.indexedAtEpochMs,section.count,section.knowledgeComplete]);}
export function compareCandidate(def:MilestoneDefinition,a:MilestoneCandidate,b:MilestoneCandidate|undefined):boolean {
  if(!b)return true;
  if(a.exactInteger!==undefined&&b.exactInteger!==undefined){const x=BigInt(a.exactInteger),y=BigInt(b.exactInteger);return x===y?a.ownerId<b.ownerId:def.min?x<y:x>y;}
  return a.value===b.value?a.ownerId<b.ownerId:def.min?a.value<b.value:a.value>b.value;
}
export function offer(acc:MilestoneAccumulator,def:MilestoneDefinition,candidate:MilestoneCandidate):void{
  if(!Number.isFinite(candidate.value))return;
  if(compareCandidate(def,candidate,acc.winners[def.id]))acc.winners[def.id]=candidate;
}
function number(value:unknown):number|null{return typeof value==='number'&&Number.isFinite(value)?value:null;}
/** Require the exact public unit. Never parse ranges, censored values or scenarios. */
export function publishedNumber(cell:string|undefined,unit:string):number|null{
  const text=cell?.trim().replaceAll('−','-');if(!text)return null;
  const suffix=unit?` ${unit}`:'';if(suffix&&!text.endsWith(suffix))return null;
  const s=suffix?text.slice(0,-suffix.length):text;
  if(!/^[+-]?(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?(?:[eE][+-]?\d+)?$/u.test(s))return null;
  const value=Number(s.replaceAll('.','').replace(',','.'));return Number.isFinite(value)?value:null;
}
const units:Record<string,string>={mass:'M☉',radius:'km',age:'Ga',stars:'',temperature:'°C',density:'cm⁻³',components:''};
const countFields=new Set(['stars','components','species','count']);
const fractions=new Set(['water','ice','surface-water','subsurface-ocean','metal','tidal','albedo','volatile']);
export function rowMetric(row:UniversalArchiveRow38Bis,field:string,extra:MetricValues={}):number|null{
  let value=number(extra[field]);
  if(value===null){
    if(field==='pressure')value=publishedNumber(row.cells['pressure-atm'],'bar');
    else if(field==='mass-estimated'){const d=number(row.sortNumbers?.['diameter']),rho=number(row.sortNumbers?.['density']);if(d!==null&&rho!==null&&d>0&&rho>0)value=Math.PI/6*(d*1000)**3*rho*1000;}
    else if(field==='density'&&['planets','moons'].includes(row.category)){
      const m=number(row.sortNumbers?.['mass']),r=number(row.sortNumbers?.['radius']);if(m!==null&&r!==null&&m>0&&r>0)value=5.514*m/(r*r*r);
    }else if(field==='gravity'&&['planets','moons'].includes(row.category)){
      const m=number(row.sortNumbers?.['mass']),r=number(row.sortNumbers?.['radius']);if(m!==null&&r!==null&&m>0&&r>0)value=m/(r*r);
    }else if(field==='black-hole-mass'||field==='neutron-mass'){
      const type=[row.cells['compactType'],row.cells['evolution']].join(' ');const black=/agujero negro|black.hole/iu.test(type);const neutron=/neutrones|púlsar|pulsar|magn[eé]tar|neutron|magnetar/iu.test(type);
      if(field==='black-hole-mass'?black:neutron)value=number(row.sortNumbers?.['mass']);
    }else{
      value=number(row.sortNumbers?.[field]);
      if(value===null&&row.sortNumbers?.[field]===undefined&&(['clusters','nebulae'].includes(row.category)||field==='components'||field==='count'))value=publishedNumber(row.cells[field],units[field]??'');
      if(value!==null&&field==='temperature'&&(row.category==='planets'||row.category==='nebulae'))value+=273.15;
    }
  }
  if(value===null||!Number.isFinite(value)||value<0)return null;
  if(fractions.has(field)&&value>100)return null;
  if(countFields.has(field)&&!Number.isSafeInteger(value))return null;
  if(['mass','radius','density','gravity','temperature','period','rotation','diameter','black-hole-mass','neutron-mass','intermediate-black-hole','pulsar-period'].includes(field)&&value<=0)return null;
  if(field==='water'&&row.cells['water']?.includes('(esc.)'))return null;
  return value;
}
const numeric=/^(0|[1-9]\d*)$/u, signed=/^-?(0|[1-9]\d*)$/u;
export function rowAction(row:UniversalArchiveRow38Bis):UniversalArchiveAction38Bis|undefined{
  return row.actions.find(a=>{const r=a.route;return r[1]===row.galaxyIndex&&numeric.test(r[1]??'')&&signed.test(r[2]??'')&&numeric.test(r[3]??'')&&
    (row.category==='planets'?r[0]==='/system'&&r.length===6&&r[4]==='planet'&&numeric.test(r[5]??''):
      row.category==='moons'?r[0]==='/system'&&r.length===8&&r[4]==='planet'&&r[6]==='moon'&&numeric.test(r[5]??'')&&numeric.test(r[7]??''):
      (r[0]==='/archive/system'||r[0]==='/archive/galactic-object'||r[0]==='/system')&&r.length>=4);});
}
function aggregateEntry(row:UniversalArchiveRow38Bis,kind:'system'|'planet'|'founder'):AggregateEntry|null{
  if(kind==='founder'){
    const f=row.colonyFounder;if(!f||f.galaxyIndex!==row.galaxyIndex||f.route[0]!=='/system'||f.route[1]!==row.galaxyIndex)return null;
    return {ownerId:f.id,galaxyIndex:f.galaxyIndex,title:f.name,action:{label:'Abrir mundo natal',route:f.route},count:0};
  }
  const a=rowAction(row);if(!a||a.route[0]==='/archive/galactic-object')return null;
  const route=kind==='system'?['/archive/system',...a.route.slice(1,4)]:a.route.slice(0,6);
  if(kind==='planet'&&(route.length!==6||route[4]!=='planet'))return null;
  const title=row.cells[kind==='system'?'system':'planet'];if(!title)return null;
  return {ownerId:JSON.stringify(route),galaxyIndex:row.galaxyIndex,title,action:{label:'Abrir ficha científica',route},count:0};
}
function aggregateDefinitions(category:MilestoneCategory){return (BY_SOURCE.get(category)??[]).filter(d=>d.category!==category&&(d.category==='systems'||d.category==='planets'&&d.field==='count-moons'||d.field==='founder-colonies'));}
function applyAggregates(acc:MilestoneAccumulator,row:UniversalArchiveRow38Bis,sign:1|-1):void{
  for(const def of aggregateDefinitions(row.category)){
    const entry=aggregateEntry(row,def.field==='founder-colonies'?'founder':def.category==='systems'?'system':'planet');if(!entry)continue;
    const key=JSON.stringify([def.id,entry.ownerId]);const old=acc.aggregates[key];const count=(old?.count??0)+sign;
    if(count<0)throw Error('Agregado científico incoherente');
    if(count===0)delete acc.aggregates[key];else acc.aggregates[key]={...entry,count};
  }
}
export function collectRow(acc:MilestoneAccumulator,row:UniversalArchiveRow38Bis,extra:MetricValues={}):void{
  const action=rowAction(row);if(!action)return;
  acc.accepted++;
  for(const def of BY_SOURCE.get(row.category)??[]){
    if(def.field.startsWith('count-')||def.field==='founder-colonies')continue;
    const value=rowMetric(row,def.field,extra);if(value===null)continue;
    acc.resolved[def.id]=(acc.resolved[def.id]??0)+1;
    offer(acc,def,{definitionId:def.id,ownerId:row.id,galaxyIndex:row.galaxyIndex,title:row.title,value,action,
      ...(def.field==='population'&&row.cells['population']?{display:row.cells['population']}:{} )});
  }
  applyAggregates(acc,row,1);
}
export function finishFragment(acc:MilestoneAccumulator,section:UniversalArchiveSection38Bis,galaxyTitle:string):void{
  for(const def of BY_SOURCE.get(section.category)??[]){
    if(def.category==='galaxies'&&def.field.startsWith('count-')){
      delete acc.winners[def.id];acc.resolved[def.id]=1;
      offer(acc,def,{definitionId:def.id,ownerId:section.galaxyIndex,galaxyIndex:section.galaxyIndex,title:galaxyTitle,value:acc.accepted,action:{label:'Abrir galaxia',route:['/galaxies',section.galaxyIndex]}});
    }
  }
  for(const def of aggregateDefinitions(section.category)){delete acc.winners[def.id];acc.resolved[def.id]=0;}
  for(const [key,entry] of Object.entries(acc.aggregates)){
    const [id]=JSON.parse(key) as [string,string];const def=DEFINITION_BY_ID.get(id);if(!def)continue;
    acc.resolved[id]=(acc.resolved[id]??0)+1;
    offer(acc,def,{definitionId:id,ownerId:entry.ownerId,galaxyIndex:entry.galaxyIndex,title:entry.title,value:entry.count,action:entry.action});
  }
}
/** New rows can only improve extrema. Replacements or removals recover the
 * affected fragment so a deleted winner cannot survive. */
export function canApplyDelta(acc:MilestoneAccumulator,delta:ArchivePublicationDelta4113):boolean{
  const old=new Set(delta.before.map(row=>row.id));
  return old.size===0&&delta.after.length>0&&!Object.values(acc.winners).some(w=>old.has(w.ownerId));
}
export function biologyRevisionChanged(category:MilestoneCategory,old:string,next:string):boolean{
  if(category!=='planets'&&category!=='moons')return false;
  const a=old.split('|'),b=next.split('|');
  return a.length===7&&b.length===7&&(a[3]!==b[3]||a[4]!==b[4]);
}
export function resetBiology(acc:MilestoneAccumulator,category:MilestoneCategory):void{
  const id=`${category}:species:max`;delete acc.winners[id];delete acc.resolved[id];
}
export function collectBiology(acc:MilestoneAccumulator,row:UniversalArchiveRow38Bis,extra:MetricValues):void{
  const def=DEFINITION_BY_ID.get(`${row.category}:species:max`),action=rowAction(row),value=rowMetric(row,'species',extra);
  if(!def||!action||value===null)return;
  acc.resolved[def.id]=(acc.resolved[def.id]??0)+1;
  offer(acc,def,{definitionId:def.id,ownerId:row.id,galaxyIndex:row.galaxyIndex,title:row.title,value,action});
}
export function collectGalaxy(acc:MilestoneAccumulator,galaxyIndex:string,title:string,values:MetricValues,stellarPopulation?:bigint):void{
  for(const def of BY_SOURCE.get('galaxies')??[]){
    const field=def.field==='central-black-hole'?'smbh':def.field;const value=number(values[field]);if(value===null||value<0)continue;
    acc.resolved[def.id]=1;offer(acc,def,{definitionId:def.id,ownerId:galaxyIndex,galaxyIndex,title,value,action:{label:'Abrir galaxia',route:['/galaxies',galaxyIndex]},...(field==='stars'&&stellarPopulation!==undefined?{exactInteger:stellarPopulation.toString(),display:stellarPopulation.toLocaleString('es-ES')+' estrellas'}:{})});
  }
}
export function combineWinners(fragments:readonly {winners:Winners;resolved:Record<string,number>}[]):{winners:Winners;resolved:Record<string,number>}{
  const acc=accumulator();for(const f of fragments){for(const [id,value] of Object.entries(f.winners)){const def=DEFINITION_BY_ID.get(id);if(def)offer(acc,def,value);}
    for(const [id,n] of Object.entries(f.resolved))acc.resolved[id]=(acc.resolved[id]??0)+n;}
  return {winners:acc.winners,resolved:acc.resolved};
}
export function displayMilestone(c:MilestoneCandidate,def:MilestoneDefinition):string{return c.display??`${c.value.toLocaleString('es-ES',{maximumSignificantDigits:12})}${def.unit?' '+def.unit:''}`;}

export function requiresExtra(row:UniversalArchiveRow38Bis):boolean {
  return ((row.category==='planets'||row.category==='moons')&&typeof row.sortNumbers?.['mass']==='number'&&rowAction(row)!==undefined)
    ||(row.category==='stars'&&/pulsar|púlsar|magnetar|magnétar/i.test(row.cells['compactType']??''))
    ||(row.category==='extremes'&&/masa intermedia|negro intermedio|IMBH/i.test(row.cells['type']??''));
}
