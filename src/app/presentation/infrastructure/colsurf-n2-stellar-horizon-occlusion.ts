/**
 * GENESIS COLSURF.N2-HF2 — oclusión de luz directa estelar por el anfitrión.
 * Solo afecta a la intensidad de los DirectionalLight de la ficha mientras
 * inspeccionamos su superficie. No altera materiales, geometría ni cielo.
 */
import * as THREE from 'three';
import type {StarvisFamily} from '../system/system-scene-star-visual-profile-starvis1';
import {colsurfN2HF7SourceGain} from './colsurf-n2-hf6-cloud-light';

export interface ColsurfN2IlluminatingSource {
  readonly x:number;
  readonly y:number;
  readonly z:number;
  readonly weight01?:number;
  readonly dynamicDirection403?:boolean;
  readonly physicallyResolved?:boolean;
  readonly angularRadiusRadians?:number;
  readonly sourceStarColorHex?:string;
  readonly sourceStarvisFamily?:StarvisFamily;
  readonly atmosphereDirect404?:number;
  readonly atmosphereColor404?:readonly [number,number,number];
  readonly transmission01?:number;
  readonly directTransmissionHF14?:number;
  /** HF16: fracción óptica del disco disponible sobre el relieve del enclave. */
  readonly horizonTransmissionHF16?:number;
  /** Sin atmósfera, el relleno visual no puede anticipar la salida del disco. */
  readonly horizonDiffuseHF16?:number;
  readonly diffuseTransmissionHF16?:number;
}

export interface AerialStellarSourceHF4d {
  readonly direction:THREE.Vector3;
  readonly full:THREE.Color;
  readonly applied:THREE.Color;
  readonly discRadius:number;
  /** Full eclipsed stellar contribution to regional ambient exposure, RGB linear. */
  readonly diffuseHF4e?:THREE.Color;
}
export interface AerialAmbientHF4e {
  readonly direction:THREE.Vector3;
  readonly fullSky:THREE.Color;readonly fullGround:THREE.Color;
  readonly appliedSky:THREE.Color;readonly appliedGround:THREE.Color;
}

export interface ColsurfN2StellarHorizonGate {
  /** Una normal nula restaura exactamente la iluminación orbital original. */
  update(localUp:THREE.Vector3|null,localSources?:readonly ColsurfN2IlluminatingSource[]):void;
  aerialTerrainSourcesHF4d?(localSources:readonly ColsurfN2IlluminatingSource[]):readonly AerialStellarSourceHF4d[];
  aerialTerrainAmbientHF4e?():AerialAmbientHF4e|undefined;
}

const clamp01=(value:number)=>Number.isFinite(value)?Math.max(0,Math.min(1,value)):0;

/**
 * N2-HF3: atenuación de la dispersión de cielo durante el crepúsculo.
 * El término hemisférico no es luz lunar y no debe revelar las rocas en plena
 * noche. Se conserva un fondo instrumental casi nulo para evitar artefactos
 * negros de cuantización, sin simular una fuente estelar inexistente.
 */
export const COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX=0.0025;
export function colsurfN2TwilightDiffuseTransmission(
  localUp:THREE.Vector3,sources:readonly ColsurfN2IlluminatingSource[],
):number{
  const normalSq=localUp.lengthSq();
  if(!Number.isFinite(normalSq)||normalSq<=1e-12)return 0;
  let highest=-Infinity;
  let topographicDiffuse=-1;
  for(const source of sources){
    const sourceSq=source.x*source.x+source.y*source.y+source.z*source.z;
    if(!Number.isFinite(sourceSq)||sourceSq<=1e-12)continue;
    if(source.horizonDiffuseHF16!==undefined){
      topographicDiffuse=Math.max(topographicDiffuse,clamp01(source.horizonDiffuseHF16));continue;
    }
    const sine=(localUp.x*source.x+localUp.y*source.y+localUp.z*source.z)/
      Math.sqrt(normalSq*sourceSq);
    if(Number.isFinite(sine))highest=Math.max(highest,sine);
  }
  // Sin astro resuelto, N1 no clasifica una noche: conservar la luz
  // orbital ambiental heredada para no oscurecer vistas antiguas.
  if(highest===-Infinity)return topographicDiffuse<0?1:topographicDiffuse;
  // Entre unos 5.7 grados bajo horizonte y 6.9 grados por encima:
  // no cortar bruscamente el crepúsculo, pero sí apagar el relleno en noche.
  const t=clamp01((highest+.10)/.22);
  return Math.max(topographicDiffuse,t*t*(3-2*t));
}

/**
 * HF16: fracción del disco sobre el relieve medida en el enclave. El BRDF
 * conserva su propia incidencia direccional; no se añade otro factor angular.
 * La antigua transición del centro sobre el plano tangente (3º) solo se
 * conserva para consumidores legados que no disponen de perfil geométrico.
 */
