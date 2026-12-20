import type {HF11R4Reflection} from './colsurf-n2-hf11r4-optics';

/** 40.1-HF5: retain a restrained visual exposure lift for existing host light,
 * including the portion suppressed by inherited stellar masks. These are
 * display gains, not new flux.
 * No optical angular magnification, artificial light or camera direction. */
export const HOST_TERRAIN_MAX_HF5=.045;
const unit=(x:number)=>Number.isFinite(x)?Math.max(0,Math.min(1,x)):0;
export interface HostTerrainGainsHF5 {readonly directional:number;readonly hemisphere:number}
export function hostTerrainGainsHF5(reflection:HF11R4Reflection|null,night:number,terrainVisibility=1,projectedDisplayHF5R5=false):HostTerrainGainsHF5{
  const zero={directional:0,hemisphere:0};
  if(!reflection||(!projectedDisplayHF5R5&&(!(reflection.physical01>0)||!Number.isFinite(reflection.physical01)))||!(reflection.horizon01>0)||!Number.isFinite(reflection.horizon01))return zero;
  const visual=Math.min(.16,unit(reflection.visual01));
  const t=unit((night-.45)/.45),fade=t*t*(3-2*t);
  const gain=visual*fade*unit(terrainVisibility);
  // Use only a fraction of the existing HF11R5 lights. A small diffuse
  // component reveals near-horizontal relief without a constant night floor.
  return {directional:.52*gain,hemisphere:.385*gain};
}

/** The same bounded Lambert-like recovery for native globe, patch and chunks.
 * A small visual lift also serves the standard lunar PBR path, which has
 * no planet-wide stellar mask. Recover a larger fraction where an inherited
 * mask suppressed that light; ORBVIS1R7 direct BRDF keeps the smaller lift.
 * This is deliberately separate from HF4b artificial orbital bounce. */
export function patchHostTerrainFillHF5(fragment:string):string{
  const common='#include <common>',opaque='#include <opaque_fragment>';
  const legacy=fragment.includes('float genesisNightVisibility')&&fragment.includes('outgoingLight *= genesisNightVisibility');
  const indirect=fragment.includes('float genesisR7Indirect')&&fragment.includes('reflectedLight.indirectDiffuse *= genesisR7Indirect');
  const eclipse=fragment.includes('reflectedLight.indirectDiffuse *= mix(uGenesisNightFloor,1.0,genesisR8T.x);');
  const fiche=fragment.includes('uniform float uFicheNightHF4hR4;')&&fragment.includes('outgoingLight = mix(outgoingLight, totalEmissiveRadiance');
  if(!fragment.includes(common)||!fragment.includes(opaque)||fragment.includes('uHostTerrainGainsHF5'))return fragment;
  const retained=`(${legacy?'clamp(genesisNightVisibility,0.0,1.0)':'1.0'}*${fiche?'mix(1.0,0.008,clamp(uFicheNightHF4hR4,0.0,1.0))':'1.0'})`;
  const indirectMask=indirect?'clamp(genesisR7Indirect,0.0,1.0)':eclipse?'clamp(mix(uGenesisNightFloor,1.0,genesisR8T.x),0.0,1.0)':'1.0';
  const retainedIndirect=`(${retained}*${indirectMask})`;
  return fragment.replace(common,`${common}
    uniform vec3 uHostTerrainDirectionHF5;
    uniform vec3 uHostTerrainColorHF5;
    uniform vec3 uHostTerrainReferenceColorHF5R1;
    uniform vec2 uHostTerrainGainsHF5;
  `).replace(opaque,`
    if(uHostTerrainGainsHF5.x+uHostTerrainGainsHF5.y>0.0){
      vec3 hostRadialHF5=normalize(vColvisTerrainViewPositionT7l-uColvisTerrainBodyCenterViewT7l);
      float hostLocalHF5=smoothstep(.86,.98,dot(hostRadialHF5,uColvisTerrainNormalViewT7l));
      float hostIncidenceHF5=max(0.0,dot(normal,uHostTerrainDirectionHF5));
      float hostDiffuseHF5=.30+.70*max(0.0,dot(normal,uColvisTerrainNormalViewT7l));
      float hostEnergyHF5=min(${HOST_TERRAIN_MAX_HF5.toFixed(3)},
        uHostTerrainGainsHF5.x*hostIncidenceHF5*(1.0-.45*${retained})+
        uHostTerrainGainsHF5.y*hostDiffuseHF5*(1.0-.45*${retainedIndirect}));
      // HF5R1: recolour only this existing display contribution. Preserve
      // linear luminance of the old HF5 term and the albedo's relief/detail.
      vec3 hostWeightsHF5R1=vec3(.2126,.7152,.0722);
      vec3 hostMaterialHF5R1=max(diffuseColor.rgb,vec3(0.0));
      vec3 hostTintHF5R1=max(uHostTerrainColorHF5,vec3(0.0));
      float hostPeakHF5R1=max(hostTintHF5R1.r,max(hostTintHF5R1.g,hostTintHF5R1.b));
      float hostMinHF5R1=min(hostTintHF5R1.r,min(hostTintHF5R1.g,hostTintHF5R1.b));
      float hostMixHF5R1=hostPeakHF5R1>1e-12?.85*(1.0-hostMinHF5R1/hostPeakHF5R1):0.0;
      vec3 hostResponseHF5R1=mix(hostMaterialHF5R1,vec3(dot(hostMaterialHF5R1,hostWeightsHF5R1)),hostMixHF5R1)*hostTintHF5R1;
      float hostTargetYHF5R1=dot(hostMaterialHF5R1*uHostTerrainReferenceColorHF5R1,hostWeightsHF5R1);
      float hostActualYHF5R1=dot(hostResponseHF5R1,hostWeightsHF5R1);
      vec3 hostRecoveryHF5R1=hostActualYHF5R1>1e-12?hostResponseHF5R1*(hostTargetYHF5R1/hostActualYHF5R1):vec3(0.0);
      outgoingLight+=hostRecoveryHF5R1*hostEnergyHF5*hostLocalHF5;
    }
    ${opaque}`);
}
