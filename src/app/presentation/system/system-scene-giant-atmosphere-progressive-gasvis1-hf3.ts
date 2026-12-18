import * as THREE from 'three';
import type {SystemSceneGiantAtmospherePresentationSnapshot} from './system-scene-giant-atmosphere-presentation';
import type {SystemSceneGiantAtmosphereTextureData} from './system-scene-giant-atmosphere-texture';
import {gasvisHighWidthHF3,gasvisNativeBytesHF3,gasvisNativeKeyHF3,validGasvisNativeHF3,type GasvisHighWidthHF3,type GasvisNativeRequestHF3} from './system-scene-giant-atmosphere-native-gasvis1-hf3';
import {runEnvironment398} from '../environment/environment-parallel-398';
import {SurfaceResourceCache398} from '../infrastructure/surface-resource-cache-398';

// A separate bounded CPU partition prevents a close gas giant from evicting
// the existing surface terrain/atlas cache. No live GPU texture is cached.
const smallDevice=typeof window!=='undefined'&&window.innerWidth<700;
const cpuCache=new SurfaceResourceCache398((smallDevice?16:32)*1024*1024,4);
export const gasvisHighCacheStatsHF3=()=>cpuCache.stats();
const stats={requested:0,completed:0,installed:0,failed:0,discarded:0};
export const gasvisHighStatsHF3=()=>({...stats,cache:cpuCache.stats()});

export type GasvisAtlasRequestHF3=(input:GasvisNativeRequestHF3,cancel:()=>boolean)=>Promise<SystemSceneGiantAtmosphereTextureData|null>;
const requestNativeHF3:GasvisAtlasRequestHF3=async(input,cancel)=>{
  const result=await runEnvironment398({kind:'gasvis',input},cancel,0);
  return result?.kind==='gasvis'?result.atlas:null;
};
type Layer={material:THREE.MeshStandardMaterial;original:THREE.Texture;texture:THREE.DataTexture};
function makeTexture(pixels:Uint8Array,width:number,original:THREE.Texture,renderer:THREE.WebGLRenderer):THREE.DataTexture {
  const map=new THREE.DataTexture(pixels,width,width/2,THREE.RGBAFormat,THREE.UnsignedByteType);
  map.name=`GENESIS GASVIS.1-HF3 ${width}`;
  map.colorSpace=original.colorSpace;map.flipY=original.flipY;
  map.wrapS=original.wrapS;map.wrapT=original.wrapT;
  map.offset.copy(original.offset);map.repeat.copy(original.repeat);map.center.copy(original.center);
  map.rotation=original.rotation;map.matrixAutoUpdate=original.matrixAutoUpdate;map.matrix.copy(original.matrix);
  map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;map.generateMipmaps=true;
  map.anisotropy=Math.max(1,Math.min(4,renderer.capabilities.getMaxAnisotropy()));
  map.needsUpdate=true;
  return map;
}
export function gasvisCanonicalSeedHF3(map:THREE.Texture|null):number|undefined {
  const seed=map?.userData['genesisGiantAtmosphereSeedVISCATM1'];
  return typeof seed==='number'&&Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff?seed:undefined;
}
export function gasvisCloudMaterialHF3(overlays:readonly THREE.Object3D[]):THREE.MeshStandardMaterial|null {
  for(const item of overlays)if(item instanceof THREE.Mesh&&item.material instanceof THREE.MeshStandardMaterial&&item.material.transparent&&item.material.map instanceof THREE.DataTexture)return item.material;
  return null;
}
/** Owns only the two new high-res maps. The caller retains its lower LODs.
 * No high generation occurs on the main thread, including on Worker failure.
 * Old maps remain visible while both new layers are staged, one upload/frame. */
