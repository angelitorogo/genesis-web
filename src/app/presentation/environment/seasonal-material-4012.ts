import {inputForWorld398} from './environment-parallel-398-core';
import {runEnvironment398} from './environment-parallel-398';
import * as THREE from 'three';
import type {EnvironmentFacts396} from './regional-environment-396';
import type {EnvironmentWorld396} from './environment-world-396';
import {snowAtmosphereEligibleHF4} from './environment-snow-hf4-396';
import {seasonAmplitude4012,type SeasonState4012} from './seasonal-climate-4012';
import {buildSeasonalRaster4012,SEASON_WIDTH_4012,SEASON_HEIGHT_4012} from './seasonal-raster-4012';
export interface SeasonalMaterial4012 {update(state:SeasonState4012|null):void;dispose():void;readonly ready:()=>boolean;readonly status:()=> 'idle'|'pending'|'ready'|'unavailable'}
interface SeasonalBinding4012 extends SeasonalMaterial4012 {readonly uniforms:Record<string,THREE.IUniform>;}
const bindings=new WeakMap<THREE.MeshStandardMaterial,SeasonalBinding4012>();
export const seasonBinding4012=(material:THREE.MeshStandardMaterial)=>bindings.get(material)??null;
let queue4012:Promise<void>=Promise.resolve();
const DECLARATIONS=`
// GENESIS_SEASON_4012
uniform sampler2D uSeasonAtlas4012;
uniform vec2 uSeasonForcing4012;
uniform float uSeasonReady4012;
uniform float uSeasonActive4012;
uniform float uSeasonAmplitude4012;
vec4 seasonAtlas4012(vec2 uv){return texture2D(uSeasonAtlas4012,vec2(fract(uv.x),clamp(uv.y,0.0,1.0)));}
float seasonFactor4012(vec2 uv){return clamp(uSeasonForcing4012.x+uSeasonForcing4012.y*sin((uv.y-.5)*3.14159265359),-1.0,1.0)*uSeasonReady4012;}
float seasonLocalSnow4012(float original,vec2 uv,float eligible,vec2 delta){
 float f=clamp(uSeasonForcing4012.x+uSeasonForcing4012.y*sin((uv.y-.5)*3.14159265359),-1.0,1.0)*uSeasonActive4012;
 return clamp(original+(max(0.0,-f)*delta.x-max(0.0,f)*delta.y)*eligible,0.0,1.0);
}
float seasonSnow4012(float original,vec2 uv,float eligible){
 if(uSeasonReady4012<=0.0)return original;
 vec4 a=seasonAtlas4012(uv);float f=seasonFactor4012(uv);
 return clamp(original+(max(0.0,-f)*a.r-max(0.0,f)*a.g)*eligible*(1.0-smoothstep(0.0,0.02,a.a)),0.0,1.0);
}
float seasonIce4012(vec2 uv){
 if(uSeasonReady4012<=0.0)return 0.0;
 vec4 a=seasonAtlas4012(uv);float f=seasonFactor4012(uv);
 float t=258.0+clamp(a.r,0.0,1.0)*(10.0+uSeasonAmplitude4012);
 float ice=max(0.0,smoothstep(258.0,268.0,t)-smoothstep(258.0,268.0,t+f*uSeasonAmplitude4012));
 return ice*smoothstep(.95,.999,a.a);
}
vec3 seasonVegetation4012(vec3 rgb,vec2 uv,float eligible){
 vec4 a=seasonAtlas4012(uv);float delta=seasonFactor4012(uv)*uSeasonAmplitude4012;
 float dormancy=.55*smoothstep(0.0,20.0,-delta)*a.b*eligible;
 float luminance=dot(rgb,vec3(.2126,.7152,.0722));
 return mix(rgb, mix(rgb,vec3(luminance*.78),.65),dormancy);
}
`;
function declarations4012(fragment:string){return fragment.includes('// GENESIS_SEASON_4012')?fragment:fragment.replace('#include <common>','#include <common>\n'+DECLARATIONS);}
/** Attach to the existing snow optics, not a second emission or snow layer.
 * After the final local material clone, HF6 replaces its globe expression. */
