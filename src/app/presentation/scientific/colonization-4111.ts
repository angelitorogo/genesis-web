/** 41.11 — read-only diagnostics of already disclosed CT-0 records.
 * No generation, storage, discovery, geometry changes or human physiology assumptions. */
import { vida9DigestForRecord, type Vida9BiologyRecord } from '../../domain/life/vida9-biology-exploration';
import type { Vida8Colony, Vida8PopulationBand } from '../../domain/life/vida8-technological-colonization';
import type { Vida2WorldAssessment } from '../../simulation/life/life-plausibility-engine-vida2';
import { archiveColonyPopulationInterval38BisT7b, archiveColonialPopulation38BisT7, archiveColonialPopulationLabel38BisT7 } from '../genesis-archive/38-bis/genesis-universal-archive-colonial-population-38bis-t7';
import { diagnoseColonyOrigin38Bis } from '../genesis-archive/38-bis/genesis-universal-archive-38-bis-origin-diagnostics';
import { vida38InfrastructurePlansFromConfirmed386 } from '../infrastructure/vida38-infrastructure-plan-38-6';
import type { Vida9aFinding } from './vida9a-physical-biology-coherence';

export interface ColonialEnvironment4111 {
  readonly pressureBasis:'MODELED'|'VACUUM'|'UNKNOWN';
  readonly pressurePa:number|null; readonly temperatureK:number|null;
  readonly gravity:number|null; readonly persistentWater:boolean|null;
}
export interface ColonialField4111 { readonly label:string; readonly value:string; readonly note:string; }
const intervals:Readonly<Record<Vida8PopulationBand,readonly [number,number]>>={OUTPOST:[12,150],SETTLEMENT:[151,5000],CITY:[5001,120000],NETWORK:[120001,1500000]};
const expectedSupport:Readonly<Record<Vida8Colony['settlement']['habitatTechnology'],readonly string[]>>={
  SEALED_SURFACE:['PRESSURIZED_HULL','LIFE_SUPPORT','CLOSED_WATER_LOOP','RADIATION_SHELTER'],
  SUBSURFACE_VAULT:['PRESSURIZED_CAVERN','CLOSED_WATER_LOOP','WASTE_RECYCLING','THERMAL_CONTROL'],
  ENVIRONMENTAL_SHIELD:['ACTIVE_RADIATION_SHIELD','AIR_RECYCLING','TEMPERATURE_CONTROL','SEALED_PERIMETER'],
};
const isArray=(x:unknown):boolean=>Array.isArray(x);
const finite=(x:number|null|undefined):x is number=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
const format=(x:number)=>x>0&&x<.001?x.toExponential(2).replace('.',','):x.toLocaleString('es-ES',{maximumFractionDigits:3});
const factor=(v:string|undefined)=>v==='FAVORABLE'?'Favorable':v==='MARGINAL'?'Condicionado':v==='UNFAVORABLE'?'Desfavorable':'No determinado';
const field=(label:string,value:string,note:string):ColonialField4111=>Object.freeze({label,value,note});
const finding=(id:string,severity:Vida9aFinding['severity'],title:string,explanation:string):Vida9aFinding=>Object.freeze({id,severity,title,explanation});
export function colonyPopulationLabel4111(colony:Vida8Colony):string {
  const interval=archiveColonyPopulationInterval38BisT7b(colony);
  return interval?archiveColonialPopulationLabel38BisT7({minimum:interval[0],maximum:interval[1],midpoint:interval[0]+(interval[1]-interval[0])/2,colonyCount:1}):'No evaluable';
}
export function colonyEnvironment4111(colony:Vida8Colony,assessment?:Vida2WorldAssessment|null,environment?:ColonialEnvironment4111|null):readonly ColonialField4111[] {
  const route=assessment?.routes.find(x=>x.route==='SURFACE');
  const support=colony.settlement.supportSystems??[];
  const declared=(...codes:string[])=>codes.some(c=>support.includes(c))?'Contemplado':'No especificado';
  const p=environment?.pressureBasis==='VACUUM'?0:environment?.pressureBasis==='MODELED'&&finite(environment.pressurePa)?environment.pressurePa:null;
  const temp=environment?.temperatureK,g=environment?.gravity;
  const natural=route?.classification==='PLAUSIBLE'?'Plausible según VIDA.2':route?.classification==='NOT_PLAUSIBLE'?'No plausible según VIDA.2':route?'Indeterminada':'No evaluada';
  return Object.freeze([
    field('Habitabilidad exterior',natural,'Criterios simplificados de VIDA.2 para la superficie; no evalúan la fisiología de los colonos ni certifican una atmósfera respirable.'),
    field('Habitabilidad tecnológica','Condicionada','La existencia de una colonia no certifica que su ingeniería esté dimensionada para todos los riesgos.'),
    field('Presión exterior',p===null?'No determinada':p===0?'Vacío (modelo)':p<100?`${format(p)} Pa`:`${format(p/100000)} bar`,'Solo presión física disponible. No se convierte una atmósfera lunar candidata en presión real ni se deduce una presión interior.'),
    field('Temperatura exterior',finite(temp)?`${format(temp)} K`:'No determinada','Temperatura superficial de referencia, no temperatura dentro del hábitat. No establece una tolerancia fisiológica universal.'),
    field('Gravedad exterior',finite(g)?`${format(g)} m/s²`:'No determinada','No hay límites fisiológicos ni dimensionamiento estructural por linaje.'),
    field('Agua líquida superficial',environment?.persistentWater===true?'Presente en el modelo':environment?.persistentWater===false?'No persistente según el modelo':'No determinada','No equivale a agua potable ni a disponibilidad de reservas para la colonia.'),
    field('Protección ambiental exterior',factor(route?.factors.protection),'Factor de protección de VIDA.2, basado en el modelo físico de la ruta superficial. No equivale a blindaje radiativo ni a tolerancia de los colonos.'),
    field('Condiciones térmicas exteriores',factor(route?.factors.temperature),'Criterio térmico de VIDA.2, no límite fisiológico de una especie inteligente.'),
    field('Presurización',declared('PRESSURIZED_HULL','PRESSURIZED_CAVERN'),'Solo sistemas explícitos del registro VIDA.8. Un perímetro sellado no demuestra presión interior suficiente.'),
    field('Aislamiento y aire',declared('PRESSURIZED_HULL','PRESSURIZED_CAVERN','SEALED_PERIMETER','AIR_RECYCLING','LIFE_SUPPORT'),'El registro describe tecnología cualitativa; no composición respirable, caudales ni autonomía.'),
    field('Control térmico',declared('THERMAL_CONTROL','TEMPERATURE_CONTROL'),'No se deduce potencia térmica de la existencia de soporte vital genérico.'),
    field('Protección radiativa',declared('ACTIVE_RADIATION_SHIELD','RADIATION_SHELTER'),'Un recinto subterráneo puede proporcionar protección pasiva, pero no se conoce espesor, espectro ni dosis. No se certifica el blindaje.'),
    field('Reciclaje de agua',declared('CLOSED_WATER_LOOP'),'No se conoce el balance de reservas ni las pérdidas reales.'),
    field('Radiación ionizante exterior','No determinada','No se deriva dosis de la irradiación bolométrica, de la presión o de un índice de protección magnética.'),
    field('Autonomía energética','No determinada','No hay balance de producción, demanda ni reservas.'),
    field('Riesgos geológicos y emplazamiento','No evaluables','Las coordenadas de las infraestructuras son reconstrucciones visuales; no acreditan estabilidad del terreno, plataformas oceánicas o seguridad volcánica.'),
    field('Viabilidad integral','No certificada','Sin modelo de ingeniería, exposición ionizante, compatibilidad fisiológica y recursos no se acredita la supervivencia.'),
  ]);
}

