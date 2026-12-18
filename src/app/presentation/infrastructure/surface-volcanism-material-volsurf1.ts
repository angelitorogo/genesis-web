import type * as THREE from 'three';

/** Body-fixed, band-limited detail. Only the local ground has these attributes.
 * The original orbital texture stays authoritative outside volcanic provinces.
 * Thermal emission is added AFTER stellar/night masks, independently of eclipses. */
const common=`
varying vec3 vVolsurfKm;
varying vec4 vVolsurfContext;
float volsurfHash(vec3 p){
 p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
}
float volsurfNoise(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
 return mix(mix(mix(volsurfHash(i),volsurfHash(i+vec3(1,0,0)),f.x),mix(volsurfHash(i+vec3(0,1,0)),volsurfHash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(volsurfHash(i+vec3(0,0,1)),volsurfHash(i+vec3(1,0,1)),f.x),mix(volsurfHash(i+vec3(0,1,1)),volsurfHash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
`;
const color=`
// Compute gradients outside the material branch (valid for mixed triangles).
vec3 volsurfP=vVolsurfKm;
float volsurfPixel=max(length(dFdx(volsurfP)),length(dFdy(volsurfP)));
float volsurfWeight=clamp(vVolsurfContext.x,0.0,1.0);
float volsurfHeat=clamp(vVolsurfContext.y,0.0,1.0);
float volsurfSlope=clamp(vVolsurfContext.z,0.0,1.0);
float volsurfVent=clamp(vVolsurfContext.w,0.0,1.0);
float volsurfMelt=0.0;
float volsurfCracks=0.0;
if(volsurfWeight>0.0001){
 // VOLSURF.1-HF1: large dark basalt lobes, ash plains and a network of
 // branching, sinuous flow channels, with smaller crust fractures. All
 // scales are in body-fixed kilometres; preserve appearance at LOD changes.
 float family=volsurfNoise(volsurfP*.012+17.0);
 float warp=volsurfNoise(volsurfP*.063+4.0);
 float broad=volsurfNoise(volsurfP*.095+vec3(warp*2.7,-warp*1.6,warp*.9));
 float channel=abs(broad-(.44+.10*family));
 float aa=clamp(volsurfPixel*.095,.003,.055);
 float flow=1.0-smoothstep(.055-aa,.145+aa,channel);
 float fissure=1.0-smoothstep(.009,.038+aa,channel);
 float branchField=volsurfNoise(volsurfP*.27+vec3(warp*2.4,-warp*1.7,family));
 float branch=1.0-smoothstep(.018,.064+clamp(volsurfPixel*.27,.003,.055),abs(branchField-.5));
 branch*=smoothstep(.15,.55,flow);
 float lowland=1.0-smoothstep(.40,.85,volsurfSlope);
 float field=smoothstep(.25,.68,volsurfNoise(volsurfP*.026+29.0));
 float fine=volsurfNoise(volsurfP*.78+warp*2.0);
 float grain=mix(fine,.5,smoothstep(.12,1.25,volsurfPixel));
 float ash=smoothstep(.43,.75,warp)*(1.0-flow*.93);
 float strata=1.0-smoothstep(.021,.085,abs(branchField-.5));
 strata*=1.0-smoothstep(.3,2.4,volsurfPixel);
 vec3 basalt=mix(vec3(.009,.008,.009),vec3(.085,.069,.056),grain);
 vec3 oxidised=mix(vec3(.085,.026,.012),vec3(.32,.102,.036),grain);
 vec3 cooled=mix(basalt,oxidised,smoothstep(.37,.79,family)*.64);
 cooled=mix(cooled,mix(vec3(.045,.037,.034),vec3(.28,.225,.15),grain),ash*.90);
 cooled=mix(cooled,basalt*.62,flow*.92);
 cooled*=1.0-.52*max(strata,fissure);
 // The previous implementation multiplied several tiny activity factors,
 // making even valid molten regions nearly invisible. The activation gate
 // remains class-6 + index > .58, but visible cores have their own contrast.
 // active is a reserved GLSL identifier. Use the same numerical gate.
 float volsurfActivityFactor=smoothstep(.0,.24,volsurfHeat);
 float channelHeat=max(fissure*.98,max(branch*.86,flow*field*lowland*.91));
 volsurfMelt=smoothstep(.13,.74,max(channelHeat*(.55+.45*smoothstep(.25,.65,warp)),volsurfVent*.99))*volsurfActivityFactor;
 volsurfCracks=(1.0-smoothstep(.018,.075,abs(fine-.49)))*(1.0-smoothstep(.15,.95,volsurfPixel));
 float hot=volsurfMelt*(.40+.60*max(max(volsurfCracks,fissure),branch));
 vec3 crust=mix(vec3(.025,.010,.007),vec3(.36,.044,.005),hot);
 vec3 lava=mix(crust,vec3(1.0,.29,.012),hot*hot);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(cooled,lava,volsurfMelt),volsurfWeight);
}
`;
const bound=new WeakSet<THREE.MeshStandardMaterial>();
export function bindVolsurf1(material:THREE.MeshStandardMaterial):void{
 if(bound.has(material))return;
 bound.add(material);
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 volsurfKm; attribute vec4 volsurfContext; varying vec3 vVolsurfKm; varying vec4 vVolsurfContext;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvVolsurfKm=volsurfKm; vVolsurfContext=volsurfContext;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+common)
   // After inherited colour and mineral detail, before PBR lighting. Keep
   // emissiveMap contribution on the native rim; replace it in active ground.
   .replace('#include <roughnessmap_fragment>',color+'\n#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,mix(.92,.38,volsurfMelt),volsurfWeight);')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.0-smoothstep(0.0,.72,volsurfWeight);')
   .replace('#include <opaque_fragment>',`// VOLSURF.1 geothermal light is not reflected starlight.
   outgoingLight+=volsurfWeight*volsurfMelt*(.42+.58*smoothstep(.0,.55,volsurfHeat))*mix(vec3(.65,.055,.002),vec3(3.2,1.05,.045),max(volsurfCracks,volsurfMelt*.72));
   #include <opaque_fragment>`);
 };
 material.customProgramCacheKey=()=>`${key}|GENESIS.VOLSURF.1-HF2`;
 material.needsUpdate=true;
}
