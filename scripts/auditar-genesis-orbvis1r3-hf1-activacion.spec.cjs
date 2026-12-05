'use strict';
// Regression: SystemPage is not the laboratory even though both request close zoom.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const dir = path.resolve(__dirname, '../src/app/presentation/system');
const source = fs.readFileSync(path.join(dir, 'system-scene.ts'), 'utf8');
const ast = ts.createSourceFile('scene.ts', source, ts.ScriptTarget.Latest, true);
const klass = name => ast.statements.find(n => ts.isClassDeclaration(n) && n.name?.text === name);
const method = (k, name) => k.members.find(n => ts.isMethodDeclaration(n) && n.name.getText(ast) === name);
const component = klass('SystemScene');
const runtime = klass('ThreeSystemSceneRuntime');
const dispatch = method(component, 'renderSnapshot');
const render = method(runtime, 'render');
const trans = code => ts.transpileModule(code, {compilerOptions: {target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.CommonJS}}).outputText;
let info;
function find(n) { if (ts.isVariableDeclaration(n) && n.name.getText(ast) === 'info') info = n.initializer; else ts.forEachChild(n, find); }
find(dispatch);
assert.ok(info, 'actual render dispatch exists');
const invoke = new Function('return function(){return '+info.getText(ast)+';}')();
const statements = render.body.statements;
const end = statements.findIndex(n => n.getText(ast).includes('this.camera.updateProjectionMatrix()'));
assert.ok(end >= 0);
// Execute the real production initialization, not a reimplementation of the flag.
const prefix = `function init(${render.parameters.map(p=>p.getText(ast)).join(',')}) {${statements.slice(0,end+1).map(n=>n.getText(ast)).join('\n')}}`;
const init = new Function('assertSystemSceneProjectionSnapshot','genesisVisualSceneTrace388',trans(prefix)+'\nreturn init;')(()=>{},()=>null);
const snapshot = Object.freeze({id:'synthetic-triple'});
let checks = 0;
function eq(a,b,message){assert.deepEqual(a,b,message);checks++;}
function flagsFromTemplate(file) {
  const html = fs.readFileSync(file, 'utf8');
  const tag = html.match(/<app-system-scene\b[^>]*>/s)?.[0];
  assert.ok(tag, 'actual host tag exists');
  const enabled = name => tag.includes(`[${name}]="true"`);
  return {gameplaySceneControls: enabled('gameplaySceneControls'), laboratoryCloseZoom: enabled('laboratoryCloseZoom'), laboratoryOrbitControls: enabled('laboratoryOrbitControls'), laboratoryMultipleControls: enabled('laboratoryMultipleControls')};
}
function run(flags, expected, label) {
  const calls = [];
  const actual = {assertAlive(){},scene:{userData:{}},renderer:{setAnimationLoop(){}},clearFrameObjects(){},camera:{near:0,updateProjectionMatrix(){this.updates=(this.updates??0)+1;}}};
  const host = {snapshot, ...flags, runtime:{render(...args){calls.push(args);init.apply(actual,args);return 'ready';}}};
  eq(invoke.call(host),'ready',label);
  eq(calls.length,1,label);
  eq(calls[0][0],snapshot,label);
  eq(actual.stellarOpticsEnabledORBVIS1R3,expected,label);
  eq(actual.camera.near,flags.laboratoryCloseZoom ? .003 : .01,label);
  eq(actual.camera.updates,1,label);
  return actual;
}
const production = flagsFromTemplate(path.join(dir,'system.html'));
eq(production.gameplaySceneControls,true,'SystemPage gameplay flag');
eq(production.laboratoryCloseZoom,true,'SystemPage close zoom flag');
const realProduction = run(production,true,'actual SystemPage enables R3');
const lab = flagsFromTemplate(path.resolve(dir,'../laboratory/stellar-systems/stellar-system-laboratory.html'));
eq(lab.laboratoryOrbitControls,true,'actual laboratory optics opt-out');
run(lab,false,'actual laboratory retains original optics');
run({...lab,laboratoryMultipleControls:true},false,'multiple laboratory');
for(const close of [false,true]) for(const gameplay of [false,true]) for(const orbit of [false,true]) for(const multiple of [false,true]){
  run({laboratoryCloseZoom:close,gameplaySceneControls:gameplay,laboratoryOrbitControls:orbit,laboratoryMultipleControls:multiple}, gameplay || !(orbit||multiple),'flag combinations');
}
// Exercise the real frame consumer with the flag produced by the actual host.
const opticsModule={exports:{}};
new Function('module','exports',trans(fs.readFileSync(path.join(dir,'system-scene-stellar-optics-orbvis1r3.ts'),'utf8')))(opticsModule,opticsModule.exports);
const optics=opticsModule.exports;
const updateSource=`function update() ${method(runtime,'updateStellarOpticsORBVIS1R3').body.getText(ast)}`;
const update=new Function(...Object.keys(optics),'objectHierarchyVisible',trans(updateSource)+'\nreturn update;')(...Object.values(optics),o=>o.visible!==false);
class Vec{constructor(x=0,y=0,z=0){this.set(x,y,z);}set(x,y,z){Object.assign(this,{x,y,z});return this;}copy(v){return this.set(v.x,v.y,v.z);}sub(v){return this.set(this.x-v.x,this.y-v.y,this.z-v.z);}length(){return Math.hypot(this.x,this.y,this.z);}applyMatrix4(m){return this.sub(m.origin);}}
const origin=new Vec();const fy=1/Math.tan(44*Math.PI/360);
const bind=(id,x,z,color)=>{
  const pos=new Vec(x,0,z);
  const sprite={scale:new Vec(.2,.2,1),material:{opacity:.35,color,depthTest:true,depthWrite:false}};
  return {star:Object.freeze({id,radiusScene:.05,sourceLuminositySolar:1,starvisFamily:'G'}),group:{getWorldPosition(out){return out.copy(pos);}},tier:1,layers:[optics.bindStellarOpticalLayerORBVIS1R3(sprite,'core')]};
};
Object.assign(realProduction,{viewportHeightPixels:900,stellarOpticsORBVIS1R3:[bind('A',0,-5000,0xffdbaa),bind('B',400,-4700,0xdbeaff)],stellarOpticsCameraORBVIS1R3:new Vec(),stellarOpticsDirectionORBVIS1R3:new Vec(),stellarOpticsViewORBVIS1R3:new Vec(),stellarOpticsOccultorORBVIS1R3:new Vec(),stellarOpticsScaleORBVIS1R3:new Vec(),bodyLodBindings:new Map(),bodySnapshotById:new Map(),animatedBodies:new Map(),layerVisibility:{orbits:true}});
Object.assign(realProduction.camera,{far:1e6,projectionMatrix:{elements:[fy/1.6,0,0,0,0,fy]},matrixWorldInverse:{origin},updateMatrixWorld(){},getWorldPosition(out){return out.copy(origin);}});
update.call(realProduction);
const state=()=>realProduction.stellarOpticsORBVIS1R3.map(b=>b.layers.map(l=>[l.sprite.scale.x,l.sprite.material.opacity,l.sprite.material.color]));
const on=state();
for(const [[scale,opacity]] of on){assert.ok(scale>.2&&opacity>.35,'distant star actually enhanced in production');checks++;}
realProduction.layerVisibility.orbits=false;update.call(realProduction);eq(state(),on,'orbits OFF retains actual production enhancement');
console.log(`ORBVIS.1R3-HF1: ${checks} comprobaciones correctas; plantilla real -> dispatch Angular extraído -> inicialización real -> actualización óptica con dobles.`);
