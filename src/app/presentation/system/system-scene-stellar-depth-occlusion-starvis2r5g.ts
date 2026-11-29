import * as THREE from 'three';

/**
 * STARVIS.2R5g/R5i — A visible photosphere can fade into its corona, but its
 * projected solid disk must still occlude objects behind it.
 *
 * The photospheric ShaderMaterial is intentionally transparent for the soft
 * limb. Transparent objects are drawn AFTER opaque planets, so the shader
 * alone cannot hide a planet behind the star, irrespective of depthTest.
 *
 * This invisible, opaque-queue depth prepass uses the EXACT same geometry,
 * transform and scale as the photosphere. It must cover the whole solid stellar
 * disk: shrinking it exposes objects at the limb. STARVIS.2R5i instead fixes
 * the dark fringe in the visible photospheric shader. The prepass never writes
 * color; no new geometry/texture is created.
 */
export function createStellarPhotosphereDepthOccluderSTARVIS2R5g(
  photosphere: THREE.Mesh,
): THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> {
  const depthMaterial = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthTest: true,
    depthWrite: true,
    transparent: false,
    side: THREE.FrontSide,
    // Push the invisible depth slightly behind the luminous surface so the
    // separate shader pass reliably passes LessEqual depth tests on WebGL2.
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });

  const occluder = new THREE.Mesh(
    photosphere.geometry as THREE.BufferGeometry,
    depthMaterial,
  );
  occluder.name = `${photosphere.name} depth occluder`;
  occluder.position.copy(photosphere.position);
  occluder.quaternion.copy(photosphere.quaternion);
  occluder.scale.copy(photosphere.scale);
  occluder.renderOrder = -1;
  // Invisible to pointer picking, not to the renderer's depth buffer.
  occluder.raycast = () => {};
  return occluder;
}

/** Called on an actual LOD transition, not once per animation frame. */
export function syncStellarPhotosphereDepthOccluderSTARVIS2R5g(
  photosphere: THREE.Mesh,
  occluder: THREE.Mesh,
): void {
  occluder.geometry = photosphere.geometry;
  occluder.scale.copy(photosphere.scale);
  occluder.position.copy(photosphere.position);
  occluder.quaternion.copy(photosphere.quaternion);
}
