/** 39.1-HF4 — Densidad espacial del terreno local, independiente de cámara.
 * Conserva todos los radios originales y los vértices del núcleo colonial.
 * Los anillos exteriores se refinan radial y angularmente; una transición
 * 1:2 comparte aristas, sin grietas ni vértices colgantes. No modifica alturas.
 */
export const SURFACE_TERRAIN_MAX_VERTICES_39=112_000;
const TAU=2*Math.PI;
export interface SurfaceTerrainRing39 {
 readonly radius:number;
 readonly sectors:number;
 readonly offset:number;
}
export interface SurfaceTerrainLayout39 {
 readonly rings:readonly SurfaceTerrainRing39[];
 readonly vertexCount:number;
 readonly targetSpacing:number;
}

/** Each original near ring is retained verbatim (also in the compact
 * support-only reconstruction HF3). The resource budget bounds the entire
 * parcel, not a per-frame camera-dependent LOD. Units: local footprints. */
export function surfaceTerrainLayout39(
 radii:readonly number[],nearRings:number,baseSectors:number,
):SurfaceTerrainLayout39{
 const outer=radii[radii.length-1]??0;
 let spacing=Math.max(4.5,outer/160);
 const build=():SurfaceTerrainLayout39=>{
  const rings:SurfaceTerrainRing39[]=[];
  let offset=1,sectors=baseSectors,previous=0;
  for(let i=0;i<radii.length;i++){
   const radius=radii[i]!;
   const count=i<nearRings?1:Math.max(1,Math.ceil((radius-previous)/spacing));
   for(let j=1;j<=count;j++){
    // Avoid re-rounding original radii: compact and full near geometry match.
    const r=j===count?radius:previous+(radius-previous)*j/count;
    if(i>=nearRings&&TAU*r/sectors>spacing)sectors*=2;
    rings.push({radius:r,sectors,offset});offset+=sectors;
   }
   previous=radius;
  }
  return {rings,vertexCount:offset,targetSpacing:spacing};
 };
 let layout=build();
 while(layout.vertexCount>SURFACE_TERRAIN_MAX_VERTICES_39){
  spacing*=1.15;layout=build();
 }
 return layout;
}
const vertex=(ring:SurfaceTerrainRing39,i:number)=>ring.offset+i%ring.sectors;
/** Positive Y winding. A doubled outer ring divides each coarse sector into
 * three triangles, using the same two coarse endpoints on the shared edge. */
export function surfaceTerrainBandTriangles39(
 inner:SurfaceTerrainRing39,outer:SurfaceTerrainRing39,j:number,
):readonly number[]{
 const a=vertex(inner,j),b=vertex(inner,j+1);
 if(inner.sectors===outer.sectors){
  const c=vertex(outer,j),d=vertex(outer,j+1);
  return [a,b,c,b,d,c];
 }
 const c=vertex(outer,2*j),m=vertex(outer,2*j+1),d=vertex(outer,2*j+2);
 return [a,b,m,a,m,c,b,d,m];
}
export function surfaceTerrainIndices39(layout:SurfaceTerrainLayout39):number[]{
 const {rings}=layout,first=rings[0];
 if(!first)return [];
 const result:number[]=[];
 for(let j=0;j<first.sectors;j++)result.push(0,vertex(first,j+1),vertex(first,j));
 for(let i=1;i<rings.length;i++){
  const inner=rings[i-1]!,outer=rings[i]!;
  for(let j=0;j<inner.sectors;j++)result.push(...surfaceTerrainBandTriangles39(inner,outer,j));
 }
 return result;
}
// PERF.1: base connectivity depends on sectors and offsets, not geography,
// seed or heights. Share at most three immutable index arrays. Refinement
// copies its input; Three builds a separate typed index buffer for each mesh.
const topologyCachePERF1=new Map<string,number[]>();
export function surfaceTerrainIndicesPERF1(layout:SurfaceTerrainLayout39):number[]{
 const key=layout.rings.map(r=>`${r.sectors}:${r.offset}`).join('/');
 const cached=topologyCachePERF1.get(key);if(cached)return cached;
 const result=surfaceTerrainIndices39(layout);Object.freeze(result);
 if(topologyCachePERF1.size>=3)topologyCachePERF1.delete(topologyCachePERF1.keys().next().value!);
 topologyCachePERF1.set(key,result);return result;
}
/** The actual edge is a chord, not the circumcircle. Using chord radii keeps
 * building/rock contacts on the very triangles that are rendered, including
 * a point near a transition or the azimuth seam. */
export function surfaceTerrainChordRadius39(ring:SurfaceTerrainRing39,angle:number):number{
 const step=TAU/ring.sectors;
 const sector=Math.floor(angle/step);
 return ring.radius*Math.cos(step*.5)/Math.cos(angle-(sector+.5)*step);
}
export function surfaceTerrainContactTriangles39(layout:SurfaceTerrainLayout39,x:number,z:number):readonly number[]{
 if(!Number.isFinite(x)||!Number.isFinite(z))return [];
 const {rings}=layout,last=rings[rings.length-1];
 if(!last)return [];
 const r=Math.hypot(x,z),angle=(Math.atan2(z,x)+TAU)%TAU;
 if(r>surfaceTerrainChordRadius39(last,angle)+1e-9)return [];
 let lo=0,hi=rings.length-1;
 while(lo<hi){
  const mid=(lo+hi)>>>1;
  if(r<=surfaceTerrainChordRadius39(rings[mid]!,angle))hi=mid;else lo=mid+1;
 }
 const outer=rings[lo]!;
 if(lo===0){
  const j=Math.min(outer.sectors-1,Math.floor(angle/TAU*outer.sectors));
  return [0,vertex(outer,j+1),vertex(outer,j)];
 }
 const inner=rings[lo-1]!;
 const j=Math.min(inner.sectors-1,Math.floor(angle/TAU*inner.sectors));
 return surfaceTerrainBandTriangles39(inner,outer,j);
}
/** Detail is not faded before the end of the actual high-detail mesh.
 * The original smooth .74..1 optical transition remains outside its rim. */
export function surfaceTerrainDetailExtent39(legacyExtent:number,patchRadius:number|undefined):number{
 return Math.max(legacyExtent,(patchRadius??0)/.74);
}