export function colsurfN2DirectStarTransmission(
  localUp:THREE.Vector3,source:ColsurfN2IlluminatingSource,
):number{
  const normalLengthSq=localUp.lengthSq();
  const starLengthSq=source.x*source.x+source.y*source.y+source.z*source.z;
  if(!Number.isFinite(normalLengthSq)||normalLengthSq<=1e-12||
     !Number.isFinite(starLengthSq)||starLengthSq<=1e-12)return 0;
  const sineAltitude=(localUp.x*source.x+localUp.y*source.y+localUp.z*source.z)/
    Math.sqrt(normalLengthSq*starLengthSq);
  if(source.horizonTransmissionHF16!==undefined)return clamp01(source.horizonTransmissionHF16);
  // Legacy only when there is no measurable terrain profile. Preserve its
  // historical contract; real colonial light uses finite-disc visibility.
  if(!Number.isFinite(sineAltitude)||sineAltitude<=0)return 0;
  const threshold=Math.sin(THREE.MathUtils.degToRad(3));
  const t=clamp01(sineAltitude/threshold);
  return t*t*(3-2*t);
}

/** HF7: balance visual compartido por cielo, nubes y ambiente. Nunca
 * renormalizar por las estrellas visibles; los pesos ya vienen del sistema. */
export function colsurfN2HF7Exposure(localUp:THREE.Vector3,
  sources:readonly ColsurfN2IlluminatingSource[],artificial408=false):number|null{
  let sum=0,valid=0;
  for(const source of sources){
    const weight=source.weight01;
    if(source.physicallyResolved===false || weight===undefined || !Number.isFinite(weight)||weight<=0 ||
      !Number.isFinite(source.x*source.x+source.y*source.y+source.z*source.z)||
      source.x*source.x+source.y*source.y+source.z*source.z<=1e-12)continue;
    valid++;
    sum+=colsurfN2HF7SourceGain({weight01:weight,
      direct01:colsurfN2DirectStarTransmission(localUp,source)*clamp01(source.directTransmissionHF14??source.transmission01??1)*
        (artificial408?clamp01(source.atmosphereDirect404??1):1),
      diffuse01:colsurfN2TwilightDiffuseTransmission(localUp,[source])*clamp01(source.diffuseTransmissionHF16??source.transmission01??1)});
  }
  return valid?clamp01(sum):null;
}

/**
 * La ficha estándar recibe DirectionalLights en el mismo orden que sus
 * fuentes físicas, precedidas por el HemisphereLight ambiental.
 * Los focos orbitales de respaldo (sin estrella modelada) NO iluminan
 * artificialmente el suelo durante la inspección colonial.
 *
 * Se preservan las intensidades iniciales para restaurar el modo orbital
 * sin heredar el último estado nocturno de la colonia.
 */
