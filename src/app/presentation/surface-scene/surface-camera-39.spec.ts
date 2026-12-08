import {describe,it,expect} from 'vitest';
import {SURFACE_FOOTPRINT_39,surfaceAerialOffset39,surfaceAerialPitch39,surfacePointerDelta39} from './surface-camera-39';

describe('39.1-HF1b — escala local y cámara aérea',()=>{
  it('inclina la cámara de verdad sin alterar la distancia orbital',()=>{
    const low=surfaceAerialOffset39(.4,-.35,1);
    const high=surfaceAerialOffset39(.4,.72,1);
    expect(Math.hypot(...low)).toBeCloseTo(Math.hypot(...high),12);
    expect(high[1]).toBeGreaterThan(low[1]);
    expect(Math.hypot(high[0],high[2])).toBeLessThan(Math.hypot(low[0],low[2]));
    expect(surfaceAerialPitch39(-10)).toBe(-.35);
    expect(surfaceAerialPitch39(10)).toBe(.72);
  });
  it('conserva azimut, zoom y escala de la región independientes',()=>{
    const a=surfaceAerialOffset39(0,0,1),b=surfaceAerialOffset39(Math.PI/2,0,1);
    expect(a[0]).toBeCloseTo(b[2],12);
    expect(a[2]).toBeCloseTo(b[0],12);
    expect(a[1]).toBeCloseTo(b[1],12);
    for(const zoom of [.6,1,2,5])for(const pitch of [-.35,0,.72]){
      const v=surfaceAerialOffset39(1.7,pitch,zoom);
      expect(Math.hypot(...v)).toBeCloseTo(48*SURFACE_FOOTPRINT_39/zoom,12);
      expect(v[1]).toBeGreaterThan(0);
    }
  });
  it('reduce la curvatura esférica relativa a la huella local, sin aplanar el globo',()=>{
    // Sagitta of a unit-radius sphere, expressed in local footprints.
    const sag=(footprint:number,x:number)=>{
      const r=x*footprint;
      return r*r/(1+Math.sqrt(1-r*r))/footprint;
    };
    for(const x of [10,25,48,80,100]){
      expect(sag(SURFACE_FOOTPRINT_39,x)).toBeGreaterThan(0);
      expect(sag(SURFACE_FOOTPRINT_39,x)).toBeLessThan(sag(.0015,x)*.101);
    }
  });
});


describe('39.1-HF1c — paridad de movimiento con la cámara colonial',()=>{
  it('reproduce el sentido y la sensibilidad de COLSURF.N2 en mirada libre',()=>{
    for(const dx of [-100,-1,0,1,100])for(const dy of [-100,-1,0,1,100]){
      const delta=surfacePointerDelta39('FREE',dx,dy);
      expect(delta.yaw).toBeCloseTo(dx*.008,12);
      expect(delta.pitch).toBeCloseTo(-dy*.006,12);
    }
    expect(surfacePointerDelta39('FREE',0,-20).pitch).toBeGreaterThan(0);
  });
  it('subir el ratón baja el ojo orbital y eleva la dirección de mirada',()=>{
    const before=surfaceAerialOffset39(0,0,1);
    const after=surfaceAerialOffset39(0,surfacePointerDelta39('AERIAL',0,-20).pitch,1);
    expect(after[1]).toBeLessThan(before[1]);
    expect(Math.hypot(...after)).toBeCloseTo(Math.hypot(...before),12);
    expect(surfacePointerDelta39('AERIAL',20,0).yaw).toBeCloseTo(.16,12);
  });
});
