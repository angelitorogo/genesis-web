import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {colsurf6ApplyGeography,colsurf6GeographyAtDirection} from './colsurf6-geography';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,
 baseColorHex:'#ae8467',pressurePascal:80000,temperatureKelvin:285,function:'HABITATION'};
function fixture():THREE.DataTexture{
 const w=17,h=9,mask=new Uint8Array((w-1)*h),rgba=new Uint8Array(w*h*4);
 const clouds=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   if(x<w-1)mask[y*(w-1)+x]=x<6?1:x<11?3:4;
   const o=(y*w+x)*4;rgba.set([x<6?35:190,92,64,255],o);
   clouds.set([250,252,255,x>=6&&x<11?170:0],o);
 }
 const map=new THREE.DataTexture(rgba,w,h);map.userData['genesisSolidSurfaceSourceVISSURF1']={
   width:w,height:h,surfaceClassMask:mask,cloudRgba:clouds,rgba,
 };return map;
}
describe('GENESIS COLSURF.6G · la colonia comparte atlas con su planeta orbital',()=>{
 it('sin atlas canónico nunca inventa costa, océano o nube',()=>{
   expect(colsurf6GeographyAtDirection(new THREE.DataTexture(),new THREE.Vector3(1,0,0))).toBeNull();
 });
 it('geografía y nubes dependen de la coordenada orbital',()=>{
   const map=fixture();
   // UV.x=atan2(z,-x)/(2PI); longitud -pi=U.5.
   const a=colsurf6GeographyAtDirection(map,new THREE.Vector3(1,0,0))!;
   const b=colsurf6GeographyAtDirection(map,new THREE.Vector3(-1,0,0))!;
   expect(a.source).toBe('CANONICAL_SURFACE_ATLAS');
   expect(a.surfaceClass).not.toBe(b.surfaceClass);
   expect(a.localCloudCoverageFraction01).not.toBe(b.localCloudCoverageFraction01);
 });
 it('conserva la localidad explícita y enriquece el entorno sin mutar origen',()=>{
   const geo=colsurf6GeographyAtDirection(fixture(),new THREE.Vector3(1,0,0));
   const original={...env,localityKind:'CRATER_RIM'};
   const after=colsurf6ApplyGeography(original,geo);
   expect(after).not.toBe(original);
   expect(after.localityKind).toBe('CRATER_RIM');
   expect(original.localMineralTintHexCOLSURF6).toBeUndefined();
   expect(after.localMineralTintHexCOLSURF6).toMatch(/^#[0-9a-f]{6}$/);
 });
});
