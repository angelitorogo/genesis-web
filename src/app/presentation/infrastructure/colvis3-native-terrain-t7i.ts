import {bindSeasonalGround4012,bindSeasonalWater4012} from '../environment/seasonal-material-4012';
/** GENESIS 38.bis-T7l — terreno nativo anclado al frame local COLVIS.2.
 * Nada se escala con la cámara: la misma distancia física que ocupa una
 * estructura ocupa una unidad del mapa procedural del terreno.
 * Sin nuevos meshes, sin paneles superpuestos y sin cambiar ciencia VIDA.8.
 */
import type {LocalWaterContact396} from '../environment/environment-elevation-hf3-396';
import * as THREE from 'three';
import {SURFACE_TERRAIN_NORMAL_399_GLSL} from './surface-terrain-normal-399';
import {bindVolsurf1} from './surface-volcanism-material-volsurf1';
import {buildCryosurfMask1} from './surface-cryosurf1';
import {bindCryosurf1} from './surface-cryosurf1-material';
import {bindBeachHF8} from './colsurf-beach-hf8-396';
import {attachSurfaceRimSealHF9} from './surface-rim-seal-three-hf9-396';
import {bindSnowGroundHF5} from '../environment/environment-snow-material-hf4-396';
import {surfaceRayBatchPERF1} from './surface-perf1-ray-39';
import type {SurfaceSettlementContact39} from './surface-settlement-render-39';
import type {SurfaceRoadReuse403} from './surface-open-perf-403';
import {aerialEnvelopeFromMeshes39,surfaceRelativeMatrix403} from './surface-aerial-envelope-three-39';
import type {AerialEnvelope39} from './surface-aerial-camera-39';
import {cachedMaterial398} from './surface-material-cache-398';
import {attachTerrainChunks398} from './surface-chunks-render-398';
import { colvis3TerrainDualBasisT7l } from './colvis3-colony-terrain-frame-t7l';
import { attachColsurf3ColonyLandscape,colsurf4r6NativeGroundY } from './colsurf3-colony-landscape';
import { colsurf3LocalityProfile, type Colsurf3Environment } from './colsurf3-colonial-geology';
import { attachColsurf6LocalClouds } from './colsurf6-local-clouds';
import { attachColsurf6NativePatch } from './colsurf6-native-patch';
import {surfaceNativeCutRadius39,surfaceVisibleNativeEdges39} from './surface-water-topology-39';
import {surfaceTerrainDetailExtent39} from './surface-terrain-detail-39';
import { attachColsurf6IColonyStability } from './colsurf6i-colony-stability';
import {hf16CreateHorizonBuilder,type HF16HorizonProfile,type HF16Vector} from './colsurf-n2-hf16-topographic-horizon';
import {colsurfN2SafeEyeHeight} from './colsurf-n2-free-camera';
import {aquaHorizonHF1R4,type AquaHorizonHF1R4,type AquaHorizonMeshHF1R4} from './colsurf-aqua1-hf1r4-horizon';
import {attachAqua1Platform} from './colsurf-aqua1-platform';
import type {Colvis3ColonyDetailsT7c} from './colvis3-colony-visibility-t7c';
import type {ColsurfN2IlluminatingSource,AerialStellarSourceHF4d,AerialAmbientHF4e} from './colsurf-n2-stellar-horizon-occlusion';
import type {SurfaceOrbitalObserver39} from './surface-orbital-light-39';
import {patchTerrainOrbitalBounceHF4b} from './orbital-night-fill-hf4-39';
import {patchHostTerrainFillHF5} from './host-night-fill-hf5';
import {patchAerialStellarFrontHF4d,AERIAL_STELLAR_MIN_DISC_HF4d,AERIAL_STELLAR_MAX_DISC_HF4d} from './surface-aerial-stellar-front-hf4d-39';

export interface SurfaceContactHF3 {readonly ground:THREE.Vector3;readonly water:THREE.Vector3|null}

export interface Colvis3NativeTerrainT7i {
  /** One-shot world-space contact against the triangles in the active parcel. */
  sampleContactHF3(origin:THREE.Vector3,up:THREE.Vector3):SurfaceContactHF3|null;
  terrainPerformancePERF1?:unknown;
  readonly seasonalLocalSnow4012?:boolean;
  roadReuse403?():SurfaceRoadReuse403;
  finishRemoteContactsPERF1?():Readonly<{queries:number;originalTriangles:number;candidateTriangles:number;fallbacks:number}>;
  setZoom(zoom:number):void;
  /** Cota real del terreno renderizado, en coordenadas locales del enclave. */
  sampleGroundAt(x:number,z:number):number|null;
  /** Actual natural terrain/water contact, excluding decks and camera clearance. */
  environmentWaterContact396?(x:number,z:number):LocalWaterContact396|null;
  /** 39.4: dry support and water kept separate, unlike camera clearance. */
  sampleInfrastructureContact39?(x:number,z:number,building?:boolean):SurfaceSettlementContact39|null;
  /** PRIM.1: actual local terrain boundary, read-only (no extra sampling). */
  readonly primitiveExtent39?:number;
  /** NAV.1: extent of the existing rendered parcel, including legacy lunar terrain. */
  readonly navigationExtent39?:number;
  roadClearanceHF3?(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3):number;
  /** HF1: conservative top of rendered terrain/water in the camera clearance square. */
  aerialEnvelope39?():AerialEnvelope39;
  /** Perfil del enclave o del ojo libre, medido sobre las mallas naturales reales. */
  horizonHF16(eye?:HF16Vector):HF16HorizonProfile|null;
  updateFrame(camera:THREE.Camera,viewportHeight?:number):void;
  /** Independent, local radiance after the inherited planetary night masks. */
  updateOrbitalNightHF4b?(observer:SurfaceOrbitalObserver39|undefined,camera:THREE.Camera):void;
  updateAerialStellarHF4d?(sources:readonly AerialStellarSourceHF4d[],camera:THREE.Camera,ambient?:AerialAmbientHF4e):void;
  readonly aquaTargetOffset:number;
  updateAqua(seconds:number,sky:THREE.Color|null,sources:readonly ColsurfN2IlluminatingSource[],natural?:SurfaceOrbitalObserver39['naturalNight4011']):void;
  dispose():void;
}

const TEXTURE_SIZE_T7L=512;
const MINERAL_ATLAS_SIZE_R6=256;
// Minimum extent for the legacy lunar/native fallback. HF4 extends detail
// to the actual high-resolution parcel radius, never to the camera zoom.
const VISIBLE_FOOTPRINT_RADIUS_T7L=175;

function colvis3BuildHF16Horizon(
  eye:{x:number;y:number;z:number},
  colonySite:THREE.Object3D,
  surface:THREE.Mesh,
  planetPatchTerrain:THREE.Mesh|undefined,
  landscapeTerrain:THREE.Mesh|undefined,
  waterMesh:THREE.Mesh|undefined,
  nativeCut?:Readonly<{radius:number;centreY:number}>,
):HF16HorizonProfile|null{
  const builder=hf16CreateHorizonBuilder(eye);
  colonySite.updateWorldMatrix(true,false);
  const inverse=colonySite.matrixWorld.clone().invert();
  // Only natural terrain, not buildings, translucent shells or helpers.
  // The original globe is cut under the local patch. Retain its exterior edges,
  // the actual relief and only the physically wet triangles of the water mesh.
  const meshes:(THREE.Mesh|undefined)[]=[surface,planetPatchTerrain,landscapeTerrain];
  if(waterMesh)meshes.push(waterMesh);
  const matrix=new THREE.Matrix4();
  for(const mesh of meshes){
    if(!mesh||!mesh.visible)continue;
    mesh.updateWorldMatrix(true,false);
    matrix.multiplyMatrices(inverse,mesh.matrixWorld);
    const positions=mesh.geometry.getAttribute('position'),index=mesh.geometry.getIndex();
    if(!positions)continue;
    const vertices=Array.from({length:positions.count},(_,i)=>new THREE.Vector3(
      positions.getX(i),positions.getY(i),positions.getZ(i)).applyMatrix4(matrix));
    if(mesh===surface&&nativeCut){
      const p=Float64Array.from(vertices.flatMap(v=>[v.x,v.y,v.z]));
      const ix=index?Uint32Array.from({length:index.count},(_,i)=>index.getX(i)):null;
      const visible=surfaceVisibleNativeEdges39(p,ix,nativeCut.radius,nativeCut.centreY);
      for(let i=0;i<visible.indices.length;i+=3){
        const a=visible.indices[i]!*3,b=visible.indices[i+1]!*3;
        builder.edge({x:visible.positions[a]!,y:visible.positions[a+1]!,z:visible.positions[a+2]!},
          {x:visible.positions[b]!,y:visible.positions[b+1]!,z:visible.positions[b+2]!});
      }
      continue;
    }
    const size=index?.count??positions.count;
    for(let i=0;i+2<size;i+=3){
      const a=vertices[index?.getX(i)??i]!,b=vertices[index?.getX(i+1)??i+1]!,c=vertices[index?.getX(i+2)??i+2]!;
      builder.edge(a,b);builder.edge(b,c);builder.edge(c,a);
    }
  }
  return builder.finish();
}

