import * as THREE from 'three';
import { ECLIPSE_GLSL_R8, ECLIPSE_MAX_OCCULTORS_R8, ECLIPSE_MAX_RINGS_R8, ECLIPSE_MAX_BANDS_R8, eclipseRingTransmissionR8, EclipseIndexR8, eclipseCandidatesR8, eclipseTransmissionR8, type EclipseSphereR8, type EclipseRingR8, type EclipsePointR8 } from './system-scene-eclipses-orbvis1r8';

/** Opt-in orbital material uniforms. Never constructed by scientific-body-preview. */
export interface EclipseBindingR8 {
  readonly centerView: THREE.Vector3;
  readonly receiverRadius: {value:number};
  readonly sources: THREE.Vector4[];
  readonly occultors: THREE.Vector4[];
  readonly counts: THREE.Vector3;
  readonly centerTransmission: THREE.Vector3;
  readonly homeSlots: THREE.Vector2;
  readonly ringCount:{value:number};
  readonly ringCenters:THREE.Vector4[];
  readonly ringNormals:THREE.Vector4[];
  readonly ringBands:THREE.Vector3[];
  readonly diagnostics: {sourceId:string;slot:number;transmission:number;kind:string;sourceAngularRadius:number;ringTransmission:number;occluders:readonly string[];candidateCount:number;discardedCount:number}[];
}
export function createEclipseBindingR8():EclipseBindingR8 {
  return {centerView:new THREE.Vector3(),receiverRadius:{value:0},sources:Array.from({length:3},()=>new THREE.Vector4()),
    occultors:Array.from({length:3*ECLIPSE_MAX_OCCULTORS_R8},()=>new THREE.Vector4()),
    counts:new THREE.Vector3(),centerTransmission:new THREE.Vector3(1,1,1),homeSlots:new THREE.Vector2(-1,-1),ringCount:{value:0},ringCenters:Array.from({length:ECLIPSE_MAX_RINGS_R8},()=>new THREE.Vector4()),ringNormals:Array.from({length:ECLIPSE_MAX_RINGS_R8},()=>new THREE.Vector4()),ringBands:Array.from({length:ECLIPSE_MAX_RINGS_R8*ECLIPSE_MAX_BANDS_R8},()=>new THREE.Vector3()),diagnostics:[]};
}
export function updateEclipseBindingR8(binding:EclipseBindingR8,receiver:EclipseSphereR8,
  sources:readonly (EclipseSphereR8|undefined)[],objects:readonly EclipseSphereR8[]|EclipseIndexR8,view:THREE.Matrix4,
  homeIds:readonly string[],includeReceiver=false,rings:readonly EclipseRingR8[]=[],excludeRingId?:string):void {
  binding.centerView.set(...receiver.center).applyMatrix4(view);
  binding.receiverRadius.value=receiver.radius;
  binding.counts.set(0,0,0);binding.centerTransmission.set(1,1,1);binding.homeSlots.set(-1,-1);
  binding.diagnostics.length=0;
  const scratch=new THREE.Vector3();
  const pack=(target:THREE.Vector4,sphere:EclipseSphereR8)=>{
    // Transform relative positions, not absolute distant world coordinates.
    scratch.set(sphere.center[0]-receiver.center[0],sphere.center[1]-receiver.center[1],sphere.center[2]-receiver.center[2]);
    const e=view.elements,x=scratch.x,y=scratch.y,z=scratch.z;
    target.set(e[0]!*x+e[4]!*y+e[8]!*z,e[1]!*x+e[5]!*y+e[9]!*z,e[2]!*x+e[6]!*y+e[10]!*z,sphere.radius);
  };
  const selectedRings=rings.filter(r=>r.id!==excludeRingId && sources.some(source=>source && eclipseCandidatesR8(receiver,source,[r],true).length>0))
    .sort((a,b)=>a.id===receiver.id?-1:b.id===receiver.id?1:b.radius/Math.max(b.radius,Math.hypot(...b.center.map((x,k)=>x-receiver.center[k]!)))-a.radius/Math.max(a.radius,Math.hypot(...a.center.map((x,k)=>x-receiver.center[k]!)))).slice(0,ECLIPSE_MAX_RINGS_R8);
  binding.ringCount.value=selectedRings.length;
  for(let i=0;i<selectedRings.length;i++){
    const ring=selectedRings[i]!;pack(binding.ringCenters[i]!,ring);
    scratch.set(...ring.normal).transformDirection(view);
    binding.ringNormals[i]!.set(scratch.x,scratch.y,scratch.z,Math.min(ring.bands.length,ECLIPSE_MAX_BANDS_R8));
    for(let j=0;j<Math.min(ring.bands.length,ECLIPSE_MAX_BANDS_R8);j++){const band=ring.bands[j]!;binding.ringBands[i*ECLIPSE_MAX_BANDS_R8+j]!.set(band.inner,band.outer,band.opacity);}
  }
  for(let i=0;i<3;i++) {
    const source=sources[i]; if(!source){binding.sources[i]!.set(0,0,0,0);continue;}
    pack(binding.sources[i]!,source);
    for(let j=0;j<Math.min(2,homeIds.length);j++)if(homeIds[j]===source.id)binding.homeSlots.setComponent(j,i);
    const candidates=eclipseCandidatesR8(receiver,source,objects instanceof EclipseIndexR8?objects.query(receiver,source):objects,includeReceiver);
    // Own host is the primary occluder for rings and orbiting assets.
    if(includeReceiver){const host=candidates.findIndex(b=>b.id===receiver.id);if(host>0)candidates.unshift(...candidates.splice(host,1));}
    const selected=candidates.slice(0,ECLIPSE_MAX_OCCULTORS_R8);
    binding.counts.setComponent(i,selected.length);
    for(let j=0;j<selected.length;j++)pack(binding.occultors[i*ECLIPSE_MAX_OCCULTORS_R8+j]!,selected[j]!);
    const result=eclipseTransmissionR8(receiver.center,source,selected.filter(b=>b.id!==receiver.id));
    const ringTransmission=eclipseRingTransmissionR8(receiver.center,source,selectedRings);
    const transmission=result.transmission*ringTransmission;
    binding.centerTransmission.setComponent(i,transmission);
    binding.diagnostics.push({sourceId:source.id,slot:i,transmission,kind:result.kind,sourceAngularRadius:Math.asin(Math.min(1,source.radius/Math.max(source.radius,Math.hypot(...source.center.map((x,k)=>x-receiver.center[k]!))))),ringTransmission,occluders:result.occluders,candidateCount:candidates.length,discardedCount:candidates.length-selected.length});
  }
}
function uniformsR8(b:EclipseBindingR8) {
  return {uGenesisR8CenterView:{value:b.centerView},uGenesisR8Sources:{value:b.sources},uGenesisR8Occultors:{value:b.occultors},uGenesisR8Counts:{value:b.counts},uGenesisR8HomeSlots:{value:b.homeSlots},uGenesisR8RingCount:b.ringCount,uGenesisR8RingCenters:{value:b.ringCenters},uGenesisR8RingNormals:{value:b.ringNormals},uGenesisR8RingBands:{value:b.ringBands}};
}
/** HF2: the transparent planetary layers are a compositing approximation, not
 * independent opaque shadow receivers. Use the same camera ray / visible core
 * intersection for the eclipse field only. Outside the core silhouette use
 * its continuous tangent continuation, never a second shell-sized shadow.
 * The ordinary normal, Fresnel, ray depth and stellar directions are untouched. */
