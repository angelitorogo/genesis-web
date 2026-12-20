import {describe,expect,it} from 'vitest';
import {surfaceLightSummaryHF4,surfacePressureLabelHF4,surfaceHostRowsHF4} from './surface-readable-hf4';
const rows=Object.entries({
  'Luz directa original (ganancia)':'100.00 %','Luz directa restante (ganancia)':'65.00 %','Reducción por ocultaciones':'35.00 %',
  'Luz reflejada visual efectiva':'2.50 %','Estrellas con luz directa':'1','Estrellas eclipsadas (óptica)':'1',
  'star-a · estado':'Parcial','star-a · luz restante':'65.00 %','star-a · elevación / color':'41.07° · #FFBB83',
  'star-a · ocultadores':'moon-private, star-b, missing-internal-id','star-a · opacidad del halo antes de composición':'46.76 %',
  'star-b · estado':'Sin eclipse','star-b · luz restante':'0.00 %','star-b · elevación / color':'-35.60° · #FFFFFF','star-b · disco visual sobre relieve':'0.00 %',
  'Reloj astronómico':'Ciclo visual · En pausa','Luces coloniales HF10 (intensidad relativa)':'No disponible',
}).map(([label,value])=>({label,value}));
const sources=[{sourceStarId:'star-a',weight01:.7},{sourceStarId:'star-b',weight01:.3}];
const names=[{id:'star-a',label:'Aaedion A'},{id:'star-b',label:'Aaedion B'},{id:'moon-private',label:'Luna de prueba'}];
describe('GENESIS 40.1-HF4 · presentación del cielo y presión',()=>{
  it('uses adaptive pressure units, preserving zero and small positive values',()=>{
    expect(surfacePressureLabelHF4(290159.06701913354)).toBe('2,90 bar');
    expect(surfacePressureLabelHF4(101325)).toBe('1,01 bar');
    expect(surfacePressureLabelHF4(8500)).toBe('8,5 kPa');
    expect(surfacePressureLabelHF4(12000000)).toBe('12 MPa');
    expect(surfacePressureLabelHF4(50)).toBe('50 Pa');
    expect(surfacePressureLabelHF4(.00001)).toBe('1,00e-5 Pa');
    expect(surfacePressureLabelHF4(0)).toBe('0 Pa');
    for(const invalid of [null,undefined,NaN,Infinity,-1])expect(surfacePressureLabelHF4(invalid)).toBe('No disponible');
  });
  it('selects only the six global rows and resolved names, never internal diagnostic details',()=>{
    const result=surfaceLightSummaryHF4(rows,sources,names,'DAY');
    expect(result.rows.map(r=>r.label)).toEqual(['Estado del cielo','Luz directa disponible','Reducción por ocultaciones','Luz reflejada estimada','Estrellas con luz directa','Estrellas eclipsadas']);
    expect(result.rows.map(r=>r.value)).toEqual(['Día','65 %','35 %','2,5 %','1','1']);
    expect(result.stars.map(s=>s.name)).toEqual(['Aaedion A']);
    const star=result.stars[0]!;
    expect(star.state).toBe('Parcial');expect(star.color).toBe('#FFBB83');
    expect(star.rows).toEqual([{label:'Elevación',value:'41,07°'},{label:'Luz directa restante',value:'65 %'},{label:'Ocultadores',value:'Luna de prueba, Aaedion B, Cuerpo ocultador sin identificar'}]);
    const displayed=JSON.stringify({rows:result.rows,stars:result.stars.map(({id,...rest})=>rest)});
    expect(displayed).not.toMatch(/HF10|ganancia|opacidad|Reloj astronómico|missing-internal-id|star-a|moon-private/);
    expect(rows.some(r=>r.label.includes('opacidad'))).toBe(true);
  });
  it('preserves relevant eclipsed stars and does not invent a name or state',()=>{
    const eclipsed=rows.map(r=>r.label==='star-b · estado'?{...r,value:'Total'}:r);
    expect(surfaceLightSummaryHF4(eclipsed,sources,[],'NIGHT').stars.map(s=>[s.name,s.state])).toEqual([['Estrella 1','Parcial'],['Estrella 2','Total']]);
    expect(surfaceLightSummaryHF4(rows,sources.map(s=>({...s,physicallyResolved:false})),names,'DAY').rows[0]?.value).toBe('No resuelto');
    expect(surfaceLightSummaryHF4([],sources,names,'DAY')).toEqual({rows:[],stars:[]});
    expect(surfaceLightSummaryHF4(rows,sources,names,'SUNRISE',true).rows[0]?.value).toBe('Estrella próxima al horizonte');
    expect(surfaceLightSummaryHF4(rows,sources,names,'SUNRISE',false,-1).rows[0]?.value).toBe('Atardecer');
  });
  it('keeps only useful physical data in the host panel',()=>{
    expect(surfaceHostRowsHF4([{label:'Luna colonizada',value:'Luna A'},{label:'Magnificación efectiva',value:'×5'},{label:'Elevación',value:'42°'}])).toEqual([{label:'Luna',value:'Luna A'},{label:'Elevación',value:'42°'}]);
  });
});
