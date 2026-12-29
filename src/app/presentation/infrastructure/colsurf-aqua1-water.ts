import type {SurfaceOrbitalObserver39} from './surface-orbital-light-39';
/** AQUA.1-HF1R3-HF1 — native indexed water mesh, variance-preserving specular filtering and observer mask.
 * Linear construction cost: no raycasts, rectangular resampling or new terrain. */
import * as THREE from 'three';
import {hf16DiscVisibility,type HF16HorizonProfile} from './colsurf-n2-hf16-topographic-horizon';
import type {ColsurfN2IlluminatingSource} from './colsurf-n2-stellar-horizon-occlusion';
import {surfaceHydrologyAt39,surfaceWaterExposure39,type SurfaceHydrologyLocation39} from './surface-hydrology-39';
import {surfaceWaterTopology39} from './surface-water-topology-39';
import {aqua1AtlasSampler,aqua1AtlasRegion,aqua1SeaLevel,aqua1TimePhase,type Aqua1Mask} from './colsurf-aqua1-field';
export interface Aqua1Geography {
 readonly shore:(x:number,z:number)=>number;
 readonly level:(x:number,z:number)=>number;
 readonly centreWet:boolean;
 readonly hydrologyAt39?:(x:number,z:number)=>SurfaceHydrologyLocation39;
 readonly colorAt:(x:number,z:number)=>string|null;
 readonly region:ReturnType<typeof aqua1AtlasRegion>;
}
export function aqua1Geography(map:THREE.Texture|null,siteToSurface:THREE.Matrix4,
 centre:THREE.Vector3,radius:number,footprint:number):Aqua1Geography|null{
 const detail=map?.userData?.['genesisAqua1ClassAtlas'] as Partial<Aqua1Mask>|undefined;
 const source=map?.userData?.['genesisSolidSurfaceSourceVISSURF1'] as
  {width?:number;height?:number;surfaceClassMask?:Uint8Array|null}|undefined;
 const mask=detail?.mask??source?.surfaceClassMask;
 const width=detail?.width??source?.width,height=detail?.height??source?.height;
 if(!(mask instanceof Uint8Array)||typeof width!=='number'||typeof height!=='number')return null;
 const sample=aqua1AtlasSampler({width,height,mask});if(!sample)return null;
 const localRadius=centre.length();
 const seaRadius=localRadius>radius*.5&&localRadius<radius*1.5?localRadius:radius;
 const level=(x:number,z:number)=>aqua1SeaLevel(x,z,centre,seaRadius,footprint*.035);
 const p=new THREE.Vector3();
 const uvAt=(x:number,z:number):readonly [number,number]=>{
  p.set(x,level(x,z),z).applyMatrix4(siteToSurface);
  const u=((Math.atan2(p.z,-p.x)/(Math.PI*2)%1)+1)%1,v=.5+Math.asin(THREE.MathUtils.clamp(p.y/Math.max(p.length(),1e-20),-1,1))/Math.PI;
  return [u,map?.flipY?1-v:v];
 };
 const shore=(x:number,z:number)=>{const [u,v]=uvAt(x,z);return sample(u,v);};
 const image=map?.image as {data?:unknown;width?:unknown;height?:unknown}|undefined;
 const colorAt=(x:number,z:number):string|null=>{
  if(!image||typeof image.width!=='number'||typeof image.height!=='number'||
    !(image.data instanceof Uint8Array||image.data instanceof Uint8ClampedArray)||
    image.data.length<image.width*image.height*4)return null;
  const [u,v]=uvAt(x,z),ix=Math.min(image.width-1,Math.floor(u*image.width)),iy=Math.min(image.height-1,Math.max(0,Math.floor(v*image.height)));
  const i=(iy*image.width+ix)*4;
  return '#'+[image.data[i]!,image.data[i+1]!,image.data[i+2]!].map(c=>c.toString(16).padStart(2,'0')).join('');
 };
 const [u,v]=uvAt(0,0);
 const hydrologyAt39=(x:number,z:number)=>{const [u,v]=uvAt(x,z);return surfaceHydrologyAt39({width,height,mask},u,v);};
 return {shore,level,colorAt,hydrologyAt39,centreWet:shore(0,0)>0,region:aqua1AtlasRegion({width,height,mask},u,v)};
}
export interface Aqua1Water {
 readonly mesh:THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
 update(seconds:number,sky:THREE.Color|null,sources?:readonly ColsurfN2IlluminatingSource[],observerHorizon?:HF16HorizonProfile|null,natural?:SurfaceOrbitalObserver39['naturalNight4011']):void;
 dispose():void;
}
const clamp=(v:number,a:number,b:number):number=>Math.max(a,Math.min(b,v));
const clamp01=(v:number):number=>Number.isFinite(v)?clamp(v,0,1):0;