export const ECLIPSE_OPTICAL_PROJECTION_GLSL_HF2 = `
uniform float uGenesisR8ReceiverRadius;
vec3 genesisHF2OpticalPoint(vec3 pointView) {
  float radius = uGenesisR8ReceiverRadius;
  vec3 center = uGenesisR8CenterView;
  if (radius <= 0.0 || length(center) <= radius || length(pointView) <= 0.0) return pointView;
  vec3 ray = normalize(pointView);
  float along = dot(center, ray);
  if (along <= 0.0) return pointView;
  vec3 offset = cross(ray, cross(ray, center));
  float impact = length(offset);
  if (impact <= radius) {
    float chord = sqrt(max(0.0, (radius-impact)*(radius+impact)));
    return center + offset - ray*chord;
  }
  return center + offset*(radius/impact);
}
`;
const common='#include <common>';
const opaque='#include <opaque_fragment>';
/** The native single-star point-light loop stays authoritative. Only the
 * incident light is attenuated; the existing PBR, maps and emission remain. */
export function patchEclipseStandardFragmentR8(fragment:string,physicalDirect:boolean,lightChunk:string):string {
  if(!fragment.includes(common)||!fragment.includes(opaque))throw new Error('R8 requires standard material shader markers');
  let result=fragment.replace(common,`${common}\n${ECLIPSE_GLSL_R8}\nuniform vec2 uGenesisR8HomeSlots;`);
  if(physicalDirect){
    const marker='float weight = max(0.0, uGenesisLightWeights[genesisR7Index]);';
    if(!result.includes(marker))throw new Error('R8 requires R7 directional contribution');
    result=result.replace('float genesisR7Day = 0.0;','vec3 genesisR8T = genesisR8Transmissions(geometryPosition);\nfloat genesisR7Day = 0.0;').replace(marker,`${marker}\nweight *= genesisR8T[genesisR7Index];`);
  }else{
    const marker='#include <lights_fragment_begin>';
    const pointCall=/getPointLightInfo\s*\([^;]+\)\s*;/g;
    if(!result.includes(marker)||!lightChunk.match(pointCall)||!lightChunk.includes('IncidentLight directLight;'))throw new Error('R8 requires native point-light chunk');
    result=result.replace(marker,lightChunk.replace('IncidentLight directLight;', 'IncidentLight directLight;\nvec3 genesisR8T = genesisR8Transmissions(geometryPosition);').replace(pointCall,call=>`${call}\n directLight.color *= genesisR8T.x;`));
    // Existing ambient/hemisphere inspection fill is not a stellar emitter.
    // Fade it to the old night floor during a total eclipse, without touching emission.
    result=result.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= mix(uGenesisNightFloor,1.0,genesisR8T.x);\nreflectedLight.indirectSpecular *= mix(uGenesisNightFloor,1.0,genesisR8T.x);`);
  }
  // Use effective weights in terminator, twilight and city-light computation.
  // In legacy single-star shading preserve its original pre-eclipse night mask,
  // otherwise the same direct light would be attenuated twice.
  const marker='float genesisWeight0 = max(uGenesisLightWeights.x, 0.0);';
  if(!result.includes(marker))throw new Error('R8 missing day/night mask');

  for(const [i,c] of ['x','y','z'].entries())result=result.replace(`float genesisWeight${i} = max(uGenesisLightWeights.${c}, 0.0);`,`float genesisWeight${i} = max(uGenesisLightWeights.${c}, 0.0) * genesisR8T.${c};`);
  if(!physicalDirect){
    result=result.replace('float genesisNightVisibility = mix(uGenesisNightFloor, 1.0, genesisDayFactor);',`float genesisR8OriginalDay = clamp(genesisDayFactor0*uGenesisLightWeights.x + genesisDayFactor1*uGenesisLightWeights.y + genesisDayFactor2*uGenesisLightWeights.z,0.0,1.0);\nfloat genesisNightVisibility = mix(uGenesisNightFloor, 1.0, genesisR8OriginalDay);`);
    result=result.replace('0.12 * (1.0 - genesisDayFactor)','0.12 * (1.0 - genesisR8OriginalDay)');
    result=result.replace('vec3 genesisStellarTint = mix(vec3(1.0), genesisHostLightColor, uGenesisHostColorBlend);',`vec3 genesisR8OriginalTint = (uGenesisLightColors[0]*genesisDayFactor0*uGenesisLightWeights.x + uGenesisLightColors[1]*genesisDayFactor1*uGenesisLightWeights.y + uGenesisLightColors[2]*genesisDayFactor2*uGenesisLightWeights.z)/max(0.0001,genesisDayFactor0*uGenesisLightWeights.x+genesisDayFactor1*uGenesisLightWeights.y+genesisDayFactor2*uGenesisLightWeights.z);\nvec3 genesisStellarTint = mix(vec3(1.0), genesisR8OriginalTint, uGenesisHostColorBlend);`);
  }
  result=result.replace('float genesisHomeDayFactor = max(genesisHomeDay0, genesisHomeDay1);',`if(uGenesisR8HomeSlots.x>=0.0) genesisHomeDay0 *= genesisR8T[int(uGenesisR8HomeSlots.x)];\nif(uGenesisR8HomeSlots.y>=0.0) genesisHomeDay1 *= genesisR8T[int(uGenesisR8HomeSlots.y)];\nfloat genesisHomeDayFactor = max(genesisHomeDay0, genesisHomeDay1);`);
  return result;
}
export function installEclipseStandardR8(material:THREE.MeshStandardMaterial,binding:EclipseBindingR8,physicalDirect:boolean,reflectiveRingEmission=false,planetOpticalLayer=false):void {
  const upstream=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
    upstream.call(material,shader,renderer);
    Object.assign(shader.uniforms,uniformsR8(binding));
    shader.fragmentShader=patchEclipseStandardFragmentR8(shader.fragmentShader,physicalDirect,THREE.ShaderChunk.lights_fragment_begin);
    if(planetOpticalLayer){
      shader.uniforms['uGenesisR8ReceiverRadius']=binding.receiverRadius;
      shader.fragmentShader=shader.fragmentShader
        .replace(ECLIPSE_GLSL_R8,`${ECLIPSE_GLSL_R8}\n${ECLIPSE_OPTICAL_PROJECTION_GLSL_HF2}`)
        .replace('genesisR8Transmissions(geometryPosition)','genesisR8Transmissions(genesisHF2OpticalPoint(geometryPosition))');
    }
    // Natural ring bands use an authored emissive term to imitate scattered
    // light. Unlike city lamps, this is reflected energy, so it must fade.
    if(reflectiveRingEmission) shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\n totalEmissiveRadiance *= clamp(dot(uGenesisLightWeights,genesisR8T)/max(0.00001,dot(uGenesisLightWeights,vec3(1.0))),0.0,1.0);`);
  };
  material.customProgramCacheKey=()=>`${key}|ORBVIS1R8-ECLIPSE${reflectiveRingEmission?"-RING":""}${planetOpticalLayer?"-HF2-OPTICAL":""}`;
  material.needsUpdate=true;
}
/** Both authored atmosphere shells use the same view-position vertex marker. */
export function installEclipseAtmosphereR8(material:THREE.ShaderMaterial,binding:EclipseBindingR8):void {
  const marker='void main() {',vertexMarker='gl_Position = projectionMatrix * genesisViewPosition;';
  if(!material.vertexShader.includes(vertexMarker)||!material.fragmentShader.includes(marker))throw new Error('R8 atmosphere shader markers missing');
  Object.assign(material.uniforms,uniformsR8(binding));
  material.vertexShader=material.vertexShader.replace(marker,`varying vec3 vGenesisR8Position;\n${marker}`).replace(vertexMarker,`vGenesisR8Position=genesisViewPosition.xyz;\n${vertexMarker}`);
  // Replace only executable uses of the weight uniform, not the declaration.
  const planetShell=material.fragmentShader.includes('uniform float uGenesisCoreRadiusRatio;');
  if(planetShell) material.uniforms['uGenesisR8ReceiverRadius']=binding.receiverRadius;
  const index=material.fragmentShader.indexOf(marker);
  material.fragmentShader=material.fragmentShader.slice(0,index)+`varying vec3 vGenesisR8Position;\n${ECLIPSE_GLSL_R8}\n${planetShell?ECLIPSE_OPTICAL_PROJECTION_GLSL_HF2:""}\n${marker}\nvec3 genesisR8Weights=uGenesisLightWeights*genesisR8Transmissions(${planetShell?"genesisHF2OpticalPoint(vGenesisR8Position)":"vGenesisR8Position"});\nfloat genesisR8Availability=clamp(dot(genesisR8Weights,vec3(1.0))/max(0.00001,dot(uGenesisLightWeights,vec3(1.0))),0.0,1.0);\n`+material.fragmentShader.slice(index+marker.length).replace(/uGenesisLightWeights/g,'genesisR8Weights').replace('0.08 + 0.92 * genesisDay','0.08 * genesisR8Availability + 0.92 * genesisDay').replace('mix(0.08, 1.0, genesisMoonDay)','mix(0.08 * genesisR8Availability, 1.0, genesisMoonDay)');
  if(planetShell){
    const output='gl_FragColor = vec4(genesisTint, genesisAlpha);';
    if(!material.fragmentShader.includes(output)) throw new Error('HF2 planetary atmosphere output marker missing');
    material.fragmentShader=material.fragmentShader.replace(output,`// HF2: optical extinction is not a light source. On the disk a shadow
  // must not punch a transparent hole in the haze. Keep the unoccluded
  // optical alpha, scale the scattering RGB to retain its attenuated energy.
  float hf2Day = clamp(dot(vec3(genesisDay0, genesisDay1, genesisDay2), max(uGenesisLightWeights, vec3(0.0))), 0.0, 1.0);
  float hf2Twilight = clamp(dot(vec3(genesisTwilight0, genesisTwilight1, genesisTwilight2), max(uGenesisLightWeights, vec3(0.0))), 0.0, 1.0);
  float hf2Illumination = 0.08 + 0.92 * hf2Day;
  float hf2Veil = uGenesisFrontHaze * (0.18 + 0.25 * genesisLimb) * hf2Illumination * mix(1.0, 0.35, genesisClarity);
  float hf2Limb = genesisLimb * uGenesisRimStrength * hf2Illumination * 0.48;
  float hf2TwilightScatter = genesisLimb * hf2Twilight * uGenesisTwilightGlow * 0.20;
  float hf2Alpha = clamp((gl_FrontFacing
    ? hf2Veil + genesisOpticalDepth * hf2Illumination + hf2Limb + hf2TwilightScatter
    : genesisOpticalDepth * 0.32 + hf2Limb * 0.34 + hf2TwilightScatter * 0.42) * genesisEdgeFeather, 0.0, 0.82);
  vec3 hf2Ray = normalize(vGenesisR8Position);
  float hf2Impact = length(cross(hf2Ray, uGenesisR8CenterView));
  // Fade extinction protection into the off-disk halo rather than introducing a hard rim.
  float hf2Radius = uGenesisR8ReceiverRadius;
  float hf2Disk = hf2Radius > 0.0 && length(uGenesisR8CenterView) > hf2Radius && dot(hf2Ray, uGenesisR8CenterView)>0.0
    ? 1.0 - smoothstep(hf2Radius, hf2Radius*1.025, hf2Impact) : 0.0;
  float hf2CompositeAlpha = mix(genesisAlpha, max(genesisAlpha, hf2Alpha), hf2Disk);
  // With no eclipse, preserve the original color and opacity exactly.
  if(any(lessThan(genesisR8Weights, uGenesisLightWeights)) && hf2CompositeAlpha > genesisAlpha && hf2CompositeAlpha > 0.0) {
    genesisTint *= genesisAlpha / hf2CompositeAlpha;
    genesisAlpha = hf2CompositeAlpha;
  }
  ${output}`);
  }
  material.needsUpdate=true;
}

