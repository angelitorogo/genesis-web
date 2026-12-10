import * as THREE from 'three';
import { setOrbitalRingLuminairesHF2R4, type SystemSceneOrbitalRingVisualV1 } from './system-scene-artificial-satellites-visciv2';
import { installSystemSceneDayNightMaterialV1, type SystemScenePlanetLightBindingV1 } from './system-scene-atmosphere-material';
import { createV2BodyLightBinding, v2SmallBodyDayNightProfile } from './system-scene-v2-body-lighting';
import { updateEclipseBindingR8 } from './system-scene-eclipse-binding-orbvis1r8';
import { ECLIPSE_GLSL_R8, type EclipseSphereR8 } from './system-scene-eclipses-orbvis1r8';
import { HF2R3_ACTIVATION_GLSL, HF2R3_LAMP_MARKER } from './system-scene-orbital-irradiance-hf2r3';

/** A ring's metal is a PBR reflector, not a planetary day/night texture. Only
 * stationary standard-material meshes enter this path; lamps and moving craft
 * keep their existing contracts. The R8 shader computes per-source disk
 * transmission at the actual fragment, including instanced geometry. */
const installed = new WeakSet<SystemSceneOrbitalRingVisualV1>();
export const ORBITAL_HULL_LIGHT_HF2R2 = 'genesisOrbitalHullLightHF2R2';
export function hasOrbitalHullLightingHF2R2(ring: SystemSceneOrbitalRingVisualV1): boolean {
  return installed.has(ring);
}

/** Only canonical architectural batches. Never traverse traffic, satellites or Dyson. */
function lampMeshes(ring: SystemSceneOrbitalRingVisualV1): THREE.InstancedMesh[] {
  const meshes = (ring.architecturalLightsVISCIV6j ?? []).map(layer => layer.mesh);
  if (ring.nightBeaconsVISCIV6g) meshes.push(ring.nightBeaconsVISCIV6g);
  return meshes;
}

/** Basic lamps share the very same R8 receiver and weights as the metal.
 * mvPosition includes instanceMatrix, modelViewMatrix and the effective camera. */
export function patchOrbitalLampFragmentHF2R3(fragment: string): string {
  if (!fragment.includes('#include <common>') || !fragment.includes('#include <opaque_fragment>')) {
    throw new Error('HF2R3 requires BasicMaterial shader markers.');
  }
  return fragment.replace('#include <common>', `#include <common>
    varying vec3 vHF2R3LampView;
    uniform vec3 uGenesisLightWeights;
    uniform vec3 uHF2R3Irradiance;
    uniform vec3 uHF2R3LampDirections[3];
    uniform vec3 uHF2R3LampColors[3];
    ${ECLIPSE_GLSL_R8}`)
    .replace('#include <opaque_fragment>', `
    vec3 hf2r3T = genesisR8Transmissions(vHF2R3LampView);
    // HF2R4: permanent architectural emission. Only lens reflection depends
    // on stellar incidence and eclipses; no modulation of emitted light.
    vec3 hf2r3LensN = cross(dFdx(vHF2R3LampView), dFdy(vHF2R3LampView));
    hf2r3LensN /= max(length(hf2r3LensN),1e-20);
    vec3 hf2r3Lens = vec3(0.0);
    for(int hf2r3Slot=0; hf2r3Slot<3; hf2r3Slot++){
      if(uGenesisLightWeights[hf2r3Slot]<=0.0 || uGenesisR8Sources[hf2r3Slot].w<=0.0)continue;
      vec3 hf2r3Ray = uGenesisR8Sources[hf2r3Slot].xyz - (vHF2R3LampView-uGenesisR8CenterView);
      vec3 hf2r3Dir = uGenesisR8Sources[hf2r3Slot].w>0.0 && dot(hf2r3Ray,hf2r3Ray)>0.0
        ? normalize(hf2r3Ray) : normalize(uHF2R3LampDirections[hf2r3Slot]);
      hf2r3Lens += uHF2R3LampColors[hf2r3Slot] * (max(0.0,uGenesisLightWeights[hf2r3Slot])*hf2r3T[hf2r3Slot]*max(0.0,dot(hf2r3LensN,hf2r3Dir)));
    }
    outgoingLight += vec3(0.035,0.045,0.055)*clamp(hf2r3Lens,0.0,1.0);
    #include <opaque_fragment>`);
}

