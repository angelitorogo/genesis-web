/** GENESIS COLSURF.N1 — cielo colonial dinámico (solo reconstrucción de la ficha).
 * El tiempo y los cuerpos proceden del simulador; las estrellas de fondo son
 * puntos de contexto procedurales, NO observaciones astrométricas catalogadas.
 */
import * as THREE from 'three';
import {hf9LunarLights,hf9AtmosphericVeil} from './colsurf-n2-hf9-lunar-light';
import {hf9BindLunarMaterial} from './colsurf-n2-hf9-lunar-material';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
import {colsurfN2HF5OpticalFloorPixels} from './colsurf-n2-hf5-star-targets';
import {colsurfN2DirectStarTransmission,colsurfN2TwilightDiffuseTransmission,colsurfN2HF7Exposure} from './colsurf-n2-stellar-horizon-occlusion';
import {colsurfN2HF6CloudLightRGB} from './colsurf-n2-hf6-cloud-light';
import {colsurf4SkyProfile} from './colsurf4-colonial-atmosphere';
import {createSystemSceneMoonRenderableV1} from '../system/system-scene-moon-renderable';
import type {SystemSceneMoonPresentationV1} from '../system/system-scene-moon-presentation';

export type ColsurfN1DayState='DAY'|'SUNRISE'|'SUNSET'|'CIVIL_TWILIGHT'|'ASTRONOMICAL_TWILIGHT'|'NIGHT';
export interface ColsurfN1Source {
  readonly x:number;readonly y:number;readonly z:number;readonly weight01:number;
  /** Dirección procedente del sistema, no del fondo procedural. */
  readonly sourceStarId?:string;
  readonly sourceStarColorHex?:string;
  readonly sourceRadiusSolar?:number|null;
  readonly sourceLuminositySolar?:number|null;
  /** La fuente de respaldo de fixtures antiguos no constituye un astro real. */
  readonly physicallyResolved?:boolean;
  /** Radio angular inferido con irradiancia física cuando esos datos existen. */
  readonly angularRadiusRadians?:number;
}
export interface ColsurfN1Moon {
  readonly id:string;
  readonly directionWorld:THREE.Vector3;
  readonly angularRadiusRadians:number;
  readonly colorHex:string;
  readonly presentation?:SystemSceneMoonPresentationV1;
  readonly centrePlanetRadiiWorld?:THREE.Vector3;
  readonly hostRadiusEarth?:number;
}
export interface ColsurfN1State {
  readonly state:ColsurfN1DayState;
  readonly solarElevationRadians:number;
  readonly night01:number;
  readonly starVisibility01:number;
}
export interface ColsurfN1NightBinding {
  update(camera:THREE.Camera, sources:readonly ColsurfN1Source[], moons:readonly ColsurfN1Moon[], viewportHeightPx?:number):void;
  dispose():void;
}
const SOLAR_RADIUS_AU=0.00465046726;
/**
 * Las direcciones corresponden al campo de luz estelar de la ficha. Cuando se
 * conoce la insolación absoluta, repartimos el flujo entre fuentes con la misma
 * compresión sqrt(flux) del contrato VISSURF.6 para derivar el radio angular.
 * Si faltan datos, se deja el radio sin calibrar; el render usa un tamaño
 * convencional de inspección sin presentarlo como observación física.
 */
export function colsurfN1CalibrateStellarSources(
  sources:readonly ColsurfN1Source[],insolationEarth:number|null|undefined,
):readonly ColsurfN1Source[]{
  const sumSquared=sources.reduce((sum,source)=>sum+
    (Number.isFinite(source.weight01)&&source.weight01>0?source.weight01**2:0),0);
  return Object.freeze(sources.map(source=>{
    const radius=source.sourceRadiusSolar??null;
    const luminosity=source.sourceLuminositySolar??null;
    const reliable=source.physicallyResolved!==false &&
      Number.isFinite(insolationEarth)&&Number(insolationEarth)>0 &&
      radius!==null && Number.isFinite(radius)&&radius>0 &&
      luminosity!==null && Number.isFinite(luminosity)&&luminosity>0 &&
      Number.isFinite(source.weight01)&&source.weight01>0 && sumSquared>0;
    if(!reliable)return Object.freeze({...source});
    const flux=Number(insolationEarth)*source.weight01**2/sumSquared;
    const distanceAu=Math.sqrt(luminosity!/flux);
    const ratio=SOLAR_RADIUS_AU*radius!/distanceAu;
    const angle=Math.asin(clamp(ratio,0,1));
    return Object.freeze({...source,angularRadiusRadians:angle});
  }));
}

