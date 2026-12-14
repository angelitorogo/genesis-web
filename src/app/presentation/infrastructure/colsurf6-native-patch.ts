/** GENESIS COLSURF.6G — parche local físicamente apoyado en la MISMA superficie
 * del planeta o de la luna. Sin capas de horizonte, placas transparentes ni cintas flotantes.
 * El material del parche se reconcilia posteriormente con el del globo.
 */
import * as THREE from 'three';
import {surfaceNativeRayIndexHF4f} from './surface-native-ray-index-hf4f-39';
import {urbanReliefHeightHF4R2} from './surface-urban-relief-hf4r2-39';
import {surfaceLunarNormals39} from './surface-lunar-normal-39';
import {sampleSurfaceGeology39,geologyHeightScene39,surfaceGeologyVisualGain39,createSurfaceMineralSampler39,surfaceGeologySettlementBlend39,lunarSphereTop39,lunarUnwrapLongitude39,lunarDryDatumEnabled39,lunarBodyDatum39,lunarLocalDatum39,lunarSignedHeightScene39,type LunarSettlementDatum39,type SurfaceMineralAtlas39} from './surface-global-geology-39';
import {aqua1Geography,aqua1Water,type Aqua1Geography,type Aqua1Water} from './colsurf-aqua1-water';
import {aqua1BedHeight,aqua1Classify} from './colsurf-aqua1-field';
import {colsurf6SampleTerrain,type Colsurf6TerrainFieldInput,type Colsurf6TerrainFieldSample} from './colsurf6-heightfield';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
import {colsurf3LocalityProfile} from './colsurf3-colonial-geology';
import {surfaceTerrainLayout39,surfaceTerrainIndices39,surfaceTerrainContactTriangles39} from './surface-terrain-detail-39';
import {colsurf6iOrganicRockGeometry,colsurf6iRockHash,colsurf6iContactOnTriangle,type Colsurf6IRenderedContact,type Colsurf6IRockFamily,type Colsurf6IRockLod} from './colsurf6i-organic-rocks';

export interface Colsurf6NativePatch {
 readonly terrain:THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
 readonly rocks:readonly THREE.InstancedMesh[];
 /** Support-only reconstruction uses the exact near rings without water/rocks. */
 readonly supportGeography39?:Aqua1Geography;
 readonly aqua?:Readonly<{geography:Aqua1Geography;water:Aqua1Water}>;
 /** Posición y normal reales interpoladas de los triángulos renderizados. */
 sampleSurfaceAt(x:number,z:number):Colsurf6IRenderedContact|null;
 /** Exact water height on the same rendered terrain triangle (null on dry ground). */
 sampleWaterAt39?(x:number,z:number):number|null;
 readonly radiusFootprints:number;
 /** Actual final polygon resolution, used by the native globe cut. */
 readonly outerSectors39?:number;
 readonly triangles:number;
 readonly diagnostics:Readonly<{status:'ACTIVE';maxReliefFootprints:number;rockCount:number;supportSamples:number;foundationLiftFootprints:number;rockFamilies:number}>;
 dispose():void;
}
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const UV=(v:THREE.Vector3):readonly [number,number]=>{
 const len=Math.max(v.length(),1e-10);
 return [((Math.atan2(v.z,-v.x)/(2*Math.PI))%1+1)%1,
   .5+Math.asin(clamp(v.y/len,-1,1))/Math.PI];
};
/** Project in site space against the actual preview mesh, not an ideal sphere.
 * A non-rendered DOUBLE-SIDED raycast proxy prevents backface misses when the
 * colonial anchor lies just inside a low-poly preview sphere.
 */