function installOrbitalLampsHF2R3(ring: SystemSceneOrbitalRingVisualV1,
  binding: SystemScenePlanetLightBindingV1, irradiance:THREE.Vector3): void {
  const eclipse = binding.eclipseORBVIS1R8!;
  setOrbitalRingLuminairesHF2R4(ring);
  const seen=new Set<THREE.MeshBasicMaterial>();
  for(const mesh of lampMeshes(ring)){
    const material=mesh.material;
    if(!(material instanceof THREE.MeshBasicMaterial)||seen.has(material))continue;
    seen.add(material);
    const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
    material.onBeforeCompile=function(shader,renderer){
      previous.call(this,shader,renderer);
      Object.assign(shader.uniforms,{
        uGenesisLightWeights:{value:binding.lightWeightsView},
        uHF2R3Irradiance:{value:irradiance},
        uHF2R3LampDirections:{value:binding.lightDirectionsView},
        uHF2R3LampColors:{value:binding.lightColorsView??[new THREE.Color(1,1,1),new THREE.Color(1,1,1),new THREE.Color(1,1,1)]},
        uGenesisR8CenterView:{value:eclipse.centerView},uGenesisR8Sources:{value:eclipse.sources},
        uGenesisR8Occultors:{value:eclipse.occultors},uGenesisR8Counts:{value:eclipse.counts},
        uGenesisR8RingCount:eclipse.ringCount,uGenesisR8RingCenters:{value:eclipse.ringCenters},
        uGenesisR8RingNormals:{value:eclipse.ringNormals},uGenesisR8RingBands:{value:eclipse.ringBands},
      });
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n varying vec3 vHF2R3LampView;')
        .replace('#include <project_vertex>','#include <project_vertex>\n vHF2R3LampView=mvPosition.xyz;');
      shader.fragmentShader=patchOrbitalLampFragmentHF2R3(shader.fragmentShader);
    };
    material.customProgramCacheKey=()=>`${key}|GENESIS-HF2R5-RING-LAMP`;
    material.userData[HF2R3_LAMP_MARKER]=true;
    material.needsUpdate=true;
  }
}

function hullMeshes(ring: SystemSceneOrbitalRingVisualV1): THREE.Mesh[] {
  const traffic = ring.orbitalTrafficVISCIV6k?.group;
  const meshes: THREE.Mesh[] = [];
  ring.rotationPivot.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    for (let parent: THREE.Object3D | null = object; parent; parent = parent.parent) {
      if (parent === traffic) return;
      if (parent === ring.rotationPivot) break;
    }
    if ((Array.isArray(object.material) ? object.material : [object.material])
      .some(material => material instanceof THREE.MeshStandardMaterial)) meshes.push(object);
  });
  return meshes;
}

/** The stock R7 integration removes native point lights. Ring reflectors also
 * exclude preview directional inspection lights: otherwise a second, unshadowed
 * contribution survives an eclipse. Native BRDF, textures and emission remain. */
export function patchOrbitalHullFragmentHF2R2(fragment: string): string {
  const direct = /#if\s*\(\s*NUM_DIR_LIGHTS\s*>\s*0\s*\)\s*&&\s*defined\s*\(\s*RE_Direct\s*\)/;
  const ray = 'vec3 direction = normalize(uGenesisLightDirectionsView[genesisR7Index]);';
  if (!direct.test(fragment) || !fragment.includes(ray) || !fragment.includes('weight *= genesisR8T[genesisR7Index];') || !fragment.includes('genesisR8Transmissions(geometryPosition)')) {
    throw new Error('HF2R2 requires the native R7/R8 direct light contract.');
  }
  return fragment.replace(direct, '#if 0 // HF2R2: ring receives only its explicit stars')
    // Use the exact same instanced view-space position as the architectural lenses.
    .replace('genesisR8Transmissions(geometryPosition)', 'genesisR8Transmissions(vHF2R5HullView)')
    .replace('weight *= genesisR8T[genesisR7Index];', `weight *= genesisR8T[genesisR7Index];
      // A missing physical source must not become an unshadowed inspection sun.
      if(uGenesisR8Sources[genesisR7Index].w<=0.0)weight=0.0;`)
    .replace(ray, `vec3 hf2r2StellarRay = uGenesisR8Sources[genesisR7Index].xyz - (vHF2R5HullView - uGenesisR8CenterView);
      vec3 direction = uGenesisR8Sources[genesisR7Index].w > 0.0 && dot(hf2r2StellarRay,hf2r2StellarRay) > 0.0
        ? normalize(hf2r2StellarRay) : normalize(uGenesisLightDirectionsView[genesisR7Index]);`);
}


