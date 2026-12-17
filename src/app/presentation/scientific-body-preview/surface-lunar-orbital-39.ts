/** GENESIS 39.3-HF2: adapter to the exact D.3 orbital lunar field.
 * Do not regenerate, re-seed or overwrite the canonical crater catalogue. */
import type {SystemSceneMoonPresentationV1} from '../system/system-scene-moon-presentation';
import {buildMoonSurfaceMorphologyD,moonTextureDirectionD,sampleMoonTerrainD} from '../system/system-scene-moon-geomorphology';
import {lunarAtlasCoordinates39,lunarPrimaryImpactProfile39,type LunarOrbitalSampler39} from '../infrastructure/surface-global-geology-39';
export function createLunarOrbitalSampler39(moon:SystemSceneMoonPresentationV1,width:number,height:number,flipY:boolean):LunarOrbitalSampler39{
 const w=Number.isFinite(width)?Math.max(2,Math.floor(width)):1024,h=Number.isFinite(height)?Math.max(2,Math.floor(height)):512;
 const morphology=buildMoonSurfaceMorphologyD(moon);
 // Keep the entire wet-body geometry and water datum unchanged.
 const refineMoonRelief39=moon.presentationLiquidCoverage01===0;
 return (x,y,z)=>{
  const [u,v]=lunarAtlasCoordinates39(x,y,z,w,h,flipY);
  // D.3 accepts continuous texel coordinates: its analytic longitude and
  // latitude mapping is resolution-independent. Its +X convention is not
  // the SphereGeometry -X UV convention, hence this explicit conversion.
  const direction=moonTextureDirectionD(u,v,w,h);
  const sample=sampleMoonTerrainD(direction,moon,morphology);
  let bowl=0,rim=0,peak=0;
  for(const impact of morphology.impactCenters){
   const dot=direction.x*impact.center.x+direction.y*impact.center.y+direction.z*impact.center.z;
   if(dot<impact.thresholdCos)continue;
   const distance=Math.acos(Math.max(-1,Math.min(1,dot)))/impact.angularRadius;
   // D.3's existing depth and renewal are visual erosion proxies, not ages
   // in years. Keep the same centre and angular radius in both projections.
   const age=Math.max(0,Math.min(1,.62*(1-impact.depth)+.60*sample.renewed01+.16*morphology.crustRenewal01));
   const profile=lunarPrimaryImpactProfile39(distance,impact.angularRadius,impact.depth,age,refineMoonRelief39);
   const preservation=morphology.craterRetention01*(1-.91*sample.renewed01);
   bowl=Math.max(bowl,profile.bowl*preservation);rim=Math.max(rim,profile.rim*preservation);
   peak=Math.max(peak,profile.peak*preservation);
  }
  return {...sample,impactRelief01:-bowl+rim+peak};
 };
}