export interface Aqua1ReflectionExposure {readonly direct:number;readonly diffuse:number}
function aqua1SourceOpticalTransmission(source:ColsurfN2IlluminatingSource):number{
 return clamp01(source.directTransmissionHF14??source.transmission01??1);
}
function aqua1SourceDiffuseTransmission(source:ColsurfN2IlluminatingSource):number{
 return clamp01(source.horizonDiffuseHF16??source.diffuseTransmissionHF16??source.transmission01??1);
}
function aqua1DirectionalPointVisibility(profile:HF16HorizonProfile,source:Pick<ColsurfN2IlluminatingSource,'x'|'y'|'z'>):number{
 const length=Math.hypot(source.x,source.y,source.z);
 if(!Number.isFinite(length)||length<=1e-12)return 0;
 const elevation=Math.asin(clamp(source.y/length,-1,1));
 const azimuth=Math.atan2(source.x,source.z);
 return elevation>profile.elevationAt(azimuth)?1:0;
}

/** Weighted direct/diffuse exposure used only by the water material.
 * Without an observer-specific horizon, preserve legacy behaviour and rely on
 * the enclave lighting state already attached to the source. */
export function aqua1ReflectionExposure(
 profile:HF16HorizonProfile|null|undefined,
 sources:readonly ColsurfN2IlluminatingSource[],
):Aqua1ReflectionExposure{
 let weightSum=0,directSum=0,diffuseSum=0,valid=0;
 for(let i=0;i<sources.length;i++){
  const source=sources[i]!;
  if(source.physicallyResolved===false)continue;
  const weight=source.weight01??1;
  if(!Number.isFinite(weight)||weight<=0)continue;
  const lengthSq=source.x*source.x+source.y*source.y+source.z*source.z;
  if(!Number.isFinite(lengthSq)||lengthSq<=1e-12)continue;
  const optical=aqua1SourceOpticalTransmission(source),diffuseBase=aqua1SourceDiffuseTransmission(source);
  let direct=source.horizonTransmissionHF16!==undefined?clamp01(source.horizonTransmissionHF16):optical;
  let diffuse=source.horizonDiffuseHF16!==undefined?clamp01(source.horizonDiffuseHF16):diffuseBase;
  if(profile){
   const angular=(source as {angularRadiusRadians?:number|null}).angularRadiusRadians;
   if(typeof angular==='number'&&Number.isFinite(angular)&&angular>0&&angular<Math.PI/2){
    const visibility=hf16DiscVisibility({
      id:(source as {sourceStarId?:string}).sourceStarId??String(i),
      direction:{x:source.x,y:source.y,z:source.z},
      angularRadius:angular,
      distance:(source as {distanceAuHF14?:number}).distanceAuHF14??1,
    },[],profile,optical);
    diffuse=visibility.available;
    direct=visibility.available*visibility.conditional;
   }else{
    const clear=aqua1DirectionalPointVisibility(profile,source);
    direct=clear*optical;
    diffuse=clear*diffuseBase;
   }
  }
  directSum+=weight*clamp01(direct);
  diffuseSum+=weight*clamp01(diffuse);
  weightSum+=weight;
  valid++;
 }
 if(!valid||weightSum<=1e-12)return {direct:1,diffuse:1};
 return {direct:clamp01(directSum/weightSum),diffuse:clamp01(diffuseSum/weightSum)};
}

