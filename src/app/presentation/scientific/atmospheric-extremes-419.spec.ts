import {describe,it,expect} from 'vitest';
import {atmosphericFields419,magneticFields419,normalizedGases419} from './atmospheric-extremes-419';
import {multipleHalos419} from '../../simulation/astronomy/sky-multiple-halos-419';
import {atmosphericPhenomena4013,auroraProfile4013,auroraDisplay4013,refractionDisc419,type AtmospherePhenomena4013} from '../../simulation/astronomy/sky-phenomena-4013';
const column={pressure:101325,temperature:288,gravity:9.80665,gases:[{gas:'NITROGEN',moleFraction01:.79},{gas:'OXYGEN',moleFraction01:.21}]};
const env:AtmospherePhenomena4013={pressure:101325,temperature:270,molecular:true,column:1,oxygen:.2,nitrogen:.78,water:.01,cloud:.25,magnetic:{field:.7,wind:1},activity:.7,latitude:72,day:0,night:1,stellarElevation:.4,stellarTransmission:1,irradiance:1};
const source=(index:number,patch:Partial<Parameters<typeof multipleHalos419>[1][number]>={})=>({index,elevation:.4,weight:1,transmission:1,eligible:true,...patch});
describe('41.9 · columna, magnetosfera y óptica extrema CT-0',()=>{
 it('reutiliza columna molecular, P/g y presiones parciales sin modificar la fuente',()=>{
   const before=JSON.stringify(column),fields=atmosphericFields419(column);
   expect(fields.find(f=>f.label==='Altura de escala isotérmica')?.value).toContain('8,');
   expect(fields.find(f=>f.label==='Masa de columna atmosférica')?.value).toContain('kg/m²');
   expect(fields.find(f=>f.label==='Presiones parciales gaseosas')?.value).toContain('O₂');
   expect(fields.find(f=>f.label.startsWith('Profundidad óptica'))?.value).not.toContain('No determinada');
   expect(JSON.stringify(column)).toBe(before);
 });
 it('separa vacío, presión extrema, envolvente profunda e incertidumbre',()=>{
   expect(atmosphericFields419({...column,pressure:0})[0]?.value).toBe('Vacío');
   expect(atmosphericFields419({...column,pressure:0})[2]?.value).toBe('0 kg/m²');
   expect(atmosphericFields419({...column,pressure:1e6})[0]?.value).toBe('Presión extrema');
   expect(atmosphericFields419({...column,pressure:null})[2]?.value).toBe('No determinada');
   expect(atmosphericFields419({...column,deep:true})[2]?.value).toBe('No determinada');
   expect(atmosphericFields419({...column,conditional:true}).every(f=>f.note.startsWith('Escenario condicionado'))).toBe(true);
 });
 it('no inventa mezcla completa ni presión parcial si faltan especies',()=>{
   expect(normalizedGases419([{gas:'NITROGEN',moleFraction01:.2}])).toBeNull();
   expect(normalizedGases419([{gas:'NITROGEN',moleFraction01:.5},{gas:'NITROGEN',moleFraction01:.5}])).toBeNull();
   expect(atmosphericFields419({...column,gases:null})[4]?.value).toBe('No determinada');
 });
 it('no convierte índices magnéticos en magnitudes dimensionales',()=>{
   expect(magneticFields419({dynamoPotentialIndex01:.7,intrinsicMagneticFieldIndex01:.5,magnetosphericProtectionIndex01:.2})[3]?.value).toBe('No determinadas');
 });
 it('conserva el halo de una estrella, añade otros y descarta fuentes ocultas',()=>{
   expect(multipleHalos419(env,[source(0)])[0]?.gain).toBeCloseTo(atmosphericPhenomena4013(env).halo,12);
   const three=multipleHalos419(env,[source(0),source(1,{weight:.5}),source(2,{weight:.2})]);
   expect(three).toHaveLength(3);expect(three[0]!.gain).toBeGreaterThan(three[1]!.gain);expect(three[1]!.gain).toBeGreaterThan(three[2]!.gain);
   expect(multipleHalos419(env,[source(0,{transmission:0}),source(1,{elevation:-.5}),source(2,{eligible:false})])).toEqual([]);
   expect(multipleHalos419({...env,molecular:false},[source(0)])[0]?.gain).toBe(0);
 });
 it('permite emisión potencial de hidrógeno sin sintetizar oxígeno ni nitrógeno',()=>{
   const h={...env,oxygen:0,nitrogen:0,hydrogen:1};const body={identity:'H',radiusKm:6371,gravity:9.81,hydrogen:1};
   const profile=auroraProfile4013(h,body)!;expect(profile.spectrum).toEqual([0,0,1]);expect(auroraDisplay4013(h,profile,75)).toBeGreaterThan(0);
   expect(auroraProfile4013({...h,magnetic:null},body)).toBeNull();expect(auroraProfile4013({...h,pressure:0},body)).toBeNull();
   expect(auroraProfile4013({...h,hydrogen:0},{...body,hydrogen:0})).toBeNull();
 });
 it('diagnostica refracción diferencial dentro del dominio y no modifica eclipses',()=>{
   const low=refractionDisc419(.02,.004,101325,283,1)!;
   expect(low).toBeLessThan(1);expect(low).toBeGreaterThanOrEqual(.5);
   expect(refractionDisc419(.02,.004,0,283,1)).toBeNull();expect(refractionDisc419(.001,.004,101325,283,1)).toBeNull();
 });
});
