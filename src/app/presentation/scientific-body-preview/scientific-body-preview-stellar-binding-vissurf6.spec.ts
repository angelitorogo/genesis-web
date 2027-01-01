import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { SystemScenePlanetLightBindingV1 } from '../system/system-scene-atmosphere-material';
import { buildPreviewStellarLightSourcesVISSURF6 } from '../scientific/scientific-body-preview';
import { updatePreviewStellarLightBindingVISSURF6,installPreviewMoonNightHF4hR4 } from './scientific-body-preview-stellar-binding-vissurf6';

function binding(): SystemScenePlanetLightBindingV1 {
  return {
    lightDirectionsView: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()],
    lightWeightsView: new THREE.Vector3(),
    orbitalHomeDirectionsView: [new THREE.Vector3(), new THREE.Vector3()],
    orbitalHomeFlagsView: new THREE.Vector2(),
  };
}

const stars = [
  {id:'S0', position:{x:2,y:0,z:0}, sourceLuminositySolar:4},
  {id:'S1', position:{x:0,y:3,z:0}, sourceLuminositySolar:9},
  {id:'S2', position:{x:0,y:0,z:4}, sourceLuminositySolar:4},
  {id:'S3', position:{x:5,y:0,z:0}, sourceLuminositySolar:0},
] as const;
const position = {x:0,y:0,z:0};

describe('VISSURF.6 · physical stellar light in scientific previews', () => {
  it('returns luminous stars for single, binary and triple systems, without any VIDA input', () => {
    for (const count of [1, 2, 3]) {
      const sources = buildPreviewStellarLightSourcesVISSURF6(
        stars.slice(0,count), position, new Set(['S0','S1']),
      );
      expect(sources).toHaveLength(count);
      expect(sources.reduce((sum, source) => sum + source.weight01,0))
        .toBeCloseTo(1, 10);
      expect(sources.every(source => Number.isFinite(source.weight01))).toBe(true);
      expect(sources[0]!.isOrbitalHost).toBe(true);
    }
  });

  it('matches SystemScene sqrt(flux) compression and does not include non-luminous stars', () => {
    const sources = buildPreviewStellarLightSourcesVISSURF6(stars,position,new Set(['S0']));
    expect(sources).toHaveLength(3);
    const expected = [1,1,0.5].map(weight => weight / 2.5);
    sources.forEach((source, index) => {
      expect(source.weight01).toBeCloseTo(expected[index]!, 10);
    });
    expect(sources.filter(source => source.isOrbitalHost)).toHaveLength(1);
  });

  it('uses the same world directions as Three lights and transforms them into camera view space', () => {
    const sources = buildPreviewStellarLightSourcesVISSURF6(
      stars.slice(0, 2), position, new Set(['S0', 'S1']),
    );
    const lights = binding();
    const view = new THREE.Matrix4().makeRotationY(0.8);
    updatePreviewStellarLightBindingVISSURF6(lights,sources,view);
    for (let i=0; i<sources.length; i++) {
      const source = sources[i]!;
      const expected = new THREE.Vector3(source.x,source.y,source.z).transformDirection(view);
      expect(lights.lightDirectionsView[i]!.distanceTo(expected)).toBeLessThan(1e-12);
    }
    expect(lights.lightWeightsView.x).toBeCloseTo(sources[0]!.weight01,10);
    expect(lights.orbitalHomeFlagsView?.x).toBe(1);
    expect(lights.orbitalHomeFlagsView?.y).toBe(1);
    // A subsequent planet must not inherit the old second source or its host flag.
    updatePreviewStellarLightBindingVISSURF6(lights,sources.slice(0,1),new THREE.Matrix4());
    expect(lights.lightWeightsView.y).toBe(0);
    expect(lights.orbitalHomeFlagsView?.y).toBe(0);
  });

  it('conserva identidad, color y radio físicos para el sol local N1R1', () => {
    const sources=buildPreviewStellarLightSourcesVISSURF6([
      {id:'sol-real',position:{x:1,y:0,z:0},sourceLuminositySolar:1,
        sourceRadiusSolar:1,colorHex:'#FFE4AA'},
    ],{x:0,y:0,z:0},new Set(['sol-real']));
    expect(sources[0]).toMatchObject({
      sourceStarId:'sol-real',sourceStarColorHex:'#FFE4AA',
      sourceRadiusSolar:1,sourceLuminositySolar:1,physicallyResolved:true,
    });
    const fallback=buildPreviewStellarLightSourcesVISSURF6([],position,new Set());
    expect(fallback[0]!.physicallyResolved).toBe(false);
  });

  it('uses a consistent key-light fallback for older serialized previews', () => {
    const b = binding();
    updatePreviewStellarLightBindingVISSURF6(b,[],new THREE.Matrix4());
    expect(b.lightWeightsView.toArray()).toEqual([1,0,0]);
    expect(b.lightDirectionsView[0]!.distanceTo(
      new THREE.Vector3(4.5,3,5).normalize(),
    )).toBeLessThan(1e-12);
  });
});


