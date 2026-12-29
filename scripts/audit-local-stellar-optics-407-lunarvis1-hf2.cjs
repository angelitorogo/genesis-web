'use strict';
// CPU: execute the real optics helpers and renderer methods with controlled
// world positions. No GPU/Angular emulation is claimed.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/system/';
let count=0;
const ok=(x,m)=>{assert.ok(x,m);count++},eq=(x,y,m)=>{assert.deepEqual(x,y,m);count++};
const close=(a,b,m)=>ok(Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(a),Math.abs(b)),m);
const read=name=>fs.readFileSync(path.join(root,dir,name),'utf8');
function compile(source,file='audit.ts'){
 const result=ts.transpileModule(source,{fileName:file,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});
 eq((result.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0,file);return result.outputText;
}
function load(file){const m={exports:{}};new Function('module','exports',compile(read(file),file))(m,m.exports);return m.exports;}
const optics=load('system-scene-stellar-optics-orbvis1r3.ts'),local=load('system-scene-local-stellar-optics-lunarvis1-hf2.ts');
const source=read('system-scene.ts');compile(source,'system-scene.ts');compile(read('system-scene-local-stellar-optics-lunarvis1-hf2.spec.ts'));
const ast=ts.createSourceFile('scene.ts',source,ts.ScriptTarget.Latest,true);
const cls=ast.statements.find(s=>ts.isClassDeclaration(s)&&s.members.some(m=>ts.isMethodDeclaration(m)&&m.name.getText(ast)==='updateStellarOpticsORBVIS1R3'));
const method=name=>cls.members.find(m=>ts.isMethodDeclaration(m)&&m.name.getText(ast)===name).getText(ast);
// Use real solid-host classification from the already installed LUNARVIS.1.
const classifierAst=ts.createSourceFile('layout.ts',read('viscorb-local-orbit-projection.ts'),ts.ScriptTarget.Latest,true);
const classifier=classifierAst.statements.find(s=>ts.isFunctionDeclaration(s)&&s.name?.text==='lunarvisSolidHostRadius').getText(classifierAst).replace(/^export /,'');
class Vec{constructor(x=0,y=0,z=0){this.set(x,y,z)}set(x,y,z){Object.assign(this,{x,y,z});return this}copy(v){return this.set(v.x,v.y,v.z)}sub(v){return this.set(this.x-v.x,this.y-v.y,this.z-v.z)}length(){return Math.hypot(this.x,this.y,this.z)}distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y,this.z-v.z)}applyMatrix4(m){return this.sub(m.camera)}setScalar(s){return this.set(s,s,s)}}
const deps={...optics,...local,objectHierarchyVisible:()=>true,v2PhysicalPositionAu:(parts,motions,day)=>{const a=[0,0,0];for(const p of parts){const v=motions.find(m=>m.id===p.motionId).at(day);for(let i=0;i<3;i++)a[i]+=v[i];}return a;}};
const Harness=new Function(...Object.keys(deps),compile(classifier+'\nclass Harness{'+method('lunarvisStellarScopeHF2')+'\n'+method('updateStellarOpticsORBVIS1R3')+'\n}')+'\nreturn Harness;')(...Object.values(deps));
const group=(x,y,z)=>({position:new Vec(x,y,z),scale:new Vec(1,1,1),getWorldPosition(v){return v.copy(this.position)},getWorldScale(v){return v.copy(this.scale)}});
function fixture(){
 const h=new Harness(),host={id:'host',kind:'planet',surfaceStyle:'rocky',giantAtmosphere:null,physicalRadiusEarthCOLVIS1:1,motionContributions:[{motionId:'host'}]},moon={id:'moon',kind:'moon',hostPlanetId:'host',motionContributions:[{motionId:'host'},{motionId:'moon'}]};
 const motions=[{id:'host',at:day=>[1,0,0]},{id:'moon',at:day=>[.002*Math.cos(day),.002*Math.sin(day),0]}];
 const stars=[{id:'far',radiusScene:2,sourceRadiusSolar:1,sourceLuminositySolar:1,motionContributions:[]},{id:'near',radiusScene:2,sourceRadiusSolar:1,sourceLuminositySolar:1,motionContributions:[{motionId:'near'}]},{id:'compact',radiusScene:2,sourceRadiusSolar:1,sourceLuminositySolar:1,motionContributions:[]}];motions.push({id:'near',at:()=>[1.008,0,0]});
 const objects=new Map([['host',group(1,0,0)],['moon',group(0,0,0)]]);
 const bindings=stars.map((star,i)=>{const g=group(0,0,-100),photosphere={scale:new Vec(2,2,2)},light={intensity:3},dyson={scale:new Vec(1,1,1),position:new Vec(2,3,4)};g.children=[photosphere,light,dyson];const layers=['core','inner','outer','glare'].map(role=>optics.bindStellarOpticalLayerORBVIS1R3({scale:new Vec(8,8,1),material:{opacity:.4}},role));return {star,group:g,photosphere:i===2?undefined:photosphere,light,dyson,layers,tier:1};});
 const cameraPosition=new Vec(0,0,.1),camera={near:.01,far:1e6,projectionMatrix:{elements:[1,0,0,0,0,2]},matrixWorldInverse:{camera:cameraPosition},updateMatrixWorld(){},getWorldPosition(v){return v.copy(cameraPosition)}};
 Object.assign(h,{currentSnapshot:{motions},orbvis2Context:true,trackedBodyId:'moon',bodySnapshotById:new Map([['host',host],['moon',moon]]),animatedBodies:objects,motionById:new Map(motions.map(m=>[m.id,m])),lightingSimulationDay:0,camera,viewportHeightPixels:900,stellarOpticsEnabledORBVIS1R3:true,stellarOpticsORBVIS1R3:bindings,bodyLodBindings:new Map(),isBodySnapshotVisible:()=>true});
 for(const field of ['stellarOpticsCameraORBVIS1R3','stellarOpticsDirectionORBVIS1R3','stellarOpticsViewORBVIS1R3','stellarOpticsOccultorORBVIS1R3','stellarOpticsScaleORBVIS1R3','lunarvisMoonPositionHF2','lunarvisHostPositionHF2'])h[field]=new Vec();
 return {h,host,moon,cameraPosition,bindings};
}
const state=b=>({disc:b.photosphere?.scale.x,halos:b.layers.map(l=>[l.sprite.scale.x,l.sprite.material.opacity])});
for(const height of [900,1024,844]){
 const {h,host,moon,cameraPosition,bindings}=fixture();const [far,near,compact]=bindings;h.viewportHeightPixels=height;h.trackedBodyId=null;h.updateStellarOpticsORBVIS1R3();const global=bindings.map(state);
 h.trackedBodyId='moon';h.updateStellarOpticsORBVIS1R3();const a=state(far);ok(a.disc<global[0].disc,'smaller distant disc');for(let i=0;i<4;i++){ok(a.halos[i][0]<global[0].halos[i][0],'smaller halo');ok(a.halos[i][1]>0,'legibility');}
 eq(state(near),global[1],'near star');eq(state(compact),global[2],'compact unaffected');
 for(let i=0;i<300;i++){h.updateStellarOpticsORBVIS1R3();eq(state(far),a,'same frame');eq(far.group.scale,new Vec(1,1,1));eq(far.light.intensity,3);eq(far.dyson.scale,new Vec(1,1,1));eq(far.dyson.position,new Vec(2,3,4));}
 // Every excluded scope returns exactly to its current-camera baseline.
 for(const [style,giant,tracking,ctx,visible] of [['gaseous',{regime:'GAS_GIANT'},'moon',true,true],['gaseous',{regime:'ICE_GIANT'},'moon',true,true],['gaseous',{regime:'MINI_NEPTUNE'},'moon',true,true],['rocky',null,'host',true,true],['rocky',null,'ship',true,true],['rocky',null,'moon',false,true],['rocky',null,'moon',true,false],['rocky',null,null,true,true]]){
  host.surfaceStyle=style;host.giantAtmosphere=giant;h.trackedBodyId=tracking;h.orbvis2Context=ctx;h.isBodySnapshotVisible=()=>visible;h.updateStellarOpticsORBVIS1R3();eq(bindings.map(state),global,'excluded scope');
 }
 host.surfaceStyle='rocky';host.giantAtmosphere=null;h.trackedBodyId='moon';h.orbvis2Context=true;h.isBodySnapshotVisible=()=>true;
 for(const direction of [1,-1,0])for(let i=0;i<100;i++){h.lightingSimulationDay=direction*i/20;h.updateStellarOpticsORBVIS1R3();const next=state(far);ok(next.disc>0&&next.disc<=2,'time direction');h.updateStellarOpticsORBVIS1R3();eq(state(far),next,'idempotent');}
 cameraPosition.z=3;h.updateStellarOpticsORBVIS1R3();const wide=bindings.map(state);h.trackedBodyId=null;h.updateStellarOpticsORBVIS1R3();eq(bindings.map(state),wide,'wide overview');
}
// Already point-like star, as in the screenshot: reduce texture floors
// even if the native physical disc does not need to be shrunk further.
{
 const {h,bindings}=fixture();const far=bindings[0];far.star.radiusScene=.04;far.star.sourceRadiusSolar=1;
 far.photosphere.scale.setScalar(.04);for(const l of far.layers)l.baseDiameter=.08;
 h.trackedBodyId=null;h.updateStellarOpticsORBVIS1R3();const global=state(far);
 h.trackedBodyId='moon';h.updateStellarOpticsORBVIS1R3();const local=state(far);
 eq(local.disc,global.disc,'native disc already smaller than physical reference');
 for(let i=0;i<4;i++){close(local.halos[i][0],global.halos[i][0]*.5,'point texture floor halved');eq(local.halos[i][1],global.halos[i][1],'point opacity preserved');}
 h.trackedBodyId=null;h.updateStellarOpticsORBVIS1R3();eq(state(far),global);
}
// Sweep actual helper contracts. Reference point size cannot be exceeded.
for(const role of ['core','inner','outer','glare'])for(const units of [.001,.01,.1,1,10])for(const base of [.002,.02,.2,2,20])for(const k of [.001,.05,.25,.5,1]){
 const sprite={scale:new Vec(base,base,1),material:{opacity:.35}},layer=optics.bindStellarOpticalLayerORBVIS1R3(sprite,role),w=optics.stellarPointWeightORBVIS1R3(.1/units);
 optics.applyStellarOpticalLayerORBVIS1R3(layer,units,w,.8,1);const size=sprite.scale.x,op=sprite.material.opacity;
 optics.applyStellarOpticalLayerORBVIS1R3(layer,units,optics.stellarPointWeightORBVIS1R3(.1*k/units),.8,1,k,.5,w);ok(sprite.scale.x>0&&sprite.scale.x<=size,'bounded texture');
 optics.applyStellarOpticalLayerORBVIS1R3(layer,units,w,.8,1);eq(sprite.scale.x,size,'exact reset');eq(sprite.material.opacity,op,'opacity reset');
 optics.applyStellarOpticalLayerORBVIS1R3(layer,units,w,.8,0,k,.5,w);eq(sprite.material.opacity,0,'occluded');
}
console.log(`GENESIS 40.7-LUNARVIS.1-HF2: ${count} comprobaciones CPU superadas (métodos reales con dobles; sin Angular/WebGL).`);
