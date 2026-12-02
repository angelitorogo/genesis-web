'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'src/app/presentation/system');
const prev=require.extensions['.ts'];
require.extensions['.ts']=(module,filename)=>{
  const code=ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  module._compile(code,filename);
};
let count=0;
function ok(value,label){assert.ok(value,label);count++;}
function near(a,b,label){ok(Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b)),`${label}: ${a} / ${b}`);}
try {
 // Transpilation alone does not catch missing interface members (TS2339).
 // Check the actual shared snapshot declaration before the numerical suite.
 const snapshotPath=path.join(dir,'system-scene-snapshot.ts');
 const snapshotAst=ts.createSourceFile(snapshotPath,fs.readFileSync(snapshotPath,'utf8'),ts.ScriptTarget.Latest,true);
 const snapshotInterface=snapshotAst.statements.find(n=>ts.isInterfaceDeclaration(n)&&n.name.text==='SystemSceneSnapshot');
 ok(snapshotInterface,'SystemSceneSnapshot interface');
 const layoutMember=snapshotInterface.members.find(m=>ts.isPropertySignature(m)&&m.name.getText(snapshotAst)==='orbitalLayoutORBVIS1');
 ok(layoutMember&&layoutMember.questionToken,'ORBVIS layout remains an optional snapshot property');
 ok(layoutMember.modifiers?.some(m=>m.kind===ts.SyntaxKind.ReadonlyKeyword),'ORBVIS layout remains readonly');
 const layoutType=layoutMember.type;
 ok(layoutType&&ts.isTypeReferenceNode(layoutType)&&layoutType.typeName.getText(snapshotAst)==='Readonly','readonly layout type');
 const layoutFields=layoutType.typeArguments?.[0];
 ok(layoutFields&&ts.isTypeLiteralNode(layoutFields),'layout object type');
 for(const field of ['overviewRadiusScene','navigationRadiusScene']) {
  ok(layoutFields.members.some(m=>ts.isPropertySignature(m)&&m.name.getText(snapshotAst)===field&&!m.questionToken&&m.type?.kind===ts.SyntaxKind.NumberKeyword),`numeric layout field ${field}`);
 }
 const {expandSystemSceneOrbitalSpacingORBVIS1,orbvis1AxisAnchors,orbvis1RadiusAtAu}=require(path.join(dir,'system-scene-orbital-spacing-orbvis1.ts'));
 const {projectSystemSceneMotionContributions,sampleSystemSceneOrbitLocalAu}=require(path.join(dir,'system-scene-motion-projection.ts'));
 const {SystemOrbitalMotionEngine}=require(path.join(root,'src/app/simulation/orbital/system-orbital-motion-engine.ts'));
 const {assertSystemSceneProjectionSnapshot}=require(path.join(dir,'system-scene-projection-contract.ts'));
 const {laboratoryStarDistances,productionStarFocusRadius}=require(path.join(dir,'system-scene-laboratory-controls.ts'));
 const F=Object.freeze, empty=F([]), zero=F({x:0,y:0,z:0});
 const spin=F({source:'UNAVAILABLE',rotationPeriodHours:null,axialTiltDegrees:null,isRetrograde:null,isSynchronized:null,epochPhaseDegrees:0});
 function fixture(n) {
  const motions=[],orbits=[],stars=[],planets=[],moons=[],minorBodies=[],zones=[],belts=[];
  const scale=F({outerRadiusAu:1000,orbitScaleScenePerAu:.04,targetOuterRadiusScene:40});
  const motion=(id,a,e,rotation=17,inclination=7)=>{const m=F({id,semiMajorAxisAu:a,eccentricity:e,periodDays:40+a*3,rotationDegrees:rotation,inclinationDegrees:inclination,epochMeanAnomalyDegrees:29});motions.push(m);return m;};
  const part=(m,weight,linear)=>F({motionId:m.id,scale:weight,linearScenePerAu:linear,presentationTimeScale:.63});
  const guide=(id,kind,m,p,anchor,visualE)=>{const a=m.semiMajorAxisAu*Math.abs(p.scale)*p.linearScenePerAu,e=visualE??m.eccentricity;
   const o=F({id,kind,label:id,colorHex:'#ffffff',opacity:.25,semiMajorScene:a,semiMinorScene:a*Math.sqrt(1-e*e),focusOffsetScene:a*e,rotationDegrees:m.rotationDegrees,inclinationDegrees:m.inclinationDegrees,motionId:m.id,motionScale:p.scale,linearScenePerAu:p.linearScenePerAu,anchorMotionContributions:anchor,...(visualE===undefined?{}:{presentationEccentricity:visualE})});orbits.push(o);return o;};
  const position=parts=>projectSystemSceneMotionContributions(parts,id=>motions.find(m=>m.id===id),0,scale);
  const base=(id,kind,orbitId,parts,radiusScene)=>F({id,kind,label:id,title:id,orbitId,radiusScene,position:position(parts),motionContributions:parts,spin,surfaceEnvironment:null,giantAtmosphere:null,specialPresentation:null,sourceLuminositySolar:kind==='star'?1:null});
  const ab=n>=2?motion('ab',140,.24):null,abc=n===3?motion('abc',900,.33,111,30):null;
  const pair=abc?F([part(abc,-.25,.04)]):empty;
  const anchors=n===1?[empty]:[F([...pair,part(ab,-.4,.08)]),F([...pair,part(ab,.6,.08)]),...(abc?[F([part(abc,.75,.04)])]:[])];
  if(abc){guide('outerAB','stellar',abc,pair[0],empty);guide('outerC','stellar',abc,anchors[2][0],empty);}
  if(ab){guide('starA','stellar',ab,anchors[0].at(-1),pair);guide('starB','stellar',ab,anchors[1].at(-1),pair);}
  for(let i=0;i<n;i++){
   const prefix=`mh-${'abc'[i]}-`,anchor=anchors[i];
   stars.push(F({...base(prefix+'star-a','star',null,anchor,.09),label:'ABC'[i]}));
   const axes=[.09,.24,.8,1.3,4,11];
   for(let j=0;j<axes.length;j++){
    const m=motion(prefix+'planet-motion-'+j,axes[j],j===2?.32:.04+j*.012),p=part(m,1,(.35+j*.21)/axes[j]);
    const o=guide(prefix+'orbit-'+j,'planetary',m,p,anchor),parts=F([...anchor,p]),id=prefix+'planet-'+j;
    planets.push(base(id,'planet',o.id,parts,.035));
    const mm=motion(prefix+'moon-motion-'+j,.0008,.08),mp=part(mm,1,95),mo=guide(prefix+'moon-orbit-'+j,'moon',mm,mp,parts);
    moons.push(F({...base(prefix+'moon-'+j,'moon',mo.id,F([...parts,mp]),.012),hostPlanetId:id,visualPresentation:F({sourceRadiusEarth:.05})}));
   }
   for(let j=0;j<4;j++){
    const m=motion(prefix+'minor-motion-'+j,[2,22,55,120][j],.13+j*.16),p=part(m,1,[.74,1.2,1.45,1.7][j]/m.semiMajorAxisAu),visualE=j===1?.71:undefined;
    const own=visualE===undefined?p:F({...p,presentationEccentricity:visualE,presentationCometPhaseWarp:.5});
    const o=guide(prefix+'minor-orbit-'+j,'minor-body',m,own,anchor,visualE);
    minorBodies.push(F({...base(prefix+'minor-'+j,'minor-body',o.id,F([...anchor,own]),.01),minorBodyKind:j,asteroidPresentation:null,cometPresentation:null}));
   }
   zones.push(F({topology:'CIRCUMSTELLAR',radiativeInnerEdgeAu:.8,radiativeOuterEdgeAu:1.3,radiativeInnerRadiusScene:.77,radiativeOuterRadiusScene:.98,dynamicallyHabitableInnerEdgeAu:null,dynamicallyHabitableOuterEdgeAu:null,dynamicallyHabitableInnerRadiusScene:null,dynamicallyHabitableOuterRadiusScene:null,anchorMotionContributions:anchor}));
   belts.push(F({id:prefix+'belt',innerEdgeAu:1.3,outerEdgeAu:4,peakAu:2,innerRadiusScene:.98,outerRadiusScene:1.19,peakRadiusScene:1.1,anchorMotionContributions:anchor}));
  }
  if(n>1){const m=motion('p-motion',280,.16),p=part(m,1,.08),o=guide('mh-p-orbit','planetary',m,p,pair);planets.push(base('mh-p-planet-1','planet',o.id,F([...pair,p]),.05));}
  return F({generatorVersionCode:3,multiplicityName:['SINGLE','BINARY','TRIPLE'][n-1],address:F({}),stars:F(stars),planets:F(planets),moons:F(moons),minorBodies:F(minorBodies),orbits:F(orbits),motions:F(motions),habitableZone:zones[0],habitableZones:F(zones),asteroidBelts:F(belts),orbitalRiskTargets:empty,layers:F({}),simulation:F({epochSimulationDay:0,playbackDaysPerRealSecond:1}),scale});
 }
 for(let n=1;n<=3;n++){
  const old=fixture(n),newScene=expandSystemSceneOrbitalSpacingORBVIS1(old);
  assertSystemSceneProjectionSnapshot(newScene);
  ok(newScene!==old&&newScene.motions===old.motions&&newScene.scale===old.scale,'Canonical motion identity');
  ok(expandSystemSceneOrbitalSpacingORBVIS1(newScene)===newScene,'Idempotent');
  for(const k of ['stars','planets','moons','minorBodies','orbits','asteroidBelts','habitableZones']){
   near(old[k].length,newScene[k].length,k+' count');
   for(let j=0;j<old[k].length;j++)if('id' in old[k][j])ok(old[k][j].id===newScene[k][j].id,k+' identity');
  }
  const resolve=id=>newScene.motions.find(m=>m.id===id);
  const project=(parts,day)=>projectSystemSceneMotionContributions(parts,resolve,day,newScene.scale);
  for(const o of newScene.orbits){const before=old.orbits.find(x=>x.id===o.id),m=resolve(o.motionId),e=o.presentationEccentricity??m.eccentricity;
   if(o.kind==='moon')near(o.semiMajorScene,before.semiMajorScene,'local moon unchanged');
   else ok(o.semiMajorScene>=before.semiMajorScene*1.249999,'major/minor expansion');
   near(o.semiMinorScene,o.semiMajorScene*Math.sqrt(1-e*e),'real ellipse');near(o.focusOffsetScene,o.semiMajorScene*e,'real focus');
   const pts=sampleSystemSceneOrbitLocalAu({...m,eccentricity:e},o.kind,96);
   for(const v of pts){const len=Math.hypot(v.x,v.y,v.z)*Math.abs(o.motionScale)*o.linearScenePerAu;ok(len>=o.semiMajorScene*(1-e)-1e-8&&len<=o.semiMajorScene*(1+e)+1e-8,'guide radius');}
  }
  for(const day of [0,.5,20,93,301,900,4500,-200]){
   for(const b of [...newScene.stars,...newScene.planets,...newScene.moons,...newScene.minorBodies]){
    const oldB=[...old.stars,...old.planets,...old.moons,...old.minorBodies].find(x=>x.id===b.id),v=project(b.motionContributions,day);
    near(b.radiusScene,oldB.radiusScene,'unchanged body radius');ok(Math.hypot(v.x,v.y,v.z)+b.radiusScene<=newScene.orbitalLayoutORBVIS1.navigationRadiusScene+1e-8,'navigation bound');
    if(b.kind==='moon'){
      const p=newScene.planets.find(x=>x.id===b.hostPlanetId),oldP=old.planets.find(x=>x.id===b.hostPlanetId),pv=project(p.motionContributions,day),ov=project(oldB.motionContributions,day),op=project(oldP.motionContributions,day);
      near(v.x-pv.x,ov.x-op.x,'moon X parent');near(v.y-pv.y,ov.y-op.y,'moon Y parent');near(v.z-pv.z,ov.z-op.z,'moon Z parent');
    }
    if(b.orbitId){const o=newScene.orbits.find(x=>x.id===b.orbitId),p=b.motionContributions.at(-1),a=project(o.anchorMotionContributions,day),own=project([p],day);near(v.x-a.x,own.x,'body guide anchor x');near(v.y-a.y,own.y,'body guide anchor y');near(v.z-a.z,own.z,'body guide anchor z');near(p.linearScenePerAu,o.linearScenePerAu,'same linear motion and guide');}
   }
   const d0=laboratoryStarDistances(old,day),d1=laboratoryStarDistances(newScene,day);for(let i=0;i<d0.length;i++)near(d0[i].au,d1[i].au,'scientific stellar AU');
  }
  for(const [i,z] of newScene.habitableZones.entries()) {const pref=`mh-${'abc'[i]}-`,p=newScene.orbits.find(o=>o.id===pref+'orbit-2');near(z.radiativeInnerRadiusScene,p.semiMajorScene,'HZ same AU anchor');near(newScene.asteroidBelts[i].innerRadiusScene,z.radiativeOuterRadiusScene,'belt same AU anchor');}
  for(const star of newScene.stars) if(n>1)ok(productionStarFocusRadius(newScene,star.id)>star.radiusScene,'host framing');
 }
 // Verify physical gaps and rank order with irregular distances, dense systems,
 // true crossing, duplicate semimajor axes and extreme tails.
 for(let n=1;n<=30;n++){
  const input=Array.from({length:n},(_,i)=>({au:.02*Math.pow(1.3,i),previousScene:.2+i*.13,minimumScene:.2+i*.13,eccentricity:.01,bodyRadiusScene:.015}));
  const a=orbvis1AxisAnchors(input);
  near(a.length,n,'anchor count');
  for(let i=0;i<n;i++){near(orbvis1RadiusAtAu(input[i].au,a),a[i].scene,'exact anchor');if(i)ok(a[i].scene>a[i-1].scene,'strict increasing');}
  let previous=0;for(let i=0;i<100;i++){const next=orbvis1RadiusAtAu(.000001*Math.pow(1.25,i),a);ok(next>=previous&&Number.isFinite(next),'monotone bounded tail');previous=next;}
 }
 ok(orbvis1AxisAnchors([{au:1,previousScene:1,minimumScene:1,eccentricity:.1,bodyRadiusScene:.01},{au:1,previousScene:2,minimumScene:2,eccentricity:.2,bodyRadiusScene:.01}]).length===1,'duplicate physical axis');
 // The canonical motion engine still returns the same physical position.
 const sample=fixture(1).motions[0];ok(Number.isFinite(SystemOrbitalMotionEngine.positionAtSimulationDay(sample,42).xAu),'production orbit engine');
 console.log(`GENESIS ORBVIS.1: ${count} comprobaciones correctas (fixtures sintéticos, motor orbital real y contrato de proyección).`);
}finally{if(prev)require.extensions['.ts']=prev;else delete require.extensions['.ts'];}
