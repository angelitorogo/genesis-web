import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {hf9DiscTransmission,hf9LunarLights,hf9PhaseFraction,hf9AtmosphericVeil} from './colsurf-n2-hf9-lunar-light';
import {hf9BindLunarMaterial} from './colsurf-n2-hf9-lunar-material';
const x={x:1,y:0,z:0}, minusX={x:-1,y:0,z:0}, y={x:0,y:1,z:0};
const source=(direction:typeof x,weight01=1,color='#ffffff')=>({...direction,weight01,sourceStarColorHex:color,physicallyResolved:true,angularRadiusRadians:.005});
describe('GENESIS COLSURF.N2-HF9 · luz lunar independiente',()=>{
  it('fases llena, nueva y cuarto dependen del ángulo y no del día local',()=>{
    expect(hf9PhaseFraction(x,x)).toBe(1);
    expect(hf9PhaseFraction(x,minusX)).toBe(0);
    expect(hf9PhaseFraction(x,y)).toBe(.5);
  });
  it('eclipsa por separado cada estrella sin renormalizar las restantes',()=>{
    const lights=hf9LunarLights([source(x,.65,'#ffb060'),source(y,.25,'#ffffff'),source(minusX,.1,'#aabbff')],{x:-60,y:0,z:0});
    expect(lights.map(l=>l.transmission)).toEqual([0,1,1]);
    expect(lights.map(l=>l.gain)).toEqual([0,.25,.1]);
    expect(lights[2]!.colorHex).toBe('#aabbff');
  });
  it('umbra, penumbra, ausencia de eclipse y disco mayor que el planeta',()=>{
    expect(hf9DiscTransmission(0,.02,.005)).toBe(0);
    expect(hf9DiscTransmission(.02,.02,.005)).toBeGreaterThan(0);
    expect(hf9DiscTransmission(.02,.02,.005)).toBeLessThan(1);
    expect(hf9DiscTransmission(.03,.02,.005)).toBe(1);
    expect(hf9DiscTransmission(0,.005,.01)).toBeCloseTo(.75);
    const values=Array.from({length:101},(_,i)=>hf9DiscTransmission(.03*i/100,.02,.005));
    expect(values.every((v,i)=>i===0||v>=values[i-1]!-1e-10)).toBe(true);
  });
  it('una luna del lado estelar no queda eclipsada y no inventa fuentes',()=>{
    expect(hf9LunarLights([source(x)],{x:60,y:0,z:0})[0]!.transmission).toBe(1);
    expect(hf9LunarLights([{...source(x),physicallyResolved:false},source({x:NaN,y:0,z:0}),source(y,0)])).toHaveLength(0);
    expect(hf9LunarLights([source(x)])[0]!.gain).toBe(1);
  });
  it('ajusta dirección y flujo cuando hay distancia estelar calibrada',()=>{
    const light=hf9LunarLights([{...source(x),sourceRadiusSolar:1}],{x:0,y:60,z:0},1)[0]!;
    expect(light.direction.y).toBeLessThan(0);
    expect(light.gain).toBeLessThan(1);
  });
  it('el velo atmosférico es independiente del eclipse y desaparece de noche o sin gas',()=>{
    expect(hf9AtmosphericVeil(0,101325,.5)).toBe(0);
    expect(hf9AtmosphericVeil(1,0,.5)).toBe(0);
    expect(hf9AtmosphericVeil(1,101325,0)).toBeGreaterThan(hf9AtmosphericVeil(1,101325,Math.PI/2));
  });
  it('cada luna posee uniformes independientes y conserva material y mapas',()=>{
    const map=new THREE.Texture(),mat=new THREE.MeshPhysicalMaterial({map});
    const other=new THREE.MeshPhysicalMaterial();
    const mesh=new THREE.Mesh(new THREE.SphereGeometry(),mat);
    const first=hf9BindLunarMaterial(mesh);
    const second=hf9BindLunarMaterial(new THREE.Mesh(mesh.geometry,other));
    first.update(hf9LunarLights([source(x)]),.4,new THREE.Color('#aabbcc'));
    second.update([],0,new THREE.Color('#000000'));
    const shader={uniforms:{},fragmentShader:'#include <opaque_fragment>',vertexShader:''};
    const shader2={uniforms:{},fragmentShader:'#include <opaque_fragment>',vertexShader:''};
    // Invocar el hook de material sin crear un contexto WebGL.
    mat.onBeforeCompile(shader as Parameters<typeof mat.onBeforeCompile>[0],null as unknown as THREE.WebGLRenderer);
    other.onBeforeCompile(shader2 as Parameters<typeof other.onBeforeCompile>[0],null as unknown as THREE.WebGLRenderer);
    const u=shader.uniforms as Record<string,{value:unknown}>;
    const u2=shader2.uniforms as Record<string,{value:unknown}>;
    expect(u['hf9Colors']!.value).not.toBe(u2['hf9Colors']!.value);
    expect(u['hf9Veil']!.value).toBe(.4);
    expect(u2['hf9Veil']!.value).toBe(0);
    expect(shader.fragmentShader).toContain('outgoingLight=hf9Contrast');
    expect(mat.map).toBe(map);
    mesh.geometry.dispose();mat.dispose();other.dispose();map.dispose();
  });
});
