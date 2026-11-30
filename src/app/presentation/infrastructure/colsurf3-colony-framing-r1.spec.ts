import {describe,it,expect} from 'vitest';
import {
  colsurf3RecommendedInspectionFootprintR1,
  colsurf3RecommendedInspectionZoomR1,
} from './colsurf3-colony-framing-r1';

describe('GENESIS COLSURF.3R1 · encuadre inicial colonial real',()=>{
  it('acerca más los puestos avanzados pequeños que las ciudades grandes',()=>{
    const outpost=colsurf3RecommendedInspectionZoomR1('Puesto avanzado',.08,.9);
    const city=colsurf3RecommendedInspectionZoomR1('Ciudad',.28,.9);
    expect(outpost).toBeLessThan(city);
    expect(outpost).toBeGreaterThanOrEqual(.34);
  });
  it('la vista panorámica usa un radio local mayor que la vista de colonia',()=>{
    const colony=colsurf3RecommendedInspectionFootprintR1(1.2,.11,false);
    const panorama=colsurf3RecommendedInspectionFootprintR1(1.2,.11,true);
    expect(panorama).toBeGreaterThan(colony);
    expect(colony).toBeGreaterThanOrEqual(1.2*.38);
    expect(panorama).toBeLessThanOrEqual(1.2*.96);
  });
  it('mantiene límites estables si faltan dimensiones válidas',()=>{
    expect(colsurf3RecommendedInspectionZoomR1('Asentamiento',NaN,1)).toBe(.56);
    expect(colsurf3RecommendedInspectionFootprintR1(0,.2,false)).toBe(0);
  });
});
