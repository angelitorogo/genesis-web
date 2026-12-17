import type {ScientificBodyPreviewModel} from '../scientific/scientific-body-preview';
import type {Vida6Species} from '../../domain/life/vida6-ecosystems-species';
import {buildSystemScenePlanetTextureV1} from '../system/system-scene-planet-texture';
import {buildSystemScenePlanetSurfaceTextureV1} from '../system/system-scene-planet-surface-texture';
import {buildRiverNetwork395} from '../infrastructure/surface-rivers-39-5';
import {canonicalSurfaceGeology396,createEnvironmentWorld396,type EnvironmentAtlasSource396} from './environment-world-396';
import {compatibleHabitat396} from './regional-environment-396';
/** Headless reconstruction of the same low-resolution canonical semantic atlas
 * using the existing visual seeds, not the unrelated species identifier. */
export function speciesDistribution396(model:ScientificBodyPreviewModel,species:Vida6Species){
 if(model.kind!=='PLANET'&&model.kind!=='MOON')return null;
 const p=model.kind==='PLANET'?model.primary:undefined,m=model.kind==='MOON'?model.primary:undefined;
 const facts=model.primary.environmentFacts396;
 if(!facts||facts.biology===null)return null;
 let map:EnvironmentAtlasSource396|null=null;
 if(p?.surface?.solidSurfaceAvailable&&p.giantAtmosphere===null&&p.surfaceStyle!=='gaseous'){
  const baseTexture=buildSystemScenePlanetTextureV1({systemIdentity:'SCIENTIFIC-PREVIEW',planetId:p.planetId,surfaceStyle:p.surfaceStyle,baseColorHex:p.baseColorHex,visualSeedUint32:p.albedoVisualVariantUint32});
  const atlas=buildSystemScenePlanetSurfaceTextureV1({systemIdentity:'SCIENTIFIC-PREVIEW',planetId:p.planetId,baseTexture,surface:p.surface,vegetationProfile:p.vegetationProfile??undefined,nightCivilizationTier:p.nightCivilizationTier??null,visualSeedUint32:p.surfaceVisualVariantUint32});
  const river=atlas.surfaceClassMask&&atlas.drainageElevation395?buildRiverNetwork395({width:atlas.width,height:atlas.height,surfaceClassMask:atlas.surfaceClassMask,elevation:atlas.drainageElevation395},p.surface):null;
  map={userData:{genesisSolidSurfaceSourceVISSURF1:atlas,genesisRiverNetwork395:river??undefined},image:{width:atlas.width,height:atlas.height},flipY:true};
 }
 const profile=canonicalSurfaceGeology396(p,m,map);if(!profile)return null;
 const world=createEnvironmentWorld396(facts,profile,map),regions=new Map<string,number>();
 let resolved=0,compatible=0;const count=512;
 for(let i=0;i<count;i++){
  const lat=Math.asin(2*(i+.5)/count-1)*180/Math.PI,lon=i*137.507764%360-180,s=world.sample(lat,lon);if(!s)continue;
  const habitat=compatibleHabitat396(species.habitat,s,facts);if(habitat===null)continue;
  if(species.nutrition==='PHOTOSYNTHETIC'&&s.irradiationEarth===null)continue;
  resolved++;
  if(!habitat||(species.nutrition==='PHOTOSYNTHETIC'&&!(s.irradiationEarth!>0)))continue;
  compatible++;const label=s.biome??s.region;regions.set(label,(regions.get(label)??0)+1);
 }
 return {sampleCount:count,resolved,compatible,regions:[...regions].sort((a,b)=>b[1]-a[1]).map(([label,n])=>({label,share:compatible?n/compatible:0}))};
}
