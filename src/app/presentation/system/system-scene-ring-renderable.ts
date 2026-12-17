import * as THREE from 'three';
import type { SystemScenePlanetLightBindingV1 } from './system-scene-atmosphere-material';
import { ECLIPSE_GLSL_R8 } from './system-scene-eclipses-orbvis1r8';
import { acquireRingProfileRINGVIS1, RINGVIS1_WIDTH, RINGVIS1_MAX_TAU } from './system-scene-ring-profile-ringvis1';
import { buildSystemSceneRingBandSpecsV1, type SystemSceneRingBandSpecV1 } from './system-scene-ring-bands-ringvis1-hf2';
export { buildSystemSceneRingBandSpecsV1, type SystemSceneRingBandSpecV1 } from './system-scene-ring-bands-ringvis1-hf2';


import {
  type SystemScenePlanetRingPresentationV1,
} from './system-scene-planet-special-presentation';

export interface SystemSceneRingRenderableV1 {
  readonly group: THREE.Group;
  readonly resources: readonly { dispose(): void }[];
  readonly bandSpecs: readonly SystemSceneRingBandSpecV1[];
}

export function createSystemSceneRingRenderableV1(
  planetRadiusScene: number,
  rings: SystemScenePlanetRingPresentationV1,
  binding?: SystemScenePlanetLightBindingV1,
): SystemSceneRingRenderableV1 {
  if (!Number.isFinite(planetRadiusScene) || planetRadiusScene <= 0) {
    throw new RangeError('planetRadiusScene must be positive and finite.');
  }

  const bandSpecs = buildSystemSceneRingBandSpecsV1(rings);
  const group = new THREE.Group();
  group.name = 'GENESIS rings 25.9';
  // RingGeometry is generated in XY. Planet spin axis is local +Y, therefore
  // the equatorial plane is XZ before the already-existing axial tilt pivot.
  group.rotation.x = -Math.PI / 2;

  const resources: { dispose(): void }[] = [];

  for (let index = 0; index < bandSpecs.length; index += 1) {
    const band = bandSpecs[index]!;
    const geometry = new THREE.RingGeometry(
      planetRadiusScene * band.innerRadiusPlanetRadii,
      planetRadiusScene * band.outerRadiusPlanetRadii,
      512,
      1,
    );
    const profile = acquireRingProfileRINGVIS1({seed:rings.presentationSeedUint32,ordinal:index,
      opacity:band.opacity01,ice:rings.iceFraction01,dust:rings.dustFraction01,
      inner:band.innerRadiusPlanetRadii,outer:band.outerRadiusPlanetRadii});
    const texture=new THREE.DataTexture(profile,RINGVIS1_WIDTH,1,THREE.RGBAFormat,THREE.UnsignedByteType);
    texture.name='GENESIS RINGVIS.1 optical radial profile';
    texture.colorSpace=THREE.NoColorSpace;
    texture.wrapS=THREE.ClampToEdgeWrapping;texture.wrapT=THREE.ClampToEdgeWrapping;
    texture.minFilter=THREE.LinearMipmapLinearFilter;texture.magFilter=THREE.LinearFilter;
    texture.generateMipmaps=true;texture.needsUpdate=true;
    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x000000,
      emissiveIntensity: 0,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      roughness: 0.88,
      metalness: 0,
    });
    material.forceSinglePass=true;
    installNaturalRingOpticsRINGVIS1(material,texture,planetRadiusScene,band,rings.dustFraction01,binding);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = `GENESIS ring band ${index + 1}`;
    mesh.renderOrder = 2;
    group.add(mesh);
    resources.push(geometry, material, texture);
  }

  return Object.freeze({
    group,
    resources: Object.freeze(resources),
    bandSpecs,
  });
}

/** The existing clipping, fog, output conversion and HOSTVIS hooks remain
 * composable. Only the natural ring's optical response is replaced. */
