import * as THREE from 'three';
import { createSystemScenePlanetAppearanceV1, stellarPhotosphereMaterial, createRadialGlowTexture, createStellarGlareTexture } from '../../system/system-scene';
import type { SystemSceneBodySnapshot } from '../../system/system-scene-snapshot';
import { buildSystemScenePlanetSurfacePresentationV1 } from '../../system/system-scene-planet-surface-presentation';
import { buildSystemSceneMoonPresentationV1 } from '../../system/system-scene-moon-presentation';
import { createSystemSceneMoonRenderableV1 } from '../../system/system-scene-moon-renderable';
import { createCompactHostLaboratoryVisual } from '../../system/system-compact-host-laboratory-visual';
import { systemSceneStarvis1Profile } from '../../system/system-scene-star-visual-profile-starvis1';
import { stellarPresentationColorSTARVIS2R1 } from '../../system/system-scene-stellar-calibration-starvis2r1';
import { stellarGlowSTARVIS2R2 } from '../../system/system-scene-stellar-calibration-starvis2r2';
import { compactEnergeticTierSTARVIS2R4 } from '../../system/system-scene-starvis2r4-contract';
import type { SystemScenePlanetLightBindingV1 } from '../../system/system-scene-atmosphere-material';
import type { DysonStarSample } from './dyson-laboratory-stars';

export interface DysonLabBodyVisual {
  readonly root:THREE.Group;
  readonly lightBinding?:SystemScenePlanetLightBindingV1;
  update(time:number):void;
  dispose():void;
}
const origin=Object.freeze({x:0,y:0,z:0});
const spin=Object.freeze({source:'UNAVAILABLE' as const,rotationPeriodHours:null,axialTiltDegrees:null,isRetrograde:null,isSynchronized:false,epochPhaseDegrees:0});
function body(id:string,kind:'star'|'planet',colorHex:string,radiusScene:number,surfaceStyle:SystemSceneBodySnapshot['surfaceStyle']):SystemSceneBodySnapshot {
  return {id,kind,label:id,title:id,colorHex,radiusScene,position:origin,orbitId:null,motionContributions:[],surfaceStyle,lightIntensity:kind==='star'?2:0,sourceLuminositySolar:null,spin,surfaceEnvironment:null,giantAtmosphere:null,specialPresentation:null};
}
function owned(root:THREE.Group,resources:readonly {dispose():void}[],update:(time:number)=>void=()=>{},lightBinding?:SystemScenePlanetLightBindingV1):DysonLabBodyVisual {
  let disposed=false;
  return {root,lightBinding,update,dispose:()=>{if(disposed)return;disposed=true;root.removeFromParent();new Set(resources).forEach(resource=>resource.dispose());root.clear();}};
}

/** Uses the same photospheric shader, optical textures and compact graph as
 * SystemScene. Only the framing/radius and lab sample are illustrative. */
export function createDysonLabCanonicalStar(id:string,sample:DysonStarSample,scale:number):DysonLabBodyVisual {
  const root=new THREE.Group(), resources:{dispose():void}[]=[];
  const profile=systemSceneStarvis1Profile({evolutionState:sample.evolution,spectralFamily:sample.spectral,giantStage:sample.stage,radiusSolar:sample.radiusSolar,effectiveTemperatureKelvin:sample.temperature});
  const projected=profile?.requestedRadiusScene??0;
  // Preserve the approved solar framing while compressing giant radii to
  // fit inside the shell. The canonical profile still controls relative sizes.
  const radius=scale*(profile?Math.max(.24,projected<=.28?1.82*projected/.28:1.82+1.3*(1-Math.exp(-(projected-.28)*1.5))):.32);
  const color=stellarPresentationColorSTARVIS2R1(sample.color,profile?.family,sample.temperature);
  const compact=sample.compact?createCompactHostLaboratoryVisual(sample.compact,id,radius,null,true):null;
  if(compact){root.add(compact.root);resources.push(compact);}
  else {
    const geometry=new THREE.SphereGeometry(1,80,48);
    const snapshot:SystemSceneBodySnapshot={...body(id,'star',sample.color,radius,'emissive'),starvisFamily:profile?.family,opticalRadiusScene:profile?.requestedRadiusScene,sourceEffectiveTemperatureKelvin:sample.temperature};
    const material=stellarPhotosphereMaterial(snapshot,color);
    const mesh=new THREE.Mesh(geometry,material);mesh.scale.setScalar(radius);root.add(mesh);resources.push(geometry,material);
  }
  const corona=createRadialGlowTexture('broad'),bloom=createRadialGlowTexture('compact'),glare=createStellarGlareTexture();resources.push(corona,bloom,glare);
  const compactTier=sample.compact?compactEnergeticTierSTARVIS2R4(sample.compact):null;
  const glow=stellarGlowSTARVIS2R2(profile?.family);
  const addGlow=(texture:THREE.Texture,diameter:number,opacity:number)=>{
    const material=new THREE.SpriteMaterial({map:texture,color,opacity,transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,toneMapped:false});
    const sprite=new THREE.Sprite(material);sprite.scale.set(diameter,diameter,1);root.add(sprite);resources.push(material);
  };
  // Fit optical skirts in the laboratory camera without enlarging the solid disc.
  const cap=8.1*scale;
  addGlow(corona,Math.min(cap,radius*(compactTier?.coronaDiameter??5.5)),compactTier?.coronaOpacity??glow.minimumCoronaOpacity);
  addGlow(bloom,Math.min(cap,radius*(compactTier?.bloomDiameter??4.0)),compactTier?.bloomOpacity??glow.minimumBloomOpacity);
  addGlow(glare,Math.min(cap*1.35,radius*(compactTier?.glareDiameter??8.0)),compactTier?.glareOpacity??glow.minimumGlareOpacity);
  return owned(root,resources,time=>{
    if(compact&&compactTier){const period=Number(compact.root.userData['genesisLaboratoryRotationSeconds'])||1;compact.update(time*compactTier.rotationsPerRealSecond*period);}
  });
}

