import {describe,it,expect} from 'vitest';
import {hostIlluminatedTintHF5R1,hostLightChromaHF5R1,hostLumaHF5R1,hostTerrainChromaHF5R1,sampleHostAtlasHF5R1} from './host-reflection-chroma-hf5r1';
import {hf11r4LinearHex} from './colsurf-n2-hf11r4-optics';
const z={x:0,y:0,z:1},north={x:0,y:1,z:0},south={x:0,y:-1,z:0};
const light=(direction=z,gain=1,colorHex='#ffffff')=>({direction,gain,colorHex});
const atlas=(rgb:readonly number[])=>sampleHostAtlasHF5R1(Uint8Array.from({length:64*32*4},(_,i)=>rgb[i%4]??255),64,32,true)!;
const green=hf11r4LinearHex('#42945a');
describe('40.1-HF5R1 · cromática del anfitrión',()=>{
  it('usa el atlas real en sRGB lineal en vez de una paleta verde genérica',()=>{
    const tint=hostIlluminatedTintHF5R1(atlas([175,65,46,255]),z,[light()])!;
    expect(tint.r).toBe(1);expect(tint.g).toBeLessThan(.2);expect(tint.b).toBeLessThan(.1);
    const material={r:.03,g:.18,b:.075};
    const output=hostTerrainChromaHF5R1(material,tint,green);
    expect(output.r).toBeGreaterThan(output.g*2);expect(output.r).toBeGreaterThan(output.b*2);
    expect(hostLumaHF5R1(output)).toBeCloseTo(hostLumaHF5R1({r:material.r*green.r,g:material.g*green.g,b:material.b*green.b}),12);
    expect(hostLumaHF5R1(hostLightChromaHF5R1(tint,green))).toBeCloseTo(hostLumaHF5R1(green),12);
  });
  it('distingue hemisferios y flipY y no depende del ángulo de la cámara',()=>{
    const data=Uint8Array.from({length:64*32*4},(_,i)=>[i<64*16*4?220:12,20,i<64*16*4?12:220,255][i%4]!);
    const a=sampleHostAtlasHF5R1(data,64,32,true)!,b=sampleHostAtlasHF5R1(data,64,32,false)!;
    const n=hostIlluminatedTintHF5R1(a,north,[light(north)])!,s=hostIlluminatedTintHF5R1(a,south,[light(south)])!;
    expect(n.r).toBeGreaterThan(n.b*3);expect(s.b).toBeGreaterThan(s.r*3);
    expect(hostIlluminatedTintHF5R1(b,north,[light(north)])!.b).toBeGreaterThan(.9);
    expect(a.samples.length).toBe(288);
    expect(sampleHostAtlasHF5R1(new Uint8Array(4),64,32,true)).toBeNull();
  });
  it('respeta varios espectros y eclipses, sin inventar tintes sin flujo',()=>{
    const a=atlas([220,220,220,255]);
    expect(hostIlluminatedTintHF5R1(a,z,[light(z,0)])).toBeNull();
    expect(hostIlluminatedTintHF5R1(a,z,[light({x:0,y:0,z:-1})])).toBeNull();
    const t=hostIlluminatedTintHF5R1(a,z,[light(z,1,'#ff4400'),light(z,0,'#0000ff')])!;
    expect(t.r).toBe(1);expect(t.b).toBe(0);
    const q=hostIlluminatedTintHF5R1(a,z,[light(z,0,'#ff4400'),light(z,1,'#0000ff')])!;
    expect(q.b).toBe(1);expect(q.r).toBe(0);
  });
  it('conserva luminancia y detalle, incluso con colores extremos o neutros',()=>{
    const terrain={r:.04,g:.3,b:.1};
    for(const hue of ['#ff0000','#00ff00','#0000ff','#ffff00','#9a16d0','#ffffff']){
      const tint=hf11r4LinearHex(hue),reference={r:1,g:1,b:1};
      const colored=hostTerrainChromaHF5R1(terrain,tint,reference),lamp=hostLightChromaHF5R1(tint,reference);
      expect(hostLumaHF5R1(colored)).toBeCloseTo(hostLumaHF5R1(terrain),12);
      expect(hostLumaHF5R1(lamp)).toBeCloseTo(1,12);expect(Math.max(lamp.r,lamp.g,lamp.b)).toBeLessThanOrEqual(3+1e-12);
      expect(hostTerrainChromaHF5R1({r:0,g:0,b:0},tint,reference)).toEqual({r:0,g:0,b:0});
    }
    expect(hostTerrainChromaHF5R1(terrain,{r:1,g:1,b:1},{r:1,g:1,b:1})).toEqual(terrain);
  });
});
