import * as THREE from 'three';

/**
 * STARVIS.2R5m — Refracción de las estrellas del fondo, EXCLUSIVA de
 * agujeros negros oscuros sin disco ni planetas orbitales.
 *
 * No render target, no nuevo contexto, no textura capturada. Los mismos
 * puntos del firmamento se desplazan en el vertex shader únicamente cuando
 * están DETRÁS del agujero negro en la vista actual. Los demás objetos,
 * cuerpos, órbitas, la fotosfera y los discos activos permanecen intactos.
 */
export const STARVIS2R5M_OUTER_RADIUS_RATIO = 1.30;
export const STARVIS2R5M_MAX_ISOLATED_LENSES = 3;
/** Fracción de la anchura de la corona usada para desplazamiento máximo. */
export const STARVIS2R5M_BEND_FRACTION = 0.36;

export interface IsolatedBlackHoleLensSTARVIS2R5m {
  /** Grupo del anfitrión en coordenadas del mundo Three.js. */
  readonly object: THREE.Object3D;
  /** Radio de su horizonte visible, NO del halo ni de la órbita. */
  readonly horizonRadiusScene: number;
}

export interface BackdropBlackHoleLensingSTARVIS2R5m {
  /** Actualizar después del movimiento de cámara/host y antes del render. */
  update(camera: THREE.PerspectiveCamera, sources: readonly IsolatedBlackHoleLensSTARVIS2R5m[]): void;
  /** Datos visibles para aserciones sin montar un canvas WebGL. */
  readonly lenses: readonly THREE.Vector4[];
  readonly count: number;
}

/**
 * La distancia radial usa coordenadas de pantalla con el aspecto corregido:
 * xNDC * aspect e yNDC equivalen a distancias en unidades de alto de viewport.
 * Así no se convierte una lente circular en una elipse al cambiar el tamaño.
 */
export function blackHoleLensRadiusSTARVIS2R5m(
  projectionY: number,
  visibleHorizonRadius: number,
  cameraDepth: number,
): number {
  if (!Number.isFinite(projectionY) || !Number.isFinite(visibleHorizonRadius) ||
      !Number.isFinite(cameraDepth) || cameraDepth <= 0 || visibleHorizonRadius <= 0) return 0;
  return Math.abs(projectionY) * visibleHorizonRadius / cameraDepth;
}

/** Cálculo de referencia de la misma envolvente implementada en GLSL. */
export function radialLensOffsetSTARVIS2R5m(
  radialDistance: number,
  horizonRadius: number,
): number {
  if (!Number.isFinite(radialDistance) || !Number.isFinite(horizonRadius) || horizonRadius <= 0) return 0;
  const width = horizonRadius * (STARVIS2R5M_OUTER_RADIUS_RATIO - 1);
  if (radialDistance <= horizonRadius || radialDistance >= horizonRadius + width) return 0;
  const phase = (radialDistance - horizonRadius) / width;
  const bend = Math.sin(Math.PI * phase);
  return width * STARVIS2R5M_BEND_FRACTION * bend * bend;
}

/**
 * Se injerta en PointsMaterial para conservar exactamente el aspecto,
 * la atenuación, el color y el contador original de estrellas del fondo.
 * No afecta a la cola de transparencia, a depthWrite ni a las estrellas
 * físicas. El shader se recompila una sola vez al instalarse.
 */
