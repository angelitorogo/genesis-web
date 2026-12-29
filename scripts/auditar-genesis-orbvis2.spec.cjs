'use strict';
// CPU contracts + production consumers with explicit doubles. Not a WebGL test.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const dir=path.resolve(__dirname,'../src/app/presentation/system');let count=0;
const eq=(a,b)=>{assert.deepEqual(a,b);count++},ok=(a,m)=>{assert.ok(a,m);count++},near=(a,b,e=1e-8)=>ok(Math.abs(a-b)<=e,`${a} != ${b}`);
const compile=(s,file='audit.ts')=>{const out=ts.transpileModule(s,{fileName:file,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});eq((out.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);return out.outputText};
const old=require.extensions['.ts'];require.extensions['.ts']=(mod,file)=>mod._compile(compile(fs.readFileSync(file,'utf8'),file),file);
try{
 const {Orbvis2Clock,ORBVIS2_SPEEDS}=require(path.join(dir,'system-scene-clock-orbvis2.ts'));
 const {SystemSimulationClock}=require(path.join(dir,'system-simulation-clock.ts'));
 const {orbvis2MoonScale,orbvis2ScaleSceneMoons}=require(path.join(dir,'system-scene-moon-scale-orbvis2.ts'));
 const {orbvis2Destinations,orbvis2DestinationGroups}=require(path.join(dir,'system-scene-object-navigator-orbvis2.ts'));
 const {orbvis2PlaceLabels}=require(path.join(dir,'system-scene-labels-orbvis2.ts'));
 const {eclipseTransmissionR8}=require(path.join(dir,'system-scene-eclipses-orbvis1r8.ts'));
 for(const rate of [.05,1,25,3650])for(const epoch of [-90,0,500]){
  const clock=new Orbvis2Clock(rate,epoch),oldClock=new SystemSimulationClock(rate,epoch);
  for(const t of [0,1,16,150,1000,12345])eq(clock.read(t),oldClock.read(t));let t=12345;
  for(const s of ORBVIS2_SPEEDS){const start=clock.read(t).simulationDay;clock.setRate(s,t);near(clock.read(t).simulationDay,start);t+=1000;near(clock.read(t).simulationDay,start+rate*s);clock.setRate(-s,t);t+=1000;near(clock.read(t).simulationDay,start);}
  clock.setRate(0,t);const paused=clock.read(t);t+=10000;eq(clock.read(t),paused);clock.setRate(NaN,t);eq(clock.read(t+100),paused);clock.setRate(3,t);eq(clock.read(t+100),paused);
 }
 for(const [regime,f] of [['GAS_GIANT',.125],['ICE_GIANT',.125],['MINI_NEPTUNE',.5],[null,1],[undefined,1],['ROCKY',1],['SUPER_EARTH',1],['OCEAN',1],['ICE',1],['DESERT',1],['VOLCANIC',1],['UNKNOWN',1]])eq(orbvis2MoonScale(regime),f);
 const body=(id,kind,host,regime)=>Object.freeze({id,kind,title:id,label:id,colorHex:'#abcabc',hostPlanetId:host,orbitalHomeStarIds:['A'],motionContributions:[],orbitId:null,radiusScene:4,giantAtmosphere:regime?{regime}:null,visualPresentation:Object.freeze({presentationRadiusScene:4,sourceRadiusEarth:.3})});
 const planets=Object.freeze([body('Gas','planet',null,'GAS_GIANT'),body('Ice','planet',null,'ICE_GIANT'),body('Rock','planet'),body('Mini','planet',null,'MINI_NEPTUNE')]);
 const fixture=Object.freeze({stars:Object.freeze([body('A','star')]),planets,moons:Object.freeze(planets.map(p=>body(p.id+'-I','moon',p.id))),minorBodies:Object.freeze([]),motions:Object.freeze([]),orbits:Object.freeze([])});
 const scaled=orbvis2ScaleSceneMoons(fixture);eq(scaled.moons.map(m=>m.radiusScene),[.5,.5,4,2]);eq(scaled.moons.map(m=>m.visualPresentation.presentationRadiusScene),[.5,.5,4,2]);eq(scaled.moons.map(m=>m.visualPresentation.sourceRadiusEarth),[.3,.3,.3,.3]);eq(fixture.moons.map(m=>m.radiusScene),[4,4,4,4]);ok(scaled.orbits===fixture.orbits&&scaled.motions===fixture.motions&&scaled.planets===fixture.planets);ok(orbvis2ScaleSceneMoons(scaled)===scaled);ok(Object.isFrozen(scaled)&&Object.isFrozen(scaled.moons)&&Object.isFrozen(scaled.moons[0].visualPresentation));
 eq(scaled.moons.map(m=>m.visualScaleORBVIS2),[.125,.125,undefined,.5]);ok(scaled.moons[2]===fixture.moons[2]);for(const [regime,prior] of [['GAS_GIANT',.25],['ICE_GIANT',.25],['MINI_NEPTUNE',1]])eq(orbvis2MoonScale(regime)/prior,.5);
 const a={id:'A',center:[100,0,0],radius:3},b={id:'B',center:[0,100,0],radius:3};const moon={id:'m',center:[50,0,0],radius:scaled.moons[0].visualPresentation.presentationRadiusScene};
 eq(eclipseTransmissionR8([0,0,0],a,[{...moon,radius:4}]).transmission,0);ok(eclipseTransmissionR8([0,0,0],a,[moon]).transmission>0);eq(eclipseTransmissionR8([0,0,0],b,[moon]).transmission,1);for(const [i,oldFactor] of [[0,.25],[1,.25],[3,1]]){const oldMoon={...moon,radius:fixture.moons[i].radiusScene*oldFactor};const newMoon={...moon,radius:scaled.moons[i].radiusScene};const comparisonSource={...a,radius:6};ok(eclipseTransmissionR8([0,0,0],comparisonSource,[newMoon]).transmission>eclipseTransmissionR8([0,0,0],comparisonSource,[oldMoon]).transmission);}
 const nav=orbvis2Destinations(fixture,[{id:'asset',title:'Estación 1',label:'Estación 1',kind:'artificial',category:'Estaciones orbitales',host:'Gas',colorHex:'#fff'}]);eq(nav.length,10);eq(nav.find(e=>e.id==='Gas-I').host,'A · Gas');eq(orbvis2DestinationGroups(nav,'ice-i').flatMap(c=>c.groups.flatMap(g=>g.items)).map(e=>e.id),['Ice-I']);eq(orbvis2DestinationGroups(nav,'inexistente'),[]);eq(orbvis2DestinationGroups(nav,'asset')[0].count,1);
 const mk=(id,x,y,depth,radius,priority,eligible=true)=>({id,title:id,x,y,depth,radius,priority,eligible});
 const candidates=[mk('ocultor',100,100,2,20,1),mk('oculto',100,100,5,1,1000),mk('otro',230,100,5,3,50),mk('filtro',320,100,5,2,100,false)];eq(orbvis2PlaceLabels(candidates,400,250,()=>50,new Set(),2).map(l=>l.id),['otro','ocultor']);
 for(const w of [390,768,1440]){const data=Array.from({length:500},(_,i)=>mk(String(i),i*37.1%w,i*79.3%500,1+i,2,500-i));const placed=orbvis2PlaceLabels(data,w,500,()=>55,new Set(),14);ok(placed.length<=14);for(const p of placed){ok(p.x>=2&&p.y>=2&&p.x+p.width<=w-2&&p.y+p.height<=498);for(const q of placed)if(p!==q)ok(p.x>=q.x+q.width+3||q.x>=p.x+p.width+3||p.y>=q.y+q.height+3||q.y>=p.y+p.height+3);}}
 const src=fs.readFileSync(path.join(dir,'system-scene.ts'),'utf8'),ast=ts.createSourceFile('scene.ts',src,ts.ScriptTarget.Latest,true),klass=ast.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text==='ThreeSystemSceneRuntime');
 const method=name=>{const n=klass.members.find(n=>ts.isMethodDeclaration(n)&&n.name.getText(ast)===name);ok(n,`método ${name}`);return n.body.getText(ast)};
 const extract=(name,args)=>new Function(...Object.keys(args),compile(`function call(){${method(name).slice(1,-1)}}`)+ ';return call;')(...Object.values(args));
 class Vec{constructor(){this.x=this.y=this.z=0;}}
 const readSpheres=extract('eclipseSceneSpheresR8',{THREE:{Vector3:Vec}});
 const objects=new Map([...scaled.stars,...scaled.planets,...scaled.moons].map(m=>[m.id,{getWorldPosition:v=>Object.assign(v,{x:50,y:0,z:0}),getWorldScale:v=>Object.assign(v,{x:2,y:2,z:2})}]));
 eq(readSpheres.call({currentSnapshot:scaled,animatedBodies:objects}).find(s=>s.id==='Gas-I').radius,1);eq(readSpheres.call({currentSnapshot:scaled,animatedBodies:objects}).find(s=>s.id==='Mini-I').radius,4);
 const animation=klass.members.find(n=>ts.isPropertyDeclaration(n)&&n.name.getText(ast)==='onAnimationFrame');ok(animation);const step=new Function(compile('function frame(){return '+animation.initializer.getText(ast)+';}')+';return frame;')();
 const clock=new Orbvis2Clock(1,0);clock.read(0);const days=[],cameraTimes=[];const rt={pageVisible:true,currentSnapshot:scaled,simulationClock:clock,activeTime:{project:t=>t},applySimulationDay:d=>days.push(d),prepareLocalFrameHF5:()=>{},prepareTrafficFrameHF9:()=>{},updateTrackedBodyCamera:t=>cameraTimes.push(t),renderFrame:()=>{}};
 const frame=step.call(rt);frame(1000);clock.setRate(0,1000);frame(2000);clock.setRate(-1,2000);frame(3000);eq(days,[1,1,0]);eq(cameraTimes,[1000,2000,3000]);
 const preview=fs.readFileSync(path.join(dir,'../scientific-body-preview/scientific-body-preview.ts'),'utf8'),pa=ts.createSourceFile('preview.ts',preview,ts.ScriptTarget.Latest,true),pc=pa.statements.find(n=>ts.isClassDeclaration(n)&&n.members.some(m=>ts.isMethodDeclaration(m)&&m.name.getText(pa)==='applyPreviewMoonScaleORBVIS2'));const pm=pc.members.find(n=>ts.isMethodDeclaration(n)&&n.name.getText(pa)==='applyPreviewMoonScaleORBVIS2');const apply=new Function(compile(`function apply(colony:boolean)${pm.body.getText(pa)}`)+';return apply;')();const changes=[];const pv={localMoonBindings:[...['GAS_GIANT','ICE_GIANT','MINI_NEPTUNE'].map(regime=>({visualScaleORBVIS2:orbvis2MoonScale(regime),axialPivot:{scale:{setScalar:v=>changes.push(v)}}})),{visualScaleORBVIS2:1,axialPivot:{scale:{setScalar:()=>assert.fail('rock changed')}}}],root:{updateMatrixWorld:()=>{}}};apply.call(pv,false);apply.call(pv,true);apply.call(pv,false);eq(changes,[.125,.125,.5,1,1,1,.125,.125,.5]);
 ok(preview.indexOf('this.applyPreviewMoonScaleORBVIS2(true)')<preview.indexOf('const primaryModel=this.model;'));ok(method('render').includes('if(this.orbvis2Context)snapshot=orbvis2ScaleSceneMoons(snapshot)'));ok(method('renderFrame').includes('this.updateLabelsORBVIS2()'));ok(src.includes('this.runtime.setOrbvis2Context?.(this.gameplaySceneControls)'));
 console.log(`ORBVIS.2: ${count} comprobaciones CPU y consumidores de producción con dobles correctas.`);
}finally{if(old)require.extensions['.ts']=old;else delete require.extensions['.ts'];}
