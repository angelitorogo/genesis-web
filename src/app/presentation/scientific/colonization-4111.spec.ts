import {describe,it,expect} from 'vitest';
import {colonization4111,colonyEnvironment4111,colonyPopulationLabel4111} from './colonization-4111';
import {vida9TestSources} from '../../simulation/life/vida9-test-fixture';
import {Vida9BiologyExploration} from '../../simulation/life/vida9-biology-exploration';
import {vida9DigestForRecord,type Vida9BiologyRecord} from '../../domain/life/vida9-biology-exploration';
import type {Vida8Colony} from '../../domain/life/vida8-technological-colonization';
import type {Vida2WorldAssessment} from '../../simulation/life/life-plausibility-engine-vida2';
import {vida38InfrastructurePlansFromConfirmed386} from '../infrastructure/vida38-infrastructure-plan-38-6';
const source=vida9TestSources();
const colony:Vida8Colony={id:'colony',origin:{civilizationDigest:'origin-civ',sourceEcosystemDigest:'origin-eco',sourceBodyStorageKey:'origin-key',sourceIdentity:{...source.ecosystem.identity,kind:'PLANET',bodyIndex:'0',moonIndex:null},founderSpeciesId:'founder',lineage:'REPTILIAN',tier:'ADVANCED'},settlement:{id:'settlement',habitatTechnology:'SEALED_SURFACE',function:'RESEARCH',populationBand:'OUTPOST',colonialPopulationRange:[12,150],supportSystems:['PRESSURIZED_HULL','LIFE_SUPPORT','CLOSED_WATER_LOOP','RADIATION_SHELTER']},introducedOrganisms:[{originSpeciesId:'microbe',provenance:'IMPORTED_FROM_ORIGIN',role:'CLOSED_LOOP_MICROBES',containment:'SEALED_BIOREACTOR'}],terraform:null,provenance:'TECHNOLOGICAL_COLONIZATION'};
const record=(colonies:readonly Vida8Colony[]=[colony])=>Vida9BiologyExploration.evaluate(source.ecosystem,source.intelligence,{...source.colonization,colonies,outcome:colonies.length?'COLONIZED':'NOT_SELECTED',colonialPopulationPresent:colonies.length>0,introducedLifePresent:colonies.some(c=>c.introducedOrganisms.length>0)});
const reseal=(r:Vida9BiologyRecord)=>{const {digest:_,...payload}=r;return {...payload,digest:vida9DigestForRecord(payload)};};
const assessment:Vida2WorldAssessment={contract:'VIDA.2/plausibility/v2',classification:'NOT_PLAUSIBLE',selectedRoute:null,lifeGenerated:false,routes:[{route:'SURFACE',classification:'NOT_PLAUSIBLE',score:0,factors:{water:'UNKNOWN',temperature:'UNFAVORABLE',protection:'UNFAVORABLE',energy:'UNKNOWN'},explanation:'',provenance:''}]};
const value=(fields:readonly {label:string;value:string}[],label:string)=>fields.find(f=>f.label===label)?.value;
const ids=(r:ReturnType<typeof colonization4111>)=>r.findings.map(f=>f.id);
describe('41.11 — auditoría colonial CT-0 no destructiva',()=>{
  it('conserva huella, población, procedencia e infraestructura de una colonia',()=>{
    const r=record(),before=JSON.stringify(r),plans=vida38InfrastructurePlansFromConfirmed386(r);
    const report=colonization4111(r,assessment,{pressureBasis:'VACUUM',pressurePa:0,temperatureK:80,gravity:1.6,persistentWater:false});
    expect(report.status).toBe('Coherencia condicionada');
    expect(report.findings.some(f=>f.severity==='ERROR')).toBe(false);
    expect(value(report.fields,'Población colonial agregada')).toBe('12–150');
    const fields=report.colonies[0]!.fields;
    expect(value(fields,'Presión exterior')).toBe('Vacío (modelo)');
    expect(value(fields,'Presurización')).toBe('Contemplado');
    expect(value(fields,'Control térmico')).toBe('No especificado');
    expect(value(fields,'Viabilidad integral')).toBe('No certificada');
    expect(JSON.stringify(r)).toBe(before);
    expect(vida38InfrastructurePlansFromConfirmed386(r)).toEqual(plans);
  });
  it('no convierte escenarios atmosféricos lunares en presiones físicas',()=>{
    const fields=colonyEnvironment4111(colony,null,{pressureBasis:'UNKNOWN',pressurePa:100000,temperatureK:null,gravity:null,persistentWater:null});
    expect(value(fields,'Presión exterior')).toBe('No determinada');
    expect(value(fields,'Habitabilidad exterior')).toBe('No evaluada');
    expect(value(fields,'Agua líquida superficial')).toBe('No determinada');
  });
  it('reutiliza intervalos históricos del Archivo y no repara valores corruptos',()=>{
    const legacy:Vida8Colony=JSON.parse(JSON.stringify(colony));
    Reflect.deleteProperty(legacy.settlement,'colonialPopulationRange');
    expect(colonyPopulationLabel4111(legacy)).toBe('12–150');
    expect(ids(colonization4111(record([legacy])))).toContain('COL1_HISTORICAL');
    const bad:Vida8Colony={...colony,settlement:{...colony.settlement,colonialPopulationRange:[-1,150]}};
    expect(colonyPopulationLabel4111(bad)).toBe('No evaluable');
    expect(ids(colonization4111(record([bad])))).toContain('COL1_RANGE');
  });
  it('detecta niveles, procedencia, duplicados y confinamiento incompatibles',()=>{
    const bad:Vida8Colony={...colony,origin:{...colony.origin,sourceIdentity:{...colony.origin.sourceIdentity,sectorKey:'foreign'}},settlement:{...colony.settlement,habitatTechnology:'ENVIRONMENTAL_SHIELD'},introducedOrganisms:[{...colony.introducedOrganisms[0]!,containment:'CLOSED_GROW_MODULE'}]};
    const report=colonization4111(record([bad,bad]));
    for(const id of ['COL1_ORIGIN','COL1_TIER','COL1_BIOTA','COL2_DUP'])expect(ids(report)).toContain(id);
    expect(report.status).toBe('Revisión necesaria');
  });
  it('no acepta terraformación lunar ni modifica el entorno',()=>{
    const r=record([{...colony,terraform:{stage:'PILOT_CLOSED',goals:['WATER_RECYCLING'],environmentChanged:false,isFeasibilityOnly:false,ecologicalReleaseAuthorized:false}}]);
    expect(ids(colonization4111(r))).toContain('COL1_TERRAFORM');
  });
  it('no proyecta registros con huella alterada o cadenas discordantes',()=>{
    const r=record();expect(colonization4111({...r,digest:'INVALID'}).colonies).toEqual([]);
    expect(ids(colonization4111(reseal({...r,intelligence:{...r.intelligence,ecosystemDigest:'other'}})))).toContain('CHAIN');
  });
  it('no rompe fichas con una colección histórica incompleta',()=>{
    const r:Vida9BiologyRecord=JSON.parse(JSON.stringify(record()));
    Reflect.deleteProperty(r.colonization.colonies[0]!,'introducedOrganisms');
    const report=colonization4111(reseal(r));
    expect(report.status).toBe('No evaluable');expect(ids(report)).toContain('SHAPE');
  });
  it('no confunde ausencia de colonias con población nativa',()=>{
    const r=record([]),report=colonization4111(r);
    expect(report.status).toBe('Sin contradicciones directas detectadas');
    expect(report.colonies).toEqual([]);expect(r.nativeLifePresent).toBe(true);
  });
});
