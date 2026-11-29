import * as THREE from 'three';
import { ExtremeType, type ExtremeType as ExtremeTypeValue } from '../../domain/galactic-object/extreme-object-type';
import { BlackHoleLaboratoryRender } from '../laboratory/galactic-objects/black-hole-laboratory-render';
import { blackHoleLaboratoryModel } from '../laboratory/galactic-objects/black-hole-laboratory-render-model';
import { NeutronStarLaboratoryRender } from '../laboratory/galactic-objects/neutron-star-laboratory-render';
import { neutronStarLaboratoryModel } from '../laboratory/galactic-objects/neutron-star-laboratory-render-model';
import {disposeLaboratoryCompactGraph, type LaboratoryCompactSceneGraph } from '../laboratory/galactic-objects/laboratory-compact-scene-graph';
import {compactCoreEmissionScaleSTARVIS2R5} from './system-scene-starvis2r5-contract';

/** 31.4d: the APPROVED active laboratory silhouette is the 3D depiction,
 * including sphere, main disk, upper lens and lateral bands. In the snapshot
 * that disk is explicitly ILLUSTRATIVE, not evidence of physical accretion.
 * A physical emission channel remains null unless separately resolved. */
export function createCompactHostLaboratoryVisual(
  kind: ExtremeTypeValue,
  proceduralIdentity: string,
  radiusScene: number,
  accretionLuminositySolar: number | null,
  hasOrbitingPlanets: boolean = true,
): LaboratoryCompactSceneGraph {
  const sampleIndex = compactHostVisualSampleIndex(proceduralIdentity);
  let graph: LaboratoryCompactSceneGraph;
  let canonicalRadius: number;
  if (kind === ExtremeType.STELLAR_MASS_BLACK_HOLE) {
    // R3: an isolated remnant is *dark*, not an orange accretion diagram.
    // Keep the canonical laboratory renderer for the disk-bearing scenario.
    graph = hasOrbitingPlanets
      ? BlackHoleLaboratoryRender.createSceneGraph(blackHoleLaboratoryModel(kind, sampleIndex), false)
      : isolatedBlackHoleLensSTARVIS2R3();
    canonicalRadius = 0.82;
  } else if (kind === ExtremeType.NEUTRON_STAR || kind === ExtremeType.PULSAR ||
    kind === ExtremeType.MILLISECOND_PULSAR || kind === ExtremeType.MAGNETAR) {
    const labModel = neutronStarLaboratoryModel(kind, sampleIndex);
    graph = NeutronStarLaboratoryRender.createSceneGraph(labModel);
    // Increase actual photospheric shader emission, NOT just surrounding
    // sprites. Each graph owns its laboratory materials and is disposed on
    // scene exit, so neither the laboratory nor another star is affected.
    const coreScale = compactCoreEmissionScaleSTARVIS2R5(kind);
    graph.root.traverse(child => {
      if (!(child instanceof THREE.Mesh)) return;
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      for (const material of materials) {
        if (material instanceof THREE.ShaderMaterial) {
          const brightness = material.uniforms['uBrightness'];
          if (brightness && typeof brightness.value === 'number') {
            brightness.value *= coreScale;
          }
        } else if (material instanceof THREE.MeshPhysicalMaterial) {
          material.emissiveIntensity *= coreScale;
        }
      }
    });
    graph.root.userData['genesisCompactCoreScaleSTARVIS2R5'] = coreScale;
    graph.root.userData['genesisLaboratoryRotationSeconds'] = labModel.visualRotationSeconds;
    canonicalRadius = 0.78;
  } else {
    throw new RangeError(`31.4c unsupported compact host: ${kind}`);
  }
  graph.root.scale.setScalar(radiusScene / canonicalRadius);
  graph.root.name = `GENESIS/compact-host/${kind}/${sampleIndex}`;
  return graph;
}

/** Dark event horizon with a low-opacity lensing boundary. This is an
 * illustrative silhouette, not a simulated background-image ray tracer. */
function isolatedBlackHoleLensSTARVIS2R3(): LaboratoryCompactSceneGraph {
  const root = new THREE.Group();
  const horizon = new THREE.Mesh(new THREE.SphereGeometry(0.82, 64, 48),
    new THREE.MeshBasicMaterial({color:0x010205, toneMapped:false}));
  horizon.name='Horizonte oscuro sin disco de acreción';
  const lensMaterial = new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:true,toneMapped:false,
    uniforms:{uLensingColor:{value:new THREE.Color('#6D8796')}},
    vertexShader:`varying vec2 vLensUv;
      void main(){vLensUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`uniform vec3 uLensingColor;varying vec2 vLensUv;
      void main(){
        vec2 q=(vLensUv-0.5)*3.6;
        float r=length(q);
        float arc=smoothstep(0.80,0.92,r)*(1.0-smoothstep(0.98,1.17,r));
        float haze=smoothstep(0.79,0.86,r)*(1.0-smoothstep(1.25,1.65,r));
        float alpha=0.19*arc+0.035*haze;
        gl_FragColor=vec4(uLensingColor,alpha);
      }`,
  });
  const lens=new THREE.Mesh(new THREE.PlaneGeometry(3.6,3.6),lensMaterial);
  lens.name='Anillo tenue de lente gravitacional';
  lens.position.z=-0.04;
  lens.renderOrder=0;
  horizon.renderOrder=1;
  root.add(lens,horizon);
  return {root,update:()=>{},dispose:()=>disposeLaboratoryCompactGraph(root)};
}

/** Deterministic presentation choice, independent of physics or PRNG streams. */
export function compactHostVisualSampleIndex(proceduralIdentity: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < proceduralIdentity.length; i += 1) {
    hash = Math.imul(hash ^ proceduralIdentity.charCodeAt(i), 0x01000193);
  }
  return (hash >>> 0) % 8;
}

/** Camera-stable laboratory projection: the entire canonical BH geometry,
 * including the tilted main disk, rotates as one visual unit with the camera.
 * Only this presentation group rotates; no physical orbit or camera changes.
 * Works even when SystemScene's presentationRoot has its own axial tilt. */
export function orientCompactBlackHoleToCamera(
  root: THREE.Group,
  camera: THREE.Camera,
): void {
  if (root.parent === null) throw new Error('Compact BH visual must be mounted before orientation.');
  root.parent.updateWorldMatrix(true, false);
  camera.updateWorldMatrix(true, false);
  const parentWorld = root.parent.getWorldQuaternion(new THREE.Quaternion());
  const cameraWorld = camera.getWorldQuaternion(new THREE.Quaternion());
  root.quaternion.copy(parentWorld.invert().multiply(cameraWorld));
}