/** CPU point transmission for existing colonial lamps. The same packed solid
 * geometry is used; view-space positions are transformed together. */
export function eclipsePointWeightsR8(binding:EclipseBindingR8,point:THREE.Vector3,weights:THREE.Vector3,out:THREE.Vector3):THREE.Vector3 {
  const p:EclipsePointR8=[point.x-binding.centerView.x,point.y-binding.centerView.y,point.z-binding.centerView.z];
  out.copy(weights);
  for(let i=0;i<3;i++){
    if(weights.getComponent(i)<=0)continue;
    const source=binding.sources[i]!;
    const sphere:EclipseSphereR8={id:'source',center:[source.x,source.y,source.z],radius:source.w};
    const objects:EclipseSphereR8[]=[];
    for(let j=0;j<binding.counts.getComponent(i);j++){const b=binding.occultors[i*ECLIPSE_MAX_OCCULTORS_R8+j]!;objects.push({id:String(j),center:[b.x,b.y,b.z],radius:b.w});}
    const rings:EclipseRingR8[]=[];
    for(let j=0;j<binding.ringCount.value;j++){const c=binding.ringCenters[j]!,n=binding.ringNormals[j]!;rings.push({id:String(j),center:[c.x,c.y,c.z],radius:c.w,normal:[n.x,n.y,n.z],bands:Array.from({length:n.w},(_,k)=>{const b=binding.ringBands[j*ECLIPSE_MAX_BANDS_R8+k]!;return {inner:b.x,outer:b.y,opacity:b.z};})});}
    out.setComponent(i,weights.getComponent(i)*eclipseTransmissionR8(p,sphere,objects).transmission*eclipseRingTransmissionR8(p,sphere,rings));
  }
  return out;
}
