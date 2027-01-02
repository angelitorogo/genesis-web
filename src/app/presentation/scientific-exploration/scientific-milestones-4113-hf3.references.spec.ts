import {describe,it,expect} from 'vitest';
import {DEFINITION_BY_ID,MILESTONE_DEFINITIONS,type MilestoneCandidate} from './scientific-milestones-4113-hf1.model';
import {milestoneDisplayHF2} from './scientific-milestones-4113-hf2.display';
import {milestoneComparisonHF3} from './scientific-milestones-4113-hf3.references';
function view(id:string,value:number,display?:string){
  const def=DEFINITION_BY_ID.get(id)!;
  const candidate:MilestoneCandidate=Object.freeze({definitionId:id,ownerId:'x',galaxyIndex:'0',title:'Mundo',value,action:{label:'Abrir',route:['/galaxies','0']},display});
  const before=JSON.stringify(candidate),result=milestoneDisplayHF2(candidate,def);
  expect(JSON.stringify(candidate)).toBe(before);
  return {...result,note:milestoneComparisonHF3(def,candidate,result.fullValue)};
}
describe('41.13-HF3 · unidades y referencias astronómicas de los hitos',()=>{
  it('convierte todas las edades a millones de años sin modificar el dato persistido',()=>{
    for(const id of ['galaxies:age:max','stars:age:min','clusters:age:max']){
      const r=view(id,4.6,'4,6 Ga');expect(r.value).toBe('4600 Ma');expect(r.fullValue).toBe('4600 Ma');expect(r.note).toContain('millones de años');
    }
  });
  it('convierte temperaturas positivas, negativas y cero a grados Celsius',()=>{
    expect(view('stars:temperature:max',5772).value).toBe('5498,85 °C');
    expect(view('planets:temperature:min',40.82).value).toBe('-232,33 °C');
    expect(view('moons:temperature:min',273.15,'273,15 K').value).toBe('0 °C');
    expect(view('nebulae:temperature:max',10000).value).toBe('9726,85 °C');
  });
  it('explica las unidades solares, terrestres y las referencias de cada familia',()=>{
    const samples=[['galaxies:metallicity:max','Z☉ = metalicidad solar','Vía Láctea'],['galaxies:mass:max','M☉ = masa del Sol','Vía Láctea'],['stars:radius:max','R☉ = radio del Sol','Sol: 1 R☉'],['stars:luminosity:max','L☉ = luminosidad del Sol','Sol: 1 L☉'],['planets:mass:max','M⊕ = masa de la Tierra','Tierra: 1 M⊕'],['moons:radius:max','R⊕ = radio medio de la Tierra','Luna terrestre'],['planets:gravity:max','g⊕ = gravedad terrestre','Tierra: 1 g⊕'],['planets:orbit:max','UA = unidad astronómica','Tierra: 1 UA']];
    for(const [id,unit,ref] of samples){const r=view(id!,1);expect(r.note).toContain(unit!);expect(r.note).toContain(ref!);}
  });
  it('ofrece una aclaración en todos los criterios, incluso si no existe ganador',()=>{
    for(const def of MILESTONE_DEFINITIONS){
      const r=view(def.id,123.45);expect(r.note).toContain('Valor del récord: '+r.fullValue);expect(r.note).toContain('Referencia real:');
      expect(r.note).not.toContain('No se dispone de una referencia astronómica directamente comparable.');
      expect(r.note).not.toMatch(/CT-0|VIDA\.9|IndexedDB|\bmodelo\b|\bpublicad[oa]s?\b/i);
      expect(milestoneComparisonHF3(def,null,'No determinado')).toContain('Valor del récord: no determinado.');
      if(def.unit==='Ga'||def.unit==='K'){expect(r.value.endsWith(def.unit==='Ga'?' Ma':' °C')).toBe(true);expect(r.fullValue.endsWith(def.unit==='Ga'?' Ma':' °C')).toBe(true);}
    }
  });
  it('no equipara índices hipotéticos, censos parciales o poblaciones coloniales a medidas observadas',()=>{
    expect(view('moons:subsurface-ocean:max',80).note).toContain('no existe un porcentaje de potencial equivalente');
    expect(view('galaxies:count-planets:max',100).note).toContain('no es un recuento de planetas confirmados');
    expect(view('colonies:population:max',100).note).toContain('no hay población colonial comparable');
  });
});
