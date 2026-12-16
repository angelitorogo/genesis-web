import {describe,it,expect} from 'vitest';
import {softenRiverBasinHF5} from './surface-river-section-39-5-r4';

describe('39.5-R11-HF5 · suavizado de cuencas pequeñas/medianas',()=>{
 it('preserva el núcleo húmedo y el borde inmediato del cauce',()=>{
  const raw=10,carved=6,water=6.8;
  expect(softenRiverBasinHF5(raw,carved,water,.7,1,.4)).toBe(carved);
  expect(softenRiverBasinHF5(raw,carved,water,.98,1,.4)).toBe(carved);
 });
 it('reduce la incisión de la cuenca en un 60% o un 80% lejos del cauce',()=>{
  const raw=10,carved=6,water=6.8;
  expect(softenRiverBasinHF5(raw,carved,water,2.1,1,.4)).toBeCloseTo(8.4,6);
  expect(softenRiverBasinHF5(raw,carved,water,2.1,1,.2)).toBeCloseTo(9.2,6);
 });
 it('no actúa fuera de la banda válida ni altera terreno no excavado',()=>{
  expect(softenRiverBasinHF5(10,10,9,.2,1,.4)).toBe(10);
  expect(softenRiverBasinHF5(10,6,6.8,2.1,0,.4)).toBe(6);
  expect(softenRiverBasinHF5(10,6,6.8,2.1,1,1)).toBe(6);
 });
});
