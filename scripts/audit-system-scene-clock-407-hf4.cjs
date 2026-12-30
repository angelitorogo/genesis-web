'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'src/app/presentation/system');let count=0;
const ok=(a,m)=>{assert.ok(a,m);count++},eq=(a,b)=>{assert.deepEqual(a,b);count++},near=(a,b)=>ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const compile=(s,file='audit.ts')=>{const out=ts.transpileModule(s,{fileName:file,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});eq((out.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);return out.outputText};
const old=require.extensions['.ts'];require.extensions['.ts']=(mod,file)=>mod._compile(compile(fs.readFileSync(file,'utf8'),file),file);
try{
 const {systemSceneInspectionRate407:rate,SystemSceneDecorativeClock407:Decor,SystemSceneInspectionScope407:Scope}=require(path.join(dir,'system-scene-time-407.ts'));
 const {SkyClock407:Clock,SKY_SPEEDS407}=require(path.join(root,'src/app/simulation/astronomy/sky-clock-407.ts'));
 const fixture=(periodDays,eccentricity,kind)=>({simulation:{playbackDaysPerRealSecond:100},motions:[{id:'p',periodDays,eccentricity}],orbits:[{kind,motionId:'p'}]});
 for(const [kind,seconds] of [['planetary',200],['stellar',120],['moon',30]])for(const p of [.001,.02,.1,1,10,365,10000])for(const e of [0,.1,.3,.5,.8,.9,.99,.999]){
   const snapshot=fixture(p,e,kind),before=JSON.stringify(snapshot),r=rate(snapshot);ok(r>0&&r<=100);ok(r*Math.sqrt(1+e)/Math.pow(1-e,1.5)/p<=1/seconds+1e-12);eq(JSON.stringify(snapshot),before);
 }
 eq(rate(fixture(.001,.999,'minor-body')),100);
 const combined={simulation:{playbackDaysPerRealSecond:100},motions:[{id:'p',periodDays:100,eccentricity:0},{id:'m',periodDays:3,eccentricity:0},{id:'s',periodDays:300,eccentricity:0}],orbits:[{kind:'planetary',motionId:'p'},{kind:'moon',motionId:'m'},{kind:'stellar',motionId:'s'}]};near(rate(combined),.1);
 for(const factor of SKY_SPEEDS407)for(const direction of [-1,1])for(const playback of [.05,1,3650])for(const mode of ['PHYSICAL','INSPECTION']){
   const clock=new Clock(0,.1),decor=new Decor(0,playback);clock.configure({factor,direction,mode},0);decor.setRate(factor*direction,0);
   for(let i=1;i<=100;i++){const t=i*10;near(clock.read(t),t/1000*factor*direction*(mode==='PHYSICAL'?1/86400:.1));near(decor.read(t),t/1000*direction*Math.min(factor,10)*playback);eq(decor.read(t),decor.read(t-1));}
   const d=decor.read(1000);decor.setRate(0,1000);eq(decor.read(2000),d);decor.setRate(-direction,2000);near(decor.read(3000),d-direction*playback);decor.reset(3000);eq(decor.read(3000),0);eq(decor.read(10000),0);
 }
 const clock=new Clock(20,3),scope=new Scope();clock.configure({mode:'INSPECTION'},0);scope.bind(clock,.2,1000);near(clock.read(1000),23);near(clock.read(2000),23.2);scope.release(2000);eq(clock.inspectionRate,3);near(clock.read(3000),26.2);scope.bind(clock,.1,3000);clock.setInspectionRate(.4,3000);scope.release(3000);eq(clock.inspectionRate,.4);
 // Exercise the real renderer methods with explicit doubles, not merely a new clock in isolation.
 const src=fs.readFileSync(path.join(dir,'system-scene.ts'),'utf8'),ast=ts.createSourceFile('scene.ts',src,ts.ScriptTarget.Latest,true),klass=ast.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text==='ThreeSystemSceneRuntime');
 const method=name=>{const n=klass.members.find(n=>ts.isMethodDeclaration(n)&&n.name.getText(ast)===name);ok(n,`missing ${name}`);return n.body.getText(ast);};
 const extract=(name,params,dependencies={})=>new Function(...Object.keys(dependencies),compile(`function call(${params})${method(name)}`)+';return call;')(...Object.values(dependencies));
 const astro=new Clock(0,.1),traffic=new Decor(0,10),natural=[],decorative=[],rendered=[];astro.configure({mode:'PHYSICAL'},0);traffic.read(0);
 const animation=klass.members.find(n=>ts.isPropertyDeclaration(n)&&n.name.getText(ast)==='onAnimationFrame');ok(animation);const step=new Function(compile('function frame(){return '+animation.initializer.getText(ast)+';}')+';return frame;')();
 const rt={pageVisible:true,currentSnapshot:{},simulationClock:{},visualClock407:astro,decorativeClock407:traffic,activeTime:{project:t=>t},applySimulationDay:d=>{natural.push(d);decorative.push(rt.decorativeDay407)},prepareLocalFrameHF5:()=>{},prepareTrafficFrameHF9:()=>{},updateTrackedBodyCamera:()=>{},renderFrame:()=>rendered.push(1)};
 const frame=step.call(rt);frame(1000);astro.configure({mode:'INSPECTION'},1000);frame(2000);astro.configure({paused:true},2000);traffic.setRate(0,2000);frame(3000);astro.configure({paused:false,direction:-1},3000);traffic.setRate(-1,3000);frame(4000);
 near(natural[0],1/86400);near(natural[1],1/86400+.1);eq(natural[1],natural[2]);near(natural[3],1/86400);eq(decorative,[10,20,20,10]);eq(rendered.length,4);
 const updates=[],positions=[],ringUpdates=[],spinUpdates=[],seasonUpdates=[];
 const apply=extract('applySimulationDay','simulationDay',{visualSkySpin407:(_spin,_kind,day)=>{spinUpdates.push(day);return 0;},updateOrbitalRingTrafficVISCIV6k:(_r,day)=>ringUpdates.push(day)});
 const body={id:'p',kind:'planet',motionContributions:[{motionId:'p'}],spin:{}};
 const runtime={currentSnapshot:{scale:{},simulation:{epochSimulationDay:2},stars:[],planets:[body],moons:[],minorBodies:[],orbits:[]},visualClock407:astro,decorativeClock407:traffic,decorativeDay407:12,trafficDay407:extract('trafficDay407',''),dysonVisuals:[{update:day=>updates.push(day)}],animatedBodies:new Map([['p',{position:{set:()=>{}}}]]),positionFromContributions:(_parts,day)=>{positions.push(day);return {x:0,y:0,z:0};},spinningBodies:new Map([['p',{rotation:{}}]]),moonMotion407:new Map(),artificialSatelliteBindings:[{orbitPivot:{rotation:{}},basePhaseRadians:0,angularSpeedRadiansPerDay:2,ringVisualVISCIV6g:{}}],animatedOrbits:new Map(),habitableZoneBindings:[],asteroidBeltLayerBindings:[],orbitalRiskOrbitOverlays:[],orbitalRiskMarkers:[],compactVisualBindings:new Map(),updateCometActivityPresentation:day=>positions.push(day),updateMinorBodyInstanceBatches(){},updateSelectionProxyBatch(){},updateSeasonal4012:(snapshot,day)=>seasonUpdates.push([snapshot,day])};
 apply.call(runtime,3);eq(seasonUpdates,[[runtime.currentSnapshot,3]]);eq(positions,[3,3]);eq(spinUpdates,[3]);eq(updates,[12]);eq(ringUpdates,[10]);eq(runtime.artificialSatelliteBindings[0].orbitPivot.rotation.y,20);eq(runtime.lightingSimulationDay,3);
 const prepare=extract('prepareTrafficFrameHF9','continuous,localPrepared=false,deferPresentation=false');const local=[],fleet=[];Object.assign(runtime,{prepareLocalFrameHF5:extract('prepareLocalFrameHF5',''),viscorbLocalPresentation:{update:d=>local.push(d)},dysonTraffic:{update:(d,_c,_h,_i,continuous)=>fleet.push([d,continuous])},camera:{},canvas:{clientHeight:100}});prepare.call(runtime,true);eq(local,[3]);eq(fleet,[[12,true]]);
 runtime.decorativeClock407=null;prepare.call(runtime,false);eq(fleet[1],[3,false]);
 ok(method('render').includes('this.inspectionScope407.bind'));ok(method('dispose').includes('this.inspectionScope407.release'));ok(method('setClockRateORBVIS2').includes('this.decorativeClock407.setRate'));ok(src.includes('fleet.update(this.trafficDay407()'));
 console.log(`GENESIS 40.7-HF4: ${count} comprobaciones CPU superadas (cadencia orbital, tráfico, cambios de modo, pausa, retroceso, restauración y consumidores reales con dobles). No incluye WebGL.`);
}finally{if(old)require.extensions['.ts']=old;else delete require.extensions['.ts'];}
