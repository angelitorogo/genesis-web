/** 41.10: read-only projection of existing CT-0 biology and physical assessment.
 * Never used as an input to VIDA generation, persistence or catalog indexing. */
import { vida9DigestForRecord, type Vida9BiologyRecord } from '../../domain/life/vida9-biology-exploration';
import { VIDA4_GROUPS } from '../../domain/life/procedural-ecology-vida4';
import type { Vida2WorldAssessment, Vida2Verdict, Vida2Support } from '../../simulation/life/life-plausibility-engine-vida2';
import type { Vida9aAuditResult, Vida9aFinding } from './vida9a-physical-biology-coherence';

export interface HabitabilityField4110 { readonly label:string; readonly value:string; readonly note:string; }
const verdict = (v:Vida2Verdict|undefined):string => v === 'PLAUSIBLE' ? 'Plausible según el modelo' :
  v === 'NOT_PLAUSIBLE' ? 'No plausible según el modelo' : v === 'INDETERMINATE' ? 'Indeterminada' : 'No evaluada';
const support = (v:Vida2Support):string => ({FAVORABLE:'Favorable',MARGINAL:'Condicional',UNFAVORABLE:'Desfavorable',UNKNOWN:'Desconocido'})[v];
const yesNo = (v:boolean):string => v?'Presente en el registro':'No generada en el registro';
const habitatLabel = (h:Vida9BiologyRecord['ecosystem']['habitat']):string => h==='SUBSURFACE'?'Subsuelo protegido':h==='SURFACE_PROTECTED_SEEP'?'Filtración superficial protegida':h==='SURFACE_OPEN'?'Superficie abierta':'No asignado';
const sameIdentity=(a:Vida9BiologyRecord['identity'],b:Vida9BiologyRecord['identity']):boolean =>
  a.universeSeed===b.universeSeed && a.generatorVersionCode===b.generatorVersionCode && a.kind===b.kind && a.galaxyIndex===b.galaxyIndex && a.sectorKey===b.sectorKey && a.galacticObjectIndex===b.galacticObjectIndex && a.bodyIndex===b.bodyIndex && a.moonIndex===b.moonIndex;