/** Ring-only shading: retain native PBR; add a small rough-alloy reflected
 * lobe tied to the same incident light, and bounded indirect reflection in
 * eclipse. No planetary terminator or observer-night multiplier. */
export function patchOrbitalHullFragmentHF2R3(fragment: string, faceMode: number): string {
  const direct='RE_Direct(genesisR7Light, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);';
  if(!fragment.includes(direct)||!fragment.includes('#include <opaque_fragment>'))throw new Error('HF2R3 requires R7/R8 hull markers.');
  return fragment.replace('#include <common>',`#include <common>
    varying vec2 vHF2R3HullUV; varying vec3 vHF2R3HullNormal; varying vec3 vHF2R5HullView;
    uniform vec3 uHF2R3Irradiance;
    ${HF2R3_ACTIVATION_GLSL}`)
    .replace(direct,`${direct}
      // Broad, bounded reflection of real stellar radiance from rough alloy.
      // No new light, no emission, no camera-dependent day/night colouring.
      reflectedLight.directSpecular += diffuseColor.rgb * genesisR7Light.color * (0.28 * max(0.0,dot(geometryNormal,direction)));`)
    .replace('#include <opaque_fragment>',`
      // HF2R5: an eclipse cannot CREATE additional alloy radiance. Keep a
      // small, angle-dependent metallic floor at all phases, never inverse
      // compensation of the missing direct starlight.
      // Historical V5 emission coloured entire modules. For this static metal
      // it is not a lamp: remove it, actual VISCIV6j emitters are separate.
      outgoingLight = max(vec3(0.0),outgoingLight-totalEmissiveRadiance);
      { // HF2R5: permanent, localized lamp bounce plus bounded alloy floor.
        vec3 hf2r3N=normalize(normal), hf2r3V=normalize(vViewPosition);
        vec3 hf2r3R=normalize(transpose(mat3(viewMatrix))*reflect(-hf2r3V,hf2r3N));
        vec3 hf2r3WorldN=normalize(transpose(mat3(viewMatrix))*hf2r3N);
        float hf2r3Peak=max(0.12,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
        vec3 hf2r3Tint=mix(vec3(0.74,0.78,0.84),clamp(diffuseColor.rgb/hf2r3Peak,0.0,1.0),0.50);
        float hf2r3Facing=0.5+0.5*dot(hf2r3WorldN,normalize(vec3(0.37,0.83,0.42)));
        float hf2r3Lobe=pow(abs(dot(hf2r3R,normalize(vec3(0.37,0.83,0.42)))),8.0);
        float hf2r3Edge=pow(abs(dot(hf2r3R,normalize(vec3(-0.82,0.19,0.54)))),18.0);
        float hf2r3Fresnel=pow(1.0-clamp(dot(hf2r3N,hf2r3V),0.0,1.0),3.0);
        float hf2r3Radiance=0.008+0.005*hf2r3Facing+0.014*hf2r3Lobe+0.008*hf2r3Edge+0.005*hf2r3Fresnel;
        vec3 hf2r3Local=normalize(vHF2R3HullNormal);
        vec2 hf2r3UV=vHF2R3HullUV-vec2(0.5);
        float hf2r3Side=abs(hf2r3Local.x)>0.5?1.0:0.0;
        float hf2r3Face=max(abs(hf2r3Local.x),abs(hf2r3Local.y));
        float hf2r3Across=mix(hf2r3UV.x,hf2r3UV.y,hf2r3Side);
        float hf2r3Along=mix(hf2r3UV.y,hf2r3UV.x,hf2r3Side);
        float hf2r3D=length(vec2(max(abs(hf2r3Across)-0.12,0.0),max(abs(hf2r3Along)-0.39,0.0)));
        float hf2r3Strip=exp(-hf2r3D*18.0)*smoothstep(0.8,0.98,hf2r3Face);
        float hf2r3Windows=0.0;
        if(${faceMode.toFixed(1)}>1.5 && hf2r3Local.y < -0.8){
          vec2 w1=max(abs(hf2r3UV-vec2(-0.32,-0.12))-vec2(0.08,0.125),vec2(0.0));
          vec2 w2=max(abs(hf2r3UV-vec2(0.32,0.12))-vec2(0.08,0.125),vec2(0.0));
          hf2r3Windows=exp(-min(length(w1),length(w2))*16.0);
        }
        vec3 hf2r3Bounce=vec3(0.58,0.79,1.0)*(0.012*hf2r3Strip+0.006*hf2r3Windows)*(0.45+0.55*hf2r3Fresnel)*step(0.5,${faceMode.toFixed(1)});
        outgoingLight+=hf2r3Tint*hf2r3Radiance+hf2r3Bounce;
      }
      #include <opaque_fragment>`);
}

