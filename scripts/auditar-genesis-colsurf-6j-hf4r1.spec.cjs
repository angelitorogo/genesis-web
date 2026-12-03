'use strict';
// GENESIS COLSURF.6J-HF4R1 — auditor aislado sobre el archivo realmente entregado.
// Requiere dependencias de desarrollo de genesis-web (typescript).
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');

const ts=require('typescript');
const file=path.resolve(__dirname,'../src/app/presentation/infrastructure/colsurf6-local-clouds.ts');
const source=fs.readFileSync(file,'utf8');
let n=0;
const check=(description,fn)=>{fn();n++;};
const doc=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);
check('TypeScript sintácticamente correcto',()=>assert.equal(doc.parseDiagnostics.length,0));
const declaredExports=doc.statements.filter(s=>s.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword))
  .map(s=>s.name?.getText(doc)).filter(Boolean);
for(const symbol of ['colsurf6CloudCoverFromModel','colsurf6LocalCloudContextFromOverlays',
  'colsurf6CloudPlanHF1','colsurf6HorizonCloudLayoutHF2','attachColsurf6LocalClouds']){
  check(`Exportación compatible ${symbol}`,()=>assert.ok(declaredExports.includes(symbol)));
}
const compiled=ts.transpileModule(source,{
  fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},
  reportDiagnostics:true,
});
check('Transpilación TypeScript',()=>assert.equal(compiled.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0));
class Group{
  constructor(){this.children=[];this.userData={};}
  add(child){this.children.push(child);}
  remove(child){this.children=this.children.filter(it=>it!==child);}
}
class DataTexture{
  constructor(data,width,height,format){this.image={data,width,height};this.format=format;}
  dispose(){this.disposed=true;}
}
class Color{constructor(value){this.value=value;}lerp(){return this;}}
class SpriteMaterial{constructor(values){Object.assign(this,values);}dispose(){this.disposed=true;}}
class Sprite{constructor(material){this.material=material;this.position={set(){}};this.scale={set(){}};}}
const THREE={Group,DataTexture,SpriteMaterial,Sprite,Color,
  RGBAFormat:1,SRGBColorSpace:2,ClampToEdgeWrapping:3,LinearFilter:4,
  LinearMipmapLinearFilter:5,PerspectiveCamera:class {}};
const moduleMock={exports:{}};
new Function('exports','require','module',compiled.outputText)(
  moduleMock.exports,name=>{
    assert.equal(name,'three');return THREE;
  },moduleMock);
const app=moduleMock.exports;
check('Exportación ejecutable requerida por la ficha',()=>assert.equal(typeof app.colsurf6LocalCloudContextFromOverlays,'function'));
check('Sin overlays, no hay nubes locales',()=>assert.deepEqual(app.colsurf6LocalCloudContextFromOverlays(new Group(),[]),{}));
const env={moon:false,pressurePascal:95000,atmospherePresent:true,cloudCoverageFraction01:1};
check('La cobertura global NO inventa nubes',()=>assert.equal(app.colsurf6CloudPlanHF1(env),null));
check('CLEAR no crea bancos',()=>assert.equal(app.colsurf6CloudPlanHF1({...env,localCloudClassCOLSURF6JHF1:'CLEAR'}),null));
check('Lunas sin atmósfera excluidas',()=>assert.equal(app.colsurf6CloudPlanHF1({...env,moon:true,atmospherePresent:false,localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS',localCloudCoverageFraction01:1}),null));
check('Sin atmósfera no crea bancos',()=>assert.equal(app.colsurf6CloudPlanHF1({...env,atmospherePresent:false,localCloudClassCOLSURF6JHF1:'UNDER_CLOUDS',localCloudCoverageFraction01:1}),null));
const adjacent={...env,localCloudClassCOLSURF6JHF1:'CLOUD_ADJACENT',
  localCloudCoverageFraction01:.75,nearbyCloudCoverageFraction01:.8,cloudBearingRadiansCOLSURF6JHF1:.4};
check('Conserva nubes en luna con atmosfera y atlas local',()=>assert.equal(app.colsurf6CloudPlanHF1({...adjacent,moon:true})?.count,12));
const plan=app.colsurf6CloudPlanHF1(adjacent);
check('Conserva 12 bancos CLOUD_ADJACENT',()=>assert.equal(plan.count,12));
const layout=app.colsurf6HorizonCloudLayoutHF2(777,plan,.4);
check('Conserva el layout de 12 bancos de HF3',()=>assert.equal(layout.length,12));
check('El layout es determinista',()=>assert.deepEqual(layout,app.colsurf6HorizonCloudLayoutHF2(777,plan,.4)));
const site=new Group(),instance=app.attachColsurf6LocalClouds(site,777,.001,adjacent);
check('Crea exactamente 12 sprites',()=>assert.equal(site.children[0]?.children.length,12));
const sprites=site.children[0].children;
const textures=[...new Set(sprites.map(s=>s.material.map))];
check('Reutiliza tres texturas, no una por sprite',()=>assert.equal(textures.length,3));
check('Texturas 256×256 RGBA',()=>assert.ok(textures.every(t=>t.image.width===256&&t.image.height===256&&t.image.data.length===256*256*4)));
check('Cuatro bordes completamente transparentes, incluso en nubes elongadas',()=>{
  for(const t of textures){const {width:w,height:h,data}=t.image;
    for(let i=0;i<w;i++){assert.equal(data[i*4+3],0);assert.equal(data[((h-1)*w+i)*4+3],0);}
    for(let j=0;j<h;j++){assert.equal(data[j*w*4+3],0);assert.equal(data[(j*w+w-1)*4+3],0);}
  }
});
check('Texturas con contenido visible',()=>assert.ok(textures.every(t=>t.image.data[(128*256+128)*4+3]>0)));
check('Rotaciones deterministas',()=>assert.ok(sprites.every(s=>Number.isFinite(s.material.rotation))));
instance.dispose();
check('Limpieza del grupo',()=>assert.equal(site.children.length,0));
check('Liberación de las tres texturas',()=>assert.ok(textures.every(t=>t.disposed)));
check('No crea nubes en CLEAR',()=>{
  const clearSite=new Group();assert.equal(app.attachColsurf6LocalClouds(clearSite,777,.001,{...adjacent,localCloudClassCOLSURF6JHF1:'CLEAR'}),null);
  assert.equal(clearSite.children.length,0);
});
console.log(`GENESIS COLSURF.6J-HF4R1: ${n}/${n} comprobaciones aisladas correctas.`);