export function attachColsurf6NativePatch(
 surface:THREE.Mesh,site:THREE.Object3D,footprint:number,radius:number,seed:number,
 environment:Colsurf3Environment,
 naturalRegion39=false,
 supportOnly39=false,
):Colsurf6NativePatch|null{
 if(!(surface.geometry instanceof THREE.BufferGeometry)||
    !Number.isFinite(radius)||radius<=0||!Number.isFinite(footprint)||footprint<=0||
    footprint/radius>.025)return null;
 site.updateWorldMatrix(true,false);surface.updateWorldMatrix(true,false);
 const originalMaterial=surface.material;
 if(Array.isArray(originalMaterial)||!(originalMaterial instanceof THREE.MeshStandardMaterial))return null;
 const proxyMaterial=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const proxy=new THREE.Mesh(surface.geometry,proxyMaterial);
 proxy.matrixAutoUpdate=false;proxy.matrix.copy(surface.matrixWorld);proxy.matrixWorld.copy(surface.matrixWorld);
 // The 45x45 support grid used to traverse the whole native globe for
 // every ray. Index its projected triangles once, without changing the exact
 // Three.js raycast, the original geometry or any sampling coordinates.
 const nativeGeometry=surface.geometry;
 const nativePosition=nativeGeometry.getAttribute('position'),nativeIndex=nativeGeometry.getIndex();
 const nativeCount=nativeIndex?.count??nativePosition?.count??0;
 let rayIndex:ReturnType<typeof surfaceNativeRayIndexHF4f>=null;
 let candidateGeometry:THREE.BufferGeometry|null=null;
 let lastCandidates:Uint32Array|null=null;
 if(nativePosition&&nativeGeometry.drawRange.start===0&&nativeGeometry.drawRange.count>=nativeCount&&
    Object.keys(nativeGeometry.morphAttributes).length===0){
   const transform=site.matrixWorld.clone().invert().multiply(surface.matrixWorld),point=new THREE.Vector3();
   const positions=new Float64Array(nativePosition.count*3);
   for(let i=0;i<nativePosition.count;i++){point.set(nativePosition.getX(i),nativePosition.getY(i),nativePosition.getZ(i)).applyMatrix4(transform);positions[i*3]=point.x;positions[i*3+1]=point.y;positions[i*3+2]=point.z;}
   const indices=nativeIndex?Uint32Array.from({length:nativeIndex.count},(_,i)=>nativeIndex.getX(i)):null;
   rayIndex=surfaceNativeRayIndexHF4f(positions,indices);
   if(rayIndex){
     candidateGeometry=new THREE.BufferGeometry();
     for(const [name,attribute] of Object.entries(nativeGeometry.attributes))candidateGeometry.setAttribute(name,attribute);
     if(!nativeGeometry.boundingSphere)nativeGeometry.computeBoundingSphere();
     candidateGeometry.boundingSphere=nativeGeometry.boundingSphere?.clone()??null;
     candidateGeometry.boundingBox=nativeGeometry.boundingBox?.clone()??null;
   }
 }
 const disposeProxy=()=>{proxy.geometry=nativeGeometry;candidateGeometry?.dispose();candidateGeometry=null;rayIndex=null;lastCandidates=null;proxyMaterial.dispose();};
 const raycaster=new THREE.Raycaster();
 const down=new THREE.Vector3(0,-1,0).transformDirection(site.matrixWorld);
 const originY=radius*.45;
 const worldOrigin=new THREE.Vector3();
 const probeHeight=(x:number,z:number):number|null=>{
   const epsilon=radius*.000003;
   // En el polo exacto pueden coincidir vértices degenerados de SphereGeometry.
   // Dos pruebas desplazadas de forma despreciable evitan falsos negativos.
   for(const [ox,oz] of [[0,0],[epsilon,0],[0,epsilon]] as const){
     worldOrigin.copy(site.localToWorld(new THREE.Vector3(x+ox,originY,z+oz)));
     raycaster.set(worldOrigin,down);raycaster.near=0;raycaster.far=radius*2;
     const candidates=rayIndex?.query(x+ox,z+oz);
     let hit:THREE.Intersection|undefined;
     if(candidateGeometry&&candidates?.length){
       if(lastCandidates!==candidates){candidateGeometry.setIndex(new THREE.BufferAttribute(candidates,1));lastCandidates=candidates;}
       proxy.geometry=candidateGeometry;
       hit=raycaster.intersectObject(proxy,false)[0];
     }
     // Exact fallback for unusual/degenerate geometry and numerical misses.
     if(!hit){proxy.geometry=nativeGeometry;hit=raycaster.intersectObject(proxy,false)[0];}
     if(!hit)continue;
     const y=site.worldToLocal(hit.point.clone()).y;
     if(Number.isFinite(y))return y;
   }
   return null;
 };
 // COLSURF.6H: cobertura continua hasta detrás del horizonte aparente.
 // La distancia de horizonte es mucho mayor que las antiguas 165 huellas.
 // Un SOLO dominio radial evita islotes o anillos geométricos independientes.
 const siteToSurface=new THREE.Matrix4().copy(surface.matrixWorld).invert().multiply(site.matrixWorld);
 const centre=site.worldToLocal(surface.getWorldPosition(new THREE.Vector3()));
 const aquaCandidate=aqua1Geography(originalMaterial.map,siteToSurface,centre,radius,footprint);
 let outer=Math.min(850,radius*.32/footprint);
 const extendedOuter=Math.min(radius*.60/footprint,Math.max(outer,Math.sqrt(2*radius/footprint*42)*1.45+30));
 const NEAR_RINGS=52,MIDDLE_RINGS=74,SECTORS=168;
 const FULL_RINGS=NEAR_RINGS+MIDDLE_RINGS;
 const radiusAt39=(i:number,extent:number,wet:boolean):number=>{
   const near=Math.min(115,extent*.28);
   if(wet&&near>5&&i<NEAR_RINGS)
     return i<18?5*Math.pow((i+1)/18,1.45):5+(near-5)*Math.pow((i-17)/(NEAR_RINGS-18),1.2);
   return i<NEAR_RINGS?near*Math.pow((i+1)/NEAR_RINGS,1.18)
     :near+(extent-near)*Math.pow((i-NEAR_RINGS+1)/MIDDLE_RINGS,1.24);
 };
 // Inspect the same atlas in all azimuths, not an arbitrary rotated shoreline.
 let aqua:Aqua1Geography|null=null;
 let waterTint:string|null=null;
 if(aquaCandidate){
   if(aquaCandidate.centreWet){aqua=aquaCandidate;waterTint=aqua.colorAt(0,0); }
   else for(let j=1;j<=16&&!aqua;j++)for(let i=0;i<64;i++){
     const r=extendedOuter*footprint*j/16,a=i*Math.PI/32;
     if(aquaCandidate.shore(r*Math.cos(a),r*Math.sin(a))>0){aqua=aquaCandidate;waterTint=aqua.colorAt(r*Math.cos(a),r*Math.sin(a));break;}
   }
   // A narrow inlet or small lake may fall between the old 16x64 probes.
   // Check the actual prospective mesh vertices before declaring it dry.
   // Full and support-only builds use the same test and near-ring layout.
   if(!aqua){
     const prospective=surfaceTerrainLayout39(Array.from({length:FULL_RINGS},(_,i)=>radiusAt39(i,extendedOuter,true)),NEAR_RINGS,SECTORS);
     findWet:for(const ring of prospective.rings)for(let j=0;j<ring.sectors;j++){
       const a=j/ring.sectors*Math.PI*2,x=ring.radius*footprint*Math.cos(a),z=ring.radius*footprint*Math.sin(a);
       if(aquaCandidate.shore(x,z)>0){aqua=aquaCandidate;waterTint=aqua.colorAt(x,z);break findWet;}
     }
   }
 }
 if(aqua)outer=extendedOuter;
 let valid=false;
 for(let attempt=0;attempt<5;attempt++){
   if(outer<8)break;
   const centreSupported=probeHeight(0,0)!==null;
   let hits=centreSupported?1:0;
   for(let i=0;i<12;i++){
     const a=i*Math.PI/6;
     if(probeHeight(Math.cos(a)*outer*footprint,Math.sin(a)*outer*footprint)!==null)hits++;
   }
   if(hits>=12&&(!environment.moon||centreSupported)){valid=true;break;}
   outer*=.70;
 }
 if(!valid){
   disposeProxy();
   site.userData['colsurf6TerrainDiagnostics']=Object.freeze({
     status:'SKIPPED' as const,reason:'NO_NATIVE_SURFACE_INTERSECTIONS',
     requestedFootprints:outer,
   });
   return null;
 }
 const GRID=45;
 const nativeGrid:(number|null)[][]=[];
 let supportSamples=0;
 for(let iz=0;iz<GRID;iz++){
   const row:(number|null)[]=[];
   for(let ix=0;ix<GRID;ix++){
     const x=(-outer+2*outer*ix/(GRID-1))*footprint;
     const z=(-outer+2*outer*iz/(GRID-1))*footprint;
     const height=probeHeight(x,z);
     row.push(height);if(height!==null)supportSamples++;
   }
   nativeGrid.push(row);
 }
 // An irregular moon may have no real surface in some directions. Refuse
 // unsupported lunar triangles instead of filling those holes with a plane.
 if(environment.moon&&nativeGrid.some((row,iz)=>row.some((height,ix)=>
   height===null&&Math.hypot(-1+2*ix/(GRID-1),-1+2*iz/(GRID-1))<=1.08))){
   disposeProxy();
   site.userData['colsurf6TerrainDiagnostics']=Object.freeze({
     status:'SKIPPED' as const,reason:'INCOMPLETE_LUNAR_NATIVE_SUPPORT',requestedFootprints:outer,
   });
   return null;
 }
 const nativeBaseAt39=(x:number,z:number,exact=false):number=>{
   if(exact){const direct=probeHeight(x*footprint,z*footprint);if(direct!==null)return direct;}
   const gx=clamp((x/outer+1)*.5*(GRID-1),0,GRID-1);
   const gz=clamp((z/outer+1)*.5*(GRID-1),0,GRID-1);
   const a=Math.min(GRID-2,Math.floor(gx)),b=Math.min(GRID-2,Math.floor(gz));
   const tx=gx-a,tz=gz-b;
   const p=nativeGrid[b]![a]!,q=nativeGrid[b]![a+1]!,
         r=nativeGrid[b+1]![a]!,s=nativeGrid[b+1]![a+1]!;
   if(p!==null&&q!==null&&r!==null&&s!==null)
     return ((p*(1-tx)+q*tx)*(1-tz)+(r*(1-tx)+s*tx)*tz);
   return probeHeight(x*footprint,z*footprint)??nativeGrid[Math.floor(GRID/2)]![Math.floor(GRID/2)]??0;
 };
 // In a regular moon the native globe is a coarse inscribed sphere. Its
 // triangle edges must not be inherited as artificial ridges. Reconstruct the
 // analytic base only if ALL native vertices lie on a common sphere. Fade
 // back to the real geometry at the patch boundary and built footprints.
 const dryLunarDatum39=!aqua&&environment.moon&&lunarDryDatumEnabled39(environment.globalGeology39);
 let lunarSphereRadius39:number|null=null;
 if(environment.moon&&environment.globalGeology39?.lunar39&&!aqua){
   const pos=surface.geometry.getAttribute('position');
   if(pos&&pos.count>0){
     let min=Infinity,max=0;
     for(let i=0;i<pos.count;i++){
       const rr=Math.hypot(pos.getX(i),pos.getY(i),pos.getZ(i));
       min=Math.min(min,rr);max=Math.max(max,rr);
     }
     if(max>0&&Number.isFinite(max)&&max-min<=max*1e-6)lunarSphereRadius39=(min+max)*.5;
   }
 }
 const baseDirectionHF2=new THREE.Vector3();
 const baseAt=(x:number,z:number,exact=false):number=>{
   const native=nativeBaseAt39(x,z,exact);
   if(lunarSphereRadius39===null)return native;
   const r=Math.hypot(x,z),boundary=1-smooth(outer*.80,outer*.96,r);
   if(boundary===0)return native;
   baseDirectionHF2.set(x*footprint,native,z*footprint).applyMatrix4(siteToSurface);
   const clearing=surfaceGeologySettlementBlend39(baseDirectionHF2.x,baseDirectionHF2.y,baseDirectionHF2.z,environment.globalGeologySettlements39??[]);
   const blend=dryLunarDatum39?boundary:boundary*Math.min(clearing,naturalRegion39?1:smooth(20,54,r));
   if(blend===0)return native;
   const spherical=lunarSphereTop39(siteToSurface.elements,lunarSphereRadius39,x*footprint,z*footprint);
   return spherical===null?native:native+Math.max(0,spherical-native)*blend;
 };
 const locality=colsurf3LocalityProfile(environment);
 const landform=locality.kind;
 const centreGround=baseAt(0,0,true);
 // La ficha sitúa las edificaciones en la esfera analítica; la esfera GPU de
 // 40x28 es facetada. Igualamos la cota del centro y degradamos la explanación
 // sobre la topografía NATIVA, sin desplazar la cámara ni las edificaciones.
 // Las bases existentes deben quedar por ENCIMA del terreno. La cota
 // central se coloca 1.2% de huella por debajo de las instalaciones;
 // la nivelación se disuelve antes de llegar a las lomas periféricas.
 const foundationLift=naturalRegion39?0:-centreGround-footprint*.025;
 const field:Colsurf6TerrainFieldInput={
   seed,radius:outer,landform,
   surfaceClass:environment.localGeographyClassCOLSURF6,
   surfaceStyle:environment.surfaceStyle,iceFraction01:environment.iceCoverage01,
   lunar:environment.moon,
   suppressSyntheticRoadHF6e:true,
   ...(naturalRegion39?{naturalRegion39:true}:{}),
 };
 // The old planet mesh is intentionally never modified. This is a high-density
 // native-conforming region whose displacement tapers continuously to zero.
 // HF4: conservar el núcleo de 52 anillos de COLSURF y refinar los 74
 // radios exteriores originales, con transición angular 1:2 sin T-junctions.
 // Presupuesto fijo de vértices y sin reconstrucción al mover la cámara.
 const RINGS=supportOnly39?NEAR_RINGS:FULL_RINGS;
 const nearLimit=Math.min(115,outer*.28);
 const radialAt=(i:number)=>radiusAt39(i,outer,aqua!==null);
 const layout39=surfaceTerrainLayout39(Array.from({length:RINGS},(_,i)=>radialAt(i)),NEAR_RINGS,SECTORS);
 const vertices:number[]=[];const uvs:number[]=[];const colors:number[]=[];
 const white=new THREE.Color('#ffffff');
 const tint=new THREE.Color(aqua?(aqua.centreWet?environment.baseColorHex:aqua.colorAt(0,0)??environment.baseColorHex):environment.localMineralTintHexCOLSURF6??environment.baseColorHex);
 const globalTint39=new THREE.Color(environment.baseColorHex);
 const iceTint39=new THREE.Color('#e3eaf0');
 const volcanicTint39=new THREE.Color('#6e6764');
 const rockTint=new THREE.Color('#b1a89d');
 const sedimentTint=new THREE.Color(environment.moon&&environment.globalGeology39?.lunar39?'#b5afa4':'#e4c5a0');
 // A high global ice fraction must never paint a locally ice-free atlas cell.
 const ice=environment.localGeographyClassCOLSURF6!==undefined?environment.localGeographyClassCOLSURF6==='ICE':environment.iceCoverage01>.65;
 const isDesert=environment.localGeographyClassCOLSURF6==='DESERT';
 const local=new THREE.Vector3(),onBody=new THREE.Vector3();
 let maxRelief=0;
 const worldGeology=environment.globalGeology39;
 const naturalLunar39=environment.moon&&!!worldGeology?.lunar39;
 const lunarUnwrap39=naturalLunar39&&!aqua&&originalMaterial.map?.wrapS===THREE.RepeatWrapping;
 const lunarReferenceU39=lunarUnwrap39?UV(new THREE.Vector3(0,nativeBaseAt39(0,0),0).applyMatrix4(siteToSurface))[0]:0;
 const visualReliefGain39=worldGeology?surfaceGeologyVisualGain39(worldGeology):1;
 const geologyDirection=new THREE.Vector3();
 const rawAtlas39=originalMaterial.map?.userData?.['genesisSolidSurfaceSourceVISSURF1'] as Partial<SurfaceMineralAtlas39>|undefined;
 const mineralSampler39=worldGeology&&rawAtlas39&&typeof rawAtlas39.width==='number'&&typeof rawAtlas39.height==='number'&&rawAtlas39.surfaceClassMask instanceof Uint8Array
   ?createSurfaceMineralSampler39({width:rawAtlas39.width,height:rawAtlas39.height,surfaceClassMask:rawAtlas39.surfaceClassMask,reliefRgba:rawAtlas39.reliefRgba}):null;
 // Same body-fixed datum for colonial, natural and support-only patches.
 // Precompute natural elevation at the real confirmed anchors once, rather
 // than re-evaluating the geological catalogue for each site per vertex.
 const lunarDatums39:LunarSettlementDatum39[]=[];
 if(dryLunarDatum39&&worldGeology){
   for(const anchor of environment.globalGeologySettlements39??[]){
     const mineral=mineralSampler39?.(anchor.x,anchor.y,anchor.z);
     const sample=sampleSurfaceGeology39(worldGeology,anchor.x,anchor.y,anchor.z,mineral);
     if(sample)lunarDatums39.push({...anchor,elevationMeters:sample.elevationMeters});
   }
 }
 const lunarDatum39=dryLunarDatum39&&worldGeology?lunarBodyDatum39(worldGeology,lunarDatums39):0;
 type TerrainSample39=Colsurf6TerrainFieldSample&{worldBlend?:number;iceWeight?:number;desertWeight?:number;volcanicWeight?:number};
 // The canonical field uses the body-space direction of the native surface,
 // not the tangent patch's x/z coordinates or its settlement seed.
 const terrainAt=(x:number,z:number):TerrainSample39=>{
   if(!worldGeology)return colsurf6SampleTerrain(x,z,field);
   const r=Math.hypot(x,z);
   const colonyBlend=naturalRegion39?1:smooth(20,54,r);
   if(colonyBlend===0){
     const legacy=colsurf6SampleTerrain(x,z,field);
     // Legacy colony-local craters are not authoritative lunar geography.
     // Keep the access tracks/materials, but never add their independent
     // terrain shape to a dry moon that already has the body-fixed field.
     return dryLunarDatum39?{...legacy,height:0}:legacy;
   }
   const nativeY=baseAt(x,z);
   geologyDirection.set(x*footprint,naturalLunar39?nativeBaseAt39(x,z):nativeY,z*footprint).applyMatrix4(siteToSurface);
   const atlas=mineralSampler39?.(geologyDirection.x,geologyDirection.y,geologyDirection.z);
   const global=sampleSurfaceGeology39(worldGeology,geologyDirection.x,geologyDirection.y,geologyDirection.z,atlas);
   if(!global)return colsurf6SampleTerrain(x,z,field);
   const boundary=1-smooth(outer*.86,outer*.996,r);
   // A radial geological height projects onto the tangent patch's vertical
   // direction. The correction avoids compressing relief near the far rim.
   const radialCos=clamp((nativeY-centre.y)/Math.max(1e-12,Math.hypot(x*footprint-centre.x,nativeY-centre.y,z*footprint-centre.z)),.55,1);
   const datum=dryLunarDatum39?lunarLocalDatum39(geologyDirection.x,geologyDirection.y,geologyDirection.z,lunarDatum39,lunarDatums39):0;
   const canonicalHeight=(dryLunarDatum39?lunarSignedHeightScene39(global.elevationMeters,datum,worldGeology,radius):
     geologyHeightScene39(global.elevationMeters,worldGeology,radius))*visualReliefGain39/(footprint*radialCos);
   const clearance=Math.min(colonyBlend,surfaceGeologySettlementBlend39(geologyDirection.x,geologyDirection.y,geologyDirection.z,environment.globalGeologySettlements39??[]));
   // Versioned compatibility: retain the built enclave and its local access
   // roads, blend out before the regional landscape. Outside the settlement
   // all elevations and geological weights come from the same world field.
   const legacy=colonyBlend<1?colsurf6SampleTerrain(x,z,field):null;
   return {height:(legacy&&!dryLunarDatum39?legacy.height*(1-colonyBlend):0)+canonicalHeight*boundary*clearance,
     rock:legacy?legacy.rock*(1-colonyBlend)+global.rock*colonyBlend:global.rock,
     sediment:legacy?legacy.sediment*(1-colonyBlend)+global.sediment*colonyBlend:global.sediment,
     road:(legacy?.road??0)*(1-colonyBlend),
     ridge:legacy?legacy.ridge*(1-colonyBlend)+global.ridge*colonyBlend:global.ridge,
     slope:legacy?legacy.slope*(1-colonyBlend)+global.slope*colonyBlend:global.slope,
     worldBlend:colonyBlend,iceWeight:(ice?1:0)*(1-colonyBlend)+(atlas?.ice??worldGeology.ice01)*colonyBlend,
     desertWeight:(isDesert?1:0)*(1-colonyBlend)+(atlas?.desert??0)*colonyBlend,
     volcanicWeight:(atlas?.volcanic??worldGeology.volcanism01)*colonyBlend};
 };
 const heightAt=(x:number,z:number,edge=false,sample?:Colsurf6TerrainFieldSample):number=>{
   const terrain=sample??terrainAt(x,z);
   // HF3 cuts the hidden native globe. Dry lunar relief can be signed
   // around the common datum; the outer fade restores native overlap.
   // Wet surfaces and planetary elevations keep the existing policy.
   // En regiones bajas y perímetro usamos la intersección exacta contra el
   // globo (sin errores de interpolación). En crestas se conserva la rejilla.
   const r=Math.hypot(x,z);
   // No lanzar miles de raycasts innecesarios en las zonas planas.
   const exact=edge||r<10;
   const fade=1-smooth(outer*.86,outer*.996,r);
   const lift=footprint*(.006+.018*fade);
   const foundationFade=1-smooth(13,52,r);
   return baseAt(x,z,exact)+foundationLift*foundationFade+
     footprint*terrain.height+lift;
 };
 const urbanDirectionHF4R2=new THREE.Vector3();
 const urbanKeepHF4R2=(x:number,z:number):number=>{
   if(!environment.urbanReliefHF4R2)return 1;
   urbanDirectionHF4R2.set(x*footprint,nativeBaseAt39(x,z),z*footprint).applyMatrix4(siteToSurface);
   return environment.urbanReliefHF4R2(urbanDirectionHF4R2.x,urbanDirectionHF4R2.y,urbanDirectionHF4R2.z);
 };
 const put=(x:number,z:number,edge=false):void=>{
   const h=terrainAt(x,z);
   const shore=aqua?.shore(x*footprint,z*footprint);
   // Preserve wet beds and shoreline classification. On dry land suppress
   // only procedural relief, not the native globe or the colonial foundation datum.
   const keep=shore!==undefined&&shore>=0?1:urbanKeepHF4R2(x,z);
   const shaped=keep===1?h:{...h,height:urbanReliefHeightHF4R2(h.height,keep,shore)};
   maxRelief=Math.max(maxRelief,shaped.height);
   const y=aqua&&shore!==undefined?aqua1BedHeight(aqua.level(x*footprint,z*footprint),shore,shaped.height,footprint):heightAt(x,z,edge,shaped);
   vertices.push(x*footprint,y,z*footprint);
   // AQUA classification and albedo must use the same radial reference.
   // A high ridge must not pull the blue atlas texels uphill.
   local.set(x*footprint,aqua?aqua.level(x*footprint,z*footprint):y,z*footprint);
   if(naturalLunar39&&!aqua)local.y=nativeBaseAt39(x,z);
   onBody.copy(local).applyMatrix4(siteToSurface);
   const [u,v]=UV(onBody);uvs.push(lunarUnwrap39?lunarUnwrapLongitude39(u,lunarReferenceU39):u,v);
   // Vertex color is a bounded *MULTIPLIER* on the real orbital map, not a
   // brown replacement texture. Transition is mathematically white at rim.
   const r=Math.hypot(x,z);
   const influence=1-smooth(outer*.72,outer*.995,r);
   const rock=.23+.31*h.rock;
   const sediment=.12+.24*h.sediment;
   const materialIce=h.iceWeight??(ice?1:0),materialDesert=h.desertWeight??(isDesert?1:0);
   const blendTint=(h.worldBlend??0)>0?tint.clone().lerp(globalTint39,h.worldBlend!):tint;
   const layer=white.clone().lerp(blendTint,.12+rock*.13)
     .lerp(rockTint,rock*(h.worldBlend?(.19-.07*materialIce):(ice?.12:.19)))
     .lerp(sedimentTint,sediment*(h.worldBlend?(.10+.12*materialDesert):(isDesert?.22:.10)))
     .multiplyScalar(clamp(1+(h.ridge-.3)*.11-h.road*.18,.87,1.12));
   if(h.worldBlend){
     // Existing ice atlas supplies the base colour. Keep frozen relief solid,
     // with bounded mineral/snow variation rather than a second ice shell.
     layer.lerp(iceTint39,materialIce*(.18+.16*(1-h.rock))*h.worldBlend);
     layer.lerp(volcanicTint39,(h.volcanicWeight??0)*.20);
   }
   layer.lerp(white,1-influence);
   if(aqua&&shore!==undefined){
     // Underwater bed is mineral, not the blue ocean albedo of the globe.
     if(shore>0)layer.copy(rockTint).lerp(sedimentTint,h.sediment*.38).multiplyScalar(.73+h.rock*.25);
     else layer.multiplyScalar(.83+.17*Math.min(1,-shore*3));
   }
   colors.push(layer.r,layer.g,layer.b);
 };
 put(0,0,false);
 for(const ring of layout39.rings){
   const rr=ring.radius;
   for(let j=0;j<ring.sectors;j++){
     const theta=j/ring.sectors*Math.PI*2;
     put(rr*Math.cos(theta),rr*Math.sin(theta),rr>=radialAt(FULL_RINGS-2));
   }
 }
 const indices=surfaceTerrainIndices39(layout39);
 const geometry=new THREE.BufferGeometry();
 geometry.setIndex(indices);
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 // HF2R3: only the dry reconstructed lunar lighting basis changes.
 // Positions, UVs, colors, index topology and contact triangles stay exact.
 // Do not touch the normals of an aquatic bed or planetary mesh.
 if(naturalLunar39&&!aqua){
   const pos=geometry.getAttribute('position');
   geometry.setAttribute('normal',new THREE.BufferAttribute(surfaceLunarNormals39(pos.array,indices),3));
 }else geometry.computeVertexNormals();
 const material=new THREE.MeshStandardMaterial({map:originalMaterial.map,color:0xffffff,
   roughness:.96,metalness:0,side:THREE.DoubleSide,vertexColors:true});
 const terrain=new THREE.Mesh(geometry,material);
 terrain.name='GENESIS COLSURF.6G suelo local 3D conforme al atlas orbital';
 terrain.frustumCulled=false;terrain.receiveShadow=true;terrain.castShadow=true;
 if(supportOnly39)terrain.visible=false;
 site.add(terrain);
 const water=aqua&&!supportOnly39?aqua1Water(geometry,aqua,footprint,site,waterTint??'#236f93',environment.atmospherePresent===true||((environment.pressurePascal??0)>0)):null;

 // COLSURF.6I: muestreo EXACTO del triángulo visible. No se extrapola otra
 // esfera ni se supone que la altura continua sea igual a la malla LOD.
 const heights=geometry.getAttribute('position') as THREE.BufferAttribute;
 const renderedPoint=(index:number):THREE.Vector3=>new THREE.Vector3(
   heights.getX(index),heights.getY(index),heights.getZ(index));
 const sampleSurfaceAt=(x:number,z:number):Colsurf6IRenderedContact|null=>{
   if(!Number.isFinite(x)||!Number.isFinite(z))return null;
   const triangles=surfaceTerrainContactTriangles39(layout39,x/footprint,z/footprint);
   for(let i=0;i<triangles.length;i+=3){
     const contact=colsurf6iContactOnTriangle(renderedPoint(triangles[i]!),
       renderedPoint(triangles[i+1]!),renderedPoint(triangles[i+2]!),x,z);
     if(contact)return contact;
   }
   return null;
 };
 const waterPositions39=water?.mesh.geometry.getAttribute('position');
 const sampleWaterAt39=(x:number,z:number):number|null=>{
   if(!waterPositions39||!Number.isFinite(x)||!Number.isFinite(z))return null;
   const waterPoint=(i:number)=>new THREE.Vector3(waterPositions39.getX(i),waterPositions39.getY(i),waterPositions39.getZ(i));
   const triangles=surfaceTerrainContactTriangles39(layout39,x/footprint,z/footprint);
   for(let i=0;i<triangles.length;i+=3){
     const a=triangles[i]!,b=triangles[i+1]!,c=triangles[i+2]!;
     const bed=colsurf6iContactOnTriangle(renderedPoint(a),renderedPoint(b),renderedPoint(c),x,z);
     if(!bed)continue;
     const wet=colsurf6iContactOnTriangle(waterPoint(a),waterPoint(b),waterPoint(c),x,z);
     return wet&&wet.height>bed.height?wet.height:null;
   }
   return null;
 };
 // Familias de grava/cantos/afloramientos: diversas siluetas SUAVES, LOD
 // fijo por distancia (sin cambio de LOD mientras se orbita la cámara).
 const batches:readonly Readonly<{family:Colsurf6IRockFamily;lod:Colsurf6IRockLod;count:number;min:number;max:number}>[]=[
   {family:'GRAVEL',lod:'NEAR',count:190,min:.05,max:.18},
   {family:'GRAVEL',lod:'FAR',count:330,min:.06,max:.22},
   {family:'COBBLE',lod:'NEAR',count:115,min:.18,max:.46},
   {family:'COBBLE',lod:'FAR',count:85,min:.22,max:.58},
   {family:'OUTCROP',lod:'NEAR',count:16,min:.42,max:.88},
   {family:'OUTCROP',lod:'FAR',count:13,min:.48,max:1.05},
 ];
 // Los cuerpos pequeños disponen de menos huellas hasta el horizonte.
 const distributionScale=environment.moon?Math.min(1,outer/110):1;
 const rocks:THREE.InstancedMesh[]=[];
 let totalRocks=0;
 const up=new THREE.Vector3(0,1,0);
 for(let group=0;!supportOnly39&&group<batches.length;group++){
   const batch=batches[group]!;
   for(let variant=0;variant<2;variant++){
     const g=colsurf6iOrganicRockGeometry(seed,batch.family,batch.lod,variant);
     const mat=new THREE.MeshStandardMaterial({
       color:tint.clone().lerp(rockTint,batch.family==='OUTCROP'?.60:.49),
       vertexColors:true,roughness:.96,metalness:.015,side:THREE.FrontSide,
     });
     const limit=Math.ceil(batch.count/2);
     const mesh=new THREE.InstancedMesh(g,mat,limit);
     mesh.name=`COLSURF.6I ${batch.family} ${batch.lod} ${variant}`;
     mesh.userData['colsurf6iRockField']=true;
     const points=g.getAttribute('position');
     const transform=new THREE.Matrix4(),quaternion=new THREE.Quaternion();
     const slopeRotation=new THREE.Quaternion(),yawRotation=new THREE.Quaternion();
     const scale=new THREE.Vector3(),position=new THREE.Vector3();
     let placed=0;
     for(let i=0;i<limit;i++){
       const index=i*2+variant;
       const salt=group*101+variant*31;
       // El 70 % de las rocas pertenece a acumulaciones geológicas; el resto
       // ocupa zonas abiertas. La semilla global modifica ambos patrones.
       const cluster=colsurf6iRockHash(seed,index+salt,211)<(naturalLunar39 ? .45 : .70);
       const clusterIndex=Math.floor(colsurf6iRockHash(seed,index+salt,251)*13);
       const ca=colsurf6iRockHash(seed,clusterIndex,271)*Math.PI*2;
       const near=batch.lod==='NEAR';
       const cr=near?10+Math.sqrt(colsurf6iRockHash(seed,clusterIndex,281))*29*distributionScale
         :20*distributionScale+Math.sqrt(colsurf6iRockHash(seed,clusterIndex,281))*Math.min(145,outer*.52);
       const maxDistance=Math.min(outer*.73,near?38:192);
       const minDistance=batch.family==='GRAVEL'?3:batch.family==='COBBLE'?6:12;
       if(maxDistance<=minDistance)continue;
       const r=minDistance+Math.sqrt(colsurf6iRockHash(seed,index+salt,301))*(maxDistance-minDistance);
       const angle=colsurf6iRockHash(seed,index+salt,331)*Math.PI*2;
       const x=cluster?cr*Math.cos(ca)+(colsurf6iRockHash(seed,index+salt,341)-.5)*24*distributionScale:r*Math.cos(angle);
       const z=cluster?cr*Math.sin(ca)+(colsurf6iRockHash(seed,index+salt,351)-.5)*24*distributionScale:r*Math.sin(angle);
       const distance=Math.hypot(x,z);
       if(distance>=outer*.72||distance<minDistance||
           (near&&distance>45)||(!near&&distance<23*distributionScale))continue;
       if(urbanKeepHF4R2(x,z)<.5)continue;
       const f=terrainAt(x,z);
       const geologyChance=naturalLunar39
         ?clamp((batch.family==='GRAVEL' ? .52 : batch.family==='COBBLE' ? .24 : .08)+f.rock*.52+f.slope*.15-f.sediment*.13,0,1)
         :clamp(.34+f.rock*.56+f.slope*.16-f.sediment*.22,0,1);
       if(f.road>.24||colsurf6iRockHash(seed,index+salt,361)>geologyChance)continue;
       const contact=sampleSurfaceAt(x*footprint,z*footprint);
       if(!contact)continue; // Jamás inventar una altura cuando falla el apoyo.
       if(aqua&&aqua.level(x*footprint,z*footprint)-contact.height>footprint*2.5)continue;
       const sizeValue=(batch.min+(batch.max-batch.min)*
         Math.pow(colsurf6iRockHash(seed,index+salt,391),naturalLunar39?2.3:1.5))*(naturalLunar39?(batch.family==='OUTCROP' ? .60 : .73):1);
       scale.set(footprint*sizeValue*(.86+colsurf6iRockHash(seed,index+salt,401)*.24),
         footprint*sizeValue*(.62+colsurf6iRockHash(seed,index+salt,411)*.20),
         footprint*sizeValue*(.88+colsurf6iRockHash(seed,index+salt,421)*.24));
       // Adaptación ligera a la pendiente: nunca poner piedras de canto.
       const normal=contact.normal.clone().lerp(up,.35).normalize();
       slopeRotation.setFromUnitVectors(up,normal);
       yawRotation.setFromAxisAngle(up,colsurf6iRockHash(seed,index+salt,441)*Math.PI*2);
       quaternion.copy(slopeRotation).multiply(yawRotation);
       let minY=Infinity;
       for(let v=0;v<points.count;v++){
         const vertex=new THREE.Vector3(points.getX(v)*scale.x,points.getY(v)*scale.y,
           points.getZ(v)*scale.z).applyQuaternion(quaternion);
         minY=Math.min(minY,vertex.y);
       }
       // Muestreo exacto en LOD cercano; para LOD lejano, ligera profundidad
       // adicional para que nunca se vea luz por debajo de la piedra.
       position.set(x*footprint,contact.height-minY-scale.y*.09,z*footprint);
       transform.compose(position,quaternion,scale);mesh.setMatrixAt(placed,transform);
       const shade=.85+.27*colsurf6iRockHash(seed,index+salt,461);
       mesh.setColorAt(placed,new THREE.Color(shade,shade*.99,shade*.97));
       placed++;
     }
     if(placed===0){g.dispose();mat.dispose();continue;}
     mesh.count=placed;
     mesh.instanceMatrix.needsUpdate=true;
     if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
     mesh.computeBoundingSphere();
     mesh.frustumCulled=false;
     mesh.castShadow=true;mesh.receiveShadow=true;
     site.add(mesh);rocks.push(mesh);totalRocks+=placed;
   }
 }
 disposeProxy();
 let disposed=false;
 const diagnostics=Object.freeze({status:'ACTIVE' as const,maxReliefFootprints:maxRelief,
   rockCount:totalRocks,supportSamples,foundationLiftFootprints:foundationLift/footprint,rockFamilies:rocks.length});
 if(!supportOnly39)site.userData['colsurf6TerrainDiagnostics']=diagnostics;
 if(aqua&&!supportOnly39){
   const shoreSamples=[aqua.shore(0,0)];
   for(let i=0;i<16;i++){const a=i*Math.PI/8;shoreSamples.push(aqua.shore(footprint*Math.cos(a),footprint*Math.sin(a)));}
   site.userData['colsurfAqua1Diagnostics']=Object.freeze({source:'ORBITAL_CLASS_ATLAS',
     classification:aqua1Classify(shoreSamples[0]!,shoreSamples),region:aqua.region,
     hydrology39:aqua.hydrologyAt39?.(0,0)??null,
     scientificStatus:'RECONSTRUCTION_NOT_OBSERVED',waterTint:waterTint??'#236f93'});
 }
 return Object.freeze({terrain,rocks:Object.freeze(rocks),...(aqua&&water?{aqua:{geography:aqua,water}}:{}),...(supportOnly39&&aqua?{supportGeography39:aqua}:{}),sampleSurfaceAt,sampleWaterAt39,radiusFootprints:supportOnly39?nearLimit:outer,outerSectors39:layout39.rings[layout39.rings.length-1]!.sectors,
   triangles:indices.length/3,diagnostics,
   dispose:()=>{
     if(disposed)return;disposed=true;
     water?.dispose();
     site.remove(terrain,...rocks);
     if(aqua&&!supportOnly39)delete site.userData['colsurfAqua1Diagnostics'];
     if(site.userData['colsurf6TerrainDiagnostics']===diagnostics)
       delete site.userData['colsurf6TerrainDiagnostics'];
     geometry.dispose();terrain.material.dispose();
     for(const rock of rocks){rock.geometry.dispose();(rock.material as THREE.Material).dispose();}
   },
 });
}