export function installOrbitalHullLightingHF2R2(ring: SystemSceneOrbitalRingVisualV1,
  binding: SystemScenePlanetLightBindingV1, irradiance:THREE.Vector3=binding.lightWeightsView): void {
  if (installed.has(ring) || !binding.eclipseORBVIS1R8) return;
  const meshes=hullMeshes(ring);
  const faceSources=new Map<THREE.Mesh,number>();
  for(const layer of ring.architecturalLightsVISCIV6j??[])if(layer.sourceHF1f)faceSources.set(layer.sourceHF1f,(layer.facesHF1f??0)>4?2:1);
  const faceModes=new Map<THREE.MeshStandardMaterial,number>();
  for(const mesh of meshes)for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
    if(!(m instanceof THREE.MeshStandardMaterial))continue;
    const mode=faceSources.get(mesh)??0,old=faceModes.get(m);
    faceModes.set(m,old===undefined?mode:old===mode?mode:0);
  }
  const materials = new Set<THREE.MeshStandardMaterial>();
  for (const mesh of meshes) {
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if (!(material instanceof THREE.MeshStandardMaterial) || materials.has(material)) continue;
      materials.add(material);
      installSystemSceneDayNightMaterialV1(material, v2SmallBodyDayNightProfile(), {
        ...binding, physicalDirectORBVIS1R7: true, reflectiveRingEmissionR8: false, planetOpticalLayerHF2: false,
      });
      const previous = material.onBeforeCompile;
      const key = material.customProgramCacheKey();
      material.onBeforeCompile = function(shader, renderer) {
        previous.call(this, shader, renderer);
        shader.uniforms['uHF2R3Irradiance']={value:irradiance};
        shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n varying vec2 vHF2R3HullUV; varying vec3 vHF2R3HullNormal; varying vec3 vHF2R5HullView;')
          .replace('#include <project_vertex>','#include <project_vertex>\n vHF2R3HullUV=uv; vHF2R3HullNormal=normal; vHF2R5HullView=mvPosition.xyz;');
        shader.fragmentShader = patchOrbitalHullFragmentHF2R3(patchOrbitalHullFragmentHF2R2(shader.fragmentShader),faceModes.get(material)??0);
      };
      material.customProgramCacheKey = () => `${key}|GENESIS-HF2R2-RING-HULL|HF2R5-${faceModes.get(material)??0}`;
      material.userData[ORBITAL_HULL_LIGHT_HF2R2] = true;
      material.needsUpdate = true;
    }
  }
  // VISCIV6m initially creates white instance multipliers. Keep them neutral:
  // do not attenuate the albedo after R8 has already attenuated each star.
  installOrbitalLampsHF2R3(ring,binding,irradiance);
  installed.add(ring);
}