export function applySeasonalOptics4012(fragment:string,local=false,localDelta=false):string{
 if(!fragment.includes('// GENESIS_SEASON_4012'))return fragment;
 const eligibility=local?'clamp(vSeasonEligibility4012,0.0,1.0)':'1.0';
 let result=fragment.replace(/\/\/ GENESIS_SEASON_COLOR_START[\s\S]*?\/\/ GENESIS_SEASON_COLOR_END/g,'');
 result=result.replace(/genesisSnowBlendHF6=(clamp\([^;]+\));/,localDelta?`genesisSnowBlendHF6=seasonLocalSnow4012($1,vMapUv,${eligibility},vSeasonSnowDelta4012);`:`genesisSnowBlendHF6=seasonSnow4012($1,vMapUv,${eligibility});`);
 const color=`// GENESIS_SEASON_COLOR_START\n#ifdef USE_MAP\nif(uSeasonReady4012>0.0){\n diffuseColor.rgb=seasonVegetation4012(diffuseColor.rgb,vMapUv,${eligibility});\n ${local?'':'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.65,.77,.83),seasonIce4012(vMapUv));'}\n}\n#endif\n// GENESIS_SEASON_COLOR_END\n`;
 const marker=result.includes('// GENESIS_HF6_OPTICS_START')?'// GENESIS_HF6_OPTICS_START':result.includes('#include <roughnessmap_fragment>')?'#include <roughnessmap_fragment>':'#include <color_fragment>';
 result=result.replace(marker,marker==='#include <color_fragment>'?marker+'\n'+color:color+marker);
 return result;
}
export function attachSeasonalMaterial4012(material:THREE.MeshStandardMaterial,facts:EnvironmentFacts396,worldFactory:()=>EnvironmentWorld396|null,confirmedVegetation=false):SeasonalMaterial4012|null{
 const amp=seasonAmplitude4012(facts),source=material.map;
 if(amp===null||amp<=0||!source||(!snowAtmosphereEligibleHF4(facts)&&facts.persistentWater!==true&&!confirmedVegetation))return null;
 const old=bindings.get(material);if(old)return old;
 // Allocate only a neutral texel until a resolved state requests a raster.
 const makeTexture=(data:Uint8Array,width:number,height:number)=>{const texture=new THREE.DataTexture(data,width,height,THREE.RGBAFormat,THREE.UnsignedByteType);
 texture.name='GENESIS 40.12 máscara estacional derivada';texture.colorSpace=THREE.NoColorSpace;texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.ClampToEdgeWrapping;
 texture.minFilter=texture.magFilter=THREE.LinearFilter;texture.generateMipmaps=false;texture.needsUpdate=true;return texture;};
 let texture=makeTexture(new Uint8Array(4),1,1);
 const forcing={value:new THREE.Vector2()},ready={value:0},active={value:0},amplitude={value:amp};
 const uniforms={uSeasonAtlas4012:{value:texture},uSeasonForcing4012:forcing,uSeasonReady4012:ready,uSeasonActive4012:active,uSeasonAmplitude4012:amplitude};
 let disposed=false,requested=false,loaded=false,failed=false,state:SeasonState4012|null=null;
 const update=()=>{forcing.value.set(state?.orbital??0,state?.axial??0);ready.value=loaded&&state?1:0;active.value=state?1:0;};
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=function(shader,renderer){previous.call(this,shader,renderer);Object.assign(shader.uniforms,uniforms);shader.fragmentShader=applySeasonalOptics4012(declarations4012(shader.fragmentShader));};
 material.customProgramCacheKey=()=>`${key}|SEASONAL-4012`;material.needsUpdate=true;
 const job=async()=>{
  if(disposed)return;const world=worldFactory();if(!world||disposed){failed=!disposed;return;}
  const input=inputForWorld398(world);const parallel=input?await runEnvironment398({kind:'seasonal',input,amplitude:amp,confirmedVegetation},()=>disposed,2):null;
  if(disposed)return;
  const data=parallel?.kind==='seasonal'&&parallel.pixels instanceof Uint8Array&&parallel.pixels.length===SEASON_WIDTH_4012*SEASON_HEIGHT_4012*4?parallel.pixels:await buildSeasonalRaster4012(world,source,amp,confirmedVegetation,()=>disposed);
  if(!data||disposed){failed=!disposed;return;}
  const next=makeTexture(data,SEASON_WIDTH_4012,SEASON_HEIGHT_4012);uniforms.uSeasonAtlas4012.value=next;texture.dispose();texture=next;loaded=true;update();
 };
 const binding:SeasonalBinding4012={uniforms,ready:()=>loaded,status:()=>loaded?'ready':failed?'unavailable':requested?'pending':'idle',
  update(next){if(disposed)return;state=next;update();if(next&&!requested){requested=true;const run=()=>job().catch(error=>{if(!disposed){failed=true;console.warn('[GENESIS 40.12] No se pudo preparar la máscara estacional',error);}});queue4012=queue4012.then(run,run);}},
  dispose(){if(disposed)return;disposed=true;ready.value=0;active.value=0;bindings.delete(material);texture.dispose();}};
 bindings.set(material,binding);return binding;
}
/** Local geometry has immutable eligibility per vertex, including roads,
 * terrain ice, volcanic areas and underwater bed. The shader inherits the
 * globe atlas/forcing via the existing clone hook. */
