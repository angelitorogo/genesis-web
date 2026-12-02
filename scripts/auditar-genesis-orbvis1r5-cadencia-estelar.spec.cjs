'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const dir = path.resolve(__dirname, '../src/app/presentation/system');
const previous = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}}).outputText, filename);
let count = 0;
const eq = (a,b) => {assert.deepEqual(a,b); count++;};
const near = (a,b) => {assert.ok(Math.abs(a-b) <= 1e-8*Math.max(1,Math.abs(a),Math.abs(b)), `${a} != ${b}`); count++;};
const xyz = (a,b) => {near(a.x,b.x);near(a.y,b.y);near(a.z,b.z);};
const sub = (a,b) => ({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const F = Object.freeze;
try {
 const {slowScientificStellarCadenceORBVIS1R5: slow} = require(path.join(dir,'system-scene-stellar-cadence-orbvis1r5.ts'));
 const {projectSystemSceneMotionContributions: project} = require(path.join(dir,'system-scene-motion-projection.ts'));
 const {laboratoryStarDistances} = require(path.join(dir,'system-scene-laboratory-controls.ts'));
 const {v2PhysicalPositionAu} = require(path.join(dir,'system-scene-v2-comet-stellar-flux.ts'));
 const motion = (id,a,p,e) => F({id,semiMajorAxisAu:a,periodDays:p,eccentricity:e,rotationDegrees:21,inclinationDegrees:17,epochMeanAnomalyDegrees:29});
 const ab=motion('ab',700,1e6,.2), abc=motion('abc',5000,8e6,.3), planet=motion('planet',4,123,.1), moon=motion('moon',.001,2,.05), comet=motion('comet',30,10000,.7), ptype=motion('ptype',2000,200000,.2);
 const playback=4;
 const part=(m,scale,time)=>F({motionId:m.id,scale,linearScenePerAu:.04,...(time===undefined?{}:{presentationTimeScale:time})});
 const innerA=part(ab,-.4,ab.periodDays/(300*playback)),innerB=part(ab,.6,ab.periodDays/(300*playback));
 const outerAB=part(abc,-.25,abc.periodDays/(720*playback)),outerC=part(abc,.75,abc.periodDays/(720*playback));
 const local=part(planet,1,.62),lunar=part(moon,1,2),minor=part(comet,1,3),pLocal=part(ptype,1,4);
 const scale=F({outerRadiusAu:5000,orbitScaleScenePerAu:.04,targetOuterRadiusScene:200});
 const motions=F([ab,abc,planet,moon,comet,ptype]);
 const pos=(parts,day)=>project(parts,id=>motions.find(m=>m.id===id),day,scale);
 const body=(id,parts)=>F({id,radiusScene:.05,position:F(pos(parts,0)),motionContributions:F(parts),label:id});
 const anchor=(id,parts)=>F({id,anchorMotionContributions:F(parts),semiMajorScene:3});
 for (const n of [1,2,3]) {
  const a=n===1?[]:n===2?[innerA]:[outerAB,innerA];
  const b=n===2?[innerB]:[outerAB,innerB];
  const c=[outerC];const pair=n===3?[outerAB]:[];
  const stars=F([body('A',a),...(n>1?[body('B',b)]:[]),...(n===3?[body('C',c)]:[])]);
  const planets=F([body('P',[...a,local]),...(n>1?[body('Ptype',[...pair,pLocal])]:[])]);
  const moons=F([body('M',[...a,local,lunar])]);const minorBodies=F([body('Comet',[...a,minor])]);
  const orbits=F([anchor('P',a),anchor('M',[...a,local]),anchor('C',a),anchor('Ptype',pair)]);
  const zone=anchor('HZ',a),belt=anchor('Belt',a);
  const base=F({multiplicityName:['SINGLE','BINARY','TRIPLE'][n-1],stars,planets,moons,minorBodies,orbits,habitableZone:zone,habitableZones:F([zone]),asteroidBelts:F([belt]),motions,scale,simulation:F({epochSimulationDay:0,playbackDaysPerRealSecond:playback})});
  const next=slow(base);if(n===1){eq(next,base);continue;}
  eq(next.motions,base.motions);eq(next.simulation,base.simulation);eq(next.scale,base.scale);eq(next.habitableZone,next.habitableZones[0]);
  const stellarIds=new Set(stars.flatMap(s=>s.motionContributions.map(p=>p.motionId)));
  for(const key of ['stars','planets','moons','minorBodies','orbits','habitableZones','asteroidBelts']){
   eq(next[key].length,base[key].length);
   for(let i=0;i<base[key].length;i++){
    const old=base[key][i],newer=next[key][i];const k=old.motionContributions?'motionContributions':'anchorMotionContributions';
    const { [k]:op,...restOld}=old;const {[k]:np,...restNew}=newer;eq(restOld,restNew);eq(np.length,op.length);
    for(let j=0;j<op.length;j++){
     const p=op[j],q=np[j];eq(q.motionId,p.motionId);eq(q.scale,p.scale);eq(q.linearScenePerAu,p.linearScenePerAu);
     if(stellarIds.has(p.motionId))near(q.presentationTimeScale,(p.presentationTimeScale??1)*.5);else eq(q,p);
    }
    for(const day of [0,1,13,300,1200,2880,9000,-100]){
     const host=op.filter(p=>stellarIds.has(p.motionId)),local=op.filter(p=>!stellarIds.has(p.motionId));
     const h=pos(host,day*.5),l=pos(local,day),actual=pos(np,day);xyz(actual,{x:h.x+l.x,y:h.y+l.y,z:h.z+l.z});
    }
   }
  }
  for(const day of [0,20,600,1200,3000,6000]){
   const oldRows=laboratoryStarDistances(base,day*.5),newRows=laboratoryStarDistances(next,day);
   eq(newRows,oldRows);
   const localDistance=(s)=>sub(pos(s.moons[0].motionContributions,day),pos(s.planets[0].motionContributions,day));xyz(localDistance(next),localDistance(base));
   const newAu=v2PhysicalPositionAu(next.stars[0].motionContributions,motions,day),oldAu=v2PhysicalPositionAu(base.stars[0].motionContributions,motions,day*.5);eq(newAu,oldAu);
  }
  near(ab.periodDays/(next.stars[0].motionContributions.at(-1).presentationTimeScale*playback),600);
  if(n===3)near(abc.periodDays/(next.stars[2].motionContributions[0].presentationTimeScale*playback),1440);
 }
 // Verify actual scientific page's computed snapshot calls the transform after expansion.
 const source=fs.readFileSync(path.join(dir,'system.ts'),'utf8');
 assert.match(source,/return slowScientificStellarCadenceORBVIS1R5\(expandSystemSceneOrbitalSpacingORBVIS1\(disclosed\)\);/);count++;
 console.log(`ORBVIS.1R5: ${count} comprobaciones superadas`);
} finally { if(previous)require.extensions['.ts']=previous;else delete require.extensions['.ts']; }