export function habitability4110(assessment:Vida2WorldAssessment|null|undefined, record:Vida9BiologyRecord|null|undefined,
  physicalAudit:Vida9aAuditResult|null|undefined, auditedDigest:string|null|undefined, pending=false) {
  const fields:HabitabilityField4110[]=[];
  const findings:Vida9aFinding[]=[];
  const field=(label:string,value:string,note:string)=>fields.push(Object.freeze({label,value,note}));
  const finding=(id:string,severity:Vida9aFinding['severity'],title:string,explanation:string)=>findings.push(Object.freeze({id,severity,title,explanation}));
  field('Plausibilidad biológica',verdict(assessment?.classification),'Evaluación procedimental de agua, temperatura, protección y energía. No es una probabilidad de aparición de vida ni una certificación de habitabilidad humana.');
  for(const [route,label] of [['SURFACE','Plausibilidad superficial'],['SUBSURFACE','Plausibilidad subsuperficial']] as const){
    const r=assessment?.routes.find(x=>x.route===route);
    field(label,verdict(r?.classification),r?`Agua: ${support(r.factors.water)}. Temperatura: ${support(r.factors.temperature)}. Protección: ${support(r.factors.protection)}. Energía: ${support(r.factors.energy)}. ${r.surfaceMicrohabitatKind==='PROTECTED_SEEP'?'Nicho protegido, no superficie abierta. ':''}El soporte de energía no demuestra metabolismo ni nutrientes disponibles.`:'No existe una evaluación independiente para esta ruta.');
  }
  if(pending || !record){
    field('Estado biológico',pending?'Verificando registro':'No evaluable con el registro disponible','La ausencia de un registro accesible no demuestra ausencia de vida, especies ni colonias.');
    return Object.freeze({fields:Object.freeze(fields),findings:Object.freeze(findings),status:'No evaluable'});
  }
  const {ecosystem:e,intelligence:i,colonization:c}=record;
  field('Vida nativa',yesNo(record.nativeLifePresent),'Estado biológico del registro CT-0, independiente de los índices comparativos de habitabilidad.');
  field('Hábitat nativo',record.nativeLifePresent?habitatLabel(e.habitat):'Sin biosfera nativa generada','El hábitat se toma del ecosistema registrado; una temperatura superficial no determina la temperatura de un refugio interior.');
  field('Vida introducida',yesNo(record.introducedLifePresent),'La vida introducida no demuestra habitabilidad nativa.');
  field('Colonización tecnológica',record.colonialPopulationPresent?'Presente en el registro':'No generada en el registro','La protección tecnológica no equivale a una biosfera nativa ni a una atmósfera respirable.');
  const {digest,...payload}=record;
  if(vida9DigestForRecord(payload)!==digest)finding('4110_DIGEST','ERROR','Huella del registro no coincidente','El contenido no coincide con su huella biológica. No se corrige ni se sobrescribe el registro.');
  if([e,i,c].some(x=>x.bodyStorageKey!==record.bodyStorageKey || !sameIdentity(x.identity,record.identity)) || i.ecosystemDigest!==e.digest || c.ecosystemDigest!==e.digest || c.nativeCivilizationDigest!==i.digest)
    finding('4110_CHAIN','ERROR','Cadena biológica no reconciliada','Las identidades o las huellas de ecosistema, inteligencia y colonización no coinciden.');
  if(record.nativeLifePresent!==e.biospherePresent || record.nativeLifePresent!==c.nativeLifePresent || record.nativeIntelligencePresent!==i.intelligencePresent || record.nativeIntelligencePresent!==c.nativeIntelligencePresent || record.nativeCivilizationPresent!==i.civilizationPresent || record.nativeCivilizationPresent!==c.nativeCivilizationPresent || record.introducedLifePresent!==c.introducedLifePresent || record.colonialPopulationPresent!==c.colonialPopulationPresent || record.colonialPopulationPresent!==(c.colonies.length>0))
    finding('4110_FLAGS','ERROR','Estados biológicos no coincidentes','Los indicadores del registro y sus contratos de origen difieren.');
  const ids=new Set(e.species.map(s=>s.id));
  if(ids.size!==e.species.length || e.relations.some(r=>!ids.has(r.sourceSpeciesId)||!ids.has(r.targetSpeciesId)))
    finding('4110_REFERENCES','ERROR','Identidades o relaciones ecológicas incoherentes','Se detectan especies duplicadas o relaciones con especies ajenas al registro.');
  if(e.effectiveGroups.some((g,n)=>g!==VIDA4_GROUPS[n]) || (e.habitat==='SUBSURFACE'&&e.effectiveGroups.length>2) || (e.habitat==='SURFACE_PROTECTED_SEEP'&&e.effectiveGroups.length>1) || e.species.some(s=>!e.effectiveGroups.includes(s.group)))
    finding('4110_COMPLEXITY','ERROR','Complejidad fuera del contrato de hábitat','Los grupos registrados no respetan la jerarquía o el límite del nicho de VIDA.6.');
  if(e.species.some(s=>(s.habitat==='AQUIFER'||s.habitat==='SUBSURFACE_CAVERN'||s.habitat==='PROTECTED_SEEP')&&s.nutrition==='PHOTOSYNTHETIC'))
    finding('4110_PHOTOSYNTHESIS','ERROR','Fotosíntesis en nicho protegido','El contrato de generación de estos nichos solo contempla quimiosíntesis y descomposición; no se presupone luz interior.');
  if(record.nativeIntelligencePresent&&(!i.intelligentSpecies||!ids.has(i.intelligentSpecies.speciesId)) || record.nativeCivilizationPresent&&(!record.nativeIntelligencePresent||!i.civilization||i.civilization.founderSpeciesId!==i.intelligentSpecies?.speciesId))
    finding('4110_FOUNDER','ERROR','Fundador o inteligencia no reconciliados','La civilización debe referenciar la especie inteligente del propio ecosistema.');
  if(record.nativeLifePresent){
    const route=e.habitat==='SUBSURFACE'?'SUBSURFACE':e.habitat?'SURFACE':null;
    const r=assessment?.routes.find(x=>x.route===route);
    if(!r || r.classification!=='PLAUSIBLE')finding('4110_NICHE_SCOPE','LIMITATION','Nicho registrado y evaluación física diferenciados','La evaluación disponible no certifica el nicho de la biosfera. Se conserva el registro y no se modifica la generación.');
    else if(Object.values(r.factors).some(f=>f==='MARGINAL'||f==='UNKNOWN'))finding('4110_CONDITIONAL','LIMITATION','Nicho biológico condicionado','La plausibilidad utiliza indicadores condicionales. No acredita por sí sola solvente, energía metabólica, nutrientes ni habitabilidad abierta.');
  }
  if(physicalAudit && auditedDigest===digest && physicalAudit.kind===record.identity.kind) {
    for(const f of physicalAudit.findings)findings.push(f);
  } else finding('4110_PHYSICAL_SCOPE','LIMITATION','Auditoría física no vinculada al registro','No se dispone de una auditoría física correspondiente a esta misma huella biológica. No se reutiliza el diagnóstico de otro registro.');
  const status=findings.some(f=>f.severity==='ERROR')?'Revisión necesaria':findings.some(f=>f.severity==='LIMITATION')?'Coherencia condicionada':'Sin contradicciones directas detectadas';
  return Object.freeze({fields:Object.freeze(fields),findings:Object.freeze(findings),status});
}
