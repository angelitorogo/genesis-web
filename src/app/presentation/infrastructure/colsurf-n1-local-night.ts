import {refractionDisplayScale4112} from './stellar-refraction-4112';
import {multipleHalos419} from '../../simulation/astronomy/sky-multiple-halos-419';
import {skyOpticalChannels4014} from '../../simulation/astronomy/sky-model-4014';
import {auroraMagneticLatitude4013,auroraDisplay4013,auroraPhase4013,type AuroraBody4013,type AtmospherePhenomena4013,galaxyStars4013,refraction4013,refractionDisc419,unresolvedOptics4013,DEFAULT_PHENOMENA4013,type GalaxySky4013,type MagneticSky4013,type Options4013} from '../../simulation/astronomy/sky-phenomena-4013';
import {createPhenomenaShell4013} from './sky-phenomena-render-4013';
import {moonReflection4011,ringReflection4011,nightDiscVisibility4011,nightBudget4011,nightShadowEligible4011,type NightContext4011,type NightSolid4011,type NightStar4011,type NightContribution4011} from './natural-night-lighting-4011';
import {createSystemSceneColonialHubVisualVISCIV7} from '../system/system-scene-colonial-hub-visciv7';
import {megaOpticalAngleHF5,type ColsurfMegaTargetHF5} from './colsurf-megastation-hf5';
import {bindHostAtmosphereHF1} from './colsurf-hostvis-hf1-material';
import {hostRingProjection405HF1,hostRingObserver405HF1,hostRingNear405HF1,type HostRingProjection405HF1} from './colsurf-host-ring-local-405-hf1';
import {skyHostPhase405,type SkyHostPhase405} from '../../simulation/astronomy/sky-host-405';
import {skyAtmosphereFrame404,skyAtmosphereRay404,skyDayContrast404,type SkyAtmosphereFrame404,type SkyAtmosphereRay404,type SkyBands404} from '../../simulation/astronomy/sky-atmosphere-404';
import {colsurfAtmosphere404,colsurfAtmosphereFrames404HF1,type ColsurfAtmosphere404} from './colsurf-atmosphere-404';
import {colsurfN2SafeEyeHeight} from './colsurf-n2-free-camera';
import {atmosphereStellarContinuumV1} from '../system/system-scene-atmosphere-optical-science';
import {skyHostSources403,type SkyStellarGeometry403} from '../../simulation/astronomy/sky-stellar-403';
import {hostProjectedReflectionHF5R5} from './host-projected-reflection-hf5r5';
import {hostLitReflectionHF5R4} from './host-lit-horizon-hf5r4';
import {hostLocalReflectionHF5R2} from './host-reflection-continuity-hf5r2';
import {hostHorizonSyncHF5R3} from './host-horizon-sync-hf5r3';
import {hostIlluminatedTintHF5R1,hostLightChromaHF5R1,type HostAtlasChromaHF5R1} from './host-reflection-chroma-hf5r1';
import {hostTerrainGainsHF5} from './host-night-fill-hf5';
import {createSurfaceStarResourcesSURF2,createSurfaceStarVisualSURF2,type SurfaceStarResourcesSURF2,type SurfaceStarVisualSURF2} from './colsurf-starvis-surf2';
import type {StellarVisualIdentitySURF2} from '../system/system-scene-stellar-visual-surf2';
import {hf4RingDisc,hf4ProjectedSolidAngle,hf4PhysicalRaySurvives,hf4LocalIllumination,hf4OpticalStarState,hf4HostReflectionTransmission,type HF4RingBand,type HF4RingPlane} from './colsurf-ringvis1-hf4-optics';
import type {SurfaceOrbitalObserver39} from './surface-orbital-light-39';
import {bindColsurfDysonAtmosphereHF18,colsurfDysonAtmosphereHF18} from './colsurf-dyson-atmosphere-hf18';
import {planetSkyOpacityHF14,EARTH_RADIUS_AU_HF14,type PlanetSkyPoint} from './colsurf-hf14-planet-sky';
import {EMPTY_COLSURF_DYSON_SKY,projectColsurfDyson,colsurfDysonTexture,type ColsurfDysonSky,type ColsurfDysonLayer,type ColsurfDysonProjection} from './colsurf-dyson-stellar-visual';
/** GENESIS COLSURF.N1 — cielo colonial dinámico (solo reconstrucción de la ficha).
 * El tiempo y los cuerpos proceden del simulador; las estrellas de fondo son
 * puntos de contexto procedurales, NO observaciones astrométricas catalogadas.
 */
import * as THREE from 'three';
import {hf14Eclipse,hf14Snapshot,hf14VisualStarRadius,type HF14SourceState,type HF14Disc,type HF14BodyGeometry} from './colsurf-n2-hf14-eclipses';
import {hf16DiscVisibility,type HF16HorizonProfile} from './colsurf-n2-hf16-topographic-horizon';
import {hf13StellarOptics,hf13DiffractionRGBA,type HF13OpticalIdentity} from './colsurf-n2-hf13-stellar-optics';
import {hf9LunarLights,hf9AtmosphericVeil,hf9PhaseFraction,type HF9Light} from './colsurf-n2-hf9-lunar-light';
import {hf11r3CanRender,type HF11R3Horizon} from './colsurf-n2-hf11r3-astronomy';
import {hf11r4HostShadow,hf11r4Overlap,hf11r4PhysicalWeights,type HF11R4Reflection,type HF11R4RGB} from './colsurf-n2-hf11r4-optics';
import {hf11r4SkyCompositor,type HF11R4SkyDraw} from './colsurf-n2-hf11r4-sky-compositor';
import {hf11r5Reflection,hf11r5ReflectionLights,hf11r5OpticalHorizon,hf11r5OpticalVisibleFraction} from './colsurf-n2-hf11r5-optics';
import {hf11r5BindHorizon,hf11r5UpdateHorizon} from './colsurf-n2-hf11r5-sky';
import {hostSkyProjectionHF1} from './colsurf-hostvis-hf1-optics';
import {hf11r1HostSkyProjection} from './colsurf-n2-hf11r1-host-projection';
import {hf9BindLunarMaterial} from './colsurf-n2-hf9-lunar-material';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
import {colsurfN2HF5OpticalFloorPixels} from './colsurf-n2-hf5-star-targets';
import {compactSkyOptics417HF1,compactSkyTarget417HF1} from './colsurf-compact-sky-417-hf1';
import {compactSkyDisk417HF3,COMPACT_DISK_FLOOR_PX_417HF3,COMPACT_DISK_CANONICAL_WIDTH_417HF4} from './colsurf-black-hole-sky-417-hf3';
import {createCompactHostLaboratoryVisual,orientCompactBlackHoleToCamera} from '../system/system-compact-host-laboratory-visual';
import type {LaboratoryCompactSceneGraph} from '../laboratory/galactic-objects/laboratory-compact-scene-graph';
import {colsurfLunarvis1HF3RemoteStarOptics, colsurfLunarvis1HF3NearestDistance} from './colsurf-lunarvis1-hf3-remote-stars';
import {colsurfN2DirectStarTransmission,colsurfN2TwilightDiffuseTransmission,colsurfN2HF7Exposure} from './colsurf-n2-stellar-horizon-occlusion';
import {colsurfN2HF6CloudLightRGB} from './colsurf-n2-hf6-cloud-light';
import {orbitalNightFillHF4,type OrbitalNightFillSource39} from './orbital-night-fill-hf4-39';
import {colsurf4SkyProfile} from './colsurf4-colonial-atmosphere';
import {createSystemSceneMoonRenderableV1} from '../system/system-scene-moon-renderable';
import type {SystemSceneMoonPresentationV1} from '../system/system-scene-moon-presentation';

export type ColsurfN1DayState='DAY'|'SUNRISE'|'SUNSET'|'CIVIL_TWILIGHT'|'ASTRONOMICAL_TWILIGHT'|'NIGHT';
export interface ColsurfN1Source extends HF13OpticalIdentity {
  readonly x:number;readonly y:number;readonly z:number;readonly weight01:number;
  /** Dirección procedente del sistema, no del fondo procedural. */
  readonly sourceStarId?:string;
  readonly isOrbitalHost?:boolean;
  readonly sourceStarColorHex?:string;
  readonly sourceStarvisVisualSURF2?:StellarVisualIdentitySURF2;
  readonly sourceRadiusSolar?:number|null;
  readonly sourceLuminositySolar?:number|null;
  readonly compactFieldORBVIS3?:boolean;
  readonly sourceAccretionDiskVisual417HF3?:boolean;
  readonly sourceCompactVisualIdentity417HF4?:string;
  /** La fuente de respaldo de fixtures antiguos no constituye un astro real. */
  readonly physicallyResolved?:boolean;
  readonly transmission01?:number;
  readonly directTransmissionHF14?:number;
  readonly horizonTransmissionHF16?:number;
  readonly horizonDiffuseHF16?:number;
  readonly diffuseTransmissionHF16?:number;
  readonly distanceAuHF14?:number;
  readonly geometry403?:SkyStellarGeometry403;
  readonly dynamicDirection403?:boolean;
  readonly atmosphereDirect404?:number;
  readonly atmosphereColor404?:readonly [number,number,number];
  readonly atmosphereRay404?:SkyAtmosphereRay404;
  readonly eclipse403?:Readonly<{kind:HF14SourceState['physical']['kind'];coverage:number;calibrated:boolean;ringTransmission:number|null}>;
  /** Radio angular inferido con irradiancia física cuando esos datos existen. */
  readonly angularRadiusRadians?:number;
}
interface HF11R1SkyVisual {
  readonly object:THREE.Object3D;
  readonly nativeRadius:number;
  readonly resources:readonly {dispose():void}[];
  /** Optional real host-planet layers, bounded separately from the solid globe. */
  readonly hostAtlasHF5R1?:HostAtlasChromaHF5R1|null;
  readonly coreExtentRadius?:number;
  readonly solidInscribedRadiusHF4?:number;
  readonly naturalRingsHF4?:{readonly bands:readonly HF4RingBand[];readonly object:THREE.Object3D};
  readonly optionalSkyLayers?:readonly {object:THREE.Object3D;extentRadius:number;enabled?:()=>boolean;stableRingHF1?:boolean}[];
  readonly updateHostAtmosphereHF1?:(density:number,night:number,elevation:number,background:THREE.Color)=>void;
  readonly updateOptics?:(lights:readonly HF9Light[],camera:THREE.Camera,observer?:SurfaceOrbitalObserver39)=>void;
  /** Optional optical detail, based on the placed globe, not its rings. */
  readonly updateDetailHF3?:(projectedDiameterPixels:number)=>void;
}
export interface ColsurfN1Moon {
  readonly id:string;
  readonly label?:string;
  readonly directionWorld:THREE.Vector3;
  /** HF6: optical projection only; physical direction stays authoritative. */
  readonly visualDirectionWorldHF6?:THREE.Vector3;
  /** HF12: orientation from the same orbital/spin sample as the observer. */
  readonly orientationWorldHF12?:THREE.Quaternion;
  readonly angularRadiusRadians:number;
  readonly visualAngularRadiusRadians?:number;
  /** Requested HF11R2 angle, kept separate from the actual local ring fit. */
  readonly requestedHostAngularRadius405HF1?:number;
  /** Observer in the fiche presentation radii; never an orbital distance. */
  readonly ringReferenceDistance405HF2?:number;
  readonly horizonHF11R3?:Readonly<{elevation:number;azimuth:number|null;state:HF11R3Horizon}>;
  readonly colorHex:string;
  readonly presentation?:SystemSceneMoonPresentationV1;
  readonly createVisual?:()=>HF11R1SkyVisual;
  readonly centrePlanetRadiiWorld?:THREE.Vector3;
  readonly hostRadiusEarth?:number;
  readonly distancePlanetRadii?:number;
  readonly parallaxRadians402?:number|null;
  readonly albedo4011?:number;
  readonly reflectionHF11R4?:Readonly<{albedo:number;color:HF11R4RGB;observer:THREE.Vector3;occluders:readonly {centre:THREE.Vector3;radius:number}[]}>;
}
export interface ColsurfN1State {
  readonly state:ColsurfN1DayState;
  readonly solarElevationRadians:number;
  readonly night01:number;
  readonly starVisibility01:number;
}
export interface HF11R3MoonRenderState {
  readonly active:boolean;
  readonly inFrame:boolean;
  readonly reason:string;
  readonly illumination:string;
  readonly compositionHF11R4?:string;
  readonly horizonHF11R4?:string;
}
export interface PhenomenaContext4013 {readonly auroraBody?:AuroraBody4013|null;readonly auroraBodyOrientation?:THREE.Quaternion|null;readonly activityCoverage?:string;readonly galaxy:GalaxySky4013|null;readonly magnetic:MagneticSky4013|null;readonly activity:number|null;readonly oxygen:number;readonly nitrogen:number;readonly water:number;readonly irradiance:number|null;readonly latitude:number|null;readonly day:number;readonly orientation:THREE.Quaternion|null;readonly options:Options4013}
export interface ColsurfN1NightBinding {
  configurePhenomena4013?(context:PhenomenaContext4013):void;
  phenomenaRows4013?():readonly {label:string;value:string}[];
  /** Canonical HF11R4/R5 estimate, independent of local optical eclipses. */
  reflectionHF11R4():HF11R4Reflection|null;
  /** Effective terrain/sky/cloud reflection after HF4R1 optical attenuation. */
  effectiveReflectionHF4():HF11R4Reflection|null;
  hostPhases405?():readonly (SkyHostPhase405|null)[];
  localSourcesHF11R4():readonly ColsurfN1Source[];
  /** 40.1: read the actual presentation state, without recomputing sky optics. */
  dayState401?():ColsurfN1State|null;
  atmosphereFrame404?():SkyAtmosphereFrame404;
  /** Separate inspection optics from the estimated geometric column. */
  inspectionAtmosphereFrame404HF1?():SkyAtmosphereFrame404;
  physicalAtmosphereRay404HF1?(source:ColsurfN1Source):SkyAtmosphereRay404;
  directDiagnosticHF11R4():string;
  eclipseDiagnosticHF14?():readonly {label:string;value:string}[];
  renderHF11R4(renderer:THREE.WebGLRenderer,camera:THREE.Camera,localOrbitalRoots39?:readonly THREE.Object3D[]):void;
  moonRenderStateHF11R3(id:string):HF11R3MoonRenderState|undefined;
  hostRingObserver405HF1?():ReturnType<typeof hostRingObserver405HF1>;
  hostRingOpticalObserver405HF2?():ReturnType<typeof hostRingObserver405HF1>;
  hostOpticalAngle405HF1?(host:ColsurfN1Moon,camera:THREE.PerspectiveCamera):number|undefined;
  update(camera:THREE.Camera, sources:readonly ColsurfN1Source[], moons:readonly ColsurfN1Moon[], viewportHeightPx?:number,dysonSky?:ColsurfDysonSky,planets?:readonly PlanetSkyPoint[],observerHorizonHF15?:HF16HorizonProfile|null,orbitalFillSourcesHF4?:readonly OrbitalNightFillSource39[],hostObserverHorizonHF5R3?:HF16HorizonProfile|null,observerEarthRadii402?:THREE.Vector3,extraOccluders403?:readonly HF14BodyGeometry[],observerHeight404?:number|null,observerUp404?:THREE.Vector3|null,megaHF5?:ColsurfMegaTargetHF5|null,naturalContext4011?:NightContext4011):void;
  naturalNightDiagnostic4011?():readonly {label:string;value:string}[];
  planetVisibleHF14?(id:string):boolean;
  /** Visible sky centres from the most recent rendered sample, no geometry mutation. */
  enableSkyCentres4010?(enabled:boolean,horizon?:HF16HorizonProfile|null):void;
  skyCentres4010?():readonly {id:string;kind:'star'|'moon'|'planet'|'mega';direction:THREE.Vector3}[];
  orbitalObserverHF1b?():SurfaceOrbitalObserver39|undefined;
  dispose():void;
}
const SOLAR_RADIUS_AU=0.00465046726;
// Cache CPU pixels only; each inspection owns and disposes its own GPU texture.
let hf13DiffractionPixels:Uint8Array<ArrayBuffer>|undefined;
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
    // ORBVIS.3 has already computed the distance from AU ephemerides. Its
    // display weights are not proportional to physical irradiance: never
    // infer a new physical distance from them, even for the ordinary companion.
    if(source.compactFieldORBVIS3)return Object.freeze({...source});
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
    return Object.freeze({...source,angularRadiusRadians:angle,distanceAuHF14:distanceAu});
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
  // STARVIS.SURF.1: match the broad orbital corona's radial stops. The
  // earlier exponential concentrated almost all additive radiance at the
  // centre; the orbital-style skirt has a softer, longer exterior tail.
  // This is optical artwork only: keep the HF5/HF16 solid core unchanged.
  const radialStops=[[0,.70],[.16,.36],[.40,.12],[.72,.025],[1,0]] as const;
  const haloAlpha=(r:number):number=>{
    if(r>=1)return 0;
    for(let i=1;i<radialStops.length;i++){
      const a=radialStops[i-1]!,b=radialStops[i]!;
      if(r<=b[0])return a[1]+(b[1]-a[1])*(r-a[0])/(b[0]-a[0]);
    }
    return 0;
  };
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const dx=(x+.5-size/2)/(size/2),dy=(y+.5-size/2)/(size/2);
    const r=Math.hypot(dx,dy);
    const opacity=glow?haloAlpha(r):1-smooth(.82,.995,r);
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
  readonly core:THREE.Sprite|SurfaceStarVisualSURF2['core'];
  readonly canonical?:SurfaceStarVisualSURF2;
  readonly halo:THREE.Sprite;
  readonly outerHalo:THREE.Sprite;
  readonly glare:THREE.Sprite;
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
  if(moon.horizonHF11R3)return hf11r3CanRender(moon.horizonHF11R3.state);
  return Number.isFinite(moon.angularRadiusRadians) && moon.angularRadiusRadians>0 &&
    moon.directionWorld.lengthSq()>1e-12 &&
    normal.dot(moon.directionWorld.clone().normalize())>Math.sin(-moon.angularRadiusRadians);
}

