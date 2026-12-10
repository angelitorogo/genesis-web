'use strict';
// CPU contract audit. Three.js objects below are explicit test doubles; the
// Angular/Vitest spec exercises real Three.js geometry, bounds and hooks.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const ts = require('typescript');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const base = path.join(root, 'src/app/presentation/system');
const satFile = 'system-scene-artificial-satellites-visciv2.ts';
const trafficFile = 'system-scene-orbital-traffic-visciv6k.ts';
const source = name => fs.readFileSync(path.join(base,name),'utf8').replace(/\r\n/g,'\n');
let checks = 0;
function eq(a,b,message){assert.deepEqual(a,b,message);checks++;}
function near(a,b,epsilon=1e-6){assert.ok(Math.abs(a-b)<=epsilon,`${a} != ${b}`);checks++;}
const digest = value => crypto.createHash('sha256').update(value).digest('hex');
class Vec {
  constructor(x=0,y=0,z=0){this.set(x,y,z);}
  set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}
  setScalar(v){return this.set(v,v,v);}
  toArray(){return [this.x,this.y,this.z];}
}
class Matrix {
  constructor(){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];}
  clone(){const m=new Matrix();m.elements=this.elements.slice();return m;}
  multiplyMatrices(a,b){const x=a.elements,y=b.elements,v=new Array(16).fill(0);for(let col=0;col<4;col++)for(let row=0;row<4;row++)for(let k=0;k<4;k++)v[4*col+row]+=x[k*4+row]*y[col*4+k];this.elements=v;return this;}
}
class Object3D {
  constructor(){this.position=new Vec();this.scale=new Vec(1,1,1);this.rotation=new Vec();this.rotation.order='XYZ';this.rotation.set=(x,y,z,order='XYZ')=>{Object.assign(this.rotation,{x,y,z,order});return this.rotation;};this.matrix=new Matrix();this.children=[];this.frustumCulled=true;}
  add(...objs){for(const o of objs){o.parent=this;this.children.push(o);}}
  traverse(fn){fn(this);for(const c of this.children)c.traverse(fn);}
  updateMatrix(){const {x,y,z,order}=this.rotation;const rx=new Matrix(),ry=new Matrix(),rz=new Matrix();rx.elements=[1,0,0,0,0,Math.cos(x),Math.sin(x),0,0,-Math.sin(x),Math.cos(x),0,0,0,0,1];ry.elements=[Math.cos(y),0,-Math.sin(y),0,0,1,0,0,Math.sin(y),0,Math.cos(y),0,0,0,0,1];rz.elements=[Math.cos(z),Math.sin(z),0,0,-Math.sin(z),Math.cos(z),0,0,0,0,1,0,0,0,0,1];const r={X:rx,Y:ry,Z:rz};this.matrix.multiplyMatrices(new Matrix().multiplyMatrices(r[order[0]],r[order[1]]),r[order[2]]);for(let i=0;i<3;i++){for(let j=0;j<3;j++)this.matrix.elements[i*4+j]*=this.scale.toArray()[i];this.matrix.elements[12+i]=this.position.toArray()[i];}}
}
class Group extends Object3D{}
class BufferGeometry {constructor(w,h,d){this.size=[w,h,d];} scale(x,y,z){this.size=this.size.map((v,i)=>v*[x,y,z][i]);return this;} rotateX(){[this.size[1],this.size[2]]=[this.size[2],this.size[1]];return this;} computeBoundingSphere(){this.boundingSphere={};}computeBoundingBox(){this.boundingBox={};}dispose(){}}
class BoxGeometry extends BufferGeometry{}
class ConeGeometry extends BufferGeometry{constructor(r,h){super(Math.sqrt(3)*r,h,2*r);}}
class Color {constructor(v){this.set(v);} set(v){this.value=v instanceof Color?v.value:v;return this;}clone(){return new Color(this.value);}multiplyScalar(){return this;}}
class Material{constructor(options){Object.assign(this,options);this.color=new Color(options.color);}dispose(){}}
class MeshBasicMaterial extends Material{}
class MeshStandardMaterial extends Material{}
class Mesh extends Object3D{constructor(geometry,material){super();this.geometry=geometry;this.material=material;}}
class InstancedMesh extends Mesh{constructor(g,m,count){super(g,m);this.count=count;this.matrices=[];this.colors=[];this.instanceMatrix={};this.instanceColor={};}setMatrixAt(i,m){this.matrices[i]=Float32Array.from(m.elements);}setColorAt(i,c){this.colors[i]=c.value;}dispose(){}}
class Line extends Object3D{} class Points extends Object3D{} class Sprite extends Object3D{}
const three={Object3D,Group,Matrix4:Matrix,BufferGeometry,BoxGeometry,ConeGeometry,Color,MeshBasicMaterial,MeshStandardMaterial,Mesh,InstancedMesh,Line,Points,Sprite};
function load(text,name,deps={}){const compiled=ts.transpileModule(text,{fileName:name,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});eq((compiled.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0,name);const exports={};vm.runInNewContext(compiled.outputText,{exports,require(id){if(id==='three')return three;if(Object.hasOwn(deps,id))return deps[id];throw Error('Unexpected dependency '+id);}},{filename:name});return exports;}
const tempo=load(source('system-scene-orbital-tempo-visciv6l.ts'),'tempo.ts');
const details={createOrbitalMetalMaterialV5:color=>new MeshStandardMaterial({color}),addOrbitalEngineeringDetailV5(){},finishOrbitalMaterialsV5(){}};
function modules(satText,trafficText){const traffic=load(trafficText,trafficFile,{'./system-scene-orbital-tempo-visciv6l':tempo});const sat=load(satText,satFile,{'./system-scene-orbital-tempo-visciv6l':tempo,'./system-scene-orbital-traffic-visciv6k':traffic,'./system-scene-orbital-detail-visciv5':details,'./system-scene-orbital-illumination-visciv6j':{},'./system-scene-orbital-planet-shadow-visciv6m':{}});return {sat,traffic};}
const current=modules(source(satFile),source(trafficFile));
function snapshotPlans(m){const rows=[];for(let i=0;i<256;i++){const seed=Math.imul(i+1,7919)>>>0;for(const tier of ['ADVANCED','VERY_ADVANCED']){rows.push(m.sat.buildSystemSceneArtificialSatellitePlansV1(seed,tier,1),m.sat.buildSystemSceneOrbitalStationPlansV1(seed,tier,1));const rings=m.sat.buildSystemSceneOrbitalRingPlansV1(seed,tier);rows.push(rings,...Array.from(rings,r=>m.traffic.buildOrbitalTrafficPlansVISCIV6k(r)));}}return JSON.stringify(rows);}
function example(m,kind){for(let i=0;i<512;i++){const p=m.sat.buildSystemSceneOrbitalRingPlansV1(i*7919,'VERY_ADVANCED').find(r=>r.ringKind===kind);if(p)return p;}throw Error(kind);}
function poseDigest(m){const poses=[];for(const kind of ['HABITAT','TRANSPORT','INDUSTRIAL']){const v=m.traffic.createOrbitalTrafficVisualVISCIV6k(example(m,kind),1.7);for(const day of [0,1,-1,12.5,2880,-2880,12.5]){m.traffic.updateOrbitalTrafficVISCIV6k(v,day);poses.push(...Array.from(v.batches,b=>b.mesh.matrices.map(a=>Array.from(a))));}}return digest(JSON.stringify(poses));}
// Generated once from the unmodified, verified HF1m reconstruction.
const plansHash=digest(snapshotPlans(current)), posesHash=poseDigest(current);
if(process.argv[2]==='--reference'){const dir=process.argv[3];const old=modules(fs.readFileSync(path.join(dir,satFile),'utf8'),fs.readFileSync(path.join(dir,trafficFile),'utf8'));eq(plansHash,digest(snapshotPlans(old)));eq(posesHash,poseDigest(old));console.log('Reference hashes:',plansHash,posesHash);}
else{eq(plansHash,'a6259382659cd057794b19194c80c044f50c1276af398a8c978ab0c01db9f219');eq(posesHash,'285e22d6b7c78b06344ccce89a70f9103444936f4c4aaf19e4c9e92fa8a06e36');}
eq(current.sat.ORBITAL_SECONDARY_VISUAL_SCALE,.15);eq(current.traffic.ORBITAL_RING_TRAFFIC_VISUAL_SCALE,.15);
eq(current.sat.ORBITAL_SECONDARY_VISUAL_SCALE / .30,.5);
eq(current.traffic.ORBITAL_RING_TRAFFIC_VISUAL_SCALE / .30,.5);
const station=(installationKind)=>({installationKind,orbitRadiusPlanetRadii:2.45,inclinationRadians:.17,ascendingNodeRadians:.23,phaseRadians:.44,angularSpeedRadiansPerDay:.1,hullColorHex:'#a3b5c1',lineColorHex:'#87aac3',stationScaleScene:.14,lineOpacity01:.27});
for(let i=0;i<64;i++){const seed=i*7919;const visuals=[...['ADVANCED','VERY_ADVANCED'].map(t=>current.sat.createSystemSceneArtificialSatelliteVisualV1(current.sat.buildSystemSceneArtificialSatellitePlansV1(seed,t,1)[0],seed)),...['INDUSTRIAL','HABITAT','PLATFORM'].map(k=>current.sat.createSystemSceneOrbitalStationVisualV1(station(k),seed))];for(const v of visuals){eq(v.group.scale.toArray(),[.15,.15,.15]);eq(v.group.position.toArray(),[0,0,0]);const lamps=v.group.children.find(x=>x.name?.startsWith('HF2 secondary service lights'));assert.ok(lamps instanceof InstancedMesh);checks++;eq(lamps.frustumCulled,false);eq(lamps.material instanceof MeshBasicMaterial,true);eq(lamps.count%6,0);eq(v.resources.includes(lamps),true);for(const matrix of lamps.matrices){assert.ok(Array.from(matrix).every(Number.isFinite));checks++;}v.resources.forEach(r=>r.dispose());}}
for(const kind of ['HABITAT','TRANSPORT','INDUSTRIAL']){const v=current.traffic.createOrbitalTrafficVisualVISCIV6k(example(current,kind),1.7);eq(v.group.children.length,6);eq(v.resources.length,15);const dims={CONVOY:[.045,.024,.100],SHUTTLE:[.047,.022,.070],TERMINAL:[.030,.018,.050]};for(const b of v.batches){const [w,h,d]=dims[b.role];const before=b.role==='SHUTTLE'?new ConeGeometry(w*1.7*.60,d*1.7).rotateX():new BoxGeometry(w*1.7,h*1.7,d*1.7);b.mesh.geometry.size.forEach((value,i)=>near(value/before.size[i],.15));eq(b.lightsHF2.count,b.vehicles.length*4);eq(b.lightsHF2.frustumCulled,false);eq(b.lightsHF2.material instanceof MeshBasicMaterial,true);eq(v.resources.includes(b.lightsHF2),true);}
 for(const day of [0,1,-1,12.5,2880,-2880,12.5]){current.traffic.updateOrbitalTrafficVISCIV6k(v,day);for(const b of v.batches){for(let i=0;i<b.vehicles.length;i++){const m=new Matrix();m.elements=Array.from(b.mesh.matrices[i]);for(let j=0;j<4;j++){const expected=new Matrix().multiplyMatrices(m,b.lightLocalMatricesHF2[j]);b.lightsHF2.matrices[i*4+j].forEach((value,k)=>near(value,expected.elements[k],2e-6));}}}}
}
const ringSource=source(satFile).split('export function createSystemSceneOrbitalRingVisualV1(')[1].split('/** VISCIV.6k shared animation clock')[0];// HF2R4 may initialize architectural colours, but no geometry may change.
assert.ok(ringSource.includes('setOrbitalRingLuminairesHF2R4(visual);'));
const ringGeometrySource=ringSource.replace('  const visual = Object.freeze({ group: root, rotationPivot: rotor, materials: Object.freeze(materials),','  return Object.freeze({ group: root, rotationPivot: rotor, materials: Object.freeze(materials),').replace('  setOrbitalRingLuminairesHF2R4(visual);\n  return visual;\n','');
eq(digest(ringGeometrySource),'2e5ce523c91690347dc8ef1d686565304a6e35814a22f1feb4fd3d09d76146bd');
// Optional direct comparison against the delivered HF2 sources (not required in the installed app).
if(process.argv[2]==='--reference'){
 const dir=process.argv[3];
 const prev=modules(fs.readFileSync(path.join(dir,satFile),'utf8'),fs.readFileSync(path.join(dir,trafficFile),'utf8'));
 if(prev.sat.ORBITAL_SECONDARY_VISUAL_SCALE===.30 && prev.traffic.ORBITAL_RING_TRAFFIC_VISUAL_SCALE===.30){
  for(const kind of ['HABITAT','TRANSPORT','INDUSTRIAL']){
   const plan=example(current,kind),a=prev.traffic.createOrbitalTrafficVisualVISCIV6k(plan,1.7),b=current.traffic.createOrbitalTrafficVisualVISCIV6k(plan,1.7);
   for(let i=0;i<a.batches.length;i++){
    const x=a.batches[i],y=b.batches[i];
    eq(x.role,y.role);eq(x.lightsHF2.count,y.lightsHF2.count);eq(Array.from(x.lightsHF2.colors),Array.from(y.lightsHF2.colors));
    x.mesh.geometry.size.forEach((v,j)=>near(y.mesh.geometry.size[j],v*.5,1e-10));
    x.lightLocalMatricesHF2.forEach((m,j)=>m.elements.forEach((v,k)=>near(y.lightLocalMatricesHF2[j].elements[k],k===15?v:v*.5,1e-10)));
   }
  }
  for(const kind of ['INDUSTRIAL','HABITAT','PLATFORM']){
   const a=prev.sat.createSystemSceneOrbitalStationVisualV1(station(kind),12345),b=current.sat.createSystemSceneOrbitalStationVisualV1(station(kind),12345);
   a.group.scale.toArray().forEach((v,i)=>near(b.group.scale.toArray()[i],v*.5));
   const al=a.group.children.find(x=>x.name?.startsWith('HF2 secondary service lights')),bl=b.group.children.find(x=>x.name?.startsWith('HF2 secondary service lights'));
   eq(al.count,bl.count);eq(Array.from(al.colors),Array.from(bl.colors));eq(al.matrices.map(m=>Array.from(m)),bl.matrices.map(m=>Array.from(m)));
  }
  console.log('HF2R1: comparison with HF2 confirms half-size hulls and attached lights; colors unchanged.');
 }
}
console.log(`39.4-HF2/HF2R1: ${checks} comprobaciones CPU/estáticas; planes y poses idénticos a la referencia HF1m. Dobles explícitos de Three.js; Vitest real, build y WebGL pendientes de ejecución.`);
