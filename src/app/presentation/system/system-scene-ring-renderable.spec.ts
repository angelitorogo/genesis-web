import * as THREE from 'three';

import {
  buildSystemScenePlanetSpecialPresentationV1,
} from './system-scene-planet-special-presentation';

import {
  buildSystemSceneRingBandSpecsV1,
  createSystemSceneRingRenderableV1,
} from './system-scene-ring-renderable';
import {createV2BodyLightBinding} from './system-scene-v2-body-lighting';
import {bindHostAtmosphereHF1} from '../infrastructure/colsurf-hostvis-hf1-material';
import {hf9BindLunarMaterial} from '../infrastructure/colsurf-n2-hf9-lunar-material';
import {RINGVIS1_WIDTH} from './system-scene-ring-profile-ringvis1';

describe(
  'SystemScene ring renderable point 25.9',
  () => {
    const rings = buildSystemScenePlanetSpecialPresentationV1({
      planetId: 'planet-6',
      planetType: 'ICE_GIANT',
      radiusEarth: 4.1,
      densityGramsPerCubicCentimeter: 1.3,
      envelopeMassFraction01: 0.25,
      iceBearingFractionOfSolids01: 0.62,
      rotationPeriodHours: 11,
      axialTiltDegrees: 97,
      referenceBondAlbedo01: 0.48,
      rarityTraits: ['EXTREME_OBLIQUITY'],
      giantMoonProfile: {
        sourceMoonCount: 31,
        sourceSatelliteCapacityIndex01: 0.82,
        richnessIndex01: 0.58,
        architectureRegime: 'DEVELOPED_GIANT_SYSTEM',
      },
    }).rings!;

    it(
      'should create deterministic separated radial bands and explicit gaps',
      () => {
        const first = buildSystemSceneRingBandSpecsV1(rings);
        const second = buildSystemSceneRingBandSpecsV1(rings);

        expect(first).toEqual(second);
        expect(first).toHaveLength(rings.bandCount);
        expect(Object.isFrozen(first)).toBe(true);
        expect(first[0]!.opacity01).toBeGreaterThanOrEqual(0.10);

        for (let index = 1; index < first.length; index += 1) {
          expect(first[index]!.innerRadiusPlanetRadii).toBeGreaterThan(
            first[index - 1]!.outerRadiusPlanetRadii,
          );
        }
      },
    );

    it(
      'should materialize double-sided transparent Three.js ring meshes in the equatorial plane',
      () => {
        const renderable = createSystemSceneRingRenderableV1(0.05, rings);

        expect(renderable.group.children).toHaveLength(rings.bandCount);
        expect(renderable.group.rotation.x).toBeCloseTo(-Math.PI / 2, 12);
        expect(renderable.resources).toHaveLength(rings.bandCount * 3);

        const firstMesh = renderable.group.children[0] as THREE.Mesh<
          THREE.RingGeometry,
          THREE.MeshStandardMaterial
        >;
        expect(firstMesh.geometry).toBeInstanceOf(THREE.RingGeometry);
        expect(firstMesh.material.side).toBe(THREE.DoubleSide);
        expect(firstMesh.material.transparent).toBe(true);
        expect(firstMesh.material.depthWrite).toBe(false);
        // RINGVIS.1 intentionally removes fake emissive fill: light is reflected/scattered.
        expect(firstMesh.material.emissiveIntensity).toBe(0);
        expect(firstMesh.material.roughness).toBeGreaterThan(0.8);
        expect(firstMesh.material.depthTest).toBe(true);
        expect(firstMesh.material.forceSinglePass).toBe(true);
        expect(firstMesh.geometry.parameters.innerRadius).toBeCloseTo(renderable.bandSpecs[0]!.innerRadiusPlanetRadii*.05,12);
        expect(firstMesh.geometry.parameters.outerRadius).toBeCloseTo(renderable.bandSpecs[0]!.outerRadiusPlanetRadii*.05,12);
        const profile=renderable.resources[2] as THREE.DataTexture;
        expect(profile).toBeInstanceOf(THREE.DataTexture);
        expect(profile.image.width).toBe(RINGVIS1_WIDTH);
        expect(profile.generateMipmaps).toBe(true);

        for (const resource of renderable.resources) {
          resource.dispose();
        }
      },
    );

    it('conserva R8, el velo HOSTVIS y la óptica radial en el mismo material',()=>{
      const binding=createV2BodyLightBinding(false,true);
      const renderable=createSystemSceneRingRenderableV1(1,rings,binding);
      bindHostAtmosphereHF1(renderable.group);
      hf9BindLunarMaterial(renderable.group);
      const mesh=renderable.group.children[0] as THREE.Mesh<THREE.RingGeometry,THREE.MeshStandardMaterial>;
      const shader={uniforms:{},vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader} as Parameters<THREE.MeshStandardMaterial['onBeforeCompile']>[0];
      mesh.material.onBeforeCompile(shader,{} as THREE.WebGLRenderer);
      expect(shader.fragmentShader).toContain('genesisR8Transmissions(-vViewPosition)');
      expect(shader.fragmentShader).toContain('rvTransmission[rvI]');
      expect(shader.fragmentShader).toContain('1.-exp(-rvTau/rvMu)');
      expect(shader.fragmentShader).toContain('hostDisplaySkyHF2');
      expect(shader.fragmentShader).not.toContain('outgoingLight=hf9Contrast');
      expect(shader.uniforms['ringvisWeights']!.value).toBe(binding.lightWeightsView);
      expect(shader.uniforms['uGenesisR8Counts']!.value).toBe(binding.eclipseORBVIS1R8!.counts);
      renderable.resources.forEach(r=>r.dispose());
    });

    it(
      'should reject invalid scene radii',
      () => {
        expect(() => createSystemSceneRingRenderableV1(0, rings)).toThrow(
          RangeError,
        );
      },
    );
  },
);
