import * as THREE from 'three';
import {buildSystemSceneGiantAtmospherePresentationV1} from './system-scene-giant-atmosphere-presentation';
import {buildGasvisNativeAtlasHF3,gasvisHighWidthHF3,gasvisNativeKeyHF3,validGasvisNativeHF3,type GasvisNativeRequestHF3} from './system-scene-giant-atmosphere-native-gasvis1-hf3';
import {GasvisProgressiveAtlasHF3,type GasvisAtlasRequestHF3} from './system-scene-giant-atmosphere-progressive-gasvis1-hf3';
import {gasvisSeedForFamilyHF2,gasvisMeasureHF2,gasvisEqualBytesHF2,gasvisSeamHF2} from './system-scene-giant-atmosphere-gasvis1-hf2.test-support';
import {buildSystemSceneGiantAtmosphereTextureV1,type SystemSceneGiantAtmosphereTextureData} from './system-scene-giant-atmosphere-texture';
import {SurfaceResourceCache398} from '../infrastructure/surface-resource-cache-398';
const atmosphere=buildSystemSceneGiantAtmospherePresentationV1({planetType:'GAS_GIANT',massEarth:220,radiusEarth:10.2,densityGramsPerCubicCentimeter:1.2,envelopeMassFraction01:.65,iceBearingFractionOfSolids01:.65,rotationPeriodHours:12,equilibriumTemperatureKelvin:120,referenceBondAlbedo01:.42,retainedMeanMolarMassGramsPerMole:2.4,retainedGasComposition:[{gas:'HYDROGEN',moleFraction01:.76},{gas:'HELIUM',moleFraction01:.18},{gas:'METHANE',moleFraction01:.06}]})!;
function fixture(){
  const original=new THREE.DataTexture(new Uint8Array(8),2,1);original.colorSpace=THREE.SRGBColorSpace;original.flipY=true;
  const originalCloud=new THREE.DataTexture(new Uint8Array(8),2,1);
  const material=new THREE.MeshStandardMaterial({map:original}),cloud=new THREE.MeshStandardMaterial({map:originalCloud,transparent:true});
  const uploads:THREE.Texture[]=[];
  const renderer={capabilities:{maxTextureSize:4096,getMaxAnisotropy:()=>8},initTexture:(tex:THREE.Texture)=>uploads.push(tex)} as unknown as THREE.WebGLRenderer;
  type Job={input:GasvisNativeRequestHF3;cancel:()=>boolean;resolve:(atlas:SystemSceneGiantAtmosphereTextureData|null)=>void};
  const jobs:Job[]=[];
  const request:GasvisAtlasRequestHF3=(input,cancel)=>new Promise(resolve=>jobs.push({input,cancel,resolve}));
  const cache=new SurfaceResourceCache398(32*1024*1024,4);
  const atlas=new GasvisProgressiveAtlasHF3(atmosphere,17,material,cloud,()=>{},request,cache);
  return {atlas,renderer,jobs,uploads,original,originalCloud,material,cloud,cache};
}
function synthetic(input:GasvisNativeRequestHF3):SystemSceneGiantAtmosphereTextureData{
  const bytes=input.width*input.width*2;
  return {version:1,seedUint32:input.seed,width:input.width,height:input.width/2,albedoRgba:new Uint8Array(bytes),upperHazeRgba:atmosphere.presentationUpperHaze01>.06?new Uint8Array(bytes):null};
}
describe('GENESIS GASVIS.1-HF3 — atlas nativos y sustitución progresiva',()=>{
  it('conserva 256/512 y elige alta resolución con histéresis y capacidad GPU',()=>{
    expect(gasvisHighWidthHF3(379,0)).toBe(0);expect(gasvisHighWidthHF3(380,0)).toBe(1024);
    expect(gasvisHighWidthHF3(300,1024)).toBe(1024);expect(gasvisHighWidthHF3(269,1024)).toBe(0);
    expect(gasvisHighWidthHF3(800,1024)).toBe(2048);expect(gasvisHighWidthHF3(700,2048)).toBe(2048);
    expect(gasvisHighWidthHF3(639,2048)).toBe(1024);expect(gasvisHighWidthHF3(950,0,1024)).toBe(1024);
    expect(gasvisHighWidthHF3(950,0,512)).toBe(0);
  });
  it('muestrea la estructura continua a 2048 sin cambiar la paleta ni inventar manchas en lisos',()=>{
    const seed=gasvisSeedForFamilyHF2(atmosphere,'SMOOTH');
    const input={seed,atmosphere,width:2048 as const};
    const a=buildGasvisNativeAtlasHF3(input),b=buildGasvisNativeAtlasHF3(input);
    expect(validGasvisNativeHF3(input,a)).toBe(true);expect(gasvisEqualBytesHF2(a.albedoRgba,b.albedoRgba)).toBe(true);
    expect(gasvisEqualBytesHF2(a.upperHazeRgba,b.upperHazeRgba)).toBe(true);expect(gasvisSeamHF2(a.albedoRgba,2048)).toBe(true);
    const m=gasvisMeasureHF2(a.albedoRgba,2048);expect(m.longitudinal).toBeLessThan(.01);expect(m.edges).toBe(0);
    expect(gasvisNativeKeyHF3({...input,width:1024})).not.toBe(gasvisNativeKeyHF3(input));
    const base=buildSystemSceneGiantAtmosphereTextureV1({systemIdentity:'qa',planetId:'p',atmosphere,visualSeedUint32:seed});
    expect(base.width).toBe(256);expect(Math.abs(gasvisMeasureHF2(base.albedoRgba,256).zonal-m.zonal)).toBeLessThan(2);
  });
  it('conserva ambos mapas originales hasta que se han preparado las dos capas, y reutiliza CPU',async()=>{
    const f=fixture();
    f.atlas.update(500,f.renderer);f.atlas.update(500,f.renderer);expect(f.jobs.length).toBe(1);
    expect(f.material.map).toBe(f.original);expect(f.cloud.map).toBe(f.originalCloud);
    f.jobs[0]!.resolve(synthetic(f.jobs[0]!.input));await Promise.resolve();
    f.atlas.update(500,f.renderer);expect(f.uploads.length).toBe(1);expect(f.material.map).toBe(f.original);
    f.atlas.update(500,f.renderer);expect(f.uploads.length).toBe(2);expect(f.atlas.activeWidth).toBe(1024);
    expect(f.material.map).toBe(f.uploads[0]);expect(f.cloud.map).toBe(f.uploads[1]);
    expect(f.material.map!.anisotropy).toBe(4);expect(f.material.map!.colorSpace).toBe(f.original.colorSpace);
    let released=0;f.uploads.forEach(t=>t.addEventListener('dispose',()=>released++));
    f.atlas.update(200,f.renderer);expect(f.material.map).toBe(f.original);expect(f.cloud.map).toBe(f.originalCloud);expect(released).toBe(2);
    f.atlas.update(500,f.renderer);f.atlas.update(500,f.renderer);expect(f.jobs.length).toBe(1);expect(f.atlas.activeWidth).toBe(1024);
    f.atlas.dispose();expect(f.material.map).toBe(f.original);expect(f.cache.stats().entries).toBe(1);
  });
  it('descarta trabajos obsoletos y evita tocar mapas de un propietario posterior',async()=>{
    const f=fixture();f.atlas.update(500,f.renderer);f.atlas.update(900,f.renderer);
    expect(f.jobs.length).toBe(2);expect(f.jobs[0]!.cancel()).toBe(true);
    f.jobs[0]!.resolve(synthetic(f.jobs[0]!.input));await Promise.resolve();f.atlas.update(900,f.renderer);expect(f.uploads.length).toBe(0);
    f.atlas.dispose();expect(f.jobs[1]!.cancel()).toBe(true);const external=new THREE.Texture();f.material.map=external;
    f.jobs[1]!.resolve(synthetic(f.jobs[1]!.input));await Promise.resolve();f.atlas.update(900,f.renderer);expect(f.material.map).toBe(external);expect(f.uploads.length).toBe(0);
  });
  it('si el Worker o la preparación GPU fallan mantiene la representación ya válida',async()=>{
    const f=fixture();f.atlas.update(500,f.renderer);f.jobs[0]!.resolve(null);await Promise.resolve();
    f.atlas.update(500,f.renderer);expect(f.material.map).toBe(f.original);expect(f.jobs.length).toBe(1);
    f.atlas.update(100,f.renderer);f.atlas.update(500,f.renderer);f.jobs[1]!.resolve(synthetic(f.jobs[1]!.input));await Promise.resolve();
    f.renderer.initTexture=()=>{throw new Error('GPU unavailable');};f.atlas.update(500,f.renderer);
    expect(f.material.map).toBe(f.original);expect(f.cloud.map).toBe(f.originalCloud);expect(f.atlas.activeWidth).toBe(0);f.atlas.dispose();
  });
});