/** No source reads: reuse the Archive preflight and retain historical attribution in its existing authorized consumer. */
export function colonization4111(record:Vida9BiologyRecord,assessment?:Vida2WorldAssessment|null,environment?:ColonialEnvironment4111|null) {
  const findings:Vida9aFinding[]=[];
  const add=(id:string,severity:Vida9aFinding['severity'],title:string,note:string)=>findings.push(finding(id,severity,title,note));
  const {digest,...payload}=record;
  if(vida9DigestForRecord(payload)!==digest || record.epoch!=='CT-0' || record.epochOffsetYears!==0 || record.historicalOriginEpochYears!==null || record.revealPolicy!=='FULL_SYSTEM_REVEAL_ON_CONFIRMED' || record.revision!=='VIDA.9/biology-exploration/v1'){
    add('RECORD','ERROR','Registro no verificable','La huella o el estado CT-0 no coinciden. No se intenta reparar ni proyectar sus infraestructuras.');
    return {status:'Revisión necesaria',findings,fields:[] as ColonialField4111[],colonies:[] as {fields:readonly ColonialField4111[]}[]};
  }
  const {ecosystem:e,intelligence:i,colonization:c}=record;
  // Historical records may be checksum-valid while lacking an optional projection.
  // Do not turn a missing array into an empty population or let a diagnostic break the fiche.
  if(!e||!i||!c||!e.identity||!i.identity||!c.identity||!isArray(e.species)||!isArray(e.habitatsOccupied)||!isArray(c.colonies)||
    (i.civilization&&(!isArray(i.civilization.technology)||!isArray(i.civilization.settlementPatterns)))||
    c.colonies.some(x=>!x||!x.origin||!x.settlement||!isArray(x.introducedOrganisms))){
    add('SHAPE','LIMITATION','Contrato histórico incompleto','No se evalúa el registro colonial si faltan las colecciones necesarias. No se inventan registros vacíos ni se altera la ficha existente.');
    return {status:'No evaluable',findings,fields:[] as ColonialField4111[],colonies:[] as {fields:readonly ColonialField4111[]}[]};
  }
  const civ=i.civilization,colonies=c.colonies;
  const same=(x:typeof e|typeof i|typeof c)=>x.bodyStorageKey===record.bodyStorageKey&&(['universeSeed','generatorVersionCode','kind','galaxyIndex','sectorKey','galacticObjectIndex','bodyIndex','moonIndex'] as const).every(k=>x.identity[k]===record.identity[k]);
  if(![e,i,c].every(same)||i.ecosystemDigest!==e.digest||c.ecosystemDigest!==e.digest||c.nativeCivilizationDigest!==i.digest){
    add('CHAIN','ERROR','Cadena colonial no reconciliada','La identidad o huellas de los registros VIDA.6–8 no coinciden.');
    return {status:'Revisión necesaria',findings,fields:[] as ColonialField4111[],colonies:[] as {fields:readonly ColonialField4111[]}[]};
  }
  if(record.nativeCivilizationPresent!==!!civ||i.civilizationPresent!==!!civ||c.nativeCivilizationPresent!==!!civ||record.colonialPopulationPresent!==(colonies.length>0)||c.colonialPopulationPresent!==(colonies.length>0)||(c.outcome==='COLONIZED')!==(colonies.length>0)||record.introducedLifePresent!==colonies.some(x=>x.introducedOrganisms.length>0)||record.introducedLifePresent!==c.introducedLifePresent)
    add('FLAGS','ERROR','Indicadores de colonización incoherentes','Los indicadores de civilización, población o vida introducida no coinciden con los registros.');
  if(civ){
    if(record.identity.kind!=='PLANET'||!record.nativeIntelligencePresent||!i.intelligencePresent||!record.nativeLifePresent||i.intelligentSpecies?.speciesId!==civ.founderSpeciesId||i.intelligentSpecies?.lineage!==civ.lineage||!e.species.some(s=>s.id===civ.founderSpeciesId))add('FOUNDER','ERROR','Fundador nativo incoherente','La civilización requiere especie inteligente del propio planeta y linaje correspondiente.');
    const orbital=civ.technology.includes('ORBITAL_CAPABILITY');
    if((civ.tier==='VERY_ADVANCED'&&!orbital)||(civ.tier!=='VERY_ADVANCED'&&orbital)||(civ.tier==='ADVANCED'&&(!civ.technology.includes('INDUSTRIAL_PRODUCTION')||!civ.technology.includes('SCIENTIFIC_INSTRUMENTS'))))add('TECH','ERROR','Capacidades tecnológicas no reconciliadas','No se concede capacidad orbital general a una civilización avanzada por una misión colonial.');
    const sites=civ.settlementPatterns;
    if(new Set(sites.map(s=>s.id)).size!==sites.length||sites.some(s=>!s.id||!e.habitatsOccupied.includes(s.habitat)||(civ.tier==='PRIMITIVE'&&(s.scale!=='SMALL'||s.builtForm==='MODULAR_CITY'||s.builtForm==='INTEGRATED_HABITAT'))))add('SITES','ERROR','Asentamientos nativos incoherentes','Identidades, escala o hábitats de VIDA.7 no coinciden con el ecosistema.');
  }
  const seen=new Set<string>(),settlements=new Set<string>(),origins=new Set<string>();
  const system=[record.identity.galaxyIndex,record.identity.sectorKey,record.identity.galacticObjectIndex].join('/');
  for(const [index,colony] of colonies.entries()){
    const s=colony.settlement,o=colony.origin,prefix=`COL${index+1}_`;
    if(!colony.id||seen.has(colony.id)||!s.id||settlements.has(s.id)||origins.has(o.sourceBodyStorageKey))add(prefix+'DUP','ERROR','Identidades coloniales duplicadas','VIDA.8 admite una colonia por origen y destino, con asentamiento identificado.');
    seen.add(colony.id);settlements.add(s.id);origins.add(o.sourceBodyStorageKey);
    const preflight=diagnoseColonyOrigin38Bis(o,record,null,new Set([system]));
    if(preflight!=='SOURCE_RECORD_UNAVAILABLE'||o.sourceBodyStorageKey===record.bodyStorageKey||(record.identity.kind==='PLANET'&&o.sourceIdentity.bodyIndex===record.identity.bodyIndex)||!['ADVANCED','VERY_ADVANCED'].includes(o.tier)||colony.provenance!=='TECHNOLOGICAL_COLONIZATION')add(prefix+'ORIGIN','ERROR','Referencia de origen incompatible','El origen debe ser un planeta distinto del mismo sistema, con referencia completa y nivel elegible. No se resuelve su identidad pública aquí.');
    const interval=archiveColonyPopulationInterval38BisT7b(colony),expected=intervals[s.populationBand];
    if(!interval||!expected||interval[0]!==expected[0]||interval[1]!==expected[1])add(prefix+'RANGE','ERROR','Intervalo de población no reconciliado','Se conserva el dato registrado; no se sustituye un intervalo presente pero incorrecto.');
    else if(s.colonialPopulationRange==null)add(prefix+'HISTORICAL','INFO','Intervalo histórico recuperado','Misma recuperación de banda que Archivo GENESIS, sin modificar el registro.');
    if(o.tier==='ADVANCED'&&(s.habitatTechnology==='ENVIRONMENTAL_SHIELD'||s.populationBand==='CITY'||s.populationBand==='NETWORK'))add(prefix+'TIER','ERROR','Hábitat o población fuera del nivel colonial','El contrato VIDA.8 actual reserva estas capacidades a niveles muy avanzados.');
    if(!expectedSupport[s.habitatTechnology]?.every(x=>s.supportSystems?.includes(x)))add(prefix+'SUPPORT','LIMITATION','Soporte vital incompleto o no especificado','No se certifica una capacidad que no consta en el registro; tampoco se inventan instalaciones.');
    if(new Set(colony.introducedOrganisms.map(x=>x.originSpeciesId)).size!==colony.introducedOrganisms.length||colony.introducedOrganisms.some(x=>!x.originSpeciesId||x.provenance!=='IMPORTED_FROM_ORIGIN'||(x.role==='CLOSED_LOOP_MICROBES'?x.containment!=='SEALED_BIOREACTOR':x.role!=='CONTROLLED_CULTIVATION'||x.containment!=='CLOSED_GROW_MODULE')))add(prefix+'BIOTA','ERROR','Biota introducida no reconciliada','Los organismos importados deben tener procedencia y confinamiento compatibles; no pasan a ser vida nativa.');
    const t=colony.terraform;
    if(t&&(o.tier!=='VERY_ADVANCED'||record.identity.kind!=='PLANET'||t.environmentChanged!==false||t.ecologicalReleaseAuthorized!==false||t.isFeasibilityOnly!==(t.stage==='FEASIBILITY')))add(prefix+'TERRAFORM','ERROR','Proyecto de terraformación incompatible','No se autoriza transformar el entorno físico ni liberar organismos en CT-0.');
  }
  const plans=vida38InfrastructurePlansFromConfirmed386(record);
  const native=plans.filter(x=>x.provenance==='VIDA7_NATIVE_SETTLEMENT'),colonial=plans.filter(x=>x.provenance==='VIDA8_COLONIAL_SETTLEMENT');
  if(native.length!==(civ?.settlementPatterns.length??0)||colonial.length!==colonies.length)add('INFRA','LIMITATION','Cobertura visual parcial','El plan de infraestructura autorizado filtra registros y tiene límites de representación. No se modifica la geometría ni se afirma que todas las estructuras estén renderizadas.');
  if(colonies.length)add('ENGINEERING','LIMITATION','Ingeniería colonial no certificada','La protección y el soporte vital son cualitativos; la procedencia completa requiere el verificador confirmado del Archivo.');
  const aggregate=seen.size===colonies.length&&origins.size===colonies.length&&settlements.size===colonies.length?archiveColonialPopulation38BisT7(colonies):null;
  const fields=[field('Asentamientos nativos',String(civ?.settlementPatterns.length??0),'Patrones de asentamiento del registro VIDA.7, no censo de edificios.'),field('Colonias tecnológicas',String(colonies.length),'Registros VIDA.8 independientes de la biosfera nativa.'),field('Población colonial agregada',colonies.length?archiveColonialPopulationLabel38BisT7(aggregate):'Sin colonias registradas','Intervalo agregado con el mismo resolvedor del Archivo; no recuento exacto. Los duplicados impiden certificar el agregado.'),field('Planes de infraestructura',`${native.length} nativos · ${colonial.length} coloniales`,'Proyección existente, sin certificar ubicación ni renderizado. Las instalaciones orbitales tienen contratos independientes.')];
  if(civ)fields.push(field('Capacidad orbital nativa',civ.technology.includes('ORBITAL_CAPABILITY')?'Registrada':'No registrada','Capacidad cualitativa de VIDA.7. Una colonia de nivel avanzado no acredita capacidad orbital general.'));
  return {status:findings.some(x=>x.severity==='ERROR')?'Revisión necesaria':findings.some(x=>x.severity==='LIMITATION')?'Coherencia condicionada':'Sin contradicciones directas detectadas',findings,fields,colonies:colonies.map(colony=>({fields:colonyEnvironment4111(colony,assessment,environment)}))};
}