export function bindSeasonalGround4012(material:THREE.MeshStandardMaterial,original:THREE.MeshStandardMaterial,localDelta=false){
 const binding=bindings.get(original);if(!binding)return;
 const prior=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=function(shader,renderer){prior.call(this,shader,renderer);Object.assign(shader.uniforms,binding.uniforms);
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float seasonEligibility4012; varying float vSeasonEligibility4012;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSeasonEligibility4012=seasonEligibility4012;');
  if(localDelta)shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 seasonSnowDelta4012; varying vec2 vSeasonSnowDelta4012;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSeasonSnowDelta4012=seasonSnowDelta4012;');
  shader.fragmentShader=applySeasonalOptics4012(declarations4012(shader.fragmentShader).replace('#include <common>','#include <common>\nvarying float vSeasonEligibility4012;'+(localDelta?'\nvarying vec2 vSeasonSnowDelta4012;':'')),true,localDelta);
 };
 material.customProgramCacheKey=()=>`${key}|SEASONAL-4012-GROUND${localDelta?'|HF1-LOCAL':''}`;material.needsUpdate=true;
}
/** Existing AQUA mesh: no new surface, no topology/depth changes, no ice
 * collisions. UV uses actual body direction, not local wave coordinates. */
export function bindSeasonalWater4012(mesh:THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>,body:THREE.Mesh,original:THREE.MeshStandardMaterial){
 const binding=bindings.get(original);if(!binding)return;
 mesh.updateWorldMatrix(true,false);body.updateWorldMatrix(true,false);
 const transform=new THREE.Matrix4().copy(body.matrixWorld).invert().multiply(mesh.matrixWorld),p=new THREE.Vector3();
 const pos=mesh.geometry.getAttribute('position'),uv=new Float32Array(pos.count*2);
 let referenceU:number|undefined;
 for(let i=0;i<pos.count;i++){
  p.fromBufferAttribute(pos,i).applyMatrix4(transform);const len=p.length();if(len<=0)continue;
  const u=((Math.atan2(p.z,-p.x)/(Math.PI*2))%1+1)%1;referenceU??=u;uv[i*2]=u+Math.round(referenceU-u);uv[i*2+1]=.5+Math.asin(Math.max(-1,Math.min(1,p.y/len)))/Math.PI;
 }
 mesh.geometry.setAttribute('seasonWaterUV4012',new THREE.BufferAttribute(uv,2));
 const material=mesh.material,prior=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=function(shader,renderer){prior.call(this,shader,renderer);Object.assign(shader.uniforms,binding.uniforms);
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 seasonWaterUV4012; varying vec2 vSeasonWaterUV4012;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSeasonWaterUV4012=seasonWaterUV4012;');
  if(!shader.fragmentShader.includes('diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.67,.68),shoreFoam*.32);'))return;
  shader.fragmentShader=declarations4012(shader.fragmentShader).replace('#include <common>','#include <common>\nvarying vec2 vSeasonWaterUV4012;')
   .replace('diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.67,.68),shoreFoam*.32);',`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.67,.68),shoreFoam*.32);
   float waterIce4012=seasonIce4012(vSeasonWaterUV4012)*(1.0-clamp(max(vAquaRiverR10,vAquaMouthHF4),0.0,1.0));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.65,.77,.83),waterIce4012);
   aquaSlopeHF1R1*=1.0-waterIce4012; aquaLostVariance*=1.0-waterIce4012;`)
   .replace('roughnessFactor=aquaFilteredRoughness(max(.24,roughnessFactor),aquaLostVariance);','roughnessFactor=mix(aquaFilteredRoughness(max(.24,roughnessFactor),aquaLostVariance),.78,waterIce4012);')
   .replace('outgoingLight+=aquaSky*aFresnel*.42*aquaDiffuseVisibility;','outgoingLight+=aquaSky*aFresnel*.42*aquaDiffuseVisibility*(1.0-waterIce4012);')
   .replace('#include <opaque_fragment>','diffuseColor.a=mix(diffuseColor.a,smoothstep(0.0,.012,physicalDepthHF4),waterIce4012);\n#include <opaque_fragment>');
 };
 material.customProgramCacheKey=()=>`${key}|SEASONAL-4012-WATER`;material.needsUpdate=true;
}
