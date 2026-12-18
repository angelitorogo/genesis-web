import type * as THREE from 'three';

/** Display-space chromatic adaptation of reflected light, in linear RGB.
 * Never a light source: luminance of the diffuse term is conserved, black
 * stays black, and all source/eclipses/horizon weights remain untouched. */
export const CRYOSURF1_GLSL=`
float cryosurfLuma1(vec3 c){return dot(c,vec3(0.2126,0.7152,0.0722));}
vec3 cryosurfNeutral1(vec3 c,vec3 reference){
 return reference*(cryosurfLuma1(c)/max(cryosurfLuma1(reference),1e-6));
}
vec3 cryosurfReflected1(vec3 c,vec3 albedo,float strength){
 vec3 incident=c/max(albedo,vec3(0.015));
 float warm=smoothstep(.08,.65,(incident.r-incident.b)/max(incident.r,1e-6));
 return mix(c,cryosurfNeutral1(c,albedo),clamp(strength*warm,0.0,1.0));
}
`;
const colorMask=`
float cryosurfWeight1=0.0;
#ifdef USE_MAP
 cryosurfWeight1=clamp(texture2D(uCryosurfMask1,vMapUv).r,0.0,1.0);
#endif
// Cold mineral land receives the same single-pass lighting calibration,
// but less ice-specific albedo/roughness treatment than class 2.
float cryosurfOpticalWeight1=min(1.0,cryosurfWeight1*1.55);
`;
const colorSolid=`
float cryosurfWeight1=clamp(uCryosurfSolidWeight1,0.0,1.0);
float cryosurfOpticalWeight1=min(1.0,cryosurfWeight1*1.55);
`;
const albedo=`
// Maintain the native orbital albedo and its mineral detail; remove the
// inherited warm mineral tint only in the authorized icy material.
vec3 cryosurfReference1=vec3(.96,1.0,1.045);
diffuseColor.rgb=mix(diffuseColor.rgb,cryosurfNeutral1(diffuseColor.rgb,cryosurfReference1),.68*cryosurfWeight1);
roughnessFactor=mix(roughnessFactor,max(.82,roughnessFactor),cryosurfWeight1);
`;
const reflected=`
// Adapt only PBR reflection. Emission, thermal lava, urban lights and later
// orbital bounce are not part of this correction. No diffuse energy added.
totalDiffuse=cryosurfReflected1(totalDiffuse,diffuseColor.rgb,.88*cryosurfOpticalWeight1);
totalSpecular=cryosurfReflected1(totalSpecular,vec3(1.0),.74*cryosurfOpticalWeight1)*(1.0-.45*cryosurfWeight1);
`;
function patchCryosurf1FragmentInternal(fragment:string,mode:'MASK'|'SOLID'):string{
 const common='#include <common>',colour='#include <color_fragment>',metal='#include <metalnessmap_fragment>';
 const declarations=mode==='MASK'?'uniform sampler2D uCryosurfMask1;\n'+CRYOSURF1_GLSL:'uniform float uCryosurfSolidWeight1;\n'+CRYOSURF1_GLSL;
 const exclusions=mode==='MASK'?(fragment.includes('varying vec4 vVolsurfContext;')?'cryosurfWeight1*=1.0-smoothstep(0.0,.2,vVolsurfContext.x);\n':'')+(fragment.includes('varying float vAquaBedDepth;')?'if(vAquaBedDepth>0.0) cryosurfWeight1=0.0;\n':''):'';
 const outgoing=/vec3\s+outgoingLight\s*=\s*totalDiffuse\s*\+\s*totalSpecular\s*\+\s*totalEmissiveRadiance\s*;/;
 if((mode==='MASK'&&fragment.includes('uCryosurfMask1'))||(mode==='SOLID'&&fragment.includes('uCryosurfSolidWeight1'))||![common,colour,metal].every(m=>fragment.includes(m))||!outgoing.test(fragment))return fragment;
 let result=fragment.replace(common,common+'\n'+declarations)
  .replace(colour,colour+'\n'+(mode==='MASK'?colorMask.replace('float cryosurfOpticalWeight1=',exclusions+'float cryosurfOpticalWeight1='):colorSolid))
  .replace(metal,albedo+'\n'+metal+'\nmetalnessFactor*=1.0-cryosurfWeight1;')
  .replace(outgoing,m=>reflected+'\n'+m);
 // The local directional lights already carry the stellar colour. Keep
 // the inherited day/night mask and its twilight, but do not tint ice twice.
 const stellar='outgoingLight *= genesisNightVisibility * genesisNightTint * genesisStellarTint;';
 result=result.replace(stellar,`genesisStellarTint=mix(genesisStellarTint,vec3(1.0),cryosurfOpticalWeight1);\n${stellar}`);
 return result;
}
export function patchCryosurf1Fragment(fragment:string):string{
 return patchCryosurf1FragmentInternal(fragment,'MASK');
}
export function patchCryosurf1SolidFragment(fragment:string):string{
 return patchCryosurf1FragmentInternal(fragment,'SOLID');
}
const bound=new WeakSet<THREE.MeshStandardMaterial>();
export function bindCryosurf1(material:THREE.MeshStandardMaterial,mask:THREE.Texture):void{
 if(bound.has(material))return;
 bound.add(material);
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  shader.fragmentShader=patchCryosurf1Fragment(shader.fragmentShader);
  shader.uniforms['uCryosurfMask1']={value:mask};
 };
 material.customProgramCacheKey=()=>`${key}|GENESIS.CRYOSURF.1`;
 material.needsUpdate=true;
}
export function bindCryosurf1SolidMaterial(material:THREE.MeshStandardMaterial,weight=1):void{
 if(bound.has(material))return;
 bound.add(material);
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
 const bounded=Math.max(0,Math.min(1,weight));
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  shader.fragmentShader=patchCryosurf1SolidFragment(shader.fragmentShader);
  shader.uniforms['uCryosurfSolidWeight1']={value:bounded};
 };
 material.customProgramCacheKey=()=>`${key}|GENESIS.CRYOSURF.1.SOLID.${bounded.toFixed(3)}`;
 material.needsUpdate=true;
}
