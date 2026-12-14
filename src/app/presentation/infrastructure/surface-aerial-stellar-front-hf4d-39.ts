/** 39.4-HF4d: the free-eye horizon still controls all scene lights. Only the
 * aerial terrain re-evaluates stellar direct irradiance at each body point.
 * Replace the incident stellar contribution by a signed BRDF delta, so that
 * the original lights, orbital bounce, planetshine and emissive materials
 * are never duplicated or modified. */
export const AERIAL_STELLAR_NEAR_HF4d=.0003;
export const AERIAL_STELLAR_FAR_HF4d=.003;
export const AERIAL_STELLAR_MIN_DISC_HF4d=.001;
export const AERIAL_STELLAR_MAX_DISC_HF4d=.03;

const smooth=(a:number,b:number,x:number):number=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);
};
export function aerialStellarTransmissionHF4d(sineAltitude:number,discRadius:number):number{
  const radius=Math.max(AERIAL_STELLAR_MIN_DISC_HF4d,Math.min(AERIAL_STELLAR_MAX_DISC_HF4d,Number.isFinite(discRadius)?discRadius:0));
  return smooth(-radius,radius,sineAltitude);
}
export function aerialStellarBlendHF4d(chord:number):number{
  return smooth(AERIAL_STELLAR_NEAR_HF4d,AERIAL_STELLAR_FAR_HF4d,chord);
}