interface NightCloudMaterial {readonly material:THREE.SpriteMaterial;readonly opacity:number;readonly color:THREE.Color}
interface MoonMesh extends HF11R1SkyVisual {lighting?:ReturnType<typeof hf9BindLunarMaterial>;horizon?:THREE.Plane}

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
  // HF13 DYSON.6: reference the inspection footprint to the unzoomed
  // projection. Recomputing it with the effective FOV cancels optical zoom
  // for distant stars (and for their Dyson overlay). The camera alone must
  // magnify the fixed angular footprint; physical radii stay unchanged.
  const referenceWorldPerPixel=2*distance*Math.tan(THREE.MathUtils.degToRad(camera.fov)/2)/height;
  const expandedDiameter=Math.max(physicalDiameter,referenceWorldPerPixel*Math.max(2.75,opticalFloorPx));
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
  nativeSurfaceHF15R1?:THREE.Mesh,
  horizonHF16?:HF16HorizonProfile|null,
  atmospheric404?:ColsurfAtmosphere404,
  bodyRadiusScene404HF1?:number,
):ColsurfN1NightBinding|null {
  if(!Number.isFinite(footprint)||footprint<=0)return null;
  // HF15R1: the actual opaque surface and local relief are drawn AFTER the sky.
  // Standalone bindings without a body retain the geometric visibility fallback.
  const topographicOcclusionHF15R1=nativeSurfaceHF15R1!==undefined;
  const optical404=atmospheric404??colsurfAtmosphere404(environment,null);
  const sky=colsurf4SkyProfile(environment,optical404.molecularTintHex);
  let atmosphereFrame404=skyAtmosphereFrame404(optical404.column,null,sky.opticalDensity01);
  let physicalAtmosphereFrame404HF1=atmosphereFrame404;
  const freeEyeScene404HF1=colsurfN2SafeEyeHeight(0,footprint);
  // Cloud-bank altitudes are not physical data in the atlas. Use the existing
  // local reference path, never the moving eye's column, for their illumination.
  const cloudReference404=skyAtmosphereFrame404(optical404.column,0,sky.opticalDensity01);
  // Each viewer owns a small, bounded spectral memo. No temperature is
  // invented for compact sources or for a fixture without photosphere data.
  const continuum404=new Map<number,SkyBands404|null>();
  const spectrum404=(source:ColsurfN1Source):SkyBands404|null=>{
    if(optical404.column.status!=='MOLECULAR')return null;
    const t=source.sourceStarvisVisualSURF2?.sourceEffectiveTemperatureKelvin;
    if(source.sourceCompactKind!==undefined||source.sourceStarvisFamily==='BROWN_DWARF'||t===undefined||!Number.isFinite(t)||t<=0)return null;
    if(!continuum404.has(t)){if(continuum404.size>=8)continuum404.clear();continuum404.set(t,atmosphereStellarContinuumV1(t));}
    return continuum404.get(t)??null;
  };
  const daySky=new THREE.Color(sky.skyHex);
  const dayFog=new THREE.Color(sky.horizonHex);
  const nightSky=daySky.clone().multiplyScalar(sky.hasAtmosphere ? .00035 : .0001);
  const nightFog=dayFog.clone().multiplyScalar(sky.hasAtmosphere ? .0005 : .0001);
  const vacuumSky404=new THREE.Color('#02040a');
  const baseFog404=scene.fog instanceof THREE.Fog?{fog:scene.fog,near:scene.fog.near,far:scene.fog.far}:null;
  const frameSky404=new THREE.Color(),frameFog404=new THREE.Color(),filterColor404=new THREE.Color();
  const atmosphericUp404=new THREE.Vector3();
  // N1R2: ningún astro se colocará a una distancia arbitraria del planeta.
  const cloudCover=clamp(environment.localCloudClassCOLSURF6JHF1==='CLEAR' ? 0 :
    environment.localCloudCoverageFraction01??
    environment.nearbyCloudCoverageFraction01??environment.cloudCoverageFraction01??0);
  const pressure=environment.pressurePascal??null;

  // Punto de referencia inercial: los astros NO se atan a la rotación del suelo.
  let phenomenaContext4013:PhenomenaContext4013|null=null;
  let galaxyIdentity4013:GalaxySky4013|null=null;
  let reconstructed4013:ReturnType<typeof galaxyStars4013>|null=null;
  let phenomenaRows4013:readonly {label:string;value:string}[]=[];
  const shell4013=createPhenomenaShell4013();scene.add(shell4013.mesh);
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
  let positions=new Float32Array(starPositions);
  let colorAttribute=new Float32Array(starColors);
  let colors=new Float32Array(starColors);
  const starGeometry=new THREE.BufferGeometry();
  starGeometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
  let starColorBuffer=new THREE.BufferAttribute(colors,3);
  starGeometry.setAttribute('color',starColorBuffer);
  const starMaterial=new THREE.PointsMaterial({color:0xffffff,size:2.0,sizeAttenuation:false,
    vertexColors:true,transparent:true,opacity:0,depthWrite:false,depthTest:true,fog:false});
  const stars=new THREE.Points(starGeometry,starMaterial);
  stars.name='COLSURF.N1 cielo estelar de reconstrucción';
  stars.frustumCulled=false;
  scene.add(stars);
  const setPhenomena4013=(context:PhenomenaContext4013)=>{
    phenomenaContext4013=context;
    if(galaxyIdentity4013===context.galaxy)return;
    galaxyIdentity4013=context.galaxy;shell4013.configure(context.galaxy);
    reconstructed4013=context.galaxy?galaxyStars4013(context.galaxy):null;
    const directions=reconstructed4013?.map(s=>s.direction)??Array.from({length:starPositions.length/3},(_,i)=>starPositions.slice(i*3,i*3+3));
    const data=reconstructed4013?.flatMap(s=>s.color)??starColors;
    // Replace GPU buffers only on context change, not on camera or time changes.
    starGeometry.dispose();starDirections.length=0;for(const d of directions)starDirections.push(new THREE.Vector3(d[0],d[1],d[2]));
    positions=new Float32Array(directions.flatMap(d=>Array.from(d)));colorAttribute=new Float32Array(data);colors=new Float32Array(data);
    starGeometry.setAttribute('position',new THREE.BufferAttribute(positions,3));starColorBuffer=new THREE.BufferAttribute(colors,3);starGeometry.setAttribute('color',starColorBuffer);
  };

  // N1R1: estrellas *locales* reales, distintas de las 280 estrellas lejanas.
  // Comparten exactamente la dirección de la fuente que ilumina el material.
  const sunCoreTexture=sunTexture(false);
  const sunHaloTexture=sunTexture(true);
  // HF13: one deterministic diffraction map per inspection, shared by local stars.
  const glareSize=512;
  const sunGlareTexture=new THREE.DataTexture(hf13DiffractionPixels??=hf13DiffractionRGBA(glareSize),glareSize,glareSize,THREE.RGBAFormat);
  sunGlareTexture.colorSpace=THREE.SRGBColorSpace;
  sunGlareTexture.magFilter=THREE.LinearFilter;
  sunGlareTexture.minFilter=THREE.LinearMipmapLinearFilter;
  sunGlareTexture.generateMipmaps=true;sunGlareTexture.needsUpdate=true;
  const solarDiscs=new Map<string,SunDisplay>();
  // Keep the approved SystemScene graph, including its lensed arcs, shaders,
  // palette and relative layer ordering. No second renderer or flat sprite.
  const compactSolarIds417HF4=new Set<string>();
  type CompactDisk417HF4={graph:LaboratoryCompactSceneGraph;identity:string;opacity:{uniform:{value:number};base:number}[]};
  const compactDisks417HF3=new Map<string,CompactDisk417HF4>();
  const makeCompactDisk417HF4=(key:string,identity:string):CompactDisk417HF4=>{
    const graph=createCompactHostLaboratoryVisual('STELLAR_MASS_BLACK_HOLE',identity,.82,null,true);
    graph.root.name='COLSURF.41.7-HF3 disco de acreción visual '+key;
    graph.root.renderOrder=100;
    const opacity:CompactDisk417HF4['opacity']=[];
    const seen=new Set<THREE.Material>();
    graph.root.traverse(object=>{
      object.frustumCulled=false;
      if(!(object instanceof THREE.Mesh))return;
      for(const material of Array.isArray(object.material)?object.material:[object.material]){
        if(seen.has(material))continue;seen.add(material);
        if(material instanceof THREE.ShaderMaterial){
          const uniform=material.uniforms['uOpacity'];
          if(uniform&&typeof uniform.value==='number')opacity.push({uniform,base:uniform.value});
        }
      }
    });
    graph.update(0);scene.add(graph.root);
    return {graph,identity,opacity};
  };
  const removeCompactDisk417HF4=(key:string)=>{
    const disk=compactDisks417HF3.get(key);if(!disk)return;
    disk.graph.root.removeFromParent();disk.graph.dispose();compactDisks417HF3.delete(key);
  };
  let canonicalResourcesSURF2:SurfaceStarResourcesSURF2|undefined;
  const dysonDiscs=new Map<string,{layers:readonly ColsurfDysonLayer[];projection:ColsurfDysonProjection;direction:THREE.Vector3;sprite:THREE.Sprite;atmosphereHF18?:ReturnType<typeof bindColsurfDysonAtmosphereHF18>}>();
  const removeDyson=(key:string)=>{
    const old=dysonDiscs.get(key);if(!old)return;
    scene.remove(old.sprite);old.sprite.material.map?.dispose();old.sprite.material.dispose();dysonDiscs.delete(key);
  };
  const makeSolarDisc=(key:string,colorHex:string):SunDisplay=>{
    const intrinsicColor=new THREE.Color(/^#[0-9a-f]{6}$/i.test(colorHex)?colorHex:'#fff3df');
    // HF16R2: the photosphere is emissive, just like its optical fringe.
    // Normal alpha blending here overwrote the already accumulated additive
    // halos with the intrinsic stellar RGB (a dark centre on bright skies).
    // Additive blending preserves accumulated radiance and adds the core;
    // the later globe/terrain passes still own opaque geometric occlusion.
    const coreMaterial=new THREE.SpriteMaterial({map:sunCoreTexture,color:intrinsicColor.clone(),
      transparent:true,opacity:0,depthWrite:false,depthTest:true,fog:false,toneMapped:false,
      blending:THREE.AdditiveBlending});
    const opticalMaterial=(map:THREE.Texture)=>new THREE.SpriteMaterial({map,color:intrinsicColor.clone(),
      transparent:true,opacity:0,depthWrite:false,depthTest:true,fog:false,toneMapped:false,blending:THREE.AdditiveBlending});
    const core=new THREE.Sprite(coreMaterial),halo=new THREE.Sprite(opticalMaterial(sunHaloTexture));
    const outerHalo=new THREE.Sprite(opticalMaterial(sunHaloTexture)),glare=new THREE.Sprite(opticalMaterial(sunGlareTexture));
    core.name='COLSURF.N1R1 disco estelar '+key;
    halo.name='COLSURF.N1R1 halo estelar '+key;
    outerHalo.name='COLSURF.N2.HF13 halo exterior '+key;
    glare.name='COLSURF.N2.HF13 destellos '+key;
    // HF15R1: no independent tangent or moving clipping planes for local stars.
    // Every optical pixel is composited behind the native terrain, including
    // the depressed horizon seen from an elevated eye. HF15R2 extends this to globes.
    for(const sprite of [core,halo,outerHalo,glare]){
      sprite.frustumCulled=false;
    }
    // All optical sprites stay in the background pass, before celestial bodies
    // and the terrain/cloud pass. Additive layers do not write depth.
    outerHalo.renderOrder=1;halo.renderOrder=2;glare.renderOrder=3;core.renderOrder=4;
    scene.add(core,halo,outerHalo,glare);
    return {core,halo,outerHalo,glare,intrinsicColor};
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
  const orbitalNightFill=new THREE.DirectionalLight(0xb7cffd,0);
  orbitalNightFill.name='COLSURF.HF4 relleno nocturno orbital';
  scene.add(orbitalNightFill,orbitalNightFill.target);
  const orbitalNightHemi=new THREE.HemisphereLight(0xb7cffd,0x080b10,0);
  orbitalNightHemi.name='COLSURF.HF4 relleno hemisférico orbital';
  scene.add(orbitalNightHemi);
  const planetshine=new THREE.DirectionalLight(0xffffff,0);
  planetshine.name='COLSURF.N2.HF11R4 luz reflejada del anfitrión';
  planetshine.castShadow=false;
  const planetshineFill=new THREE.HemisphereLight(0xffffff,0x444444,0);
  planetshineFill.name='COLSURF.N2.HF11R5 relleno cromático del anfitrión';
  if(environment.moon)scene.add(planetshine,planetshine.target,planetshineFill);
  // A fixed light pool, not one light per celestial body or ring cell.
  const naturalLights4011=Array.from({length:2},()=>new THREE.DirectionalLight(0xffffff,0));
  const naturalHemi4011=new THREE.HemisphereLight(0xffffff,0x444444,0);
  naturalHemi4011.name='GENESIS 40.11 reflexión difusa natural';
  for(const light of naturalLights4011){light.name='GENESIS 40.11 reflexión direccional natural';scene.add(light,light.target);}
  scene.add(naturalHemi4011);
  const shadowCandidates4011=[planetshine,...naturalLights4011];
  for(const light of shadowCandidates4011){
    const c=light.shadow.camera;c.left=-footprint*8;c.right=footprint*8;c.top=footprint*8;c.bottom=-footprint*8;
    c.near=footprint*.02;c.far=footprint*96;c.updateProjectionMatrix();
    light.shadow.mapSize.set(512,512);light.shadow.bias=-.0002;light.shadow.normalBias=footprint*.006;
    light.shadow.radius=2;
  }
  let shadowActive4011=false;
  let nightRows4011:()=>readonly {label:string;value:string}[]=()=>[];
  let referenceReflectionHF4:HF11R4Reflection|null=null;
  let reflection:HF11R4Reflection|null=null;
  let ringObserver405HF1:ReturnType<typeof hostRingObserver405HF1>=null;
  let ringOpticalObserver405HF2:ReturnType<typeof hostRingObserver405HF1>=null;
  let phaseHost405:ColsurfN1Moon|undefined;
  let phaseLights405:readonly HF9Light[]=[];
  let localSources:readonly ColsurfN1Source[]=[];
  let centresEnabled4010=false,centresHorizon4010:HF16HorizonProfile|null|undefined;
  let skyCentres4010: {id:string;kind:'star'|'moon'|'planet'|'mega';direction:THREE.Vector3}[]=[];
  let directDiagnostic='No evaluada';
  let eclipseRows:()=>readonly {label:string;value:string}[]=()=>[];
  const compositor=hf11r4SkyCompositor();
  const skyDraws:HF11R4SkyDraw[]=[];
  let megaVisualHF5:{id:string;root:THREE.Group;visual:ReturnType<typeof createSystemSceneColonialHubVisualVISCIV7>;
    atmosphere:ReturnType<typeof bindHostAtmosphereHF1>;lighting:ReturnType<typeof hf9BindLunarMaterial>}|null=null;
  const disposeMegaHF5=()=>{
    if(!megaVisualHF5)return;
    scene.remove(megaVisualHF5.root);
    for(const resource of megaVisualHF5.visual.resources)resource.dispose();
    megaVisualHF5=null;
  };
  const planetPointsHF14=new Map<string,THREE.Sprite>();
  // Only resolvable physical transits own a silhouette. Never enlarge the
  // reflected-light marker or turn it into a physical eclipse radius.
  const transitDiscs403=new Map<string,THREE.Sprite>();
  const hostLights=(host:ColsurfN1Moon,sources:readonly ColsurfN1Source[]):readonly HF9Light[]=>{
    const hostSources=skyHostSources403(sources);
    const lights=hf9LunarLights(hostSources);
    const occluders=host.reflectionHF11R4?.occluders??[];
    const resolvedHostSources=hostSources.filter(s=>s.physicallyResolved!==false&&Number.isFinite(s.weight01)&&s.weight01>0&&
      Number.isFinite(Math.hypot(s.x,s.y,s.z))&&Math.hypot(s.x,s.y,s.z)>1e-12);
    return lights.map((light,i)=>{
      const direction=new THREE.Vector3(light.direction.x,light.direction.y,light.direction.z);
      const source=resolvedHostSources[i];
      let transmission=1;
      if(source?.dynamicDirection403&&source.geometry403&&host.hostRadiusEarth&&source.geometry403.hostAngularRadius!==null){
        const radiusAu=host.hostRadiusEarth*EARTH_RADIUS_AU_HF14;
        const star:HF14Disc={id:source.sourceStarId??'source',direction,angularRadius:source.geometry403.hostAngularRadius,
          distance:source.geometry403.hostDistanceAu/radiusAu};
        const discs:HF14Disc[]=occluders.flatMap((o,i)=>{
          const distance=o.centre.length();return distance>o.radius&&o.radius>0?[{id:`moon:${i}`,direction:o.centre,
            angularRadius:Math.asin(o.radius/distance),distance}]:[];
        });
        for(const other of hostSources){
          const g=other.geometry403;
          if(other===source||!other.sourceStarId||other.physicallyResolved===false||!g||g.hostAngularRadius===null)continue;
          discs.push({id:other.sourceStarId,direction:g.hostDirection,angularRadius:g.hostAngularRadius,distance:g.hostDistanceAu/radiusAu});
        }
        transmission=hf14Eclipse(star,discs).transmission;
        return {...light,gain:light.gain*transmission,transmission:light.transmission*transmission};
      }
      for(const occluder of occluders){
        const distance=occluder.centre.dot(direction);
        if(distance>0)transmission*=hf11r4HostShadow(occluder.centre.clone().addScaledVector(direction,-distance).length(),occluder.radius,source?.angularRadiusRadians??0,distance);
      }
      return {...light,gain:light.gain*transmission,transmission:light.transmission*transmission};
    });
  };
  const moons=new Map<string,MoonMesh>();
  // Only the host needs renderer diagnostics. No per-frame Angular signals.
  const moonRenderStatesHF11R3=new Map<string,HF11R3MoonRenderState>();
  const sitePosition=new THREE.Vector3(),normal=new THREE.Vector3();
  const cloudMaterials:NightCloudMaterial[]=[];
  // HF6: los SpriteMaterial no reciben DirectionalLight; modular RGB lineal.
  // No cambiar la geometría, textura ni densidad óptica de los bancos.
  site.traverse(obj=>{
    if(!(obj instanceof THREE.Sprite)||!(obj.parent?.name.includes('bancos nubosos') || obj.parent?.name.includes('nubes locales')))return;
    if(!(obj.material instanceof THREE.SpriteMaterial))return;
    cloudMaterials.push({material:obj.material,opacity:obj.material.opacity,color:obj.material.color.clone()});
  });
  let orbitalObserverHF1b:SurfaceOrbitalObserver39|undefined;
  let disposed=false;
  let previousElevation:number|undefined;
  let lastDayState401:ColsurfN1State|null=null;
  let lastDiagnosticSignature:string|null=null;
  const ensureMoonHF4=(moon:ColsurfN1Moon):MoonMesh=>{
    let instance=moons.get(moon.id);
    if(instance)return instance;
    if(moon.createVisual){
      instance=moon.createVisual();
    }else if(moon.presentation){
      // Misma geología y atlas procedurales de la ficha, a LOD bajo.
      const actual=createSystemSceneMoonRenderableV1(moon.presentation,null,null,{width:128,height:64});
      const optionalSkyLayers:{object:THREE.Object3D;extentRadius:number}[]=[];
      for(const layer of actual.root.children){
        if(!(layer instanceof THREE.Mesh)||layer.name.includes('surface'))continue;
        layer.geometry.computeBoundingSphere();
        const bound=layer.geometry.boundingSphere;
        if(bound)optionalSkyLayers.push({object:layer,extentRadius:(bound.radius+bound.center.length())*Math.max(layer.scale.x,layer.scale.y,layer.scale.z)});
      }
      instance={object:actual.root,nativeRadius:moon.presentation.presentationRadiusScene>0&&Number.isFinite(moon.presentation.presentationRadiusScene)?moon.presentation.presentationRadiusScene:1e-8,resources:actual.resources,optionalSkyLayers};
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
    if(moon.id==='host-planet'&&moon.createVisual!==undefined)instance.lighting=hf9BindLunarMaterial(instance.object,true);
    else instance.lighting=hf9BindLunarMaterial(instance.object);
    if(!topographicOcclusionHF15R1)instance.horizon=hf11r5BindHorizon(instance.object);
    scene.add(instance.object);
    moons.set(moon.id,instance);
    return instance;
  };
  // Single projection contract used by both the eclipse and the actual mesh.
  const projectionHF4=(moon:ColsurfN1Moon,instance:MoonMesh,near:number,skyDistance:number):HostRingProjection405HF1|null=>{
    const layers=instance.optionalSkyLayers??[];
    const angle=moon.requestedHostAngularRadius405HF1??moon.visualAngularRadiusRadians??moon.angularRadiusRadians;
    const naturalLayer=layers.find(layer=>layer.object===instance.naturalRingsHF4?.object);
    if(moon.id==='host-planet'&&naturalLayer&&moon.reflectionHF11R4){
      return hostRingProjection405HF1(near,skyDistance,angle,instance.nativeRadius,instance.coreExtentRadius??instance.nativeRadius,
        layers.map(layer=>({extentRadius:layer.extentRadius,stableRingHF1:layer.stableRingHF1===true,enabled:layer.enabled?.()!==false})),
        moon.distancePlanetRadii,naturalLayer.extentRadius,moon.ringReferenceDistance405HF2);
    }
    return moon.id==='host-planet'&&layers.some(layer=>layer.stableRingHF1)
      ?hostSkyProjectionHF1(near,skyDistance,angle,instance.nativeRadius,instance.coreExtentRadius??instance.nativeRadius,
        layers.map(layer=>({extentRadius:layer.extentRadius,stableRingHF1:layer.stableRingHF1===true,enabled:layer.enabled?.()!==false})))
      :hf11r1HostSkyProjection(near,skyDistance,angle,instance.nativeRadius,
        instance.coreExtentRadius??instance.nativeRadius,layers.map(layer=>layer.enabled?.()===false?0:layer.extentRadius));
  };
  const rayElevation404=(direction:Pick<ColsurfN1Source,'x'|'y'|'z'>)=>{
    const length=Math.hypot(direction.x,direction.y,direction.z);
    if(!Number.isFinite(length)||length<=1e-12)return 0;
    const up=optical404.column.status==='MOLECULAR'?atmosphericUp404:normal;
    return Math.asin(clamp((up.x*direction.x+up.y*direction.y+up.z*direction.z)/length,-1,1));
  };
  const update=(viewCamera:THREE.Camera,sources:readonly ColsurfN1Source[],
    moonList:readonly ColsurfN1Moon[],viewportHeightPx=720,dysonSky:ColsurfDysonSky=EMPTY_COLSURF_DYSON_SKY,planetList:readonly PlanetSkyPoint[]=[],observerHorizonHF15?:HF16HorizonProfile|null,orbitalFillSourcesHF4:readonly OrbitalNightFillSource39[]=[],hostObserverHorizonHF5R3?:HF16HorizonProfile|null,observerEarthRadii402?:THREE.Vector3,extraOccluders403:readonly HF14BodyGeometry[]=[],observerHeight404:number|null=null,observerUp404?:THREE.Vector3|null,megaHF5?:ColsurfMegaTargetHF5|null,naturalContext4011?:NightContext4011 )=>{
    if(!(viewCamera instanceof THREE.PerspectiveCamera))return;
    const camera=viewCamera;
    const skyDistance=colsurfN1SkyDistance(camera);
    const cameraPosition=camera.getWorldPosition(new THREE.Vector3());
    if(disposed)return;
    site.updateWorldMatrix(true,false);
    site.getWorldPosition(sitePosition);
    site.getWorldQuaternion(_rotation);
    normal.set(0,1,0).applyQuaternion(_rotation).normalize();
    atmosphericUp404.copy(observerUp404&&Number.isFinite(observerUp404.lengthSq())&&observerUp404.lengthSq()>1e-12?observerUp404:normal).normalize();
    if(physicalAtmosphereFrame404HF1.heightMeters!==observerHeight404){
      const frames=colsurfAtmosphereFrames404HF1(optical404.column,observerHeight404,sky.opticalDensity01,
        footprint,bodyRadiusScene404HF1,freeEyeScene404HF1);
      physicalAtmosphereFrame404HF1=frames.physical;
      atmosphereFrame404=frames.inspection;
    }
    // Shared atmospheric ray state per source, independent of the eclipse
    // engine. Never multiply a geometric transmission into this state.
    const atmosphericRays404=sources.map(source=>skyAtmosphereRay404(atmosphereFrame404,rayElevation404(source),spectrum404(source)));
    const host=moonList.find(m=>m.id==='host-planet');
    const observer=host?.reflectionHF11R4?.observer;
    // HF14: all modeled discs, even outside the camera frustum. Optical
    // magnification drives presentation; physical geometry stays separate.
    // Match the actual unzoomed optical footprint (HF13), including resize.
    const referenceViewportHF14=Number.isFinite(viewportHeightPx)&&viewportHeightPx>1?viewportHeightPx:720;
    const referenceFovHF14=camera.fov;
    // Legacy callers and the overview retain the fixed enclave profile.
    // In free look, all consumers use the natural silhouette of the actual eye.
    const activeHorizonHF15=observerHorizonHF15??horizonHF16;
    const parentRadius=host?.hostRadiusEarth??moonList.find(m=>m.hostRadiusEarth!==undefined)?.hostRadiusEarth;
    const observerEarth=observer&&parentRadius&&parentRadius>0?observer.clone().multiplyScalar(parentRadius):
      observerEarthRadii402??(parentRadius&&parentRadius>0?normal.clone().multiplyScalar(parentRadius):undefined);
    // HOSTVIS can cap the requested angle to fit stable ring volumes. Resolve
    // the same projection before any visibility decisions, not one frame later.
    const hostInstance=host?.createVisual&&Number.isFinite(host.angularRadiusRadians)&&host.angularRadiusRadians>0&&
      Number.isFinite(host.directionWorld.lengthSq())&&host.directionWorld.lengthSq()>1e-12?ensureMoonHF4(host):undefined;
    const hostProjection=host&&hostInstance?projectionHF4(host,hostInstance,camera.near,skyDistance):null;
    const localRing405HF1=hostProjection?.local405HF1===true;
    const bodies:HF14BodyGeometry[]=moonList.map(m=>({id:m.id,direction:m.directionWorld,visualDirectionHF6:m.visualDirectionWorldHF6,
      physicalAngle:m.angularRadiusRadians,
      visualAngle:m===host&&hostInstance?hf4ProjectedSolidAngle(hostProjection,hostInstance.solidInscribedRadiusHF4??hostInstance.nativeRadius):
        m.visualAngularRadiusRadians??(m.createVisual?m.angularRadiusRadians:Math.asin(Math.min(.999999,Math.tan(Math.min(.35,m.angularRadiusRadians))))),
      distance:(m.distancePlanetRadii??NaN)*(m.hostRadiusEarth??parentRadius??NaN)}));
    // Reflected-light markers stay points. Only their physical radii enter
    // HF14, including when glare suppresses their display.
    for(const planet of planetList){
      if(!Number.isFinite(planet.distanceAu)||planet.distanceAu<=0||!Number.isFinite(planet.angularRadius)||planet.angularRadius<=0)continue;
      bodies.push({id:`planet:${planet.id}`,direction:planet.direction,physicalAngle:planet.angularRadius,visualAngle:0,
        distance:planet.distanceAu/EARTH_RADIUS_AU_HF14,physicalOnly403:true});
    }
    bodies.push(...extraOccluders403);
    const ringNormal=host?.orientationWorldHF12?new THREE.Vector3(0,1,0).applyQuaternion(host.orientationWorldHF12):undefined;
    const hostRing=hostInstance?.naturalRingsHF4;
    const physicalPlane:HF4RingPlane|undefined=host&&hostRing&&ringNormal&&observer?{
      centre:observer.clone().negate(),normal:ringNormal,bands:hostRing.bands}:undefined;
    ringObserver405HF1=physicalPlane&&observer?hostRingObserver405HF1(observer,physicalPlane.normal,physicalPlane.bands):null;
    const ringIndex=hostInstance?.optionalSkyLayers?.findIndex(layer=>layer.object===hostRing?.object)??-1;
    const visualPlane:HF4RingPlane|undefined=host&&hostRing&&ringNormal&&hostProjection&&ringIndex>=0&&hostProjection.included[ringIndex]?{
      centre:host.directionWorld.clone().normalize().multiplyScalar(hostProjection.distance/hostProjection.scale),normal:ringNormal,bands:hostRing.bands}:undefined;
    ringOpticalObserver405HF2=visualPlane?hostRingObserver405HF1({x:-visualPlane.centre.x,y:-visualPlane.centre.y,z:-visualPlane.centre.z},visualPlane.normal,visualPlane.bands):null;
    // HF3R1: only calibrated dynamic companions; the physical stellar sample
    // and irradiance remain unchanged. The optical mask and photosphere share
    // the same apparent radius, including the reference pixel floor.
    const nearestDistanceHF3=colsurfLunarvis1HF3NearestDistance(sources);
    const remoteOpticsHF3=sources.map(source=>{
      const compact=compactSkyOptics417HF1(source);
      return compact?{angularRadius:compact.angularRadius,floorPx:compact.floorPx,haloFloorFactor:1}:
        colsurfLunarvis1HF3RemoteStarOptics(source,nearestDistanceHF3,
          colsurfN2HF5OpticalFloorPixels(source.weight01),source.angularRadiusRadians??SOLAR_RADIUS_AU);
    });
    const opticalRadii=remoteOpticsHF3.map(optics=>hf14VisualStarRadius(optics.angularRadius,
      optics.floorPx,referenceFovHF14,referenceViewportHF14));
    // Site-space silhouette is invariant under body spin and camera motion.
    // HF14 retains its independent physical and full-disc optical results.
    const inverseSiteHF16=_rotation.clone().invert();
    const localDiscHF16=(disc:HF14Disc):HF14Disc=>({...disc,
      direction:new THREE.Vector3(disc.direction.x,disc.direction.y,disc.direction.z).applyQuaternion(inverseSiteHF16)});
    // Real calibrated bodies use physical illumination; legacy previews with
    // incomplete geometry retain the existing HF14 optical fallback.
    const physicalLightingHF4=moonList.some(m=>m.createVisual!==undefined||m.presentation!==undefined);
    const eclipses=hf14Snapshot(sources,bodies,normal,opticalRadii,observerEarth,
      activeHorizonHF15?(star,occluders,transmission)=>hf16DiscVisibility(localDiscHF16(star),
        occluders.map(localDiscHF16),activeHorizonHF15,transmission):undefined,physicalLightingHF4);
    const physicalRings=eclipses.map(e=>{
      const star=e?.physicalDiscHF4;
      if(!star||!physicalPlane||!host?.hostRadiusEarth)return null;
      return hf4RingDisc(physicalPlane,star,star.distance/host.hostRadiusEarth,ray=>hf4PhysicalRaySurvives(ray,star,e.physicalOccludersHF4??[]));
    });
    const directRings=eclipses.map((e,i)=>{
      const star=e?.physicalDiscHF4;
      if(!star||!physicalPlane||!host?.hostRadiusEarth||!activeHorizonHF15||e.physicalHorizonHF4?.available===1)return physicalRings[i];
      return hf4RingDisc(physicalPlane,star,star.distance/host.hostRadiusEarth,ray=>{
        if(!hf4PhysicalRaySurvives(ray,star,e.physicalOccludersHF4??[]))return false;
        const local=new THREE.Vector3(ray.x,ray.y,ray.z).applyQuaternion(inverseSiteHF16);
        return Math.asin(clamp(local.y,-1,1))>=activeHorizonHF15.elevationAt(Math.atan2(local.x,local.z));
      });
    });
    localSources=sources.map((source,index)=>{
      const eclipse=eclipses[index],ray=atmosphericRays404[index]!;
      const optics404={atmosphereRay404:ray,...(optical404.column.status==='MOLECULAR'?{atmosphereDirect404:ray.directGain01,atmosphereColor404:ray.colorFilter}:{})};
      if(!eclipse)return {...source,...optics404};
      return {...source,...optics404,...hf4LocalIllumination(eclipse,source.transmission01,
        physicalRings[index]?.transmission??1,directRings[index]?.transmission??1,!sky.hasAtmosphere),
        ...(source.geometry403?{eclipse403:{kind:eclipse.physical.kind,coverage:1-eclipse.physical.transmission,
          calibrated:eclipse.physicalCalibrated,ringTransmission:directRings[index]?.transmission??null}}:{})};
    });
    const directGain=(source:ColsurfN1Source)=>source.physicallyResolved===false?0:source.weight01*colsurfN2DirectStarTransmission(normal,source);
    directDiagnostic=localSources.filter(source=>source.physicallyResolved!==false&&source.weight01>0).map((source,i)=>
      `${source.sourceStarId??i+1}: ${source.sourceStarColorHex??'#ffffff'} · ${(100*directGain(source)*(source.directTransmissionHF14??source.transmission01??1)*(source.atmosphereDirect404??1)).toFixed(2)} %`).join(' · ')||'Sin fuentes resueltas';
    const state=colsurfN1EvaluateDaylight(normal,localSources,cloudCover,pressure,previousElevation);
    previousElevation=state.solarElevationRadians;
    lastDayState401=state;
    const darkness=state.night01;
    const ctx4013=phenomenaContext4013;
    const opticalDirection4013=(direction:THREE.Vector3,index:number):THREE.Vector3=>{
      if(!ctx4013?.options.refraction||ctx4013.oxygen+ctx4013.nitrogen<=.5||optical404.column.status!=='MOLECULAR'||moonList.some(m=>direction.angleTo(m.visualDirectionWorldHF6??m.directionWorld)<(m.visualAngularRadiusRadians??m.angularRadiusRadians)+.04)||sources.some((s,i)=>i!==index&&direction.angleTo(new THREE.Vector3(s.x,s.y,s.z))<.04)||
        (localSources[index]?.eclipse403?.coverage??0)>0||
        (eclipses[index]?.physical.transmission??1)<.999999||(eclipses[index]?.optical.transmission??1)<.999999||
        (directRings[index]?.transmission??1)<.999999||
        (sources[index]?.sourceStarId!==undefined&&dysonSky.has(sources[index]!.sourceStarId!)))return direction;
      const elevation=Math.asin(clamp(atmosphericUp404.dot(direction),-1,1));
      const shift=refraction4013(elevation,pressure,environment.temperatureKelvin,physicalAtmosphereFrame404HF1.molecularFraction??(optical404.column.status==='MOLECULAR'?1:0));
      if(shift<=0)return direction;
      const horizontal=direction.clone().addScaledVector(atmosphericUp404,-Math.sin(elevation)).normalize();
      return horizontal.multiplyScalar(Math.cos(elevation+shift)).addScaledVector(atmosphericUp404,Math.sin(elevation+shift)).normalize();
    };
    // Respect the same topographic horizon as the real local stars. The
    // reflected contribution never feeds back into the astronomical night state.
    const visibleOrbitalHF4a=orbitalFillSourcesHF4.map(source=>{
      if(!activeHorizonHF15)return source;
      const local=source.direction.clone().normalize().applyQuaternion(inverseSiteHF16);
      const elevation=Math.asin(clamp(local.y,-1,1));
      const horizon=activeHorizonHF15.elevationAt(Math.atan2(local.x,local.z));
      const visible=smooth(horizon,horizon+.04,elevation);
      return {...source,visibility01:(source.visibility01??1)*visible};
    });
    const orbitalFillHF4=orbitalNightFillHF4(normal,darkness,visibleOrbitalHF4a);
    frameSky404.copy(vacuumSky404).lerp(daySky,atmosphereFrame404.skyFraction).lerp(nightSky,darkness);
    frameFog404.copy(vacuumSky404).lerp(dayFog,atmosphereFrame404.skyFraction).lerp(nightFog,darkness);
    orbitalObserverHF1b={night01:darkness,opticalDensity01:sky.hasAtmosphere?atmosphereFrame404.density01:0,
      up:normal.clone(),sky:frameSky404.clone(),
      orbitalNightFill01:orbitalFillHF4.intensity,orbitalNightFillHemisphere01:orbitalFillHF4.hemisphereIntensity,
      orbitalNightFillDirection:orbitalFillHF4.direction.clone(),orbitalNightFillColor:orbitalFillHF4.color.clone()};
    // Stellar photospheres are composited far-to-near when their calibrated
    // distances differ. Unknown distances retain the original stable order.
    const starOrder=eclipses.filter((e):e is HF14SourceState=>e!==null)
      .sort((a,b)=>a.distance===b.distance?a.index-b.index:a.distance>b.distance?-1:1);
    const starRank=new Map(starOrder.map((e,i)=>[e.index,i]));
    const reflectedLights=host?hostLights(host,sources):[];
    phaseHost405=host;phaseLights405=reflectedLights;
    const resolved=sources.filter(s=>s.physicallyResolved!==false&&Number.isFinite(s.weight01)&&s.weight01>0&&
      Number.isFinite(Math.hypot(s.x,s.y,s.z))&&Math.hypot(s.x,s.y,s.z)>1e-12);
    const physicalWeights=hf11r4PhysicalWeights(resolved.map(s=>s.weight01));
    const reflectedPower=reflectedLights.map((light,i)=>({...light,gain:(physicalWeights[i]??0)*light.transmission}));
    const hostElevation=host?(host.horizonHF11R3?.elevation??Math.asin(clamp(normal.dot(host.directionWorld.clone().normalize()),-1,1))):0;
    referenceReflectionHF4=host?.reflectionHF11R4?hf11r5Reflection(host.angularRadiusRadians,hostElevation,
      host.directionWorld.clone().negate(),host.reflectionHF11R4.albedo,host.reflectionHF11R4.color,reflectedPower):null;
    // HF4R1-HF2: preserve the entire canonical estimate (including its
    // original colour and visual lift) for HF14. Only the effective local
    // render state is attenuated, and both are rebuilt on every update.
    reflection=referenceReflectionHF4;
    let effectivePowerHF5R1=reflectedPower;
    let localReflectionHF5R2:HF11R4Reflection|null=null;
    let projectedDisplayHF5R5=false;
    let hostDisplayAngleHF5R5=0;
    // HF5R2: reconcile the local physical disc with the actual observer
    // silhouette BEFORE evaluating the reflected gain. Keep the canonical
    // reference (including phase and physical estimate) for HF14 diagnostics.
    if(host?.reflectionHF11R4&&reflection){
      const hostBody=bodies.find(b=>b.id===host.id);
      const factors=reflectedPower.map((_,i)=>{
        const source=resolved[i];
        return source?hf4HostReflectionTransmission(eclipses[sources.indexOf(source)],source,hostBody):1;
      });
      if(factors.some(factor=>factor<1)){
        effectivePowerHF5R1=reflectedPower.map((light,i)=>({...light,gain:light.gain*factors[i]!}));
      }
      const disc:HF14Disc={id:host.id,direction:host.directionWorld,angularRadius:host.angularRadiusRadians,
        distance:host.distancePlanetRadii??1};
      const occultors=moonList.filter(m=>m.id!==host.id&&m.distancePlanetRadii!==undefined)
        .map(m=>localDiscHF16({id:m.id,direction:m.directionWorld,angularRadius:m.angularRadiusRadians,distance:m.distancePlanetRadii!}));
      // HF5R3: resolve the solid envelope used by the actual sky projection.
      // Do not change its position, scale, eclipse radius or optional layers.
      // The legacy, unprojected moon mesh uses the same tan() scale below.
      let projectedAngleHF5R3=0;
      if((host.createVisual||host.visualAngularRadiusRadians!==undefined)&&
        Number.isFinite(host.angularRadiusRadians)&&host.angularRadiusRadians>0&&
        Number.isFinite(host.directionWorld.lengthSq())&&host.directionWorld.lengthSq()>1e-12){
        const projectedInstance=hostInstance??ensureMoonHF4(host);
        const projected=hostInstance?hostProjection:projectionHF4(host,projectedInstance,camera.near,skyDistance);
        projectedAngleHF5R3=hf4ProjectedSolidAngle(projected,projectedInstance.solidInscribedRadiusHF4??projectedInstance.nativeRadius);
      }else if(Number.isFinite(host.angularRadiusRadians)&&host.angularRadiusRadians>0){
        projectedAngleHF5R3=Math.asin(Math.min(.999999,Math.tan(Math.min(.35,host.angularRadiusRadians))));
      }
      const hostHorizonHF5R3=hostObserverHorizonHF5R3===undefined?activeHorizonHF15:hostObserverHorizonHF5R3;
      const visible=hostHorizonSyncHF5R3(localDiscHF16(disc),projectedAngleHF5R3,occultors,
        hostHorizonHF5R3,!topographicOcclusionHF15R1).effective01;
      localReflectionHF5R2=hostLocalReflectionHF5R2(host.angularRadiusRadians,hostElevation,
        host.directionWorld.clone().negate(),host.reflectionHF11R4.albedo,host.reflectionHF11R4.color,effectivePowerHF5R1,visible);
      // HF5R4: the exposed limb can be the unilluminated side. Intersect
      // the actual illuminated photosphere with the same horizon before
      // publishing any terrain, hemisphere, cloud or atmospheric gain.
      if(topographicOcclusionHF15R1){
        // HF5R5: actual native/colonial viewer draws an enlarged solid host.
        // Follow its lit projected limb; preserve the physical reference and
        // physical estimate separately. Never let the camera frustum gate light.
        const projectedOccultors=moonList.filter(m=>m.id!==host.id&&m.distancePlanetRadii!==undefined&&
          m.distancePlanetRadii<(host.distancePlanetRadii??1)&&
          host.directionWorld.angleTo(m.visualDirectionWorldHF6??m.directionWorld)<projectedAngleHF5R3+(m.visualAngularRadiusRadians??m.angularRadiusRadians))
          .map(m=>{
            const instance=ensureMoonHF4(m);
            const projection=m.createVisual||m.visualAngularRadiusRadians!==undefined?projectionHF4(m,instance,camera.near,skyDistance):null;
            const radius=instance.solidInscribedRadiusHF4??instance.nativeRadius;
            const angle=m.createVisual||m.visualAngularRadiusRadians!==undefined?hf4ProjectedSolidAngle(projection,radius):
              Math.asin(Math.min(.999999,Math.tan(Math.min(.35,m.angularRadiusRadians))*radius/instance.nativeRadius));
            return localDiscHF16({id:m.id,direction:m.visualDirectionWorldHF6??m.directionWorld,angularRadius:angle,distance:m.distancePlanetRadii!});
          });
        const display=hostProjectedReflectionHF5R5(localDiscHF16(disc),projectedAngleHF5R3,
          effectivePowerHF5R1.map(light=>({...light,direction:new THREE.Vector3(light.direction.x,light.direction.y,light.direction.z).applyQuaternion(inverseSiteHF16)})),
          host.reflectionHF11R4.albedo,host.reflectionHF11R4.color,hostHorizonHF5R3,occultors,projectedOccultors);
        projectedDisplayHF5R5=true;hostDisplayAngleHF5R5=projectedAngleHF5R3;
        localReflectionHF5R2={...localReflectionHF5R2,visual01:display.visual01,color:display.color,horizon01:display.projected01};
        effectivePowerHF5R1=effectivePowerHF5R1.map((light,i)=>({...light,gain:light.gain*display.lightFactors[i]!}));
      }else if(localReflectionHF5R2.visual01>0&&visible<1){
        const litHF5R4=hostLitReflectionHF5R4(localReflectionHF5R2,localDiscHF16(disc),projectedAngleHF5R3,
          effectivePowerHF5R1.map(light=>({...light,direction:new THREE.Vector3(light.direction.x,light.direction.y,light.direction.z).applyQuaternion(inverseSiteHF16)})),
          host.reflectionHF11R4.albedo,host.reflectionHF11R4.color,hostHorizonHF5R3,!topographicOcclusionHF15R1,occultors);
        localReflectionHF5R2=litHF5R4.reflection;
        effectivePowerHF5R1=effectivePowerHF5R1.map((light,i)=>({...light,gain:light.gain*litHF5R4.lightFactors[i]!}));
      }
      reflection={...reflection,visual01:localReflectionHF5R2.visual01,color:localReflectionHF5R2.color};
    }
    const reflectedGains=hf11r5ReflectionLights(reflection?.visual01??0);
    planetshine.intensity=reflectedGains.directional;
    planetshineFill.intensity=reflectedGains.hemisphere;
    planetshineFill.position.copy(normal);
    if(host&&reflection){
      // Keep canonical reflection and all gains intact. Chroma comes from
      // the actual illuminated atlas, using the same body orientation and
      // effective (eclipse-attenuated) stellar spectrum as the existing model.
      const atlas=hostInstance?.hostAtlasHF5R1;
      let tintHF5R1=reflection.color;
      if(atlas&&reflection.visual01>0){
        const inverse=(host.orientationWorldHF12??hostInstance!.object.quaternion).clone().invert();
        const eye=host.directionWorld.clone().negate().applyQuaternion(inverse);
        const lights=effectivePowerHF5R1.map(light=>({...light,direction:new THREE.Vector3(light.direction.x,light.direction.y,light.direction.z).applyQuaternion(inverse)}));
        tintHF5R1=hostIlluminatedTintHF5R1(atlas,eye,lights)??reflection.color;
      }
      const lightColorHF5R1=hostLightChromaHF5R1(tintHF5R1,reflection.color);
      planetshine.color.setRGB(lightColorHF5R1.r,lightColorHF5R1.g,lightColorHF5R1.b);
      planetshineFill.color.copy(planetshine.color);
      planetshineFill.groundColor.copy(planetshine.color).multiplyScalar(.38);
      // For a partially visible disk, use the centroid of its exposed cap
      // rather than illuminating from a centre hidden under the ground.
      const direction=host.directionWorld.clone().normalize();
      const exposedAngleHF5R5=projectedDisplayHF5R5?hostDisplayAngleHF5R5:host.angularRadiusRadians;
      if(hostElevation<0&&(localReflectionHF5R2?.horizon01??0)>0&&hostElevation+exposedAngleHF5R5>0){
        const tangent=direction.clone().addScaledVector(normal,-normal.dot(direction)).normalize();
        const effective=Math.max(0,(hostElevation+exposedAngleHF5R5)*.5);
        direction.copy(tangent).multiplyScalar(Math.cos(effective)).addScaledVector(normal,Math.sin(effective));
      }
      planetshine.position.copy(sitePosition).addScaledVector(direction,footprint*60);
      planetshine.target.position.copy(sitePosition);
      // Same effective local visibility for both native and standard terrain.
      // Do not multiply by another horizon fraction after the local estimate.
      if(environment.moon&&localReflectionHF5R2&&orbitalObserverHF1b){
        const gains=projectedDisplayHF5R5?hostTerrainGainsHF5(localReflectionHF5R2,darkness,1,true):hostTerrainGainsHF5(localReflectionHF5R2,darkness);
        if(gains.directional+gains.hemisphere>0)orbitalObserverHF1b={...orbitalObserverHF1b,
          hostNightFillHF5:{...gains,direction,color:new THREE.Color(tintHF5R1.r,tintHF5R1.g,tintHF5R1.b),
            referenceColorHF5R1:new THREE.Color(reflection.color.r,reflection.color.g,reflection.color.b)}};
      }
    }
    // Only physical centres and calibrated incident stellar flux enter the
    // additional natural field. The host already has its approved HF5 path.
    const stars4011:NightStar4011[]=sources.flatMap((source,index)=>{
      const g=source.geometry403;
      if(source.physicallyResolved===false||!(source.weight01>0)||!g||g.fluxEarth===null||!Number.isFinite(g.fluxEarth)||!(g.fluxEarth>0)||g.angularRadius===null||!(g.angularRadius>0&&g.angularRadius<Math.PI/2)||!(g.distanceAu>0&&Number.isFinite(g.distanceAu)))return [];
      const distance=g.distanceAu/EARTH_RADIUS_AU_HF14;
      return [{id:source.sourceStarId??`star:${index}`,centre:new THREE.Vector3(g.direction.x,g.direction.y,g.direction.z).normalize().multiplyScalar(distance),
        radius:Math.sin(g.angularRadius)*distance,fluxEarth:g.fluxEarth,colorHex:source.sourceStarColorHex??'#ffffff'}];
    });
    const expected4011=sources.filter(source=>source.physicallyResolved!==false&&source.weight01>0).length;
    const reference4011=stars4011.length===expected4011?stars4011.reduce((sum,star)=>sum+star.fluxEarth,0):0;
    const solids4011:NightSolid4011[]=darkness>.34&&reference4011>0?bodies.flatMap(body=>{
      if(!(body.distance>0&&body.physicalAngle>0&&body.physicalAngle<Math.PI/2))return [];
      return [{id:body.id,centre:new THREE.Vector3(body.direction.x,body.direction.y,body.direction.z).normalize().multiplyScalar(body.distance),radius:Math.sin(body.physicalAngle)*body.distance}];
    }):[];
    if(naturalContext4011)solids4011.push(naturalContext4011.observerBody);
    // Use the physical eye, and the same topographic horizon where available.
    const visible4011=(direction:{x:number;y:number;z:number},angle:number)=>{
      const dir=new THREE.Vector3(direction.x,direction.y,direction.z).normalize();
      const elevation=Math.asin(clamp(atmosphericUp404.dot(dir),-1,1));
      const local=dir.clone().applyQuaternion(inverseSiteHF16);
      const localElevation=Math.asin(clamp(local.y,-1,1));
      const profile=hostObserverHorizonHF5R3??activeHorizonHF15;
      const measured=profile?profile.elevationAt(Math.atan2(local.x,local.z)):0;
      const visibility=nightDiscVisibility4011(profile?localElevation:elevation,angle,measured);
      const ray=skyAtmosphereRay404(physicalAtmosphereFrame404HF1,elevation,null);
      return visibility*ray.opticalTransmission01;
    };
    const extra4011:NightContribution4011[]=[];
    // Skip computation while daylight makes the additional display budget zero.
    if(darkness>.34&&reference4011>0&&naturalContext4011){
      for(const moon of moonList){
        if(moon.id==='host-planet'||moon.albedo4011===undefined)continue;
        const body=solids4011.find(b=>b.id===moon.id);if(!body)continue;
        const contribution=moonReflection4011({...body,label:moon.label??'Luna',albedo:moon.albedo4011,colorHex:moon.colorHex},stars4011,[...solids4011,...stars4011],reference4011,visible4011);
        if(contribution)extra4011.push(contribution);
      }
      for(const p of planetList){
        const flux=p.reflectedFluxEarth4011;
        if(flux===undefined||!Number.isFinite(flux)||flux<=0||!(p.angularRadius>0))continue;
        const physical=flux/reference4011*visible4011(p.direction,p.angularRadius);
        if(!(physical>0))continue;
        const tint=new THREE.Color(p.colorHex),peak=Math.max(tint.r,tint.g,tint.b,1e-12);
        extra4011.push({id:`planet:${p.id}`,label:p.label,kind:'planet',direction:p.direction,physical,angularRadius:p.angularRadius,color:{r:tint.r/peak,g:tint.g/peak,b:tint.b/peak}});
      }
      if(naturalContext4011.ring)extra4011.push(...ringReflection4011(naturalContext4011.ring,stars4011,[...solids4011,...stars4011],reference4011,visible4011));
    }
    const budget4011=nightBudget4011(extra4011,darkness,reflectedGains.directional+orbitalFillHF4.intensity);
    naturalLights4011.forEach((light,i)=>{
      const item=budget4011.directional[i];light.intensity=item?.gain??0;
      if(item){const c=item.source.color;light.color.setRGB(c.r,c.g,c.b);
        light.position.copy(sitePosition).addScaledVector(new THREE.Vector3(item.source.direction.x,item.source.direction.y,item.source.direction.z),footprint*60);
        light.target.position.copy(sitePosition);}
    });
    const c4011=budget4011.color;
    naturalHemi4011.intensity=budget4011.diffuse;naturalHemi4011.color.setRGB(budget4011.diffuseColor.r,budget4011.diffuseColor.g,budget4011.diffuseColor.b);
    naturalHemi4011.groundColor.copy(naturalHemi4011.color).multiplyScalar(.20);naturalHemi4011.position.copy(normal);
    // Exactly one natural source casts a low-resolution local shadow. The
    // sky compositor enables shadow maps only for its terrain pass.
    const strongest4011=shadowCandidates4011.filter(light=>light.parent===scene).reduce((a,b)=>a.intensity>=b.intensity?a:b,planetshine);
    const otherGain4011=shadowCandidates4011.reduce((sum,l)=>sum+(l===strongest4011?0:l.intensity),0)+budget4011.diffuse+reflectedGains.hemisphere+orbitalFillHF4.intensity;
    shadowActive4011=!!nativeSurfaceHF15R1&&strongest4011.parent===scene&&(strongest4011!==planetshine||(referenceReflectionHF4?.physical01??0)>0)&&nightShadowEligible4011(darkness,strongest4011.intensity,otherGain4011,cameraPosition.distanceTo(sitePosition),footprint);
    for(const light of shadowCandidates4011)light.castShadow=shadowActive4011&&light===strongest4011;
    // Retained host gain is not counted in the new field. Water/terrain get
    // the same supplemental budget, never extra stellar weights.
    if(orbitalObserverHF1b){
      const top=budget4011.directional[0];
      orbitalObserverHF1b={...orbitalObserverHF1b,naturalNight4011:{
        direction:top?new THREE.Vector3(top.source.direction.x,top.source.direction.y,top.source.direction.z):normal.clone(),
        color:new THREE.Color(c4011.r,c4011.g,c4011.b),diffuseColor:new THREE.Color(budget4011.diffuseColor.r,budget4011.diffuseColor.g,budget4011.diffuseColor.b),directional:budget4011.directional.reduce((n,x)=>n+x.gain,0),hemisphere:budget4011.diffuse,
        dominantGain:top?.gain??0,dominantColor:top?new THREE.Color(top.source.color.r,top.source.color.g,top.source.color.b):new THREE.Color(0)}};
    }
    const pct4011=(v:number)=>`${(100*v).toLocaleString('es-ES',{maximumFractionDigits:6})} %`;
    nightRows4011=()=>[
      {label:'Reflexión del anfitrión (ganancia visual)',value:pct4011(reflection?.visual01??0)},
      {label:'Reflexión de lunas (flujo relativo estimado)',value:reference4011>0&&naturalContext4011?darkness>.34?pct4011(budget4011.moon):'Sin aporte nocturno':'No resuelto'},
      {label:'Reflexión de otros planetas (flujo relativo estimado)',value:reference4011>0&&naturalContext4011?darkness>.34?pct4011(budget4011.planet):'Sin aporte nocturno':'No resuelto'},
      {label:'Reflexión de anillos naturales (flujo relativo estimado)',value:reference4011>0&&naturalContext4011?darkness>.34?pct4011(budget4011.ring):'Sin aporte nocturno':'No resuelto'},
      {label:'Reflexión adicional (ganancia visual)',value:pct4011(budget4011.display)},
      {label:'Infraestructura orbital (ganancia visual)',value:pct4011(orbitalFillHF4.intensity)},
      {label:'Sombras nocturnas locales',value:shadowActive4011?'Activas · fuente dominante':'Inactivas'},
      {label:'Fuente reflejada dominante',value:strongest4011.intensity>0?(strongest4011===planetshine?'Planeta anfitrión':budget4011.directional[naturalLights4011.indexOf(strongest4011)]?.source.label??'No resuelto'):budget4011.diffuse>0?'Reflexión natural difusa':'Sin contribución'}];
    eclipseRows=()=>{
      const visualRings=eclipses.map((e,i)=>e&&visualPlane?hf4RingDisc(visualPlane,{id:e.id,direction:sources[i]!,angularRadius:e.visualRadius,distance:e.distance},
      host?.hostRadiusEarth&&host.distancePlanetRadii&&hostProjection?e.distance/host.hostRadiusEarth*(hostProjection.distance/hostProjection.scale)/host.distancePlanetRadii:Infinity):null);
      const pct=(v:number)=>`${(100*v).toFixed(2)} %`;
      const baseline=localSources.reduce((sum,source)=>sum+directGain(source),0);
      const afterOcclusion=localSources.reduce((sum,source)=>sum+directGain(source)*(source.directTransmissionHF14??source.transmission01??1),0);
      const remaining=localSources.reduce((sum,source)=>sum+directGain(source)*(source.directTransmissionHF14??source.transmission01??1)*(source.atmosphereDirect404??1),0);
      const chroma=new THREE.Color(0,0,0);
      for(const source of localSources){const gain=directGain(source)*(source.directTransmissionHF14??source.transmission01??1)*(source.atmosphereDirect404??1);
        if(gain>0)chroma.add(new THREE.Color(source.sourceStarColorHex??'#ffffff').multiplyScalar(gain));}
      if(remaining>0)chroma.multiplyScalar(1/remaining);
      return [{label:'Luz directa original (ganancia)',value:pct(baseline)},
        {label:'Luz directa restante (ganancia)',value:pct(remaining)},
        {label:'Reducción por ocultaciones',value:baseline>0?pct(1-afterOcclusion/baseline):'Sin luz directa sobre el horizonte'},
        {label:'Reducción directa por atmósfera (ganancia)',value:afterOcclusion>0?pct(1-remaining/afterOcclusion):'Sin luz directa disponible'},
        {label:'Color directo combinado',value:remaining>0?'#'+chroma.getHexString():'Sin contribución'},
        {label:'Luz reflejada visual de referencia',value:pct(referenceReflectionHF4?.visual01??0)},
        {label:'Luz reflejada visual efectiva',value:pct(reflection?.visual01??0)},
        {label:'Relleno orbital (ganancia visual)',value:pct(orbitalFillHF4.intensity)},
        {label:'Exposición difusa / directa',value:pct(1-darkness)},
        {label:'Estrellas con luz directa',value:String(localSources.filter(s=>directGain(s)*(s.directTransmissionHF14??s.transmission01??1)>1e-8).length)},
        {label:'Estrellas eclipsadas (óptica)',value:String(eclipses.filter(e=>e&&e.optical.transmission<1-1e-8).length)},
        ...eclipses.flatMap((e,i)=>e?[{label:`${e.id} · eclipse físico`,value:e.physicalCalibrated?pct(1-e.physical.transmission):`${pct(1-e.physical.transmission)} (aprox.; distancia/radio sin calibrar)`},
          {label:`${e.id} · eclipse visual`,value:pct(1-e.optical.transmission)},
          {label:`${e.id} · estado`,value:({NONE:'Sin eclipse',CONTACT:'Contacto',PARTIAL:'Parcial',ANNULAR:'Anular',TOTAL:'Total'} as const)[e.optical.kind]},
          {label:`${e.id} · transmisión directa`,value:pct(localSources[i]?.directTransmissionHF14??1)},
          {label:`${e.id} · disco visual sobre relieve`,value:e.horizonTransmissionHF16===undefined?'Horizonte anterior':pct(e.horizonTransmissionHF16)},
          {label:`${e.id} · luz original`,value:pct(directGain(localSources[i]!))},
          {label:`${e.id} · luz restante`,value:pct(directGain(localSources[i]!)*(localSources[i]?.directTransmissionHF14??1)*(localSources[i]?.atmosphereDirect404??1))},
          {label:`${e.id} · elevación / color`,value:`${((colsurfN1StellarAltitude(normal,sources[i]!)??0)*180/Math.PI).toFixed(2)}° · ${sources[i]!.sourceStarColorHex??'No disponible'}`},
          {label:`${e.id} · ocultadores`,value:e.optical.occultors.map(id=>id.startsWith('star:')?(sources[Number(id.slice(5))]?.sourceStarId??id):moonList.find(m=>m.id===id)?.label??id).join(', ')||'Ninguno'},
          {label:`${e.id} · transmisión anular visual (aprox.)`,value:visualRings[i]?pct(visualRings[i]!.transmission):'Sin anillos proyectados'},
          {label:`${e.id} · región anular`,value:visualRings[i]?({outside:'Exterior',gap:'Separación',band:'Banda',parallel:'Trayectoria paralela (no resuelta)'} as const)[visualRings[i]!.centre.region]:'Sin anillos proyectados'},
          {label:`${e.id} · densidad óptica central`,value:visualRings[i]?visualRings[i]!.centre.tau.toFixed(3):'No aplicable'},
          {label:`${e.id} · transmisión anular física (reconstrucción)`,value:physicalRings[i]?pct(physicalRings[i]!.transmission):'No evaluada'},
          {label:`${e.id} · disco físico sobre relieve`,value:e.physicalHorizonHF4?pct(e.physicalHorizonHF4.available):'No calibrado'},
          {label:`${e.id} · transmisión atmosférica visual`,value:pct(atmosphericRays404[i]?.opticalTransmission01??1)},
          {label:`${e.id} · disco enviado al renderizador`,value:solarDiscs.get(i+':'+(sources[i]!.sourceStarId??String(i)))?.core.visible?'Sí (sujeto a profundidad y transparencia)':'No'},
          {label:`${e.id} · opacidad del halo antes de composición`,value:pct(solarDiscs.get(i+':'+(sources[i]!.sourceStarId??String(i)))?.halo.material.opacity??0)},
          {label:`${e.id} · modelo de iluminación`,value:e.physicalDiscHF4?'Geometría física limitada por la silueta visual':'Aproximación óptica heredada'},
          {label:`${e.id} · causa de atenuación`,value:[e.optical.transmission<1-1e-8?'Ocultación por disco sólido':null,
            (e.horizonTransmissionHF16??1)<1?'Horizonte o relieve':null,
            (visualRings[i]?.transmission??1)<1-1e-8?'Material anular':null,
            sky.hasAtmosphere?'Atmósfera local':null,
            !colsurfN1IsDirectionInFrustum(camera,new THREE.Vector3(sources[i]!.x,sources[i]!.y,sources[i]!.z))?'Fuera del campo de visión':null].filter(Boolean).join(' · ')||'Sin ocultación calculada'},
          {label:`${e.id} · radios físico / óptico`,value:`${(e.physicalRadius*180/Math.PI).toFixed(5)}° / ${(e.visualRadius*180/Math.PI).toFixed(5)}°`}]:[])];
    };
    if(scene.background instanceof THREE.Color)scene.background.copy(frameSky404);
    if(scene.fog instanceof THREE.Fog){
      scene.fog.color.copy(frameFog404);
      if(optical404.column.status==='MOLECULAR'&&baseFog404&&baseFog404.fog===scene.fog){
        const column=Math.max(.0001,atmosphereFrame404.visualColumn);
        scene.fog.near=baseFog404.near/column;
        scene.fog.far=baseFog404.far/column;
      }
    }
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
    orbitalNightFill.intensity=orbitalFillHF4.intensity;
    orbitalNightFill.color.copy(orbitalFillHF4.color);
    orbitalNightFill.position.copy(sitePosition).addScaledVector(orbitalFillHF4.direction,footprint*96);
    orbitalNightFill.target.position.copy(sitePosition);
    if(orbitalNightFill.target.parent!==scene)scene.add(orbitalNightFill.target);
    orbitalNightHemi.intensity=orbitalFillHF4.hemisphereIntensity;
    orbitalNightHemi.position.copy(normal);
    orbitalNightHemi.color.copy(orbitalFillHF4.color);
    orbitalNightHemi.groundColor.copy(orbitalFillHF4.color).multiplyScalar(.08);

    // La estrella local está fija en el marco astronómico, mientras la
    // normal de la colonia rota con el planeta. La salida y la puesta quedan
    // ligadas al MISMO tiempo y dirección que el terminador, sin animación fake.
    const appliedRefraction4112=new Map<number,number>();
    const desiredSolarIds=new Set<string>();
    const desiredCompactDisks417HF3=new Set<string>();
    const hasCanonicalStarsSURF2=sources.some(s=>s.sourceStarvisVisualSURF2!==undefined);
    const solarDiagnostics:Array<{id:string;elevationDegrees:number;physicalPixels:number;
      renderedPixels:number;inCamera:boolean;weight01:number;
      nearestOtherStarDegrees:number|null}>=[];
    sources.forEach((source,index)=>{
      const compact=compactSkyOptics417HF1(source);
      const disk417HF3=compactSkyDisk417HF3(source);
      if(source.physicallyResolved===false || !Number.isFinite(source.weight01) ||
         (!disk417HF3&&(source.weight01<=0||compact?.drawPoint===false)))return;
      const direction=new THREE.Vector3(source.x,source.y,source.z);
      if(!Number.isFinite(direction.x)||!Number.isFinite(direction.y)||
         !Number.isFinite(direction.z)||direction.lengthSq()<1e-12)return;
      direction.normalize();
      const id=source.sourceStarId??String(index);
      const key=index+':'+id;
      // A disclosed black-hole disk is an optical illustration, not a stellar
      // core. It uses the same sky direction and final terrain/body passes,
      // but never enlarges HF14's optical eclipse or radiative light budget.
      if(disk417HF3){
        desiredCompactDisks417HF3.add(key);
        const identity=source.sourceCompactVisualIdentity417HF4??id;
        let disk=compactDisks417HF3.get(key);
        if(disk&&disk.identity!==identity){removeCompactDisk417HF4(key);disk=undefined;}
        if(!disk){disk=makeCompactDisk417HF4(key,identity);compactDisks417HF3.set(key,disk);}
        const root=disk.graph.root;
        const drawn=opticalDirection4013(direction,index);
        root.position.copy(cameraPosition).addScaledVector(drawn,skyDistance);
        const presentation=colsurfN1StellarDiscPresentation(camera,skyDistance,1e-7,viewportHeightPx,COMPACT_DISK_FLOOR_PX_417HF3);
        root.scale.setScalar(presentation.renderedDiameter/COMPACT_DISK_CANONICAL_WIDTH_417HF4);
        orientCompactBlackHoleToCamera(root,camera);
        const altitude=Math.asin(clamp(normal.dot(direction),-1,1));
        const state=hf4OpticalStarState(eclipses[index],altitude>=0,topographicOcclusionHF15R1);
        const ray=atmosphericRays404[index]!;
        root.visible=state.coreVisible;
        const attenuation=sky.hasAtmosphere?ray.opticalTransmission01:1;
        for(const entry of disk.opacity)entry.uniform.value=entry.base*attenuation;
        return;
      }
      desiredSolarIds.add(key);
      if(source.sourceCompactKind!==undefined)compactSolarIds417HF4.add(key);
      let sun=solarDiscs.get(key);
      if(!sun){
        const identity=source.sourceStarvisVisualSURF2;
        if(identity&&source.sourceCompactKind===undefined){
          canonicalResourcesSURF2??=createSurfaceStarResourcesSURF2();
          const canonical=createSurfaceStarVisualSURF2(identity,canonicalResourcesSURF2);
          canonical.core.name='COLSURF.N1R1 disco estelar '+key;
          canonical.halo.name='COLSURF.N1R1 halo estelar '+key;
          canonical.outerHalo.name='COLSURF.N2.HF13 halo exterior '+key;
          canonical.glare.name='COLSURF.N2.HF13 destellos '+key;
          canonical.bloom.name='COLSURF.STARVIS.SURF.2 brillo fotosférico '+key;
          scene.add(...canonical.objects);
          sun={...canonical,canonical,intrinsicColor:new THREE.Color(identity.colorHex)};
        }else sun=makeSolarDisc(key,source.sourceStarColorHex??'#fff3df');
        solarDiscs.set(key,sun);
      }
      const opticalRankSURF2=starRank.get(index)??index;
      const rank=opticalRankSURF2*6;
      // Preserve the projection, but place ranked stars on distinct sky depths
      // when the new solid photosphere is present. No physical distance changes.
      const starSkyDistanceSURF2=hasCanonicalStarsSURF2?skyDistance*Math.pow(.72,opticalRankSURF2):skyDistance;
      sun.outerHalo.renderOrder=rank+1;sun.halo.renderOrder=rank+2;sun.glare.renderOrder=rank+3;sun.core.renderOrder=rank+4;
      const altitude=Math.asin(clamp(normal.dot(direction),-1,1));
      const radius=compact?clamp(compact.angularRadius,1e-7,.09):clamp(source.angularRadiusRadians??SOLAR_RADIUS_AU,.0004,.09);

      const ray404=atmosphericRays404[index]!;
      const haze=sky.hasAtmosphere?ray404.legacyWarmth:0;
      const attenuation=sky.hasAtmosphere?ray404.opticalTransmission01:1;
      // Submission is not visibility: opaque topography in the final pass
      // masks the disk and its optical fringe per pixel, regardless of clock
      // direction. Do not switch off the enlarged disk at physical contact.

      const drawn4013=opticalDirection4013(direction,index);
      if(hasCanonicalStarsSURF2) sun.core.position.copy(cameraPosition).addScaledVector(drawn4013,starSkyDistanceSURF2);
      else sun.core.position.copy(cameraPosition).addScaledVector(drawn4013,skyDistance);
      sun.halo.position.copy(sun.core.position);
      sun.outerHalo.position.copy(sun.core.position);
      sun.glare.position.copy(sun.core.position);
      const remoteHF3=remoteOpticsHF3[index]!;
      const presentation=colsurfN1StellarDiscPresentation(
        camera,starSkyDistanceSURF2,clamp(remoteHF3.angularRadius,.0004,.09),viewportHeightPx,
        remoteHF3.floorPx);
      // Una secundaria pequeña podía proyectarse con menos de un píxel:
      // seguía iluminando la escena, pero su disco no generaba fragmentos.
      // La PSF mínima permite ver estrellas reales sin moverlas de dirección.
      if(!sun.canonical) sun.core.scale.set(presentation.renderedDiameter,presentation.renderedDiameter,1);
      // HF13: the optical profile changes neither the solid disc nor any light.
      // Do not consume the physical illumination factor here. The solid
      // globe and the alpha-composited rings mask the sprites in later passes.
      const opticalStateHF4=hf4OpticalStarState(eclipses[index],altitude>-radius,topographicOcclusionHF15R1);
      const eclipse=opticalStateHF4.haloTransmission;
      // Keep the halo/glare extent cap in the same unzoomed reference frame
      // as the core, rather than shrinking the optical layers during zoom.
      const worldPerPixel=presentation.renderedDiameter/presentation.renderedPixels*camera.zoom;
      const optics=hf13StellarOptics(source,presentation.renderedDiameter,starSkyDistanceSURF2,worldPerPixel,
        Number.isFinite(viewportHeightPx)&&viewportHeightPx>1?viewportHeightPx:720,altitude,radius,attenuation,eclipse,topographicOcclusionHF15R1);
      if(sun.canonical){
        sun.canonical.update(presentation.renderedDiameter,presentation.renderedPixels,
          presentation.renderedDiameter/presentation.renderedPixels*remoteHF3.haloFloorFactor,
          opticalStateHF4.coreVisible,attenuation,optics.transmission,haze,rank,
          sky.hasAtmosphere&&scene.background instanceof THREE.Color?scene.background:undefined,ray404.colorFilter);
        // CT-0: use the calibrated physical disc for the differential, and
        // the actual rendered footprint for the isolation guard. The original
        // eclipse, atmosphere, illumination and ephemeris samples are read-only.
        if(drawn4013!==direction){
          const e4112=eclipses[index];
          const apparent4112=Math.asin(Math.min(.999999,presentation.renderedDiameter/(2*starSkyDistanceSURF2)));
          let clearance4112=Infinity;
          const edge4112=(other:THREE.Vector3,angle:number)=>{
            if(other.lengthSq()>0&&Number.isFinite(other.lengthSq())&&Number.isFinite(angle))
              clearance4112=Math.min(clearance4112,direction.angleTo(other)-Math.max(0,angle));
          };
          for(const b of bodies){
            edge4112(new THREE.Vector3(b.direction.x,b.direction.y,b.direction.z),b.physicalAngle);
            const v=b.visualDirectionHF6??b.direction;
            edge4112(new THREE.Vector3(v.x,v.y,v.z),b.visualAngle);
          }
          sources.forEach((s,i)=>{if(i!==index&&s.physicallyResolved!==false){
            edge4112(new THREE.Vector3(s.x,s.y,s.z),Math.max(eclipses[i]?.visualRadius??0,eclipses[i]?.physicalRadius??0));
          }});
          const compression4112=refractionDisplayScale4112({
            eligible:opticalStateHF4.coreVisible&&source.sourceCompactKind===undefined&&
              !!source.sourceStarId&&e4112?.physicalCalibrated===true&&
              !dysonSky.has(source.sourceStarId),
            elevation:Math.asin(clamp(atmosphericUp404.dot(direction),-1,1)),
            physicalRadius:e4112?.physicalRadius??0,visualRadius:apparent4112,
            pressure,temperature:environment.temperatureKelvin,column:physicalAtmosphereFrame404HF1.molecularFraction??0,
            shift:drawn4013.angleTo(direction),
            transmission:Math.min(e4112?.physical.transmission??0,e4112?.optical.transmission??0,e4112?.transmission??0),
            horizonTransmission:Math.min(e4112?.horizonTransmissionHF16??1,e4112?.physicalHorizonHF4?.available??1),
            ringPresent:!!hostRing,clearance:clearance4112,
          });
          const applied4112=sun.canonical.setRefraction4112(drawn4013,atmosphericUp404,compression4112);
          if(applied4112<1)appliedRefraction4112.set(index,applied4112);
        }
      }else{
        sun.halo.scale.set(optics.innerDiameter,optics.innerDiameter,1);
        sun.outerHalo.scale.set(optics.outerDiameter,optics.outerDiameter,1);
        sun.glare.scale.set(optics.glareDiameter,optics.glareDiameter,1);
        sun.halo.visible=optics.innerOpacity>0;sun.outerHalo.visible=optics.outerOpacity>0;sun.glare.visible=optics.glareOpacity>0;
      }
      // Total optical eclipse or explicit zero transmission suppresses the apparent photosphere; partial
      // contacts continue to use the established occulting globe composition.
      sun.core.visible=opticalStateHF4.coreVisible;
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
      if(sun.core instanceof THREE.Sprite){
        const orange=new THREE.Color('#e8a36f');
        sun.core.material.color.copy(sun.intrinsicColor).lerp(orange,haze*.49);
        sun.halo.material.color.copy(sun.intrinsicColor).lerp(orange,haze*.70);
        sun.outerHalo.material.color.copy(sun.halo.material.color);
        sun.glare.material.color.copy(sun.intrinsicColor).lerp(orange,haze*.49);
        filterColor404.setRGB(...ray404.colorFilter);
        sun.core.material.color.multiply(filterColor404);sun.halo.material.color.multiply(filterColor404);
        sun.outerHalo.material.color.multiply(filterColor404);sun.glare.material.color.multiply(filterColor404);
        sun.core.material.opacity=.99*attenuation;
        sun.halo.material.opacity=optics.innerOpacity;
        sun.outerHalo.material.opacity=optics.outerOpacity;
        sun.glare.material.opacity=optics.glareOpacity;
      }
      // Only a verified Dyson host gets an overlay. A change to the async
      // inventory replaces just this sprite, without restarting inspection.
      const layers=source.sourceStarId===undefined?undefined:dysonSky.get(source.sourceStarId);
      if(!layers?.length){removeDyson(key);return;}
      let dyson=dysonDiscs.get(key);
      if(!dyson||dyson.layers!==layers||dyson.direction.dot(direction)<1-1e-8){
        removeDyson(key);
        const projection=projectColsurfDyson(layers,direction);
        const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:colsurfDysonTexture(projection),
          color:0xffffff,transparent:true,opacity:1,depthWrite:false,depthTest:true,fog:false,toneMapped:false}));
        sprite.name='COLSURF.DYSON módulos instalados '+key;sprite.frustumCulled=false;
        const atmosphereHF18=sky.hasAtmosphere?bindColsurfDysonAtmosphereHF18(sprite.material,projection.size):undefined;
        scene.add(sprite);dyson={layers,projection,direction:direction.clone(),sprite,atmosphereHF18};dysonDiscs.set(key,dyson);
      }
      const sprite=dyson.sprite;
      sprite.position.copy(sun.core.position);
      let diameter=presentation.renderedDiameter*dyson.projection.extentInStars;
      if(sun.canonical){
        // The photosphere now writes depth. Put the verified Dyson projection
        // on its observer-facing side, preserving its angular footprint.
        const viewDirection=camera.getWorldDirection(new THREE.Vector3());
        const cos=Math.max(.15,direction.dot(viewDirection));
        const factor=Math.max(.2,1-(presentation.renderedDiameter*.51)/(starSkyDistanceSURF2*cos));
        sprite.position.copy(cameraPosition).addScaledVector(direction,starSkyDistanceSURF2*factor);
        diameter*=factor;
      }
      sprite.scale.set(diameter,diameter,1);
      // The sprite uses the star's in-world projection basis, not camera roll.
      const q=camera.getWorldQuaternion(new THREE.Quaternion());
      const cameraRight=new THREE.Vector3(1,0,0).applyQuaternion(q);
      const cameraUp=new THREE.Vector3(0,1,0).applyQuaternion(q);
      sprite.material.rotation=Math.atan2(-dyson.projection.up.dot(cameraRight),dyson.projection.up.dot(cameraUp));
      sprite.renderOrder=rank+4.5;
      sprite.visible=eclipse>0&&(topographicOcclusionHF15R1||altitude>-radius*dyson.projection.extentInStars);
      // HF18: soften only the reconstructed Dyson modules through the local
      // atmosphere; do not change the star, eclipse masks or physical light.
      sprite.material.opacity=1-(sky.hasAtmosphere?(1-smooth(-.025,.16,altitude))*atmosphereFrame404.visualColumn:0)*.15;
      if(dyson.atmosphereHF18){
        const optics=colsurfDysonAtmosphereHF18(true,atmosphereFrame404.density01,altitude,cloudCover,darkness);
        sprite.material.opacity*=optics.opacity;
        dyson.atmosphereHF18(optics,scene.background instanceof THREE.Color?scene.background:daySky);
      }
    });
    for(const [id,sun] of solarDiscs){
      if(desiredSolarIds.has(id))continue;
      sun.core.visible=false;sun.halo.visible=false;sun.outerHalo.visible=false;sun.glare.visible=false;
      if(sun.canonical){scene.remove(...sun.canonical.objects);sun.canonical.dispose();solarDiscs.delete(id);compactSolarIds417HF4.delete(id);}
      else if(compactSolarIds417HF4.has(id)||sources.some((source,index)=>index+':'+(source.sourceStarId??String(index))===id&&source.sourceCompactKind!==undefined)){
        for(const sprite of [sun.core,sun.halo,sun.outerHalo,sun.glare]){sprite.removeFromParent();sprite.material.dispose();}
        solarDiscs.delete(id);compactSolarIds417HF4.delete(id);
      }
    }
    for(const key of compactDisks417HF3.keys())if(!desiredCompactDisks417HF3.has(key))removeCompactDisk417HF4(key);
    for(const key of dysonDiscs.keys())if(!desiredSolarIds.has(key))removeDyson(key);

    // El cielo lejano no tiene paralaje local: el observador está en el centro
    // de la bóveda, pero las DIRECCIONES permanecen fijas en el mundo.
    // Un fondo ligado al sitio producía deriva/popping al orbitar la cámara.
    stars.position.copy(cameraPosition);
    stars.scale.setScalar(skyDistance);
    const luminous404=sources.some(source=>source.physicallyResolved!==false&&source.weight01>0);
    const contrast404=skyDayContrast404(atmosphereFrame404,state.starVisibility01,cloudCover,luminous404);
    starMaterial.opacity=contrast404;
    const u4013=shell4013.uniforms;
    if(ctx4013){
      u4013.up.value.copy(atmosphericUp404);u4013.localSky.value=1;
      let best=-1,bestScore=0;
      for(let i=0;i<localSources.length;i++){const src=localSources[i]!;const score=src.physicallyResolved===false?0:src.weight01*Math.max(0,atmosphericUp404.dot(new THREE.Vector3(src.x,src.y,src.z)))*(src.directTransmissionHF14??src.transmission01??1);if(score>bestScore){bestScore=score;best=i;}}
      const src=localSources[best];const sun=src?new THREE.Vector3(src.x,src.y,src.z).normalize():atmosphericUp404;
      const elevation=src?Math.asin(clamp(atmosphericUp404.dot(sun),-1,1)):0;
      const input4013:AtmospherePhenomena4013={pressure,temperature:environment.temperatureKelvin,molecular:optical404.column.status==='MOLECULAR',column:physicalAtmosphereFrame404HF1.molecularFraction??(optical404.column.status==='MOLECULAR'?1:0),oxygen:ctx4013.oxygen,nitrogen:ctx4013.nitrogen,hydrogen:ctx4013.auroraBody?.hydrogen??0,water:ctx4013.water,cloud:cloudCover,magnetic:ctx4013.magnetic,activity:ctx4013.activity,latitude:ctx4013.latitude,day:ctx4013.day,night:darkness,stellarElevation:elevation,stellarTransmission:src?(src.directTransmissionHF14??src.transmission01??1)*(src.atmosphereRay404?.opticalTransmission01??1):0,irradiance:ctx4013.irradiance};
      const {state:state4013,auroraInput:auroraInput4013,profile:profile4013}=skyOpticalChannels4014(input4013,cloudReference404.molecularFraction,ctx4013.auroraBody,ctx4013.options.aurora);
      let magneticLatitude4013:number|null=null;
      u4013.aurora.value=0;
      if(profile4013&&ctx4013.auroraBody&&ctx4013.auroraBodyOrientation){
        u4013.magneticPole.value.set(...profile4013.pole).applyQuaternion(ctx4013.auroraBodyOrientation).normalize();
        u4013.magneticEast.value.set(...profile4013.east).applyQuaternion(ctx4013.auroraBodyOrientation).normalize();
        const up=u4013.up.value,pole=u4013.magneticPole.value;
        magneticLatitude4013=auroraMagneticLatitude4013([up.x,up.y,up.z],[pole.x,pole.y,pole.z]);
        u4013.aurora.value=auroraDisplay4013(auroraInput4013,profile4013,magneticLatitude4013);
        u4013.auroraSpectrum.value.set(...profile4013.spectrum);
        u4013.auroraEnergy.value=profile4013.energy;
        u4013.auroraHeights.value.set(profile4013.lowerKm/ctx4013.auroraBody.radiusKm,profile4013.upperKm/ctx4013.auroraBody.radiusKm);
        u4013.auroraShape.value.set(profile4013.oval,profile4013.width,profile4013.shape,profile4013.fold);
        u4013.auroraWaves.value.set(profile4013.waves,profile4013.filaments,profile4013.offset,0);
        u4013.auroraObserver.value=1+Math.max(0,Number.isFinite(observerHeight404)?observerHeight404!:0)/(ctx4013.auroraBody.radiusKm*1000);
        u4013.phase.value=auroraPhase4013(ctx4013.day,profile4013.speed);
      }
      // 41.9: independent halos, using the same optical column and source occlusion.
      const halos419=ctx4013.options.halo?multipleHalos419(input4013,localSources.map((s,index)=>({index,eligible:s.physicallyResolved!==false&&s.sourceCompactKind===undefined&&s.sourceStarId!==undefined,weight:s.weight01,elevation:Math.asin(clamp(atmosphericUp404.dot(new THREE.Vector3(s.x,s.y,s.z).normalize()),-1,1)),transmission:(s.directTransmissionHF14??s.transmission01??1)*(s.horizonTransmissionHF16??1)*(s.atmosphereRay404?.opticalTransmission01??1)}))):[];
      u4013.halo.value=0;u4013.primaryHaloColor419.value.set(1,1,1);for(const h of u4013.extraHalos419.value)h.set(0,0,0,0);
      halos419.forEach((h,i)=>{const s=localSources[h.index]!;const direction=opticalDirection4013(new THREE.Vector3(s.x,s.y,s.z).normalize(),h.index);
        const tint=new THREE.Color(s.sourceStarColorHex??'#ffffff');const peak=Math.max(tint.r,tint.g,tint.b,1e-8);
        if(i===0){u4013.sun.value.copy(direction);u4013.halo.value=h.gain;if(halos419.length>1)u4013.primaryHaloColor419.value.set(tint.r/peak,tint.g/peak,tint.b/peak);}
        else{u4013.extraHalos419.value[i-1]!.set(direction.x,direction.y,direction.z,h.gain);u4013.extraHaloColors419.value[i-1]!.set(tint.r/peak,tint.g/peak,tint.b/peak);}});
      u4013.airglow.value=ctx4013.options.airglow?state4013.airglow:0;
      const refractionRows419=ctx4013.options.refraction&&state4013.refractionCompatible?localSources.flatMap((source,index)=>{
        if(source.sourceCompactKind!==undefined||source.physicallyResolved===false||!source.sourceStarId)return [];
        const physicalRadius=eclipses[index]?.physicalCalibrated?eclipses[index]!.physicalRadius:source.angularRadiusRadians;
        if(physicalRadius===undefined)return [];
        const direction=new THREE.Vector3(source.x,source.y,source.z).normalize();
        if(opticalDirection4013(direction,index).angleTo(direction)<1e-8)return [];
        const scale=refractionDisc419(Math.asin(clamp(atmosphericUp404.dot(direction),-1,1)),physicalRadius,pressure,environment.temperatureKelvin,physicalAtmosphereFrame404HF1.molecularFraction??0);
        const applied=appliedRefraction4112.get(index);
        return scale===null&&applied===undefined?[]:[{label:`Achatamiento refractivo estimado · ${source.sourceStarvisVisualSURF2?.label??`Estrella ${index+1}`}`,value:`${((1-(applied??scale??1))*100).toLocaleString('es-ES',{maximumFractionDigits:2})} % · ${applied===undefined?'diagnóstico, disco gráfico sin deformar':'aplicado al disco visual'}`}];
      }):[];
      const status=(enabled:boolean,compatible:boolean,gain:number)=>!enabled?'Desactivado':!compatible?'No resuelto o incompatible':gain>.001?'Reconstrucción estimada activa':'Compatible · no visible ahora';
      phenomenaRows4013=[{label:'Auroras',value:status(ctx4013.options.aurora,state4013.auroraCompatible&&!!profile4013&&magneticLatitude4013!==null,u4013.aurora.value)},{label:'Halos y parhelios',value:status(ctx4013.options.halo,state4013.haloCompatible,halos419.reduce((sum,h)=>sum+h.gain,0))},{label:'Refracción estelar',value:!ctx4013.options.refraction?'Desactivada':state4013.refractionCompatible?'Estimación óptica de estrellas aisladas':'No resuelta'},{label:'Resplandor atmosférico',value:status(ctx4013.options.airglow,state4013.airglowCompatible,state4013.airglow)},...(profile4013&&magneticLatitude4013!==null?[{label:'Latitud magnética estimada',value:`${magneticLatitude4013.toFixed(1)}°`},{label:'Canales de emisión potencial',value:[profile4013.spectrum[0]>.05?'Oxígeno (verde/rojo)':'',profile4013.spectrum[1]>.05?'Nitrógeno (azul/violeta/rosa)':'',profile4013.spectrum[2]>.05?'Hidrógeno (rojo/violeta)':''].filter(Boolean).join(' · ')},{label:'Morfología auroral estimada',value:profile4013.shape<.30?'Arcos estrechos':profile4013.shape<.60?'Cortinas onduladas':'Cortinas múltiples'},{label:'Alturas ópticas reconstruidas',value:`${Math.round(profile4013.lowerKm)}–${Math.round(profile4013.upperKm)} km`},{label:'Actividad estelar disponible',value:ctx4013.activityCoverage??'Estimada'}]:[]),...refractionRows419,...unresolvedOptics4013(),{label:'Fondo galáctico',value:ctx4013.options.galaxy?(ctx4013.galaxy?'Reconstrucción estadística orientada':'Reconstrucción estadística de referencia'):'Desactivado'}];
      shell4013.update(camera,skyDistance,contrast404,ctx4013.orientation,ctx4013.options);
      starMaterial.opacity=ctx4013.options.galaxy?contrast404:0;
    }
    if(reconstructed4013&&ctx4013?.orientation){stars.quaternion.copy(ctx4013.orientation);}else stars.quaternion.identity();
    const direction4013=new THREE.Vector3();
    for(let i=0;i<starDirections.length;i++){
      const horizon=normal.dot(direction4013.copy(starDirections[i]!).applyQuaternion(stars.quaternion));
      const factor=smooth(-.007,.07,horizon);
      colors[i*3]=colorAttribute[i*3]!*factor;
      colors[i*3+1]=colorAttribute[i*3+1]!*factor;
      colors[i*3+2]=colorAttribute[i*3+2]!*factor;
    }
    starColorBuffer.needsUpdate=true;
    // Distant planets are unresolved reflected-light points, not extra stars,
    // lamps or eclipse sources. The existing terrain/body passes mask them.
    const planetIdsHF14=new Set(planetList.map(p=>p.id));
    for(const [id,sprite] of planetPointsHF14)if(!planetIdsHF14.has(id)){
      scene.remove(sprite);sprite.material.dispose();planetPointsHF14.delete(id);
    }
    const contrastHF14=sky.hasAtmosphere?contrast404:.85;
    for(const p of planetList){
      const direction=new THREE.Vector3(p.direction.x,p.direction.y,p.direction.z).normalize();
      const local=direction.clone().applyQuaternion(inverseSiteHF16);
      const elevation=Math.asin(clamp(local.y,-1,1));
      const horizon=activeHorizonHF15?.elevationAt(Math.atan2(local.x,local.z))??0;
      let elongation=Math.PI;
      for(const source of sources){
        if(source.physicallyResolved===false||source.weight01<=0)continue;
        const starDirection=new THREE.Vector3(source.x,source.y,source.z).normalize();
        if(starDirection.lengthSq()>0)elongation=Math.min(elongation,direction.angleTo(starDirection));
      }
      const occultedByMoon=moonList.some(m=>{
        const distance=(m.distancePlanetRadii??Infinity)*(m.hostRadiusEarth??Infinity)*EARTH_RADIUS_AU_HF14;
        return distance<p.distanceAu&&direction.angleTo(m.directionWorld)<m.angularRadiusRadians;
      });
      let opacity=(!p.occulted&&!occultedByMoon&&elevation>horizon&&elevation>0)
        ?planetSkyOpacityHF14(p.magnitude,contrastHF14,elongation)*smooth(horizon,horizon+.007,elevation):0;
      // Do not sample an atmosphere for every catalog entry below the visual
      // threshold. The physical planet/eclipsing geometry remains untouched.
      if(opacity>.001&&sky.hasAtmosphere&&optical404.column.status==='MOLECULAR')
        opacity*=skyAtmosphereRay404(atmosphereFrame404,rayElevation404(direction),null).opticalTransmission01;
      let sprite=planetPointsHF14.get(p.id);
      if(!sprite&&opacity>.001){
        const tint=new THREE.Color(/^#[0-9a-f]{6}$/i.test(p.colorHex)?p.colorHex:'#dedbd1').lerp(new THREE.Color('#ffffff'),.62);
        sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:sunCoreTexture,color:tint,transparent:true,
          depthTest:true,depthWrite:false,fog:false,toneMapped:false,blending:THREE.AdditiveBlending}));
        sprite.name='COLSURF.HF14 planeta lejano '+p.id;sprite.renderOrder=0;sprite.frustumCulled=false;
        scene.add(sprite);planetPointsHF14.set(p.id,sprite);
      }
      if(!sprite)continue;
      sprite.visible=opacity>.001;sprite.material.opacity=opacity;
      if(!sprite.visible)continue;
      sprite.position.copy(cameraPosition).addScaledVector(direction,skyDistance);
      // Small optical footprint, intentionally not the enlarged stellar disc.
      // Fixed unzoomed reference follows the HF13 zoom contract.
      const pixels=THREE.MathUtils.clamp(1.7+(4-p.magnitude)*.23,1.3,3.8);
      const diameter=2*skyDistance*Math.tan(THREE.MathUtils.degToRad(camera.fov)/2)*pixels/Math.max(1,viewportHeightPx);
      sprite.scale.set(diameter,diameter,1);
    }

    if(cloudMaterials.length>0||sky.hasAtmosphere){
      // Cada estrella aporta exclusivamente su luz: mismo horizonte, pesos y
      // reloj que el terreno. El crepúsculo difuso es una aproximación visual;
      // el atlas no proporciona alturas físicas de cada banco nuboso.
      const cloudLight=colsurfN2HF6CloudLightRGB(localSources
        .filter(source=>source.physicallyResolved!==false &&
          Number.isFinite(source.weight01)&&source.weight01>0 &&
          colsurfN1StellarAltitude(normal,source)!==null)
        .map(source=>{
          const tint=new THREE.Color(/^#[0-9a-f]{6}$/i.test(source.sourceStarColorHex??'')
            ?source.sourceStarColorHex!:'#ffffff');
          const cloudRay404=optical404.column.status==='MOLECULAR'&&cloudMaterials.length>0?
            skyAtmosphereRay404(cloudReference404,colsurfN1StellarAltitude(normal,source)??0,spectrum404(source)):null;
          return {weight01:source.weight01,
            direct01:colsurfN2DirectStarTransmission(normal,source)*(source.directTransmissionHF14??source.transmission01??1),
            diffuse01:colsurfN2TwilightDiffuseTransmission(normal,[source])*(source.diffuseTransmissionHF16??source.transmission01??1),
            r:tint.r,g:tint.g,b:tint.b,
            atmosphereDirect404:cloudRay404?.directGain01,atmosphereColor404:cloudRay404?.colorFilter};
        }));
      if(sky.hasAtmosphere){
        // Atmosphere keeps its own optical colour; the stellar field only
        // modulates its chroma. Vacuum remains black, not a coloured filter.
        const peak=Math.max(cloudLight.r,cloudLight.g,cloudLight.b,1e-8);
        const tint=new THREE.Color(1,1,1).lerp(new THREE.Color(cloudLight.r/peak,cloudLight.g/peak,cloudLight.b/peak),.32*(1-darkness));
        // Each star supplies its own molecular scattering tendency; eclipses
        // remove that source's weight and do not renormalize remaining light.
        // Chroma only: the existing exposure controls sky and artificial lights.
        let sr=0,sg=0,sb=0;
        for(const source of localSources){
          const scattering=source.atmosphereRay404?.scatter;
          if(!scattering||source.physicallyResolved===false||source.weight01<=0)continue;
          const w=source.weight01*colsurfN2TwilightDiffuseTransmission(normal,[source])*(source.diffuseTransmissionHF16??source.transmission01??1);
          sr+=w*scattering[0];sg+=w*scattering[1];sb+=w*scattering[2];
        }
        const spectralPeak=Math.max(sr,sg,sb);
        if(spectralPeak>1e-8)tint.lerp(filterColor404.setRGB(sr/spectralPeak,sg/spectralPeak,sb/spectralPeak),.22*(1-darkness));
        if(scene.background instanceof THREE.Color)scene.background.multiply(tint);
        if(scene.fog instanceof THREE.Fog)scene.fog.color.multiply(tint);
        if(optical404.column.status==='MOLECULAR'&&scene.background instanceof THREE.Color)orbitalObserverHF1b?.sky.copy(scene.background);
        if(reflection&&reflection.visual01>0){
          const reflected=new THREE.Color(reflection.color.r,reflection.color.g,reflection.color.b).multiplyScalar(reflection.visual01*.04*atmosphereFrame404.skyFraction);
          if(scene.background instanceof THREE.Color)scene.background.add(reflected.clone().multiply(daySky));
          if(scene.fog instanceof THREE.Fog)scene.fog.color.add(reflected.clone().multiply(dayFog));
        }
      }
      if(reflection){
        cloudLight.r=clamp(cloudLight.r+reflection.color.r*reflection.visual01*.65);
        cloudLight.g=clamp(cloudLight.g+reflection.color.g*reflection.visual01*.65);
        cloudLight.b=clamp(cloudLight.b+reflection.color.b*reflection.visual01*.65);
      }
      if(budget4011.display>0){
        cloudLight.r=clamp(cloudLight.r+c4011.r*budget4011.display*.32);
        cloudLight.g=clamp(cloudLight.g+c4011.g*budget4011.display*.32);
        cloudLight.b=clamp(cloudLight.b+c4011.b*budget4011.display*.32);
        if(sky.hasAtmosphere){
          const scattered=new THREE.Color(c4011.r,c4011.g,c4011.b).multiplyScalar(budget4011.display*.025*atmosphereFrame404.skyFraction);
          if(scene.background instanceof THREE.Color)scene.background.add(scattered.clone().multiply(daySky));
          if(scene.fog instanceof THREE.Fog)scene.fog.color.add(scattered.clone().multiply(dayFog));
        }
      }
      if(budget4011.display>0&&scene.background instanceof THREE.Color)orbitalObserverHF1b?.sky.copy(scene.background);
      for(const c of cloudMaterials){
        // Una nube oscura sigue ocultando el fondo; la opacidad no es luz.
        c.material.color.setRGB(c.color.r*cloudLight.r,c.color.g*cloudLight.g,c.color.b*cloudLight.b);
      }
    }

    moonRenderStatesHF11R3.clear();
    skyDraws.length=0;
    camera.updateWorldMatrix(true,false);
    const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    // VISCIV.7 station has its own optical projection. Never inserted into moonList,
    // physical eclipse geometry or planetshine. No enlargement of the host globe.
    if(!megaHF5){if(megaVisualHF5)megaVisualHF5.root.visible=false;}
    else{
      if(megaVisualHF5?.id!==megaHF5.id){
        disposeMegaHF5();
        const visual=createSystemSceneColonialHubVisualVISCIV7(megaHF5.plan,megaHF5.seed);
        const root=new THREE.Group();root.name=megaHF5.label;root.add(visual.group);
        const lighting=hf9BindLunarMaterial(root,false,true),atmosphere=bindHostAtmosphereHF1(root);
        root.visible=false;scene.add(root);megaVisualHF5={id:megaHF5.id,root,visual,lighting,atmosphere};
      }
      const instance=megaVisualHF5!;
      const radius=instance.visual.dock.envelopeRadius;
      const angle=megaOpticalAngleHF5(radius,megaHF5.distancePlanetRadii,camera.fov,referenceViewportHF14);
      const projection=hf11r1HostSkyProjection(camera.near,skyDistance,angle,radius,radius,[]);
      const altitude=Math.asin(clamp(normal.dot(megaHF5.direction),-1,1));
      instance.root.visible=false;
      if(projection&&(topographicOcclusionHF15R1||altitude>-angle)){
        instance.root.position.copy(cameraPosition).addScaledVector(megaHF5.direction,projection.distance);
        instance.root.quaternion.copy(megaHF5.orientation);instance.root.scale.setScalar(projection.scale);
        const background=scene.background instanceof THREE.Color?scene.background:nightSky;
        // Presentation light only, preserving intrinsic window/berth emission.
        instance.lighting.update(hf9LunarLights(skyHostSources403(sources)),0,background);
        instance.atmosphere.update(sky.hasAtmosphere?atmosphereFrame404.density01:0,darkness,altitude,background);
        instance.root.visible=true;
        const renderRadius=radius*projection.scale;
        skyDraws.push({id:megaHF5.id,object:instance.root,distancePlanetRadii:megaHF5.distancePlanetRadii,
          direction:megaHF5.direction,visualAngle:angle,inFrame:frustum.intersectsSphere(new THREE.Sphere(instance.root.position,renderRadius)),
          renderDistance:projection.distance,renderRadius});
      }
    }
    const desiredTransits403=new Set<string>();
    // Existing compositor supplies physical body ordering and terrain depth.
    // No silhouette is made for subpixel transits or ambiguous foreground
    // stellar overlap; the physical transmission is independent of visibility.
    const transitIds403=new Set(eclipses.flatMap(e=>e?.physicalCalibrated?e.physical.occultors.filter(id=>id.startsWith('planet:')):[]));
    for(const planet of planetList){
      const id=`planet:${planet.id}`;
      if(!transitIds403.has(id)||!(planet.angularRadius>0&&planet.angularRadius<Math.PI/2))continue;
      const dir=new THREE.Vector3(planet.direction.x,planet.direction.y,planet.direction.z).normalize();
      const pixelDiameter=Math.tan(planet.angularRadius)*referenceViewportHF14*camera.zoom/Math.tan(camera.fov*Math.PI/360);
      if(pixelDiameter<1||!Number.isFinite(pixelDiameter))continue;
      const distanceEarth=planet.distanceAu/EARTH_RADIUS_AU_HF14;
      const overlaps=(i:number)=>dir.angleTo(new THREE.Vector3(sources[i]!.x,sources[i]!.y,sources[i]!.z))<planet.angularRadius+(opticalRadii[i]??0);
      if(!eclipses.some((e,i)=>e?.physical.occultors.includes(id)&&e.distance>distanceEarth&&overlaps(i)))continue;
      if(eclipses.some((e,i)=>e&&e.distance<=distanceEarth&&overlaps(i)))continue;
      const distance=Math.min(skyDistance*.7,skyDistance*.9/(1+Math.tan(planet.angularRadius)));
      const radius=distance*Math.tan(planet.angularRadius);
      if(distance<=camera.near||!(radius>0))continue;
      const position=cameraPosition.clone().addScaledVector(dir,distance);
      const inFrame=frustum.intersectsSphere(new THREE.Sphere(position,radius));
      if(!inFrame)continue;
      const elevation=Math.asin(clamp(normal.dot(dir),-1,1));
      if(!topographicOcclusionHF15R1&&!hf11r5OpticalHorizon(elevation,planet.angularRadius))continue;
      desiredTransits403.add(id);
      let sprite=transitDiscs403.get(id);
      if(!sprite){sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:sunCoreTexture,color:0x000000,
        transparent:true,alphaTest:.5,depthTest:true,depthWrite:true,fog:false,toneMapped:false,blending:THREE.NormalBlending}));
        sprite.name='Tránsito planetario '+planet.id;scene.add(sprite);transitDiscs403.set(id,sprite);}
      sprite.position.copy(position);sprite.scale.set(2*radius,2*radius,1);sprite.visible=true;
      skyDraws.push({id,distancePlanetRadii:distanceEarth/(parentRadius??1),object:sprite,direction:dir,
        visualAngle:planet.angularRadius,inFrame,renderDistance:distance,renderRadius:radius});
    }
    for(const [id,sprite] of transitDiscs403){if(desiredTransits403.has(id))continue;
      scene.remove(sprite);sprite.material.dispose();transitDiscs403.delete(id);}
    const desired=new Set(moonList.map(m=>m.id));
    for(const [id,moon] of moons){if(!desired.has(id)){moon.object.visible=false;moon.updateDetailHF3?.(0);}}
    for(const moon of moonList){
      const record=(active:boolean,inFrame:boolean,reason:string,illumination:string):void=>{
        if(moon.id==='host-planet'){
          const toBody=(m:ColsurfN1Moon)=>({id:m.id,direction:m.directionWorld,distancePlanetRadii:m.distancePlanetRadii??NaN,physicalAngle:m.angularRadiusRadians,visualAngle:m.visualAngularRadiusRadians??m.angularRadiusRadians});
          const overlaps=moonList.filter(m=>m.id!==moon.id&&colsurfN1MoonAboveHorizon(normal,m)).map(m=>{const overlap=hf11r4Overlap(toBody(moon),toBody(m));const projected=hf11r4Overlap({...toBody(moon),direction:moon.visualDirectionWorldHF6??moon.directionWorld},{...toBody(m),direction:m.visualDirectionWorldHF6??m.directionWorld});return projected?.visual?`${m.label??m.id}: ${projected.foreground===m.id?'delante':'detrás'} (${overlap?.physical?'física':'visual'})`:null;}).filter(Boolean);
          moonRenderStatesHF11R3.set(moon.id,{active,inFrame,reason,illumination,
            compositionHF11R4:overlaps.join(' · ')||'Sin discos superpuestos',
            horizonHF11R4:active?(topographicOcclusionHF15R1?'Oclusión por relieve · cobertura no medida':`Plano común fijo · ${(100*hf11r5OpticalVisibleFraction(moon.horizonHF11R3?.elevation??0,moon.visualAngularRadiusRadians??moon.angularRadiusRadians)).toFixed(1)} % del disco óptico (aprox.)`):'Sin proyección visible'});
        }
      };
      // Physical horizon is retained for science/tracking/reflection. The
      // Native terrain owns all optical contacts (HF15R2); a tangent plane
      // cannot describe depressions or ridges. Retain the old gate only
      // for callers without native terrain. Physical state is unchanged.
      const physicalVisible=colsurfN1MoonAboveHorizon(normal,moon);
      const drawDirection=moon.visualDirectionWorldHF6??moon.directionWorld;
      const opticalElevation=moon.visualDirectionWorldHF6?Math.asin(clamp(normal.dot(drawDirection.clone().normalize()),-1,1)):
        moon.horizonHF11R3?.elevation??Math.asin(clamp(normal.dot(moon.directionWorld.clone().normalize()),-1,1));
      const localHost405HF1=moon===host&&localRing405HF1;
      if(!Number.isFinite(moon.angularRadiusRadians)||moon.angularRadiusRadians<=0||!Number.isFinite(moon.directionWorld.lengthSq())||moon.directionWorld.lengthSq()<1e-12||
        (!localHost405HF1&&!topographicOcclusionHF15R1&&!physicalVisible&&!hf11r5OpticalHorizon(opticalElevation,Math.PI/2-1e-6))){
        const old=moons.get(moon.id);if(old){old.object.visible=false;old.updateDetailHF3?.(0);}
        record(false,false,Number.isFinite(opticalElevation)&&opticalElevation< -Math.PI/2+1e-6?'Ocultación física y visual por el horizonte':'Geometría no válida','No evaluada');continue;
      }
      // Frustum/depth reales de la cámara eliminan cuerpos fuera del campo.
      let instance=moons.get(moon.id);
      if(!topographicOcclusionHF15R1&&!instance&&!moon.createVisual&&!physicalVisible){
        const angle=moon.visualAngularRadiusRadians??moon.angularRadiusRadians;
        const conservativeExtent=Math.asin(Math.min(.999999,2*Math.sin(Math.min(Math.PI/2,angle))));
        if(!hf11r5OpticalHorizon(opticalElevation,conservativeExtent))continue;
      }
      if(!instance)instance=ensureMoonHF4(moon);
      const lunarLights=moon.id==='host-planet'?reflectedLights:sources.some(s=>s.dynamicDirection403)
        ?hf9LunarLights(skyHostSources403(sources),moon.centrePlanetRadiiWorld,moon.hostRadiusEarth)
        :hf9LunarLights(sources,moon.centrePlanetRadiiWorld,moon.hostRadiusEarth);
      const altitude=opticalElevation;
      const observerDirection=moon.directionWorld.clone().negate();
      const illuminated=lunarLights.some(light=>light.gain>0&&hf9PhaseFraction(observerDirection,light.direction)>1e-6);
      const illumination=lunarLights.length===0?'Sin datos de fuentes estelares':illuminated?'Iluminación directa en cara observable':'Sin iluminación directa en cara observable';
      let reason='Proyección activa';
      const background=scene.background instanceof THREE.Color?scene.background:nightSky;
      instance.lighting?.update(lunarLights,!instance.updateHostAtmosphereHF1&&sky.hasAtmosphere?hf9AtmosphericVeil(1-darkness,pressure===null?null:pressure*atmosphereFrame404.visualColumn,altitude):0,background);
      instance.updateHostAtmosphereHF1?.(sky.hasAtmosphere?atmosphereFrame404.density01:0,darkness,
        optical404.column.status==='MOLECULAR'?rayElevation404(drawDirection):altitude,background);
      if(moon.orientationWorldHF12)instance.object.quaternion.copy(moon.orientationWorldHF12);
      instance.updateOptics?.(lunarLights,camera,orbitalObserverHF1b);
      let extent=instance.coreExtentRadius??instance.nativeRadius;
      if(moon.createVisual||moon.visualAngularRadiusRadians!==undefined){
        const layers=instance.optionalSkyLayers??[];
        const projection=moon===host&&hostInstance?hostProjection:projectionHF4(moon,instance,camera.near,skyDistance);
        // Full-volume placement: no far-plane slices through blue shells or rings.
        if(!projection){instance.object.visible=false;instance.updateDetailHF3?.(0);
          record(false,false,'Error de proyección: volumen sólido fuera de límites near/far',illumination);continue;}
        if(projection.included.some((included,i)=>!included&&layers[i]?.enabled?.()!==false))reason='Proyección activa · capa secundaria degradada';
        layers.forEach((layer,i)=>{layer.object.visible=projection.included[i]===true&&layer.enabled?.()!==false;if(layer.object.visible)extent=Math.max(extent,layer.extentRadius);});
        instance.object.position.copy(cameraPosition)
          .addScaledVector(drawDirection.clone().normalize(),projection.distance);
        instance.object.scale.setScalar(projection.scale);
      }else{
        for(const layer of instance.optionalSkyLayers??[])if(layer.object.visible)extent=Math.max(extent,layer.extentRadius);
        // Keep the approved HF9 lunar presentation untouched.
        instance.object.position.copy(cameraPosition)
          .addScaledVector(drawDirection.clone().normalize(),skyDistance);
        instance.object.scale.setScalar(skyDistance*
          Math.tan(Math.min(.35,moon.angularRadiusRadians))/instance.nativeRadius);
      }
      instance.object.visible=true;
      const distance=instance.object.position.distanceTo(cameraPosition);
      const enclosing405HF1=localHost405HF1&&extent*instance.object.scale.x>=distance;
      // A ring envelope containing the eye has no forward-only angular cap.
      // The actual annular mesh, globe depth and terrain determine visibility.
      const visualExtent=enclosing405HF1?Math.PI:Math.asin(clamp(extent*instance.object.scale.x/distance,0,.999999));
      if(instance.horizon)hf11r5UpdateHorizon(instance.horizon,cameraPosition,normal);
      if(!enclosing405HF1&&!topographicOcclusionHF15R1&&!hf11r5OpticalHorizon(altitude,visualExtent)){
        instance.object.visible=false;instance.updateDetailHF3?.(0);
        record(false,false,'Envolvente visual bajo el horizonte',illumination);continue;
      }
      if(!physicalVisible)reason+=' · limbo magnificado (sin visibilidad física)';
      // The compositor orders whole projected bodies by physical distance,
      // not their artificial distance or the size of the projected globe.
      const sphere=new THREE.Sphere(instance.object.position.clone(),extent*instance.object.scale.x);
      const inFrame=enclosing405HF1||frustum.intersectsSphere(sphere);
      if(instance.updateDetailHF3){
        const coreRadius=(instance.coreExtentRadius??instance.nativeRadius)*instance.object.scale.x;
        const coreInFrame=frustum.intersectsSphere(new THREE.Sphere(instance.object.position,coreRadius));
        const pixels=coreInFrame?coreRadius/Math.max(distance,coreRadius*1.05)*referenceViewportHF14*camera.zoom/Math.tan(THREE.MathUtils.degToRad(camera.fov)/2):0;
        instance.updateDetailHF3(pixels);
      }
      const localRingObserver405HF1=localHost405HF1?ringOpticalObserver405HF2:null;
      const near405HF1=localRingObserver405HF1?hostRingNear405HF1(camera.near,skyDistance,instance.object.scale.x,localRingObserver405HF1.nearest):undefined;
      if(localHost405HF1)reason+=hostProjection?.ficheReference405HF2?' · Perspectiva anular de la ficha':' · Proyección local del sistema de anillos';
      skyDraws.push({id:moon.id,distancePlanetRadii:moon.distancePlanetRadii??Infinity,object:instance.object,
        direction:drawDirection,visualAngle:visualExtent,inFrame,renderDistance:distance,renderRadius:extent*instance.object.scale.x,near405HF1});
      if(moon.id==='host-planet')record(true,inFrame,reason,illumination);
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
    // Only actual drawn centres, with the same horizon and depth ordering.
    // Keep a small immutable-in-practice snapshot; no raycasts or GPU readbacks.
    if(centresEnabled4010){
    const centreVisible4010=(direction:THREE.Vector3,distance:number,id:string)=>{
      const d=direction.clone().normalize(),local=d.clone().applyQuaternion(inverseSiteHF16);
      if(Math.asin(clamp(local.y,-1,1))<((centresHorizon4010??activeHorizonHF15)?.elevationAt(Math.atan2(local.x,local.z))??0))return false;
      return !moonList.some(m=>m.id!==id&&(m.distancePlanetRadii??Infinity)*(m.hostRadiusEarth??Infinity)<distance&&
        d.angleTo(m.visualDirectionWorldHF6??m.directionWorld)<(m.visualAngularRadiusRadians??m.angularRadiusRadians));
    };
    skyCentres4010=[];
    for(const [index,source] of sources.entries()){
      const id=source.sourceStarId;if(!id||source.physicallyResolved===false)continue;
      const sun=solarDiscs.get(index+':'+id),direction=new THREE.Vector3(source.x,source.y,source.z).normalize();
      // Labels may locate a dark compact host even when it emits no pixels.
      // Do not turn the position marker into a light or bypass the terrain.
      const disk=compactDisks417HF3.get(index+':'+id);
      const locationOnly=compactSkyTarget417HF1(source)&&!compactSkyDisk417HF3(source)&&compactSkyOptics417HF1(source)?.drawPoint===false;
      const centreDistance=compactSkyTarget417HF1(source)?source.geometry403?.distanceAu??source.distanceAuHF14:source.distanceAuHF14;
      if((sun?.core.visible||disk?.graph.root.visible||locationOnly)&&centreVisible4010(direction,(centreDistance??Infinity)/EARTH_RADIUS_AU_HF14,id))skyCentres4010.push({id,kind:'star',direction:locationOnly?direction:opticalDirection4013(direction,index)});
    }
    for(const p of planetList){const direction=new THREE.Vector3(p.direction.x,p.direction.y,p.direction.z);if(planetPointsHF14.get(p.id)?.visible&&centreVisible4010(direction,p.distanceAu/EARTH_RADIUS_AU_HF14,p.id))skyCentres4010.push({id:p.id,kind:'planet',direction});}
    for(const draw of skyDraws){if(!draw.inFrame||!draw.object.visible)continue;
      const moon=moonList.find(m=>m.id===draw.id),mega=megaHF5?.id===draw.id;
      if(!moon&&!mega)continue;
      if(centreVisible4010(draw.direction,draw.distancePlanetRadii*(moon?.hostRadiusEarth??megaHF5?.hostRadiusEarth??Infinity),draw.id))skyCentres4010.push({id:draw.id,kind:mega?'mega':'moon',direction:draw.direction.clone()});
    }
    }else if(skyCentres4010.length)skyCentres4010=[];
    // Update no altera campos de cámara ni modifica la semilla/persistencia.
  };
  const _rotation=new THREE.Quaternion();
  return Object.freeze({update,configurePhenomena4013:setPhenomena4013,phenomenaRows4013:()=>phenomenaRows4013,hostRingObserver405HF1:()=>ringObserver405HF1,hostRingOpticalObserver405HF2:()=>ringOpticalObserver405HF2,hostOpticalAngle405HF1:(host:ColsurfN1Moon,camera:THREE.PerspectiveCamera)=>{
    if(disposed||!host.createVisual)return undefined;
    const instance=ensureMoonHF4(host);
    const projection=projectionHF4(host,instance,camera.near,colsurfN1SkyDistance(camera));
    return projection&&instance.naturalRingsHF4?hf4ProjectedSolidAngle(projection,instance.nativeRadius):undefined;
  },orbitalObserverHF1b:()=>orbitalObserverHF1b,reflectionHF11R4:()=>referenceReflectionHF4,effectiveReflectionHF4:()=>reflection,localSourcesHF11R4:()=>localSources,dayState401:()=>lastDayState401,atmosphereFrame404:()=>physicalAtmosphereFrame404HF1,
    inspectionAtmosphereFrame404HF1:()=>atmosphereFrame404,
    hostPhases405:()=>{const observer=phaseHost405?.directionWorld.clone().negate();return observer?phaseLights405.map(light=>skyHostPhase405(observer,light)):[];},
    physicalAtmosphereRay404HF1:(source:ColsurfN1Source)=>physicalAtmosphereFrame404HF1===atmosphereFrame404&&source.atmosphereRay404?
      source.atmosphereRay404:skyAtmosphereRay404(physicalAtmosphereFrame404HF1,rayElevation404(source),spectrum404(source)),directDiagnosticHF11R4:()=>directDiagnostic,eclipseDiagnosticHF14:()=>eclipseRows(),
    renderHF11R4:(renderer:THREE.WebGLRenderer,camera:THREE.Camera,localOrbitalRoots39:readonly THREE.Object3D[] = [])=>{
      const background:THREE.Object3D[]=[...(shell4013.mesh.visible?[shell4013.mesh]:[]),stars,...planetPointsHF14.values()];
      for(const sun of solarDiscs.values()){
        if(sun.canonical)background.push(...sun.canonical.objects);
        else background.push(sun.outerHalo,sun.halo,sun.glare,sun.core);
      }
      for(const disk of compactDisks417HF3.values())background.push(disk.graph.root);
      for(const dyson of dysonDiscs.values())background.push(dyson.sprite);
      // Hidden bodies remain hidden in the terrain pass. Avoid a per-body
      // pass if its enclosing sphere is outside the camera frustum.
      compositor.render(renderer,scene,camera,background,skyDraws,localOrbitalRoots39,shadowActive4011);
    },naturalNightDiagnostic4011:()=>nightRows4011(),enableSkyCentres4010:(enabled:boolean,horizon?:HF16HorizonProfile|null)=>{centresEnabled4010=enabled;centresHorizon4010=enabled?horizon:undefined;if(!enabled&&skyCentres4010.length)skyCentres4010=[];},skyCentres4010:()=>skyCentres4010,moonRenderStateHF11R3:(id:string)=>moonRenderStatesHF11R3.get(id),planetVisibleHF14:(id:string)=>planetPointsHF14.get(id)?.visible??false,dispose:()=>{
    if(disposed)return;disposed=true;
    shell4013.dispose();phenomenaContext4013=null;
    scene.remove(stars,lamp,colonyFill,colonyFill.target,orbitalNightFill,orbitalNightFill.target,orbitalNightHemi,planetshine,planetshine.target,planetshineFill);
    for(const light of naturalLights4011){scene.remove(light,light.target);light.dispose();}
    scene.remove(naturalHemi4011);naturalHemi4011.dispose();nightRows4011=()=>[];
    for(const beacon of beacons)site.remove(beacon);
    starGeometry.dispose();starMaterial.dispose();
    for(const sun of solarDiscs.values()){
      if(sun.canonical){scene.remove(...sun.canonical.objects);sun.canonical.dispose();continue;}
      scene.remove(sun.core,sun.halo,sun.outerHalo,sun.glare);
      sun.core.material.dispose();sun.halo.material.dispose();sun.outerHalo.material.dispose();sun.glare.material.dispose();
    }
    solarDiscs.clear();canonicalResourcesSURF2?.dispose();
    for(const key of compactDisks417HF3.keys())removeCompactDisk417HF4(key);
    compactSolarIds417HF4.clear();
    for(const sprite of planetPointsHF14.values()){scene.remove(sprite);sprite.material.dispose();}
    planetPointsHF14.clear();
    for(const sprite of transitDiscs403.values()){scene.remove(sprite);sprite.material.dispose();}
    transitDiscs403.clear();
    for(const key of dysonDiscs.keys())removeDyson(key);
    sunCoreTexture.dispose();sunHaloTexture.dispose();sunGlareTexture.dispose();
    for(const moon of moons.values()){
      scene.remove(moon.object);
      for(const resource of moon.resources)resource.dispose();
    }
    moons.clear();
    disposeMegaHF5();
    skyDraws.length=0;
    if(baseFog404&&scene.fog===baseFog404.fog){baseFog404.fog.near=baseFog404.near;baseFog404.fog.far=baseFog404.far;}
    continuum404.clear();
    referenceReflectionHF4=null;reflection=null;ringObserver405HF1=null;ringOpticalObserver405HF2=null;localSources=[];lastDayState401=null;orbitalObserverHF1b=undefined;eclipseRows=()=>[];
    orbitalNightFill.dispose();orbitalNightHemi.dispose();planetshine.dispose();planetshineFill.dispose();
    moonRenderStatesHF11R3.clear();
    for(const c of cloudMaterials){c.material.opacity=c.opacity;c.material.color.copy(c.color);}
    // La ficha restaura por separado cielo/bruma originales de COLSURF.4.
  }});
}