export interface OrbitalPreviewStarHF2R2 {
  readonly x: number; readonly y: number; readonly z: number; readonly weight01: number;
  readonly physicallyResolved?: boolean; readonly sourceStarColorHex?: string;
  readonly sourceRadiusSolar?: number | null; readonly distanceAuHF14?: number;
  readonly sourceLuminositySolar?: number | null;
  readonly angularRadiusRadians?: number;
}
export interface OrbitalPreviewMoonHF2R2 {
  readonly id: string;
  /** Relative to host, in native host radii, along world-space axes. */
  readonly center: readonly [number, number, number];
  readonly radius: number;
}
interface PackedStar { readonly sphere: EclipseSphereR8; readonly direction: THREE.Vector3;
  readonly weight: number; readonly color: THREE.Color; readonly fluxEarth?: number; }
interface PreviewState {
  stars: readonly PackedStar[]; moons: readonly OrbitalPreviewMoonHF2R2[];
  revision: number;
}
const previews = new WeakMap<SystemSceneOrbitalRingVisualV1, PreviewState>();

/** Finite geometry if the existing preview carries distance and radius. Legacy
 * direction-only fields use a distant ray and the available angular radius.
 * The 1e-5 rad fallback is a numerical point-source approximation, not an
 * invented scientific stellar radius. All values are rendering-only. */
export function previewStellarGeometryHF2R2(source: OrbitalPreviewStarHF2R2,
  hostRadiusEarth: number): { distance: number; radius: number } {
  const physicalRadius = (source.sourceRadiusSolar ?? 0) * 695700 / (hostRadiusEarth * 6371);
  const physicalDistance = (source.distanceAuHF14 ?? 0) * 149597870.7 / (hostRadiusEarth * 6371);
  const angular = source.angularRadiusRadians ?? 0;
  const hasAngle = Number.isFinite(angular) && angular > 0 && angular < Math.PI / 2;
  if (Number.isFinite(physicalDistance) && physicalDistance > 0 &&
      Number.isFinite(physicalRadius) && physicalRadius > 0 && physicalRadius < physicalDistance) {
    return {distance: physicalDistance, radius: physicalRadius};
  }
  if (Number.isFinite(physicalRadius) && physicalRadius > 0 && hasAngle) {
    return {distance: physicalRadius / Math.sin(angular), radius: physicalRadius};
  }
  const distance = Number.isFinite(physicalDistance) && physicalDistance > 0 ? physicalDistance : 100000;
  return {distance, radius: distance * Math.sin(hasAngle ? angular : 1e-5)};
}

export function updatePreviewRingHullHF2R2(ring: SystemSceneOrbitalRingVisualV1,
  sources: readonly OrbitalPreviewStarHF2R2[], moons: readonly OrbitalPreviewMoonHF2R2[],
  hostRadiusEarth: number): void {
  const state = previews.get(ring);
  if (!state) return;
  const stars: PackedStar[] = [];
  for (const source of sources) {
    if (source.physicallyResolved === false || !(source.weight01 > 0) || !Number.isFinite(source.weight01)) continue;
    const direction = new THREE.Vector3(source.x, source.y, source.z);
    if (!Number.isFinite(direction.lengthSq()) || direction.lengthSq() <= 1e-12) continue;
    direction.normalize();
    const {distance, radius} = previewStellarGeometryHF2R2(source, hostRadiusEarth);
    const p = direction.clone().multiplyScalar(distance);
    stars.push({sphere:{id:`star:${stars.length}`,center:[p.x,p.y,p.z],radius},direction,
      weight:source.weight01,color:new THREE.Color(source.sourceStarColorHex ?? '#ffffff'),
      fluxEarth:source.sourceLuminositySolar!=null && source.sourceLuminositySolar>=0 && (source.distanceAuHF14??0)>0 ? source.sourceLuminositySolar/source.distanceAuHF14!**2 : undefined});
    if (stars.length === 3) break;
  }
  state.stars = stars;
  state.moons = moons.filter(m => Number.isFinite(m.radius) && m.radius > 0 && m.center.every(Number.isFinite));
  state.revision++;
}

