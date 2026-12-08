/** 39.1: coordinate contract, independent of camera, clock, and rendering LOD. */
export const SURFACE_GENERATION_VERSION_39 = '39.1/v1' as const;
export const SURFACE_COORDINATE_SCALE_39 = 10_000;
export const SURFACE_LODS_39 = ['REGIONAL', 'LOCAL', 'DETAIL'] as const;
export type SurfaceLod39 = typeof SURFACE_LODS_39[number];
export interface SurfaceCoordinate39 { readonly latitude: number; readonly longitude: number; }
export interface SurfaceRegion39 extends SurfaceCoordinate39 {
  readonly worldKey: string; readonly worldVariant: number;
  readonly version: typeof SURFACE_GENERATION_VERSION_39;
  readonly lod: SurfaceLod39; readonly seed: number; readonly key: string;
}
const scale = SURFACE_COORDINATE_SCALE_39;
const zero = (n: number) => n === 0 ? 0 : n;
export function surfaceCoordinate39(latitude: number, longitude: number): SurfaceCoordinate39 | null {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90) return null;
  const lat = zero(Math.round(latitude * scale) / scale);
  const wrapped = ((longitude % 360 + 180) % 360 + 360) % 360 - 180;
  let lon = zero(Math.round(wrapped * scale) / scale);
  if (lon === 180) lon = -180;
  if (Math.abs(lat) === 90) lon = 0;
  return Object.freeze({latitude: lat, longitude: lon});
}
/** Atlas convention: u=atan2(z,-x)/(2π), north at +Y. */
export function surfaceDirection39(coordinate: SurfaceCoordinate39): readonly [number, number, number] {
  const lat = coordinate.latitude * Math.PI / 180, lon = coordinate.longitude * Math.PI / 180;
  if (Math.abs(coordinate.latitude) === 90) return [0, Math.sign(coordinate.latitude), 0];
  return [-Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)];
}
export function surfaceCoordinateFromDirection39(x: number, y: number, z: number): SurfaceCoordinate39 | null {
  const norm = Math.hypot(x, y, z);
  if (!Number.isFinite(norm) || norm <= 0) return null;
  return surfaceCoordinate39(Math.asin(Math.max(-1, Math.min(1, y / norm))) * 180 / Math.PI,
    Math.atan2(z, -x) * 180 / Math.PI);
}
function hash39(key: string): number {
  let hash = 2166136261;
  for (let i=0;i<key.length;i++) hash = Math.imul(hash ^ key.charCodeAt(i), 16777619);
  return hash >>> 0;
}
export function surfaceRegion39(worldKey: string, worldVariant: number, latitude: number, longitude: number,
  lod: SurfaceLod39 = 'LOCAL'): SurfaceRegion39 | null {
  const coord = surfaceCoordinate39(latitude, longitude);
  if (!coord || !worldKey.trim() || !Number.isInteger(worldVariant) || worldVariant < 0 || worldVariant > 0xffffffff || !SURFACE_LODS_39.includes(lod)) return null;
  const identity = JSON.stringify([SURFACE_GENERATION_VERSION_39,worldKey,worldVariant,Math.round(coord.latitude*scale),Math.round(coord.longitude*scale)]);
  // LOD changes rendering density, not the underlying region seed.
  return Object.freeze({...coord,worldKey,worldVariant,version:SURFACE_GENERATION_VERSION_39,lod,seed:hash39(identity),key:identity});
}
/** Stable future chunk identity; no streaming or geometric seam contract until 39.8/9. */
export function surfaceChunkKey39(region: SurfaceRegion39, east: number, north: number, lod: SurfaceLod39): string | null {
  return Number.isSafeInteger(east)&&Number.isSafeInteger(north)&&SURFACE_LODS_39.includes(lod)
    ? JSON.stringify([region.key,lod,east,north]) : null;
}
