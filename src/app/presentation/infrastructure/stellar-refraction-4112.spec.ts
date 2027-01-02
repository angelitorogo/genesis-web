import {describe,it,expect} from 'vitest';
import {compressAxis4112,refractionDisplayScale4112,refractedMask4112,refractedVertex4112,tangentVertical4112,type RefractionDisplay4112} from './stellar-refraction-4112';
import {refractionDisc419} from '../../simulation/astronomy/sky-phenomena-4013';
import {stellarRayHitsPhotosphereSURF2HF1,stellarExteriorShaderSourcesSURF2HF1} from '../system/system-scene-stellar-exterior-mask-surf2-hf1';

const input:RefractionDisplay4112={eligible:true,elevation:.025,physicalRadius:.004,visualRadius:.006,pressure:101325,temperature:283,column:1,shift:.006,transmission:1,horizonTransmission:1,ringPresent:false,clearance:Infinity};
describe('41.12 · integración óptica diferencial CT-0',()=>{
  it('reutiliza exactamente el diagnóstico 41.9 y no modifica las entradas',()=>{
    const frozen=Object.freeze({...input});
    const ratio=refractionDisplayScale4112(frozen);
    expect(ratio).toBe(refractionDisc419(input.elevation,input.physicalRadius,input.pressure,input.temperature,input.column));
    expect(ratio<1&&ratio>=.5).toBe(true);
    expect(frozen).toEqual(input);
  });
  it('no deforma en vacío, altura sin columna, falta de datos o desactivación',()=>{
    for(const delta of [{eligible:false},{pressure:0},{pressure:null},{temperature:null},{column:0},{shift:0},{physicalRadius:0},{physicalRadius:NaN},{elevation:.5}])
      expect(refractionDisplayScale4112({...input,...delta})).toBe(1);
  });
  it('mantiene la geometría aprobada en contactos, anillos y horizonte parcial',()=>{
    for(const delta of [{transmission:.999},{horizonTransmission:.8},{ringPresent:true},{clearance:.01},{clearance:NaN},{elevation:.005},{visualRadius:.2}])
      expect(refractionDisplayScale4112({...input,...delta})).toBe(1);
  });
  it('usa la vertical local aunque cambie la orientación de cámara; nunca la vertical de pantalla',()=>{
    const axis=tangentVertical4112({x:1,y:.3,z:-2},{x:0,y:1,z:0})!;
    expect(Math.abs(axis.x+.3*axis.y-2*axis.z)<1e-12).toBe(true);
    expect(Math.abs(Math.hypot(axis.x,axis.y,axis.z)-1)<1e-12).toBe(true);
    expect(tangentVertical4112({x:0,y:1,z:0},{x:0,y:1,z:0})).toBe(null);
  });
  it('la transformación inversa de la máscara recupera exactamente los rayos y la geometría',()=>{
    const axes=[{x:0,y:1,z:0},tangentVertical4112({x:2,y:.4,z:-7},{x:.1,y:1,z:.2})!];
    for(const axis of axes)for(const ratio of [.5,.65,.9,1])for(let i=0;i<100;i++){
      const p={x:Math.sin(i)*3,y:Math.cos(i)*8,z:-10+i*.03};
      const v=compressAxis4112(compressAxis4112(p,axis,ratio),axis,1/ratio);
      expect(Math.hypot(v.x-p.x,v.y-p.y,v.z-p.z)<1e-11).toBe(true);
    }
  });
  it('transición gradual cerca del límite de horizonte y aislamiento',()=>{
    const full=refractionDisplayScale4112(input);
    expect(refractionDisplayScale4112({...input,elevation:input.visualRadius})).toBe(1);
    const near=refractionDisplayScale4112({...input,elevation:input.visualRadius+1e-6});
    expect(near>1-1e-5).toBe(true);
    expect(refractionDisplayScale4112({...input,clearance:.016000001})>1-1e-5).toBe(true);
    expect(full<1).toBe(true);
  });
  it('la máscara transformada coincide con la intersección independiente de un elipsoide fuera de eje',()=>{
    let hits=0,misses=0;
    const dot=(a:{x:number;y:number;z:number},b:{x:number;y:number;z:number})=>a.x*b.x+a.y*b.y+a.z*b.z;
    for(const c of [{x:0,y:0,z:-5},{x:2,y:1,z:-5},{x:-2,y:.5,z:-5}]){
      const a=tangentVertical4112(c,{x:.2,y:1,z:.1})!;
      for(const ratio of [.5,.75,.99]){
        const k=1/(ratio*ratio)-1,ac=dot(a,c),r=.7;
        for(let i=0;i<35;i++)for(let j=0;j<35;j++){
          const ray={x:c.x+(i-17)*.085,y:c.y+(j-17)*.085,z:c.z},ar=dot(a,ray);
          const A=dot(ray,ray)+k*ar*ar,B=dot(ray,c)+k*ar*ac,C=dot(c,c)+k*ac*ac-r*r;
          const discriminant=B*B-A*C;
          if(Math.abs(discriminant)<1e-8)continue;
          const hit=B>0&&discriminant>0;
          expect(stellarRayHitsPhotosphereSURF2HF1(compressAxis4112(ray,a,1/ratio),compressAxis4112(c,a,1/ratio),r)).toBe(hit);
          if(hit)hits++;else misses++;
        }
      }
    }
    expect(hits>100&&misses>100).toBe(true);
  });
  it('mantiene HF3 y solo transforma la posición y los rayos en la variante superficial',()=>{
    const shader=stellarExteriorShaderSourcesSURF2HF1('#include <logdepthbuf_vertex>','#include <clipping_planes_fragment>',true);
    const warped=refractedMask4112(shader.fragmentShader);
    expect(warped).toContain('uSurfaceRefractionView4112.w < 1.0');
    expect(warped).toContain('c += axis4112 * dot(c, axis4112) * inverse4112');
    expect(warped).toContain('fwidth(distanceToAxis)');
    expect(warped).toContain('if (starInsideOwnPhotosphereSURF2HF1()) discard;');
    const vertex=refractedVertex4112('vWorldPosition = worldPosition.xyz;\ngl_Position = projectionMatrix * viewMatrix * worldPosition;');
    expect(vertex).toContain('vWorldPosition = worldPosition.xyz;');
    expect(vertex).toContain('uSurfaceRefraction4112.w < 1.0');
    expect(shader.fragmentShader.includes('uSurfaceRefractionView4112')).toBe(false);
  });
});