describe('HF4h-R4 · reversible optical night inspection',()=>{
  it('switches every stellar weight and home-star mask off, restoring single, binary, triple and legacy sources',()=>{
    const view=new THREE.Matrix4().makeRotationY(.8);
    for(const count of [0,1,2,3]){
      const sources=count?buildPreviewStellarLightSourcesVISSURF6(stars.slice(0,count),position,new Set(['S0','S1'])):[];
      const before=JSON.stringify(sources);
      const b=binding();
      updatePreviewStellarLightBindingVISSURF6(b,sources,view);
      const original=b.lightWeightsView.clone();
      const flags=b.orbitalHomeFlagsView!.clone();
      const directions=b.lightDirectionsView.map(direction=>direction.toArray());
      updatePreviewStellarLightBindingVISSURF6(b,sources,view,true);
      expect(b.lightWeightsView.toArray()).toEqual([0,0,0]);
      expect(b.orbitalHomeFlagsView!.toArray()).toEqual([0,0]);
      expect(b.lightDirectionsView.map(direction=>direction.toArray())).toEqual(directions);
      expect(JSON.stringify(sources)).toBe(before);
      updatePreviewStellarLightBindingVISSURF6(b,sources,view,false);
      expect(b.lightWeightsView.toArray()).toEqual(original.toArray());
      expect(b.orbitalHomeFlagsView!.toArray()).toEqual(flags.toArray());
    }
  });

  it('binds lunar reflection and atmosphere to one reversible uniform without affecting emissive radiance',()=>{
    const root=new THREE.Group(),geometry=new THREE.SphereGeometry(1,8,8);
    const surface=new THREE.MeshPhysicalMaterial();
    const atmosphere=new THREE.ShaderMaterial({uniforms:{uGenesisMoonAtmosphereStrength:{value:.7}},fragmentShader:
      'void main(){ gl_FragColor = vec4(uGenesisMoonAtmosphereColor, genesisAlpha); }'});
    root.add(new THREE.Mesh(geometry,surface),new THREE.Mesh(geometry,atmosphere));
    const mode={value:0};
    try{
      installPreviewMoonNightHF4hR4(root,mode);
      const shader={uniforms:{} as Record<string,{value:unknown}>,fragmentShader:'#include <common>\n#include <opaque_fragment>'};
      surface.onBeforeCompile(shader as Parameters<typeof surface.onBeforeCompile>[0],{} as THREE.WebGLRenderer);
      expect(shader.uniforms['uFicheNightHF4hR4']).toBe(mode);
      expect(shader.fragmentShader).toContain('outgoingLight - totalEmissiveRadiance');
      expect(shader.fragmentShader).toContain('uniform float uFicheNightHF4hR4');
      expect(atmosphere.uniforms['uFicheNightHF4hR4']).toBe(mode);
      expect(atmosphere.fragmentShader).toContain('genesisAlpha * mix(1.0, 0.08, uFicheNightHF4hR4)');
      mode.value=1;
      expect(shader.uniforms['uFicheNightHF4hR4']!.value).toBe(1);
      mode.value=0;
      expect(atmosphere.uniforms['uFicheNightHF4hR4']!.value).toBe(0);
      expect(atmosphere.uniforms['uGenesisMoonAtmosphereStrength']!.value).toBe(.7);
    }finally{geometry.dispose();surface.dispose();atmosphere.dispose();}
  });
});

describe('41.8 · paridad cromática con la escena científica',()=>{
  it('transmite el color calibrado de la enana marrón sin variar pesos ni luminosidad',()=>{
    const star={id:'brown',position:{x:1,y:0,z:0},sourceLuminositySolar:.0001,colorHex:'#FFDEAA',starvisFamily:'BROWN_DWARF' as const,sourceEffectiveTemperatureKelvin:1600};
    const actual=buildPreviewStellarLightSourcesVISSURF6([star],position,new Set(['brown']))[0]!;
    expect(actual.sourceStarColorHex).toBe('#A96345');
    expect(actual.sourceStarvisFamily).toBe('BROWN_DWARF');
    expect(actual.weight01).toBe(1);
    expect(actual.sourceLuminositySolar).toBe(.0001);
    expect(star.colorHex).toBe('#FFDEAA');
  });
});
