/** Procedural metropolitan emission. One dynamic night scalar and one static seed per building; no window mesh,
 * texture allocation, bloom pass, point lights or terrain queries required. */
// HF6f-R7: ordinary facade radiance stays bounded; rare architectural accents
// have their own HDR budget. Stable city palettes, no screen-space random noise.
export const HF6F_R2_EMISSION_GAIN={ADVANCED:0.26,VERY_ADVANCED:0.36} as const;
export const HF6F_R3_EMISSION_CAP={ADVANCED:0.18,VERY_ADVANCED:0.24} as const;
export const HF6F_R3_DUTY={columns:.38,floors:.32,belt:.045,ribs:.025,crown:.14,rings:.12,spokes:.035} as const;

/** CPU reference of the periodic box-filter used by the GPU. Exported for tests.
 * A subpixel window retains its fractional contribution rather than vanishing. */
export function metroPulseCoverageHF6fR2(x:number,duty:number,width:number):number{
 const w=Math.max(.0001,width),integral=(v:number)=>Math.floor(v)*duty+Math.min(v-Math.floor(v),duty);
 return Math.max(0,Math.min(1,(integral(x+w*.5)-integral(x-w*.5))/w));
}
/** Stable seed independent of region, LOD, camera and astronomical time. */
export function metroEmissionSeedHF6fR5(seed:number):number{
 let x=seed>>>0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);x=(x^(x>>>16))>>>0;
 return (x&65535)/65536;
}
/** Stable hierarchy: conventional / neon / signature / landmark. */
export function metroRoleHF6fR7(seed:number):0|1|2|3{
 return seed<.55?0:seed<.85?1:seed<.97?2:3;
}
export function metroCityPaletteHF6fR7(seed:number):number{
 return Math.min(2,Math.floor(metroEmissionSeedHF6fR5(seed^0x15c49d)*3));
}
// Linear RGB. Two dominant hues and one rare complementary accent per city.
export const HF6F_R7_PALETTES=[
 [[.015,.68,1],[.62,.015,1],[1,.035,.28]],
 [[.025,.22,1],[1,.012,.48],[.025,1,.78]],
 [[.46,.025,1],[.015,.78,1],[1,.24,.015]]
] as const;
export function metroAccentColorHF6fR7(city:number,seed:number):readonly [number,number,number]{
 const pick=(seed*17.0)%1;
 return HF6F_R7_PALETTES[city===1?1:city===2?2:0][pick<.52?0:pick<.9?1:2];
}
export const HF6F_R7_ACCENT_CAP=[0,.68,1.35,2.1] as const;
export function patchMetroEmissionVertexHF6fR2(source:string):string{
 return 'attribute vec3 hfMetroEmissionUV; attribute float hfMetroNight; attribute float hfMetroSeed; attribute float hfMetroCity; varying vec3 vHfMetroLocal; varying float vHfMetroCity; varying vec3 vHfMetroUV; varying float vHfMetroNight; varying float vHfMetroSeed;\n'+source.replace('#include <begin_vertex>','#include <begin_vertex>\nvHfMetroUV=hfMetroEmissionUV; vHfMetroNight=hfMetroNight; vHfMetroSeed=hfMetroSeed; vHfMetroCity=hfMetroCity; vHfMetroLocal=position;');
}
export function patchMetroEmissionFragmentHF6fR2(source:string,very:boolean):string{
 const gain=(very?HF6F_R2_EMISSION_GAIN.VERY_ADVANCED:HF6F_R2_EMISSION_GAIN.ADVANCED).toFixed(2);
 const cap=(very?HF6F_R3_EMISSION_CAP.VERY_ADVANCED:HF6F_R3_EMISSION_CAP.ADVANCED).toFixed(2);
 const rows=very?'32.0':'24.0',cols=very?'5.0':'4.0';
 const duty=HF6F_R3_DUTY;
 return `varying vec3 vHfMetroLocal; varying float vHfMetroCity; varying vec3 vHfMetroUV; varying float vHfMetroNight; varying float vHfMetroSeed;
 uniform vec3 uHfMetroCool; uniform vec3 uHfMetroWarm;
 float hfMetroIntegral(float x,float duty){return floor(x)*duty+min(fract(x),duty);}
 float hfMetroPulse(float x,float duty){
  float w=max(fwidth(x),0.0001);
  return clamp((hfMetroIntegral(x+w*0.5,duty)-hfMetroIntegral(x-w*0.5,duty))/w,0.0,1.0);
 }
 // No time or screen position in these hashes: fixed lights per building.
 float hfMetroHash(vec3 v){
  v=fract(v*vec3(0.1031,0.1030,0.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
 }
 vec3 hfMetroNeon(float city,float seed){
  float pick=fract(seed*17.0);
  if(city<0.5)return pick<0.52?vec3(0.015,0.68,1.0):pick<0.9?vec3(0.62,0.015,1.0):vec3(1.0,0.035,0.28);
  if(city<1.5)return pick<0.52?vec3(0.025,0.22,1.0):pick<0.9?vec3(1.0,0.012,0.48):vec3(0.025,1.0,0.78);
  return pick<0.52?vec3(0.46,0.025,1.0):pick<0.9?vec3(0.015,0.78,1.0):vec3(1.0,0.24,0.015);
 }
 // Ordinary windows use the previous area-weighted filter. Architectural
 // accents have a separate, sparse mask and radiance cap.
 vec3 hfMetroEmission(){
  vec3 p=vHfMetroUV;
  float seed=vHfMetroSeed;
  float role=step(0.55,seed)+step(0.85,seed)+step(0.97,seed);
  float y=clamp(vHfMetroLocal.y+0.5,0.0,1.0);
  vec2 grid=vec2(p.x*${cols}+0.18,p.y*${rows}+0.12);
  vec2 cell=floor(grid);
  float footprint=max(fwidth(grid.x),fwidth(grid.y));
  float detail=1.0-smoothstep(0.30,1.25,footprint);
  float columns=hfMetroPulse(grid.x,${duty.columns.toFixed(3)});
  float floors=hfMetroPulse(grid.y,${duty.floors.toFixed(3)});
  float windowGain=mix(0.25,1.5,hfMetroHash(vec3(cell,seed*127.0+23.0)));
  float lit=step(0.22,hfMetroHash(vec3(cell+vec2(13.0,29.0),seed*127.0+9.0)));
  float warm=step(0.76,hfMetroHash(vec3(cell+vec2(5.0,11.0),seed*127.0+41.0)));
  vec3 neutral=mix(uHfMetroCool,uHfMetroWarm,mix(0.24,warm,detail));
  float buildingGain=mix(0.62,1.12,hfMetroHash(vec3(seed*127.0,7.3,29.1)));
  float roofRing=hfMetroPulse(length(p.xy)*3.0+0.12,${duty.rings.toFixed(3)});
  vec3 base=neutral*(p.z>0.5?roofRing*0.16:columns*floors*mix(0.69,lit*windowGain,detail))*buildingGain*${gain};
  float peak=max(base.r,max(base.g,base.b));
  base*=min(1.0,${cap}/max(peak,0.0001));
  // Accents: thin continuous vertical ribs, a few high-level bands,
  // rare panels on a single side, and genuinely bright tower beacons.
  float ribs=max(hfMetroPulse(p.x+0.035,0.070),hfMetroPulse(p.x+0.965,0.070));
  float spine=hfMetroPulse(p.x+0.52,0.055);
  float bands=hfMetroPulse(y*4.0+0.20,0.045);
  float crown=hfMetroPulse(y*8.0+0.28,0.10)*smoothstep(0.68,0.86,y);
  float tip=smoothstep(0.94,0.985,y);
  float panelX=smoothstep(0.16,0.21,p.x)*(1.0-smoothstep(0.70,0.75,p.x));
  float panelY=smoothstep(0.42,0.46,y)*(1.0-smoothstep(0.65,0.69,y));
  float panelFace=step(0.02,vHfMetroLocal.z)*step(abs(vHfMetroLocal.x),abs(vHfMetroLocal.z)*0.82);
  float glyph=hfMetroPulse(p.x*3.0+y*2.0,0.16)*hfMetroPulse(y*24.0,0.60);
  float panel=panelX*panelY*panelFace*glyph;
  float variant=hfMetroHash(vec3(seed*127.0,71.0,13.0));
  float accent=0.0;
  if(role>0.5)accent=max(ribs*0.30*smoothstep(0.26,0.50,y),crown*0.65);
  if(role>1.5)accent=max(accent,max(spine*0.68*smoothstep(0.12,0.24,y),max(bands*0.52,panel*0.90)));
  if(role>2.5)accent=max(accent,max(tip,spine*0.82));
  if(role>1.5)accent=max(accent,tip*mix(0.42,0.82,variant));
  if(p.z>0.5)accent=role<0.5?0.0:max(roofRing*(role>1.5?0.84:0.36),tip*step(1.5,role)*0.45);
  float accentCap=role<0.5?0.0:role<1.5?0.68:role<2.5?1.35:2.1;
  vec3 neon=hfMetroNeon(vHfMetroCity,seed);
  vec3 special=neon*accent*accentCap*mix(0.72,1.0,variant)*${very?'1.0':'0.80'};
  // Prevent neutral window radiance from whitening the colored accent.
  vec3 emission=base*(1.0-clamp(accent*1.35,0.0,1.0))+special;
  return emission*clamp(vHfMetroNight,0.0,1.0)*step(-0.5,p.z);
 }
 `+source.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += hfMetroEmission();');
}