export function attachColvis3NativeTerrainT7i(
  surface:THREE.Mesh,
  colonySite:THREE.Object3D,
  seed:number,
  moon:boolean,
  footprintScene:number,
  bodyRadiusScene:number,
  geology?:Colsurf3Environment,
  details?:Colvis3ColonyDetailsT7c,
  naturalRegion39=false,
):Colvis3NativeTerrainT7i|null {
  const original=surface.material;
  if(Array.isArray(original)||!(original instanceof THREE.MeshStandardMaterial)||
     !Number.isFinite(seed)||!Number.isFinite(footprintScene)||footprintScene<=0||
     !Number.isFinite(bodyRadiusScene)||bodyRadiusScene<=0)return null;

  // HF11R1: mismo terreno nativo COLSURF.6G/6I para ambos destinos.
  // Las lunas conservan su propio atlas y geometría (también irregular).
  const planetPatch=geology?attachColsurf6NativePatch(
    surface,colonySite,footprintScene,bodyRadiusScene,seed,geology,naturalRegion39):null;
  if(naturalRegion39&&!planetPatch)return null;
  // Si la geometría no ofrece apoyo suficiente, conservar la presentación
  // lunar histórica (su malla de terreno está desactivada), no inventar apoyo.
  const landscape=moon&&geology&&!planetPatch?attachColsurf3ColonyLandscape(
    colonySite,footprintScene,bodyRadiusScene,seed,geology,surface):null;
  const legacyMoonDetail=moon&&!planetPatch;
  const aqua=planetPatch?.aqua;
  const colonialStability=!naturalRegion39&&planetPatch&&geology
    ?attachColsurf6IColonyStability(colonySite,planetPatch,footprintScene,
      aqua?.geography.centreWet?geology.baseColorHex:geology.localMineralTintHexCOLSURF6??geology.baseColorHex,aqua?.geography.shore):null;
  const platform=!naturalRegion39&&planetPatch&&aqua?attachAqua1Platform(colonySite,planetPatch,footprintScene,details):null;
  if(geology&&!planetPatch){
    // Sin placas de respaldo ni fallback silencioso que esconda la regresión.
    console.warn('[GENESIS COLSURF.6G] Terrain not attached',
      colonySite.userData['colsurf6TerrainDiagnostics']??'INVALID_NATIVE_CONTEXT');
  }
  if(landscape)for(const access of landscape.accessTracks)access.visible=false;
  const localClouds=geology?attachColsurf6LocalClouds(colonySite,seed,footprintScene,geology):null;
  const locality=colsurf3LocalityProfile(geology);

  const globalGeology39=geology?.globalGeology39;
  const lunarNaturalHF2=moon&&!!globalGeology39?.lunar39&&!!planetPatch;
  const dryLunarOpticsHF2R3=lunarNaturalHF2&&!aqua;
  const dryPlanetOptics399=!moon&&naturalRegion39&&!!globalGeology39&&!!planetPatch&&!aqua&&!planetPatch.river395;
  const materialSeed39=globalGeology39?.seed??seed;
  const bytes=cachedMaterial398('terrain',materialSeed39,moon,TEXTURE_SIZE_T7L);
  let brightness=0,samples=0;
  for(let i=0;i<bytes.length;i+=64){
    brightness+=bytes[i]!*.2126+bytes[i+1]!*.7152+bytes[i+2]!*.0722;
    samples++;
  }
  const meanBrightness=(samples?brightness/samples:160)/255;
  const texture=new THREE.DataTexture(bytes,TEXTURE_SIZE_T7L,TEXTURE_SIZE_T7L,THREE.RGBAFormat);
  texture.colorSpace=THREE.NoColorSpace;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.magFilter=THREE.LinearFilter;
  texture.wrapS=THREE.RepeatWrapping;
  texture.wrapT=THREE.RepeatWrapping;
  texture.generateMipmaps=true;
  texture.anisotropy=8;
  texture.needsUpdate=true;

  // Atlas nuevo: la textura anterior modulaba sobre todo el color; ésta aporta
  // gránulos, grietas, sedimentos y relieve óptico con canales independientes.
  const mineralBytes=cachedMaterial398('mineral',materialSeed39,moon,MINERAL_ATLAS_SIZE_R6);
  const mineralTexture=new THREE.DataTexture(mineralBytes,MINERAL_ATLAS_SIZE_R6,MINERAL_ATLAS_SIZE_R6,THREE.RGBAFormat);
  mineralTexture.colorSpace=THREE.NoColorSpace;
  mineralTexture.wrapS=THREE.RepeatWrapping;
  mineralTexture.wrapT=THREE.RepeatWrapping;
  mineralTexture.minFilter=THREE.LinearMipmapLinearFilter;
  mineralTexture.magFilter=THREE.LinearFilter;
  mineralTexture.generateMipmaps=true;
  mineralTexture.anisotropy=8;
  mineralTexture.needsUpdate=true;

  const originView=new THREE.Vector3();
  const dualXView=new THREE.Vector3();
  const dualZView=new THREE.Vector3();
  const bodyCentreView=new THREE.Vector3();
  const siteNormalView=new THREE.Vector3(0,1,0);
  const viewToBody39=new THREE.Matrix4();
  const orbitalDirectionViewHF4b=new THREE.Vector3(0,1,0);
  const orbitalColorHF4b=new THREE.Color(0xffffff);
  const orbitalGainsHF4b=new THREE.Vector2();
  const hostDirectionHF5=new THREE.Vector3(0,1,0),hostColorHF5=new THREE.Color(0),hostReferenceColorHF5R1=new THREE.Color(0),hostGainsHF5=new THREE.Vector2();
  const naturalColor4011=new THREE.Color(0),naturalDiffuse4011={value:0};
  const aerialEnabledHF4d={value:0};
  const aerialDirectionsHF4d=Array.from({length:3},()=>new THREE.Vector4());
  const aerialFullHF4d=Array.from({length:3},()=>new THREE.Vector3());
  const aerialAppliedHF4d=Array.from({length:3},()=>new THREE.Vector3());
  const aerialDirectionHF4d=new THREE.Vector3();
  const aerialDiffuseHF4e=Array.from({length:3},()=>new THREE.Vector3());
  const aerialAmbientDirectionHF4e=new THREE.Vector3(0,1,0);
  const aerialAmbientEnabledHF4e={value:0};
  const aerialAmbientFullSkyHF4e=new THREE.Vector3(),aerialAmbientFullGroundHF4e=new THREE.Vector3();
  const aerialAmbientAppliedSkyHF4e=new THREE.Vector3(),aerialAmbientAppliedGroundHF4e=new THREE.Vector3();
  const uniforms:{[key:string]:THREE.IUniform}={
    uAerialStellarEnabledHF4d:aerialEnabledHF4d,
    uAerialStellarDirectionsHF4d:{value:aerialDirectionsHF4d},
    uAerialStellarFullHF4d:{value:aerialFullHF4d},
    uAerialStellarAppliedHF4d:{value:aerialAppliedHF4d},
    uAerialStellarDiffuseHF4e:{value:aerialDiffuseHF4e},
    uAerialAmbientEnabledHF4e:aerialAmbientEnabledHF4e,
    uAerialAtmosphereHF4e:{value:geology?.atmospherePresent?1:0},
    uAerialAmbientDirectionHF4e:{value:aerialAmbientDirectionHF4e},
    uAerialAmbientFullSkyHF4e:{value:aerialAmbientFullSkyHF4e},
    uAerialAmbientFullGroundHF4e:{value:aerialAmbientFullGroundHF4e},
    uAerialAmbientAppliedSkyHF4e:{value:aerialAmbientAppliedSkyHF4e},
    uAerialAmbientAppliedGroundHF4e:{value:aerialAmbientAppliedGroundHF4e},
    uColvisTerrainTextureT7l:{value:texture},
    uOrbitalBounceDirectionHF4b:{value:orbitalDirectionViewHF4b},
    uOrbitalBounceColorHF4b:{value:orbitalColorHF4b},
    uOrbitalBounceGainsHF4b:{value:orbitalGainsHF4b},
    uHostTerrainDirectionHF5:{value:hostDirectionHF5},
    uHostTerrainColorHF5:{value:hostColorHF5},
    uHostTerrainReferenceColorHF5R1:{value:hostReferenceColorHF5R1},
    uHostTerrainGainsHF5:{value:hostGainsHF5},
    uNaturalColor4011:{value:naturalColor4011},uNaturalDiffuse4011:naturalDiffuse4011,
    uGeologyViewToBody39:{value:viewToBody39},
    uGeologyWorldFootprint39:{value:bodyRadiusScene*.00015},
    uColsurf4MineralTextureR6:{value:mineralTexture},
    uColvisTerrainOriginViewT7l:{value:originView},
    uColvisTerrainDualXViewT7l:{value:dualXView},
    uColvisTerrainDualZViewT7l:{value:dualZView},
    uColvisTerrainBodyCenterViewT7l:{value:bodyCentreView},
    uColvisTerrainNormalViewT7l:{value:siteNormalView},
    uColvisTerrainMeanT7l:{value:meanBrightness},
    uColvisTerrainStrengthT7l:{value:(legacyMoonDetail ? .82 : 1.06)},
    uColvisTerrainExtentT7l:{value:surfaceTerrainDetailExtent39(VISIBLE_FOOTPRINT_RADIUS_T7L,planetPatch?.radiusFootprints)},
    uColsurf4FootprintSceneT7l:{value:footprintScene},
    uColsurf4ContextT7l:{value:new THREE.Vector4(aqua?0:locality.coast01,locality.crater01,locality.plain01,aqua?0:locality.water01)},
    uColsurf4OrientationT7l:{value:((seed>>>0)%62831)/10000},
    uColsurf4MoonT7l:{value:legacyMoonDetail?1:0},
  };

  // One local optical mask, shared by the visible globe, detailed patch,
  // chunk views and HF9 rim. Never modify the orbital material or map.
  const cryosurfData1=planetPatch&&!moon?buildCryosurfMask1(geology,original.map):null;
  const cryosurfMask1=cryosurfData1?new THREE.DataTexture(cryosurfData1.data,cryosurfData1.width,cryosurfData1.height,THREE.RedFormat,THREE.UnsignedByteType):null;
  if(cryosurfMask1&&cryosurfData1){
    cryosurfMask1.name='GENESIS CRYOSURF.1 máscara óptica de hielo';
    cryosurfMask1.colorSpace=THREE.NoColorSpace;
    cryosurfMask1.flipY=cryosurfData1.flipY;
    cryosurfMask1.wrapS=THREE.RepeatWrapping;cryosurfMask1.wrapT=THREE.ClampToEdgeWrapping;
    cryosurfMask1.minFilter=THREE.LinearFilter;cryosurfMask1.magFilter=THREE.LinearFilter;
    cryosurfMask1.generateMipmaps=false;cryosurfMask1.unpackAlignment=1;cryosurfMask1.needsUpdate=true;
  }
  const decorated=original.clone();
  // In surface mode the distant native globe must not display painted rivers either.
  if(planetPatch?.terrain.material.map)decorated.map=planetPatch.terrain.material.map;
  const previousCompile=original.onBeforeCompile;
  const previousKey=original.customProgramCacheKey();
  decorated.onBeforeCompile=(shader,renderer)=>{
    previousCompile.call(decorated,shader,renderer);
    // The orbital night atlas is a distant optical signal, not a local light.
    // Physical local windows/lamps provide the artificial contribution instead.
    shader.fragmentShader=shader.fragmentShader.replace('outgoingLight += genesisUrbanEmission * genesisUrbanVisibility * 2.30;','/* 39.4: local artificial light from physical infrastructure only */');
    if(!shader.vertexShader.includes('#include <begin_vertex>')||
       !shader.fragmentShader.includes('#include <map_fragment>')||
       !shader.vertexShader.includes('#include <common>')||
       !shader.fragmentShader.includes('#include <common>'))return;
    for(const [key,value] of Object.entries(uniforms))shader.uniforms[key]=value;
    shader.vertexShader=shader.vertexShader.replace('#include <common>',
      '#include <common>\nvarying vec3 vColvisTerrainViewPositionT7l;');
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvColvisTerrainViewPositionT7l=(modelViewMatrix*vec4(transformed,1.0)).xyz;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
      `#include <common>
       varying vec3 vColvisTerrainViewPositionT7l;
       uniform sampler2D uColvisTerrainTextureT7l;
       uniform sampler2D uColsurf4MineralTextureR6;
       uniform vec3 uColvisTerrainOriginViewT7l;
       uniform vec3 uColvisTerrainDualXViewT7l;
       uniform vec3 uColvisTerrainDualZViewT7l;
       uniform vec3 uColvisTerrainBodyCenterViewT7l;
       uniform vec3 uColvisTerrainNormalViewT7l;
       uniform float uColvisTerrainMeanT7l;
       uniform float uColvisTerrainStrengthT7l;
       uniform float uColvisTerrainExtentT7l;
       uniform float uColsurf4FootprintSceneT7l;
       uniform vec4 uColsurf4ContextT7l;
       uniform float uColsurf4OrientationT7l;
       uniform float uColsurf4MoonT7l;
       float colsurf4SurfaceDetailT7l=0.0;
       float colsurf4MineralRoughnessR6=0.0;
       float colsurf4HeightT7l=0.0;
       float colsurf4WetnessT7l=0.0;
       ${globalGeology39?`
       uniform mat4 uGeologyViewToBody39;
       uniform float uGeologyWorldFootprint39;
       // Body-fixed triplanar textures: no local-origin or longitude seam.
       vec4 geologyTri39(sampler2D tex,vec3 p,vec3 weights,float scale,vec2 offset){
         return texture2D(tex,p.yz/scale+offset)*weights.x+
                texture2D(tex,p.zx/scale+offset)*weights.y+
                texture2D(tex,p.xy/scale+offset)*weights.z;
       }`:''}`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      `#include <map_fragment>
       // The surface and buildings use exactly the same view-space frame.
       // Neither this projection nor its texture frequencies depend on zoom.
       vec3 colvisDeltaT7l=vColvisTerrainViewPositionT7l-uColvisTerrainOriginViewT7l;
       vec2 colvisSiteT7l=vec2(dot(colvisDeltaT7l,uColvisTerrainDualXViewT7l),
         dot(colvisDeltaT7l,uColvisTerrainDualZViewT7l));
       float colvisRadiusT7l=length(colvisSiteT7l)/uColvisTerrainExtentT7l;
       vec3 colvisBodyRayT7l=normalize(vColvisTerrainViewPositionT7l-uColvisTerrainBodyCenterViewT7l);
       if(colvisRadiusT7l<1.0 && dot(colvisBodyRayT7l,uColvisTerrainNormalViewT7l)>.15){
         ${globalGeology39?`
         // Same material phases on the same body point in either viewport.
         vec3 geoDir39=normalize((uGeologyViewToBody39*vec4(vColvisTerrainViewPositionT7l,1.0)).xyz);
         vec3 geoWeight39=pow(abs(geoDir39),vec3(4.0));
         geoWeight39/=max(dot(geoWeight39,vec3(1.0)),1e-6);
         vec3 geoPoint39=geoDir39*(1.0/.00015);
         vec4 geoMacro39=geologyTri39(uColsurf4MineralTextureR6,geoPoint39,geoWeight39,11.4,vec2(.19,.43));
         vec4 geoPebble39=geologyTri39(uColsurf4MineralTextureR6,geoPoint39,geoWeight39,2.55,vec2(.39,.17));
         vec4 geoGrain39=geologyTri39(uColsurf4MineralTextureR6,geoPoint39,geoWeight39,.68,vec2(.07,.66));
         vec4 geoBroad39=geologyTri39(uColvisTerrainTextureT7l,geoPoint39,geoWeight39,38.0,vec2(.43,.17));
         vec4 geoMid39=geologyTri39(uColvisTerrainTextureT7l,geoPoint39,geoWeight39,1.86,vec2(.38,.19));
         float geoFade39=1.0-smoothstep(.74,1.0,colvisRadiusT7l);
         float geoBroadLuma39=dot(geoBroad39.rgb,vec3(.2126,.7152,.0722))-uColvisTerrainMeanT7l;
         float geoMidLuma39=dot(geoMid39.rgb,vec3(.2126,.7152,.0722))-uColvisTerrainMeanT7l;
         float geoMineral39=(geoMacro39.r-.5)*.55+(geoPebble39.r-.5)*.62+(geoGrain39.r-.5)*.47+(geoPebble39.b-.5)*.22;
         float geoColor39=(geoBroadLuma39*1.3+geoMidLuma39*1.92)*.66+geoMineral39;
         ${lunarNaturalHF2?'geoColor39*=.55;':''}
         diffuseColor.rgb*=clamp(1.0+geoColor39*geoFade39,.62,1.43);
         colsurf4SurfaceDetailT7l=clamp(abs(geoColor39)+abs(geoGrain39.r-.5)*.54,0.0,1.0)*geoFade39;
         colsurf4MineralRoughnessR6=((geoPebble39.a*.55+geoGrain39.a*.45)-.5)*geoFade39;
         colsurf4HeightT7l=(geoBroadLuma39*.38+geoMidLuma39*.19+(geoMacro39.g-.5)*.080+
           (geoPebble39.g-.5)*.048+(geoGrain39.g-.5)*.012)*uGeologyWorldFootprint39*geoFade39;
         ${lunarNaturalHF2?'colsurf4HeightT7l*=.26;':''}
         `:`
         vec2 colvisUvMacroT7l=colvisSiteT7l/12.0+vec2(.23,.31);
         vec2 colvisUvFineT7l=mat2(.866,-.5,.5,.866)*colvisSiteT7l/1.86+vec2(.38,.19);
         vec2 colvisUvGrainT7l=mat2(.766,.643,-.643,.766)*colvisSiteT7l/.30+vec2(.12,.71);
         vec3 colvisUltraMacroT7l=texture2D(uColvisTerrainTextureT7l,colvisSiteT7l/38.0+vec2(.43,.17)).rgb;
         vec3 colvisMacroT7l=texture2D(uColvisTerrainTextureT7l,colvisUvMacroT7l).rgb;
         vec3 colvisFineT7l=texture2D(uColvisTerrainTextureT7l,colvisUvFineT7l).rgb;
         vec3 colvisGrainT7l=texture2D(uColvisTerrainTextureT7l,colvisUvGrainT7l).rgb;
         vec3 colvisLumaWeightsT7l=vec3(.2126,.7152,.0722);
         float colvisUltraVarT7l=dot(colvisUltraMacroT7l,colvisLumaWeightsT7l)-uColvisTerrainMeanT7l;
         float colvisVariationT7l=colvisUltraVarT7l*1.30+
           (dot(colvisMacroT7l,colvisLumaWeightsT7l)-uColvisTerrainMeanT7l)*2.18+
           (dot(colvisFineT7l,colvisLumaWeightsT7l)-uColvisTerrainMeanT7l)*1.92+
           (dot(colvisGrainT7l,colvisLumaWeightsT7l)-uColvisTerrainMeanT7l)*.94;
         float colvisFadeT7l=1.0-smoothstep(.74,1.0,colvisRadiusT7l);
         float colvisMicroT7l=dot(colvisGrainT7l,colvisLumaWeightsT7l)-uColvisTerrainMeanT7l;
         // El material conserva la textura nativa y sólo añade variación
         // mineral continua en múltiples frecuencias, sin polígonos superpuestos.
         float colsurf4AlbedoScaleT7l=mix(.66,.44,uColsurf4MoonT7l);
         float colsurf4DetailT7l=colvisVariationT7l*uColvisTerrainStrengthT7l*colvisFadeT7l*colsurf4AlbedoScaleT7l;
         float colsurf4DepositT7l=dot(colvisFineT7l-colvisGrainT7l,colvisLumaWeightsT7l);
         diffuseColor.rgb*=clamp(1.0+colsurf4DetailT7l,.72,1.30);
         diffuseColor.rgb+=diffuseColor.rgb*(colvisMacroT7l-vec3(uColvisTerrainMeanT7l))*mix(.18,.11,uColsurf4MoonT7l)*colvisFadeT7l;
         diffuseColor.rgb+=diffuseColor.rgb*(colvisFineT7l-vec3(uColvisTerrainMeanT7l))*mix(.082,.056,uColsurf4MoonT7l)*colvisFadeT7l;
         diffuseColor.rgb+=diffuseColor.rgb*(colvisGrainT7l-vec3(uColvisTerrainMeanT7l))*mix(.038,.028,uColsurf4MoonT7l)*colvisFadeT7l;
         colsurf4SurfaceDetailT7l=clamp(abs(colsurf4DepositT7l)*.74+abs(colsurf4DetailT7l)*.98+abs(colvisMicroT7l)*.28,0.0,1.0)*colvisFadeT7l;
         // R6: microtextura nueva, REALMENTE distinta del atlas T7l original.
         // Tres escalas rotadas con mipmaps: afloramientos, grava y regolito.
         // El mismo punto conserva sus UV con cualquier ángulo de cámara.
         vec4 mineralMacroR6=texture2D(uColsurf4MineralTextureR6,
           mat2(.954,-.300,.300,.954)*colvisSiteT7l/11.4+vec2(.19,.43));
         vec4 mineralPebbleR6=texture2D(uColsurf4MineralTextureR6,
           mat2(.788,.616,-.616,.788)*colvisSiteT7l/2.55+vec2(.39,.17));
         vec4 mineralGrainR6=texture2D(uColsurf4MineralTextureR6,
           mat2(.651,-.759,.759,.651)*colvisSiteT7l/.68+vec2(.07,.66));
         float mineralLumaR6=(mineralMacroR6.r-.5)*.55+
           (mineralPebbleR6.r-.5)*.62+(mineralGrainR6.r-.5)*.47+
           (mineralPebbleR6.b-.5)*.22;
         // Se mantiene el albedo cromático del anfitrión, pero con contraste
         // claro de rocas, poros y sedimentos hasta el plano medio.
         float mineralStrengthR6=mix(1.00,.78,uColsurf4MoonT7l)*colvisFadeT7l;
         diffuseColor.rgb*=clamp(1.0+mineralLumaR6*mineralStrengthR6,.62,1.43);
         colsurf4SurfaceDetailT7l=clamp(colsurf4SurfaceDetailT7l+
           abs(mineralGrainR6.r-.5)*.54*colvisFadeT7l,0.0,1.0);
         colsurf4MineralRoughnessR6=((mineralPebbleR6.a*.55+mineralGrainR6.a*.45)-.5)*colvisFadeT7l;
         // COLSURF.4R2: microrrelieve percibido mediante la normal del
         // material nativo. La malla planetaria/lunar no se sustituye ni tapa.
         float colsurf4PlainDampT7l=1.0-uColsurf4ContextT7l.z*.42;
         // Altura óptica con microcomponente atenuada en lunas. La textura
         // sigue siendo geográfica y no depende del ángulo de observación.
         float colsurf4BumpStrengthT7l=mix(1.36,.58,uColsurf4MoonT7l);
         colsurf4HeightT7l=(colvisUltraVarT7l*.38+colvisVariationT7l*.19+colvisMicroT7l*.04)*
           uColsurf4FootprintSceneT7l*colvisFadeT7l*colsurf4PlainDampT7l*colsurf4BumpStrengthT7l;
         // El nuevo atlas también aporta microaltura y no sólo brillo.
         colsurf4HeightT7l+=((mineralMacroR6.g-.5)*.080+
           (mineralPebbleR6.g-.5)*.048+(mineralGrainR6.g-.5)*.012)*
           uColsurf4FootprintSceneT7l*colvisFadeT7l*mix(1.0,.55,uColsurf4MoonT7l);
         // COLSURF.5P: superficie planetaria mucho más rica a varias escalas.
         // No es un plano con estampado: aparecen lomas, dorsales, pedregales
         // y trazas compactadas alrededor de la colonia, manteniendo la misma
         // referencia espacial local y sin depender del ángulo de la cámara.
         float colsurf5PlanetMaskT7l=1.0-uColsurf4MoonT7l;
         vec4 colsurf5ReliefMacroT7l=texture2D(uColsurf4MineralTextureR6,
           mat2(.936,-.352,.352,.936)*colvisSiteT7l/26.0+vec2(.17,.58));
         vec4 colsurf5ReliefMidT7l=texture2D(uColsurf4MineralTextureR6,
           mat2(.587,.809,-.809,.587)*colvisSiteT7l/7.4+vec2(.63,.21));
         vec4 colsurf5ReliefFineT7l=texture2D(uColsurf4MineralTextureR6,
           mat2(.972,.236,-.236,.972)*colvisSiteT7l/1.34+vec2(.44,.09));
         float colsurf5RidgeNoiseT7l=(colsurf5ReliefMacroT7l.r-.5)*1.35+
           (colsurf5ReliefMidT7l.g-.5)*.85;
         float colsurf5MoundNoiseT7l=(colsurf5ReliefMacroT7l.b-.5)*.82+
           (colsurf5ReliefFineT7l.r-.5)*.34;
         float colsurf5BasinNoiseT7l=(colsurf5ReliefMidT7l.b-.5)*.94+
           (colsurf5ReliefFineT7l.g-.5)*.26;
         float colsurf5RidgeLineT7l=pow(1.0-abs(sin(colsurf5RidgeNoiseT7l*3.14159+colvisSiteT7l.x*.030-colvisSiteT7l.y*.019)),5.0);
         float colsurf5RidgeMaskT7l=smoothstep(.62,.96,colsurf5RidgeLineT7l)*colsurf5PlanetMaskT7l;
         float colsurf5MoundMaskT7l=smoothstep(.18,.76,colsurf5MoundNoiseT7l)*colsurf5PlanetMaskT7l*(1.0-uColsurf4ContextT7l.w*.45);
         float colsurf5BasinMaskT7l=(1.0-smoothstep(.06,.58,colsurf5BasinNoiseT7l))*colsurf5PlanetMaskT7l;
         float colsurf5TrackWarpT7l=(texture2D(uColsurf4MineralTextureR6,colvisSiteT7l/15.0+vec2(.14,.82)).a-.5)*3.6;
         float colsurf5TrackCurveT7l=colvisSiteT7l.y*.20+sin(colvisSiteT7l.x*.055+uColsurf4OrientationT7l*2.1)*1.6+colsurf5TrackWarpT7l;
         float colsurf5TrackMaskT7l=(1.0-smoothstep(.7,1.9,abs(colsurf5TrackCurveT7l)))*
           smoothstep(2.5,13.0,colvisSiteT7l.x+12.0)*colsurf5PlanetMaskT7l${naturalRegion39?'*0.0':''};
         float colsurf5RockFieldT7l=smoothstep(.56,.88,colsurf5ReliefMidT7l.a+.22*colsurf5ReliefFineT7l.b)*colsurf5PlanetMaskT7l;
         diffuseColor.rgb*=clamp(1.0+
           colsurf5RidgeMaskT7l*.14+
           colsurf5MoundMaskT7l*.08-
           colsurf5BasinMaskT7l*.06+
           colsurf5RockFieldT7l*.05, .70, 1.42);
         diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.84,.80,.76),clamp(colsurf5TrackMaskT7l*.52,0.0,.52));
         colsurf4SurfaceDetailT7l=clamp(colsurf4SurfaceDetailT7l+
           colsurf5RidgeMaskT7l*.46+colsurf5RockFieldT7l*.24+colsurf5TrackMaskT7l*.18,0.0,1.0);
         colsurf4HeightT7l+=uColsurf4FootprintSceneT7l*colvisFadeT7l*colsurf5PlanetMaskT7l*(
           colsurf5RidgeMaskT7l*.22+
           colsurf5MoundMaskT7l*.12-
           colsurf5BasinMaskT7l*.09+
           (colsurf5ReliefFineT7l.a-.5)*.018+
           colsurf5TrackMaskT7l*.010);
         // Ubicación geográfica explícita: costa y cráter solo si el modelo
         // los documenta en la colonia (nunca se inventan desde el albedo).
         vec2 colsurf4AxisT7l=vec2(cos(uColsurf4OrientationT7l),sin(uColsurf4OrientationT7l));
         vec2 colsurf4RotT7l=vec2(dot(colvisSiteT7l,colsurf4AxisT7l),
           dot(colvisSiteT7l,vec2(-colsurf4AxisT7l.y,colsurf4AxisT7l.x)));
         float colsurf4CoastSignalT7l=max(uColsurf4ContextT7l.x,uColsurf4ContextT7l.w*.65);
         float colsurf4LocWarpT7l=(texture2D(uColsurf4MineralTextureR6,colvisSiteT7l/18.0+vec2(.57,.22)).b-.5);
         float colsurf4LocWarp2T7l=(texture2D(uColsurf4MineralTextureR6,mat2(.891,-.454,.454,.891)*colvisSiteT7l/7.8+vec2(.11,.63)).g-.5);
         float colsurf4ShoreWarpT7l=2.6*sin(colsurf4RotT7l.y*.043+uColsurf4OrientationT7l)+
           5.8*sin(colsurf4RotT7l.y*.014-uColsurf4OrientationT7l*1.7)+
           colsurf4LocWarpT7l*7.2+colsurf4LocWarp2T7l*3.1;
         float colsurf4ShoreT7l=colsurf4RotT7l.x-15.0-colsurf4ShoreWarpT7l;
         float colsurf4WaterT7l=(1.0-smoothstep(-3.2,4.8,colsurf4ShoreT7l)) * colsurf4CoastSignalT7l * colvisFadeT7l;
         colsurf4WetnessT7l=clamp(colsurf4WaterT7l,0.0,1.0);
         colsurf4HeightT7l*=1.0-colsurf4WetnessT7l*.88;
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.16,.18),
           clamp(colsurf4WaterT7l*.70,0.0,.70));
         vec2 colsurf4CraterDeltaT7l=colsurf4RotT7l-vec2(34.0,8.0);
         float colsurf4CraterAngleT7l=atan(colsurf4CraterDeltaT7l.y,colsurf4CraterDeltaT7l.x);
         float colsurf4CraterWarpT7l=1.0+sin(colsurf4CraterAngleT7l*2.0+uColsurf4OrientationT7l*1.7)*.13+
           colsurf4LocWarpT7l*.18+colsurf4LocWarp2T7l*.10;
         float colsurf4CraterT7l=length(colsurf4CraterDeltaT7l)/max(14.0,28.0*colsurf4CraterWarpT7l);
         float colsurf4RimT7l=exp(-pow((colsurf4CraterT7l-1.0)*5.4,2.0));
         float colsurf4FloorT7l=1.0-smoothstep(.33,.92,colsurf4CraterT7l);
         float colsurf4CraterStrengthT7l=uColsurf4ContextT7l.y*colvisFadeT7l;
         diffuseColor.rgb*=1.0+colsurf4CraterStrengthT7l*(.085*colsurf4RimT7l-.040*colsurf4FloorT7l);
         colsurf4HeightT7l+=colsurf4CraterStrengthT7l*(.05*colsurf4RimT7l-.016*colsurf4FloorT7l)*uColsurf4FootprintSceneT7l;
         `}
       }`);
    if(shader.fragmentShader.includes('#include <normal_fragment_maps>')){
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        // Derivadas en espacio de vista de una altura FIJA en coordenadas
        // del cuerpo. Estabilidad angular y espacial sin malla translúcida.
        vec3 colsurf4DpxT7l=dFdx(-vViewPosition);
        vec3 colsurf4DpyT7l=dFdy(-vViewPosition);
        vec3 colsurf4R1T7l=cross(colsurf4DpyT7l,normal);
        vec3 colsurf4R2T7l=cross(normal,colsurf4DpxT7l);
        float colsurf4DetT7l=dot(colsurf4DpxT7l,colsurf4R1T7l);
        vec3 colsurf4GradientT7l=sign(colsurf4DetT7l)*(
          dFdx(colsurf4HeightT7l)*colsurf4R1T7l+
          dFdy(colsurf4HeightT7l)*colsurf4R2T7l);
        // COLSURF.4R4: la micro-normal nunca debe amplificarse al mirar
        // oblicuamente la luna. Límite de pendiente relativo al determinante,
        // amortiguación a incidencia rasante y normalización segura.
        float colsurf4AbsDetT7l=max(abs(colsurf4DetT7l),1e-8);
        float colsurf4MaxSlopeT7l=mix(.24,.18,uColsurf4MoonT7l)*colsurf4AbsDetT7l;
        ${lunarNaturalHF2?'colsurf4MaxSlopeT7l=min(colsurf4MaxSlopeT7l,.075*colsurf4AbsDetT7l);':''}
        float colsurf4GradientNormT7l=max(length(colsurf4GradientT7l),1e-8);
        colsurf4GradientT7l*=min(1.0,colsurf4MaxSlopeT7l/colsurf4GradientNormT7l);
        float colsurf4GrazingT7l=smoothstep(.13,.52,
          abs(dot(normal,normalize(vViewPosition))));
        ${dryLunarOpticsHF2R3?`
        // HF2R3: derivatives on nearly edge-on/sliver fragments are poorly
        // conditioned. Fade the mineral micro-normal before the determinant
        // collapses. Never divide by an absolute scene-unit epsilon.
        float lunarScale39=length(colsurf4DpxT7l)*length(colsurf4DpyT7l);
        float lunarQuality39=smoothstep(.04,.25,abs(colsurf4DetT7l)/max(lunarScale39,1e-30));
        float lunarGrazing39=smoothstep(.25,.65,abs(dot(normal,normalize(vViewPosition))));
        if(lunarScale39>1e-30 && abs(colsurf4DetT7l)>lunarScale39*.04){
          vec3 lunarPerturb39=colsurf4GradientT7l/abs(colsurf4DetT7l);
          lunarPerturb39*=min(1.0,.045/max(length(lunarPerturb39),1e-8));
          normal=normalize(normal-lunarPerturb39*lunarQuality39*lunarGrazing39);
        }
        `:dryPlanetOptics399?SURFACE_TERRAIN_NORMAL_399_GLSL:`normal=normalize(colsurf4AbsDetT7l*normal-
          colsurf4GradientT7l*colsurf4GrazingT7l);`}
        `);
    }
    if(shader.fragmentShader.includes('#include <roughnessmap_fragment>')){
      shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor=mix(clamp(roughnessFactor*(1.0+colsurf4SurfaceDetailT7l*.44)+colsurf4MineralRoughnessR6*.24,mix(.54,.84,uColsurf4MoonT7l),1.0),.18,colsurf4WetnessT7l);');
    }
    shader.fragmentShader=patchAerialStellarFrontHF4d(shader.fragmentShader);
    shader.fragmentShader=patchTerrainOrbitalBounceHF4b(shader.fragmentShader);
    if(moon)shader.fragmentShader=patchHostTerrainFillHF5(shader.fragmentShader);
    // Aerial/legacy stellar masks can suppress the indirect BRDF. Recover
    // only diffuse energy, proportional to the removed mask, never an
    // unshadowed directional term. Native surface/chunks share this hook.
    const f4011=shader.fragmentShader;
    const masks4011=[f4011.includes('float genesisNightVisibility')&&f4011.includes('outgoingLight *= genesisNightVisibility')?'clamp(genesisNightVisibility,0.0,1.0)':null,
      f4011.includes('float genesisR7Indirect')&&f4011.includes('reflectedLight.indirectDiffuse *= genesisR7Indirect')?'clamp(genesisR7Indirect,0.0,1.0)':null,
      f4011.includes('reflectedLight.indirectDiffuse *= mix(uGenesisNightFloor,1.0,genesisR8T.x);')?'clamp(mix(uGenesisNightFloor,1.0,genesisR8T.x),0.0,1.0)':null,
      f4011.includes('uniform float uFicheNightHF4hR4;')&&f4011.includes('outgoingLight = mix(outgoingLight, totalEmissiveRadiance')?'mix(1.0,0.008,clamp(uFicheNightHF4hR4,0.0,1.0))':null].filter(Boolean);
    if(masks4011.length)shader.fragmentShader=f4011.replace('#include <common>','#include <common>\n uniform vec3 uNaturalColor4011; uniform float uNaturalDiffuse4011;')
      .replace('#include <opaque_fragment>',`float localNatural4011=smoothstep(.86,.98,dot(normalize(vColvisTerrainViewPositionT7l-uColvisTerrainBodyCenterViewT7l),uColvisTerrainNormalViewT7l));
        outgoingLight+=diffuseColor.rgb*uNaturalColor4011*uNaturalDiffuse4011*.28*(1.0-(${masks4011.join('*')}))*localNatural4011;
        #include <opaque_fragment>`);
  };
  decorated.customProgramCacheKey=()=>`${previousKey}|COLSURF6G-LOCAL-GEOLOGICAL-RECONSTRUCTION-v1|HF4B-ORBITAL-BOUNCE|HF4D-AERIAL-STELLAR-FRONT|HF4E-SPATIAL-DIFFUSE|NATURAL-NIGHT-4011${moon?'|HOST-NIGHT-FILL-HF5R1':''}${naturalRegion39?'|SURFACE39-NATURAL':''}${globalGeology39?'|GLOBAL-GEOLOGY-39.2':''}${lunarNaturalHF2?'|LUNAR-39.3-HF2':''}${dryLunarOpticsHF2R3?'|DRY-LUNAR-NORMAL-39.3-HF2R3':''}${dryPlanetOptics399?'|DRY-PLANET-NORMAL-39.9':''}`;
  surface.material=decorated;
  decorated.needsUpdate=true;
  // Nunca volver a dibujar la malla beige de R6: usar exactamente el mismo
  // material nativo del planeta, con sus mapas, shaders y uniformes locales.
  // La copia mantiene compilación/caché independientes para poder desplazar
  // el parche en Z sin modificar la superficie esférica subyacente.
  let alignedMaterial:THREE.MeshStandardMaterial|null=null;
  let nativeCut39:Readonly<{radius:number;centreY:number}>|undefined;
  let rimSealHF9:ReturnType<typeof attachSurfaceRimSealHF9>=null;
  let chunks398:ReturnType<typeof attachTerrainChunks398>=null;
  if(planetPatch){
    alignedMaterial=decorated.clone();
    // The local patch has removed the orbital-only river pigment. Do not
    // restore it when replacing the temporary terrain material.
    alignedMaterial.map=planetPatch.terrain.material.map;
    alignedMaterial.vertexColors=true;
    alignedMaterial.transparent=false;
    alignedMaterial.opacity=1;
    alignedMaterial.depthWrite=true;
    alignedMaterial.depthTest=true;
    alignedMaterial.polygonOffset=true;
    alignedMaterial.polygonOffsetFactor=-1;
    alignedMaterial.polygonOffsetUnits=-2;
    alignedMaterial.side=THREE.DoubleSide;
    if(lunarNaturalHF2){
      // Orbital macro bump already exists as local geometry. Avoid doubling
      // crater rims, shadow-like creases and steep derivatives on this patch.
      // Keep native albedo, roughness, emission and all stellar lighting.
      alignedMaterial.bumpMap=null;
      alignedMaterial.bumpScale=0;
      alignedMaterial.normalScale.multiplyScalar(.22);
    }
    if(dryPlanetOptics399){
      // Orbital macro relief is already represented by the real local
      // mesh. Keep its body-fixed mineral micro-normal, not the additional
      // UV-derived orbital bump, which can create seams on thin triangles.
      alignedMaterial.bumpMap=null;alignedMaterial.bumpScale=0;
      alignedMaterial.normalMap=null;alignedMaterial.flatShading=false;
      alignedMaterial.polygonOffset=false;
      alignedMaterial.side=THREE.FrontSide;
    }
    if(dryLunarOpticsHF2R3){
      // The orbital tangent normal atlas describes the very same craters,
      // and its UV derivatives become unstable at grazing incidence. The
      // dry local mesh has its own continuous geometric + mineral normals.
      alignedMaterial.normalMap=null;
      alignedMaterial.flatShading=false;
      // HF3 already masks the native globe under the patch. A slope-based
      // polygon offset changes depth differently per triangle and can expose
      // dashed contours at grazing angles. The existing raised outer rim
      // still overlaps the native globe; retain the HF3 cut unchanged.
      alignedMaterial.polygonOffset=false;
      alignedMaterial.side=THREE.FrontSide;
    }
    alignedMaterial.onBeforeCompile=decorated.onBeforeCompile;
    const groundKey=decorated.customProgramCacheKey();
    alignedMaterial.customProgramCacheKey=()=>`${groundKey}|COLSURF6R1-GROUND`;
    const oldPatchMaterial=planetPatch.terrain.material;
    planetPatch.terrain.material=alignedMaterial;
    oldPatchMaterial.dispose();
    {
      // Cut ONLY the native globe in the area replaced by the local patch.
      // The uncut rim stays behind the patch; no shared texture/mesh mutation.
      const compile=decorated.onBeforeCompile;
      const key=decorated.customProgramCacheKey();
      surface.updateWorldMatrix(true,false);colonySite.updateWorldMatrix(true,false);
      // Fixed body-to-site transform; independent of camera, zoom and spin.
      const surfaceToSite=surfaceRelativeMatrix403(surface,colonySite);
      const cutRadius={value:surfaceNativeCutRadius39(planetPatch.radiusFootprints,planetPatch.outerSectors39??168)*footprintScene};
      const centreY={value:surfaceToSite.elements[13]!};
      nativeCut39={radius:cutRadius.value,centreY:centreY.value};
      decorated.onBeforeCompile=(shader,renderer)=>{
        compile.call(decorated,shader,renderer);
        shader.uniforms['uSurfaceNativeCut39']=cutRadius;
        shader.uniforms['uSurfaceToSite39']={value:surfaceToSite};
        shader.uniforms['uSurfaceNativeCentreY39']=centreY;
        shader.vertexShader=shader.vertexShader.replace('#include <common>',
          '#include <common>\nuniform mat4 uSurfaceToSite39; varying vec3 vSurfaceNativePoint39;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurfaceNativePoint39=(uSurfaceToSite39*vec4(transformed,1.0)).xyz;');
        shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
          '#include <common>\nuniform float uSurfaceNativeCut39; uniform float uSurfaceNativeCentreY39; varying vec3 vSurfaceNativePoint39;')
          .replace('#include <map_fragment>', '#include <map_fragment>\nif(length(vSurfaceNativePoint39.xz)<uSurfaceNativeCut39 && vSurfaceNativePoint39.y>uSurfaceNativeCentreY39) discard;');
      };
      decorated.customProgramCacheKey=()=>`${key}|SURFACE-NATIVE-CUT-39.2-HF3`;
      decorated.needsUpdate=true;
    }
    if(aqua){
      // Water and bed share the true depth intersection, not an artificial depth bias.
      alignedMaterial.polygonOffset=false;
      const key=alignedMaterial.customProgramCacheKey();
      const patchPositions=planetPatch.terrain.geometry.getAttribute('position');
      const depth=new Float32Array(patchPositions.count);
      for(let i=0;i<depth.length;i++)depth[i]=(Math.fround(aqua.geography.level(patchPositions.getX(i),patchPositions.getZ(i)))-patchPositions.getY(i))/footprintScene;
      planetPatch.terrain.geometry.setAttribute('aquaBedDepth',new THREE.BufferAttribute(depth,1));
      const patchCompile=alignedMaterial.onBeforeCompile;
      alignedMaterial.onBeforeCompile=(shader,renderer)=>{
        patchCompile.call(alignedMaterial!,shader,renderer);
        shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float aquaBedDepth; varying float vAquaBedDepth;')
          .replace('#include <begin_vertex>','#include <begin_vertex>\nvAquaBedDepth=aquaBedDepth;');
        shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying float vAquaBedDepth;')
          .replace('#include <color_fragment>','#include <color_fragment>\nif(vAquaBedDepth>0.0) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.135,.095),smoothstep(0.0,.22,vAquaBedDepth));');
      };
      alignedMaterial.customProgramCacheKey=()=>`${key}|COLSURF6R1-GROUND|AQUA1-BED`;
      alignedMaterial.needsUpdate=true;
    }
    // Rebind after the final material replacement, before local snow.
    if(planetPatch.terrain.geometry.hasAttribute('beachHF8'))bindBeachHF8(alignedMaterial);
    if(planetPatch.terrain.geometry.hasAttribute('snowGroundHF4'))bindSnowGroundHF5(alignedMaterial);
    if(planetPatch.terrain.geometry.hasAttribute('seasonEligibility4012'))bindSeasonalGround4012(alignedMaterial,original,planetPatch.terrain.geometry.hasAttribute('seasonSnowDelta4012'));
    if(aqua)bindSeasonalWater4012(aqua.water.mesh,surface,original);
    if(planetPatch.terrain.geometry.hasAttribute('volsurfContext'))bindVolsurf1(alignedMaterial);
    // Bind after the final clone and the snow/volcano material callbacks.
    // The mask excludes liquid, vegetation and volcanic classes.
    if(cryosurfMask1){bindCryosurf1(decorated,cryosurfMask1);bindCryosurf1(alignedMaterial,cryosurfMask1);}
    // Seal the actual polygon, outside the existing native cut, after all
    // final material attributes and callbacks have been installed.
    if(planetPatch.outerRingOffset39!==undefined&&planetPatch.outerSectors39!==undefined){
      const nativeToSite=colonySite.matrixWorld.clone().invert().multiply(surface.matrixWorld);
      rimSealHF9=attachSurfaceRimSealHF9(planetPatch.terrain,surface,nativeToSite,
        planetPatch.outerRingOffset39,planetPatch.outerSectors39,nativeToSite.elements[13]!,footprintScene);
    }
    chunks398=attachTerrainChunks398(planetPatch.terrain,planetPatch.layout398,
      naturalRegion39&&!aqua&&!planetPatch.river395&&!geology?.globalGeologySettlements39?.length&&!geology?.urbanReliefHF4R2,footprintScene);
  }


  const worldOrigin=new THREE.Vector3(),worldX=new THREE.Vector3(),worldZ=new THREE.Vector3();
  const viewX=new THREE.Vector3(),viewZ=new THREE.Vector3();
  const siteUp=new THREE.Vector3(),siteQuat=new THREE.Quaternion();
  let disposed=false;
  const groundRaycasterN2=new THREE.Raycaster();
  let horizonHF16:HF16HorizonProfile|null|undefined;
  // HF15 DYSON: a free-look eye is fixed in colony coordinates, but it is
  // not the centre of the enclave. Index the same natural triangles once;
  // moving to another observation point only invalidates angular samples.
  let observerHorizonIndexHF15:AquaHorizonHF1R4|null|undefined;
  const horizonFromEyeHF15=(eye:HF16Vector):HF16HorizonProfile|null=>{
    if(![eye.x,eye.y,eye.z].every(Number.isFinite))return null;
    if(observerHorizonIndexHF15===undefined){
      colonySite.updateWorldMatrix(true,false);
      const inverse=colonySite.matrixWorld.clone().invert();
      const matrix=new THREE.Matrix4(),point=new THREE.Vector3();
      const naturalMeshes:(THREE.Mesh|undefined)[]=[surface,planetPatch?.terrain,landscape?.terrain];
      if(aqua)naturalMeshes.push(aqua.water.mesh);
      if(planetPatch?.river395)naturalMeshes.push(planetPatch.river395.mesh);
      const meshes:AquaHorizonMeshHF1R4[]=[];
      for(const mesh of naturalMeshes){
        if(!mesh||!mesh.visible)continue;
        mesh.updateWorldMatrix(true,false);matrix.multiplyMatrices(inverse,mesh.matrixWorld);
        const position=mesh.geometry.getAttribute('position'),index=mesh.geometry.getIndex();
        if(!position)continue;
        const positions=new Float64Array(position.count*3);
        for(let i=0;i<position.count;i++){
          point.set(position.getX(i),position.getY(i),position.getZ(i)).applyMatrix4(matrix);
          positions[i*3]=point.x;positions[i*3+1]=point.y;positions[i*3+2]=point.z;
        }
        const indices=index?Uint32Array.from({length:index.count},(_,i)=>index.getX(i)):null;
        meshes.push(mesh===surface&&nativeCut39?surfaceVisibleNativeEdges39(positions,indices,nativeCut39.radius,nativeCut39.centreY):{positions,indices});
      }
      observerHorizonIndexHF15=aquaHorizonHF1R4(meshes,eye);
    }
    observerHorizonIndexHF15?.setEye(eye);
    return observerHorizonIndexHF15?.profile??null;
  };
  // HF1R4: same natural meshes as HF1R3, captured in the site frame ONCE.
  // Camera changes invalidate only lazy angular samples, not the geometry.
  let aquaIndexHF1R4:AquaHorizonHF1R4|null|undefined;
  const aquaObserverLocalHF1R4=new THREE.Vector3();
  const cameraWorldHF1R4=new THREE.Vector3();
  const inverseSiteHF1R4=new THREE.Quaternion();
  const sourceDirectionHF1R4=new THREE.Vector3();
  const refreshAquaObserverHF1R4=(camera:THREE.Camera):void=>{
    if(!aqua&&!planetPatch?.river395)return;
    colonySite.worldToLocal(camera.getWorldPosition(cameraWorldHF1R4));
    aquaObserverLocalHF1R4.copy(cameraWorldHF1R4);
  };
  const observerHorizonHF1R3=():HF16HorizonProfile|null=>{
    if(!planetPatch||(!aqua&&!planetPatch.river395))return null;
    const eye=aquaObserverLocalHF1R4;
    // Use the rendered patch's cheap local height lookup. Outside its extent
    // the real camera height is authoritative: no native-globe raycast.
    const x=eye.x,z=eye.z;
    const ground=planetPatch.sampleSurfaceAt(x,z)?.height??null;
    let y=eye.y;
    if(ground!==null&&Math.hypot(x,z)<planetPatch.radiusFootprints*footprintScene*.985){
      const support=Math.max(ground,planetPatch.sampleWaterAt39?.(x,z)??-Infinity,platform?.deckAt(x,z)??-Infinity);
      y=Math.max(y,colsurfN2SafeEyeHeight(support,footprintScene)??y);
    }
    const observer={x,y,z};
    if(aquaIndexHF1R4===undefined){
      const inverse=colonySite.matrixWorld.clone().invert();
      const matrix=new THREE.Matrix4(),point=new THREE.Vector3();
      const meshes:AquaHorizonMeshHF1R4[]=[];
      for(const mesh of [planetPatch.terrain,landscape?.terrain,aqua?.water.mesh,planetPatch.river395?.mesh]){
        if(!mesh||!mesh.visible)continue;
        mesh.updateWorldMatrix(true,false);matrix.multiplyMatrices(inverse,mesh.matrixWorld);
        const position=mesh.geometry.getAttribute('position'),index=mesh.geometry.getIndex();
        if(!position)continue;
        const positions=new Float64Array(position.count*3);
        for(let i=0;i<position.count;i++){
          point.set(position.getX(i),position.getY(i),position.getZ(i)).applyMatrix4(matrix);
          positions[i*3]=point.x;positions[i*3+1]=point.y;positions[i*3+2]=point.z;
        }
        const indices=index?Uint32Array.from({length:index.count},(_,i)=>index.getX(i)):null;
        meshes.push({positions,indices});
      }
      aquaIndexHF1R4=aquaHorizonHF1R4(meshes,observer);
    }
    aquaIndexHF1R4?.setEye(observer);
    return aquaIndexHF1R4?.profile??null;
  };
  const remoteContactRay39=new THREE.Raycaster();
  const remoteRayBatchPERF1=surfaceRayBatchPERF1();
  let aerialEnvelopeHF1:AerialEnvelope39|undefined;
  let infrastructureExterior39:AerialEnvelope39|undefined;
  let infrastructureClearanceHF3:AerialEnvelope39|undefined;
  const sharedSurfaceEnvelopeHF4f=()=>infrastructureClearanceHF3??=aerialEnvelopeFromMeshes39(colonySite,
    [surface,planetPatch?.terrain,landscape?.terrain,aqua?.water.mesh,planetPatch?.river395?.mesh],nativeCut39,bodyRadiusScene);
  const context:Colvis3NativeTerrainT7i={
    terrainPerformancePERF1:planetPatch?.terrain.userData['riverPerformanceHF1'],
    seasonalLocalSnow4012:planetPatch?.terrain.geometry.hasAttribute('seasonSnowDelta4012')??false,
    ...(planetPatch?.roadReuse403&&nativeCut39?{roadReuse403:()=>{
      const input=planetPatch.roadReuse403!();
      const meshes=[surface,planetPatch.terrain,aqua?.water.mesh,planetPatch.river395?.mesh];
      const layout=meshes.map(m=>m?[m.visible,...surfaceRelativeMatrix403(m,colonySite).elements]:null);
      // Explicitly validate every rendered mesh used by the clearance index.
      const guards=[...input.guards];for(const m of meshes){if(!m)continue;const pos=m.geometry.getAttribute('position'),idx=m.geometry.getIndex();if(pos)guards.push(pos.array);if(idx)guards.push(idx.array);}
      return {key:JSON.stringify([input.key,nativeCut39,layout]),guards:[...new Set(guards)]};
    }}:{}),
    finishRemoteContactsPERF1:()=>{remoteRayBatchPERF1.dispose();return {...remoteRayBatchPERF1.stats};},
    sampleContactHF3:(origin,up)=>{
      if(disposed||!planetPatch||up.lengthSq()<1e-12)return null;
      colonySite.updateWorldMatrix(true,false);
      const normal=new THREE.Vector3(0,1,0).transformDirection(colonySite.matrixWorld);
      if(normal.dot(up)<=0)return null;
      // Ray along the OTHER settlement's radial up, not the observer's up.
      // The returned elevations belong to the actually rendered triangles.
      const scale=colonySite.getWorldScale(new THREE.Vector3());
      const range=bodyRadiusScene*Math.max(scale.x,scale.y,scale.z)*.4;
      const dir=up.clone().normalize();
      remoteContactRay39.set(origin.clone().addScaledVector(dir,range),dir.clone().negate());
      remoteContactRay39.near=0;remoteContactRay39.far=range*2;
      planetPatch.terrain.updateWorldMatrix(true,false);
      const terrainHit=remoteRayBatchPERF1.hits(remoteContactRay39,planetPatch.terrain)[0];
      if(!terrainHit)return null;
      // The globe can only supply contact in the unmasked exterior rim.
      surface.updateWorldMatrix(true,false);
      const visibleNative=remoteRayBatchPERF1.hits(remoteContactRay39,surface).find(hit=>{
        const local=colonySite.worldToLocal(hit.point.clone());
        return !nativeCut39||local.y<=nativeCut39.centreY||Math.hypot(local.x,local.z)>=nativeCut39.radius;
      });
      const ground=visibleNative&&visibleNative.distance<terrainHit.distance?visibleNative:terrainHit;
      const waterMeshes=[aqua?.water.mesh,planetPatch?.river395?.mesh].filter((m):m is NonNullable<typeof m>=>m!==undefined);
      for(const waterMesh of waterMeshes)waterMesh.updateWorldMatrix(true,false);
      const water=waterMeshes.length?waterMeshes.flatMap(mesh=>remoteRayBatchPERF1.hits(remoteContactRay39,mesh)).sort((a,b)=>a.distance-b.distance)[0]:undefined;
      return {ground:ground.point.clone(),water:water&&water.distance<ground.distance?water.point.clone():null};
    },
    aquaTargetOffset:platform?.descriptor39.deckTop??(aqua?Math.max(planetPatch?.sampleSurfaceAt(0,0)?.height??-Infinity,aqua.geography.level(0,0)):0),
    updateAqua:(seconds,sky,sources,natural)=>{if(!disposed){
      if(aqua||planetPatch?.river395){
        const inverseSite=colonySite.getWorldQuaternion(inverseSiteHF1R4).invert();
        const localSources=sources.map(source=>{
          const direction=sourceDirectionHF1R4.set(source.x,source.y,source.z).applyQuaternion(inverseSite);
          return {...source,x:direction.x,y:direction.y,z:direction.z};
        });
        aqua?.water.update(seconds,sky,localSources,observerHorizonHF1R3(),natural);
        planetPatch?.river395?.update(seconds,sky,localSources,observerHorizonHF1R3(),natural);
      }
      platform?.update(sources);
    }},
    aerialEnvelope39:()=>{
      if(!aerialEnvelopeHF1){
        const envelope=sharedSurfaceEnvelopeHF4f();
        // Decks are static and small; their full top is a conservative safety
        // bound even at the edge of a platform tile.
        const deck=platform?.descriptor39.deckTop??-Infinity;
        aerialEnvelopeHF1={maximumY:Math.max(envelope.maximumY,deck),upperAt:(x,z,p)=>Math.max(envelope.upperAt(x,z,p),deck),
          // HF4i: actual indexed support under the eye, not the padded safety
          // bound or the global maximum of the platform outside its footprint.
          sampleAt:(x,z)=>{
            const ground=envelope.sampleAt?.(x,z)??null;
            const deckHere=platform?.deckAt(x,z)??null;
            return ground===null?deckHere:deckHere===null?ground:Math.max(ground,deckHere);
          }};
      }
      return aerialEnvelopeHF1;
    },
    roadClearanceHF3:(a,b,c)=>{
      if(disposed)return 0;
      return sharedSurfaceEnvelopeHF4f().roadClearance?.(a,b,c)??0;
    },
    primitiveExtent39:nativeCut39?.radius??(planetPatch?planetPatch.radiusFootprints*footprintScene:undefined),
    navigationExtent39:nativeCut39?.radius??(planetPatch?planetPatch.radiusFootprints*footprintScene:landscape?landscape.radiusFootprints*footprintScene:Math.min(bodyRadiusScene*.08,footprintScene*24)),
    environmentWaterContact396:(x,z)=>{
      if(disposed||!planetPatch||!Number.isFinite(x)||!Number.isFinite(z)||!nativeCut39||Math.hypot(x,z)>=nativeCut39.radius)return null;
      const ground=planetPatch.sampleSurfaceAt(x,z)?.height;if(ground==null)return null;
      const parts=planetPatch.sampleWaterComponents395?.(x,z);
      const water=planetPatch.sampleWaterAt39?.(x,z)??null;
      const geo=planetPatch.aqua?.geography;
      return {kind:parts?.river!=null&&parts.river>ground?'RIVER':water!==null&&water>ground?'BASIN':'DRY',
        shore:geo?.shore(x,z)??null,hydrology:geo?.hydrologyAt39?.(x,z)??null,referenceY:geo?.level(x,z)??null};
    },
    sampleInfrastructureContact39:(x,z,building)=>{
      if(disposed||!Number.isFinite(x)||!Number.isFinite(z))return null;
      const ground=planetPatch?.sampleHeight403?planetPatch.sampleHeight403(x,z):planetPatch?.sampleSurfaceAt(x,z)?.height??null;
      const components395=planetPatch?.sampleWaterComponents395?.(x,z);
      const water=components395?(components395.river===null?components395.basin:Math.max(components395.river,components395.basin??-Infinity)):planetPatch?.sampleWaterAt39?.(x,z)??null;
      const clearances=building?planetPatch?.riverClearancesHF1?.(x,z):undefined;
      const bank=building?clearances?.bank??planetPatch?.riverBankClearance395?.(x,z):undefined;
      const bridge=building?clearances?.bridge??planetPatch?.riverBridgeClearanceR11?.(x,z):undefined;
      const bankContact={...(bank===undefined?{}:{riverBankClearance395:bank}),...(bridge===undefined?{}:{riverBridgeClearanceR11:bridge})};
      if(ground!==null&&nativeCut39&&Math.hypot(x,z)<nativeCut39.radius)return {ground,water,...bankContact,...(components395?.river!=null?{riverWater395:components395.river,basinWater395:components395.basin}: {})};
      // Outside the cut use the indexed rendered exterior. A missing triangle
      // returns the envelope maximum; treat that conservative fallback as
      // unsupported, never as a floating building foundation.
      if(Math.hypot(x,z)>bodyRadiusScene*.70)return null;
      infrastructureExterior39??=aerialEnvelopeFromMeshes39(colonySite,[surface],undefined,bodyRadiusScene);
      const native=infrastructureExterior39.sampleAt?.(x,z)??null;
      if(native===null&&ground===null)return null;
      const actualGround=Math.max(native??-Infinity,ground??-Infinity);
      // Outside the rendered water patch, the same native class atlas still
      // rejects a road on an ocean; do not create an exterior sea mesh.
      const wetExterior=water===null&&aqua&&aqua.geography.shore(x,z)>0;
      return {ground:actualGround,water:wetExterior?actualGround+bodyRadiusScene*1e-6:water,...bankContact,...(components395?.river!=null?{riverWater395:components395.river,basinWater395:components395.basin}:{})};
    },
    sampleGroundAt:(x:number,z:number):number|null=>{
      if(disposed||!Number.isFinite(x)||!Number.isFinite(z))return null;
      colonySite.updateWorldMatrix(true,false);
      surface.updateWorldMatrix(true,false);
      // La altura del parche es la del TRIÁNGULO renderizado, no el
      // heightfield analítico: evita atravesar lomas y cortes del LOD.
      const planetHeight=planetPatch?.sampleSurfaceAt(x,z)?.height??null;
      const waterHeight=planetPatch?.sampleWaterAt39?.(x,z)??null;
      const deckHeight=platform?.deckAt(x,z)??null;
      if(planetHeight!==null&&nativeCut39&&Math.hypot(x,z)<nativeCut39.radius)
        return Math.max(planetHeight,waterHeight??-Infinity,deckHeight??-Infinity);
      let landscapeHeight:number|null=null;
      if(landscape){
        landscape.terrain.updateWorldMatrix(true,false);
        const origin=colonySite.localToWorld(new THREE.Vector3(x,bodyRadiusScene*.4,z));
        const down=new THREE.Vector3(0,-1,0).transformDirection(colonySite.matrixWorld);
        groundRaycasterN2.set(origin,down);
        groundRaycasterN2.near=0;
        groundRaycasterN2.far=bodyRadiusScene*2;
        const hit=groundRaycasterN2.intersectObject(landscape.terrain,false)[0];
        if(hit){
          const local=colonySite.worldToLocal(hit.point.clone()).y;
          if(Number.isFinite(local))landscapeHeight=local;
        }
      }
      // Fuera del recorte local se conserva el apoyo del globo original.
      const nativeHeight=colsurf4r6NativeGroundY(
        surface,colonySite,x,z,bodyRadiusScene,groundRaycasterN2);
      const heights=[planetHeight,landscapeHeight,nativeHeight,waterHeight,deckHeight]
        .filter((height):height is number=>height!==null&&Number.isFinite(height));
      return heights.length?Math.max(...heights):null;
    },
    horizonHF16:(eye?:HF16Vector)=>{
      if(disposed)return null;
      if(eye!==undefined)return horizonFromEyeHF15(eye);
      if(horizonHF16!==undefined)return horizonHF16;
      horizonHF16=null;
      const ground=context.sampleGroundAt(0,0);
      if(ground===null)return null;
      const eyeY=colsurfN2SafeEyeHeight(ground,footprintScene);
      if(eyeY===null)return null;
      horizonHF16=colvis3BuildHF16Horizon({x:0,y:eyeY,z:0},colonySite,surface,planetPatch?.terrain,landscape?.terrain,aqua?.water.mesh,nativeCut39);
      return horizonHF16;
    },
    setZoom:(zoom:number)=>{
      if(disposed)return;
      // Only the tonal amplitude changes subtly. One UV footprint remains
      // exactly one site footprint at every camera distance/angle.
      if(!Number.isFinite(zoom))return;
      uniforms['uColvisTerrainStrengthT7l']!.value=(legacyMoonDetail ? .82 : 1.06);
    },
    updateAerialStellarHF4d:(sources,camera,ambient)=>{
      aerialEnabledHF4d.value=0;aerialAmbientEnabledHF4e.value=0;
      for(let i=0;i<3;i++){
        aerialDirectionsHF4d[i]!.set(0,0,0,0);aerialFullHF4d[i]!.set(0,0,0);aerialAppliedHF4d[i]!.set(0,0,0);aerialDiffuseHF4e[i]!.set(0,0,0);
      }
      if(disposed||!sources.length)return;
      camera.updateWorldMatrix(true,false);
      for(let i=0;i<Math.min(3,sources.length);i++){
        const source=sources[i]!;
        aerialDirectionHF4d.copy(source.direction).transformDirection(camera.matrixWorldInverse);
        const radius=Math.max(AERIAL_STELLAR_MIN_DISC_HF4d,Math.min(AERIAL_STELLAR_MAX_DISC_HF4d,Number.isFinite(source.discRadius)?source.discRadius:0));
        aerialDirectionsHF4d[i]!.set(aerialDirectionHF4d.x,aerialDirectionHF4d.y,aerialDirectionHF4d.z,radius);
        aerialFullHF4d[i]!.set(source.full.r,source.full.g,source.full.b);
        aerialAppliedHF4d[i]!.set(source.applied.r,source.applied.g,source.applied.b);
        if(source.diffuseHF4e)aerialDiffuseHF4e[i]!.set(source.diffuseHF4e.r,source.diffuseHF4e.g,source.diffuseHF4e.b);
      }
      if(ambient&&ambient.direction.lengthSq()>1e-12&&sources.some(source=>source.diffuseHF4e!==undefined)){
        aerialAmbientDirectionHF4e.copy(ambient.direction).transformDirection(camera.matrixWorldInverse);
        const rgb=(vector:THREE.Vector3,color:THREE.Color)=>vector.set(color.r,color.g,color.b);
        rgb(aerialAmbientFullSkyHF4e,ambient.fullSky);rgb(aerialAmbientFullGroundHF4e,ambient.fullGround);
        rgb(aerialAmbientAppliedSkyHF4e,ambient.appliedSky);rgb(aerialAmbientAppliedGroundHF4e,ambient.appliedGround);
        aerialAmbientEnabledHF4e.value=1;
      }
      aerialEnabledHF4d.value=1;
    },
    updateOrbitalNightHF4b:(observer,camera)=>{
      orbitalGainsHF4b.set(0,0);
      hostGainsHF5.set(0,0);naturalDiffuse4011.value=0;
      const natural=observer?.naturalNight4011;
      if(!disposed&&natural&&Number.isFinite(natural.hemisphere)){naturalColor4011.copy(natural.diffuseColor??natural.color);naturalDiffuse4011.value=Math.max(0,Math.min(.075,natural.hemisphere));}
      const host=observer?.hostNightFillHF5;
      if(!disposed&&moon&&host&&[host.directional,host.hemisphere,host.direction.lengthSq(),host.color.r,host.color.g,host.color.b].every(Number.isFinite)&&host.direction.lengthSq()>1e-12){
        camera.updateWorldMatrix(true,false);
        hostDirectionHF5.copy(host.direction).transformDirection(camera.matrixWorldInverse);
        hostColorHF5.copy(host.color);
        const reference=host.referenceColorHF5R1;
        hostReferenceColorHF5R1.copy(reference&&[reference.r,reference.g,reference.b].every(Number.isFinite)?reference:host.color);
        hostGainsHF5.set(Math.max(0,Math.min(.0832,host.directional)),Math.max(0,Math.min(.0616,host.hemisphere)));
      }
      if(disposed||!observer||!observer.orbitalNightFillDirection||!observer.orbitalNightFillColor)return;
      const direction=observer.orbitalNightFillDirection;
      if(!Number.isFinite(direction.lengthSq())||direction.lengthSq()<1e-12)return;
      const direct=observer.orbitalNightFill01??0,hemi=observer.orbitalNightFillHemisphere01??0;
      if(!Number.isFinite(direct)||!Number.isFinite(hemi)||!Number.isFinite(observer.night01)||observer.night01<=.34)return;
      camera.updateWorldMatrix(true,false);
      orbitalDirectionViewHF4b.copy(direction).transformDirection(camera.matrixWorldInverse);
      orbitalColorHF4b.copy(observer.orbitalNightFillColor);
      orbitalGainsHF4b.set(Math.max(0,Math.min(.26,direct)),Math.max(0,Math.min(.14,hemi)));
    },
    updateFrame:(camera:THREE.Camera,viewportHeight=1440)=>{
      if(disposed)return;
      // Both objects share a body-spin hierarchy, but can have DIFFERENT
      // intermediate scales (minor/irregular moons). Transform both to VIEW
      // space instead of normalizing an approximate spherical direction.
      camera.updateWorldMatrix(true,false);
      surface.updateWorldMatrix(true,false);
      if(globalGeology39)viewToBody39.copy(surface.matrixWorld).invert().multiply(camera.matrixWorld);
      colonySite.updateWorldMatrix(true,false);
      colonySite.getWorldPosition(worldOrigin);
      worldX.copy(colonySite.localToWorld(new THREE.Vector3(footprintScene,0,0)));
      worldZ.copy(colonySite.localToWorld(new THREE.Vector3(0,0,footprintScene)));
      originView.copy(worldOrigin).applyMatrix4(camera.matrixWorldInverse);
      viewX.copy(worldX).applyMatrix4(camera.matrixWorldInverse).sub(originView);
      viewZ.copy(worldZ).applyMatrix4(camera.matrixWorldInverse).sub(originView);
      const dual=colvis3TerrainDualBasisT7l(viewX,viewZ);
      if(!dual){
        // Do not leave a stale frame visible after a degenerate transform.
        uniforms['uColvisTerrainStrengthT7l']!.value=0;
        return;
      }
      dualXView.set(dual.x.x,dual.x.y,dual.x.z);
      dualZView.set(dual.z.x,dual.z.y,dual.z.z);
      surface.getWorldPosition(bodyCentreView).applyMatrix4(camera.matrixWorldInverse);
      siteUp.set(0,1,0).applyQuaternion(colonySite.getWorldQuaternion(siteQuat));
      uniforms['uColvisTerrainStrengthT7l']!.value=(legacyMoonDetail ? .82 : 1.06);
      siteNormalView.copy(siteUp).transformDirection(camera.matrixWorldInverse);
      localClouds?.updateFrame(camera);
      refreshAquaObserverHF1R4(camera);
      chunks398?.update(camera,Math.max(1,viewportHeight));
    },
    dispose:()=>{
      remoteRayBatchPERF1.dispose();
      if(disposed)return;
      disposed=true;
      horizonHF16=null;
      observerHorizonIndexHF15=null;
      aquaIndexHF1R4=null;
      localClouds?.dispose();
      landscape?.dispose();
      platform?.dispose();
      colonialStability?.dispose();
      chunks398?.dispose();chunks398=null;
      rimSealHF9?.dispose();rimSealHF9=null;
      planetPatch?.dispose();
      surface.material=original;
      decorated.dispose();
      texture.dispose();
      mineralTexture.dispose();
      cryosurfMask1?.dispose();
    },
  };
  return Object.freeze(context);
}
