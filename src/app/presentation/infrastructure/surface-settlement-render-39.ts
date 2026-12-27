/** Local realization of the existing VIDA light atlas and urban graph. No
 * scientific records, heightfield, or orbital atlas are mutated. */
import * as THREE from 'three';
import {SurfaceContactCache403,readSurfaceStatic403,retainSurfaceStatic403,surfaceStaticBudget403,type SurfaceRoadReuse403} from './surface-open-perf-403';
import {surfaceRelativeMatrix403} from './surface-aerial-envelope-three-39';
import {indexRoadVerticesHF1,roadNightKeyHF1} from './surface-river-performance-r11-hf1';
import {riverBridgeDeckR11} from './surface-river-section-39-5-r4';
import {createUrbanFacadeSamplerHF3} from './urban-facade-lights-hf3-39';
import {settlementShapeHF6g,settlementTemplateHF6g,settlementSeedHF6g,patchSettlementVertexHF6g,patchSettlementFragmentHF6g,type SettlementShapeHF6g} from './surface-settlement-style-hf6g-39';
import {secondaryRoadsHF6h,HF6H_SECONDARY_GAIN} from './surface-secondary-roads-hf6h-39';
import {nativeSurfaceScaleHF6c} from './surface-native-scale-hf6c-39';
import type {Vida38DayUrbanPlan386a,Vida38DayUrbanRaster386a} from './vida38-day-urban-38-6a';
import {surfaceLightDirection39,surfaceArtificialNightXYZ39,surfaceSettlementHash39} from './surface-settlement-catalog-39';
import {buildUrbanNetworkHF5,urbanAngleHF5,urbanArcHF5,urbanVisibleArcsHF5,urbanDetailsHF5,urbanDetailRoadsHF5,urbanBuildingsHF5,urbanDirectionKeyHF5,urbanRoadHalfWidthHF5,resolveUrbanCivilizationProfileHF6,type UrbanApproachHF5,type UrbanRoadHF5,type UrbanDirectionHF5,type UrbanCivilizationProfileHF6,type UrbanCivilizationLineageHF6,type UrbanBuildingHF5,type UrbanRoadNetworkHF5} from './surface-urban-network-hf5-39';
import {urbanCityAnchorsHF6e,urbanMicroAnchorsHF6e,urbanMicroMetricsHF6e,urbanEffectiveMainRoadsHF6e,urbanOccupiedDetailRoadsHF6e,HF6E_DETAIL_LIMIT,HF6E_VISIBLE_DOT} from './surface-urban-micro-hf6e-39';
import {HF6F_METRO_PARCEL_BUDGET,metroLayoutHF6f,metroBudgetHF6f,metroStreetsHF6f,metroTemplateHF6f,type MetroShapeHF6f,type MetroBuildingHF6f} from './surface-metropolis-hf6f-r1-39';
import {metroEligibleR8,metroBuildingR8,metroFabricR8} from './surface-metropolis-urban-hf6f-r8-39';
import {attachMetroSkywaysR8,metroSkywaysR8,METRO_R8_SKYWAY_BUDGET,type MetroSkywayEndpointR8,type MetroSkywayR8} from './surface-metropolis-skyway-hf6f-r8-39';
import {attachMetroPavementR8} from './surface-metropolis-pavement-hf6f-r8-39';
import {METRO_R8_HAZE_CITY_LIMIT} from './surface-metropolis-street-haze-hf6f-r8-39';
import type {SurfaceLightAnchor39} from './surface-settlement-catalog-39';
import {metroEmissionSeedHF6fR5,metroRoleHF6fR7,metroCityPaletteHF6fR7,metroAccentColorHF6fR7,HF6F_R7_PALETTES,patchMetroEmissionVertexHF6fR2,patchMetroEmissionFragmentHF6fR2,patchMetroEmissionFragmentHF6fR8} from './surface-metropolis-emission-hf6f-r2-39';
import {attachMetroGlowHF6fR7,HF6F_R7_GLOW_LIMIT,HF6F_R7_HAZE_LIMIT,type MetroGlowHF6fR7} from './surface-metropolis-glow-hf6f-r7-39';
import type {ColsurfN2IlluminatingSource} from './colsurf-n2-stellar-horizon-occlusion';
export interface SurfaceSettlementContact39 {ground:number;water:number|null;riverWater395?:number|null;basinWater395?:number|null;riverBankClearance395?:number;riverBridgeClearanceR11?:number}
export interface SurfaceSettlementBinding39 {readonly performancePERF1?:unknown;readonly count:number;update(sources:readonly ColsurfN2IlluminatingSource[],camera:THREE.Camera):void;dispose():void}
export interface SurfaceSettlementStyleHint39 {readonly tier?:string|null;readonly lineage?:string|null}
const UP=new THREE.Vector3(0,1,0);
const unit=(seed:number,i:number)=>surfaceSettlementHash39(`${seed}/${i}`)/4294967296;
function profilePaletteHF6(profile:UrbanCivilizationProfileHF6){
 switch(profile){
  case 'ADVANCED_HUMANOID':return {main:0x9ba8b5,accent:0xc4ced6,port:0x7d8993,base:0x70777c,windows:[0xbfe8ff,0xffdfab],lineage:'HUMANOID' as UrbanCivilizationLineageHF6};
  case 'VERY_ADVANCED_HUMANOID':return {main:0x90a3ba,accent:0xd9e3ec,port:0x7a8793,base:0x717a82,windows:[0xb8f4ff,0xffe5b8],lineage:'HUMANOID' as UrbanCivilizationLineageHF6};
  case 'ADVANCED_REPTILIAN':return {main:0x707964,accent:0x94886f,port:0x7c6d5d,base:0x656258,windows:[0xe3d18a,0xa8ffc5],lineage:'REPTILIAN' as UrbanCivilizationLineageHF6};
  case 'VERY_ADVANCED_REPTILIAN':return {main:0x7a735e,accent:0xa1926f,port:0x8b7a67,base:0x696051,windows:[0xffd891,0xd1f6b0],lineage:'REPTILIAN' as UrbanCivilizationLineageHF6};
  case 'ADVANCED_INSECTOID':return {main:0x73826f,accent:0xb08c4d,port:0x85755f,base:0x676657,windows:[0xffd86f,0xcff5b1],lineage:'INSECTOID' as UrbanCivilizationLineageHF6};
  case 'VERY_ADVANCED_INSECTOID':return {main:0x78856f,accent:0xca9b4d,port:0x8a7b63,base:0x6d6b5d,windows:[0xffd96f,0xc3ffe6],lineage:'INSECTOID' as UrbanCivilizationLineageHF6};
 }
}
export function attachSurfaceSettlements39(site:THREE.Group,surface:THREE.Mesh,radius:number,footprint:number,
 plan:Vida38DayUrbanPlan386a|null,atlas:Vida38DayUrbanRaster386a|null,
 originalUrban:THREE.Group|null,nativeSites:readonly THREE.Group[],colonies:readonly THREE.Group[],
 sampleContact:(x:number,z:number,building?:boolean)=>SurfaceSettlementContact39|null,styleHint:SurfaceSettlementStyleHint39|null=null,roadClearance?:(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3)=>number,networkHF4g?:UrbanRoadNetworkHF5,metroAtmosphereHF6fR7=false,reuse403?:SurfaceRoadReuse403):SurfaceSettlementBinding39 {
 // Exact, bounded construction-only cache shared by road and urban mesh builders.
 const startedHF1=performance.now();
 const contactCacheHF1=new SurfaceContactCache403<SurfaceSettlementContact39|null>();
 let buildingPhaseHF1=true;
 const contact=(x:number,z:number,building=false):SurfaceSettlementContact39|null=>buildingPhaseHF1
  ?contactCacheHF1.get(x,z,building,sampleContact):sampleContact(x,z,building);
 const layer=new THREE.Group();layer.name='39.4 reconstructed settlements and roads (not observed)';site.add(layer);
 const resources:{dispose():void}[]=[],restore:(()=>void)[]=[];
 const beforeUrban=originalUrban?.visible;if(originalUrban){originalUrban.visible=false;restore.push(()=>{originalUrban.visible=beforeUrban!;});}
 site.updateWorldMatrix(true,false);surface.updateWorldMatrix(true,false);
 const bodyToSite=surfaceRelativeMatrix403(surface,site);
 const centre=new THREE.Vector3().setFromMatrixPosition(bodyToSite);
 const observer=new THREE.Vector3().setFromMatrixPosition(surfaceRelativeMatrix403(site,surface)).normalize();
 // The sphere geometry may use native radius with a scaled mesh. Use the
 // actual geometry radius rather than applying the scene radius twice.
 surface.geometry.computeBoundingSphere();const nativeRadius=surface.geometry.boundingSphere?.radius??radius;
 const bodyPoint=(d:THREE.Vector3)=>d.clone().multiplyScalar(nativeRadius).applyMatrix4(bodyToSite);
 const wet=(v:SurfaceSettlementContact39)=>v.water!==null&&v.water>v.ground+radius*1e-8;
 // Water is a building exclusion, never a reason to create a house on
 // stilts. Only the road renderer is authorized to cross the wet channel.
 const riverOnly395=(v:SurfaceSettlementContact39)=>v.riverWater395!=null&&v.riverWater395>v.ground+radius*1e-8;
 const blockedWater395=(v:SurfaceSettlementContact39)=>wet(v)||riverOnly395(v);
 const blockedBuilding395=(v:SurfaceSettlementContact39,margin=0)=>blockedWater395(v)||(v.riverBankClearance395??Infinity)<=margin;
 const windows:THREE.Matrix4[]=[],windowUp:THREE.Vector3[]=[],lampPoints:{position:THREE.Vector3;windowIndex?:number;up?:THREE.Vector3;tint?:THREE.Color}[]=[];
 const routeBindings:{gain:THREE.BufferAttribute;normals:Float32Array;enabled:ArrayLike<number>;secondary:boolean}[]=[];
 let buildingCount=0;
 const palette:THREE.Color[]=[];
 const buildingStyles:UrbanBuildingHF5['style'][]=[];
 const profile=resolveUrbanCivilizationProfileHF6(plan?.tier??styleHint?.tier,styleHint?.lineage);
 const colors=profilePaletteHF6(profile);
 const box=new THREE.BoxGeometry(1,1,1),hexPrism=new THREE.CylinderGeometry(.5,.5,1,6),octPrism=new THREE.CylinderGeometry(.34,.52,1,8),hive=new THREE.SphereGeometry(.5,10,8);
 const mainMat=new THREE.MeshStandardMaterial({color:colors.main,roughness:.72,metalness:profile.startsWith('VERY_')?.38:.22});
 const accentMat=new THREE.MeshStandardMaterial({color:colors.accent,roughness:.66,metalness:profile.startsWith('VERY_')?.44:.28});
 const portMat=new THREE.MeshStandardMaterial({color:colors.port,roughness:.78,metalness:profile.startsWith('VERY_')?.40:.26});
 const baseMat=new THREE.MeshStandardMaterial({color:colors.base,roughness:.96});
 const windowMat=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});
 resources.push(box,hexPrism,octPrism,hive,mainMat,accentMat,portMat,baseMat,windowMat);
 const colonyPoints=colonies.map(c=>new THREE.Vector3().setFromMatrixPosition(surfaceRelativeMatrix403(c,site)));
 const nearColony=(p:THREE.Vector3)=>colonyPoints.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<footprint*4);
 const visibleDirection=(d:THREE.Vector3)=>observer.dot(d)>HF6E_VISIBLE_DOT;
 const directionOf=(g:THREE.Group):UrbanDirectionHF5=>new THREE.Vector3().setFromMatrixPosition(surfaceRelativeMatrix403(g,surface)).normalize().toArray();
 const network=networkHF4g??buildUrbanNetworkHF5(plan,atlas,[...nativeSites.map(directionOf),...colonies.map(directionOf)]);
 const routes=urbanEffectiveMainRoadsHF6e(network);
 const secondaryRoutes=network.secondaryHF6h??secondaryRoadsHF6h(plan,atlas,network);
 type SurfaceRoadHF3=UrbanRoadHF5 & {readonly continuousAccessHF3?:boolean;readonly allowUndulationHF6?:boolean};
 const streets:SurfaceRoadHF3[]=[],approaches=new Map<string,UrbanApproachHF5[]>();
 const register=(road:UrbanRoadHF5)=>{for(const [a,b] of [[road.a,road.b],[road.b,road.a]] as const){const key=urbanDirectionKeyHF5(a),list=approaches.get(key)??[];list.push({direction:b,halfWidth:urbanRoadHalfWidthHF5(road.kind)});approaches.set(key,list);}};
 routes.forEach(register);
 const asDirection=(d:THREE.Vector3):UrbanDirectionHF5=>d.toArray();
 const buildingBuckets:{name:string;geometry:THREE.BufferGeometry;material:THREE.Material;matrices:THREE.Matrix4[]}[]=[
  {name:'HF6 humanoid/reptilian main volumes',geometry:box,material:mainMat,matrices:[]},
  {name:'HF6 civic/accent volumes',geometry:box,material:accentMat,matrices:[]},
  {name:'HF6 transport/spaceport structures',geometry:box,material:portMat,matrices:[]},
  {name:'HF6 spires',geometry:octPrism,material:accentMat,matrices:[]},
  {name:'HF6 hive domes',geometry:colors.lineage==='INSECTOID'?hive:hexPrism,material:accentMat,matrices:[]},
 ];
 // Only metropolitan cities use these templates. Shared geometry and a single
 // material, never one draw call or one facade raycaster per building.
 const metroVery=profile.startsWith('VERY_');
 const metroMaterials=new Map<boolean,THREE.MeshStandardMaterial>();
 function metroMaterial(r8:boolean):THREE.MeshStandardMaterial{
  const existing=metroMaterials.get(r8);if(existing)return existing;
  const material=new THREE.MeshStandardMaterial(r8?{color:0x727d90,vertexColors:true,metalness:.32,roughness:.38}:{color:colors.accent,vertexColors:true,metalness:.48,roughness:.48});
  material.onBeforeCompile=shader=>{
   shader.uniforms['uHfMetroCool']={value:new THREE.Color(colors.windows[0]!)};
   shader.uniforms['uHfMetroWarm']={value:new THREE.Color(colors.windows[1]!)};
   shader.vertexShader=patchMetroEmissionVertexHF6fR2(shader.vertexShader);
   shader.fragmentShader=(r8?patchMetroEmissionFragmentHF6fR8:patchMetroEmissionFragmentHF6fR2)(shader.fragmentShader,metroVery);
  };
  material.customProgramCacheKey=()=>`HF6f-${r8?'R8':'R7'} metropolitan emission ${metroVery?'VERY':'ADVANCED'}`;
  metroMaterials.set(r8,material);resources.push(material);return material;
 }
 const metros=new Map<string,{name:string;geometry:THREE.BufferGeometry;material:THREE.Material;matrices:THREE.Matrix4[];ups:THREE.Vector3[];seeds:number[];cities:number[];night?:THREE.InstancedBufferAttribute}>();
 function metroBucket(shape:MetroShapeHF6f,r8:boolean){
  const key=`${shape}/${r8}`;let bucket=metros.get(key);if(bucket)return bucket;
  const template=metroTemplateHF6f(shape,profile,r8),geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(template.positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(template.colors,3));
  geometry.setAttribute('hfMetroEmissionUV',new THREE.Float32BufferAttribute(template.emissionUV,3));geometry.computeVertexNormals();
  bucket={name:`HF6f-R1 metropolis ${shape}`,geometry,material:metroMaterial(r8),matrices:[],ups:[],seeds:[],cities:[]};metros.set(key,bucket);resources.push(geometry);return bucket;
 }
 let streetHazeCities=0;
 const metroPavements:NonNullable<ReturnType<typeof attachMetroPavementR8>>[]=[];
 const glowEntries:MetroGlowHF6fR7[]=[];
 const cityGlowEntries:MetroGlowHF6fR7[]=[];
 const extraGlowEntries:MetroGlowHF6fR7[]=[],extraCityGlowEntries:MetroGlowHF6fR7[]=[];
 let metroCity=0;
 const skyways:MetroSkywayR8[]=[];
 let currentCityGlow:{centres:THREE.Vector3[];night:(()=>number)[]}|null=null;
 const metroNightBindings:{gain:THREE.InstancedBufferAttribute;ups:readonly THREE.Vector3[]}[]=[];
 const metroFootprints=new Map<string,{x:number;z:number;r:number}[]>(),metroCell=radius*.0005;
 const metroKey=(x:number,z:number)=>`${x}/${z}`;
 function overlapsMetro(p:THREE.Vector3,r:number){
  if(!metroFootprints.size)return false;
  const x=Math.floor(p.x/metroCell),z=Math.floor(p.z/metroCell),span=Math.ceil((r+radius*.0004)/metroCell);
  for(let i=x-span;i<=x+span;i++)for(let j=z-span;j<=z+span;j++)for(const b of metroFootprints.get(metroKey(i,j))??[]){if(Math.hypot(p.x-b.x,p.z-b.z)<r+b.r)return true;}
  return false;
 }
 function registerMetro(p:THREE.Vector3,r:number){const k=metroKey(Math.floor(p.x/metroCell),Math.floor(p.z/metroCell)),a=metroFootprints.get(k)??[];a.push({x:p.x,z:p.z,r});metroFootprints.set(k,a);}
 // HF6g is confined to the existing non-metropolitan LOCAL/detail shells.
 // Each bucket is shared by all such buildings of the same style. No changes
 // to R8 geometry, micro-anchor realization or native/colonial infrastructure.
 const settlementBuckets=new Map<SettlementShapeHF6g,{name:string;geometry:THREE.BufferGeometry;material:THREE.MeshStandardMaterial;matrices:THREE.Matrix4[];ups:THREE.Vector3[];seeds:number[]}>();
 function settlementBucket(shape:SettlementShapeHF6g){
  const existing=settlementBuckets.get(shape);if(existing)return existing;
  const template=settlementTemplateHF6g(shape,profile),geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(template.positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(template.colors,3));
  geometry.setAttribute('hfSettlementUV',new THREE.Float32BufferAttribute(template.emissionUV,3));geometry.computeVertexNormals();
  const material=new THREE.MeshStandardMaterial({color:0x9aa9b9,vertexColors:true,metalness:metroVery?.33:.20,roughness:.48});
  material.onBeforeCompile=shader=>{
   shader.uniforms['uHfSettlementCool']={value:new THREE.Color(colors.windows[0]!)};
   shader.uniforms['uHfSettlementWarm']={value:new THREE.Color(colors.windows[1]!)};
   shader.uniforms['uHfSettlementAccent']={value:new THREE.Color(colors.lineage==='HUMANOID'?0x22dff5:colors.lineage==='REPTILIAN'?0xfba34c:0x52e6ab)};
   shader.uniforms['uHfSettlementAccent2']={value:new THREE.Color(colors.lineage==='HUMANOID'?0xa755ff:colors.lineage==='REPTILIAN'?0x36d5db:0xffc15e)};
   shader.vertexShader=patchSettlementVertexHF6g(shader.vertexShader);
   shader.fragmentShader=patchSettlementFragmentHF6g(shader.fragmentShader,shape,metroVery);
  };
  material.customProgramCacheKey=()=>`HF6g settlement ${shape} ${profile}`;
  const bucket={name:`HF6g settlement ${shape}`,geometry,material,matrices:[] as THREE.Matrix4[],ups:[] as THREE.Vector3[],seeds:[] as number[]};
  settlementBuckets.set(shape,bucket);resources.push(geometry,material);return bucket;
 }
 const foundations:THREE.Matrix4[]=[];
 const bucketIndex=(style:UrbanBuildingHF5['style'])=>style==='PORT'||style==='PLATFORM'?2:style==='SPIRE'?3:style==='HIVE'?4:style==='CIVIC'?1:0;
 const facadeSampler=createUrbanFacadeSamplerHF3();resources.push(facadeSampler);
 function facadeLights(geometry:THREE.BufferGeometry,frame:THREE.Matrix4,seed:number,style:UrbanBuildingHF5['style'],buildingProfile=profile):void{
  const buildingColors=profilePaletteHF6(buildingProfile);
  const panels=facadeSampler.sample(geometry,frame,radius,buildingColors.lineage,buildingProfile.startsWith('VERY_'),style==='PORT'||style==='PLATFORM');
  for(const [i,panel] of panels.entries()){
   const pos=new THREE.Vector3().setFromMatrixPosition(panel);
   const ground=contact(pos.x,pos.z);if(!ground||blockedWater395(ground)||pos.y<=ground.ground)continue;
   windows.push(panel);windowUp.push(pos.clone().sub(centre).normalize());
   const [cool,warm]=buildingColors.windows;palette.push(new THREE.Color(unit(seed,i)<.25?warm:cool));
   lampPoints.push({position:pos,windowIndex:windows.length-1});buildingStyles.push(style);
  }
 }
 function block(p:THREE.Vector3,w:number,h:number,d:number,seed:number,style:UrbanBuildingHF5['style'],yaw:number,micro=false,metroShape?:MetroShapeHF6f,r8=false,originalPad?:number,onMetroPlaced?:(base:THREE.Vector3,top:THREE.Vector3)=>void):boolean{
  const pad=originalPad??Math.hypot(w,d)*.5;
  if(nearColony(p)||overlapsMetro(p,pad))return false;
  const q=new THREE.Quaternion().setFromUnitVectors(UP,p.clone().sub(centre).normalize());
  q.multiply(new THREE.Quaternion().setFromAxisAngle(UP,yaw));
  // Test the footprint against the continuous bank, not only nine points
  // that could miss a narrow tributary entirely. No global anchor moves.
  const centreContact=contact(p.x,p.z,true);
  if(!centreContact||blockedBuilding395(centreContact,Math.hypot(w,d)*.5))return false;
  let hi=-Infinity,lo=Infinity;
  for(const a of [-.5,0,.5])for(const b of [-.5,0,.5]){
   const delta=new THREE.Vector3(a*w,0,b*d).applyQuaternion(q);
   const t=a===0&&b===0?centreContact:contact(p.x+delta.x,p.z+delta.z);if(!t||!Number.isFinite(t.ground)||t.water!==null&&!Number.isFinite(t.water)||blockedWater395(t))return false;
   hi=Math.max(hi,t.ground-delta.y);lo=Math.min(lo,t.ground-delta.y);
  }
  // HF4R2: never discard a dry, supported canonical building for relief.
  if(!Number.isFinite(hi)||!Number.isFinite(lo))return false;
  const origin=new THREE.Vector3(p.x,hi,p.z),up=UP.clone().applyQuaternion(q);
  const settlementShape=!micro&&!metroShape?settlementShapeHF6g(style,seed):null;
  const settlement=settlementShape?settlementBucket(settlementShape):null;
  const bucket=metroShape?metroBucket(metroShape,r8):settlement??buildingBuckets[bucketIndex(style)]!;
  const frame=new THREE.Matrix4().compose(origin.clone().addScaledVector(up,h/2),q,new THREE.Vector3(w,h,d));
  bucket.matrices.push(frame);
  if(metroShape){
   if(r8&&onMetroPlaced)onMetroPlaced(origin.clone(),origin.clone().addScaledVector(up,h));
   registerMetro(p,pad);const radial=p.clone().sub(centre).normalize();const metro=metroBucket(metroShape,r8),index=metro.ups.length,lightSeed=metroEmissionSeedHF6fR5(seed);
   metro.ups.push(radial);metro.seeds.push(lightSeed);metro.cities.push(metroCity);
   const night=()=>metro.night?.getX(index)??0;
   const role=metroRoleHF6fR7(lightSeed);
   if(role>=2&&glowEntries.length<HF6F_R7_GLOW_LIMIT){
    const top=origin.clone().addScaledVector(up,h*1.012),size=Math.max(w*.65,h*.15);
    glowEntries.push({centre:top,width:size*2.2,height:size*2.2,color:metroAccentColorHF6fR7(metroCity,lightSeed),strength:r8?(role===3?.95:.48):(role===3?.70:.33),haze:false,night});
   }
   if(r8&&role>=2&&extraGlowEntries.length<HF6F_R7_GLOW_LIMIT){
    const accent=metroAccentColorHF6fR7(metroCity,lightSeed);
    // Glow extends beyond the facade; opaque depth still masks its core.
    extraGlowEntries.push({centre:origin.clone().addScaledVector(up,h*.67),width:w*2.7,height:h*.88,color:accent,strength:role===3?.52:.22,haze:false,night});
   }
   if(currentCityGlow){currentCityGlow.centres.push(origin.clone().addScaledVector(up,h*.46));currentCityGlow.night.push(night);}
   // One representative emitter per building for the existing four local
   // point lights, instead of scanning every facade panel.
   lampPoints.push({position:origin.clone().addScaledVector(up,h*.28),up:radial,tint:role>=2?new THREE.Color().setRGB(...metroAccentColorHF6fR7(metroCity,lightSeed)):undefined});
  }
  if(hi-lo>radius*1e-8){
   // Cimentación vertical de sección rectangular, se entierra levemente.
   const depth=(hi-lo+radius*2e-8)/Math.max(.1,up.y);
   foundations.push(new THREE.Matrix4().compose(origin.clone().addScaledVector(up,-depth/2),q,new THREE.Vector3(w,depth,d)));
  }
  if(micro){
   // One small panel on a real face (or the top of a dome). No Raycaster,
   // new mesh, material or point light per site; all detailed lamps precede it.
   const dome=style==='HIVE';
   const pos=origin.clone().addScaledVector(up,dome?h+radius*2e-7:h*.62);
   if(!dome)pos.add(new THREE.Vector3(0,0,d*.5+radius*2e-7).applyQuaternion(q));
   windows.push(new THREE.Matrix4().compose(pos,q,dome
    ?new THREE.Vector3(w*.20,radius*4e-7,d*.20):new THREE.Vector3(w*.34,h*.25,radius*4e-7)));
   windowUp.push(pos.clone().sub(centre).normalize());
   palette.push(new THREE.Color(colors.windows[seed%colors.windows.length]!));buildingStyles.push(style);
  }else if(settlement){
   const radial=p.clone().sub(centre).normalize();
   settlement.ups.push(radial);settlement.seeds.push(settlementSeedHF6g(seed));
   // Reuse the existing maximum of four nearby fill lights. No per-window
   // raycasts or new PointLights for the restyled settlements.
   lampPoints.push({position:origin.clone().addScaledVector(up,h*.40),up:radial});
  }else if(!metroShape)facadeLights(bucket.geometry,frame,seed,style);
  buildingCount++;return true;
 }
 const occupiedHF6e=new Set<string>();
 let cityAnchorsHF6e:readonly SurfaceLightAnchor39[]=[];
 const detailRoadsHF6e:UrbanRoadHF5[]=[];
 function cluster(d:THREE.Vector3,seed:number,size:number,count:number):void{
  if(!visibleDirection(d))return;
  const direction=asDirection(d);let built=false;
  for(const [i,b] of urbanBuildingsHF5(direction,seed,size/radius,count,profile,approaches.get(urbanDirectionKeyHF5(direction))??[]).entries()){
   const pt=bodyPoint(new THREE.Vector3(...b.direction));
   if(block(pt,radius*b.width,size*b.heightFactor,radius*b.depth,seed^i,b.style,b.yaw)){
    built=true;streets.push({a:direction,b:b.access,kind:'STREET',continuousAccessHF3:b.style==='PORT'||b.style==='PLATFORM',allowUndulationHF6:true});
   }
  }
  if(built)occupiedHF6e.add(urbanDirectionKeyHF5(direction));
 }
 if(plan){
  // Build cities first; their actual pads may already cover some atlas
  // micro-sites. LOCAL and the 120 detailed subdistricts keep HF6e geometry.
  const visibleCities=plan.clusters.filter(c=>c.kind!=='LOCAL').map(c=>({c,d:new THREE.Vector3(...surfaceLightDirection39(c.latitudeRadians,c.longitudeRadians))})).filter(v=>visibleDirection(v.d));
  visibleCities.sort((a,b)=>observer.dot(b.d)-observer.dot(a.d)||a.c.seedUint32-b.c.seedUint32);
  const diagnostics:{id:string;kind:string;planned:number;built:number;near:boolean;r8:boolean}[]=[];
  const strongestCore=plan.clusters.reduce((m,c)=>c.kind==='CORE'?Math.max(m,c.brightness):m,0);
  let remainingMetroBudget=HF6F_METRO_PARCEL_BUDGET;
  const reserve=visibleCities.map(v=>v.c.kind==='CORE'?24:16);let reserved=reserve.reduce((sum,n)=>sum+n,0);
  for(const [cityIndex,{c,d}] of visibleCities.entries()){
   const direction=asDirection(d),incoming=approaches.get(urbanDirectionKeyHF5(direction))??[];
   // At most two full-detail cities per parcel. All other cities retain a
   // deterministic spatial subset, even with aerial zoom at maximum.
   const near=observer.dot(d)>Math.cos(.055)&&diagnostics.filter(v=>v.near).length<2;
   reserved-=reserve[cityIndex]!;
   const allowance=Math.max(0,Math.min(metroBudgetHF6f(c.kind,profile,near),remainingMetroBudget-reserved));
   const layout=metroLayoutHF6f(direction,c.seedUint32,c.kind,profile,incoming,near,allowance),built:MetroBuildingHF6f[]=[];
   remainingMetroBudget-=layout.buildings.length;
   const r8=metroEligibleR8(c,strongestCore);
   // Plan all blocks and their shared boundary streets before creating any
   // geometry. Only genuinely placed buildings authorize final pavement.
   const plannedFabric=r8?metroFabricR8(layout.buildings,layout.spacing):[];
   metroCity=metroCityPaletteHF6fR7(c.seedUint32);
   currentCityGlow=metroAtmosphereHF6fR7&&cityGlowEntries.length<HF6F_R7_HAZE_LIMIT?{centres:[],night:[]}:null;
   const endpoints:MetroSkywayEndpointR8[]=[];
   for(const original of layout.buildings){
    const b=r8?metroBuildingR8(original,layout.spacing,c.kind==='CORE'?.00505:.00355,metroVery):original;
    const pt=bodyPoint(new THREE.Vector3(...b.direction));
    if(block(pt,radius*b.width,radius*b.height,radius*b.depth,c.seedUint32^b.id,b.style,b.yaw,false,b.shape,r8,r8?radius*Math.hypot(original.width,original.depth)*.5:undefined,
     r8&&metroVery&&near?(base,top)=>endpoints.push({building:b,base,top}):undefined))built.push(b);
   }
   if(currentCityGlow&&currentCityGlow.centres.length>=12){
    const sample=currentCityGlow,mid=new THREE.Vector3();sample.centres.forEach(p=>mid.add(p));mid.multiplyScalar(1/sample.centres.length);
    let spread=0;sample.centres.forEach(p=>{spread=Math.max(spread,p.distanceTo(mid));});
    const cityTint=HF6F_R7_PALETTES[metroCity===1?1:metroCity===2?2:0][1];
    cityGlowEntries.push({centre:mid,width:Math.max(radius*.0003,spread*2.9),height:Math.max(radius*.00018,spread*.85),color:cityTint,strength:r8?.24:.10,haze:true,
     night:()=>sample.night.reduce((total,f)=>total+f(),0)/sample.night.length});
    if(r8&&extraCityGlowEntries.length<HF6F_R7_HAZE_LIMIT){
     const p=bodyPoint(d),ground=contact(p.x,p.z);
     if(ground&&!wet(ground)){p.y=ground.ground+spread*.12;
      extraCityGlowEntries.push({centre:p,width:Math.max(radius*.0003,spread*2.5),height:Math.max(radius*.00015,spread*.38),color:[1,.11,.015],strength:.32,haze:true,
       night:()=>sample.night.reduce((total,f)=>total+f(),0)/sample.night.length});}
    }
   }
   currentCityGlow=null;
   if(built.length){occupiedHF6e.add(urbanDirectionKeyHF5(direction));
    if(r8){
     const pavement=attachMetroPavementR8(layer,layout,built,radius,
      direction=>bodyPoint(new THREE.Vector3(...direction)),(x,z,bridge)=>colonyPoints.some(c=>Math.hypot(c.x-x,c.z-z)<footprint*4)?null:contact(x,z,bridge),
      direction=>bodyPoint(new THREE.Vector3(...direction)).sub(centre).normalize(),plannedFabric,near,roadClearance,metroAtmosphereHF6fR7&&streetHazeCities<METRO_R8_HAZE_CITY_LIMIT);
     if(pavement){metroPavements.push(pavement);resources.push(pavement);if(pavement.hasStreetHaze)streetHazeCities++;}
     if(metroVery&&near&&skyways.length<METRO_R8_SKYWAY_BUDGET)skyways.push(...metroSkywaysR8(endpoints,layout.spacing,radius,centre,contact,Math.min(12,METRO_R8_SKYWAY_BUDGET-skyways.length)));
    }else{
    const localMetroRoads=metroStreetsHF6f(layout,built);
    for(const road of localMetroRoads){
     // A pre-existing main road already covers this boulevard: don't add
     // coplanar pavement or duplicate its lighting.
     if(!incoming.some(a=>Math.abs(urbanAngleHF5(road.b,a.direction)-Math.abs(urbanAngleHF5(direction,road.b)-urbanAngleHF5(direction,a.direction)))<1e-7))streets.push(road);
    }
    // The port gets a short access only if its actual building was placed.
    const port=built.find(b=>b.style==='PORT');
    if(port){const alongX=Math.abs(port.y)<=Math.abs(port.x),offset=alongX?port.y:port.x;
     const stop=Math.abs(offset)-Math.hypot(port.width,port.depth)*.5-urbanRoadHalfWidthHF5('STREET');
     if(stop>1e-7){const a=alongX?layout.at(port.x,0):layout.at(0,port.y),b=alongX?layout.at(port.x,Math.sign(offset)*stop):layout.at(Math.sign(offset)*stop,port.y);
      const onRoute=(end:UrbanDirectionHF5)=>urbanAngleHF5(direction,a)+urbanAngleHF5(a,end)<=urbanAngleHF5(direction,end)+1e-8;
      if(localMetroRoads.some(r=>onRoute(r.b))||incoming.some(r=>onRoute(r.direction)))streets.push({a,b,kind:'STREET',continuousAccessHF3:true});}
    }
    }
   }
   diagnostics.push({id:c.id,kind:c.kind,planned:layout.buildings.length,built:built.length,near,r8});
  }
  layer.userData['hf6fMetroCoverage']=diagnostics;
  for(const c of plan.clusters)if(c.kind==='LOCAL')cluster(new THREE.Vector3(...surfaceLightDirection39(c.latitudeRadians,c.longitudeRadians)),c.seedUint32,radius*.00055,5);
  if(atlas){
   cityAnchorsHF6e=urbanCityAnchorsHF6e(plan,atlas);
   const near:{d:THREE.Vector3;seed:number;distance:number;parent:string}[]=[],parents=new Map<string,SurfaceLightAnchor39>();
   for(const a of cityAnchorsHF6e){
    const d=new THREE.Vector3(...surfaceLightDirection39(a.latitude,a.longitude));
    if(observer.dot(d)<Math.cos(.045))continue;
    parents.set(a.id,a);
    for(const detail of urbanDetailsHF5(a,atlas.width,atlas.height)){
     const n=new THREE.Vector3(...surfaceLightDirection39(detail.latitude,detail.longitude)),dist=observer.angleTo(n);
     if(dist<.026)near.push({d:n,seed:detail.seed,distance:dist,parent:a.id});
    }
   }
   near.sort((a,b)=>a.distance-b.distance||a.seed-b.seed);
   const usedParents=new Set<string>();
   const selected=near.slice(0,HF6E_DETAIL_LIMIT);
   for(const a of selected)usedParents.add(a.parent);
   for(const id of usedParents){const a=parents.get(id);if(a){const localRoads=urbanDetailRoadsHF5(a,atlas.width,atlas.height);detailRoadsHF6e.push(...localRoads);localRoads.forEach(register);}}
   for(const a of selected)cluster(a.d,a.seed,radius*.000055,3);
  }
 }
 // Retain original native VIDA architecture, adapting each part in its
 // original frame; confirmed colonial sites remain under COLSURF/AQUA support.
 for(const native of nativeSites){
  const saved=native.visible;restore.push(()=>{native.visible=saved;});
  const d=surface.worldToLocal(native.getWorldPosition(new THREE.Vector3())).normalize();
  if(!visibleDirection(d)){native.visible=false;continue;}
  native.updateWorldMatrix(true,true);
  const invSite=site.matrixWorld.clone().invert();
  const toActive=invSite.clone().multiply(native.matrixWorld);
  const origin=new THREE.Vector3().setFromMatrixPosition(toActive);
  const base=contact(origin.x,origin.z);
  if(!base||(wet(base)&&!riverOnly395(base))){native.visible=false;continue;}
  // HF6c: the old orbital visibility gain belongs only to the orbital LOD.
  // Scale this native assembly as a whole; preserve its deck/pillar ratios,
  // morphology, anchor and all genuine COLVIS colonies.
  const sizing=nativeSurfaceScaleHF6c(native,surface);
  const previous=native.position.clone(),previousScale=native.scale.clone();
  restore.push(()=>{native.position.copy(previous);native.scale.copy(previousScale);native.updateWorldMatrix(true,true);});
  if(sizing)native.scale.multiplyScalar(sizing.factor);
  const world=site.localToWorld(new THREE.Vector3(origin.x,base.ground,origin.z));
  native.position.copy(native.parent!.worldToLocal(world));native.updateWorldMatrix(true,true);
  const nativeToActive=invSite.clone().multiply(native.matrixWorld);
  const localScale=new THREE.Vector3().setFromMatrixScale(nativeToActive);
  // nativeBounds are in the UNSCALED native frame. Convert local heights
  // and road margins exactly once before comparing with the active frame.
  const liftScale=Math.max(0,nativeToActive.elements[5]!);
  const horizontalScale=Math.max(localScale.x,localScale.z);
  const nativeBuildingBounds:THREE.Box3[]=[];
  native.traverse(o=>{
   if(!(o instanceof THREE.Mesh))return;
   o.geometry.computeBoundingBox();const bound=o.geometry.boundingBox;if(!bound)return;
   const frame=invSite.clone().multiply(o.matrixWorld),inverse=frame.clone().invert();
   const nframe=native.matrixWorld.clone().invert().multiply(o.matrixWorld);
   const count=o instanceof THREE.InstancedMesh?o.count:1;
   for(let i=0;i<count;i++){
    const m=new THREE.Matrix4();if(o instanceof THREE.InstancedMesh)o.getMatrixAt(i,m);
    const bounds=bound.clone().applyMatrix4(frame.clone().multiply(m));
    const nativeBounds=bound.clone().applyMatrix4(nframe.clone().multiply(m));
    const mid=bounds.getCenter(new THREE.Vector3()),midContact=contact(mid.x,mid.z,true);
    let hi=-Infinity,lo=Infinity,valid=!!midContact&&!blockedBuilding395(midContact,Math.hypot(bounds.max.x-bounds.min.x,bounds.max.z-bounds.min.z)*.5);
    for(const x of [bounds.min.x,(bounds.min.x+bounds.max.x)/2,bounds.max.x])for(const z of [bounds.min.z,(bounds.min.z+bounds.max.z)/2,bounds.max.z]){
     const t=contact(x,z);if(!t||blockedWater395(t)){valid=false;break;}hi=Math.max(hi,t.ground);lo=Math.min(lo,t.ground);
    }
    if(!valid){if(o instanceof THREE.InstancedMesh){o.setMatrixAt(i,new THREE.Matrix4().makeScale(0,0,0));restore.push(()=>{o.setMatrixAt(i,m);o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();});o.instanceMatrix.needsUpdate=true;}else{const visible=o.visible;o.visible=false;restore.push(()=>{o.visible=visible;});}continue;}
    const lift=Math.max(0,nativeBounds.min.y)*liftScale;
    if(o instanceof THREE.InstancedMesh&&lift<radius*.0001)nativeBuildingBounds.push(nativeBounds);
    const dy=hi+lift-bounds.min.y;
    if(o instanceof THREE.InstancedMesh){
     const p=new THREE.Vector3().setFromMatrixPosition(m).applyMatrix4(frame);p.y+=dy;p.applyMatrix4(inverse);o.setMatrixAt(i,m.clone().setPosition(p));o.instanceMatrix.needsUpdate=true;
     restore.push(()=>{o.setMatrixAt(i,m);o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();});
    }else{
     const old=o.position.clone(),p=site.worldToLocal(o.getWorldPosition(new THREE.Vector3()));p.y+=dy;o.position.copy(o.parent!.worldToLocal(site.localToWorld(p)));restore.push(()=>{o.position.copy(old);});
    }
    if(lift<radius*.0001&&hi-lo>radius*1e-8)foundations.push(new THREE.Matrix4().compose(new THREE.Vector3((bounds.min.x+bounds.max.x)/2,(lo+hi)/2,(bounds.min.z+bounds.max.z)/2),new THREE.Quaternion(),new THREE.Vector3(bounds.max.x-bounds.min.x,hi-lo+radius*2e-8,bounds.max.z-bounds.min.z)));
    if((native.userData['nativeTierHF3']??styleHint?.tier)!=='PRIMITIVE'){
     const finalFrame=frame.clone().multiply(m);finalFrame.elements[13]!+=dy;
     facadeLights(o.geometry,finalFrame,i+Math.round(Math.abs(bounds.min.x)*1e7),'SPIRE',resolveUrbanCivilizationProfileHF6(String(native.userData['nativeTierHF3']??styleHint?.tier??(profile.startsWith('VERY_')?'VERY_ADVANCED':'ADVANCED')),String(native.userData['nativeLineageHF3']??styleHint?.lineage??colors.lineage)));
    }
    buildingCount++;
   }
   if(o instanceof THREE.InstancedMesh)o.computeBoundingSphere();
  });
  // Native architecture is frozen: derive access paths from its real module
  // footprints instead of replacing its buildings or inventing new centres.
  if(nativeBuildingBounds.length>1&&horizontalScale>0){
   const extent=Math.max(...nativeBuildingBounds.map(b=>Math.hypot(Math.max(Math.abs(b.min.x),Math.abs(b.max.x)),Math.max(Math.abs(b.min.z),Math.abs(b.max.z)))));
   const ring=extent+radius*.000045/horizontalScale;
   const at=(a:number,r:number):UrbanDirectionHF5=>surface.worldToLocal(native.localToWorld(new THREE.Vector3(Math.cos(a)*r,0,Math.sin(a)*r))).normalize().toArray();
   const angles=Array.from({length:32},(_,i)=>i*Math.PI*2/32);
   for(const b of nativeBuildingBounds){const c=b.getCenter(new THREE.Vector3()),a=(Math.atan2(c.z,c.x)+Math.PI*2)%(Math.PI*2),r=Math.hypot(c.x,c.z)+Math.hypot(b.max.x-b.min.x,b.max.z-b.min.z)/2+radius*.000013/horizontalScale;
    if(r<ring){angles.push(a);streets.push({a:at(a,r),b:at(a,ring),kind:'STREET'});}
   }
   const ringPoints=Array.from(new Set(angles)).sort((a,b)=>a-b).map(a=>at(a,ring));
   for(let i=0;i<ringPoints.length;i++)streets.push({a:ringPoints[i]!,b:ringPoints[(i+1)%ringPoints.length]!,kind:'STREET'});
  }
 }
 // One cheap module per uncovered canonical luminous point in the actual cap.
 // No new flattening: rejected water/unsupported sites leave natural relief.
 let microCandidatesHF6e=0,microBuiltHF6e=0,microCoveredHF6e=0;
 if(plan&&atlas)for(const anchor of urbanMicroAnchorsHF6e(plan,atlas,asDirection(observer),cityAnchorsHF6e)){
  microCandidatesHF6e++;
  const direction=surfaceLightDirection39(anchor.latitude,anchor.longitude),d=new THREE.Vector3(...direction),key=urbanDirectionKeyHF5(direction);
  if(occupiedHF6e.has(key)||nearColony(bodyPoint(d))||overlapsMetro(bodyPoint(d),0)){microCoveredHF6e++;occupiedHF6e.add(key);continue;}
  const m=urbanMicroMetricsHF6e(anchor,profile);
  // If a real main road ends here, put the module next to its junction,
  // not across the approved carriageway. Still inside the same atlas cell.
  const incoming=approaches.get(key)?.[0];
  if(incoming){const side=new THREE.Vector3().crossVectors(d,new THREE.Vector3(...incoming.direction));
   if(side.lengthSq()>1e-16)d.addScaledVector(side.normalize(),incoming.halfWidth+m.width*.8).normalize();}
  if(block(bodyPoint(d),radius*m.width,radius*m.height,radius*m.depth,anchor.seed,m.style,m.yaw,true)){
   microBuiltHF6e++;occupiedHF6e.add(key);
  }
 }
 const occupiedRoadsHF6e=urbanOccupiedDetailRoadsHF6e(detailRoadsHF6e,occupiedHF6e);
 streets.push(...occupiedRoadsHF6e);
 layer.userData['hf6eMicroCoverage']={candidates:microCandidatesHF6e,built:microBuiltHF6e,covered:microCoveredHF6e,
  rejected:microCandidatesHF6e-microBuiltHF6e-microCoveredHF6e,detailRoads:occupiedRoadsHF6e.length,discardedDetailRoads:detailRoadsHF6e.length-occupiedRoadsHF6e.length};
 // The same body-fixed route graph is used by the relief mask. Render only
 // supported visible portions, with narrow local streets and bridges at wet
 // crossings; a missing terrain contact is never replaced by a floating road.
 const roadPositions:number[]=[],streetPositions:number[]=[],accessPositions:number[]=[],bridgePositions:number[]=[],bridgePiers:THREE.Matrix4[]=[];
 type RoadRow={points:THREE.Vector3[];wet:boolean;river:boolean;bridgeR11:boolean;bankDistance:number;waterBankDistance:number;ground:number;waterFloor:number;groundFloor:number;centre:THREE.Vector3};
 const riverEdges395:{a:THREE.Vector3;b:THREE.Vector3;thickness:number;secondary:boolean}[]=[];
 const riverAbutmentsR10:{row:RoadRow;width:number;secondary:boolean}[]=[];
 const bridgeEmission:number[]=[],secondaryPositions:number[]=[],secondaryBridgePositions:number[]=[],secondaryBridgePiers:THREE.Matrix4[]=[];
 const observerDirection=asDirection(observer);
 type RoadMesh403={positions:Float64Array;indices:Uint16Array|Uint32Array|null;enabled:Uint8Array|null;inputVertices:number;name:string;hex:number;emissionScale:number};
 type RoadSnapshot403={meshes:RoadMesh403[];piers:Float64Array[];secondaryPiers:Float64Array[];abutments:Float64Array[];
  coverage:{mainRoutes:number;requestedMainAngle:number;coveredMainAngle:number;maxRoadLift:number;coverage:number};
  diagnostics:{main:number;secondary:number;street:number;partial:number};secondaryCoverage:{routes:number;dryVertices:number;bridgeVertices:number}};
 const roadInput403=reuse403?{key:JSON.stringify([reuse403.key,radius,footprint,nativeRadius,bodyToSite.elements,observerDirection,!!roadClearance,
  [routes,streets,secondaryRoutes].map(list=>list.map(r=>[r.a,r.b,r.kind,(r as SurfaceRoadHF3).continuousAccessHF3??false,(r as SurfaceRoadHF3).allowUndulationHF6??false]))]),guards:reuse403.guards}:undefined;
 const roadStarted403=performance.now();
 const roadCached403=roadInput403?readSurfaceStatic403<RoadSnapshot403>(roadInput403):undefined;
 const roadCacheLookupMs403=performance.now()-roadStarted403;
 let roadClearanceQueries403=0;
 const capturedRoadMeshes403:RoadMesh403[]=[];
 let capturedAbutments403:Float64Array[]=[];
 let captureBudget403=roadInput403&&!roadCached403?surfaceStaticBudget403(roadInput403):0;
 let capture403=captureBudget403>0;
 const reserveCapture403=(bytes:number)=>{if(!capture403)return false;if(bytes>captureBudget403){capture403=false;capturedRoadMeshes403.length=0;capturedAbutments403=[];return false;}captureBudget403-=bytes;return true;};
 const matrixCopy403=(m:THREE.Matrix4)=>Float64Array.from(m.elements);
 const restoredMatrix403=(m:Float64Array)=>new THREE.Matrix4().fromArray(Array.from(m));

 let requestedMainAngle=0,coveredMainAngle=0,mainRoutes=0,maxRoadLift=0;
 const riverBridgeDiagnosticsR11={main:0,secondary:0,street:0,partial:0};
 // A corrected vertex is shared by every adjoining pavement triangle. The
 // greatest required lift wins, preserving continuity along the whole route.
 const roadCorrections=new Map<string,number>(),secondaryCorrections=new Map<string,number>();
 const vertexKey=(x:number,y:number,z:number)=>`${Math.fround(x)}/${Math.fround(y)}/${Math.fround(z)}`;
 // The actual ground is engineered by HF7 before this binding is built.
 // Do not impose another longitudinal profile on the finished terrain:
 // a second smoothing pass followed by clearance lifts creates saw teeth.
 // Keep the cross-section level on dry road rows, not their old rough bed.
 const seatRoadRowsHF7=(rows:readonly RoadRow[]):void=>{
  for(const row of rows){const target=row.groundFloor+radius*3e-6;
   for(const point of row.points)point.y=target;
  }
 };
 function renderRoad(road:SurfaceRoadHF3):void{
  const secondary=road.kind==='LOCAL';
  const angle=urbanAngleHF5(road.a,road.b);if(angle<1e-9)return;
  const visibleArcs=urbanVisibleArcsHF5(road.a,road.b,observerDirection);if(!visibleArcs.length)return;
  if(secondary){
   // Only reject an endpoint if the active surface can actually sample it.
   for(const endpoint of [road.a,road.b])if(observer.dot(new THREE.Vector3(...endpoint))>HF6E_VISIBLE_DOT){
    const p=bodyPoint(new THREE.Vector3(...endpoint)),c=contact(p.x,p.z);
    if(c&&wet(c)&&!riverOnly395(c))return;
   }
  }
  const corrections=secondary?secondaryCorrections:roadCorrections;
  const continuous=road.kind!=='STREET'||road.continuousAccessHF3===true;
  const main=road.kind==='MAIN';if(main){mainRoutes++;for(const [lo,hi] of visibleArcs)requestedMainAngle+=angle*(hi-lo);}
  const width=radius*urbanRoadHalfWidthHF5(road.kind);
  const path=(t:number)=>bodyPoint(new THREE.Vector3(...urbanArcHF5(road.a,road.b,t)));
  // The shared exact construction cache replaces the old per-route cache.
  const roadContact=(x:number,z:number,bank=false)=>contact(x,z,bank);
  let lastPier:THREE.Vector3|null=null;
  const rowAt=(t:number):RoadRow|null=>{
   const d=new THREE.Vector3(...urbanArcHF5(road.a,road.b,t));if(observer.dot(d)<.78-1e-10)return null;
   const p=bodyPoint(d),epsilon=Math.min(.01,.00001/angle),tangent=path(Math.min(1,t+epsilon)).sub(path(Math.max(0,t-epsilon)));tangent.y=0;
   if(tangent.lengthSq()<1e-22)return null;
   const side=new THREE.Vector3(-tangent.z,0,tangent.x).normalize().multiplyScalar(width),row:THREE.Vector3[]=[],contacts:SurfaceSettlementContact39[]=[];
   for(const k of [-1,0,1]){const v=p.clone().addScaledVector(side,k),c=roadContact(v.x,v.z,k===0);if(!c||!Number.isFinite(c.ground)||c.water!==null&&!Number.isFinite(c.water))return null;row.push(v);contacts.push(c);}
   const crossing=contacts.some(wet)||contacts.some(riverOnly395),lift=radius*3e-6;
   if(crossing){const deck=Math.max(...contacts.map(c=>Math.max(c.ground,c.water??c.ground,c.riverWater395??c.ground)))+Math.max(lift,width*.15);for(const v of row)v.y=deck;}
   else row.forEach((v,i)=>{v.y=contacts[i]!.ground+lift;});
   return {points:row,wet:crossing,river:contacts.some(riverOnly395),bridgeR11:false,
    bankDistance:contacts[1]!.riverBridgeClearanceR11??contacts[1]!.riverBankClearance395??Infinity,
    waterBankDistance:contacts[1]!.riverBankClearance395??contacts[1]!.riverBridgeClearanceR11??Infinity,
    ground:contacts[1]!.ground,waterFloor:Math.max(...contacts.map(c=>Math.max(c.water??-Infinity,c.riverWater395??-Infinity))),
    groundFloor:Math.max(...contacts.map(c=>c.ground)),centre:row[1]!};
  };
  const pier=(a:RoadRow)=>{
   if(!a.wet&&!a.bridgeR11||a.river)return;
   const depth=a.centre.y-a.ground;if(depth<radius*1e-8)return;
   if(lastPier&&lastPier.distanceTo(a.centre)<width*16)return;lastPier=a.centre.clone();
   (secondary?secondaryBridgePiers:bridgePiers).push(new THREE.Matrix4().compose(new THREE.Vector3(a.centre.x,a.ground+depth/2,a.centre.z),new THREE.Quaternion(),new THREE.Vector3(width*.65,depth,width*.65)));
  };
  const emit=(a:RoadRow,b:RoadRow,length:number)=>{
   if(main)coveredMainAngle+=length*angle;
   const bridge=a.wet||b.wet||a.bridgeR11&&b.bridgeR11;
   const target=secondary?(bridge?secondaryBridgePositions:secondaryPositions):bridge?bridgePositions:road.continuousAccessHF3?accessPositions:road.kind==='STREET'?streetPositions:roadPositions;
   const midpointCacheHF1:{u:THREE.Vector3;v:THREE.Vector3;m:THREE.Vector3}[]=[];
   const supported=(u:THREE.Vector3,v:THREE.Vector3):THREE.Vector3=>{
    const old=midpointCacheHF1.find(e=>(e.u===u&&e.v===v)||(e.u===v&&e.v===u));if(old)return old.m;
    const m=u.clone().lerp(v,.5),c=roadContact(m.x,m.z);
    if(c)m.y=Math.max(m.y,c.ground+radius*3e-6,(c.water??-Infinity)+radius*3e-6);
    midpointCacheHF1.push({u,v,m});return m;
   };
   for(let j=0;j<2;j++)for(const triangle of [[a.points[j]!,b.points[j]!,a.points[j+1]!],[a.points[j+1]!,b.points[j]!,b.points[j+1]!]]){
    const [u,v,w]=triangle as [THREE.Vector3,THREE.Vector3,THREE.Vector3];
    const uv=supported(u,v),vw=supported(v,w),wu=supported(w,u);
    // Edge midpoints are shared with adjacent triangles. There is only one
    // pavement mesh; no second coplanar emission layer can fight its depth.
    for(const tri of [[u,uv,wu],[uv,v,vw],[wu,vw,w],[uv,vw,wu]]){
     if(roadClearance&&continuous){
      roadClearanceQueries403++;const lift=roadClearance(tri[0]!,tri[1]!,tri[2]!);
      if(Number.isFinite(lift)&&lift>0){const correction=lift+radius*3e-7;if(!secondary)maxRoadLift=Math.max(maxRoadLift,correction);
       for(const point of tri){const key=vertexKey(point.x,point.y,point.z);corrections.set(key,Math.max(corrections.get(key)??0,correction));}
      }
     }
     for(const point of tri)target.push(point.x,point.y,point.z);
    }
   }
   if(bridge&&!secondary)for(let i=0;i<48;i++)bridgeEmission.push(continuous||a.river||b.river||a.bridgeR11&&b.bridgeR11?1:0);
   if(bridge){pier(a);pier(b);}
   if(a.bridgeR11&&b.bridgeR11||a.river||b.river){
    const thickness=Math.max(radius*1e-7,Math.min(width*.35,radius*3e-6));
    for(const k of [0,2]){
     const mid=supported(a.points[k]!,b.points[k]!);
     riverEdges395.push({a:a.points[k]!.clone(),b:mid.clone(),thickness,secondary},{a:mid.clone(),b:b.points[k]!.clone(),thickness,secondary});
    }
   }
  };
  const segments:{a:RoadRow;b:RoadRow;length:number}[]=[];
  const queue=(a:RoadRow,b:RoadRow,length:number)=>segments.push({a,b,length});
  const span=(t0:number,t1:number,a:RoadRow|null,b:RoadRow|null,depth:number,extra=3):void=>{
   const tm=(t0+t1)/2,m=rowAt(tm);if(!a&&!b&&!m)return;
   const nearThinRiver=!!(a&&b&&m&&!a.wet&&!b.wet&&!m.wet&&Math.min(a.waterBankDistance,b.waterBankDistance,m.waterBankDistance)<Math.hypot(a.centre.x-b.centre.x,a.centre.z-b.centre.z)*.65+width);
   if(a&&b&&m&&!nearThinRiver&&a.wet===b.wet&&a.wet===m.wet&&a.river===b.river&&a.river===m.river&&m.points.every((v,j)=>Math.abs(v.y-(a.points[j]!.y+b.points[j]!.y)/2)<radius*5e-7)){queue(a,b,t1-t0);return;}
   if(depth<=0){
    if(nearThinRiver&&extra>0){span(t0,tm,a,m,0,extra-1);span(tm,t1,m,b,0,extra-1);return;}
    if(a&&m)queue(a,m,tm-t0);if(m&&b)queue(m,b,t1-tm);return;}
   span(t0,tm,a,m,depth-1,extra);span(tm,t1,m,b,depth-1,extra);
  };
  // Finer sampling in the high-detail local terrain, coarser traversal on
  // distant native geometry. The midpoint test still refines uneven spans.
  const step=road.kind==='STREET'?.00009:road.kind==='MAIN'?.00035:.00075;
  for(const [lo,hi] of visibleArcs){const steps=Math.max(1,Math.ceil(angle*(hi-lo)/step));let previous=rowAt(lo),previousT=lo;
   for(let n=1;n<=steps;n++){const t=lo+(hi-lo)*n/steps,next=rowAt(t);span(previousT,t,previous,next,4);previous=next;previousT=t;}

  }
  // A complete span includes the incised banks. R10 anchored only the
  // first dry rows next to the water, which were still at riverbed height.
  const inValley=(r:RoadRow)=>r.river||r.bankDistance<=width;
  const candidate=(s:{a:RoadRow;b:RoadRow})=>inValley(s.a)||inValley(s.b);
  for(let i=0;i<segments.length;){
   if(!candidate(segments[i]!)){i++;continue;}
   let j=i+1;while(j<segments.length&&segments[j-1]!.b===segments[j]!.a&&candidate(segments[j]!))j++;
   const rows=[segments[i]!.a,...segments.slice(i,j).map(s=>s.b)];
   if(!rows.some(r=>r.river)){i=j;continue;}
   const first=rows[0]!,last=rows[rows.length-1]!,start=first.centre.clone(),end=last.centre.clone();
   if(first.wet||last.wet)riverBridgeDiagnosticsR11.partial++;
   else if(secondary)riverBridgeDiagnosticsR11.secondary++;else if(main)riverBridgeDiagnosticsR11.main++;else riverBridgeDiagnosticsR11.street++;
   const dx=end.x-start.x,dz=end.z-start.z,den=dx*dx+dz*dz;
   const gap=Math.max(radius*4e-6,width*.3);
   // The entire deck, including its underside, clears every sampled water row.
   const floor=Math.max(...rows.map(r=>r.waterFloor))+gap;
   for(const r of rows){
    const t=den>0?((r.centre.x-start.x)*dx+(r.centre.z-start.z)*dz)/den:.5;
    const deck=riverBridgeDeckR11(start.y,end.y,t,floor,r.groundFloor+radius*3e-6);
    r.bridgeR11=true;for(const v of r.points)v.y=deck;
   }
   if(!first.wet)riverAbutmentsR10.push({row:first,width,secondary});
   if(!last.wet)riverAbutmentsR10.push({row:last,width,secondary});
   i=j;
  }
  if(!road.allowUndulationHF6&&segments.length){
   for(let i=0;i<segments.length;){
    const start=segments[i]!;
    if(start.a.bridgeR11||start.b.bridgeR11||start.a.wet||start.b.wet||start.a.river||start.b.river){i++;continue;}
    let j=i+1;
    while(j<segments.length&&segments[j-1]!.b===segments[j]!.a&&!segments[j]!.a.bridgeR11&&!segments[j]!.b.bridgeR11&&!segments[j]!.a.wet&&!segments[j]!.b.wet&&!segments[j]!.a.river&&!segments[j]!.b.river)j++;
    const run=[segments[i]!.a,...segments.slice(i,j).map(s=>s.b)];
    seatRoadRowsHF7(run);
    i=j;
   }
  }
  for(const segment of segments)emit(segment.a,segment.b,segment.length);
 }
 if(!roadCached403){
  for(const route of routes)renderRoad(route);
  for(const street of streets)renderRoad(street);
  for(const route of secondaryRoutes)renderRoad(route);
  const applyCorrections=(map:Map<string,number>,arrays:readonly number[][])=>{if(map.size)for(const positions of arrays)for(let i=0;i<positions.length;i+=3){const key=vertexKey(positions[i]!,positions[i+1]!,positions[i+2]!);positions[i+1]!+=map.get(key)??0;}};
  applyCorrections(roadCorrections,[roadPositions,streetPositions,accessPositions,bridgePositions]);
  applyCorrections(secondaryCorrections,[secondaryPositions,secondaryBridgePositions]);
 }
 const roadBuildMs403=performance.now()-roadStarted403-roadCacheLookupMs403;
 const coverage403=roadCached403?.coverage??{mainRoutes,requestedMainAngle,coveredMainAngle,maxRoadLift,coverage:requestedMainAngle>0?Math.min(1,coveredMainAngle/requestedMainAngle):1};
 layer.userData['hf3RoadCoverage']={...coverage403};
 function instances(geometry:THREE.BufferGeometry,matrices:readonly THREE.Matrix4[],material:THREE.Material,name?:string):THREE.InstancedMesh|null{
  if(!matrices.length)return null;const m=new THREE.InstancedMesh(geometry,material,matrices.length);matrices.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();if(name)m.name=name;layer.add(m);resources.push(m);return m;
 }
 for(const bucket of buildingBuckets)instances(bucket.geometry,bucket.matrices,bucket.material,bucket.name);
 for(const bucket of metros.values()){
  if(!bucket.matrices.length)continue;
  const gain=new THREE.InstancedBufferAttribute(new Float32Array(bucket.matrices.length),1);
  gain.setUsage(THREE.DynamicDrawUsage);bucket.geometry.setAttribute('hfMetroNight',gain);
  bucket.geometry.setAttribute('hfMetroSeed',new THREE.InstancedBufferAttribute(new Float32Array(bucket.seeds),1));
  bucket.geometry.setAttribute('hfMetroCity',new THREE.InstancedBufferAttribute(new Float32Array(bucket.cities),1));bucket.night=gain;
  instances(bucket.geometry,bucket.matrices,bucket.material,bucket.name);
  metroNightBindings.push({gain,ups:bucket.ups});
 }
 for(const bucket of settlementBuckets.values()){
  const gain=new THREE.InstancedBufferAttribute(new Float32Array(bucket.matrices.length),1);
  gain.setUsage(THREE.DynamicDrawUsage);bucket.geometry.setAttribute('hfSettlementNight',gain);
  bucket.geometry.setAttribute('hfSettlementSeed',new THREE.InstancedBufferAttribute(new Float32Array(bucket.seeds),1));
  instances(bucket.geometry,bucket.matrices,bucket.material,bucket.name);
  metroNightBindings.push({gain,ups:bucket.ups});
 }
 const metroSkyways=attachMetroSkywaysR8(layer,skyways);if(metroSkyways)resources.push(metroSkyways);
 const metroGlow=attachMetroGlowHF6fR7(layer,[...glowEntries,...extraGlowEntries,...cityGlowEntries,...extraCityGlowEntries]);if(metroGlow)resources.push(metroGlow);
 instances(box,foundations,baseMat,'HF6 building foundations');
 const lights=instances(box,windows,windowMat,'HF6 windows');
 if(lights){palette.forEach((c,i)=>lights.setColorAt(i,c.clone().multiplyScalar(.035)));if(lights.instanceColor)lights.instanceColor.needsUpdate=true;}
 let roadInputVerticesHF1=0,roadOutputVerticesHF1=0;
 const meshStarted403=performance.now();
 const addRoadMesh=(raw:number[],name:string,hex:number,emission?:true|number[],emissionScale=1,retained?:RoadMesh403)=>{
  if(!raw.length&&!retained)return;
  const g=new THREE.BufferGeometry();
  const inputVertices=retained?.inputVertices??raw.length/3;
  const indexed=retained?null:emission?indexRoadVerticesHF1(raw,emission):null;
  const positions=retained?.positions??indexed?.positions??raw;
  const indices=retained?.indices??(indexed?(positions.length/3>65535?Uint32Array.from(indexed.indices):Uint16Array.from(indexed.indices)):null);
  const enabled=retained?.enabled??indexed?.enabled??null;
  const emits=enabled!==null;
  if(indices)g.setIndex(new THREE.BufferAttribute(indices.slice(),1));
  roadInputVerticesHF1+=inputVertices;roadOutputVerticesHF1+=positions.length/3;
  g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(positions),3));g.computeVertexNormals();
  if(!retained&&reserveCapture403(positions.length*8+(indices?.byteLength??0)+(enabled?.length??0)+name.length*2))capturedRoadMeshes403.push({positions:Float64Array.from(positions),indices,enabled:enabled?Uint8Array.from(enabled):null,inputVertices,name,hex,emissionScale});
  const mat=new THREE.MeshStandardMaterial({color:hex,roughness:.93,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:emits?-3:-1,polygonOffsetUnits:emits?-8:-2,flatShading:emits&&emissionScale===1});
  if(enabled){
   const count=positions.length/3;
   const gain=new THREE.BufferAttribute(new Float32Array(count),1);gain.setUsage(THREE.DynamicDrawUsage);g.setAttribute('hfRoadNight',gain);
   const normals=new Float32Array(positions.length),normal=new THREE.Vector3();
   for(let i=0;i<count;i++)normal.set(positions[i*3]!,positions[i*3+1]!,positions[i*3+2]!).sub(centre).normalize().toArray(normals,i*3);
   mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float hfRoadNight; varying float vHfRoadNight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHfRoadNight=hfRoadNight;');
    shader.fragmentShader='varying float vHfRoadNight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(0.24,0.424,0.624)*vHfRoadNight'+(emissionScale===1?'':'*'+emissionScale.toFixed(5))+';');
   };
   mat.customProgramCacheKey=()=> emissionScale===1?'HF3 single pavement emission':`HF6h secondary pavement emission ${emissionScale}`;routeBindings.push({gain,normals,enabled,secondary:emissionScale<1});
  }
  const mesh=new THREE.Mesh(g,mat);mesh.name=name;layer.add(mesh);resources.push(g,mat);
 };
 if(roadCached403){
  for(const mesh of roadCached403.meshes)if(mesh.name!=='39.5-R8 river bridge fascia')addRoadMesh([],mesh.name,mesh.hex,undefined,mesh.emissionScale,mesh);
  instances(box,roadCached403.abutments.map(restoredMatrix403),baseMat,'39.5-R10 river bridge abutments');
  for(const mesh of roadCached403.meshes)if(mesh.name==='39.5-R8 river bridge fascia')addRoadMesh([],mesh.name,mesh.hex,undefined,mesh.emissionScale,mesh);
  for(const pier of roadCached403.piers)bridgePiers.push(restoredMatrix403(pier));
  for(const pier of roadCached403.secondaryPiers)secondaryBridgePiers.push(restoredMatrix403(pier));
 }else{
 addRoadMesh(roadPositions,'HF5 inter-settlement roads',0x51585e,true);
 addRoadMesh(streetPositions,'HF5 local streets',0x666762);
 addRoadMesh(accessPositions,'HF3 illuminated port approaches',0x51585e,true);
 addRoadMesh(bridgePositions,'HF5 supported bridge decks',0x777e81,bridgeEmission);
 addRoadMesh(secondaryPositions,'HF6h secondary settlement roads',0x454a4e,true,HF6H_SECONDARY_GAIN);
 addRoadMesh(secondaryBridgePositions,'HF6h secondary supported bridge decks',0x666d72,true,HF6H_SECONDARY_GAIN);
 // A real side wall under the existing deck, not another coplanar glowing
 // strip. The deck's vertex clearance corrections are shared exactly.
 if(riverAbutmentsR10.length){
  const matrices=riverAbutmentsR10.map(({row,width,secondary})=>{
   const p=row.centre,corrections=secondary?secondaryCorrections:roadCorrections;
   const top=p.y+(corrections.get(vertexKey(p.x,p.y,p.z))??0),bottom=Math.min(row.ground,top)-Math.max(width*.55,radius*1e-7);
   return new THREE.Matrix4().compose(new THREE.Vector3(p.x,(top+bottom)*.5,p.z),new THREE.Quaternion(),new THREE.Vector3(width*1.7,top-bottom,width*1.2));
  });
  instances(box,matrices,baseMat,'39.5-R10 river bridge abutments');
  if(reserveCapture403(matrices.length*16*8))capturedAbutments403=matrices.map(matrixCopy403);
 }
 if(riverEdges395.length){
  const positions:number[]=[];
  for(const edge of riverEdges395){const corrections=edge.secondary?secondaryCorrections:roadCorrections;
   const a=edge.a,b=edge.b;a.y+=corrections.get(vertexKey(a.x,a.y,a.z))??0;b.y+=corrections.get(vertexKey(b.x,b.y,b.z))??0;
   const c=a.clone(),d=b.clone();c.y-=edge.thickness;d.y-=edge.thickness;
   for(const v of [a,b,c,c,b,d])positions.push(v.x,v.y,v.z);
  }
  addRoadMesh(positions,'39.5-R8 river bridge fascia',0x59636b);
 }

 }
 const roadMeshMs403=performance.now()-meshStarted403;
 const diagnostics403=roadCached403?.diagnostics??riverBridgeDiagnosticsR11;
 const secondaryCoverage403=roadCached403?.secondaryCoverage??{routes:secondaryRoutes.length,dryVertices:secondaryPositions.length/3,bridgeVertices:secondaryBridgePositions.length/3};
 let retained403=!!roadCached403;
 if(roadInput403&&!roadCached403&&reserveCapture403((bridgePiers.length+secondaryBridgePiers.length)*16*8)){
  const payload:RoadSnapshot403={meshes:[...capturedRoadMeshes403],piers:bridgePiers.map(matrixCopy403),secondaryPiers:secondaryBridgePiers.map(matrixCopy403),abutments:capturedAbutments403,
   coverage:coverage403,diagnostics:diagnostics403,secondaryCoverage:secondaryCoverage403};
  const bytes=payload.meshes.reduce((sum,m)=>sum+m.positions.byteLength+(m.indices?.byteLength??0)+(m.enabled?.byteLength??0)+m.name.length*2,0)+
   (payload.piers.length+payload.secondaryPiers.length+payload.abutments.length)*16*8;
  retained403=retainSurfaceStatic403(roadInput403,payload,bytes);
 }
 capturedRoadMeshes403.length=0;capturedAbutments403=[];
 layer.userData['riverBridgeDiagnosticsR11']={...diagnostics403};
 const contactStats403=contactCacheHF1.stats();
 layer.userData['riverPerformanceHF1']={contactRequests:contactStats403.requests,contactMisses:contactStats403.misses,roadInputVertices:roadInputVerticesHF1,roadOutputVertices:roadOutputVerticesHF1,
  roadTriangles:roadInputVerticesHF1/3,contactCache403:contactStats403,roadCacheHit403:!!roadCached403,roadCacheRetained403:retained403,
  roadCacheLookupMs403,roadBuildMs403,roadMeshMs403,roadClearanceQueries403,roadInputRebuilt403:roadCached403?0:roadInputVerticesHF1};
 contactCacheHF1.clear();buildingPhaseHF1=false;
 roadCorrections.clear();secondaryCorrections.clear();
 layer.userData['hf6hSecondaryCoverage']={...secondaryCoverage403};
 for(const a of [roadPositions,streetPositions,accessPositions,bridgePositions,secondaryPositions,secondaryBridgePositions,bridgeEmission,riverEdges395,riverAbutmentsR10])a.length=0;
 const piers=instances(box,bridgePiers,baseMat,'HF5 bridge supports');if(piers)piers.name='HF5 bridge supports';
 instances(box,secondaryBridgePiers,baseMat,'HF6h secondary bridge supports');
 bridgePiers.length=0;secondaryBridgePiers.length=0;
 const pointLights=Array.from({length:Math.min(4,lampPoints.length)},()=>{const l=new THREE.PointLight(0xc8e5ff,0, radius*.00065,2);layer.add(l);resources.push(l);return l;});
 let meshObjectsHF1=0;layer.traverse(o=>{if(o instanceof THREE.Mesh)meshObjectsHF1++;});
 Object.assign(layer.userData['riverPerformanceHF1'],{buildMs:performance.now()-startedHF1,meshObjects:meshObjectsHF1});
 const worldUp=new THREE.Vector3(),color=new THREE.Color(),cameraLocal=new THREE.Vector3();
 const gains=new Float32Array(windows.length);
 let disposed=false,lastRoadNightKeyHF1:string|undefined;
 return {count:buildingCount,performancePERF1:layer.userData['riverPerformanceHF1'],update(sources,camera){if(disposed)return;site.updateWorldMatrix(true,false);
  // One exposure per shader-driven building (metropolis or HF6g shell).
  // The GPU evaluates facade patterns; native, micro and operational decks
  // retain the established panel path.
  for(const {gain,ups} of metroNightBindings){
   let changed=false;
   for(const [i,up] of ups.entries()){
    worldUp.copy(up).transformDirection(site.matrixWorld);
    const night=Math.fround(surfaceArtificialNightXYZ39(worldUp.x,worldUp.y,worldUp.z,sources));
    if(gain.getX(i)!==night){gain.setX(i,night);changed=true;}
   }
   if(changed)gain.needsUpdate=true;
  }
  const metroNightAt=(up:THREE.Vector3)=>{worldUp.copy(up).transformDirection(site.matrixWorld);return surfaceArtificialNightXYZ39(worldUp.x,worldUp.y,worldUp.z,sources);};
  for(const pavement of metroPavements)pavement.update(metroNightAt);
  metroSkyways?.update(metroNightAt);
  metroGlow?.update();
  for(const [i,up] of windowUp.entries()){
   worldUp.copy(up).transformDirection(site.matrixWorld);
   const night=surfaceArtificialNightXYZ39(worldUp.x,worldUp.y,worldUp.z,sources);
   const style=buildingStyles[i]??'MIDRISE',boost=style==='PORT'||style==='PLATFORM'?1.2:style==='SPIRE'?1.08:1;
   lights?.setColorAt(i,color.copy(palette[i]!).multiplyScalar((.035+.965*night)*boost));gains[i]=night;
  }
  if(lights?.instanceColor)lights.instanceColor.needsUpdate=true;
  const nightKey=roadNightKeyHF1(site.matrixWorld.elements,sources);
  if(nightKey!==lastRoadNightKeyHF1){lastRoadNightKeyHF1=nightKey;
   for(const {gain,normals,enabled} of routeBindings){
    let changed=false;
    for(let i=0;i<gain.count;i++){
     if(!enabled[i])continue;
     worldUp.fromArray(normals,i*3).transformDirection(site.matrixWorld);
     const value=Math.fround(surfaceArtificialNightXYZ39(worldUp.x,worldUp.y,worldUp.z,sources));
     if(gain.getX(i)!==value){gain.setX(i,value);changed=true;}
    }
    if(changed)gain.needsUpdate=true;
   }
  }
  cameraLocal.copy(camera.getWorldPosition(new THREE.Vector3()));site.worldToLocal(cameraLocal);
  const nearest:{i:number;d:number}[]=[];
  for(let i=0;i<lampPoints.length&&pointLights.length>0;i++){const d=lampPoints[i]!.position.distanceToSquared(cameraLocal);if(nearest.length===pointLights.length&&d>=nearest[nearest.length-1]!.d)continue;let j=nearest.length;while(j>0&&nearest[j-1]!.d>d)j--;nearest.splice(j,0,{i,d});if(nearest.length>pointLights.length)nearest.pop();}
  pointLights.forEach((l,j)=>{const entry=nearest[j];if(!entry){l.intensity=0;return;}const lamp=lampPoints[entry.i]!;l.position.copy(lamp.position);
   let gain=lamp.windowIndex!==undefined?gains[lamp.windowIndex]??0:0;
   if(lamp.up){worldUp.copy(lamp.up).transformDirection(site.matrixWorld);gain=surfaceArtificialNightXYZ39(worldUp.x,worldUp.y,worldUp.z,sources);}
   l.color.setHex(0xc8e5ff);if(lamp.tint)l.color.lerp(lamp.tint,.55);
   l.intensity=(radius*.00010)**2*2*gain*(lamp.tint?1.6:1);});
 },dispose(){if(disposed)return;disposed=true;for(let i=restore.length-1;i>=0;i--)restore[i]!();layer.removeFromParent();resources.forEach(r=>r.dispose());}};
}
