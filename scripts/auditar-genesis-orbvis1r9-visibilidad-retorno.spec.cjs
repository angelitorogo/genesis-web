'use strict';
// Executes the production selection lifecycle, host resolution and focus dispatch.
// Angular signals/runtime are lightweight test doubles; no WebGL claim.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const dir=path.resolve(__dirname,'../src/app/presentation/system');
const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const transpile=code=>ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});
let count=0;const eq=(a,b)=>{assert.deepEqual(a,b);count++};
function load(code){const out=transpile(code);eq(out.diagnostics.length,0);const mod={exports:{}};new Function('module','exports',out.outputText)(mod,mod.exports);return mod.exports;}
const groups=load(read('system-scene-planet-navigator-orbvis1r6.ts')).systemScenePlanetNavigationGroupsORBVIS1R6;
const controlsSource=read('system-scene-laboratory-controls.ts');
const controlsAst=ts.createSourceFile('controls.ts',controlsSource,ts.ScriptTarget.Latest,true);
const radiusFn=controlsAst.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='productionStarFocusRadius');
const radius=load(radiusFn.getText(controlsAst)).productionStarFocusRadius;
const source=read('system-scene.ts'),ast=ts.createSourceFile('scene.ts',source,ts.ScriptTarget.Latest,true);
const klass=ast.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text==='SystemScene');
function method(name){const n=klass.members.find(n=>ts.isMethodDeclaration(n)&&n.name.getText(ast)===name);assert.ok(n,name);const out=transpile(`function run(${n.parameters.map(p=>p.getText(ast)).join(',')}) ${n.body.getText(ast)}`);eq(out.diagnostics.length,0);return new Function('systemScenePlanetNavigationGroupsORBVIS1R6','productionStarFocusRadius',out.outputText+'\nreturn run;')(groups,radius);}
const signal=initial=>{let v=initial;const f=()=>v;f.set=n=>v=n;f.update=fn=>v=fn(v);return f;};
const stars=['A','B','C'].map((label,i)=>({id:`mh-${label.toLowerCase()}-star-a`,label,title:label,radiusScene:.1,position:{x:i*100,y:0,z:0},motionContributions:[]}));
function planet(label,hosts){return {id:`mh-${label.toLowerCase()}-planet-1`,kind:'planet',label,title:label,radiusScene:.02,position:{x:1,y:0,z:0},orbitalHomeStarIds:hosts,orbitId:null};}
const planets=stars.map(s=>planet(s.label,[s.id]));const pair=planet('P',[stars[0].id,stars[1].id]);
const snap={stars,planets:[...planets,pair],moons:[],minorBodies:[],motions:[],orbits:stars.map((s,i)=>({id:`mh-${s.label.toLowerCase()}-orbit`,kind:'planetary',semiMajorScene:10+i*5,focusOffsetScene:1})),generatorVersionCode:3,multiplicityName:'TRIPLE'};
const calls=[];const runtime={focusLaboratorySystem(id,r){calls.push(['focus',id,r]);return true;},orientSystemAfterPlanetORBVIS1R9(id){calls.push(['orient',id]);return true;},holdTrackingFramingORBVIS1R9HF2(){calls.push(['hold']);},setManualFreeWheelORBVIS1R6(v){calls.push(['wheel',v]);},resetView(){calls.push(['reset']);},stopFollowing(){calls.push(['stop']);}};
const host={snapshot:snap,runtime,gameplaySceneControls:true,laboratoryMultipleControls:false,dysonRemainingRouteVisible:signal(false),selectedColonialHub:signal(null),selectionSignal:signal(null),bodyCardOpenSignal:signal(false),trackingSelectionSignal:signal(null),focusedLaboratoryStarSignal:signal(null),manualFreeWheelSignalORBVIS1R6:signal(true),isSelectionVisible(){return true;},stellarDistanceControlsAvailable(){return this.snapshot.stars.length>1;},startCameraDistanceORBVIS1R4(){},stopCameraDistanceORBVIS1R4(){},bodySelectionChange:{emit(){}},};
for(const name of ['handleBodySelectionChange','planetNavigationGroupsORBVIS1R6','centerLaboratorySystem','resetView','closeSelectedBodyCard'])host[name]=method(name);
runtime.deselectBody=()=>host.handleBodySelectionChange(null);
const select=p=>{const sel={bodyId:p.id,kind:p.kind,label:p.label,title:p.title};host.handleBodySelectionChange(sel);host.trackingSelectionSignal.set(sel);};
for(const mode of [true,false])for(const p of [...planets,pair,{...stars[0],kind:'star'},{...planets[0],kind:'moon'},{...planets[0],kind:'minor-body'}]){
  host.manualFreeWheelSignalORBVIS1R6.set(mode);select(p);const tracked=host.trackingSelectionSignal();const n=calls.length;
  host.closeSelectedBodyCard();eq(calls.slice(n),mode?[['wheel',false],['hold']]:[['hold']]);
  eq(host.focusedLaboratoryStarSignal(),null);eq(host.selectionSignal(),null);eq(host.trackingSelectionSignal(),tracked);eq(host.bodyCardOpenSignal(),false);eq(host.manualFreeWheelSignalORBVIS1R6(),false);
  const after=calls.length;host.handleBodySelectionChange(null);eq(calls.length,after);
}
// Layer-driven deselection, not a user gesture, must not restart tracking or toggle free wheel.
select(planets[0]);host.manualFreeWheelSignalORBVIS1R6.set(true);host.isSelectionVisible=()=>false;
const hidden=calls.length;host.handleBodySelectionChange(null);eq(calls.length,hidden);eq(host.manualFreeWheelSignalORBVIS1R6(),true);host.isSelectionVisible=()=>true;
host.gameplaySceneControls=false;select(planets[1]);const n=calls.length;host.closeSelectedBodyCard();eq(calls.length,n);eq(host.selectionSignal().bodyId,planets[1].id);eq(host.bodyCardOpenSignal(),false);
// New system defaults OFF; same identity keeps the user's toggle.
host.gameplaySceneControls=true;
host.stellarDistancesVisibleSignalORBVIS1R6=signal(true);
Object.assign(host,{clockPanelORBVIS2:signal(true),labelsORBVIS2:signal(true),dysonShipMarkersVisible:signal(true),clockSpeedIndexORBVIS2:signal(5),clockDirectionORBVIS2:signal(-1),clockPausedORBVIS2:signal(true),navigatorSearchORBVIS2:signal("x"),navigatorCategoryORBVIS2:signal("Lunas")});
host.coloniesVisibleSignalT7n=signal(true);host.planetNavigatorOpenSignalORBVIS1R6=signal(true);
host.lastColonySystemIdentityT7n='u|old';host.snapshot={...snap,layers:{moonCount:1},universeSeed:'u',proceduralIdentity:'new'};host.moonsVisibleSignal=signal(false);
host.renderSnapshot=()=>{};const onChanges=method('ngOnChanges');onChanges.call(host,{snapshot:{}});
eq(host.stellarDistancesVisibleSignalORBVIS1R6(),false);eq(host.dysonShipMarkersVisible(),false);eq(host.moonsVisibleSignal(),true);
host.stellarDistancesVisibleSignalORBVIS1R6.set(true);host.dysonShipMarkersVisible.set(true);host.moonsVisibleSignal.set(false);onChanges.call(host,{snapshot:{}});eq(host.stellarDistancesVisibleSignalORBVIS1R6(),true);eq(host.dysonShipMarkersVisible(),true);eq(host.moonsVisibleSignal(),false);
// Runtime disposal can emit a final null. It must not move the camera.
select(planets[0]);host.removeResizeHandling=()=>{};host.removeVisibilityHandling=()=>{};
runtime.dispose=()=>host.handleBodySelectionChange(null);const beforeDispose=calls.length;
method('ngOnDestroy').call(host);eq(calls.length,beforeDispose);eq(host.runtime,null);eq(host.selectionSignal(),null);
// Default and reset on system identity, without changing manual zoom.
const prop=klass.members.find(n=>ts.isPropertyDeclaration(n)&&n.name.getText(ast)==='stellarDistancesVisibleSignalORBVIS1R6');eq(prop.initializer.getText(ast),'signal(false)');
console.log(`ORBVIS.1R9: ${count} comprobaciones de selección, seguimiento, cámara, capa de distancias y controles.`);