/** Preview-only binding. At render time the actual projected host transform is
 * available, even in the lunar sky compositor which moves/scales the planet
 * AFTER updateOptics. No observer horizon or camera orientation is used as a
 * source of starlight. Reuses one binding for the ring's entire lifetime. */
export function createPreviewRingHullHF2R2(ring: SystemSceneOrbitalRingVisualV1, hostRadiusScene: number): void {
  if (previews.has(ring) || !(hostRadiusScene > 0)) return;
  const binding = createV2BodyLightBinding(true, true);
  binding.lightWeightsView.set(0,0,0);
  const eclipse = binding.eclipseORBVIS1R8!;
  const irradiance=new THREE.Vector3();
  const state: PreviewState = {stars:[],moons:[],revision:0};
  previews.set(ring,state);
  const box = new THREE.Box3().setFromObject(ring.group);
  const extent = Math.max(1, Math.hypot(Math.max(Math.abs(box.min.x),Math.abs(box.max.x)),
    Math.max(Math.abs(box.min.y),Math.abs(box.max.y)),Math.max(Math.abs(box.min.z),Math.abs(box.max.z))) / hostRadiusScene);
  installOrbitalHullLightingHF2R2(ring,binding,irradiance);
  const centre = new THREE.Vector3(), scale = new THREE.Vector3();
  const lastRoot = new THREE.Matrix4(), lastView = new THREE.Matrix4();
  let revision = -1;
  const sync = (camera: THREE.Camera) => {
    // Renderer has already updated the world and view matrices before the draw.
    if (revision === state.revision && lastRoot.equals(ring.group.matrixWorld) && lastView.equals(camera.matrixWorldInverse)) return;
    revision = state.revision; lastRoot.copy(ring.group.matrixWorld); lastView.copy(camera.matrixWorldInverse);
    centre.setFromMatrixPosition(ring.group.matrixWorld); scale.setFromMatrixScale(ring.group.matrixWorld);
    const radius = hostRadiusScene * Math.max(Math.abs(scale.x),Math.abs(scale.y),Math.abs(scale.z));
    if (!(radius > 0) || !Number.isFinite(radius)) {binding.lightWeightsView.set(0,0,0);irradiance.set(0,0,0);return;}
    const host: EclipseSphereR8 = {id:'host',center:[centre.x,centre.y,centre.z],radius};
    const sceneSphere = (sphere: OrbitalPreviewMoonHF2R2 | EclipseSphereR8): EclipseSphereR8 => ({id:sphere.id,
      center:[centre.x+sphere.center[0]*radius,centre.y+sphere.center[1]*radius,centre.z+sphere.center[2]*radius],radius:sphere.radius*radius});
    const sources = state.stars.map(star => sceneSphere(star.sphere));
    const physicalFlux=state.stars.length>0&&state.stars.every(star=>star.fluxEarth!==undefined&&Number.isFinite(star.fluxEarth));
    for (let slot=0;slot<3;slot++) {
      const star=state.stars[slot];
      binding.lightWeightsView.setComponent(slot,star?.weight ?? 0);
      irradiance.setComponent(slot,physicalFlux?(star?.fluxEarth??0):(star?.weight??0));
      if (star) {
        binding.lightDirectionsView[slot]!.copy(star.direction).transformDirection(camera.matrixWorldInverse);
        binding.lightColorsView?.[slot]?.copy(star.color);
      }
    }
    updateEclipseBindingR8(eclipse,{...host,radius:radius*extent},sources,
      [host,...state.moons.map(sceneSphere)],camera.matrixWorldInverse,[],true);
  };
  for (const mesh of [...hullMeshes(ring),...lampMeshes(ring)]) {
    const previous = mesh.onBeforeRender;
    mesh.onBeforeRender = function(renderer, scene, camera, geometry, material, group) {
      sync(camera);
      previous.call(this,renderer,scene,camera,geometry,material,group);
    };
  }
}