/** Proyección local de la fuente, independiente del ángulo de la cámara. */
export function colsurfN1StellarAltitude(normal:THREE.Vector3,
  source:Pick<ColsurfN1Source,'x'|'y'|'z'>):number|null{
  const direction=new THREE.Vector3(source.x,source.y,source.z);
  if(!Number.isFinite(direction.x)||!Number.isFinite(direction.y)||
     !Number.isFinite(direction.z)||direction.lengthSq()<1e-12||normal.lengthSq()<1e-12)return null;
  return Math.asin(clamp(normal.clone().normalize().dot(direction.normalize()),-1,1));
}

function sunTexture(glow:boolean):THREE.DataTexture{
  const size=128;
  const data=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const dx=(x+.5-size/2)/(size/2),dy=(y+.5-size/2)/(size/2);
    const r=Math.hypot(dx,dy);
    const opacity=glow?Math.exp(-r*r*6.8)*Math.max(0,1-r*r):
      1-smooth(.82,.995,r);
    const i=(y*size+x)*4;
    data[i]=255;data[i+1]=255;data[i+2]=255;
    data[i+3]=Math.round(clamp(opacity)*255);
  }
  const texture=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.magFilter=THREE.LinearFilter;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;
  texture.needsUpdate=true;
  return texture;
}

interface SunDisplay {
  readonly core:THREE.Sprite;
  readonly halo:THREE.Sprite;
  readonly intrinsicColor:THREE.Color;
}

const clamp=(value:number,min=0,max=1)=>Math.min(max,Math.max(min,value));
const smooth=(from:number,to:number,value:number)=>{
  const t=clamp((value-from)/(to-from));return t*t*(3-2*t);
};
function stableHash(seed:number,index:number):number{
  let n=(seed^Math.imul(index+1,0x9e3779b1))>>>0;
  n^=n>>>16;n=Math.imul(n,0x7feb352d)>>>0;
  n^=n>>>15;n=Math.imul(n,0x846ca68b)>>>0;
  return ((n^(n>>>16))>>>0)/4294967295;
}

/** Determina el día real local a partir de las direcciones físicas de estrellas. */
export function colsurfN1EvaluateDaylight(normal:THREE.Vector3,
  sources:readonly ColsurfN1Source[],cloud01:number,pressurePa:number|null,
  previousElevationRadians?:number,
):ColsurfN1State {
  let highest=-Infinity;
  for(const source of sources){
    if(source.physicallyResolved===false||!Number.isFinite(source.weight01)||source.weight01<=0)continue;
    const altitude=colsurfN1StellarAltitude(normal,source);
    if(altitude!==null)highest=Math.max(highest,altitude);
  }
  // Sin fuentes fiables no inferir un ciclo astronómico ni iluminar estrellas.
  const exposure=colsurfN2HF7Exposure(normal,sources);
  if(exposure===null)return {state:'DAY',solarElevationRadians:Math.PI/2,night01:0,starVisibility01:0};
  const elevation=highest;
  const night01=1-exposure;
  const pa=pressurePa===null?101325:Math.max(0,pressurePa);
  const extinction=pa<100 ? 1 : pa<6000 ? .98 : pa<150000 ? .93 : .75;
  // Contraste del firmamento: no mantener un velo diurno en noche profunda.
  // Los sprites ocultan localmente el fondo; no apagar todos los claros del cielo.
  const stars=clamp(Math.pow(night01,3)*extinction*(1-clamp(cloud01)*.45));
  const state:ColsurfN1DayState=elevation>.085?'DAY':
    elevation>=0?(previousElevationRadians!==undefined&&elevation>previousElevationRadians?'SUNRISE':'SUNSET'):elevation>-.10?'CIVIL_TWILIGHT':
    elevation>-.30?'ASTRONOMICAL_TWILIGHT':'NIGHT';
  return {state,solarElevationRadians:elevation,night01,starVisibility01:stars};
}

