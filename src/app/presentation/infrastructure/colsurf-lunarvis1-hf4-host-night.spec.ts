import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {hf9BindLunarMaterial} from './colsurf-n2-hf9-lunar-material';
import {patchSystemSceneDayNightFragmentShaderV1} from '../system/system-scene-atmosphere-material';

describe('GENESIS 40.7-LUNARVIS.1-HF4 · emisión urbana del anfitrión',()=>{
  const term='genesisUrbanEmission * genesisUrbanVisibility * 2.30';
  const compile=(host:boolean,civilization:boolean)=>{
    const material=new THREE.MeshStandardMaterial();
    const geometry=new THREE.SphereGeometry(1,8,6);
    const root=new THREE.Mesh(geometry,material);
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=patchSystemSceneDayNightFragmentShaderV1(shader.fragmentShader,civilization);
    };
    hf9BindLunarMaterial(root,host);
    const shader={uniforms:{},fragmentShader:'#include <common>\nvoid main(){\n#include <opaque_fragment>\n}',vertexShader:''};
    material.onBeforeCompile(shader as Parameters<typeof material.onBeforeCompile>[0],null as unknown as THREE.WebGLRenderer);
    const key=material.customProgramCacheKey();
    geometry.dispose();material.dispose();
    return {fragment:shader.fragmentShader,key};
  };
  it('conserva exactamente la emisión evaluada del atlas, después de la sustitución HF9',()=>{
    const {fragment}=compile(true,true);
    const final=fragment.split('outgoingLight=hf9Contrast(')[1]!.split('#include <opaque_fragment>')[0]!;
    expect(final).toContain('diffuseColor.rgb*hf9Light+totalEmissiveRadiance+'+term);
    expect(final.split(term)).toHaveLength(2);
    expect(fragment.indexOf('float genesisUrbanVisibility')).toBeLessThan(fragment.indexOf('outgoingLight=hf9Contrast('));
  });
  it('un mundo sin atlas no referencia uniformes urbanos y conserva el cálculo natural',()=>{
    const {fragment}=compile(true,false);
    expect(fragment).not.toContain('genesisUrbanEmission');
    expect(fragment).toContain('outgoingLight=hf9Contrast(diffuseColor.rgb*hf9Light+totalEmissiveRadiance,hf9Light);');
  });
  it('el shader de otras lunas no cambia y la variante del anfitrión tiene clave independiente',()=>{
    const original=compile(false,true),host=compile(true,true);
    expect(original.fragment).toContain('outgoingLight=hf9Contrast(diffuseColor.rgb*hf9Light+totalEmissiveRadiance,hf9Light);');
    expect(host.fragment.replace('+'+term,'')).toBe(original.fragment);
    expect(host.key).not.toBe(original.key);
  });
});
