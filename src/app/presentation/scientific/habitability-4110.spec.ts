import {describe,it,expect} from 'vitest';
import {habitability4110} from './habitability-4110';
import {Vida9aPhysicalBiologyCoherence} from './vida9a-physical-biology-coherence';
import {Vida9BiologyExploration} from '../../simulation/life/vida9-biology-exploration';
import {vida9TestSources} from '../../simulation/life/vida9-test-fixture';
import {vida9DigestForRecord,type Vida9BiologyRecord} from '../../domain/life/vida9-biology-exploration';
import type {Vida2WorldAssessment} from '../../simulation/life/life-plausibility-engine-vida2';
const assessment:Vida2WorldAssessment={contract:'VIDA.2/plausibility/v2',classification:'PLAUSIBLE',selectedRoute:'SUBSURFACE',lifeGenerated:false,routes:[
  {route:'SURFACE',classification:'NOT_PLAUSIBLE',score:0,factors:{water:'UNKNOWN',temperature:'UNFAVORABLE',protection:'UNKNOWN',energy:'UNKNOWN'},explanation:'',provenance:''},
  {route:'SUBSURFACE',classification:'PLAUSIBLE',score:75,factors:{water:'MARGINAL',temperature:'MARGINAL',protection:'MARGINAL',energy:'FAVORABLE'},explanation:'',provenance:''}]};
const source=()=>{const s=vida9TestSources();return Vida9BiologyExploration.evaluate(s.ecosystem,s.intelligence,s.colonization);};
const audit=()=>Vida9aPhysicalBiologyCoherence.moon({kind:'MOON',nativeSubsurfaceHabitat:true,oceanState:'UNRESOLVED_IN_SIMULATED_MODEL',geochemistry:null,biology:{nativeLife:true,nativeIntelligence:false,nativeCivilization:false,introducedLife:false,colonialPopulation:false,speciesIds:[],relationCount:0,intelligenceSpeciesId:null,civilizationFounderSpeciesId:null,colonyCount:0}});
const seal=(r:Vida9BiologyRecord):Vida9BiologyRecord=>{const {digest:_,...payload}=r;return {...payload,digest:vida9DigestForRecord(payload)};};
const value=(report:ReturnType<typeof habitability4110>,label:string)=>report.fields.find(x=>x.label===label)?.value;
describe('41.10 — reconciliación biológica sin generación ni mutación',()=>{
  it('distingue superficie hostil, nicho condicionado y vida registrada (caso tipo Riakis)',()=>{
    const record=source(),before=JSON.stringify(record),p=habitability4110(assessment,record,audit(),record.digest);
    expect(value(p,'Plausibilidad superficial')).toBe('No plausible según el modelo');
    expect(value(p,'Plausibilidad subsuperficial')).toBe('Plausible según el modelo');
    expect(value(p,'Vida nativa')).toBe('Presente en el registro');
    expect(value(p,'Hábitat nativo')).toBe('Subsuelo protegido');
    expect(p.status).toBe('Coherencia condicionada');
    expect(p.findings.map(x=>x.id)).toContain('LUNAR_NATIVE_NICHE_UNRESOLVED');
    expect(p.findings.map(x=>x.id)).toContain('4110_CONDITIONAL');
    expect(JSON.stringify(record)).toBe(before);
    expect(habitability4110(assessment,record,audit(),record.digest)).toEqual(p);
  });
  it('no inventa vida ni ausencia de vida en sistemas compactos o registros pendientes',()=>{
    const record=source();
    for(const p of [habitability4110(null,null,null,null),habitability4110(null,record,audit(),record.digest,true)]){
      expect(value(p,'Plausibilidad biológica')).toBe('No evaluada');
      expect(value(p,'Vida nativa')).toBeUndefined();expect(p.findings.length).toBe(0);
    }
  });
  it('no mezcla la auditoría física con otro registro',()=>{
    const p=habitability4110(assessment,source(),audit(),'different');
    expect(p.findings.map(x=>x.id)).not.toContain('LUNAR_NATIVE_NICHE_UNRESOLVED');
    expect(p.findings.map(x=>x.id)).toContain('4110_PHYSICAL_SCOPE');
  });
  it('detecta huella y cadena alteradas sin reparar ni sobrescribir',()=>{
    const r=source();const invalid={...r,intelligence:{...r.intelligence,ecosystemDigest:'other'}};
    const p=habitability4110(assessment,invalid,null,null);
    expect(p.findings.map(x=>x.id)).toContain('4110_DIGEST');expect(p.findings.map(x=>x.id)).toContain('4110_CHAIN');
    expect(p.status).toBe('Revisión necesaria');
  });
  it('separa la vida introducida y colonización de la vida nativa',()=>{
    const r=source();const p=habitability4110(assessment,seal({...r,nativeLifePresent:false,introducedLifePresent:true,ecosystem:{...r.ecosystem,biospherePresent:false,habitat:null,regime:'STERILE',effectiveGroups:[],habitatsOccupied:[]},colonization:{...r.colonization,nativeLifePresent:false,introducedLifePresent:true}}),null,null);
    expect(value(p,'Vida nativa')).toBe('No generada en el registro');expect(value(p,'Hábitat nativo')).toBe('Sin biosfera nativa generada');expect(value(p,'Vida introducida')).toBe('Presente en el registro');
    expect(p.findings.map(x=>x.id)).not.toContain('4110_FLAGS');
  });
  it('detecta grupos fuera de los límites del refugio y referencias ecológicas huérfanas',()=>{
    const r=source();const changed=seal({...r,ecosystem:{...r.ecosystem,effectiveGroups:['MICROORGANISMS','FUNGI','PLANTS_TREES'],relations:[{sourceSpeciesId:'a',targetSpeciesId:'b',kind:'CONSUMES',intensity01:.5}]}});
    const p=habitability4110(assessment,changed,null,null);
    expect(p.findings.map(x=>x.id)).toContain('4110_COMPLEXITY');expect(p.findings.map(x=>x.id)).toContain('4110_REFERENCES');
  });
});