/** R8 keeps window radiance dark, emphasizes sparse high-energy accents and
 * approximates warm street bounce on the lowest floors. No global lighting. */
export function patchMetroEmissionFragmentHF6fR8(source:string,very:boolean):string{
 return patchMetroEmissionFragmentHF6fR2(source,very)
  .replace('float lit=step(0.22,','float lit=step(0.46,')
  .replace('mix(0.69,lit*windowGain,detail)','mix(0.48,lit*windowGain,detail)')
  .replace('float ribs=max(hfMetroPulse(p.x+0.035,0.070),hfMetroPulse(p.x+0.965,0.070));','float ribs=max(hfMetroPulse(p.x+0.022,0.044),hfMetroPulse(p.x+0.978,0.044));')
  .replace('float spine=hfMetroPulse(p.x+0.52,0.055);','float spine=hfMetroPulse(p.x+0.52,0.055);')
  .replace('float crown=hfMetroPulse(y*8.0+0.28,0.10)*smoothstep(0.68,0.86,y);','float crown=hfMetroPulse(y*5.0+0.28,0.10)*smoothstep(0.76,0.91,y);')
  .replace('float bands=hfMetroPulse(y*4.0+0.20,0.045);','float bands=hfMetroPulse(y*4.0+0.20,0.022);')
  .replace('float tip=smoothstep(0.94,0.985,y);','float tip=smoothstep(0.955,0.990,y);')
  .replace('float accentCap=role<0.5?0.0:role<1.5?0.68:role<2.5?1.35:2.1;','float accentCap=role<0.5?0.0:role<1.5?1.05:role<2.5?2.45:3.60;')
  .replace('ribs*0.30*smoothstep(0.26,0.50,y),crown*0.65','ribs*0.24*smoothstep(0.26,0.50,y),crown*0.80')
  .replace('vec3 emission=base*(1.0-clamp(accent*1.35,0.0,1.0))+special;',
   'vec3 streetBounce=vec3(0.055,0.012,0.002)*exp(-y*10.0)*(1.0-step(0.5,p.z));\n  vec3 emission=base*(1.0-clamp(accent*1.35,0.0,1.0))+special+streetBounce;');
}