export function colsurfN2CreateStellarHorizonGate(
  previewLights:readonly THREE.Light[],
  sources:readonly ColsurfN2IlluminatingSource[],
):ColsurfN2StellarHorizonGate{
  const directions=previewLights.filter(
    (light):light is THREE.DirectionalLight=>light instanceof THREE.DirectionalLight,
  );
  const original=directions.map(light=>light.intensity);
  const originalPosition403=new Map<THREE.DirectionalLight,THREE.Vector3>();
  const originalColors=directions.map(light=>light.color.clone());
  const tint=new THREE.Color();
  const mixture=new THREE.Color();
  const ambient=previewLights.filter(
    (light):light is THREE.HemisphereLight=>light instanceof THREE.HemisphereLight,
  );
  const originalAmbient=ambient.map(light=>light.intensity);
  const originalSky=ambient.map(light=>light.color.clone());
  const originalGround=ambient.map(light=>light.groundColor.clone());
  return {
    aerialTerrainAmbientHF4e(){
      // The preview has one controlled hemisphere; do not touch planetshine,
      // orbital reflection or colonial lamps. The instrumental floor stays.
      const light=ambient[0];if(!light)return undefined;
      const full=Math.max(0,originalAmbient[0]!-COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX);
      const applied=Math.max(0,light.intensity-COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX);
      return {direction:light.getWorldPosition(new THREE.Vector3()).normalize(),
        fullSky:originalSky[0]!.clone().multiplyScalar(full),fullGround:originalGround[0]!.clone().multiplyScalar(full),
        appliedSky:light.color.clone().multiplyScalar(applied),appliedGround:light.groundColor.clone().multiplyScalar(applied)};
    },
    aerialTerrainSourcesHF4d(localSources){
      // Full optical eclipse coverage, not the conditional visibility at the
      // enclave horizon. The aerial fragment owns its geometric horizon.
      const result:AerialStellarSourceHF4d[]=[];
      directions.slice(0,3).forEach((light,index)=>{
        const source=localSources[index];
        if(!source||source.physicallyResolved===false)return;
        const direction=new THREE.Vector3(source.x,source.y,source.z);
        if(!Number.isFinite(direction.lengthSq())||direction.lengthSq()<1e-12)return;
        const transmission=clamp01(source.transmission01??1);
        result.push({direction:direction.normalize(),full:light.color.clone().multiplyScalar(original[index]!*transmission*clamp01(source.atmosphereDirect404??1)),
          applied:light.color.clone().multiplyScalar(light.intensity),discRadius:source.angularRadiusRadians??0,
          diffuseHF4e:(source.atmosphereColor404&&/^#[0-9a-f]{6}$/i.test(source.sourceStarColorHex??'')?new THREE.Color(source.sourceStarColorHex!):light.color.clone())
            .multiplyScalar(clamp01(source.weight01??0)*transmission)});
      });
      return result;
    },
    update(localUp:THREE.Vector3|null,localSources?:readonly ColsurfN2IlluminatingSource[]):void{
      const active=localSources??sources;
      directions.forEach((light,index)=>{
        const source=active[index];
        light.intensity=localUp===null?original[index]!:original[index]! *
          (source && source.physicallyResolved!==false ? colsurfN2DirectStarTransmission(localUp,source)*clamp01(source.directTransmissionHF14??source.transmission01??1)*clamp01(source.atmosphereDirect404??1):0);
        // Keep the existing lights and gains; move the light along the same
        // sky direction, restoring the original fiche pose on exit/fallback.
        if(localUp!==null&&source?.dynamicDirection403){
          const length=Math.hypot(source.x,source.y,source.z);
          if(Number.isFinite(length)&&length>0){
            let saved=originalPosition403.get(light);
            if(!saved){saved=light.position.clone();originalPosition403.set(light,saved);}
            light.position.set(source.x,source.y,source.z).multiplyScalar(saved.length()/length);
          }
        }else{
          const saved=originalPosition403.get(light);if(saved){light.position.copy(saved);originalPosition403.delete(light);}
        }
        // Only the colony receives this correction; orbital shaders already
        // apply their own stellar chroma. Restore their original white lights.
        if(localUp!==null&&source&&/^#[0-9a-f]{6}$/i.test(source.sourceStarColorHex??''))light.color.set(source.sourceStarColorHex!);
        else light.color.copy(originalColors[index]!);
        if(localUp!==null&&source?.atmosphereColor404){
          tint.setRGB(...source.atmosphereColor404);light.color.multiply(tint);
        }
      });
      // El hemisferio original ilumina mallas PBR desde todas las direcciones,
      // incluso bajo sus normales. HF2 anulaba soles ocultos, pero este relleno
      // seguía revelando las rocas. Conservar su intensidad sólo de día.
      const twilight=localUp===null?1:(colsurfN2HF7Exposure(localUp,active)??
        colsurfN2TwilightDiffuseTransmission(localUp,active));
      mixture.setRGB(0,0,0);let chromaWeight=0,warmWeight418=0;
      if(localUp!==null)for(const source of active){
        if(source.physicallyResolved===false||!/^#[0-9a-f]{6}$/i.test(source.sourceStarColorHex??''))continue;
        const weight=(source.weight01??1)*colsurfN2TwilightDiffuseTransmission(localUp,[source])*clamp01(source.diffuseTransmissionHF16??source.transmission01??1);
        if(!Number.isFinite(weight)||weight<=0)continue;
        tint.set(source.sourceStarColorHex!).multiplyScalar(weight);mixture.add(tint);chromaWeight+=weight;
        if(source.sourceStarvisFamily==='BROWN_DWARF'||source.sourceStarvisFamily==='RGB'||source.sourceStarvisFamily==='AGB'||(source.sourceStarvisFamily==='SUPERGIANT'&&tint.r>tint.b))warmWeight418+=weight;
      }
      if(chromaWeight>0)mixture.multiplyScalar(1/chromaWeight);
      ambient.forEach((light,index)=>{
        const saved=originalAmbient[index]!;
        light.intensity=localUp===null?saved:
          COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX +
          Math.max(0,saved-COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX)*twilight;
        light.color.copy(originalSky[index]!);light.groundColor.copy(originalGround[index]!);
        if(localUp!==null&&chromaWeight>0){
          light.color.multiply(mixture);light.groundColor.multiply(mixture);
          // 41.8: a blue inspection hemisphere is not a second emitter.
          // For the calibrated evolved/substellar contribution preserve the
          // stellar RGB ratios while retaining the existing diffuse power.
          const blend=clamp01(warmWeight418/chromaWeight);
          const peak=Math.max(mixture.r,mixture.g,mixture.b);
          if(blend>0&&peak>1e-12){
            for(const color of [light.color,light.groundColor]){
              const existingPeak=Math.max(color.r,color.g,color.b);
              tint.copy(mixture).multiplyScalar(existingPeak/peak);
              color.lerp(tint,blend);
            }
          }
        }
        // No alterar la iluminación orbital persistida.
      });
    },
  };
}