export class GasvisProgressiveAtlasHF3 {
  private desired:GasvisHighWidthHF3|0=0;
  private installed:GasvisHighWidthHF3|0=0;
  private generation=0;
  private closed=false;
  private pending:SystemSceneGiantAtmosphereTextureData|null=null;
  private staged:Layer[]=[];
  private active:Layer[]=[];
  private readonly base:THREE.Texture|null;
  private readonly haze:THREE.Texture|null;
  constructor(private readonly atmosphere:SystemSceneGiantAtmospherePresentationSnapshot,private readonly seed:number,
    private readonly material:THREE.MeshStandardMaterial,private readonly cloud:THREE.MeshStandardMaterial|null,
    private readonly wake:()=>void=()=>{},
    private readonly request:GasvisAtlasRequestHF3=requestNativeHF3,
    private readonly cache:SurfaceResourceCache398=cpuCache) {
    this.base=material.map;this.haze=cloud?.map??null;
  }
  get targetWidth(){return this.desired;}
  get activeWidth(){return this.installed;}
  private clearStaged():void {for(const layer of this.staged)layer.texture.dispose();this.staged=[];this.pending=null;}
  private clearActive():void {
    for(const layer of this.active){if(layer.material.map===layer.texture){layer.material.map=layer.original;layer.material.needsUpdate=true;}layer.texture.dispose();}
    this.active=[];this.installed=0;
  }
  /** External LOD managers must dispose before replacing their own baseline. */
  dispose():void {if(this.closed)return;this.closed=true;this.generation++;this.clearStaged();this.clearActive();}
  update(projectedPixels:number,renderer:THREE.WebGLRenderer,maximumWidth=2048):void {
    if(this.closed||!this.base)return;
    const width=gasvisHighWidthHF3(projectedPixels,this.desired,Math.min(maximumWidth,renderer.capabilities.maxTextureSize));
    if(width!==this.desired){
      this.desired=width;const generation=++this.generation;this.clearStaged();
      if(width===0){this.clearActive();return;}
      if(width===this.installed)return;
      const input={seed:this.seed,atmosphere:this.atmosphere,width};
      const key=gasvisNativeKeyHF3(input);
      const hit=this.cache.get<SystemSceneGiantAtmosphereTextureData>(key);
      if(hit&&validGasvisNativeHF3(input,hit)){this.pending=hit;}
      else{
        stats.requested++;
        const cancelled=()=>this.closed||generation!==this.generation;
        void this.request(input,cancelled).then(result=>{
          if(cancelled()){stats.discarded++;return;}
          if(!result||!validGasvisNativeHF3(input,result)){stats.failed++;return;}
          this.cache.put(key,result,gasvisNativeBytesHF3(result));
          stats.completed++;this.pending=result;this.wake();
        }).catch(()=>{if(!cancelled())stats.failed++;});
      }
    }
    if(!this.pending)return;
    const result=this.pending;
    // Never override a map replaced independently by a group/scene owner.
    if(this.material.map!==(this.active[0]?.texture??this.base)||
       (this.cloud&&this.cloud.map!==(this.active.find(l=>l.material===this.cloud)?.texture??this.haze))){
      this.dispose();return;
    }
    try{
      let layer:Layer|undefined;
      if(this.staged.length===0)layer={material:this.material,original:this.base,texture:makeTexture(result.albedoRgba,result.width,this.base,renderer)};
      else if(this.staged.length===1&&this.cloud&&this.haze&&result.upperHazeRgba)
        layer={material:this.cloud,original:this.haze,texture:makeTexture(result.upperHazeRgba,result.width,this.haze,renderer)};
      if(layer){this.staged.push(layer);renderer.initTexture(layer.texture);}
      if(this.staged.length<(this.cloud&&this.haze&&result.upperHazeRgba?2:1)){this.wake();return;}
      // Atomic replacement, after both layers have passed GPU preparation.
      const old=this.active;
      for(const entry of this.staged){entry.material.map=entry.texture;entry.material.needsUpdate=true;}
      for(const entry of old)entry.texture.dispose();
      this.active=this.staged;this.staged=[];this.pending=null;this.installed=result.width as GasvisHighWidthHF3;stats.installed++;
    }catch{this.clearStaged();stats.failed++;}
  }
}

/** Preview uses the actual globe transform, including host oblateness/scale. */
const previewCentreHF3=new THREE.Vector3(),previewScaleHF3=new THREE.Vector3(),previewCameraHF3=new THREE.Vector3();
export function gasvisPreviewDiameterHF3(mesh:THREE.Mesh,camera:THREE.PerspectiveCamera,viewportHeight:number):number {
  for(let parent:THREE.Object3D|null=mesh;parent;parent=parent.parent)if(!parent.visible)return 0;
  if(!Number.isFinite(viewportHeight)||viewportHeight<=0)return 0;
  mesh.getWorldPosition(previewCentreHF3);mesh.getWorldScale(previewScaleHF3);camera.getWorldPosition(previewCameraHF3);
  const radius=Math.max(Math.abs(previewScaleHF3.x),Math.abs(previewScaleHF3.y),Math.abs(previewScaleHF3.z));
  if(!(radius>0))return 0;
  const distance=Math.max(radius*1.05,previewCentreHF3.distanceTo(previewCameraHF3));
  previewCentreHF3.project(camera);
  if(previewCentreHF3.z< -1||previewCentreHF3.z>1||Math.abs(previewCentreHF3.x)>1.35||Math.abs(previewCentreHF3.y)>1.35)return 0;
  return radius/distance*viewportHeight*camera.zoom/Math.tan(camera.fov*Math.PI/360);
}
