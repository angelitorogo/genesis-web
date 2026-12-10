import {describe,it,expect} from 'vitest';
import {orbitalAtmosphereHF1j,orbitalOpticalBlendsHF1j,orbitalTransmissionHF1b} from './surface-orbital-light-39';

describe('GENESIS 39.4-HF1l — atmospheric veil at twilight and night',()=>{
 it('preserves daylight and vacuum, strengthens twilight and night extinction without exceeding daylight',()=>{
  for(const density of [0,.15,.4,.8,1])for(const elevation of [0,.13,.35,.7,1])for(const hull of [false,true]){
   const day=orbitalAtmosphereHF1j(density,elevation,0,.4,hull);
   expect(day.transmission).toBe(orbitalTransmissionHF1b(density,elevation));
   expect(day.airlightScale).toBeCloseTo(1-day.transmission,12);
   for(const n of [.1,.25,.5,.75,1]){
    const h=orbitalOpticalBlendsHF1j(n).atmosphericHazeBlend;
    const v=orbitalAtmosphereHF1j(density,elevation,n,.4,hull);
    expect(v.transmission).toBeCloseTo(orbitalTransmissionHF1b(density*(1-.16*h),elevation),12);
    if(density===0)expect(v).toEqual({transmission:1,airlightScale:0});
    else{
     expect(v.transmission).toBeGreaterThan(day.transmission);
     expect(v.transmission).toBeLessThan(orbitalTransmissionHF1b(density*(1-.35*h),elevation));
     expect(v.transmission).toBeLessThan(orbitalTransmissionHF1b(density*(1-.65*h),elevation));
    }
   }
  }
 });
 it('keeps the added sky radiance bounded and attenuates contrast more near the horizon',()=>{
  for(const sky of [0,.001,.02,.1,.4,1,4,50])for(const hull of [false,true]){
   const near=orbitalAtmosphereHF1j(1,0,1,sky,hull),high=orbitalAtmosphereHF1j(1,1,1,sky,hull);
   expect(near.transmission).toBeLessThan(high.transmission);
   expect(near.airlightScale*sky).toBeLessThanOrEqual(.012);
   if(sky===0)expect(near.airlightScale*sky).toBe(0);
   const old=orbitalTransmissionHF1b(.35,0)*(0.12-0.04);
   const contrast=(.12*near.transmission+sky*near.airlightScale)-(.04*near.transmission+sky*near.airlightScale);
   expect(contrast).toBeGreaterThan(0);expect(contrast).toBeLessThan(old);
  }
 });
});
