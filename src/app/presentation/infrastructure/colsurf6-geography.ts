/** GENESIS COLSURF.6G — geografía colonial leída del atlas ORBITAL canónico.
 * Solo visualización: no modifica ciencia, semilla, persistencia ni posiciones.
 * El atlas de 25.3 ya distingue agua, hielo, tierra y desierto, además de nubes.
 */
import * as THREE from 'three';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
import {surfaceHydrologyAt39,type SurfaceHydrologyLocation39} from './surface-hydrology-39';
import {surfaceClassAtlases399,surfaceAtlasStride39} from './surface-global-geology-39';

export interface Colsurf6Geography {
  readonly source:'CANONICAL_SURFACE_ATLAS';
  readonly surfaceClass:'LIQUID'|'ICE'|'LAND'|'DESERT';
  readonly shoreProximity01:number;
  readonly hydrology39?:SurfaceHydrologyLocation39;
  readonly localCloudCoverageFraction01:number|null;
  readonly mineralTintHex:string;
  readonly latitudeRadians:number;
  readonly longitudeRadians:number;
}

const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
interface SurfaceAtlas {readonly width:number;readonly height:number;
  readonly surfaceClassMask:Uint8Array|null;readonly cloudRgba:Uint8Array|null;
  readonly rgba:Uint8Array;}
function atlasOf(map:THREE.Texture|null|undefined):SurfaceAtlas|null{
  const raw=map?.userData?.['genesisSolidSurfaceSourceVISSURF1'];
  if(!raw||typeof raw!=='object')return null;
  const a=raw as Partial<SurfaceAtlas>;
  if(!Number.isInteger(a.width)||!Number.isInteger(a.height)||!a.width||!a.height||
     a.width<2||a.height<2||!(a.surfaceClassMask instanceof Uint8Array)||
     !(a.rgba instanceof Uint8Array)||surfaceAtlasStride39(a.width,a.height,a.surfaceClassMask.length)===null||
     a.rgba.length<a.width*a.height*4)return null;
  return a as SurfaceAtlas;
}
const toHex=(r:number,g:number,b:number)=>'#'+[r,g,b].map(n=>
  Math.max(0,Math.min(255,n)).toString(16).padStart(2,'0')).join('');
/** Los ejes UV son los mismos de SphereGeometry y del compositor 25.3:
 * phi = atan2(z,-x); UV.v sur=0, norte=1.
 */
export function colsurf6GeographyAtDirection(
 map:THREE.Texture|null|undefined,bodyLocalDirection:THREE.Vector3,
):Colsurf6Geography|null{
  const atlas=atlasOf(map);
  if(!atlas||bodyLocalDirection.lengthSq()<1e-12)return null;
  const dir=bodyLocalDirection.clone().normalize();
  const latitude=Math.asin(clamp(dir.y,-1,1));
  const longitude=Math.atan2(dir.z,-dir.x);
  const u=((longitude/(2*Math.PI))%1+1)%1;
  const geometricV=.5+latitude/Math.PI;
  const v=clamp(map?.flipY?1-geometricV:geometricV,0,.999999);
  const width=atlas.width-1,height=atlas.height;
  const x=Math.min(width-1,Math.floor(u*width));
  const y=Math.min(height-1,Math.floor(v*height));
  const classes=surfaceClassAtlases399(map).displayed!;
  const classWidth=classes.width-1,classHeight=classes.height;
  const cx=Math.min(classWidth-1,Math.floor(u*classWidth)),cy=Math.min(classHeight-1,Math.floor(v*classHeight));
  const stride=surfaceAtlasStride39(classes.width,classHeight,classes.surfaceClassMask.length)!;
  const index=(row:number,col:number)=>row*stride+((col%classWidth)+classWidth)%classWidth;
  const kind=classes.surfaceClassMask[index(cy,cx)]!;
  if(kind<1||kind>6)return null; // 5=vegetated land, 6=volcanic land; both are solid.
  // Es un indicador de proximidad a la costa orbital, no una distancia física.
  let opposite=0,total=0;
  for(let dy=-4;dy<=4;dy+=2){
    const yy=cy+Math.round(dy*classHeight/height);if(yy<0||yy>=classHeight)continue;
    for(let dx=-4;dx<=4;dx+=2){
      if(!dx&&!dy)continue;
      const neighbor=classes.surfaceClassMask[index(yy,cx+Math.round(dx*classWidth/width))]!;
      opposite+=Number((kind===1)!==(neighbor===1));total++;
    }
  }
  const offset=(y*atlas.width+x)*4;
  const cloud=atlas.cloudRgba;
  // Muestreo espacial de la región colonial; un único texel puede caer entre
  // dos nubes y declarar erróneamente un cielo despejado. No se inventa
  // cobertura: todas las contribuciones proceden del atlas orbital real.
  let cloudOpacity:number|null=null;
  if(cloud&&cloud.length>=atlas.width*atlas.height*4){
    let weighted=0,totalWeight=0;
    for(let dy=-4;dy<=4;dy+=2){
      const yy=Math.max(0,Math.min(height-1,y+dy));
      for(let dx=-4;dx<=4;dx+=2){
        const xx=((x+dx)%width+width)%width;
        const dist=Math.hypot(dx,dy);
        const weight=1/(1+dist*.28);
        weighted+=cloud[(yy*atlas.width+xx)*4+3]!*weight;
        totalWeight+=weight;
      }
    }
    cloudOpacity=clamp((weighted/totalWeight)/222);
  }
  const surfaceClass=kind===1?'LIQUID':kind===2?'ICE':kind===4?'DESERT':'LAND';
  return Object.freeze({
    source:'CANONICAL_SURFACE_ATLAS',surfaceClass,
    hydrology39:surfaceHydrologyAt39({width:classes.width,height:classHeight,mask:classes.surfaceClassMask},cx/classWidth,(cy+.5)/classHeight),
    shoreProximity01:total>0?clamp(opposite/total):0,
    localCloudCoverageFraction01:cloudOpacity,
    mineralTintHex:toHex(atlas.rgba[offset]!,atlas.rgba[offset+1]!,atlas.rgba[offset+2]!),
    latitudeRadians:latitude,longitudeRadians:longitude,
  });
}

export function colsurf6ApplyGeography(
 environment:Colsurf3Environment,geography:Colsurf6Geography|null,
):Colsurf3Environment{
  if(!geography)return environment;
  const coast=geography.shoreProximity01;
  const definedKind=environment.localityKind||environment.localityDescriptor;
  return Object.freeze({...environment,
    // Explicitly declared locality always wins over atlas-derived hints.
    localityKind:definedKind?environment.localityKind:coast>.10?'COAST':environment.localityKind,
    coastProximity01:environment.coastProximity01??coast,
    waterPresence01:environment.waterPresence01??(geography.surfaceClass==='LIQUID'?1:coast),
    cloudCoverageFraction01:geography.localCloudCoverageFraction01??environment.cloudCoverageFraction01,
    localGeographyClassCOLSURF6:geography.surfaceClass,
    localMineralTintHexCOLSURF6:geography.mineralTintHex,
  });
}