/** Actual GENESIS planetary appearance, including atmosphere/cloud overlays,
 * and established night-light maps for the illustrative colonized world. */
export function createDysonLabCanonicalPlanet(seed:number,id:string,radius:number,colonized:boolean):DysonLabBodyVisual {
  const snapshot:SystemSceneBodySnapshot={...body(id,'planet',colonized?'#668c99':'#528b79',radius,'oceanic'),
    surfaceEnvironment:buildSystemScenePlanetSurfacePresentationV1({waterInventoryIndex01:.65,surfaceLiquidWaterCoverageFraction01:.59,surfaceIceCoverageFraction01:.08,waterVaporFraction01:.02,retainedAtmosphericWaterVaporMoleFraction01:.012,meanSurfaceTemperatureKelvin:285,climateStabilityIndex01:.85,retainedSurfacePressurePascal:101325,geologicalActivityIndex01:.27,volcanismIndex01:.12,hasPersistentSurfaceLiquidWater:true,surfaceWaterRegime:'OCEANS',volcanismRegime:'LOW'}),
    opticalSurfaceGravityMetersPerSecondSquared:9.81,opticalReferenceInsolationEarth:1,
    visualCivilizationTier:colonized?'VERY_ADVANCED':null};
  const appearance=createSystemScenePlanetAppearanceV1(snapshot,`DYSON-LAB-${seed}`,null,null,false,null,256);
  const geometry=new THREE.SphereGeometry(radius,64,40),root=new THREE.Group();
  root.add(new THREE.Mesh(geometry,appearance.material),...appearance.overlays);
  return owned(root,[geometry,appearance.material,...appearance.resources],undefined,appearance.lightBinding);
}

/** Same projection + renderer as scientific moons (no substitute solid sphere). */
export function createDysonLabCanonicalMoon(seed:number,id:string,radius:number):DysonLabBodyVisual {
  const presentation=buildSystemSceneMoonPresentationV1({moonIdentity:`DYSON-LAB-${seed}-${id}`,hostPlanetType:'TERRESTRIAL',radiusEarth:.18,massEarth:.009,meanDensityGramsPerCubicCentimeter:3.2,surfaceGravityEarth:.12,atmosphereRetentionIndex01:0,atmosphereRegime:'NONE',atmosphereScenarioPressurePascal:null,atmosphereScenarioSpecies:[],waterInventoryIndex01:.08,inferredIceRichnessIndex01:.12,subsurfaceOceanPotentialIndex01:0,surfaceLiquidWaterPotentialIndex01:0,waterRegime:'NONE',estimatedSurfaceTemperatureKelvin:195,geologicalActivityIndex01:.03,tidalHeatingIndex01:0,geologyRegime:'INERT',overallHabitabilityIndex01:0,isPotentiallyHabitable:false,giantHostSpecialization:false,giantCompositionRegime:'ROCK_RICH',isLargeGiantMoon:false,isTidallyActiveGiantMoon:false,isOceanBearingGiantMoonCandidate:false});
  const visual=createSystemSceneMoonRenderableV1(presentation);
  visual.root.scale.setScalar(radius/Math.max(1e-6,presentation.presentationRadiusScene));
  return owned(visual.root,visual.resources);
}
