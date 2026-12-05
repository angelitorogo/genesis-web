/** DYSON.6-HF18: bounded, presentation-only atmospheric PSF for the Dyson overlay.
 * This is an optical approximation, not an irradiance or atmospheric chemistry model. */
import type {Color, SpriteMaterial} from 'three';

const unit=(value:number)=>Number.isFinite(value)?Math.min(1,Math.max(0,value)):0;

export function colsurfDysonAtmosphereHF18(hasAtmosphere:boolean,density01:number,
  altitudeRadians:number,cloudCover01:number,night01:number){
  if(!hasAtmosphere)return {blurTexels:0,opacity:1,veil:0};
  const elevation=Number.isFinite(altitudeRadians)?altitudeRadians:Math.PI/2;
  const sinElevation=Math.sin(Math.min(Math.PI/2,Math.max(0,elevation)));
  // Bounded slant path: thicker towards the horizon, never singular there.
  const slant=1/(.28+.72*sinElevation);
  const density=unit(density01);
  const strength=unit(density*(.30+.24*(slant-1)+.18*unit(cloudCover01)));
  return {blurTexels:6*strength,opacity:1-.30*strength,
    veil:.26*strength*(1-unit(night01))};
}

/** Install on the atmospheric overlay ONLY. Retain the native Sprite shader
 * (projection, normal alpha composition, colour space, clipping and depth).
 * All per-frame changes are uniforms; do not rebuild geometry or textures. */
export function bindColsurfDysonAtmosphereHF18(material:SpriteMaterial,textureSize:number){
  const uniforms={
    uColsurfDysonBlurStep:{value:0},
    uColsurfDysonVeil:{value:0},
    uColsurfDysonSkyTint:{value:material.color.clone()},
  };
  material.onBeforeCompile=(shader)=>{
    Object.assign(shader.uniforms,uniforms);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
uniform float uColsurfDysonBlurStep;
uniform float uColsurfDysonVeil;
uniform vec3 uColsurfDysonSkyTint;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
#ifdef USE_MAP
  // Alpha-weighted blur: empty cells must not contribute black RGB to edges.
  // 5x5 binomial kernel, normalized to preserve integrated alpha.
  vec4 dysonFiltered = vec4(0.0);
  for (int dy = -2; dy <= 2; dy++) {
    for (int dx = -2; dx <= 2; dx++) {
      float wx = dx == 0 ? 6.0 : (dx == -2 || dx == 2 ? 1.0 : 4.0);
      float wy = dy == 0 ? 6.0 : (dy == -2 || dy == 2 ? 1.0 : 4.0);
      float w = wx * wy / 256.0;
      vec4 cell = texture2D(map, vMapUv + vec2(float(dx), float(dy)) * uColsurfDysonBlurStep);
      dysonFiltered += vec4(cell.rgb * cell.a, cell.a) * w;
    }
  }
  vec3 dysonColor = dysonFiltered.rgb / max(dysonFiltered.a, 0.000001);
  // The actual sky tint is already in Three.js linear working colour space.
  diffuseColor *= vec4(mix(dysonColor, uColsurfDysonSkyTint, uColsurfDysonVeil), dysonFiltered.a);
#endif`);
  };
  material.customProgramCacheKey=()=> 'COLSURF.DYSON.HF18.atmosphere';
  material.needsUpdate=true;
  return (optics:ReturnType<typeof colsurfDysonAtmosphereHF18>,skyTint:Color)=>{
    uniforms.uColsurfDysonBlurStep.value=optics.blurTexels/(2*Math.max(1,textureSize));
    uniforms.uColsurfDysonVeil.value=optics.veil;
    uniforms.uColsurfDysonSkyTint.value.copy(skyTint);
  };
}
