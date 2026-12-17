import type { EclipsePointR8, EclipseSphereR8 } from './system-scene-eclipses-orbvis1r8';

/** Contraluz exclusiva de la inspección nocturna de la ficha. No modifica
 * las coordenadas astronómicas ni la iluminación normal del sistema. */
export function previewRingBacklightRINGVIS1HF3(
  hostCenter: EclipsePointR8,
  cameraCenter: EclipsePointR8,
  source: EclipseSphereR8,
): { direction: EclipsePointR8; sphere: EclipseSphereR8 } | null {
  const dx = hostCenter[0] - cameraCenter[0];
  const dy = hostCenter[1] - cameraCenter[1];
  const dz = hostCenter[2] - cameraCenter[2];
  const length = Math.hypot(dx, dy, dz);
  // The packed source is expressed in native host radii, relative to host.
  const distance = Math.hypot(...source.center);
  if (!Number.isFinite(length) || length <= 0 || !Number.isFinite(distance) ||
      !Number.isFinite(source.radius) || source.radius <= 0 || distance <= source.radius) return null;
  const direction: EclipsePointR8 = [dx / length, dy / length, dz / length];
  return { direction, sphere: { ...source,
    center: [direction[0] * distance, direction[1] * distance, direction[2] * distance] } };
}