function installNaturalRingOpticsRINGVIS1(material:THREE.MeshStandardMaterial,texture:THREE.DataTexture,
  radius:number,band:SystemSceneRingBandSpecV1,dust:number,binding?:SystemScenePlanetLightBindingV1):void {
  material.userData['genesisNaturalRingRINGVIS1']=true;
  const tint=new THREE.Color(band.colorHex);
  const eclipse=binding?.eclipseORBVIS1R8;
  const directions=binding?.lightDirectionsView??[new THREE.Vector3(1,1,1).normalize(),new THREE.Vector3(1,0,0),new THREE.Vector3(1,0,0)];
  const weights=binding?.lightWeightsView??new THREE.Vector3(1,0,0);
  const colors=binding?.lightColorsView??[new THREE.Color(1,1,1),new THREE.Color(1,1,1),new THREE.Color(1,1,1)];
  const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
    previous.call(material,shader,renderer);
    Object.assign(shader.uniforms,{
      ringvisProfile:{value:texture},ringvisRadius:{value:radius},
      ringvisBounds:{value:new THREE.Vector2(band.innerRadiusPlanetRadii,band.outerRadiusPlanetRadii)},
      ringvisDust:{value:clamp01(dust)},ringvisTint:{value:tint},ringvisDirections:{value:directions},ringvisWeights:{value:weights},ringvisColors:{value:colors},
    });
    if(eclipse)Object.assign(shader.uniforms,{
      uGenesisR8CenterView:{value:eclipse.centerView},uGenesisR8Sources:{value:eclipse.sources},
      uGenesisR8Occultors:{value:eclipse.occultors},uGenesisR8Counts:{value:eclipse.counts},
      uGenesisR8RingCount:eclipse.ringCount,uGenesisR8RingCenters:{value:eclipse.ringCenters},
      uGenesisR8RingNormals:{value:eclipse.ringNormals},uGenesisR8RingBands:{value:eclipse.ringBands},
    });
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      uniform float ringvisRadius;
      varying vec2 ringvisLocal;
      varying vec3 ringvisNormal,ringvisOffset;`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        ringvisLocal=position.xy/ringvisRadius;
        ringvisNormal=normalize(normalMatrix*vec3(0.,0.,1.));
        ringvisOffset=(modelViewMatrix*vec4(position,0.)).xyz/max(1e-12,length(modelViewMatrix[0].xyz)*ringvisRadius);`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      uniform sampler2D ringvisProfile;
      uniform vec2 ringvisBounds;
      uniform float ringvisDust;
      uniform vec3 ringvisTint;
      uniform vec3 ringvisDirections[3],ringvisWeights,ringvisColors[3];
      varying vec2 ringvisLocal;
      varying vec3 ringvisNormal,ringvisOffset;
      ${eclipse?ECLIPSE_GLSL_R8:''}`)
      .replace('#include <opaque_fragment>',`
        float rvU=clamp((length(ringvisLocal)-ringvisBounds.x)/max(.000001,ringvisBounds.y-ringvisBounds.x),0.,1.);
        vec4 rvSample=texture2D(ringvisProfile,vec2(rvU,.5));
        float rvTau=rvSample.a*${RINGVIS1_MAX_TAU.toFixed(2)};
        vec3 rvN=normalize(ringvisNormal),rvV=normalize(vViewPosition);
        float rvView=dot(rvN,rvV),rvMu=max(.075,abs(rvView));
        diffuseColor.a=1.-exp(-rvTau/rvMu);
        vec3 rvEnergy=vec3(0.);
        ${eclipse?'vec3 rvTransmission=genesisR8Transmissions(-vViewPosition);':''}
        for(int rvI=0;rvI<3;rvI++){
          float rvWeight=max(0.,ringvisWeights[rvI]);
          if(rvWeight<=0.)continue;
          vec3 rvL=normalize(ringvisDirections[rvI]);
          float rvInc=dot(rvN,rvL),rvMu0=max(.075,abs(rvInc));
          float rvSame=smoothstep(-.035,.035,rvView*rvInc);
          float rvForward=pow(max(0.,dot(-rvL,rvV)),5.);
          float rvBack=pow(max(0.,dot(rvL,rvV)),2.);
          float rvReflect=rvMu0/(rvMu0+rvMu)*(.8+.24*rvBack);
          float rvThrough=rvMu0*(.16+(.38+.55*ringvisDust)*rvForward)*exp(-rvTau*.48);
          float rvPhase=mix(rvThrough,rvReflect,rvSame)+(.06+.16*ringvisDust)*rvForward;
          ${eclipse?'float rvShadow=rvTransmission[rvI];':`// Analytic host shadow for the preview/sky path without R8 ephemerides.
          float rvAlong=dot(ringvisOffset,rvL);
          float rvImpact=length(cross(ringvisOffset,rvL));
          float rvShadow=1.-(1.-smoothstep(.97,1.03,rvImpact))*(1.-smoothstep(-.03,.03,rvAlong));`}
          rvEnergy+=ringvisColors[rvI]*rvWeight*rvShadow*rvPhase;
        }
        vec3 rvTint=mix(vec3(1.),ringvisTint,.55);
        outgoingLight=rvSample.rgb*rvTint*rvEnergy*1.155;
        #include <opaque_fragment>`);
  };
  material.customProgramCacheKey=()=>`${key}|GENESIS-RINGVIS1-${eclipse?'R8':'LOCAL'}`;
  material.needsUpdate=true;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}
