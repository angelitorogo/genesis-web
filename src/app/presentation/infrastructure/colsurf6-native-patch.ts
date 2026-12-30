import {seasonalLocalSnow4012} from '../environment/seasonal-local-snow-4012-hf1';
import {seasonBinding4012} from '../environment/seasonal-material-4012';
import {spatialRocks399} from './surface-spatial-rocks-399';
import {surfaceTriangleHeight403,type SurfaceRoadReuse403} from './surface-open-perf-403';
import {surfaceRelativeMatrix403} from './surface-aerial-envelope-three-39';
import {resourceIdentity398,surfaceResourceCache398} from './surface-resource-cache-398';
/** GENESIS COLSURF.6G — parche local físicamente apoyado en la MISMA superficie
 * del planeta o de la luna. Sin capas de horizonte, placas transparentes ni cintas flotantes.
 * El material del parche se reconcilia posteriormente con el del globo.
 */
import * as THREE from 'three';
import {sampleVolsurf1,volsurf1Eligible,volsurf1Weight,volsurf1Atlas,type Volsurf1Sample} from './surface-volcanism-volsurf1';
import {bindVolsurf1} from './surface-volcanism-material-volsurf1';
import {bindCryosurf1SolidMaterial} from './surface-cryosurf1-material';
import {beachEligibilityHF8,bindBeachHF8} from './colsurf-beach-hf8-396';
import {bindSnowGroundHF5,snowWorldForMaterialHF5} from '../environment/environment-snow-material-hf4-396';
import {snowMorphologyAtUVHF6} from '../environment/environment-snow-local-hf5-396';
import {moonRelief1Tint39} from './surface-moonrelief1-39';
import {albedoPERF1} from './surface-perf1-atlas-39';
import {RIVER_REFINEMENT_BUDGET_HF1,RIVER_REFINEMENT_PASSES_HF1} from './surface-river-performance-r11-hf1';
import {riverDirectionSample395,riverSourceStepsR11,riverSourceGainR11,type RiverNetwork395,type RiverSample395} from './surface-rivers-39-5';
import {riverSection395,refineRiverTriangles395,riverMouthR10,retainedReliefR10,riverHeadDepthR11,riverMouthSectionR11,reconcileRiverMouthHF4,softenRiverBasinHF5} from './surface-river-section-39-5-r4';
import {surfaceNativeRayIndexHF4f} from './surface-native-ray-index-hf4f-39';
import {applyRoadGradeHF7,roadGradeFieldHF7,type RoadGradeRunHF7,type RoadGradePointHF7} from './surface-road-grade-hf7-39';
import {urbanArcHF5,urbanAngleHF5,urbanRoadHalfWidthHF5,urbanVisibleArcsHF5,type UrbanDirectionHF5} from './surface-urban-network-hf5-39';
import {urbanReliefHeightHF4R2,type UrbanReliefFieldHF7} from './surface-urban-relief-hf4r2-39';
import {surfaceLunarNormals39} from './surface-lunar-normal-39';
import {sampleSurfaceGeology39,geologyHeightScene39,surfaceGeologyVisualGain39,surfaceMineralSamplerFromSource399,surfaceGeologySettlementBlend39,lunarSphereTop39,lunarUnwrapLongitude39,lunarDryDatumEnabled39,lunarBodyDatum39,lunarLocalDatum39,lunarSignedHeightScene39,type LunarSettlementDatum39} from './surface-global-geology-39';
import {aqua1Geography,aqua1Water,type Aqua1Geography,type Aqua1Water} from './colsurf-aqua1-water';
import {aqua1BedHeight,aqua1Classify} from './colsurf-aqua1-field';
import {colsurf6SampleTerrain,type Colsurf6TerrainFieldInput,type Colsurf6TerrainFieldSample} from './colsurf6-heightfield';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
import {colsurf3LocalityProfile} from './colsurf3-colonial-geology';
import {surfaceTerrainLayout39,surfaceTerrainIndicesPERF1,surfaceTerrainContactTriangles39,type SurfaceTerrainLayout39} from './surface-terrain-detail-39';
import {colsurf6iOrganicRockGeometry,colsurf6iRockHash,colsurf6iContactOnTriangle,type Colsurf6IRenderedContact,type Colsurf6IRockFamily,type Colsurf6IRockLod} from './colsurf6i-organic-rocks';

