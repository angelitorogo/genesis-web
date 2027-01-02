import {bindSurfaceRefraction4112} from './colsurf-refraction-4112';
import {bindStellarExteriorOpticsSURF2HF1} from '../system/system-scene-stellar-exterior-optics-surf2-hf1';
import * as THREE from 'three';
import {stellarCanonicalOpticsSURF2, type StellarVisualIdentitySURF2} from '../system/system-scene-stellar-visual-surf2';
import {createRadialGlowTexture,createStellarGlareTexture,stellarPhotosphereMaterial,stellarSpriteMaterial,stellarDiffractionColor} from '../system/system-scene-stellar-artwork-surf2';
import {stellarPointWeightORBVIS1R3,stellarPointTexturePixelsORBVIS1R3,type StellarOpticalRoleORBVIS1R3} from '../system/system-scene-stellar-optics-orbvis1r3';

/** Each inspection owns its GPU resources; neither orbit nor another open view
 * can be affected by its eclipse, atmospheric uniforms or disposal. */
export function createSurfaceStarResourcesSURF2(){
  const geometry=new THREE.SphereGeometry(.5,48,32);
  const corona=createRadialGlowTexture('broad'),bloom=createRadialGlowTexture('compact'),glare=createStellarGlareTexture();
  return {geometry,corona,bloom,glare,dispose(){geometry.dispose();corona.dispose();bloom.dispose();glare.dispose();}};
}
export type SurfaceStarResourcesSURF2=ReturnType<typeof createSurfaceStarResourcesSURF2>;

export function createSurfaceStarVisualSURF2(identity:StellarVisualIdentitySURF2,resources:SurfaceStarResourcesSURF2){
  const optics=stellarCanonicalOpticsSURF2(identity);
  const material=stellarPhotosphereMaterial(identity,optics.visualColor);
  // The actual orbital shader, including its seed and color conventions.
  // Atmosphere alone supplies an extra alpha; normal blending avoids adding
  // the photosphere to its own glare. Depth still masks all interior sprites.
  material.uniforms['uTransmissionSURF2']={value:1};
  material.uniforms['uSkyFloorSURF2']={value:new THREE.Color(0,0,0)};
  material.fragmentShader='uniform float uTransmissionSURF2;\nuniform vec3 uSkyFloorSURF2;\n'+material.fragmentShader.replace(
    'gl_FragColor = vec4(color * intensity, 1.0);','gl_FragColor = vec4(max(color * intensity, uSkyFloorSURF2), uTransmissionSURF2);');
  material.transparent=true;
  const core=new THREE.Mesh(resources.geometry,material);
  const baseColor=(material.uniforms['uBaseColor']!.value as THREE.Color).clone();
  const hotColor=(material.uniforms['uHotColor']!.value as THREE.Color).clone();
  const sprite=(map:THREE.Texture,color:THREE.ColorRepresentation,opacity:number)=>new THREE.Sprite(stellarSpriteMaterial(map,color,opacity));
  const outerHalo=sprite(resources.corona,optics.visualColor,optics.coronaOpacity);
  const bloom=sprite(resources.bloom,optics.visualColor,optics.bloomOpacity);
  const halo=sprite(resources.bloom,optics.visualColor,optics.aureoleOpacity);
  const glare=sprite(resources.glare,identity.starvisFamily==='BROWN_DWARF'?optics.visualColor:stellarDiffractionColor(optics.visualColor,optics.energy01),optics.glareOpacity);
  const layers=[
    {sprite:outerHalo,diameter:optics.coronaDiameter,opacity:optics.coronaOpacity,role:'outer' as const},
    {sprite:bloom,diameter:optics.bloomDiameter,opacity:optics.bloomOpacity,role:'core' as const},
    {sprite:halo,diameter:optics.aureoleDiameter,opacity:optics.aureoleOpacity,role:'inner' as const},
    {sprite:glare,diameter:optics.glareDiameter,opacity:optics.glareOpacity,role:'glare' as const},
  ].map(layer=>({...layer,color:layer.sprite.material.color.clone()}));
  // 41.8-HF3: surface stars keep the same visual assets but ordinary
  // families receive a stronger soft-limb overlap to eliminate the contour.
  const stellarLimbInset=identity.starvisFamily==='WHITE_DWARF'?1:1.9;
  for(const layer of layers)bindStellarExteriorOpticsSURF2HF1(layer.sprite,core,.5,true,stellarLimbInset);
  const setRefraction4112=bindSurfaceRefraction4112(core,[outerHalo,bloom,halo,glare]);
  const objects=[core,outerHalo,bloom,halo,glare] as const;
  for(const object of objects)object.frustumCulled=false;
  const warmLinear=new THREE.Color('#e8a36f');
  // The canonical photosphere shader explicitly uses display RGB floats,
  // while Three's SpriteMaterial color is linear. Keep each convention.
  const warmDisplay=new THREE.Color(232/255,163/255,111/255);
  const filterLinear404=new THREE.Color(1,1,1),filterDisplay404=new THREE.Color(1,1,1);
  const update=(diameter:number,diameterPixels:number,worldPerPixel:number,
      coreVisible:boolean,coreTransmission:number,haloTransmission:number,haze:number,rank:number,skyColor?:THREE.Color,spectralFilter404?:readonly [number,number,number])=>{
    setRefraction4112(core.position,core.up,1);
    const scale=diameter/(2*identity.radiusScene);
    // The .5 unit sphere uses the existing HF5 presentation diameter.
    core.scale.setScalar(diameter);
    core.renderOrder=rank;
    core.visible=coreVisible;
    material.uniforms['uTransmissionSURF2']!.value=coreTransmission;
    const skyFloor=material.uniforms['uSkyFloorSURF2']!.value as THREE.Color;
    if(skyColor)skyFloor.copy(skyColor).convertLinearToSRGB();else skyFloor.setRGB(0,0,0);
    (material.uniforms['uBaseColor']!.value as THREE.Color).copy(baseColor).lerp(warmDisplay,haze*.49);
    (material.uniforms['uHotColor']!.value as THREE.Color).copy(hotColor).lerp(warmDisplay,haze*.49);
    if(spectralFilter404){
      filterLinear404.setRGB(...spectralFilter404);
      filterDisplay404.copy(filterLinear404).convertLinearToSRGB();
      (material.uniforms['uBaseColor']!.value as THREE.Color).multiply(filterDisplay404);
      (material.uniforms['uHotColor']!.value as THREE.Color).multiply(filterDisplay404);
    }
    const pointWeight=stellarPointWeightORBVIS1R3(diameterPixels);
    for(let i=0;i<layers.length;i++){
      const layer=layers[i]!,s=layer.sprite;
      const base=layer.diameter*scale;
      const pointFloor=stellarPointTexturePixelsORBVIS1R3(layer.role as StellarOpticalRoleORBVIS1R3,optics.energy01)*worldPerPixel;
      const size=base+Math.max(0,pointFloor-base)*pointWeight;
      s.scale.set(size,size,1);s.position.copy(core.position);
      s.renderOrder=rank+i+1;
      s.material.color.copy(layer.color).lerp(warmLinear,haze*(layer.role==='outer'||layer.role==='inner'?.70:.49));
      if(spectralFilter404)s.material.color.multiply(filterLinear404);
      s.material.opacity=layer.opacity*haloTransmission;
      s.visible=s.material.opacity>0;
    }
  };
  return {core,halo,outerHalo,glare,bloom,objects,update,setRefraction4112,dispose(){for(const object of objects)object.material.dispose();}};
}
export type SurfaceStarVisualSURF2=ReturnType<typeof createSurfaceStarVisualSURF2>;
