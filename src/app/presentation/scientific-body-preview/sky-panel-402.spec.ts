import {describe,expect,it} from 'vitest';
import {skyFrame402} from '../../simulation/astronomy/sky-geometry-402';
import {skyBodyDetails402,skyDistanceLabel402} from './sky-panel-402';
const frame=skyFrame402(0,0)!;
const profile={elevations:new Float64Array(360).fill(0),minimum:0,maximum:0,elevationAt:()=>0};
const body={id:'moon-1',name:'Luna confirmada',kind:'Luna',physicalDirection:{x:0,y:0,z:1},
 visualDirection:{x:-.5,y:0,z:.8660254037844386},distanceKm:384400,physicalRadiusRadians:.01,
 visualRadiusRadians:.05,horizonDirection:{x:0,y:0,z:1},horizonProfile:profile};
describe('GENESIS 40.2 · panel del estado geométrico local',()=>{
 it('separates physical and magnified direction, size, horizon and distance',()=>{
  const b=skyBodyDetails402(body,frame,6371000,0),get=(label:string)=>b.rows.find(row=>row.label===label)?.value;
  expect(b.name).toBe('Luna confirmada');expect(get('Azimut geográfico')).toBe('90°');
  expect(get('Elevación geométrica')).toBe('0°');expect(get('Elevación representada')).toBe('30°');
  expect(get('Distancia al centro')).toContain('km');expect(get('Diámetro angular de inspección')).toBeDefined();
  expect(get('Horizonte esférico estimado')).toContain('parcialmente');
  expect(get('Disco físico sobre el relieve (estimado)')).toBe('50 %');
 });
 it('does not fabricate missing radii or azimuths and uses adaptive units',()=>{
  const b=skyBodyDetails402({...body,physicalDirection:null,physicalRadiusRadians:null,distanceKm:null},frame,null,null);
  expect(b.rows.find(r=>r.label==='Diámetro angular de referencia')?.value).toBe('No resuelto');
  expect(b.rows.find(r=>r.label==='Distancia al centro')?.value).toBe('No resuelto');
  expect(skyDistanceLabel402(149597870.7)).toBe('1 UA');
  expect(skyDistanceLabel402(.5)).toBe('500 m');
 });
 it('reuses available direct contribution and removes the shadow when eclipsed',()=>{
  const a=skyBodyDetails402({...body,directGain01:.8},frame,6371000,0);
  expect(a.rows.find(r=>r.label==='Dirección de la sombra geométrica')?.value).toBe('270°');
  const b=skyBodyDetails402({...body,directGain01:0},frame,6371000,0);
  expect(b.rows.find(r=>r.label==='Dirección de la sombra geométrica')).toBeUndefined();
 });
});
