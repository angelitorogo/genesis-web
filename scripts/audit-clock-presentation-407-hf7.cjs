'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..');let checks=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++},ok=(a,m)=>{assert.ok(a,m);checks++},near=(a,b)=>ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
function compile(source,file='hf7.ts'){const result=ts.transpileModule(source,{fileName:file,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});eq((result.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);return result.outputText;}
const old=require.extensions['.ts'];require.extensions['.ts']=(mod,file)=>mod._compile(compile(fs.readFileSync(file,'utf8'),file),file);
try{
 const {SkyClock407:Clock,SKY_SPEEDS407:speeds,visualSkyClock407:shared}=require(path.join(root,'src/app/simulation/astronomy/sky-clock-407.ts'));
 const {SystemSceneInspectionScope407:Scope}=require(path.join(root,'src/app/presentation/system/system-scene-time-407.ts'));
 for(const rate of [.00001,.001,.1,1,100])for(const speed of speeds)for(const direction of [1,-1]){
   const clock=new Clock(0,rate);eq(clock.state,{mode:'INSPECTION',factor:1,direction:1,paused:false});
   clock.configure({factor:speed,direction},0);near(clock.read(1000),rate*speed*direction);
   const day=clock.read(1000);clock.configure({mode:'PHYSICAL'},1000);eq(clock.read(1000),day);near(clock.read(2000),day+speed*direction/86400);
   clock.configure({paused:true},2000);eq(clock.read(3000),clock.read(2000));clock.jump(32,3000);eq(clock.state.mode,'PHYSICAL');eq(clock.state.paused,true);eq(clock.read(4000),32);
   clock.reset(4000);eq(clock.state,{mode:'INSPECTION',factor:1,direction:1,paused:false});eq(clock.read(4000),0);near(clock.read(5000),rate);
 }
 const identity={universeSeed:'hf7',generatorVersionCode:3,proceduralIdentity:'sys',simulation:{epochSimulationDay:10,playbackDaysPerRealSecond:.5}};
 const clock=shared(identity);eq(clock.state.mode,'INSPECTION');const scope=new Scope();scope.bind(clock,.02,0);near(clock.read(1000),10.02);
 clock.configure({mode:'PHYSICAL',paused:true,factor:5,direction:-1},1000);const fiche=shared({...identity});eq(fiche,clock);eq(fiche.state,{mode:'PHYSICAL',paused:true,factor:5,direction:-1});scope.release(1000);eq(fiche.inspectionRate,.5);eq(fiche.read(1000),10.02);eq(shared({...identity,proceduralIdentity:'other'}).state.mode,'INSPECTION');
 const sys='src/app/presentation/system/',preview='src/app/presentation/scientific-body-preview/';
 const scene=read(sys+'system-scene.html'),style=read(sys+'system-scene.scss'),sceneTs=read(sys+'system-scene.ts'),ficheHtml=read(preview+'scientific-body-preview.html'),ficheTs=read(preview+'scientific-body-preview.ts');
 const panel=scene.match(/<section class="system-scene__clock-orbvis2"[\s\S]*?<\/section>/)?.[0];ok(panel,'clock markup');
 ok(panel.includes('Ritmo de exploración'));ok(panel.includes('Tiempo físico'));ok(panel.includes('system-scene-clock-close'));ok(panel.includes('keydown.escape'));ok(scene.includes('controls--clock-open'));ok(scene.includes('RELOJ ASTRONÓMICO ▾'));ok(!scene.includes("RELOJ ASTRONÓMICO · {{clockPanelORBVIS2()"));
 const css=style.slice(style.indexOf('.system-scene__clock-orbvis2 {'),style.indexOf('.system-scene__clock-rate-orbvis2 {'));ok(css.includes('position:absolute'));ok(css.includes('inset-block-start:calc(100% + .4rem)'));ok(css.includes('width:min(24rem,100%)'));ok(css.includes('overflow:auto'));ok(!css.includes('flex: 1 0 100%'));
 ok(sceneTs.includes("clockMode407=signal<SkyTimeMode401>('INSPECTION')"));ok(ficheHtml.includes('Ritmo de exploración'));ok(!ficheHtml.includes('>Ciclo visual<'));ok(read(preview+'sky-panel-401.ts').includes("'Ritmo de exploración'"));ok(read(preview+'sky-panel-406.ts').includes('ritmo de exploración'));
 // Run the actual fiche rate method with a shared clock initially in each mode.
 const ast=ts.createSourceFile('fiche.ts',ficheTs,ts.ScriptTarget.Latest,true);
 const owner=ast.statements.find(n=>ts.isClassDeclaration(n)&&n.members.some(m=>ts.isMethodDeclaration(m)&&m.name.getText(ast)==='setInspectionRate407'));
 const method=owner.members.find(m=>ts.isMethodDeclaration(m)&&m.name.getText(ast)==='setInspectionRate407');
 const call=new Function('performance',compile(`function rate()${method.body.getText(ast)}`)+';return rate;')({now:()=>1000});
 for(const mode of ['INSPECTION','PHYSICAL']){
   const c=new Clock(8,.4);c.configure({mode,factor:2,direction:-1,paused:true},0);
   let index=0;const ctx={visualClock407:c,colonyInspectionIndexCOLVIS2:()=>index,colonySkyCadenceN1:{daysPerRealSecond:2.88},colonyPlanetSkyHF14:{simulation:{playbackDaysPerRealSecond:.3}}};
   call.call(ctx);near(c.inspectionRate,.001);eq(c.state,{mode,factor:2,direction:-1,paused:true});eq(c.read(1000),8);
   index=null;call.call(ctx);near(c.inspectionRate,.3);eq(c.read(1000),8);eq(c.state.mode,mode);
 }
 console.log(`GENESIS 40.7-HF7: ${checks} comprobaciones CPU superadas (modo inicial, continuidad, pausa, saltos, cadencia de ficha, etiquetas y CSS). No incluye Angular/WebGL.`);
}finally{if(old)require.extensions['.ts']=old;else delete require.extensions['.ts'];}
