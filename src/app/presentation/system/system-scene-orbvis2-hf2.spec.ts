import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ATMOSPHERE_FRAGMENT_SHADER_V1, ATMOSPHERE_VERTEX_SHADER_V1, installSystemSceneDayNightMaterialV1 } from './system-scene-atmosphere-material';
import { createEclipseBindingR8, installEclipseAtmosphereR8, updateEclipseBindingR8 } from './system-scene-eclipse-binding-orbvis1r8';
import { createV2BodyLightBinding, v2SmallBodyDayNightProfile } from './system-scene-v2-body-lighting';

describe('ORBVIS.2-HF2 optical eclipse composition', () => {
  it('shares the live receiver radius and projects the planetary haze on the visible core', () => {
    const binding = createEclipseBindingR8();
    const shell = new THREE.ShaderMaterial({ vertexShader: ATMOSPHERE_VERTEX_SHADER_V1, fragmentShader: ATMOSPHERE_FRAGMENT_SHADER_V1 });
    installEclipseAtmosphereR8(shell, binding);
    expect(shell.uniforms['uGenesisR8ReceiverRadius']).toBe(binding.receiverRadius);
    updateEclipseBindingR8(binding, { id: 'planet', center: [0, 0, -10], radius: 2 }, [], [], new THREE.Matrix4(), []);
    expect(shell.uniforms['uGenesisR8ReceiverRadius']!.value).toBe(2);
    expect(shell.fragmentShader).toContain('genesisR8Transmissions(genesisHF2OpticalPoint(vGenesisR8Position))');
    expect(shell.fragmentShader).toContain('genesisTint *= genesisAlpha / hf2CompositeAlpha;');
    expect(shell.fragmentShader).toContain('any(lessThan(genesisR8Weights, uGenesisLightWeights))');
    expect(shell.fragmentShader).toContain('smoothstep(hf2Radius, hf2Radius*1.025, hf2Impact)');
    expect(shell.fragmentShader).toContain('genesisRayDepth');
    shell.dispose();
  });

  it('isolates optical eclipse projection from the solid and legacy shader programs', () => {
    for (const multiple of [false, true]) for (const optical of [false, true]) for (const enabled of [false, true]) {
      const binding = { ...createV2BodyLightBinding(multiple, enabled), planetOpticalLayerHF2: optical };
      const material = new THREE.MeshStandardMaterial();
      installSystemSceneDayNightMaterialV1(material, v2SmallBodyDayNightProfile(true), binding);
      const shader = { uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      material.onBeforeCompile(shader as unknown as Parameters<THREE.MeshStandardMaterial['onBeforeCompile']>[0], {} as THREE.WebGLRenderer);
      expect(shader.fragmentShader.includes('genesisHF2OpticalPoint')).toBe(optical && enabled);
      expect('uGenesisR8ReceiverRadius' in shader.uniforms).toBe(optical && enabled);
      expect(material.customProgramCacheKey().includes('HF2-OPTICAL')).toBe(optical && enabled);
      if (enabled) {
        expect(shader.fragmentShader).toContain(optical ? 'genesisR8Transmissions(genesisHF2OpticalPoint(geometryPosition))' : 'genesisR8Transmissions(geometryPosition)');
        expect(shader.fragmentShader).toContain(multiple ? 'weight *= genesisR8T[genesisR7Index]' : 'directLight.color *= genesisR8T.x');
      }
      material.dispose();
    }
  });

  it('does not alter the independent moon atmosphere shader', () => {
    const shell = new THREE.ShaderMaterial({ vertexShader: ATMOSPHERE_VERTEX_SHADER_V1,
      fragmentShader: 'uniform vec3 uGenesisLightWeights;\nvoid main() { float genesisMoonDay=0.0; float genesisAlpha=mix(0.08, 1.0, genesisMoonDay); gl_FragColor=vec4(genesisAlpha); }' });
    installEclipseAtmosphereR8(shell, createEclipseBindingR8());
    expect(shell.fragmentShader).toContain('genesisR8Transmissions(vGenesisR8Position)');
    expect(shell.fragmentShader).not.toContain('genesisHF2OpticalPoint');
    expect(shell.uniforms['uGenesisR8ReceiverRadius']).toBeUndefined();
    shell.dispose();
  });
});
