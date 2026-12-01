/** GENESIS COLSURF.6J-HF1 — auditoría aislada sin node_modules de Three. */
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const ts=require('typescript');
const modPath='src/app/presentation/infrastructure/colsurf6-local-clouds.ts';
const geologyPath='src/app/presentation/infrastructure/colsurf3-colonial-geology.ts';
const testPath='src/app/presentation/infrastructure/colsurf6j-hf1-cloud-visibility.spec.ts';
const previewPath='src/app/presentation/scientific-body-preview/scientific-body-preview.ts';
let checks=0;
const check=(v,description)=>{assert.ok(v,description);checks++};
for(const rel of [modPath,geologyPath,testPath,previewPath]){
  const src=fs.readFileSync(rel,'utf8');
  const parsed=ts.createSourceFile(rel,src,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);
  check(parsed.parseDiagnostics.length===0,`Sintaxis TypeScript: ${rel}`);
}
const geo=fs.readFileSync(geologyPath,'utf8');
const cloud=fs.readFileSync(modPath,'utf8');
const preview=fs.readFileSync(previewPath,'utf8');
check(geo.includes('localCloudClassCOLSURF6JHF1'), 'Contrato de nubosidad regional');
check(preview.includes('colsurf6LocalCloudContextFromOverlays(colony.site,entry.planetaryOverlays)'), 'Muestra el atlas de la ficha orbital');
check(cloud.includes('camera.updateWorldMatrix(true,false)'), 'Diagnóstico de visibilidad según la proyección vigente');
check(cloud.includes('colsurf6HorizonCloudLayoutHF2'), 'Los bancos están fijos a un anillo planetario determinista');
check(cloud.includes('new THREE.SpriteMaterial'), 'Nubes suaves sin anillos geométricos');
check(cloud.includes('depthWrite:false'), 'Nubes no alteran el Z-buffer del terreno');
check(cloud.includes('if(environment.atmospherePresent===false)return null'), 'No hay nubes sin aire');
check(!cloud.includes('Math.random('), 'Determinismo sin Math.random');
check(cloud.includes('regionSum+=a'), 'Muestreo regional además del punto exacto');
check(cloud.includes('maximumNearbyRadians=.30'), 'Vecindad regional corregida a 0,30 rad');

// Ejecutar el código real de clasificación con un sustituto geométrico mínimo
// de Vector3/Object3D, sin instalar Three.js. No es un test WebGL.
class Vector3 {
  constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}
  clone(){return new Vector3(this.x,this.y,this.z)}
  sub(b){this.x-=b.x;this.y-=b.y;this.z-=b.z;return this}
  addScaledVector(b,s){this.x+=b.x*s;this.y+=b.y*s;this.z+=b.z*s;return this}
  multiplyScalar(s){this.x*=s;this.y*=s;this.z*=s;return this}
  dot(b){return this.x*b.x+this.y*b.y+this.z*b.z}
  lengthSq(){return this.dot(this)}
  normalize(){return this.multiplyScalar(1/Math.sqrt(this.lengthSq()))}
}
class MeshStandardMaterial {constructor(args){Object.assign(this,args)}}
class Mesh {constructor(material,texture){this.material=material;this.position=new Vector3(0,0,0);this.texture=texture}
 updateWorldMatrix(){}worldToLocal(v){return v.clone()}}
class Site {updateWorldMatrix(){}getWorldPosition(v){v.x=0;v.y=0;v.z=1;return v}
 localToWorld(v){return new Vector3(v.x,-v.z,1+v.y)}}
const code=ts.transpileModule(cloud, {compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const m={exports:{}};
const fakeThree={Vector3,Mesh,MeshStandardMaterial};
new Function('require','module','exports',code)((name)=>{
  if(name==='three')return fakeThree;
  throw Error(`Requiere módulo inesperado ${name}`);
},m,m.exports);
const lib=m.exports;
function fixture(centerU,radiusU){
  const w=128,h=64,data=new Uint8Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=(x+.5)/w,v=(y+.5)/h;
    const du=Math.min(Math.abs(u-centerU),1-Math.abs(u-centerU));
    const d=Math.hypot(du/radiusU,Math.abs(v-.5)/.14);
    data[(y*w+x)*4+3]=Math.round(Math.max(0,1-d*d)*255);
  }
  const texture={image:{data,width:w,height:h},flipY:true};
  return lib.colsurf6LocalCloudContextFromOverlays(new Site(),
    [new Mesh(new MeshStandardMaterial({transparent:true,map:texture}))]);
}
const above=fixture(.25,.12),near=fixture(.295,.020),far=fixture(.62,.04),regionalFar=fixture(.315,.016);
check(above.localCloudClassCOLSURF6JHF1==='UNDER_CLOUDS','Nube encima => UNDER_CLOUDS');
check(near.localCloudClassCOLSURF6JHF1==='NEAR_CLOUDS',`Nube realmente próxima => NEAR_CLOUDS (${near.localCloudClassCOLSURF6JHF1})`);
check(regionalFar.localCloudClassCOLSURF6JHF1==='CLEAR','Nube a 0,41 rad ya no se considera próxima');
check(far.localCloudClassCOLSURF6JHF1==='CLEAR','Nube lejana => CLEAR');
const atmosphere={moon:false,atmospherePresent:true,pressurePascal:100000,cloudCoverageFraction01:1};
check(lib.colsurf6CloudPlanHF1({...atmosphere,...near})?.count===8,'Nubes regionales activan bancos de horizonte');
check(lib.colsurf6CloudPlanHF1({...atmosphere,...far})===null,'Nubes lejanas no se muestran pese a cobertura global');
check(lib.colsurf6CloudPlanHF1({...atmosphere,...regionalFar})===null,'Nube regional lejana tampoco crea nubes de horizonte');
check(lib.colsurf6CloudPlanHF1(atmosphere)===null,'Sin máscara local la cobertura global no genera bancos falsos');
check(lib.colsurf6CloudPlanHF1({...atmosphere,...above})?.count===16,'Nubes sobre la colonia activan banco denso');
check(lib.colsurf6CloudPlanHF1({...atmosphere,...near,atmospherePresent:false})===null,'Sin atmósfera no hay nubes');
check(lib.colsurf6CloudPlanHF1({...atmosphere,...near,moon:true,atmospherePresent:false})===null,'Lunas sin atmósfera excluidas');
console.log(`GENESIS COLSURF.6J-HF1: ${checks}/${checks} auditorías y clasificaciones geográficas correctas.`);
console.log('Pendientes: Vitest con Three.js, Angular, WebGL visual y E2E en el repositorio con node_modules.');