export function aqua1Water(terrain:THREE.BufferGeometry,geo:Aqua1Geography,footprint:number,
 site:THREE.Object3D,colorHex:string,foam:boolean,riverLevels395?:readonly number[],combinedLevels395?:readonly number[],mouthMasksHF4?:readonly number[]):Aqua1Water{
 const original=terrain.getAttribute('position'),index=terrain.getIndex();
 const positions:number[]=[],depths:number[]=[],uv:number[]=[],exposure39:number[]=[],riverMaskR10:number[]=[];
 for(let i=0;i<original.count;i++){
  const x=original.getX(i),z=original.getZ(i),level=riverLevels395?.[i]??combinedLevels395?.[i]??geo.level(x,z);
  // Use the very same Float32 height the GPU will draw.
  const renderedLevel=Math.fround(level);
  positions.push(x,renderedLevel,z);depths.push((renderedLevel-original.getY(i))/footprint);
  exposure39.push(riverLevels395||combinedLevels395&&depths[i]!>0&&geo.shore(x,z)<0? .42 : depths[i]!>0&&geo.hydrologyAt39?surfaceWaterExposure39(geo.hydrologyAt39(x,z)):1);
 }
 const source=Array.from({length:index?.count??original.count},(_,i)=>index?index.getX(i):i);
 const clipped=surfaceWaterTopology39(positions,depths,source);
 while(exposure39.length<depths.length){
  const i=exposure39.length;
  exposure39.push(riverLevels395?.length||combinedLevels395&&geo.shore(positions[i*3]!,positions[i*3+2]!)<0? .42 : geo.hydrologyAt39?surfaceWaterExposure39(geo.hydrologyAt39(positions[i*3]!,positions[i*3+2]!)):1);
 }
 for(let i=0;i<positions.length;i+=3){
  uv.push(positions[i]!/footprint,positions[i+2]!/footprint);
  riverMaskR10.push(riverLevels395?1:combinedLevels395&&geo.shore(positions[i]!,positions[i+2]!)<0?1:0);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geometry.setAttribute('aquaExposure39',new THREE.Float32BufferAttribute(exposure39,1));
 geometry.setAttribute('aquaDepth',new THREE.Float32BufferAttribute(depths,1));
 geometry.setAttribute('aquaRiverR10',new THREE.Float32BufferAttribute(riverMaskR10,1));
 // Extra attribute shares the existing mesh. New clipping vertices have zero
 // physical depth and remain transparent; no overlapping water mesh.
 const mouthMask=new Float32Array(depths.length);
 if(mouthMasksHF4)mouthMask.set(mouthMasksHF4);
 geometry.setAttribute('aquaMouthHF4',new THREE.BufferAttribute(mouthMask,1));
 geometry.setIndex(clipped.indices);geometry.computeVertexNormals();
 const color=new THREE.Color(colorHex).lerp(new THREE.Color('#155879'),.18);
 const material=new THREE.MeshStandardMaterial({color,roughness:.22,metalness:0,transparent:true,
  depthTest:true,depthWrite:true,side:THREE.FrontSide});
 const time={value:0},sky={value:new THREE.Color(0)},foamUniform={value:foam?1:0},
  directVisibility={value:1},diffuseVisibility={value:1},natural4011={value:new THREE.Color(0)},naturalDirection4011={value:new THREE.Vector3(0,1,0)},naturalSpecular4011={value:new THREE.Color(0)};
 material.onBeforeCompile=shader=>{
  shader.uniforms['aquaFootprint']={value:footprint};shader.uniforms['aquaTime']=time;shader.uniforms['aquaSky']=sky;shader.uniforms['aquaFoam']=foamUniform;
  shader.uniforms['aquaNatural4011']=natural4011;shader.uniforms['aquaNaturalDirection4011']=naturalDirection4011;shader.uniforms['aquaNaturalSpecular4011']=naturalSpecular4011;shader.uniforms['aquaDirectVisibility']=directVisibility;shader.uniforms['aquaDiffuseVisibility']=diffuseVisibility;
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
   uniform float aquaFootprint; attribute float aquaRiverR10; varying float vAquaRiverR10; attribute float aquaMouthHF4; varying float vAquaMouthHF4; attribute float aquaDepth; attribute float aquaExposure39; varying float vAquaExposure39; varying float vAquaDepth; varying vec2 vAquaUV;
   varying vec3 vAquaAxisX; varying vec3 vAquaAxisZ;`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
   vAquaRiverR10=aquaRiverR10; vAquaMouthHF4=aquaMouthHF4; vAquaExposure39=aquaExposure39; vAquaDepth=aquaDepth; vAquaUV=position.xz/aquaFootprint;
   vAquaAxisX=normalize(normalMatrix*vec3(1.0,0.0,0.0));
   vAquaAxisZ=normalize(normalMatrix*vec3(0.0,0.0,1.0));`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   uniform float aquaTime; uniform vec3 aquaSky; uniform float aquaFoam;
   uniform vec3 aquaNatural4011; uniform vec3 aquaNaturalDirection4011; uniform vec3 aquaNaturalSpecular4011; uniform float aquaDirectVisibility; uniform float aquaDiffuseVisibility; varying float vAquaRiverR10; varying float vAquaMouthHF4; varying float vAquaExposure39;
   varying float vAquaDepth; varying vec2 vAquaUV;
   varying vec3 vAquaAxisX; varying vec3 vAquaAxisZ;
   // Fade unresolved bands in screen space, before any non-uniform discard.
   float aquaBand(float phase){return 1.0-smoothstep(.35,2.4,fwidth(phase));}
   vec2 aquaSlope(vec2 q,vec2 k,float speed,float amplitude,inout float lostVariance){
    float phase=dot(q,k)+aquaTime*speed;
    float band=aquaBand(phase);
    // Transfer unresolved slope energy into the microfacet distribution.
    // A distant ocean must not become a perfectly smooth mirror.
    lostVariance+=.5*amplitude*amplitude*(1.0-band*band);
    return normalize(k)*amplitude*cos(phase)*band;
   }
   float aquaFilteredRoughness(float base,float lostVariance){
    float alpha=base*base;
    return clamp(sqrt(sqrt(alpha*alpha+8.0*max(0.0,lostVariance))),base,.48);
   }
   vec3 aquaSpecularShoulder(vec3 specular){
    float peak=max(specular.r,max(specular.g,specular.b));
    float excess=max(0.0,peak-1.0);
    float compressed=min(peak,1.0)+excess/(1.0+excess/1.5);
    return specular*(compressed/max(peak,1e-8));
   }
   float aquaRipple(vec2 q,vec2 k,float speed){
    float phase=dot(q,k)+aquaTime*speed;
    return sin(phase)*aquaBand(phase);
   }`)
   .replace('#include <color_fragment>',`#include <color_fragment>
    // Independent, non-aligned wave bands, in footprint units. Their slopes
    // are dimensionless rather than heights in arbitrary scene units.
    vec2 aq=vAquaUV;
    float aquaLostVariance=0.0;
    vec2 aquaSlopeHF1R1=aquaSlope(aq,vec2(2.4,-3.6),165.0,.047,aquaLostVariance);
    aquaSlopeHF1R1+=aquaSlope(aq,vec2(5.3,1.7),-217.0,.036,aquaLostVariance);
    aquaSlopeHF1R1+=aquaSlope(aq,vec2(-8.7,4.2),330.0,.028,aquaLostVariance);
    aquaSlopeHF1R1+=aquaSlope(aq,vec2(11.9,9.3),-426.0,.021,aquaLostVariance);
    aquaSlopeHF1R1+=aquaSlope(aq,vec2(24.1,-15.7),563.0,.014,aquaLostVariance);
    aquaSlopeHF1R1+=aquaSlope(aq,vec2(-37.3,28.6),-739.0,.010,aquaLostVariance);
    aquaSlopeHF1R1+=aquaSlope(aq,vec2(63.2,45.9),913.0,.006,aquaLostVariance);
    float aquaFoamPattern=.5+.24*aquaRipple(aq,vec2(5.7,3.1),963.0)
       +.16*aquaRipple(aq,vec2(-9.1,13.7),-431.0);
    float riverEdgeWidthR10=max(.00015,.5*fwidth(vAquaDepth));
    if(vAquaDepth<=0.0) discard;
    float physicalDepthHF4=max(0.0,vAquaDepth);
    float mouthHF4=clamp(vAquaMouthHF4,0.0,1.0);
    // The old coastal strip must not reappear via shallow-water opacity,
    // colour or exposure. Only optical depth is regularised; real clipping
    // and ground/water contacts keep the original physical depth.
    float aDepth=mix(physicalDepthHF4,max(physicalDepthHF4,.35),mouthHF4);
    float exposureHF4=mix(clamp(vAquaExposure39,.42,1.0),.65,mouthHF4);
    // Depth and basin size affect appearance only, never HF3 topology.
    float aquaWaveScale39=mix(.28,1.0,smoothstep(0.0,.8,aDepth))*exposureHF4;
    aquaSlopeHF1R1*=aquaWaveScale39;
    aquaLostVariance*=aquaWaveScale39*aquaWaveScale39;
    diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.35,1.35,1.05),diffuseColor.rgb*.43,1.0-exp(-aDepth*.5));
    // A narrow transition follows actual bathymetry, not latitude or a blue overlay.
    float aShallow39=(1.0-smoothstep(.03,1.2,aDepth))*smoothstep(0.0,.07,aDepth);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.13,1.08,.94),aShallow39*.26);
    float shoreFoam=aquaFoam*exposureHF4*(1.0-mouthHF4)*(1.0-smoothstep(.02,.18,aDepth))*smoothstep(.15,.83,aquaFoamPattern);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.67,.68),shoreFoam*.32);`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=aquaFilteredRoughness(max(.24,roughnessFactor),aquaLostVariance);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    // Analytic slopes in the local tangent frame: no per-pixel height
    // differences in tiny world units, no saturated derivative clamp.
    vec3 aquaPerturb=normalize(vAquaAxisX)*aquaSlopeHF1R1.x+
      normalize(vAquaAxisZ)*aquaSlopeHF1R1.y;
    normal=normalize(normal-(aquaPerturb-normal*dot(normal,aquaPerturb)));`)
   .replace('#include <opaque_fragment>',`float aCos=max(.12,abs(dot(normal,normalize(vViewPosition))));
    float aFresnel=.025+.975*pow(1.0-aCos,5.0);
    // Compress only the direct specular highlight, not diffuse light,
    // sky reflection or the physical intensity of any stellar source.
    outgoingLight+=aquaSpecularShoulder(reflectedLight.directSpecular)-reflectedLight.directSpecular;
    outgoingLight-=aquaSpecularShoulder(reflectedLight.directSpecular)*(1.0-aquaDirectVisibility);
    outgoingLight-=reflectedLight.directDiffuse*(1.0-aquaDiffuseVisibility);
    outgoingLight+=diffuseColor.rgb*aquaNatural4011*(1.0-aquaDiffuseVisibility)*.28;
    // Recover a small part of the reflected-source glint removed by the
    // stellar visibility mask. Do not recover it when that mask is open.
    vec3 aquaNightDir4011=normalize(mat3(viewMatrix)*aquaNaturalDirection4011);
    float aquaNightIncidence4011=max(0.0,dot(normal,aquaNightDir4011));
    float aquaNightGlint4011=pow(max(0.0,dot(reflect(-aquaNightDir4011,normal),normalize(vViewPosition))),24.0);
    outgoingLight+=aquaNaturalSpecular4011*(1.0-aquaDirectVisibility)*aquaNightIncidence4011*aquaNightGlint4011*.35;
    outgoingLight+=aquaSky*aFresnel*.42*aquaDiffuseVisibility;
    // The zero-depth contour is transparent, even at grazing incidence.
    // Prevent sub-pixel blue/white lines from a coplanar shoreline.
    diffuseColor.a=clamp(max(aFresnel,1.0-exp(-aDepth*1.7/aCos)),.0,1.0)*smoothstep(0.0,.012,physicalDepthHF4);
    // R10: visibility is independent of the shallow physical depth and camera distance.
    // The true zero-depth boundary remains clipped; no fake depth is added.
    diffuseColor.a=max(diffuseColor.a, .96*clamp(vAquaRiverR10,0.0,1.0)*smoothstep(0.0,riverEdgeWidthR10,physicalDepthHF4));
    diffuseColor.a=max(diffuseColor.a,.99*mouthHF4*smoothstep(0.0,.00015,physicalDepthHF4));
    #include <opaque_fragment>`);
 };
 material.customProgramCacheKey=()=> 'COLSURF-AQUA1-PBR-v5-HF1R2-HF1R3-HF1|WET-TOPOLOGY-39.2-HF3|HYDROLOGY-39.3'+'|RIVER-39.5-R10|MOUTH-HF4|NATURAL-NIGHT-4011';
 const mesh=new THREE.Mesh(geometry,material);mesh.name=riverLevels395?'GENESIS 39.5 superficie fluvial':'COLSURF.AQUA.1 superficie líquida';
 mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.renderOrder=0;
 // A small depth-buffer bias for stand-alone river surfaces avoids distant
 // coplanar rounding without changing the physical contact geometry.
 if(riverLevels395){material.polygonOffset=true;material.polygonOffsetFactor=-1;material.polygonOffsetUnits=-1;}
 geometry.computeBoundingSphere();site.add(mesh);
 let disposed=false;
 return {mesh,update(seconds,background,sources=[],observerHorizon=null,natural){if(disposed)return;
  natural4011.value.set(0);naturalSpecular4011.value.set(0);
  if(natural&&Number.isFinite(natural.directional)){
    natural4011.value.copy(natural.color).multiplyScalar(Math.max(0,Math.min(.075,natural.directional)));
    if(natural.dominantColor&&Number.isFinite(natural.dominantGain)&&natural.direction.lengthSq()>1e-12){
      naturalDirection4011.value.copy(natural.direction).normalize();
      naturalSpecular4011.value.copy(natural.dominantColor).multiplyScalar(Math.max(0,Math.min(.075,natural.dominantGain??0)));
    }
  }
  time.value=aqua1TimePhase(seconds)*Math.PI*2/86400;if(background)sky.value.copy(background);else sky.value.set(0);
  const exposure=aqua1ReflectionExposure(observerHorizon,sources);
  directVisibility.value=exposure.direct;diffuseVisibility.value=exposure.diffuse;
 },
 dispose(){if(disposed)return;disposed=true;site.remove(mesh);geometry.dispose();material.dispose();}};
}
