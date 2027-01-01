import {describe,it,expect} from 'vitest';
import type {StellarPhysicalProperties} from '../../domain/stellar/stellar-physical-properties';
import type {StellarLifetimeProfile} from '../../domain/stellar/stellar-lifetime-profile';
import {StellarActivityProfile} from '../../domain/stellar/stellar-activity-profile';
import {StellarActivityRegime} from '../../domain/stellar/stellar-activity-regime';
import {referenceClosure418,referenceFacts418,activityFacts418,compactFacts418,terminal418} from './evolved-host-ct0-418';
import {stellarLightPresentationSTARVIS2R3} from '../system/system-scene-starvis2r3-contract';
const p={radiusSolar:2,luminositySolar:4,effectiveTemperatureKelvin:5772} as StellarPhysicalProperties;
const lifetime=(name:string,core?:string)=>({evolutionAssessment:{evolutionState:{name},whiteDwarfComposition:core?{name:core}:null}} as unknown as StellarLifetimeProfile);
const compact={massSolar:14.2912,activityRegime:'QUIESCENT' as const,thermalLuminositySolar:null,highEnergyLuminositySolar:null,accretionLuminositySolar:null,surfaceMagneticFieldTesla:null,rotationPeriodSeconds:null};
describe('41.8 · procedencia física CT-0',()=>{
  it('valida la relación radiativa de referencia sin resolver un estado evolucionado',()=>{
    expect(referenceClosure418(p)).toBe(0);
    expect(referenceClosure418({...p,luminositySolar:2})).toBe(1);
    expect(referenceClosure418({...p,radiusSolar:0})).toBe(null);
    expect(referenceFacts418(p,lifetime('GIANT')).some(f=>f.label==='Solución física actual'&&f.value.includes('no determinados'))).toBe(true);
    expect(referenceFacts418(p,lifetime('GIANT')).some(f=>f.label==='Origen de los cuerpos asociados'&&f.value.includes('no demuestra supervivencia'))).toBe(true);
  });
  it('separa enanas marrones, remanentes y composición de enana blanca',()=>{
    expect(terminal418('BROWN_DWARF')).toBe(false);
    expect(terminal418('WHITE_DWARF')).toBe(true);
    expect(terminal418('NEUTRON_STAR')).toBe(true);
    expect(referenceFacts418(p,lifetime('BROWN_DWARF')).some(f=>f.label==='Carácter subestelar')).toBe(true);
    const wd=referenceFacts418(p,lifetime('WHITE_DWARF','CARBON_OXYGEN_CORE'));
    expect(wd.find(f=>f.label==='Composición interna de la enana blanca')?.value).toBe('Núcleo de carbono y oxígeno');
    expect(wd.some(f=>f.value.includes('no implica desaparición'))).toBe(true);
  });
  it('distingue tasa cero de modelo no aplicable y de eventos concretos',()=>{
    const ordinary=new StellarActivityProfile(true,0,StellarActivityRegime.fromActivityIndex(0),0,1e20,1e21);
    const facts=activityFacts418(ordinary);
    expect(facts.find(f=>f.label==='Frecuencia media de fulguraciones')?.value).toBe('0 por día');
    expect(facts.some(f=>f.value.includes('no detecciones'))).toBe(true);
    expect(activityFacts418(new StellarActivityProfile(false,null,null,null,null,null))[0]?.value.includes('no aplicable')).toBe(true);
  });
  it('calcula el radio de Schwarzschild sin acreditar acreción o edad',()=>{
    const facts=compactFacts418('STELLAR_MASS_BLACK_HOLE',compact);
    const radius=facts.find(f=>f.label.startsWith('Radio de Schwarzschild'))?.value??'';
    expect(radius.startsWith('42,')).toBe(true);
    expect(facts.some(f=>f.value.includes('no acredita emisión física'))).toBe(true);
    expect(facts.find(f=>f.label==='Edad del remanente')?.value.startsWith('No determinada')).toBe(true);
    expect(compactFacts418('NEUTRON_STAR',compact).some(f=>f.label==='Radio material y compacidad')).toBe(true);
  });
  it('conserva el color canónico cálido de las enanas marrones y gigantes sin teñir una supergigante caliente',()=>{
    const color=(family:'BROWN_DWARF'|'RGB'|'AGB'|'SUPERGIANT',effectiveTemperatureKelvin:number)=>stellarLightPresentationSTARVIS2R3({family,colorHex:'#FFFFFF',effectiveTemperatureKelvin}).colorHex;
    for(const family of ['BROWN_DWARF','RGB','AGB'] as const){
      const hex=color(family,3500);expect(parseInt(hex.slice(1,3),16)>parseInt(hex.slice(5,7),16)).toBe(true);
    }
    expect(color('SUPERGIANT',12000)).toBe('#FFFFFF');
  });
});