export interface Colsurf6NativePatch {
 readonly terrain:THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
 readonly rocks:readonly THREE.InstancedMesh[];
 /** Support-only reconstruction uses the exact near rings without water/rocks. */
 readonly supportGeography39?:Aqua1Geography;
 readonly aqua?:Readonly<{geography:Aqua1Geography;water:Aqua1Water}>;
 readonly river395?:Aqua1Water;
 /** Posición y normal reales interpoladas de los triángulos renderizados. */
 sampleSurfaceAt(x:number,z:number):Colsurf6IRenderedContact|null;
 sampleHeight403?(x:number,z:number):number|null;
 roadReuse403?():SurfaceRoadReuse403;
 /** Exact water height on the same rendered terrain triangle (null on dry ground). */
 sampleWaterAt39?(x:number,z:number):number|null;
 /** Distinguish the new rivers from the already-approved basin water. */
 sampleWaterComponents395?(x:number,z:number):{basin:number|null;river:number|null};
 /** Conservative local distance to the fluvial bank in scene units. */
 riverBankClearance395?(x:number,z:number):number;
 /** Signed distance to the outer incised valley, for bridge approaches. */
 riverBridgeClearanceR11?(x:number,z:number):number;
 /** Both clearances from the same spatial sample. */
 riverClearancesHF1?(x:number,z:number):{bank:number;bridge:number};
 readonly radiusFootprints:number;
 /** Actual final polygon resolution, used by the native globe cut. */
 readonly outerSectors39?:number;
 /** Index of the first vertex of the final ring, before river refinement. */
 readonly outerRingOffset39?:number;
 readonly triangles:number;
 readonly layout398?:SurfaceTerrainLayout39;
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
 const startedHF1=performance.now();
 if(!(surface.geometry instanceof THREE.BufferGeometry)||
    !Number.isFinite(radius)||radius<=0||!Number.isFinite(footprint)||footprint<=0||
    footprint/radius>.025)return null;
 site.updateWorldMatrix(true,false);surface.updateWorldMatrix(true,false);
 const originalMaterial=surface.material;
 if(Array.isArray(originalMaterial)||!(originalMaterial instanceof THREE.MeshStandardMaterial))return null;
 const snowWorldHF5=supportOnly39?null:environment.environmentSnowWorldHF5??snowWorldForMaterialHF5(originalMaterial);
 const snowGroundHF4:number[]=[];
 const seasonal4012=!supportOnly39&&!!seasonBinding4012(originalMaterial),seasonEligibility4012:number[]=[],seasonSnowDelta4012:number[]=[];
 const beachVerticesHF8:number[]=[];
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
   const transform=surfaceRelativeMatrix403(surface,site),point=new THREE.Vector3();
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
 const disposeProxy=()=>{proxy.geometry=nativeGeometry;if(candidateGeometry){for(const name of Object.keys(candidateGeometry.attributes))candidateGeometry.deleteAttribute(name);candidateGeometry.dispose();}candidateGeometry=null;rayIndex=null;lastCandidates=null;proxyMaterial.dispose();};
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
 const siteToSurface=surfaceRelativeMatrix403(site,surface);
 const centre=new THREE.Vector3().setFromMatrixPosition(surfaceRelativeMatrix403(surface,site));
 const aquaCandidate=aqua1Geography(originalMaterial.map,siteToSurface,centre,radius,footprint);
 const riverNetwork395=originalMaterial.map?.userData['genesisRiverNetwork395'] as RiverNetwork395|undefined;
 const riverLevels395:number[]|null=riverNetwork395&&aquaCandidate?[]:null;
 const riverDirection395=new THREE.Vector3();let riverWetVertices395=0;
 const combinedWaterLevels395:number[]|null=riverLevels395?[]:null;
 const mouthMasksHF4:number[]|null=riverLevels395?[]:null;
 const riverSamples395:{distance:number;halfWidth:number;priority?:boolean}[]=[];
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
 // A rigid common rotation does not change ray support. For nonuniform or
 // manually supplied transforms retain the full world identity, since the
 // raycaster's finite world-distance limit can otherwise change the result.
 let uniformScale403=1,rigidScale403=true;
 for(let node:THREE.Object3D|null=site;node;node=node.parent){
   if(!node.matrixAutoUpdate||!node.matrixWorldAutoUpdate||node.scale.x!==node.scale.y||node.scale.y!==node.scale.z){rigidScale403=false;break;}
   uniformScale403*=Math.abs(node.scale.x);
 }
 const supportKey398=['39.8:support',resourceIdentity398(nativeGeometry),resourceIdentity398(nativePosition),resourceIdentity398(nativeIndex),
  nativePosition&&'version' in nativePosition?nativePosition.version:0,nativeIndex?.version??0,nativePosition?.normalized??false,nativePosition?.itemSize??0,outer,footprint,radius,
  ...(rigidScale403?[uniformScale403]:[...site.matrixWorld.elements,...surface.matrixWorld.elements]),...siteToSurface.elements].join(':');
 const cacheSupport398=nativePosition instanceof THREE.BufferAttribute&&Object.keys(nativeGeometry.morphAttributes).length===0&&nativeGeometry.drawRange.start===0&&nativeGeometry.drawRange.count>=nativeCount;
 const cachedSupport398=cacheSupport398?surfaceResourceCache398.get<(number|null)[][]>(supportKey398):undefined;
 const nativeGrid:(number|null)[][]=cachedSupport398??[];
 let supportSamples=0;
 if(cachedSupport398){for(const row of nativeGrid)for(const h of row)if(h!==null)supportSamples++;}
 else{
  for(let iz=0;iz<GRID;iz++){
   const row:(number|null)[]=[];
   for(let ix=0;ix<GRID;ix++){
    const x=(-outer+2*outer*ix/(GRID-1))*footprint;
    const z=(-outer+2*outer*iz/(GRID-1))*footprint;
    const height=probeHeight(x,z);row.push(height);if(height!==null)supportSamples++;
   }
   nativeGrid.push(row);
  }
  if(cacheSupport398)surfaceResourceCache398.put(supportKey398,nativeGrid,GRID*GRID*16+supportKey398.length*2);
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
 // In a regular dry natural body the native globe is a coarse inscribed sphere. Its
 // triangle edges must not be inherited as artificial ridges. Reconstruct the
 // analytic base only if ALL native vertices lie on a common sphere. Fade
 // back to the real geometry at the patch boundary and built footprints.
 const dryLunarDatum39=!aqua&&environment.moon&&lunarDryDatumEnabled39(environment.globalGeology39);
 let lunarSphereRadius39:number|null=null;
 if(!aqua&&(environment.moon&&environment.globalGeology39?.lunar39||!environment.moon&&naturalRegion39&&environment.globalGeology39)){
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
 const snowLocalHF5=snowWorldHF5?snowMorphologyAtUVHF6(snowWorldHF5):null;
 const seasonWorld4012=seasonal4012?snowWorldForMaterialHF5(originalMaterial):null;
 const localSeasonSnow4012=seasonWorld4012?seasonalLocalSnow4012(seasonWorld4012):null;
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
 // Only the external sphere uses painted river pixels. Restore exactly
 // those RGB texels for the local ground, including the seam column.
 let cleanRiverGround395:THREE.DataTexture|null=null;
 const sourceMap395=originalMaterial.map,restore395=sourceMap395?.userData['genesisRiverGroundRestore395'];
 const image395=sourceMap395?.image as {data?:unknown;width?:number;height?:number}|undefined;
 if(!supportOnly39&&sourceMap395&&restore395 instanceof Uint32Array&&restore395.length&&image395&&
    (image395.data instanceof Uint8Array||image395.data instanceof Uint8ClampedArray)&&typeof image395.width==='number'&&typeof image395.height==='number'){
   cleanRiverGround395=new THREE.DataTexture(albedoPERF1(image395.data,restore395),image395.width,image395.height,THREE.RGBAFormat,THREE.UnsignedByteType);
   cleanRiverGround395.name='GENESIS 39.5-R4 terreno sin tinta fluvial';
   cleanRiverGround395.colorSpace=sourceMap395.colorSpace;cleanRiverGround395.wrapS=sourceMap395.wrapS;cleanRiverGround395.wrapT=sourceMap395.wrapT;
   cleanRiverGround395.magFilter=sourceMap395.magFilter;cleanRiverGround395.minFilter=sourceMap395.minFilter;
   cleanRiverGround395.generateMipmaps=sourceMap395.generateMipmaps;cleanRiverGround395.flipY=sourceMap395.flipY;cleanRiverGround395.anisotropy=sourceMap395.anisotropy;
   cleanRiverGround395.repeat.copy(sourceMap395.repeat);cleanRiverGround395.offset.copy(sourceMap395.offset);cleanRiverGround395.center.copy(sourceMap395.center);cleanRiverGround395.rotation=sourceMap395.rotation;
   cleanRiverGround395.needsUpdate=true;
 }
 // The original local tint must also use the restored RGB value, otherwise
 // a river-coloured centre texel would tint the entire regional terrain.
 let localGroundTint395:string|null=null;
 if(cleanRiverGround395&&aquaCandidate){
   const point=new THREE.Vector3(0,aquaCandidate.level(0,0),0).applyMatrix4(siteToSurface);
   const [u,v]=UV(point),image=cleanRiverGround395.image as {data:Uint8Array;width:number;height:number};
   const x=Math.min(image.width-1,Math.floor(u*image.width)),y=clamp(Math.floor((cleanRiverGround395.flipY?1-v:v)*image.height),0,image.height-1),i=(y*image.width+x)*4;
   localGroundTint395='#'+[image.data[i]!,image.data[i+1]!,image.data[i+2]!].map(c=>c.toString(16).padStart(2,'0')).join('');
 }
 const tint=new THREE.Color(aqua?(aqua.centreWet?environment.baseColorHex:localGroundTint395??aqua.colorAt(0,0)??environment.baseColorHex):environment.localMineralTintHexCOLSURF6??environment.baseColorHex);
 const globalTint39=new THREE.Color(environment.baseColorHex);
 const iceTint39=new THREE.Color('#e3eaf0');
 const volcanicTint39=new THREE.Color('#6e6764');
 const rockTint=new THREE.Color('#b1a89d');
 const sedimentTint=new THREE.Color(environment.moon&&environment.globalGeology39?.lunar39?'#b5afa4':'#e4c5a0');
 const cryoRockTintHF1=new THREE.Color('#d6dee6');
 const cryoRockInstanceTintHF1=new THREE.Color('#eef5ff');
 // A high global ice fraction must never paint a locally ice-free atlas cell.
 const ice=environment.localGeographyClassCOLSURF6!==undefined?environment.localGeographyClassCOLSURF6==='ICE':environment.iceCoverage01>.65;
 const cryosurfFrozenWorldHF1=!environment.moon&&(environment.localGeographyClassCOLSURF6==='ICE'||environment.surfaceStyle.toLowerCase().includes('icy')||environment.surfaceStyle.toLowerCase().includes('ice')||environment.iceCoverage01>=.65)&&environment.temperatureKelvin!==null&&Number.isFinite(environment.temperatureKelvin)&&environment.temperatureKelvin>0&&environment.temperatureKelvin<=180;
 const cryosurfRockWeightHF1=cryosurfFrozenWorldHF1?(environment.localGeographyClassCOLSURF6==='ICE'?1:.82):0;
 const isDesert=environment.localGeographyClassCOLSURF6==='DESERT';
 const local=new THREE.Vector3(),onBody=new THREE.Vector3();
 let maxRelief=0;
 const worldGeology=environment.globalGeology39;
 const naturalLunar39=environment.moon&&!!worldGeology?.lunar39;
 const anchorUV399=new THREE.Vector3(0,nativeBaseAt39(0,0),0).applyMatrix4(siteToSurface);
 // The local disk has a continuous longitude branch unless it encloses a pole.
 const polarDistance399=Math.acos(Math.min(1,Math.abs(anchorUV399.y)/Math.max(1e-12,anchorUV399.length())));
 const localUnwrap399=!environment.moon&&naturalRegion39&&!aqua&&!riverNetwork395&&polarDistance399>Math.asin(Math.min(.999,outer*footprint/radius))+.005;
 const lunarUnwrap39=(naturalLunar39||localUnwrap399)&&!aqua&&originalMaterial.map?.wrapS===THREE.RepeatWrapping;
 const lunarReferenceU39=lunarUnwrap39?UV(new THREE.Vector3(0,nativeBaseAt39(0,0),0).applyMatrix4(siteToSurface))[0]:0;
 const visualReliefGain39=worldGeology?surfaceGeologyVisualGain39(worldGeology):1;
 const geologyDirection=new THREE.Vector3();
 const mineralSampler39=worldGeology?surfaceMineralSamplerFromSource399(originalMaterial.map):null;
 const volcanoAtlasV1=worldGeology&&!environment.moon?volsurf1Atlas(originalMaterial.map):null;
 const volcanicWorldV1=volsurf1Eligible(worldGeology,volcanoAtlasV1?.mask,environment.moon)&&!!volcanoAtlasV1;
 const volcanicKmV1:number[]=[],volcanicContextV1:number[]=[];
 let volcanicVerticesV1=0,volcanicHotVerticesV1=0,volcanicMaxWeightV1=0;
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
 type TerrainSample39=Colsurf6TerrainFieldSample&{rawElevationMetersHF6?:number;worldBlend?:number;iceWeight?:number;desertWeight?:number;volcanicWeight?:number;primaryCrater01?:number;volsurfV1?:Volsurf1Sample|null;volsurfClearanceV1?:number};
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
   const settlementKeep=surfaceGeologySettlementBlend39(geologyDirection.x,geologyDirection.y,geologyDirection.z,environment.globalGeologySettlements39??[]);
   const clearance=Math.min(colonyBlend,dryLunarDatum39?settlementKeep:retainedReliefR10(settlementKeep));
   // Versioned compatibility: retain the built enclave and its local access
   // roads, blend out before the regional landscape. Outside the settlement
   // all elevations and geological weights come from the same world field.
   const legacy=colonyBlend<1?colsurf6SampleTerrain(x,z,field):null;
   const volcanoMinerals=volcanicWorldV1?volcanoAtlasV1!.sample(geologyDirection.x,geologyDirection.y,geologyDirection.z):null;
   const volcano=volcanicWorldV1?sampleVolsurf1(worldGeology,volcanoMinerals,geologyDirection.x,geologyDirection.y,geologyDirection.z,global.slope):null;
   // Keep the entire wet-world elevation datum unchanged, regardless of
   // whether a particular parcel happens to contain water. On dry worlds
   // the edifice is part of the actual contact mesh.
   const volcanoHeight=volcano&&!aquaCandidate&&!riverNetwork395
     ?geologyHeightScene39(Math.min(volcano.heightMeters,Math.max(0,worldGeology.radiusKm*1000*.025/visualReliefGain39-global.elevationMeters)),worldGeology,radius)*visualReliefGain39/(footprint*radialCos)*boundary*clearance:0;
   return {height:(legacy&&!dryLunarDatum39?legacy.height*(1-colonyBlend):0)+canonicalHeight*boundary*clearance+volcanoHeight,
     ...(volcanicWorldV1?{volsurfV1:volcano,volsurfClearanceV1:clearance}:{}),
     rock:legacy?legacy.rock*(1-colonyBlend)+global.rock*colonyBlend:global.rock,
     sediment:legacy?legacy.sediment*(1-colonyBlend)+global.sediment*colonyBlend:global.sediment,
     road:(legacy?.road??0)*(1-colonyBlend),
     ridge:legacy?legacy.ridge*(1-colonyBlend)+global.ridge*colonyBlend:global.ridge,
     slope:legacy?legacy.slope*(1-colonyBlend)+global.slope*colonyBlend:global.slope,
     ...(global.primaryCrater01===undefined?{}:{primaryCrater01:global.primaryCrater01}),
     rawElevationMetersHF6:global.elevationMeters,worldBlend:colonyBlend,iceWeight:(ice?1:0)*(1-colonyBlend)+(atlas?.ice??worldGeology.ice01)*colonyBlend,
     desertWeight:(isDesert?1:0)*(1-colonyBlend)+(atlas?.desert??0)*colonyBlend,
     volcanicWeight:(volcanicWorldV1?(volcanoMinerals?.volcanic??0):(atlas?.volcanic??worldGeology.volcanism01))*colonyBlend};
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
   const foundationFade=(1-smooth(13,52,r))*(foundationLift<0?1-.70*smooth(0,13,r):1);
   return baseAt(x,z,exact)+foundationLift*foundationFade+
     footprint*terrain.height+lift;
 };
 const urbanDirectionHF4R2=new THREE.Vector3();
 const urbanKeepHF4R2=(x:number,z:number):number=>{
   if(!environment.urbanReliefHF4R2)return 1;
   urbanDirectionHF4R2.set(x*footprint,nativeBaseAt39(x,z),z*footprint).applyMatrix4(siteToSurface);
   return environment.urbanReliefHF4R2(urbanDirectionHF4R2.x,urbanDirectionHF4R2.y,urbanDirectionHF4R2.z);
 };
 const groundAt395=(x:number,z:number,edge=false)=>{
   const h=terrainAt(x,z),shore=aqua?.shore(x*footprint,z*footprint);
   const keep=shore!==undefined&&shore>=0?1:urbanKeepHF4R2(x,z);
   const shaped=keep===1?h:{...h,height:urbanReliefHeightHF4R2(h.height,keep,shore)};
   const y=aqua&&shore!==undefined?aqua1BedHeight(aqua.level(x*footprint,z*footprint),shore,shaped.height,footprint):heightAt(x,z,edge,shaped);
   return {h,shore,shaped,y,keep};
 };
 // A longitudinal water datum is reconstructed once per local river node,
 // from centreline terrain, independently of the transverse bed vertices.
 // The existing sea level supplies the curved reference, including mouths.
 const grade395=new Map<number,number>();
 const surfaceToSite395=siteToSurface.clone().invert();
 const riverPoint395=new THREE.Vector3();
 const flip395=originalMaterial.map?.flipY??false;
 const projectRiver395=(x:number,y:number)=>{
   const n=riverNetwork395!,lon=x/n.span*Math.PI*2,v=(y+.5)/n.height,lat=((flip395?1-v:v)-.5)*Math.PI;
   const c=Math.cos(lat),rr=centre.length();
   return riverPoint395.set(-c*Math.cos(lon)*rr,Math.sin(lat)*rr,c*Math.sin(lon)*rr).applyMatrix4(surfaceToSite395);
 };
 const localReach395=new Set<number>();
 const mouthExtensionsR11:{reach:RiverNetwork395['reaches'][number];ax:number;az:number;bx:number;bz:number;width:number;metric:number}[]=[];
 const basinRetainHF5=new Map<number,number>();
 const cell395=riverNetwork395?radius*Math.PI/riverNetwork395.height:footprint;
 if(riverNetwork395&&aquaCandidate){
   const n=riverNetwork395;
   const nodeWidths395=new Map(n.reaches.map(r=>[r.from,r.halfWidth]));
   const sourceStepsR11=riverSourceStepsR11(n.reaches);
   const nodeDepth395=(i:number)=>riverHeadDepthR11((nodeWidths395.get(i)??.055)*riverSourceGainR11(sourceStepsR11.get(i)??0,0),cell395,footprint);
   // Sample the exact rendered bank, not only the middle of the coarse cell.
   const bankCapR11=(r:RiverNetwork395['reaches'][number],t:number)=>{
     const q=1-t,px=q*q*r.ax+2*q*t*r.mx+t*t*r.bx,py=q*q*r.ay+2*q*t*r.my+t*t*r.by;
     const p=projectRiver395(px,py).clone();
     if(p.y<=centre.y||Math.hypot(p.x,p.z)>outer*footprint*.96)return Infinity;
     const tangent=projectRiver395(px+(r.bx-r.ax)*.03,py+(r.by-r.ay)*.03).clone().sub(p);tangent.y=0;
     const w=p.clone().applyMatrix4(siteToSurface),sample=riverDirectionSample395(n,w.x,w.y,w.z,flip395);
     const width=sample?.halfWidth??r.halfWidth;
     const normal=new THREE.Vector3(-tangent.z,0,tangent.x).normalize();
     const metric=Math.hypot(r.bx-r.ax,r.by-r.ay)||1;
     const bank=projectRiver395(px-(r.by-r.ay)/metric*width,py+(r.bx-r.ax)/metric*width).clone();
     const half=Math.max(footprint*.00001,Math.hypot(bank.x-p.x,bank.z-p.z));
     let cap=Infinity;
     for(const side of [-1,0,1]){const x=p.x+normal.x*half*1.14*side,z=p.z+normal.z*half*1.14*side;
       const raw=groundAt395(x/footprint,z/footprint).y,sea=aquaCandidate.level(x,z);
       cap=Math.min(cap,raw-sea-riverHeadDepthR11(sample?.halfWidth??r.halfWidth,cell395,footprint)*.35);
     }
     return aqua?Math.max(0,cap):cap;
   };
   const sampleNode=(i:number)=>{
     if(grade395.has(i))return;
     if(n.downstream[i]!<0){grade395.set(i,0);return;}
     const p=projectRiver395(i%n.span,Math.floor(i/n.span));
     const distance=Math.hypot(p.x,p.z)/footprint,k=Math.min(1,outer*.96/Math.max(distance,1e-12));
     const x=p.x/footprint*k,z=p.z/footprint*k,sea=aquaCandidate.level(x*footprint,z*footprint);
     const raw=groundAt395(x,z).y;
     const candidate=raw-sea-nodeDepth395(i)*.75;
     grade395.set(i,aqua?Math.max(0,candidate):candidate);
   };
   for(const r of n.reaches){
     let nearby=false;
     // Bounded coarse reach culling. Include the neighbouring reach at the
     // perimeter so opening a surface does not truncate its visible river.
     for(const t of [0,.5,1]){
       const q=1-t,p=projectRiver395(q*q*r.ax+2*q*t*r.mx+t*t*r.bx,q*q*r.ay+2*q*t*r.my+t*t*r.by);
       if(p.y>centre.y&&Math.hypot(p.x,p.z)<=outer*footprint+radius*Math.PI/n.height*1.5){nearby=true;break;}
     }
     if(!nearby)continue;localReach395.add(r.from);sampleNode(r.from);sampleNode(r.to);
     if(aqua&&n.downstream[r.to]!<0){
       const a=projectRiver395(r.mx,r.my).clone(),b=projectRiver395(r.bx,r.by).clone();
       if(b.y>centre.y&&Math.hypot(b.x,b.z)<outer*footprint+cell395*2&&aqua.shore(b.x,b.z)<.65){
         // The fine coastal atlas can put the coarse outlet on dry ground.
         // Search only a bounded continuation of this same terminal reach.
         const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
         if(len>1e-12){let best:{x:number;z:number;d:number}|undefined;
           for(const turn of [0,-.35,.35,-.7,.7,-1.05,1.05]){const ux=(dx*Math.cos(turn)-dz*Math.sin(turn))/len,uz=(dx*Math.sin(turn)+dz*Math.cos(turn))/len;
             for(let k=1;k<=32;k++){const d=cell395*k/16,x=b.x+ux*d,z=b.z+uz*d;
               if(aqua.shore(x,z)>.65){if(!best||d<best.d)best={x,z,d};break;}
             }
           }
           if(best)mouthExtensionsR11.push({reach:r,ax:b.x,az:b.z,bx:best.x,bz:best.z,width:r.halfWidth*1.18,metric:cell395});
         }
       }
     }
   }
   // Constrain the linear longitudinal datum at interior cross sections.
   // This keeps the river under the native terrain, even when the detailed
   // terrain falls below the coarse endpoints; it does not follow each bump.
   for(const r of n.reaches){if(!localReach395.has(r.from))continue;
     if(!(sourceStepsR11.get(r.from)??0))grade395.set(r.from,Math.min(grade395.get(r.from)!,bankCapR11(r,0)));
     for(const t of (sourceStepsR11.get(r.from)??0)<3?[.125,.25,.5,.75,.875]:[.25,.5,.75]){
       const q=1-t,p=projectRiver395(q*q*r.ax+2*q*t*r.mx+t*t*r.bx,q*q*r.ay+2*q*t*r.my+t*t*r.by);
       if(p.y<=centre.y||Math.hypot(p.x,p.z)>outer*footprint*.96)continue;
       const sea=aquaCandidate.level(p.x,p.z),raw=groundAt395(p.x/footprint,p.z/footprint).y;
       const cut=riverHeadDepthR11(r.halfWidth*riverSourceGainR11(sourceStepsR11.get(r.from)??0,t),cell395,footprint)*.55;
       const cap=Math.min(aqua?Math.max(0,raw-sea-cut):raw-sea-cut,(sourceStepsR11.get(r.from)??0)<3?bankCapR11(r,t):Infinity);
       const from=grade395.get(r.from)!,to=grade395.get(r.to)!,over=q*from+t*to-cap;
       if(over<=0)continue;
       if(n.downstream[r.to]!<0){const next=from-over/q;grade395.set(r.from,aqua?Math.max(0,next):next);}
       else{grade395.set(r.from,aqua?Math.max(0,from-over):from-over);grade395.set(r.to,aqua?Math.max(0,to-over):to-over);}
     }
   }
   // Small/medium rivers keep their hierarchy and geometry, but most of their
   // incised valleys should be far shallower: 80% retain only 40% of the old
   // trench depth; the smallest 20% retain only 20%. Apply by reach, not per
   // vertex, so the landscape remains deterministic and spatially coherent.
   const softenCandidates=[...n.reaches].filter(r=>localReach395.has(r.from)&&n.downstream[r.to]!>=0&&(r.halfWidth<=.16||r.hierarchy>=2&&r.halfWidth<=.22));
   if(softenCandidates.length){
     const ranked=[...softenCandidates].sort((a,b)=>a.halfWidth-b.halfWidth||b.hierarchy-a.hierarchy||a.from-b.from);
     const stronger=Math.floor(ranked.length*.2);
     for(let i=0;i<ranked.length;i++)basinRetainHF5.set(ranked[i]!.from,i<stronger ? .2 : .4);
   }
   // Acyclic, upstream to downstream: no local bump can make the water
   // climb uphill. Real sea/lake outlets retain the receiving water datum.
   for(let i=n.reaches.length-1;i>=0;i--){const r=n.reaches[i]!;if(!localReach395.has(r.from)||n.downstream[r.to]!<0)continue;
     grade395.set(r.to,Math.min(grade395.get(r.to)!,grade395.get(r.from)!));
   }
 }
 const riverAtUncached395=(x:number,z:number):RiverSample395|null=>{
   if(!riverNetwork395||!aquaCandidate||!localReach395.size)return null;
   riverDirection395.set(x*footprint,aquaCandidate.level(x*footprint,z*footprint),z*footprint).applyMatrix4(siteToSurface);
   let sample=riverDirectionSample395(riverNetwork395,riverDirection395.x,riverDirection395.y,riverDirection395.z,flip395);
   const px=x*footprint,pz=z*footprint;
   for(const e of mouthExtensionsR11){
     const pad=e.width*e.metric*2.2;
     if(px<Math.min(e.ax,e.bx)-pad||px>Math.max(e.ax,e.bx)+pad||pz<Math.min(e.az,e.bz)-pad||pz>Math.max(e.az,e.bz)+pad)continue;
     const dx=e.bx-e.ax,dz=e.bz-e.az,den=dx*dx+dz*dz;
     const t=clamp(((px-e.ax)*dx+(pz-e.az)*dz)/Math.max(den,1e-20),0,1);
     const d=Math.hypot(px-e.ax-t*dx,pz-e.az-t*dz)/e.metric;
     if(d>e.width*2.2||sample&&sample.halfWidth-sample.distance>=e.width-d)continue;
     sample={reach:e.reach,t:1,distance:d,halfWidth:e.width,x:e.reach.bx,y:e.reach.by};
   }
   return sample;
 };
 // One exact local sample shared by water classification and bank/bridge queries.
 let lastRiverXHF1=NaN,lastRiverZHF1=NaN,lastRiverHF1:RiverSample395|null=null;
 const riverAt395=(x:number,z:number):RiverSample395|null=>{
   if(x===lastRiverXHF1&&z===lastRiverZHF1)return lastRiverHF1;
   lastRiverXHF1=x;lastRiverZHF1=z;return lastRiverHF1=riverAtUncached395(x,z);
 };
 const riverClearancesHF1=(x:number,z:number):{bank:number;bridge:number}=>{
   if(!riverNetwork395||!aquaCandidate||!Number.isFinite(x)||!Number.isFinite(z))return {bank:Infinity,bridge:Infinity};
   const r=riverAt395(x/footprint,z/footprint);if(!r)return {bank:Infinity,bridge:Infinity};
   // Longitude contracts towards the poles. Use the smaller metric so the
   // footprint check is conservative, including the dry riparian strip.
   const lat=((r.y+.5)/riverNetwork395.height-.5)*Math.PI;
   const cell=Math.min(radius*Math.PI/riverNetwork395.height,radius*2*Math.PI/riverNetwork395.span*Math.max(.02,Math.cos(lat)));
   const terminal=riverNetwork395.downstream[r.reach.to]!<0;
   return {bank:(r.distance-r.halfWidth*(terminal?1.44:1.22))*cell,bridge:(r.distance-r.halfWidth*(terminal?2.85:2.6))*cell};
 };
 const riverBankClearance395=(x:number,z:number)=>riverClearancesHF1(x,z).bank;
 const riverBridgeClearanceR11=(x:number,z:number)=>riverClearancesHF1(x,z).bridge;
 // HF7: construct one longitudinal engineering profile on the original
 // graph, before terrain triangulation. No per-frame work. Wet corridors
 // and coastal transition vertices are owned exclusively by hydrology.
 const reliefHF7=environment.urbanReliefHF4R2 as UrbanReliefFieldHF7|undefined;
 const runsHF7:RoadGradeRunHF7[]=[];
 const observerHF7=new THREE.Vector3(0,nativeBaseAt39(0,0),0).applyMatrix4(siteToSurface).normalize().toArray() as UrbanDirectionHF5;
 if(!nativeGeometry.boundingSphere)nativeGeometry.computeBoundingSphere();
 const nativeRadiusHF7=nativeGeometry.boundingSphere?.radius??radius;
 // Same body-fixed projection as the settlement renderer (also for scaled meshes).
 const projectHF7=(d:UrbanDirectionHF5)=>new THREE.Vector3(...d).multiplyScalar(nativeRadiusHF7).applyMatrix4(surfaceToSite395);
 const meshSupportHF7=(r:number)=>{
   const rings=layout39.rings;let lo=0,hi=rings.length-1;
   while(lo<hi){const m=(lo+hi)>>>1;if(rings[m]!.radius<r/footprint)lo=m+1;else hi=m;}
   const ring=rings[lo]!,previous=lo?rings[lo-1]!.radius:0;
   return footprint*Math.hypot(ring.radius-previous,2*Math.PI*ring.radius/ring.sectors);
 };
 for(const road of reliefHF7?.roadsHF7??[]){
   const angle=urbanAngleHF5(road.a,road.b);if(angle<1e-8)continue;
   const half=radius*urbanRoadHalfWidthHF5(road.kind);
   for(const [lo,hi] of urbanVisibleArcsHF5(road.a,road.b,observerHF7)){
     const n=Math.max(2,Math.ceil(angle*(hi-lo)/.0015));let run:RoadGradePointHF7[]=[];
     const flush=()=>{if(run.length>1)runsHF7.push({points:run,halfWidth:half*1.5,shoulder:half*3.5});run=[];};
     for(let i=0;i<=n;i++){
       const p=projectHF7(urbanArcHF5(road.a,road.b,lo+(hi-lo)*i/n));
       if(p.y<=centre.y||Math.hypot(p.x,p.z)>outer*footprint*.97){flush();continue;}
       const raw=groundAt395(p.x/footprint,p.z/footprint);
       const stream=riverNetwork395?riverAt395(p.x/footprint,p.z/footprint):null;
       if((raw.shore??-Infinity)>=-.18||stream&&stream.distance<stream.halfWidth*3.2){flush();continue;}
       run.push({x:p.x,z:p.z,y:raw.y,support:meshSupportHF7(Math.hypot(p.x,p.z))});
     }flush();
   }
 }
 const roadGradeHF7=roadGradeFieldHF7(runsHF7,Math.max(radius*.003,footprint*.01));
 // Only existing city footprints, never the LOCAL settlement clusters.
 const cityGradeHF7=(reliefHF7?.citiesHF7??[]).map(c=>{const p=projectHF7(c.direction);return {p,extent:c.extent*radius};}).filter(c=>c.p.y>centre.y&&Math.hypot(c.p.x,c.p.z)<outer*footprint*.96).map(c=>{
   const {p,extent}=c,step=extent*.65;
   const h=(x:number,z:number)=>groundAt395(x/footprint,z/footprint).y;
   const centreH=h(p.x,p.z),west=h(p.x-step,p.z),east=h(p.x+step,p.z),south=h(p.x,p.z-step),north=h(p.x,p.z+step);
   const y=(centreH*2+west+east+south+north)/6;
   return {...c,y,sx:(east-west)/(2*step),sz:(north-south)/(2*step)};
 });
 const blendTintScratchPERF1=new THREE.Color(),layerScratchPERF1=new THREE.Color();
 let gradedVerticesHF7=0;
 const put=(x:number,z:number,edge=false):void=>{
   const {h,shore,shaped,y:raw,keep}=groundAt395(x,z,edge);
   maxRelief=Math.max(maxRelief,shaped.height);
   let y=raw,riverLocal395=false;
   if(riverNetwork395&&riverLevels395&&aquaCandidate){
     const r=riverAt395(x,z),sea=aquaCandidate.level(x*footprint,z*footprint);
     riverSamples395.push(r?{distance:r.distance,halfWidth:r.halfWidth,priority:riverNetwork395.downstream[r.reach.to]!<0||r.halfWidth<r.reach.halfWidth*.999}:{distance:Infinity,halfWidth:.035});
     const depth=riverHeadDepthR11(r?.halfWidth??.035,cell395,footprint);
     let level=y-depth,streamWet=false,stableBankR11=false,mouthMaskHF4=0;
     if(r&&r.distance<r.halfWidth*2.6&&grade395.has(r.reach.from)&&grade395.has(r.reach.to)){
       let q=r.distance/Math.max(r.halfWidth,1e-6);riverLocal395=true;
       let grade=grade395.get(r.reach.from)!*(1-r.t)+grade395.get(r.reach.to)!*r.t;
       const bankShore=shore??aquaCandidate.shore(x*footprint,z*footprint);
       // Join the *actual* detailed coastline, not the coarse cell centre.
       // No additional sheet above existing sea/lake water.
       if(aqua){const p=projectRiver395(r.x,r.y);const centreShore=aquaCandidate.shore(p.x,p.z);
         const terminal=riverNetwork395.downstream[r.reach.to]!<0;
         const mouth=riverMouthR10(terminal,centreShore,centreShore,r.t);
         q/=mouth.widthGain;
         grade=Math.max(0,grade)*(terminal?mouth.gradeKeep:1);
       }
       const fade=1-smooth(outer*.96,outer,Math.hypot(x,z));
       const terminal=!!aqua&&riverNetwork395.downstream[r.reach.to]!<0;
       stableBankR11=q<2.2&&(terminal||r.halfWidth<r.reach.halfWidth*.999);
       const section=terminal?riverMouthSectionR11(y,sea,grade,q,depth,fade,bankShore,true):riverSection395(y,sea+grade,q,depth,fade,bankShore>=0,stableBankR11);
       const mouth=terminal&&q<1&&Math.abs(bankShore)<2?reconcileRiverMouthHF4(section,y,sea,q,bankShore,depth,footprint,fade,true):null;
       mouthMaskHF4=mouth?.mouthMask??0;
       const resolved=mouth??section;
       const basinRetain=terminal?1:(basinRetainHF5.get(r.reach.from)??1);
       y=basinRetain<1?softenRiverBasinHF5(y,resolved.ground,resolved.water,q,fade,basinRetain):resolved.ground;
       level=resolved.water;
       if(resolved.wet&&bankShore<0){riverWetVertices395++;streamWet=true;}
       else if(!mouthMaskHF4&&(!stableBankR11||bankShore>=0))level=y-depth;
     }
     riverLevels395.push(mouthMaskHF4>0&&shore!==undefined&&shore>=0?y-depth:level);
     mouthMasksHF4?.push(mouthMaskHF4);
     // One shared sheet at confluences and mouths. The basin retains its
     // level everywhere except dry vertices actually incised for the river.
     // A cut below sea level inland must not create an unrelated lake.
     if(combinedWaterLevels395)combinedWaterLevels395.push(mouthMaskHF4>0||streamWet||stableBankR11&&shore!==undefined&&shore<0?level:
       (shore!==undefined&&shore>=0||y>=sea||raw===y?sea:Math.min(sea,y-footprint*.0002)));
   }
   // Cut/fill the actual rendered ground, not only the pavement. Preserve
   // the entire river valley, the receiving shore and the patch rim.
   if((runsHF7.length||cityGradeHF7.length)&&(shore??aquaCandidate?.shore(x*footprint,z*footprint)??-Infinity)<-.18&&!riverLocal395&&Math.hypot(x,z)<outer*.96){
     const xx=x*footprint,zz=z*footprint,river=riverNetwork395?riverAt395(x,z):null;
     if(!river||river.distance>river.halfWidth*3.2){
       const road=roadGradeHF7(xx,zz);let target=y,weight=0;
       for(const c of cityGradeHF7){const dx=xx-c.p.x,dz=zz-c.p.z,d=Math.hypot(dx,dz);if(d>c.extent*1.35)continue;
         const w=1-smooth(c.extent,c.extent*1.35,d);if(w>weight){weight=w;target=c.y+c.sx*dx+c.sz*dz;}}
       if(road&&road.weight>0){
         const combined=road.weight+weight*(1-road.weight);
         target=(road.grade*road.weight+target*weight*(1-road.weight))/combined;weight=combined;
       }
       if(weight>0){
         const minimum=aqua? aqua.level(xx,zz)+radius*1e-8:-Infinity;
         const adjusted=applyRoadGradeHF7(y,target,weight*(1-smooth(outer*.90,outer*.96,Math.hypot(x,z))),radius*.00035,minimum);
         if(adjusted!==y){y=adjusted;gradedVerticesHF7++;
           // These are dry vertices only; retain their dry classification
           // instead of creating false water when the carriageway is cut.
           if(riverLevels395)riverLevels395[riverLevels395.length-1]=y-Math.max(radius*1e-8,footprint*.0002);
           if(combinedWaterLevels395){const i=combinedWaterLevels395.length-1;combinedWaterLevels395[i]=Math.min(combinedWaterLevels395[i]!,y-radius*1e-8);}
         }
       }
     }
   }
   vertices.push(x*footprint,y,z*footprint);
   // AQUA classification and albedo must use the same radial reference.
   // A high ridge must not pull the blue atlas texels uphill.
   local.set(x*footprint,aqua?aqua.level(x*footprint,z*footprint):riverLocal395&&aquaCandidate?aquaCandidate.level(x*footprint,z*footprint):y,z*footprint);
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
   const blendTint=(h.worldBlend??0)>0?blendTintScratchPERF1.copy(tint).lerp(globalTint39,h.worldBlend!):tint;
   const layer=layerScratchPERF1.copy(white).lerp(blendTint,.12+rock*.13)
     .lerp(rockTint,rock*(h.worldBlend?(.19-.07*materialIce):(ice?.12:.19)))
     .lerp(sedimentTint,sediment*(h.worldBlend?(.10+.12*materialDesert):(isDesert?.22:.10)))
     .multiplyScalar(clamp(1+(h.ridge-.3)*.11-h.road*.18,.87,1.12));
   if(h.worldBlend){
     // Existing ice atlas supplies the base colour. Keep frozen relief solid,
     // with bounded mineral/snow variation rather than a second ice shell.
     layer.lerp(iceTint39,materialIce*(.18+.16*(1-h.rock))*h.worldBlend);
     layer.lerp(volcanicTint39,(h.volcanicWeight??0)*.20);
   }
   // Canonical crater contrast on the real terrain vertex colours.
   // Fade at the existing coastline and parcel rim; no change to normals,
   // depth, water classification, or direct/night stellar lighting.
   if(naturalLunar39&&h.primaryCrater01!==undefined){
     const dryWeight=aqua?smooth(0,.18,-(shore??0)):1;
     layer.multiplyScalar(moonRelief1Tint39(h.primaryCrater01,(h.worldBlend??0)*dryWeight));
   }
   // Regional climate subtly modulates existing land colours only. Never
   // recolour water, ice, volcanic areas, roads or the local built enclave.
   if(environment.environmentTone396&&!environment.moon&&(h.worldBlend??0)>0&&materialIce<.25&&(h.volcanicWeight??0)<.2&&h.road<.1&&(!aqua||(shore!==undefined&&shore<-.1))&&!riverLocal395){
     const tone396=environment.environmentTone396(onBody.x,onBody.y,onBody.z);
     if(Number.isFinite(tone396))layer.multiplyScalar(1+(clamp(tone396,.96,1.04)-1)*(h.worldBlend??0));
   }
   layer.lerp(white,1-influence);
   if(aqua&&shore!==undefined){
     // Underwater bed is mineral, not the blue ocean albedo of the globe.
     if(shore>0)layer.copy(rockTint).lerp(sedimentTint,h.sediment*.38).multiplyScalar(.73+h.rock*.25);
     else layer.multiplyScalar(.83+.17*Math.min(1,-shore*3));
   }
   // Only a material attribute: use the same signed coastal atlas and keep
   // both sides of the shoreline available for fragment interpolation.
   if(aqua&&!supportOnly39){
     const xx=x*footprint,zz=z*footprint;
     const road=runsHF7.length?roadGradeHF7(xx,zz)?.weight??0:0;
     const city=cityGradeHF7.some(c=>Math.hypot(xx-c.p.x,zz-c.p.z)<c.extent*1.35);
     const built=city?1:Math.max(h.road,road,naturalRegion39?0:1-(h.worldBlend??0));
     const eligible=shore===undefined?0:beachEligibilityHF8({slope:h.slope,ice:materialIce,volcanic:h.volcanicWeight??0,sediment:h.sediment,rock:h.rock,built,river:riverLocal395});
     beachVerticesHF8.push(shore??-5,eligible*(1-smooth(outer*.96,outer*.995,r)));
   }
   if(snowLocalHF5||seasonal4012){
     const dry=(!aqua||(shore!==undefined&&shore<0))&&!riverLocal395;
     const xx=x*footprint,zz=z*footprint;
     const urbanRoad=runsHF7.length?roadGradeHF7(xx,zz)?.weight??0:0;
     const urbanCity=cityGradeHF7.some(c=>Math.hypot(xx-c.p.x,zz-c.p.z)<c.extent*1.35);
     const built=urbanCity?1:Math.max(h.road,urbanRoad,(naturalRegion39?0:1-(h.worldBlend??0)));
     // Keep the physical geographic elevation, not the exaggerated local mesh height.
     // A coherent snowline follows the existing hills; exclusions are applied
     // AFTER optical transfer so roads/ice/volcanic ground cannot be whitened.
     const nivalReliefHF6=h.rawElevationMetersHF6===undefined?undefined:{rawElevationMeters:h.rawElevationMetersHF6,shore:shore??null,slope01:h.slope,ice01:materialIce,desert01:materialDesert,volcanic01:h.volcanicWeight??0};
     const eligible=dry?clamp((1-smooth(.05,.4,built))*(1-smooth(.1,.4,materialIce))*(1-smooth(.15,.55,h.volcanicWeight??0))):0;
     if(snowLocalHF5)snowGroundHF4.push(snowLocalHF5(u,v,nivalReliefHF6,influence)*eligible);
     if(seasonal4012){seasonEligibility4012.push(eligible);
       if(localSeasonSnow4012){const delta=eligible>0?localSeasonSnow4012(u,v,nivalReliefHF6,influence):[0,0];seasonSnowDelta4012.push(delta[0]!,delta[1]!);}
     }
   }
   if(volcanicWorldV1&&!supportOnly39){
     // Coordinates use the canonical body sphere, never the parcel seed.
     // Even zero-weight vertices get continuous coordinates at the boundary.
     const volcano=h.volsurfV1;
     // Use the same undisplaced body direction even on zero-weight vertices.
     if(!volcano)geologyDirection.set(x*footprint,baseAt(x,z),z*footprint).applyMatrix4(siteToSurface);
     const km=volcano?0:worldGeology!.radiusKm/Math.max(1e-12,geologyDirection.length());
     const offset=(worldGeology!.seed>>>0)%8191;
     volcanicKmV1.push((volcano?.xKm??geologyDirection.x*km)+offset,(volcano?.yKm??geologyDirection.y*km)-offset*.73,(volcano?.zKm??geologyDirection.z*km)+offset*.41);
     const xx=x*footprint,zz=z*footprint;
     const road=runsHF7.length?roadGradeHF7(xx,zz)?.weight??0:0;
     const city=cityGradeHF7.some(c=>Math.hypot(xx-c.p.x,zz-c.p.z)<c.extent*1.35);
     const clearance=Math.min(h.volsurfClearanceV1??0,keep,1-smooth(.04,.40,Math.max(h.road,road,city?1:0)));
     const volcanicShore=shore??aquaCandidate?.shore(xx,zz);
     const snowKeepV1=snowLocalHF5&&(volcano?.heat??0)===0?1-clamp(snowGroundHF4[snowGroundHF4.length-1]??0):1;
     const weight=volsurf1Weight(volcano,clearance,influence,(!aquaCandidate||(volcanicShore!==undefined&&volcanicShore<-.18))&&!riverLocal395)*snowKeepV1;
     if(weight>0){volcanicVerticesV1++;volcanicMaxWeightV1=Math.max(volcanicMaxWeightV1,weight);if((volcano?.heat??0)>0)volcanicHotVerticesV1++;}
     volcanicContextV1.push(weight,volcano?.heat??0,volcano?.slope??0,volcano?.vent??0);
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
 const originalIndices395=surfaceTerrainIndicesPERF1(layout39);
 const refinement395=riverLevels395&&localReach395.size?refineRiverTriangles395(originalIndices395,(a,b)=>{
   const p=riverSamples395[a],q=riverSamples395[b];if(!p||!q||!Number.isFinite(Math.min(p.distance,q.distance)))return false;
   const du=Math.abs(uvs[a*2]!-uvs[b*2]!),dv=uvs[a*2+1]!-uvs[b*2+1]!;
   const distance=Math.hypot(Math.min(du,1-du)*riverNetwork395!.span,dv*riverNetwork395!.height);
   const priority=p.priority||q.priority;
   if(distance<Math.max(priority ? .003 : .008,Math.min(p.halfWidth,q.halfWidth)*(priority ? .55 : .8)))return false;
   if(Math.min(p.distance-p.halfWidth*2.2,q.distance-q.halfWidth*2.2)>distance)return false;
   // Keep the native globe cut boundary exactly on its original chord.
   const ax=vertices[a*3]!,az=vertices[a*3+2]!,bx=vertices[b*3]!,bz=vertices[b*3+2]!;
   return !(Math.hypot(ax,az)>outer*footprint*.995&&Math.hypot(bx,bz)>outer*footprint*.995);
 },(a,b)=>{const index=vertices.length/3;put((vertices[a*3]!+vertices[b*3]!)/(2*footprint),(vertices[a*3+2]!+vertices[b*3+2]!)/(2*footprint));return index;},RIVER_REFINEMENT_BUDGET_HF1,RIVER_REFINEMENT_PASSES_HF1,(a,b)=>!!(riverSamples395[a]?.priority||riverSamples395[b]?.priority),
 (a,b)=>{const p=riverSamples395[a],q=riverSamples395[b];return !!p&&!!q&&Number.isFinite(Math.min(p.distance,q.distance));}):null;
 riverSamples395.length=0;
 const indices=refinement395?.indices??originalIndices395;
 const contactTriangles395=(x:number,z:number):readonly number[]=>{
   const base=surfaceTerrainContactTriangles39(layout39,x/footprint,z/footprint);
   if(!refinement395?.children.size)return base;
   const expanded:number[]=[];for(let i=0;i<base.length;i+=3){const a=base[i]!,b=base[i+1]!,c=base[i+2]!;
     expanded.push(...(refinement395.children.get(`${a},${b},${c}`)??[a,b,c]));}
   return expanded;
 };
 const geometry=new THREE.BufferGeometry();
 geometry.setIndex(indices);
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 // HF2R3: only the dry reconstructed lunar lighting basis changes.
 // Positions, UVs, colors, index topology and contact triangles stay exact.
 // Do not touch the normals of an aquatic bed or planetary mesh.
 if((naturalLunar39||naturalRegion39&&!!worldGeology)&&!aqua&&!riverLevels395){
   const pos=geometry.getAttribute('position');
   geometry.setAttribute('normal',new THREE.BufferAttribute(surfaceLunarNormals39(pos.array,indices),3));
 }else geometry.computeVertexNormals();
 const material=new THREE.MeshStandardMaterial({map:cleanRiverGround395??originalMaterial.map,color:0xffffff,
   roughness:.96,metalness:0,side:THREE.DoubleSide,vertexColors:true});
 if(beachVerticesHF8.length){geometry.setAttribute('beachHF8',new THREE.Float32BufferAttribute(beachVerticesHF8,2));bindBeachHF8(material);}
 if(volcanicVerticesV1){geometry.setAttribute('volsurfKm',new THREE.Float32BufferAttribute(volcanicKmV1,3));geometry.setAttribute('volsurfContext',new THREE.Float32BufferAttribute(volcanicContextV1,4));bindVolsurf1(material);}
 if(snowLocalHF5){geometry.setAttribute('snowGroundHF4',new THREE.Float32BufferAttribute(snowGroundHF4,1));bindSnowGroundHF5(material);}
 if(seasonal4012)geometry.setAttribute('seasonEligibility4012',new THREE.Float32BufferAttribute(seasonEligibility4012,1));
 if(localSeasonSnow4012)geometry.setAttribute('seasonSnowDelta4012',new THREE.Float32BufferAttribute(seasonSnowDelta4012,2));
 const terrain=new THREE.Mesh(geometry,material);
 terrain.name='GENESIS COLSURF.6G suelo local 3D conforme al atlas orbital';
 if(riverNetwork395)terrain.userData['riverGeometryR4']={wetVertices:riverWetVertices395,refinedVertices:refinement395?.added??0,localReaches:localReach395.size};
 terrain.userData['roadGradeHF7']={runs:runsHF7.length,gradedVertices:gradedVerticesHF7,cities:cityGradeHF7.length};
 terrain.frustumCulled=false;terrain.receiveShadow=true;terrain.castShadow=true;
 if(supportOnly39)terrain.visible=false;
 site.add(terrain);
 const joinedWater395=!!(aqua&&riverWetVertices395&&combinedWaterLevels395);
 const water=aqua&&!supportOnly39?aqua1Water(geometry,aqua,footprint,site,waterTint??'#236f93',environment.atmospherePresent===true||((environment.pressurePascal??0)>0),undefined,joinedWater395?combinedWaterLevels395!:undefined,joinedWater395?mouthMasksHF4!:undefined):null;
 const river395=riverLevels395&&riverWetVertices395&&aquaCandidate&&!supportOnly39&&!joinedWater395
   ?aqua1Water(geometry,aquaCandidate,footprint,site,'#286783',false,riverLevels395):null;

 // COLSURF.6I: muestreo EXACTO del triángulo visible. No se extrapola otra
 // esfera ni se supone que la altura continua sea igual a la malla LOD.
 const heights=geometry.getAttribute('position') as THREE.BufferAttribute;
 const renderedPoint=(index:number):THREE.Vector3=>new THREE.Vector3(
   heights.getX(index),heights.getY(index),heights.getZ(index));
 type TriangleContactHF1={a:number;b:number;c:number;height:number};
 let lastContactXHF1=NaN,lastContactZHF1=NaN,lastContactHF1:TriangleContactHF1|null=null;
 const locateContactHF1=(x:number,z:number):TriangleContactHF1|null=>{
   if(!Number.isFinite(x)||!Number.isFinite(z))return null;
   if(x===lastContactXHF1&&z===lastContactZHF1)return lastContactHF1;
   lastContactXHF1=x;lastContactZHF1=z;lastContactHF1=null;
   const triangles=contactTriangles395(x,z);
   for(let i=0;i<triangles.length;i+=3){
     const a=triangles[i]!,b=triangles[i+1]!,c=triangles[i+2]!;
     const height=surfaceTriangleHeight403(heights.getX(a),heights.getY(a),heights.getZ(a),heights.getX(b),heights.getY(b),heights.getZ(b),heights.getX(c),heights.getY(c),heights.getZ(c),x,z);
     if(height!==null)return lastContactHF1={a,b,c,height};
   }
   return null;
 };
 const sampleSurfaceAt=(x:number,z:number):Colsurf6IRenderedContact|null=>{
   const hit=locateContactHF1(x,z);
   // Only consumers that require a normal pay for vector construction.
   return hit?colsurf6iContactOnTriangle(renderedPoint(hit.a),renderedPoint(hit.b),renderedPoint(hit.c),x,z):null;
 };
 const waterPositions39=water?.mesh.geometry.getAttribute('position');
 const hasBasinContact395=!!waterPositions39||joinedWater395;
 const sampleWaterComponents395=(x:number,z:number):{basin:number|null;river:number|null}=>{
   if((!hasBasinContact395&&!riverWetVertices395)||!Number.isFinite(x)||!Number.isFinite(z))return {basin:null,river:null};
   const waterPoint=(i:number)=>waterPositions39?new THREE.Vector3(waterPositions39.getX(i),waterPositions39.getY(i),waterPositions39.getZ(i)):new THREE.Vector3(heights.getX(i),Math.fround(joinedWater395?combinedWaterLevels395![i]!:aqua!.level(heights.getX(i),heights.getZ(i))),heights.getZ(i));
   const riverPoint=(i:number)=>new THREE.Vector3(heights.getX(i),Math.fround(riverLevels395![i]!),heights.getZ(i));
   const hit=locateContactHF1(x,z);
   if(hit){const {a,b,c,height:bed}=hit;
     const height=(u:THREE.Vector3,v:THREE.Vector3,w:THREE.Vector3)=>surfaceTriangleHeight403(u.x,u.y,u.z,v.x,v.y,v.z,w.x,w.y,w.z,x,z);
     const wet=hasBasinContact395?height(waterPoint(a),waterPoint(b),waterPoint(c)):null;
     const stream=riverWetVertices395&&riverLevels395?height(riverPoint(a),riverPoint(b),riverPoint(c)):null;
     if(joinedWater395){const level=wet!==null&&wet>bed?wet:null;
       if(level!==null&&aqua!.shore(x,z)<0){
         if(stream!==null&&stream>bed)return {basin:null,river:level};
         const reach=riverAt395(x/footprint,z/footprint);
         if(reach&&reach.distance<reach.halfWidth*1.2&&localReach395.has(reach.reach.from))return {basin:null,river:level};
       }
       return {basin:level,river:null};}
     return {basin:wet!==null&&wet>bed?wet:null,river:stream!==null&&stream>bed?stream:null};
   }
   return {basin:null,river:null};
 };
 const sampleWaterAt39=(x:number,z:number):number|null=>{
   const {basin,river}=sampleWaterComponents395(x,z),level=Math.max(basin??-Infinity,river??-Infinity);
   return Number.isFinite(level)?level:null;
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
 // The canonical catalogue is scoped to natural dry reconstructions. Keep
 // built enclaves, small gravel and water exclusions on the approved path.
 const rockCentre399=new THREE.Vector3().applyMatrix4(siteToSurface);
 const rockRadius399=lunarSphereRadius39??rockCentre399.length();
 const rockCap399=Math.asin(Math.min(.999,Math.min(outer*.72,192)*footprint/radius));
 const persistentRocks399=!supportOnly39&&naturalRegion39&&worldGeology&&!aqua&&!riverNetwork395&&rockCap399<=.045&&lunarSphereRadius39!==null&&rockRadius399>0
   ?spatialRocks399(worldGeology.seed,rockCentre399.x,rockCentre399.y,rockCentre399.z,rockCap399):null;
 for(let group=0;!supportOnly39&&group<batches.length;group++){
   const batch=batches[group]!;
   for(let variant=0;variant<2;variant++){
     const stable399=batch.family==='OUTCROP'&&persistentRocks399!==null;
     const candidates399=stable399?persistentRocks399!.filter(c=>c.variant===variant&&c.far===(batch.lod==='FAR')):null;
     const rockSeed399=stable399?worldGeology!.seed:seed;
     const g=colsurf6iOrganicRockGeometry(rockSeed399,batch.family,batch.lod,variant);
     const baseRockColorHF1=tint.clone().lerp(rockTint,batch.family==='OUTCROP'?.60:.49);
     if(cryosurfRockWeightHF1>0)baseRockColorHF1.lerp(cryoRockTintHF1,batch.family==='OUTCROP'?.92:.86);
     const mat=new THREE.MeshStandardMaterial({
       color:baseRockColorHF1,
       vertexColors:true,roughness:cryosurfRockWeightHF1>0?.985:.96,metalness:cryosurfRockWeightHF1>0?.005:.015,side:THREE.FrontSide,
     });
     if(cryosurfRockWeightHF1>0)bindCryosurf1SolidMaterial(mat,cryosurfRockWeightHF1);
     const limit=candidates399?.length??Math.ceil(batch.count/2);
     if(limit===0){g.dispose();mat.dispose();continue;}
     const mesh=new THREE.InstancedMesh(g,mat,limit);
     mesh.name=`COLSURF.6I ${batch.family} ${batch.lod} ${variant}`;
     mesh.userData['colsurf6iRockField']=true;
     const points=g.getAttribute('position');
     const transform=new THREE.Matrix4(),quaternion=new THREE.Quaternion();
     const slopeRotation=new THREE.Quaternion(),yawRotation=new THREE.Quaternion();
     const scale=new THREE.Vector3(),position=new THREE.Vector3();
     let placed=0;
     const ids399:number[]=[];
     for(let i=0;i<limit;i++){
       const candidate399=candidates399?.[i];
       const index=candidate399?.id??i*2+variant;
       const salt=group*101+variant*31;
       // El 70 % de las rocas pertenece a acumulaciones geológicas; el resto
       // ocupa zonas abiertas. La semilla global modifica ambos patrones.
       const cluster=colsurf6iRockHash(rockSeed399,index+salt,211)<(naturalLunar39 ? .45 : .70);
       const clusterIndex=Math.floor(colsurf6iRockHash(rockSeed399,index+salt,251)*13);
       const ca=colsurf6iRockHash(rockSeed399,clusterIndex,271)*Math.PI*2;
       const near=batch.lod==='NEAR';
       const cr=near?10+Math.sqrt(colsurf6iRockHash(rockSeed399,clusterIndex,281))*29*distributionScale
         :20*distributionScale+Math.sqrt(colsurf6iRockHash(rockSeed399,clusterIndex,281))*Math.min(145,outer*.52);
       const maxDistance=Math.min(outer*.73,near?38:192);
       const minDistance=batch.family==='GRAVEL'?3:batch.family==='COBBLE'?6:12;
       if(!stable399&&maxDistance<=minDistance)continue;
       const r=minDistance+Math.sqrt(colsurf6iRockHash(rockSeed399,index+salt,301))*(maxDistance-minDistance);
       const angle=colsurf6iRockHash(rockSeed399,index+salt,331)*Math.PI*2;
       let x=cluster?cr*Math.cos(ca)+(colsurf6iRockHash(rockSeed399,index+salt,341)-.5)*24*distributionScale:r*Math.cos(angle);
       let z=cluster?cr*Math.sin(ca)+(colsurf6iRockHash(rockSeed399,index+salt,351)-.5)*24*distributionScale:r*Math.sin(angle);
       if(candidate399){
         const point399=new THREE.Vector3(candidate399.x,candidate399.y,candidate399.z).multiplyScalar(rockRadius399).applyMatrix4(surfaceToSite395);
         x=point399.x/footprint;z=point399.z/footprint;
       }
       const distance=Math.hypot(x,z);
       if(distance>=outer*.72||distance<minDistance||
           (!stable399&&((near&&distance>45)||(!near&&distance<23*distributionScale))))continue;
       if(urbanKeepHF4R2(x,z)<.5)continue;
       const f=terrainAt(x,z);
       const geologyChance=naturalLunar39
         ?clamp((batch.family==='GRAVEL' ? .52 : batch.family==='COBBLE' ? .24 : .08)+f.rock*.52+f.slope*.15-f.sediment*.13,0,1)
         :clamp(.34+f.rock*.56+f.slope*.16-f.sediment*.22,0,1);
       if(f.road>.24||colsurf6iRockHash(rockSeed399,index+salt,361)>geologyChance)continue;
       const contact=sampleSurfaceAt(x*footprint,z*footprint);
       if(!contact)continue; // Jamás inventar una altura cuando falla el apoyo.
       if(aqua&&aqua.level(x*footprint,z*footprint)-contact.height>footprint*2.5)continue;
       if(riverNetwork395&&riverBankClearance395(x*footprint,z*footprint)<0)continue;
       const sizeValue=(batch.min+(batch.max-batch.min)*
         Math.pow(colsurf6iRockHash(rockSeed399,index+salt,391),naturalLunar39?2.3:1.5))*(naturalLunar39?(batch.family==='OUTCROP' ? .60 : .73):1);
       scale.set(footprint*sizeValue*(.86+colsurf6iRockHash(rockSeed399,index+salt,401)*.24),
         footprint*sizeValue*(.62+colsurf6iRockHash(rockSeed399,index+salt,411)*.20),
         footprint*sizeValue*(.88+colsurf6iRockHash(rockSeed399,index+salt,421)*.24));
       // Adaptación ligera a la pendiente: nunca poner piedras de canto.
       const normal=contact.normal.clone().lerp(up,.35).normalize();
       slopeRotation.setFromUnitVectors(up,normal);
       let heading399=0;
       if(candidate399){
         // Same body-fixed tangent reference in both overlapping parcels.
         const axis399=Math.abs(candidate399.y)>.99999?new THREE.Vector3(1,0,0):up;
         const east399=new THREE.Vector3().crossVectors(axis399,new THREE.Vector3(candidate399.x,candidate399.y,candidate399.z)).transformDirection(surfaceToSite395);
         heading399=Math.atan2(east399.x,east399.z);
       }
       yawRotation.setFromAxisAngle(up,heading399+colsurf6iRockHash(rockSeed399,index+salt,441)*Math.PI*2);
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
       const shade=.85+.27*colsurf6iRockHash(rockSeed399,index+salt,461);
       const instanceColorHF1=cryosurfRockWeightHF1>0
         ?cryoRockInstanceTintHF1.clone().multiplyScalar(.88+.10*colsurf6iRockHash(rockSeed399,index+salt,461))
         :new THREE.Color(shade,shade*.99,shade*.97);
       mesh.setColorAt(placed,instanceColorHF1);
       if(candidate399)ids399.push(candidate399.id);
       placed++;
     }
     if(placed===0){mesh.dispose();g.dispose();mat.dispose();continue;}
     mesh.count=placed;
     if(stable399)mesh.userData['spatialRockIds399']=ids399;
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
   rockCount:totalRocks,supportSamples,foundationLiftFootprints:foundationLift/footprint,rockFamilies:rocks.length,
   ...(volcanicWorldV1?{volcanicVerticesV1,volcanicHotVerticesV1,volcanicMaxWeightV1}:{} )});
 if(!supportOnly39)site.userData['colsurf6TerrainDiagnostics']=diagnostics;
 if(aqua&&!supportOnly39){
   const shoreSamples=[aqua.shore(0,0)];
   for(let i=0;i<16;i++){const a=i*Math.PI/8;shoreSamples.push(aqua.shore(footprint*Math.cos(a),footprint*Math.sin(a)));}
   site.userData['colsurfAqua1Diagnostics']=Object.freeze({source:'ORBITAL_CLASS_ATLAS',
     classification:aqua1Classify(shoreSamples[0]!,shoreSamples),region:aqua.region,
     hydrology39:aqua.hydrologyAt39?.(0,0)??null,
     scientificStatus:'RECONSTRUCTION_NOT_OBSERVED',waterTint:waterTint??'#236f93'});
 }
 terrain.userData['riverPerformanceHF1']={buildMs:performance.now()-startedHF1,vertices:heights.count,triangles:indices.length/3,refinedVertices:refinement395?.added??0,supportCache398:!!cachedSupport398};
 const roadReuse403=():SurfaceRoadReuse403=>{
   const map=originalMaterial.map,detail=map?.userData['genesisAqua1ClassAtlas'],source=map?.userData['genesisSolidSurfaceSourceVISSURF1'];
   const mask=detail?.mask??source?.surfaceClassMask;
   const guards:ArrayLike<number>[]=[heights.array,geometry.getIndex()!.array,nativePosition!.array,...(nativeIndex?[nativeIndex.array]:[]),
     ...(waterPositions39?[waterPositions39.array]:[]),...(riverLevels395?[riverLevels395]:[]),...(combinedWaterLevels395?[combinedWaterLevels395]:[]),
     ...(mask instanceof Uint8Array?[mask]:[])];
   if(riverNetwork395){guards.push(riverNetwork395.downstream,riverNetwork395.filled,riverNetwork395.runoff);}
   const key=JSON.stringify(['40.3:roads',supportKey398,seed,naturalRegion39,resourceIdentity398(map),map?.version,map?.flipY,
     detail?.width??source?.width,detail?.height??source?.height,resourceIdentity398(riverNetwork395),!!aqua,joinedWater395,
     [...localReach395],mouthExtensionsR11.map(e=>[e.reach.from,e.ax,e.az,e.bx,e.bz,e.width,e.metric])]);
   return {key,guards};
 };
 return Object.freeze({terrain,rocks:Object.freeze(rocks),...(aqua&&water?{aqua:{geography:aqua,water}}:{}),...(river395?{river395}:{}),...(supportOnly39&&aqua?{supportGeography39:aqua}:{}),sampleSurfaceAt,sampleHeight403:(x:number,z:number)=>locateContactHF1(x,z)?.height??null, ...(cacheSupport398?{roadReuse403}:{}),sampleWaterAt39,...(riverWetVertices395?{sampleWaterComponents395}:{}),...(riverNetwork395?{riverBankClearance395,riverBridgeClearanceR11,riverClearancesHF1}:{}),radiusFootprints:supportOnly39?nearLimit:outer,outerSectors39:layout39.rings[layout39.rings.length-1]!.sectors,outerRingOffset39:layout39.rings[layout39.rings.length-1]!.offset,
   triangles:indices.length/3,layout398:layout39,diagnostics,
   dispose:()=>{
     if(disposed)return;disposed=true;
     water?.dispose();river395?.dispose();
     site.remove(terrain,...rocks);
     if(aqua&&!supportOnly39)delete site.userData['colsurfAqua1Diagnostics'];
     if(site.userData['colsurf6TerrainDiagnostics']===diagnostics)
       delete site.userData['colsurf6TerrainDiagnostics'];
     geometry.dispose();terrain.material.dispose();cleanRiverGround395?.dispose();
     for(const rock of rocks){rock.dispose();rock.geometry.dispose();(rock.material as THREE.Material).dispose();}
   },
 });
}
