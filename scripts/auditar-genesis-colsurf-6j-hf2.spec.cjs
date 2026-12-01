/** GENESIS COLSURF.6J-HF2 — regresión del encuadre inicial y cielo visible. */
const fs=require('node:fs');
const assert=require('node:assert/strict');
const ts=require('typescript');
const modPath='src/app/presentation/infrastructure/colsurf6-local-clouds.ts';
const testPath='src/app/presentation/infrastructure/colsurf6j-hf2-horizon.spec.ts';
const oldTestPath='src/app/presentation/infrastructure/colsurf6j-hf1-cloud-visibility.spec.ts';
const read=(file)=>fs.readFileSync(file,'utf8');
let checks=0;
const check=(truth,description)=>{assert.ok(truth,description);checks++;};
for(const file of [modPath,testPath,oldTestPath]){
 const ast=ts.createSourceFile(file,read(file),ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);
 check(ast.parseDiagnostics.length===0,`Sintaxis TS: ${file}`);
}
const cloud=read(modPath);
check(cloud.includes('colsurf6HorizonCloudLayoutHF2'), 'Layout determinista de horizonte, no del primer fotograma');
check(cloud.includes('sprite.position.set('), 'Bancos fijados una vez a la colonia');
check(!cloud.includes('positioned=true'), 'Sin bloqueo de proyectado de primer fotograma');
check(cloud.includes('colsurf6CloudDiagnosticsHF2'), 'Diagnóstico de detección y visibilidad expuesto');
check(cloud.includes('depthWrite:false'), 'Nubes no alteran el Z-buffer');
check(!cloud.includes('Math.random('), 'Determinismo intacto');

class Vector3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}
 clone(){return new Vector3(this.x,this.y,this.z)}
 sub(v){this.x-=v.x;this.y-=v.y;this.z-=v.z;return this}
 addScaledVector(v,t){this.x+=v.x*t;this.y+=v.y*t;this.z+=v.z*t;return this}
 multiplyScalar(t){this.x*=t;this.y*=t;this.z*=t;return this}
 dot(v){return this.x*v.x+this.y*v.y+this.z*v.z}
 lengthSq(){return this.dot(this)}normalize(){return this.multiplyScalar(1/Math.sqrt(this.lengthSq()))}
}
class MeshStandardMaterial{constructor(o){Object.assign(this,o)}}
class Mesh{constructor(material){this.material=material}}
const compiled=ts.transpileModule(cloud,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const m={exports:{}};
new Function('require','module','exports',compiled)(name=>{
 if(name==='three')return {Vector3,MeshStandardMaterial,Mesh};
 throw new Error('unexpected import '+name);
},m,m.exports);
const api=m.exports;
const env={moon:false,pressurePascal:85000,atmospherePresent:true,
  cloudCoverageFraction01:.8,localCloudCoverageFraction01:.68,
  nearbyCloudCoverageFraction01:.74};
const cats=['UNDER_CLOUDS','CLOUD_ADJACENT','NEAR_CLOUDS'];
for(const c of cats){
 const plan=api.colsurf6CloudPlanHF1({...env,localCloudClassCOLSURF6JHF1:c});
 check(!!plan,`Clase ${c} produce nube`);
 const a=api.colsurf6HorizonCloudLayoutHF2(19081,plan,Math.PI*1.5);
 const b=api.colsurf6HorizonCloudLayoutHF2(19081,plan,Math.PI*1.5);
 check(JSON.stringify(a)===JSON.stringify(b),`Layout ${c} determinista`);
 check(a.length===plan.count,`Cantidad fija de bancos ${c}`);
 check(a.every(p=>p.radiusFootprints>=290&&p.radiusFootprints<=400&&p.altitudeFootprints>=26&&p.altitudeFootprints<=45),`Bancos ${c} en el cielo del horizonte`);
}
function inSkyAtAzimuth(cloud,azimuth){
 const e=.2;
 // Cámara COLVIS3 de 29.6 huellas, con mirada a la colonia y FOV 52 grados.
 const camR=29.6;
 const x=cloud.radiusFootprints*Math.cos(cloud.angleRadians);
 const z=cloud.radiusFootprints*Math.sin(cloud.angleRadians);
 const y=cloud.altitudeFootprints;
 // Marco de cámara para azimut radial: eje frontal hacia la colonia.
 const theta=azimuth;
 const ax=x*Math.sin(theta)+z*Math.cos(theta);
 const lateral=x*Math.cos(theta)-z*Math.sin(theta);
 const forward=camR-ax*Math.cos(e)-y*Math.sin(e);
 const up=y*Math.cos(e)-ax*Math.sin(e);
 if(forward<=0)return false;
 const yNdc=(up/forward)/Math.tan(52*Math.PI/360);
 const xNdc=(lateral/forward)/(1.6*Math.tan(52*Math.PI/360));
 return Math.abs(xNdc)<1&&yNdc>0&&yNdc<1;
}
const dense=api.colsurf6HorizonCloudLayoutHF2(19081,api.colsurf6CloudPlanHF1({...env,
 localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS'}),0);
check(dense.filter(c=>inSkyAtAzimuth(c,0)).length>0,'Banco cubierto visible en azimut inicial');
check(dense.filter(c=>inSkyAtAzimuth(c,Math.PI)).length>0,'Banco cubierto visible en azimut contrario');
const adjacent=api.colsurf6HorizonCloudLayoutHF2(19081,api.colsurf6CloudPlanHF1({...env,
 localCloudClassCOLSURF6JHF1:'NEAR_CLOUDS'}),Math.PI*1.5);
check(adjacent.filter(c=>inSkyAtAzimuth(c,0)).length>0,'Nube próxima en horizonte desde la dirección correspondiente');
check(api.colsurf6CloudPlanHF1({...env,localCloudClassCOLSURF6JHF1:'CLEAR'})===null,'Cielo limpio sin nubes locales');
check(api.colsurf6CloudPlanHF1({...env,atmospherePresent:false,localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS'})===null,'No hay nube en planeta sin atmósfera');
check(api.colsurf6CloudPlanHF1({...env,moon:true,atmospherePresent:false,localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS'})===null,'No genera nubes sin atmósfera');
check(api.colsurf6CloudPlanHF1({...env,pressurePascal:2400,atmospherePresent:undefined,
 localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS'})!==null,'Capa orbital de nubes observada no desaparece por presión de 2,4 kPa');
console.log(`GENESIS COLSURF.6J-HF2: ${checks}/${checks} verificaciones estáticas y geométricas correctas.`);
console.log('Pendiente: Angular / Vitest con Three.js y validación visual WebGL.');
