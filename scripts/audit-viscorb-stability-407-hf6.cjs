'use strict';
// CPU regression: execute actual VISCORB class and layout with lightweight Three doubles.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
let count=0;
const eq=(a,b,label)=>{assert.deepEqual(a,b,label);count++;};
const near=(a,b,label)=>{assert.ok(Math.abs(a-b)<1e-8,label);count++;};
function load(name,deps={}){
 const file=path.resolve(__dirname,'../src/app/presentation/system',name+'.ts');
 const result=ts.transpileModule(fs.readFileSync(file,'utf8'),{reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});
 eq((result.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
 const m={exports:{}};new Function('require','module','exports',result.outputText)(id=>{assert.ok(id in deps,id);return deps[id];},m,m.exports);return m.exports;
}
class Vector3{constructor(x=0,y=0,z=0){this.set(x,y,z);}set(x,y,z){Object.assign(this,{x,y,z});return this;}copy(v){return this.set(v.x,v.y,v.z);}sub(v){return this.set(this.x-v.x,this.y-v.y,this.z-v.z);}add(v){return this.set(this.x+v.x,this.y+v.y,this.z+v.z);}multiplyScalar(s){return this.set(this.x*s,this.y*s,this.z*s);}setScalar(s){return this.set(s,s,s);}}
class LineBasicMaterial{constructor(){this.opacity=.3;}}
const proj=load('viscorb-local-orbit-projection');
const {ViscorbSystemLocalPresentationV1}=load('viscorb-system-local-presentation',{'three':{Vector3,LineBasicMaterial},'./viscorb-local-orbit-projection':proj});
function fixture(){
 const planet={id:'p',kind:'planet',radiusScene:.3,specialPresentation:null};
 const group=()=>({position:new Vector3(),scale:new Vector3(1,1,1)});
 const host=group(),objects=new Map([['p',host]]),lines=new Map(),moons=[],orbits=[];
 for(const [i,r] of [1.2,2.4,5].entries()){
  const moon={id:'m'+i,kind:'moon',hostPlanetId:'p',orbitId:'o'+i,radiusScene:.07,position:{x:r,y:0,z:0},motionContributions:[{id:'m'+i,r}],visualPresentation:{sourceRadiusEarth:.12/(i+1)}};
  const orbit={id:'o'+i,kind:'moon',anchorMotionContributions:[{id:'o'+i,r:0}]};
  const v=Array.from({length:80},(_,j)=>[Math.cos(j*Math.PI/40)*r,0,Math.sin(j*Math.PI/40)*r*.8]);
  const geometry={getAttribute:()=>({count:v.length,getX:j=>v[j][0],getY:j=>v[j][1],getZ:j=>v[j][2]})};
  objects.set(moon.id,group());lines.set(orbit.id,{...group(),geometry,material:new LineBasicMaterial()});moons.push(moon);orbits.push(orbit);
 }
 const ctl=new ViscorbSystemLocalPresentationV1();ctl.begin(planet,[planet],moons,orbits,{},objects,lines);
 const project=(c,day)=>new Vector3(host.position.x+c[0].r*Math.cos(day),0,c[0].r*Math.sin(day));
 const read=()=>moons.map(m=>{const o=objects.get(m.id),l=lines.get(m.orbitId);return [o.scale.x,l.scale.x,l.material.opacity];});
 return {ctl,host,objects,lines,moons,project,read};
}
for(const fps of [15,30,60,90,120,144,240])for(const direction of [0,1,-1]){
 const f=fixture();let t=0,day=0;
 const step=(ms=1000/fps)=>{t+=ms;day+=direction*ms/100000;f.host.position.x=100+day*4;f.ctl.update(day,t,f.project);};
 for(let i=0;i<Math.ceil(fps*1.2);i++)step();
 const stable=f.read();
 for(let i=0;i<fps*3;i++){
  step(i%13===0?0:1000/fps);eq(f.read(),stable,`stable moon/line scales and opacity at ${fps} FPS, direction ${direction}`);
  for(const m of f.moons){const o=f.objects.get(m.id),l=f.lines.get(m.orbitId),p=f.project(m.motionContributions,day);near(o.position.x-f.host.position.x,(p.x-f.host.position.x)*l.scale.x,'relative x');near(o.position.z,p.z*l.scale.x,'relative z');near(l.position.x,f.host.position.x,'anchor');}
 }
 // Resume during release, then restore global scales and original opacity.
 f.ctl.release();step();for(let i=0;i<Math.ceil(fps*.2);i++)step();
 assert.ok(f.ctl.resume('p'));count++;
 for(let i=0;i<Math.ceil(fps*1.2);i++)step();eq(f.read(),stable,'resume exact plateau');
 f.ctl.release();for(let i=0;i<Math.ceil(fps*1.2);i++)step();eq(f.ctl.hostId,null,'released');eq(f.read(),f.moons.map(()=>[1,1,.3]),'restored global scales');
}
console.log(`GENESIS 40.7-HF6: ${count} comprobaciones CPU superadas (clase real, 3 lunas, 7 cadencias, pausa/avance/retroceso, reanudación y salida).`);