/** Regional diffuse exposure: vacuum has no pre-sunrise twilight. */
export function aerialStellarExposureHF4e(sineAltitude:number,discRadius:number,atmosphere:boolean):number{
  const direct=aerialStellarTransmissionHF4d(sineAltitude,discRadius);
  return atmosphere ? .82*direct+.18*smooth(-.10,.12,sineAltitude) : direct;
}
export function patchAerialStellarFrontHF4d(fragment:string):string{
  const common='#include <common>',begin='#include <lights_fragment_begin>';
  if(!fragment.includes(common)||!fragment.includes(begin)||fragment.includes('uAerialStellarEnabledHF4d')||fragment.includes('genesisR7Light'))return fragment;
  // The fragment already has the decorated terrain's view position and body
  // centre. Its real (including mineral) normal continues to drive the BRDF.
  const patched=fragment.replace(common,`${common}
    uniform float uAerialStellarEnabledHF4d;
    uniform vec4 uAerialStellarDirectionsHF4d[3];
    uniform vec3 uAerialStellarFullHF4d[3];
    uniform vec3 uAerialStellarAppliedHF4d[3];
    uniform vec3 uAerialStellarDiffuseHF4e[3];
    uniform float uAerialAmbientEnabledHF4e;
    uniform float uAerialAtmosphereHF4e;
    uniform vec3 uAerialAmbientDirectionHF4e;
    uniform vec3 uAerialAmbientFullSkyHF4e;
    uniform vec3 uAerialAmbientFullGroundHF4e;
    uniform vec3 uAerialAmbientAppliedSkyHF4e;
    uniform vec3 uAerialAmbientAppliedGroundHF4e;
    // Do not re-balance the approved deep-night/full-day material merely
    // because it is viewed from a different height. Only a solar front.
    float aerialFrontWindowHF4e(vec3 radial,vec3 siteRadial){
      float front=0.0;
      for(int slot=0;slot<3;slot++){
        vec4 star=uAerialStellarDirectionsHF4d[slot];
        if(star.w<=0.0)continue;
        float a=dot(radial,star.xyz),b=dot(siteRadial,star.xyz);
        front=max(front,a*b<=0.0?1.0:1.0-smoothstep(.08,.20,min(abs(a),abs(b))));
      }
      return front;
    }
  `).replace(begin,`${begin}
    #if defined( RE_Direct )
    if(uAerialStellarEnabledHF4d>0.5){
      vec3 aerialRadialHF4d=normalize(vColvisTerrainViewPositionT7l-uColvisTerrainBodyCenterViewT7l);
      float aerialBlendHF4d=smoothstep(${AERIAL_STELLAR_NEAR_HF4d},${AERIAL_STELLAR_FAR_HF4d},length(aerialRadialHF4d-uColvisTerrainNormalViewT7l));
      for(int aerialSlotHF4d=0;aerialSlotHF4d<3;aerialSlotHF4d++){
        vec4 aerialStarHF4d=uAerialStellarDirectionsHF4d[aerialSlotHF4d];
        if(aerialStarHF4d.w<=0.0)continue;
        float aerialAltitudeHF4d=dot(aerialRadialHF4d,aerialStarHF4d.xyz);
        float aerialHorizonHF4d=smoothstep(-aerialStarHF4d.w,aerialStarHF4d.w,aerialAltitudeHF4d);
        IncidentLight aerialIncidentHF4d;
        aerialIncidentHF4d.direction=aerialStarHF4d.xyz;
        aerialIncidentHF4d.color=(uAerialStellarFullHF4d[aerialSlotHF4d]*aerialHorizonHF4d-uAerialStellarAppliedHF4d[aerialSlotHF4d])*aerialBlendHF4d;
        aerialIncidentHF4d.visible=true;
        RE_Direct(aerialIncidentHF4d, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
      }
      reflectedLight.directDiffuse=max(reflectedLight.directDiffuse,vec3(0.0));
      reflectedLight.directSpecular=max(reflectedLight.directSpecular,vec3(0.0));
    }
    #endif
  `);
  // Correct only the controlled hemisphere's above-floor component. Keep
  // the other irradiance (planetshine, orbital fill and any lightmaps).
  // The legacy planetary mask is also radial in the aerial parcel, so a
  // sloped surface cannot move the day/night boundary by its mesh normal.
  return patched.replace('#include <lights_fragment_end>',`
    #if defined( RE_IndirectDiffuse )
    if(uAerialStellarEnabledHF4d>0.5 && uAerialAmbientEnabledHF4e>0.5){
      vec3 radialHF4e=normalize(vColvisTerrainViewPositionT7l-uColvisTerrainBodyCenterViewT7l);
      float blendHF4e=smoothstep(${AERIAL_STELLAR_NEAR_HF4d},${AERIAL_STELLAR_FAR_HF4d},length(radialHF4e-uColvisTerrainNormalViewT7l))*aerialFrontWindowHF4e(radialHF4e,uColvisTerrainNormalViewT7l);
      vec3 exposureHF4e=vec3(0.0);
      for(int slotHF4e=0;slotHF4e<3;slotHF4e++){
        vec4 starHF4e=uAerialStellarDirectionsHF4d[slotHF4e];
        if(starHF4e.w<=0.0)continue;
        float altitudeHF4e=dot(radialHF4e,starHF4e.xyz);
        float directHF4e=smoothstep(-starHF4e.w,starHF4e.w,altitudeHF4e);
        float diffuseHF4e=mix(directHF4e,.82*directHF4e+.18*smoothstep(-.10,.12,altitudeHF4e),uAerialAtmosphereHF4e);
        exposureHF4e+=uAerialStellarDiffuseHF4e[slotHF4e]*diffuseHF4e;
      }
      float hemisphereHF4e=clamp(.5+.5*dot(geometryNormal,uAerialAmbientDirectionHF4e),0.0,1.0);
      vec3 appliedHF4e=mix(uAerialAmbientAppliedGroundHF4e,uAerialAmbientAppliedSkyHF4e,hemisphereHF4e);
      vec3 desiredHF4e=mix(uAerialAmbientFullGroundHF4e,uAerialAmbientFullSkyHF4e,hemisphereHF4e)*clamp(exposureHF4e,0.0,1.0);
      irradiance=max(vec3(0.0),irradiance+(desiredHF4e-appliedHF4e)*blendHF4e);
    }
    #endif
    #include <lights_fragment_end>
  `).replace('float genesisTerminatorWidth = max(0.008, uGenesisTerminatorSoftness);',`
    if(uAerialStellarEnabledHF4d>0.5){
      vec3 radialMaskHF4e=normalize(vColvisTerrainViewPositionT7l-uColvisTerrainBodyCenterViewT7l);
      float maskBlendHF4e=smoothstep(${AERIAL_STELLAR_NEAR_HF4d},${AERIAL_STELLAR_FAR_HF4d},length(radialMaskHF4e-uColvisTerrainNormalViewT7l))*aerialFrontWindowHF4e(radialMaskHF4e,uColvisTerrainNormalViewT7l);
      genesisGeometricNormal=normalize(mix(genesisGeometricNormal,radialMaskHF4e,maskBlendHF4e));
    }
    float genesisTerminatorWidth = max(0.008, uGenesisTerminatorSoftness);
  `);
}
