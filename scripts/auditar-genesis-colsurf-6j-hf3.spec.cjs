/** COLSURF.6J-HF3 — contrato de no-falsos-positivos con nube lejana. */
const fs=require('node:fs');
const assert=require('node:assert/strict');
const ts=require('typescript');
const cloudPath='src/app/presentation/infrastructure/colsurf6-local-clouds.ts';
const specPath='src/app/presentation/infrastructure/colsurf6j-hf3-proximity.spec.ts';
const previewPath='src/app/presentation/scientific-body-preview/scientific-body-preview.ts';
let tests=0;
const check=(value,label)=>{assert.ok(value,label);tests++};
const source=fs.readFileSync(cloudPath,'utf8');
for(const path of [cloudPath,specPath,previewPath]){
 const content=fs.readFileSync(path,'utf8');
 const result=ts.createSourceFile(path,content,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);
 check(result.parseDiagnostics.length===0,`Sintaxis TS de ${path}`);
}
check(source.includes('maximumNearbyRadians=.30'),'El radio próximo está acotado');
check(source.includes('if(radius>maximumNearbyRadians)continue'),'El anillo exterior solo es diagnóstico');
check(source.includes('const coherentNearby=nearbyHits>=2'),'Se exige coherencia espacial mínima');
check(source.includes('if(category===\'CLEAR\')return null'),'La nube lejana no crea bancos');
check(!source.includes("return Object.freeze({category:'NEAR_CLOUDS',count:6,strength:declared*.70})"),'No existe retorno global inventado');
check(source.includes('colsurf6HorizonCloudLayoutHF2'),'Las nubes visibles conservan el layout HF2');
check(source.includes('cloudBearingRadiansCOLSURF6JHF1'),'Conserva la dirección geográfica');
check(!source.includes('Math.random('),'Determinismo');

class Vector3 {
 constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}
 clone(){return new Vector3(this.x,this.y,this.z)}
 sub(b){this.x-=b.x;this.y-=b.y;this.z-=b.z;return this}
 addScaledVector(b,s){this.x+=b.x*s;this.y+=b.y*s;this.z+=b.z*s;return this}
 multiplyScalar(s){this.x*=s;this.y*=s;this.z*=s;return this}
 dot(b){return this.x*b.x+this.y*b.y+this.z*b.z}
 lengthSq(){return this.dot(this)}
 normalize(){return this.multiplyScalar(1/Math.sqrt(this.lengthSq()))}
}
class MeshStandardMaterial{constructor(args){Object.assign(this,args)}}
class Mesh{constructor(material){this.material=material}
 updateWorldMatrix(){}worldToLocal(p){return p.clone()}}
class Site{updateWorldMatrix(){}getWorldPosition(v){v.x=0;v.y=0;v.z=1;return v}
 localToWorld(v){return new Vector3(v.x,-v.z,1+v.y)}}
const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const mod={exports:{}};
new Function('module','exports','require',compiled)(mod,mod.exports,(name)=>{
 if(name==='three')return {Vector3,MeshStandardMaterial,Mesh};
 throw Error(`Dependencia no disponible ${name}`);
});
const api=mod.exports;
const climate={moon:false,pressurePascal:92000,atmospherePresent:true,cloudCoverageFraction01:.98};
const sample=(u,spread)=>{
 const w=128,h=64,data=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const d=Math.min(Math.abs((x+.5)/w-u),1-Math.abs((x+.5)/w-u));
  const n=Math.hypot(d/spread,Math.abs((y+.5)/h-.5)/.14);
  data[(y*w+x)*4+3]=Math.round(Math.max(0,1-n*n)*255);
 }
 const texture={image:{data,width:w,height:h},flipY:true};
 return api.colsurf6LocalCloudContextFromOverlays(new Site(),
  [new Mesh(new MeshStandardMaterial({map:texture,transparent:true}))]);
};
const over=sample(.25,.12),adjacent=sample(.28,.02),near=sample(.295,.02),far=sample(.315,.016),otherSide=sample(.62,.04);
check(over.localCloudClassCOLSURF6JHF1==='UNDER_CLOUDS','Cobertura sobre la colonia');
check(adjacent.localCloudClassCOLSURF6JHF1==='CLOUD_ADJACENT','Nube adyacente');
check(near.localCloudClassCOLSURF6JHF1==='NEAR_CLOUDS','Nube cercana');
check(far.localCloudClassCOLSURF6JHF1==='CLEAR','Nube regional distante DESCARTADA');
check(otherSide.localCloudClassCOLSURF6JHF1==='CLEAR','Nube en otro hemisferio descartada');
check(api.colsurf6CloudPlanHF1({...climate,...over})?.count===16,'Mantiene nubes sobre la colonia');
check(api.colsurf6CloudPlanHF1({...climate,...near})?.count===8,'Mantiene nubes realmente próximas');
check(api.colsurf6CloudPlanHF1({...climate,...far})===null,'Sin bancos si está lejos');
check(api.colsurf6CloudPlanHF1({...climate,...otherSide})===null,'Sin bancos si está al otro lado');
check(api.colsurf6CloudPlanHF1(climate)===null,'Cobertura global sin máscara NO produce nubes');
check(api.colsurf6CloudPlanHF1({...climate,...near,moon:true,atmospherePresent:false})===null,'Lunas sin atmósfera excluidas');
check(api.colsurf6CloudPlanHF1({...climate,...near,atmospherePresent:false})===null,'Sin atmósfera excluido');
const plan=api.colsurf6CloudPlanHF1({...climate,...near});
const a=api.colsurf6HorizonCloudLayoutHF2(11023,plan,near.cloudBearingRadiansCOLSURF6JHF1);
const b=api.colsurf6HorizonCloudLayoutHF2(11023,plan,near.cloudBearingRadiansCOLSURF6JHF1);
check(JSON.stringify(a)===JSON.stringify(b),'Layout HF2 sigue siendo determinista');
console.log(`GENESIS COLSURF.6J-HF3: ${tests}/${tests} comprobaciones correctas.`);
console.log('Angular/Vitest/WebGL no ejecutados en este entorno sin node_modules.');