/** Visibilidad real respecto a la normal del enclave, sin obligar a que haya luna. */
export function colsurfN1MoonAboveHorizon(normal:THREE.Vector3,moon:ColsurfN1Moon):boolean{
  return Number.isFinite(moon.angularRadiusRadians) && moon.angularRadiusRadians>0 &&
    moon.directionWorld.lengthSq()>1e-12 &&
    normal.dot(moon.directionWorld.clone().normalize())>Math.sin(-moon.angularRadiusRadians);
}

interface NightCloudMaterial {readonly material:THREE.SpriteMaterial;readonly opacity:number;readonly color:THREE.Color}
interface MoonMesh {lighting?:ReturnType<typeof hf9BindLunarMaterial>;readonly object:THREE.Object3D;readonly nativeRadius:number;readonly resources:readonly {dispose():void}[]}

/**
 * Proyección celeste N1R2: el fondo está centrado en el observador y los
 * vectores permanecen en el marco inercial del sistema. No se modifican ni la
 * posición ni la proyección de la cámara de COLSURF.3R2.
 *
 * Con un far microscópico de inspección, las distancias de mundo arbitrarias
 * pueden colocar los astros fuera del volumen de recorte aunque estén encima
 * del horizonte. La distancia de representación depende del frustum vigente,
 * nunca de la distancia física real entre los cuerpos.
 */
export function colsurfN1SkyDistance(camera:THREE.PerspectiveCamera):number{
  if(!Number.isFinite(camera.near)||!Number.isFinite(camera.far)||
     camera.near<=0||camera.far<=camera.near)return 1;
  return camera.near + (camera.far-camera.near)*.64;
}

/**
 * N2-HF4: tamaño óptico mínimo de una fuente puntual no resuelta en pantalla.
 * El disco físico mantiene su radio angular en los cálculos de horizonte;
 * solo su perfil de presentación recibe una huella subpíxel detectable.
 * NO altera direcciones, distancias, pesos de irradiancia ni órbitas.
 */
export function colsurfN1StellarDiscPresentation(
  camera:THREE.PerspectiveCamera, distance:number,
  physicalAngularRadius:number, viewportHeightPx:number, opticalFloorPx=2.75,
):{readonly physicalDiameter:number;readonly renderedDiameter:number;
   readonly physicalPixels:number;readonly renderedPixels:number}{
  const height=Number.isFinite(viewportHeightPx)&&viewportHeightPx>1?viewportHeightPx:720;
  const fovRadians=THREE.MathUtils.degToRad(camera.getEffectiveFOV());
  const worldPerPixel=2*distance*Math.tan(fovRadians/2)/height;
  const physicalDiameter=2*distance*Math.tan(clamp(physicalAngularRadius,.0000001,.09));
  // El mínimo actúa como una PSF de punto brillante; no infla la fotosfera física.
  // Mantener el contrato HF4 por defecto; HF5 solo amplía la huella en el
  // render colonial, sin modificar radio angular ni horizonte físico.
  const renderedDiameter=Math.max(physicalDiameter,worldPerPixel*2.75);
  const expandedDiameter=Math.max(renderedDiameter,worldPerPixel*Math.max(2.75,opticalFloorPx));
  return {
    physicalDiameter,renderedDiameter:expandedDiameter,
    physicalPixels:physicalDiameter/worldPerPixel,
    renderedPixels:expandedDiameter/worldPerPixel,
  };
}

export function colsurfN1SkyPoint(camera:THREE.PerspectiveCamera,
  direction:THREE.Vector3, distance=colsurfN1SkyDistance(camera)):THREE.Vector3{
  camera.updateWorldMatrix(true,false);
  return camera.getWorldPosition(new THREE.Vector3())
    .addScaledVector(direction.clone().normalize(),distance);
}

