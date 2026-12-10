'use strict';
// CPU doubles: test actual production colour setter/updater, not a second model.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const base=path.join(__dirname,'../src/app/presentation/system');let checks=0,shadowUpdates=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++;};
class Color {constructor(r=0,g=0,b=0){Object.assign(this,{r,g,b});}copy(c){Object.assign(this,c);return this;}multiplyScalar(x){this.r*=x;this.g*=x;this.b*=x;return this;}}
const text=fs.readFileSync(path.join(base,'system-scene-artificial-satellites-visciv2.ts'),'utf8');
const compiled=ts.transpileModule(text,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});eq(compiled.diagnostics.length,0);
const m={exports:{}};new Function('require','exports','module',compiled.outputText)(id=>id==='three'?{Color}:id.endsWith('planet-shadow-visciv6m')?{updateOrbitalPlanetShadowVISCIV6m(){shadowUpdates++;}}:{},m.exports,m);
const {setOrbitalRingLuminairesHF2R4:set,updateOrbitalRingNightLightsVISCIV6g:update}=m.exports;
const mesh=count=>({count,colors:[],instanceColor:{needsUpdate:false},instanceMatrix:{unchanged:true},setColorAt(i,c){this.colors[i]=[c.r,c.g,c.b];}});
for(const count of [48,96,144]){
 const beacons=mesh(count),beaconColor=new Color(.8,.9,1);
 const layers=Array.from({length:3},(_,lane)=>({mesh:mesh(count),colors:Array.from({length:count},(_,i)=>new Color(.25+lane*.2,.2+i/count*.6,1)),brightness:Array.from({length:count},(_,i)=>.05+.95*i/count),nighttimeIntensity:1.04+lane*.1}));
 const traffic=mesh(count);traffic.colors=[[.2,.3,.4]];
 const ring={nightBeaconsVISCIV6g:beacons,beaconColorVISCIV6g:beaconColor,architecturalLightsVISCIV6j:layers,planetShadowVISCIV6m:{},orbitalTrafficVISCIV6k:{group:traffic}};
 set(ring);const snapshot=JSON.stringify([beacons.colors,...layers.map(l=>l.mesh.colors)]);
 for(let i=0;i<count;i++){
  eq(beacons.colors[i],[beaconColor.r*.392,beaconColor.g*.392,beaconColor.b*.392]);
  for(const l of layers){const c=l.colors[i],k=l.brightness[i]*(.004+l.nighttimeIntensity);eq(l.mesh.colors[i],[c.r*k,c.g*k,c.b*k]);}
 }
 for(const physical of [false,true])for(let i=0;i<720;i++){
  const a=i*Math.PI/360;update(ring,[{direction:{x:Math.cos(a),y:0,z:Math.sin(a)},weight:1}],physical);
  eq(JSON.stringify([beacons.colors,...layers.map(l=>l.mesh.colors)]),snapshot);
  eq(traffic.colors,[[.2,.3,.4]]);eq(beacons.instanceMatrix.unchanged,true);
 }
 set(ring);eq(JSON.stringify([beacons.colors,...layers.map(l=>l.mesh.colors)]),snapshot);
}
eq(shadowUpdates,2160);
const surface=fs.readFileSync(path.join(base,'../infrastructure/surface-orbital-light-39.ts'),'utf8');assert.ok(!surface.includes('.setColorAt('),'observer must not recolour ring lamps');checks++;
const hull=fs.readFileSync(path.join(base,'system-scene-orbital-hull-light-hf2r2.ts'),'utf8');assert.ok(hull.includes('hf2r3Tint*hf2r3Radiance+hf2r3Bounce'));checks++;
assert.ok(!hull.includes('outgoingLight * hf2r3Activation'));checks++;
console.log(`HF2R4: ${checks} comprobaciones CPU/estáticas; 4.320 actualizaciones y 2.160 llamadas conservadas a sombra histórica. No ejecución GPU.`);
