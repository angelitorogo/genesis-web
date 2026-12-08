const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
const infra='src/app/presentation/infrastructure/';
const path=infra+'surface-colony-contact-39.ts';
const src=fs.readFileSync(path,'utf8');
const js=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});
assert.equal(js.diagnostics.length,0);
const exports39={};new Function('exports',js.outputText)(exports39);
const {surfaceSupportDatumDelta39:delta,surfaceSupportBottom39:bottom}=exports39;
let checks=0;
const ok=(condition,label)=>{assert.ok(condition,label);checks++;};
const eq=(a,b)=>{assert.deepEqual(a,b);checks++;};
for(const radius of [.001,.05,1,20])for(const fraction of [.00001,.00015,.0008,.002]){
 const f=radius*fraction;
 for(const source of [-.01,0,.01].map(x=>x*radius))for(const target of [-.025,-.005,0,.005,.025].map(x=>x*radius)){
  const d=delta(source,target,radius);ok(d!==null,'regional correction');
  ok(Math.abs(source+d-target)<radius*1e-14,'same water/land datum');
  for(const height of [.2,.5,1.2]){
   const deck=target+height*f,ground=target-8*f;
   const pile=bottom(deck,ground,target,false,f),float=bottom(deck,ground,target,true,f);
   ok(pile!==null&&pile<=ground&&pile<deck,'fixed pile reaches bed');
   ok(float!==null&&float<target&&float>ground&&float<deck,'floating column reaches water');
   ok(Math.abs((deck-float)-(height+.65)*f)<radius*1e-13,'relative structural height preserved');
  }
 }
 eq(delta(0,.041*radius,radius),null);
 eq(bottom(.1*f,-8*f,.2*f,true,f),null);
 eq(bottom(.1*f,.2*f,0,false,f),null);
 eq(bottom(.1*f,-8*f,null,true,f),null);
 ok(Math.abs(bottom(.3*f,-.2*f,0,true,f)+.208*f)<f*1e-12,'shallow water limits draft without changing platform type');
 eq(bottom(.3*f,.1*f,0,true,f),null);
}
eq(delta(NaN,0,1),null);eq(delta(0,0,0),null);eq(bottom(1,NaN,null,false,1),null);
const names=['colsurf6-native-patch.ts','colsurf-aqua1-platform.ts','colvis3-native-terrain-t7i.ts','surface-colony-support-39.ts','surface-colony-contact-39.ts','surface-colony-support-39.spec.ts'];
for(const file of [...names.map(n=>infra+n),'src/app/presentation/scientific-body-preview/scientific-body-preview.ts']){
 const d=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true},reportDiagnostics:true});eq(d.diagnostics.length,0);
}
const remote=fs.readFileSync(infra+'surface-colony-support-39.ts','utf8');
const platform=fs.readFileSync(infra+'colsurf-aqua1-platform.ts','utf8');
const patch=fs.readFileSync(infra+'colsurf6-native-patch.ts','utf8');
// HF3a: the terrain factory has three consecutive numeric parameters. A
// swapped order compiles but rejects the patch at its physical scale guard.
const remoteAst=ts.createSourceFile('surface-colony-support-39.ts',remote,ts.ScriptTarget.Latest,true);
const patchAst=ts.createSourceFile('colsurf6-native-patch.ts',patch,ts.ScriptTarget.Latest,true);
const factory=patchAst.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='attachColsurf6NativePatch');
ok(!!factory,'terrain factory declaration');
eq(factory.parameters.slice(2,5).map(p=>p.name.getText(patchAst)),['footprint','radius','seed']);
const calls=[];
function visitRemote(n){
 if(ts.isCallExpression(n)&&n.expression.getText(remoteAst)==='attachColsurf6NativePatch')calls.push(n);
 ts.forEachChild(n,visitRemote);
}
visitRemote(remoteAst);
eq(calls.length,1);
eq(calls[0].arguments.map(a=>a.getText(remoteAst)),['surface','site','footprint','radius','seed','environment','false','true']);
const native=fs.readFileSync(infra+'colvis3-native-terrain-t7i.ts','utf8');
const preview=fs.readFileSync('src/app/presentation/scientific-body-preview/scientific-body-preview.ts','utf8');
for(const token of ['attachColvis3ColonyGroundContactT7o(','attachColsurf6IColonyStability(','attachAqua1Platform(','surfaceSupportDatumDelta39(','platform.reconcileContact39(contact)','patch.dispose();patch=null;'])ok(remote.includes(token),token);
ok(platform.includes('surfaceSupportBottom39(p.top,c.ground,c.water,p.floating,footprint)'),'same structural type');
ok(patch.includes('supportOnly39?NEAR_RINGS:FULL_RINGS')&&patch.includes('!supportOnly39&&group<batches.length'),'bounded transient geometry without rocks');
ok(native.includes('remoteContactRay39.intersectObject(planetPatch.terrain,false)')&&native.includes('remoteContactRay39.intersectObject(waterMesh,false)'),'contact on real triangles');
ok(preview.includes('candidate===index||entry.surfaceMesh!==mesh'),'no duplicate active or foreign colony');
ok(preview.includes('this.attachRemoteColonySupportsHF3(index);'),'attach on surface entry');
ok(preview.indexOf('for(const support of this.remoteColonySupportsHF3)support.dispose();')<preview.indexOf('this.colonySurfaceContextT7e?.dispose();'),'restore before terrain disposal');
console.log(`GENESIS 39.1-HF3: ${checks} comprobaciones numéricas, sintácticas y de integración estática correctas.`);
console.log('Pendiente: Vitest/Three.js y paridad visual WebGL de las colonias reales.');