export function colsurfN1IsDirectionInFrustum(camera:THREE.PerspectiveCamera,
  direction:THREE.Vector3):boolean{
  if(direction.lengthSq()<1e-12)return false;
  camera.updateWorldMatrix(true,false);
  const sight=camera.getWorldDirection(new THREE.Vector3());
  if(sight.dot(direction)<0)return false;
  const projected=colsurfN1SkyPoint(camera,direction).project(camera);
  return Number.isFinite(projected.x)&&Number.isFinite(projected.y)&&
    Math.abs(projected.x)<=1&&Math.abs(projected.y)<=1&&
    projected.z>=-1&&projected.z<=1;
}


/** Construye solo efectos temporales. Todos los recursos y valores se restituyen al cerrar. */
export function attachColsurfN1LocalNight(
  scene:THREE.Scene,site:THREE.Object3D,footprint:number,
  seed:number,environment:Colsurf3Environment,hasLocalFixturesHF10=false,
):ColsurfN1NightBinding|null {
  if(environment.moon||!Number.isFinite(footprint)||footprint<=0)return null;
  const sky=colsurf4SkyProfile(environment);
  const daySky=new THREE.Color(sky.skyHex);
  const dayFog=new THREE.Color(sky.horizonHex);
  const nightSky=daySky.clone().multiplyScalar(sky.hasAtmosphere ? .00035 : .0001);
  const nightFog=dayFog.clone().multiplyScalar(sky.hasAtmosphere ? .0005 : .0001);
  // N1R2: ningún astro se colocará a una distancia arbitraria del planeta.
  const cloudCover=clamp(environment.localCloudClassCOLSURF6JHF1==='CLEAR' ? 0 :
    environment.localCloudCoverageFraction01??
    environment.nearbyCloudCoverageFraction01??environment.cloudCoverageFraction01??0);
  const pressure=environment.pressurePascal??null;

  // Punto de referencia inercial: los astros NO se atan a la rotación del suelo.
  const starDirections:THREE.Vector3[]=[];
  const starColors:number[]=[];
  const starPositions:number[]=[];
  for(let i=0;i<280;i++){
    const z=2*stableHash(seed,i*7+1)-1;
    const a=stableHash(seed,i*7+2)*Math.PI*2;
    const v=new THREE.Vector3(Math.cos(a)*Math.sqrt(1-z*z),z,
      Math.sin(a)*Math.sqrt(1-z*z));
    starDirections.push(v);
    // Direcciones inerciales unitarias. El radio se aplica al renderizar.
    starPositions.push(v.x,v.y,v.z);
    const warmth=stableHash(seed,i*7+3);
    const brightness=.48+.52*stableHash(seed,i*7+4);
    starColors.push(brightness*(warmth<.2 ? .86 : 1),brightness*(warmth<.2 ? .90 : 1),
      brightness*(warmth>.8 ? .88 : 1));
  }
  const positions=new Float32Array(starPositions);
  const colorAttribute=new Float32Array(starColors);
  const colors=new Float32Array(starColors);
  const starGeometry=new THREE.BufferGeometry();
  starGeometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
  const starColorBuffer=new THREE.BufferAttribute(colors,3);
  starGeometry.setAttribute('color',starColorBuffer);
  const starMaterial=new THREE.PointsMaterial({color:0xffffff,size:1.7,sizeAttenuation:false,
    vertexColors:true,transparent:true,opacity:0,depthWrite:false,depthTest:true,fog:false});
  const stars=new THREE.Points(starGeometry,starMaterial);
  stars.name='COLSURF.N1 cielo estelar de reconstrucción';
  stars.frustumCulled=false;
  scene.add(stars);

  // N1R1: estrellas *locales* reales, distintas de las 280 estrellas lejanas.
  // Comparten exactamente la dirección de la fuente que ilumina el material.
  const sunCoreTexture=sunTexture(false);
  const sunHaloTexture=sunTexture(true);
  const solarDiscs=new Map<string,SunDisplay>();
  const makeSolarDisc=(key:string,colorHex:string):SunDisplay=>{
    const intrinsicColor=new THREE.Color(/^#[0-9a-f]{6}$/i.test(colorHex)?colorHex:'#fff3df');
    const coreMaterial=new THREE.SpriteMaterial({map:sunCoreTexture,color:intrinsicColor.clone(),
      transparent:true,opacity:0,depthWrite:false,depthTest:true,fog:false,toneMapped:false});
    const haloMaterial=new THREE.SpriteMaterial({map:sunHaloTexture,color:intrinsicColor.clone(),
      transparent:true,opacity:0,depthWrite:false,depthTest:true,fog:false,toneMapped:false});
    const core=new THREE.Sprite(coreMaterial),halo=new THREE.Sprite(haloMaterial);
    core.name='COLSURF.N1R1 disco estelar '+key;
    halo.name='COLSURF.N1R1 halo estelar '+key;
    core.frustumCulled=false;halo.frustumCulled=false;
    // Delante del fondo estelar pero detrás de nubes y terreno oclusor.
    core.renderOrder=2;halo.renderOrder=1;
    scene.add(core,halo);
    return {core,halo,intrinsicColor};
  };

  // Luces propias en el enclave: atenuación no singular al usar radios diminutos.
  const beacons=hasLocalFixturesHF10?[]:[new THREE.PointLight(0xffddb5,0,footprint*14,0),
    new THREE.PointLight(0xaed5ff,0,footprint*12,0)];
  beacons[0]?.position.set(footprint*.45,footprint*2.2,footprint*.28);
  beacons[1]?.position.set(-footprint*.38,footprint*2.1,-footprint*.27);
  for(const beacon of beacons){
    beacon.name='COLSURF.N1 focos funcionales nocturnos';
    site.add(beacon);
  }
  const lamp=new THREE.HemisphereLight(0xb4cbe2,0x28303c,0);
  lamp.name='COLSURF.N1 visibilidad nocturna colonial';
  scene.add(lamp);
  const colonyFill=new THREE.DirectionalLight(0xffe4b8,0);
  colonyFill.name='COLSURF.N1 iluminación de apoyo colonial';
  scene.add(colonyFill);
  const moonGeometry=new THREE.SphereGeometry(1,32,20);
  const moons=new Map<string,MoonMesh>();
  const sitePosition=new THREE.Vector3(),normal=new THREE.Vector3();
  const cloudMaterials:NightCloudMaterial[]=[];
  // HF6: los SpriteMaterial no reciben DirectionalLight; modular RGB lineal.
  // No cambiar la geometría, textura ni densidad óptica de los bancos.
  site.traverse(obj=>{
    if(!(obj instanceof THREE.Sprite)||!(obj.parent?.name.includes('bancos nubosos') || obj.parent?.name.includes('nubes locales')))return;
    if(!(obj.material instanceof THREE.SpriteMaterial))return;
    cloudMaterials.push({material:obj.material,opacity:obj.material.opacity,color:obj.material.color.clone()});
  });
  let disposed=false;
  let previousElevation:number|undefined;
  let lastDiagnosticSignature:string|null=null;
  const update=(viewCamera:THREE.Camera,sources:readonly ColsurfN1Source[],
    moonList:readonly ColsurfN1Moon[],viewportHeightPx=720)=>{
    if(!(viewCamera instanceof THREE.PerspectiveCamera))return;
    const camera=viewCamera;
    const skyDistance=colsurfN1SkyDistance(camera);
    const cameraPosition=camera.getWorldPosition(new THREE.Vector3());
    if(disposed)return;
    site.updateWorldMatrix(true,false);
    site.getWorldPosition(sitePosition);
    site.getWorldQuaternion(_rotation);
    normal.set(0,1,0).applyQuaternion(_rotation).normalize();
    const state=colsurfN1EvaluateDaylight(normal,sources,cloudCover,pressure,previousElevation);
    previousElevation=state.solarElevationRadians;
    const darkness=state.night01;
    if(scene.background instanceof THREE.Color)scene.background.copy(daySky).lerp(nightSky,darkness);
    if(scene.fog instanceof THREE.Fog)scene.fog.color.copy(dayFog).lerp(nightFog,darkness);
    // Ya existe el motor de luces del planeta. Este relleno solo actúa de noche.
    // N2-HF3: N1 añadía un segundo hemisferio con potencia 0.28 y una luz
    // direccional global que revelaban rocas incluso con todas las estrellas
    // ocultas. La noche profunda solo conserva un fondo instrumental mínimo.
    // Las balizas de la colonia siguen siendo fuentes locales independientes.
    lamp.intensity=.0015*darkness;
    for(const beacon of beacons)beacon.intensity=1.15*darkness;
    colonyFill.intensity=0;
    colonyFill.position.copy(sitePosition).addScaledVector(normal,footprint*60);
    colonyFill.target.position.copy(sitePosition);
    if(colonyFill.target.parent!==scene)scene.add(colonyFill.target);

    // La estrella local está fija en el marco astronómico, mientras la
    // normal de la colonia rota con el planeta. La salida y la puesta quedan
    // ligadas al MISMO tiempo y dirección que el terminador, sin animación fake.
    const desiredSolarIds=new Set<string>();
    const solarDiagnostics:Array<{id:string;elevationDegrees:number;physicalPixels:number;
      renderedPixels:number;inCamera:boolean;weight01:number;
      nearestOtherStarDegrees:number|null}>=[];
    sources.forEach((source,index)=>{
      if(source.physicallyResolved===false || !Number.isFinite(source.weight01) ||
         source.weight01<=0)return;
      const direction=new THREE.Vector3(source.x,source.y,source.z);
      if(!Number.isFinite(direction.x)||!Number.isFinite(direction.y)||
         !Number.isFinite(direction.z)||direction.lengthSq()<1e-12)return;
      direction.normalize();
      const id=source.sourceStarId??String(index);
      const key=index+':'+id;
      desiredSolarIds.add(key);
      let sun=solarDiscs.get(key);
      if(!sun){
        sun=makeSolarDisc(key,source.sourceStarColorHex??'#fff3df');
        solarDiscs.set(key,sun);
      }
      const altitude=Math.asin(clamp(normal.dot(direction),-1,1));
      const radius=clamp(source.angularRadiusRadians??SOLAR_RADIUS_AU,.0004,.09);
      const height01=smooth(-radius,radius,altitude);
      const haze=sky.hasAtmosphere ? 1-smooth(-.025,.16,altitude) : 0;
      const attenuation=sky.hasAtmosphere ? .88-.22*haze : 1;
      sun.core.visible=altitude>-radius && height01>.003;
      sun.halo.visible=altitude>-.055;
      sun.core.position.copy(cameraPosition).addScaledVector(direction,skyDistance);
      sun.halo.position.copy(sun.core.position);
      const presentation=colsurfN1StellarDiscPresentation(
        camera,skyDistance,radius,viewportHeightPx,
        colsurfN2HF5OpticalFloorPixels(source.weight01));
      // Una secundaria pequeña podía proyectarse con menos de un píxel:
      // seguía iluminando la escena, pero su disco no generaba fragmentos.
      // La PSF mínima permite ver estrellas reales sin moverlas de dirección.
      sun.core.scale.set(presentation.renderedDiameter,presentation.renderedDiameter,1);
      // Halo limitado para no cubrir el cielo al ampliar una estrella subpíxel.
      sun.halo.scale.set(presentation.renderedDiameter*4.5,presentation.renderedDiameter*4.5,1);
      // Ayuda a detectar soles físicamente alineados: dos astros casi
      // colineales no deben desplazarse artificialmente para separarlos.
      let nearestOtherStarDegrees:number|null=null;
      for(let otherIndex=0;otherIndex<sources.length;otherIndex++){
        const other=sources[otherIndex]!;
        if(otherIndex===index||other.physicallyResolved===false ||
           !Number.isFinite(other.weight01)||other.weight01<=0)continue;
        const otherDirection=new THREE.Vector3(other.x,other.y,other.z);
        if(!Number.isFinite(otherDirection.lengthSq())||otherDirection.lengthSq()<=1e-12)continue;
        const angle=THREE.MathUtils.radToDeg(Math.acos(clamp(
          direction.dot(otherDirection.normalize()),-1,1)));
        nearestOtherStarDegrees=nearestOtherStarDegrees===null?angle:
          Math.min(nearestOtherStarDegrees,angle);
      }
      solarDiagnostics.push({id,elevationDegrees:Number(THREE.MathUtils.radToDeg(altitude).toFixed(2)),
        physicalPixels:Number(presentation.physicalPixels.toFixed(2)),
        renderedPixels:Number(presentation.renderedPixels.toFixed(2)),
        inCamera:colsurfN1IsDirectionInFrustum(camera,direction),
        weight01:Number(source.weight01.toFixed(4)),
        nearestOtherStarDegrees:nearestOtherStarDegrees===null?null:
          Number(nearestOtherStarDegrees.toFixed(3))});
      const orange=new THREE.Color('#e8a36f');
      sun.core.material.color.copy(sun.intrinsicColor).lerp(orange,haze*.49);
      sun.halo.material.color.copy(sun.intrinsicColor).lerp(orange,haze*.70);
      sun.core.material.opacity=height01*.99*attenuation;
      sun.halo.material.opacity=.26*Math.sqrt(clamp(source.weight01)) *
        smooth(-.055,.095,altitude) * (.82+.18*darkness);
    });
    for(const [id,sun] of solarDiscs){
      if(desiredSolarIds.has(id))continue;
      sun.core.visible=false;sun.halo.visible=false;
    }

    // El cielo lejano no tiene paralaje local: el observador está en el centro
    // de la bóveda, pero las DIRECCIONES permanecen fijas en el mundo.
    // Un fondo ligado al sitio producía deriva/popping al orbitar la cámara.
    stars.position.copy(cameraPosition);
    stars.scale.setScalar(skyDistance);
    starMaterial.opacity=state.starVisibility01;
    for(let i=0;i<starDirections.length;i++){
      const horizon=normal.dot(starDirections[i]!);
      const factor=smooth(-.007,.07,horizon);
      colors[i*3]=colorAttribute[i*3]!*factor;
      colors[i*3+1]=colorAttribute[i*3+1]!*factor;
      colors[i*3+2]=colorAttribute[i*3+2]!*factor;
    }
    starColorBuffer.needsUpdate=true;
    if(cloudMaterials.length>0){
      // Cada estrella aporta exclusivamente su luz: mismo horizonte, pesos y
      // reloj que el terreno. El crepúsculo difuso es una aproximación visual;
      // el atlas no proporciona alturas físicas de cada banco nuboso.
      const cloudLight=colsurfN2HF6CloudLightRGB(sources
        .filter(source=>source.physicallyResolved!==false &&
          Number.isFinite(source.weight01)&&source.weight01>0 &&
          colsurfN1StellarAltitude(normal,source)!==null)
        .map(source=>{
          const tint=new THREE.Color(/^#[0-9a-f]{6}$/i.test(source.sourceStarColorHex??'')
            ?source.sourceStarColorHex!:'#ffffff');
          return {weight01:source.weight01,
            direct01:colsurfN2DirectStarTransmission(normal,source),
            diffuse01:colsurfN2TwilightDiffuseTransmission(normal,[source]),
            r:tint.r,g:tint.g,b:tint.b};
        }));
      for(const c of cloudMaterials){
        // Una nube oscura sigue ocultando el fondo; la opacidad no es luz.
        c.material.color.setRGB(c.color.r*cloudLight.r,c.color.g*cloudLight.g,c.color.b*cloudLight.b);
      }
    }

    const desired=new Set(moonList.map(m=>m.id));
    for(const [id,moon] of moons){if(!desired.has(id))moon.object.visible=false;}
    for(const moon of moonList){
      if(!colsurfN1MoonAboveHorizon(normal,moon)){
        const old=moons.get(moon.id);if(old)old.object.visible=false;
        continue;
      }
      // Frustum/depth reales de la cámara eliminan cuerpos fuera del campo.
      let instance=moons.get(moon.id);
      if(!instance){
        if(moon.presentation){
          // Misma geología y atlas procedurales de la ficha, a LOD bajo.
          const actual=createSystemSceneMoonRenderableV1(moon.presentation,null,null,{width:128,height:64});
          instance={object:actual.root,nativeRadius:Math.max(1e-8,moon.presentation.presentationRadiusScene),resources:actual.resources};
        }else{
          const geometry=new THREE.SphereGeometry(1,32,20);
          const material=new THREE.MeshStandardMaterial({color:moon.colorHex,roughness:.92,metalness:0});
          instance={object:new THREE.Mesh(geometry,material),nativeRadius:1,resources:[geometry,material]};
        }
        instance.object.name='COLSURF.N1 luna orbital '+moon.id;
        instance.object.traverse(obj=>{
          obj.frustumCulled=false;
          // La bruma del suelo sólo se aplica al terreno. Un astro a la
          // distancia de la bóveda no debe desaparecer por el far de esa niebla.
          if(obj instanceof THREE.Mesh){
            const materials=Array.isArray(obj.material)?obj.material:[obj.material];
            for(const material of materials){
              if(material instanceof THREE.MeshStandardMaterial)material.fog=false;
            }
          }
        });
        instance.lighting=hf9BindLunarMaterial(instance.object);
        scene.add(instance.object);
        moons.set(moon.id,instance);
      }
      const lunarLights=hf9LunarLights(sources,moon.centrePlanetRadiiWorld,moon.hostRadiusEarth);
      const altitude=Math.asin(clamp(normal.dot(moon.directionWorld.clone().normalize()),-1,1));
      instance.lighting?.update(lunarLights,sky.hasAtmosphere?hf9AtmosphericVeil(1-darkness,pressure,altitude):0,
        scene.background instanceof THREE.Color?scene.background:nightSky);
      instance.object.visible=true;
      instance.object.position.copy(cameraPosition)
        .addScaledVector(moon.directionWorld.clone().normalize(),skyDistance);
      instance.object.scale.setScalar(skyDistance*
        Math.tan(Math.min(.35,moon.angularRadiusRadians))/instance.nativeRadius);
    }
    {
      const luminous=sources.filter(source=>source.physicallyResolved!==false&&
        Number.isFinite(source.weight01)&&source.weight01>0);
      const above=luminous.filter(source=>(colsurfN1StellarAltitude(normal,source)??-Infinity)>=0);
      const inFrame=above.filter(source=>colsurfN1IsDirectionInFrustum(camera,
        new THREE.Vector3(source.x,source.y,source.z)));
      const moonsAbove=moonList.filter(m=>colsurfN1MoonAboveHorizon(normal,m));
      const moonsInFrame=moonsAbove.filter(m=>colsurfN1IsDirectionInFrustum(camera,m.directionWorld));
      const visibleSolarIds=solarDiagnostics
        .filter(star=>star.inCamera&&star.elevationDegrees>=0)
        .map(star=>star.id).join(',');
      const signature=[state.state,luminous.length,above.length,inFrame.length,
        moonList.length,moonsAbove.length,moonsInFrame.length,visibleSolarIds].join('|');
      if(signature!==lastDiagnosticSignature){
        lastDiagnosticSignature=signature;
        console.debug('[GENESIS COLSURF.N1R2] Proyección celeste',{
          dayState:state.state,
          resolvedLocalStars:luminous.length,
          aboveHorizonStars:above.length,
          inCameraStars:inFrame.length,
          modeledMoons:moonList.length,
          aboveHorizonMoons:moonsAbove.length,
          inCameraMoons:moonsInFrame.length,
          fallbackStarOnly:luminous.length===0,
          stars:solarDiagnostics,
        });
      }
    }
    // Update no altera campos de cámara ni modifica la semilla/persistencia.
  };
  const _rotation=new THREE.Quaternion();
  return Object.freeze({update,dispose:()=>{
    if(disposed)return;disposed=true;
    scene.remove(stars,lamp,colonyFill,colonyFill.target);
    for(const beacon of beacons)site.remove(beacon);
    starGeometry.dispose();starMaterial.dispose();
    for(const sun of solarDiscs.values()){
      scene.remove(sun.core,sun.halo);
      sun.core.material.dispose();sun.halo.material.dispose();
    }
    solarDiscs.clear();
    sunCoreTexture.dispose();sunHaloTexture.dispose();
    for(const moon of moons.values()){
      scene.remove(moon.object);
      for(const resource of moon.resources)resource.dispose();
    }
    moons.clear();
    for(const c of cloudMaterials){c.material.opacity=c.opacity;c.material.color.copy(c.color);}
    // La ficha restaura por separado cielo/bruma originales de COLSURF.4.
  }});
}
