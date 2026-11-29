import * as THREE from 'three';

/**
 * STARVIS.2R5k — The stellar photosphere is a single solid depth-writing
 * surface. Corona/bloom/glare remain separate additive sprites.
 *
 * No colorless duplicate mesh or polygon-offset prepass is needed.
 */
export const STELLAR_SOLID_PHOTOSPHERE_DEPTH_STARVIS2R5K = Object.freeze({
  transparent: false,
  depthWrite: true,
  depthTest: true,
  side: THREE.FrontSide,
} satisfies Pick<THREE.ShaderMaterialParameters,
  'transparent' | 'depthWrite' | 'depthTest' | 'side'>);
