/**
 * GENESIS COLSURF.N2-HF2 — oclusión de luz directa estelar por el anfitrión.
 * Solo afecta a la intensidad de los DirectionalLight de la ficha mientras
 * inspeccionamos su superficie. No altera materiales, geometría ni cielo.
 */
import * as THREE from 'three';
import {colsurfN2HF7SourceGain} from './colsurf-n2-hf6-cloud-light';

export interface ColsurfN2IlluminatingSource {
  readonly x:number;
  readonly y:number;
  readonly z:number;
  readonly weight01?:number;
  readonly physicallyResolved?:boolean;
  readonly sourceStarColorHex?:string;
  readonly transmission01?:number;
  readonly directTransmissionHF14?:number;
  /** HF16: fracción óptica del disco disponible sobre el relieve del enclave. */
  readonly horizonTransmissionHF16?:number;
  /** Sin atmósfera, el relleno visual no puede anticipar la salida del disco. */
  readonly horizonDiffuseHF16?:number;
  readonly diffuseTransmissionHF16?:number;
}

export interface ColsurfN2StellarHorizonGate {
  /** Una normal nula restaura exactamente la iluminación orbital original. */
  update(localUp:THREE.Vector3|null,localSources?:readonly ColsurfN2IlluminatingSource[]):void;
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
  sources:readonly ColsurfN2IlluminatingSource[]):number|null{
  let sum=0,valid=0;
  for(const source of sources){
    const weight=source.weight01;
    if(source.physicallyResolved===false || weight===undefined || !Number.isFinite(weight)||weight<=0 ||
      !Number.isFinite(source.x*source.x+source.y*source.y+source.z*source.z)||
      source.x*source.x+source.y*source.y+source.z*source.z<=1e-12)continue;
    valid++;
    sum+=colsurfN2HF7SourceGain({weight01:weight,
      direct01:colsurfN2DirectStarTransmission(localUp,source)*clamp01(source.directTransmissionHF14??source.transmission01??1),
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
    update(localUp:THREE.Vector3|null,localSources?:readonly ColsurfN2IlluminatingSource[]):void{
      const active=localSources??sources;
      directions.forEach((light,index)=>{
        const source=active[index];
        light.intensity=localUp===null?original[index]!:original[index]! *
          (source && source.physicallyResolved!==false ? colsurfN2DirectStarTransmission(localUp,source)*clamp01(source.directTransmissionHF14??source.transmission01??1):0);
        // Only the colony receives this correction; orbital shaders already
        // apply their own stellar chroma. Restore their original white lights.
        if(localUp!==null&&source&&/^#[0-9a-f]{6}$/i.test(source.sourceStarColorHex??''))light.color.set(source.sourceStarColorHex!);
        else light.color.copy(originalColors[index]!);
      });
      // El hemisferio original ilumina mallas PBR desde todas las direcciones,
      // incluso bajo sus normales. HF2 anulaba soles ocultos, pero este relleno
      // seguía revelando las rocas. Conservar su intensidad sólo de día.
      const twilight=localUp===null?1:(colsurfN2HF7Exposure(localUp,active)??
        colsurfN2TwilightDiffuseTransmission(localUp,active));
      mixture.setRGB(0,0,0);let chromaWeight=0;
      if(localUp!==null)for(const source of active){
        if(source.physicallyResolved===false||!/^#[0-9a-f]{6}$/i.test(source.sourceStarColorHex??''))continue;
        const weight=(source.weight01??1)*colsurfN2TwilightDiffuseTransmission(localUp,[source])*clamp01(source.diffuseTransmissionHF16??source.transmission01??1);
        if(!Number.isFinite(weight)||weight<=0)continue;
        tint.set(source.sourceStarColorHex!).multiplyScalar(weight);mixture.add(tint);chromaWeight+=weight;
      }
      if(chromaWeight>0)mixture.multiplyScalar(1/chromaWeight);
      ambient.forEach((light,index)=>{
        const saved=originalAmbient[index]!;
        light.intensity=localUp===null?saved:
          COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX +
          Math.max(0,saved-COLSURF_N2_DEEP_NIGHT_AMBIENT_MAX)*twilight;
        light.color.copy(originalSky[index]!);light.groundColor.copy(originalGround[index]!);
        if(localUp!==null&&chromaWeight>0){light.color.multiply(mixture);light.groundColor.multiply(mixture);}
        // No alterar la iluminación orbital persistida.
      });
    },
  };
}
