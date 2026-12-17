import type * as THREE from 'three';

const unit=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(a:number,b:number,x:number)=>{const t=unit((x-a)/(b-a));return t*t*(3-2*t);};
// Signed distances are in the canonical coastal atlas's texel units, NOT metres.
// Include the first dry texel (-0.5), unlike the narrow HF7 colour multiplier.
export const BEACH_FULL_HF8=0.85;
export const BEACH_EDGE_HF8=2.15;
export interface BeachLandHF8 {
 readonly slope:number;readonly ice:number;readonly volcanic:number;
 readonly sediment:number;readonly rock:number;readonly built:number;readonly river:boolean;
}
/** Slope is the existing normalized relief proxy, not an angle in degrees. */
export function beachEligibilityHF8(g:BeachLandHF8):number {
 if(g.river||![g.slope,g.ice,g.volcanic,g.sediment,g.rock,g.built].every(Number.isFinite))return 0;
 return (1-smooth(.27,.62,g.slope))*(1-smooth(.08,.30,g.ice))*(1-smooth(.12,.42,g.volcanic))*(1-smooth(.06,.30,g.built))
  *(.94+.06*unit(.65*g.sediment+.35*(1-g.rock)));
}
export function beachWeightHF8(shore:number,eligible:number):number {
 if(!Number.isFinite(shore)||!Number.isFinite(eligible)||shore>0)return 0;
 return unit(eligible)*(1-smooth(BEACH_FULL_HF8,BEACH_EDGE_HF8,-shore));
}
const bound=new WeakSet<THREE.MeshStandardMaterial>();
/** Replace albedo (not multiply by the blue atlas). Apply before lighting and
 * before the local snow layer. The only added attribute is visual metadata. */
export function bindBeachHF8(material:THREE.MeshStandardMaterial):void {
 if(bound.has(material))return;
 bound.add(material);
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 beachHF8; varying vec2 vBeachHF8;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvBeachHF8=beachHF8;');
  const depthGate=shader.fragmentShader.includes('varying float vAquaBedDepth;')?' && vAquaBedDepth<=0.0':'';
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vBeachHF8;')
   .replace('#include <roughnessmap_fragment>',`// GENESIS 39.6-HF8 · absolute coastal albedo, before physical lighting
   if(vBeachHF8.x<=0.0${depthGate}){
     float beachDistanceHF8=-vBeachHF8.x;
     float beachMaskHF8=clamp(vBeachHF8.y,0.0,1.0)*(1.0-smoothstep(${BEACH_FULL_HF8},${BEACH_EDGE_HF8},beachDistanceHF8));
     // Linear RGB: damp sand (#b79a70) to dry sand (#e0c49a).
     vec3 beachSandHF8=mix(vec3(.474,.323,.162),vec3(.745,.552,.323),smoothstep(.0,.45,beachDistanceHF8));
     float beachDetailHF8=mix(.92,1.04,clamp(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)),0.0,1.0));
     diffuseColor.rgb=mix(diffuseColor.rgb,beachSandHF8*beachDetailHF8,beachMaskHF8);
   }
   #include <roughnessmap_fragment>`);
 };
 material.customProgramCacheKey=()=>`${key}|GENESIS.39.6.HF8.beach`;
 material.needsUpdate=true;
}