export function installBlackHoleBackdropLensingSTARVIS2R5m(
  material: THREE.PointsMaterial,
): BackdropBlackHoleLensingSTARVIS2R5m {
  const lensCenters = Array.from({ length: STARVIS2R5M_MAX_ISOLATED_LENSES },
    () => new THREE.Vector4());
  const lensUniform = { value: lensCenters };
  const countUniform = { value: 0 };
  const aspectUniform = { value: 1 };
  const formerOnBeforeCompile = material.onBeforeCompile.bind(material);
  const formerCacheKey = material.customProgramCacheKey.bind(material);

  material.onBeforeCompile = (shader, renderer) => {
    formerOnBeforeCompile(shader, renderer);
    shader.uniforms['uSTARVIS2R5mLensCenters'] = lensUniform;
    shader.uniforms['uSTARVIS2R5mLensCount'] = countUniform;
    shader.uniforms['uSTARVIS2R5mAspect'] = aspectUniform;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <common>',
      `#include <common>
      uniform vec4 uSTARVIS2R5mLensCenters[${STARVIS2R5M_MAX_ISOLATED_LENSES}];
      uniform float uSTARVIS2R5mLensCount;
      uniform float uSTARVIS2R5mAspect;`,
    );
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
      // Photons of the existing background starfield, not new point sprites.
      // Only stars farther from the camera than the isolated horizon bend.
      if (gl_Position.w > 0.0 && uSTARVIS2R5mLensCount > 0.5) {
        vec2 starNdc = gl_Position.xy / gl_Position.w;
        for (int i = 0; i < ${STARVIS2R5M_MAX_ISOLATED_LENSES}; ++i) {
          if (float(i) >= uSTARVIS2R5mLensCount) break;
          vec4 lens = uSTARVIS2R5mLensCenters[i]; // NDC x,y; radius; depth
          if (-mvPosition.z <= lens.w || lens.z <= 0.0) continue;
          vec2 fromLens = vec2(
            (starNdc.x - lens.x) * uSTARVIS2R5mAspect,
            starNdc.y - lens.y
          );
          float d = length(fromLens);
          float width = lens.z * ${Number((STARVIS2R5M_OUTER_RADIUS_RATIO - 1).toFixed(2))};
          if (d > lens.z && d < lens.z + width) {
            float t = (d - lens.z) / width;
            float wave = sin(3.141592653589793 * t);
            float bend = width * ${STARVIS2R5M_BEND_FRACTION.toFixed(2)} * wave * wave;
            vec2 outward = fromLens / max(d, 0.000001);
            starNdc += bend * vec2(outward.x / uSTARVIS2R5mAspect, outward.y);
          }
        }
        gl_Position.xy = starNdc * gl_Position.w;
      }`,
    );
  };
  material.customProgramCacheKey = () => `${formerCacheKey()}|GENESIS-STARVIS2R5m-lens-v1`;
  material.needsUpdate = true;

  const center = new THREE.Vector3();
  const cameraCenter = new THREE.Vector3();
  const projectedCenter = new THREE.Vector3();
  const worldScale = new THREE.Vector3();
  return {
    get lenses() { return lensCenters; },
    get count() { return countUniform.value; },
    update(camera, sources) {
      // The renderer updates these anyway. Needed before uploading uniforms.
      if (sources.length === 0) {
        countUniform.value = 0;
        return;
      }
      camera.updateMatrixWorld(true);
      aspectUniform.value = Math.max(0.01, camera.aspect);
      let used = 0;
      for (const source of sources) {
        if (used >= STARVIS2R5M_MAX_ISOLATED_LENSES) break;
        source.object.updateWorldMatrix(true, false);
        source.object.getWorldPosition(center);
        source.object.getWorldScale(worldScale);
        cameraCenter.copy(center).applyMatrix4(camera.matrixWorldInverse);
        const depth = -cameraCenter.z;
        if (depth <= camera.near || depth >= camera.far) continue;
        const radiusWorld = source.horizonRadiusScene *
          Math.max(Math.abs(worldScale.x), Math.abs(worldScale.y), Math.abs(worldScale.z));
        const radius = blackHoleLensRadiusSTARVIS2R5m(
          camera.projectionMatrix.elements[5]!, radiusWorld, depth,
        );
        if (radius <= 0) continue;
        const projected = projectedCenter.copy(center).project(camera);
        const maxScreenOffset = radius * STARVIS2R5M_OUTER_RADIUS_RATIO;
        if (Math.abs(projected.x) > 1 + maxScreenOffset / aspectUniform.value ||
            Math.abs(projected.y) > 1 + maxScreenOffset) continue;
        lensCenters[used]!.set(projected.x, projected.y, radius, depth);
        used++;
      }
      countUniform.value = used;
      for (let i = used; i < lensCenters.length; ++i) lensCenters[i]!.set(0, 0, 0, 0);
    },
  };
}
