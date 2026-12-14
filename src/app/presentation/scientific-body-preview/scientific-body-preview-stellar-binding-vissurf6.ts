import * as THREE from 'three';
import type { SystemScenePlanetLightBindingV1 } from '../system/system-scene-atmosphere-material';
import type { ScientificPlanetStarLightSourceV1 } from '../scientific/scientific-body-preview';

/**
 * Feed the day/night, twilight and home-star uniforms from the same stellar
 * sources used to create the Three.js DirectionalLights in a scientific fiche.
 * The binding is a mutable render resource: no vectors are allocated per frame.
 */
export function updatePreviewStellarLightBindingVISSURF6(
  binding: SystemScenePlanetLightBindingV1,
  sources: readonly ScientificPlanetStarLightSourceV1[],
  cameraMatrixWorldInverse: THREE.Matrix4,
  nightPreviewHF4hR4 = false,
): void {
  const homeDirections = binding.orbitalHomeDirectionsView;
  const homeFlags = binding.orbitalHomeFlagsView;
  homeFlags?.set(0, 0);
  let homeIndex = 0;
  let w0 = 0;
  let w1 = 0;
  let w2 = 0;
  for (let i = 0; i < 3; i += 1) {
    const source = sources[i];
    const direction = binding.lightDirectionsView[i]!;
    if (source) {
      direction.set(source.x, source.y, source.z)
        .transformDirection(cameraMatrixWorldInverse);
      const weight = Number.isFinite(source.weight01)
        ? Math.max(0, source.weight01)
        : 0;
      if (i === 0) w0 = weight;
      if (i === 1) w1 = weight;
      if (i === 2) w2 = weight;
      if (source.compactFieldORBVIS3) {
        binding.lightColorsView?.[i]?.set(source.sourceStarColorHex ?? '#ffffff');
      }
      if (source.isOrbitalHost && (!source.compactFieldORBVIS3 || weight > 0) && homeDirections && homeFlags && homeIndex < 2) {
        homeDirections[homeIndex]!.copy(direction);
        if (homeIndex === 0) homeFlags.x = 1;
        else homeFlags.y = 1;
        homeIndex += 1;
      }
    } else {
      direction.set(1, 0, 0);
    }
  }
  if (sources.length === 0) {
    // Legacy serialized previews: align the fallback key light and terminator.
    binding.lightDirectionsView[0].set(4.5, 3, 5)
      .transformDirection(cameraMatrixWorldInverse);
    binding.lightWeightsView.set(1, 0, 0);
  } else {
    binding.lightWeightsView.set(w0, w1, w2);
  }
  if(nightPreviewHF4hR4) suppressPreviewStellarLightHF4hR4(binding);
}

/** A display-only override: both masks must be zero, including the home-star
 * gate of the existing city atlas. Never mutate the model's stellar sources. */
export function suppressPreviewStellarLightHF4hR4(binding:SystemScenePlanetLightBindingV1):void {
  binding.lightWeightsView.set(0,0,0);
  binding.orbitalHomeFlagsView?.set(0,0);
}

/** Moons in the fiche historically use standard reflected materials rather
 * than the planet's day/night shader. Suppress their reflected component only;
 * retain volcanic emission and all other objects' real stellar illumination. */
export function installPreviewMoonNightHF4hR4(root:THREE.Object3D,mode:{value:number}):void {
  const installed=new Set<THREE.Material>();
  root.traverse(object=>{
    if(!(object instanceof THREE.Mesh))return;
    const materials=Array.isArray(object.material)?object.material:[object.material];
    for(const material of materials){
      if(installed.has(material))continue;
      installed.add(material);
      if(material instanceof THREE.MeshStandardMaterial){
        const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
        material.onBeforeCompile=(shader,renderer)=>{
          previous.call(material,shader,renderer);
          shader.uniforms['uFicheNightHF4hR4']=mode;
          shader.fragmentShader=shader.fragmentShader
            .replace('#include <common>','#include <common>\nuniform float uFicheNightHF4hR4;')
            .replace('#include <opaque_fragment>',
              'outgoingLight = mix(outgoingLight, totalEmissiveRadiance + (outgoingLight - totalEmissiveRadiance) * 0.008, uFicheNightHF4hR4);\n#include <opaque_fragment>');
        };
        material.customProgramCacheKey=()=>`${key}|fiche-moon-night-HF4hR4`;
        material.needsUpdate=true;
      }else if(material instanceof THREE.ShaderMaterial&&material.uniforms['uGenesisMoonAtmosphereStrength']){
        material.uniforms['uFicheNightHF4hR4']=mode;
        material.fragmentShader='uniform float uFicheNightHF4hR4;\n'+material.fragmentShader.replace(
          'gl_FragColor = vec4(uGenesisMoonAtmosphereColor, genesisAlpha);',
          'gl_FragColor = vec4(uGenesisMoonAtmosphereColor, genesisAlpha * mix(1.0, 0.08, uFicheNightHF4hR4));');
        material.needsUpdate=true;
      }
    }
  });
}
