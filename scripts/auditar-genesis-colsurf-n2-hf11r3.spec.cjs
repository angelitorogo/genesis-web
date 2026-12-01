'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/infrastructure/';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
function load(p){const exports={};const compiled=ts.transpileModule(read(p),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(compiled.diagnostics?.length??0,0);vm.runInNewContext(compiled.outputText,{exports});return exports;}
const {hf11r3OrbitalDay:day,hf11r3ResumeOffset:resume,hf11r3SynchronousSpin:spin,hf11r3Horizon:horizon,hf11r3CanRender:render}=load(dir+'colsurf-n2-hf11r3-astronomy.ts');
const {hf11r1HostGeometry:geometry,hf11r1HostSkyProjection:projection}=load(dir+'colsurf-n2-hf11r1-host-projection.ts');
const {hf11r2HostAngle:angle,hf11r2SiblingAngle:sibling}=load(dir+'colsurf-n2-hf11r2-magnification.ts');
const {SystemOrbitalMotionEngine:engine}=load('src/app/simulation/orbital/system-orbital-motion-engine.ts');
let n=0;const check=(v,msg)=>{assert.ok(v,msg);n++};const close=(a,b,msg,tolerance=1e-9)=>check(Math.abs(a-b)<=tolerance,msg+` (${a}, ${b})`);
const v=(x,y,z)=>({x,y,z}),X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1);
const add=(a,b)=>v(a.x+b.x,a.y+b.y,a.z+b.z),scale=(a,s)=>v(a.x*s,a.y*s,a.z*s),sub=(a,b)=>add(a,scale(b,-1)),len=a=>Math.hypot(a.x,a.y,a.z),unit=a=>scale(a,1/len(a));
const rotY=(a,r)=>v(Math.cos(r)*a.x+Math.sin(r)*a.z,a.y,-Math.sin(r)*a.x+Math.cos(r)*a.z);
const rotZ=(a,r)=>v(Math.cos(r)*a.x-Math.sin(r)*a.y,Math.sin(r)*a.x+Math.cos(r)*a.y,a.z);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const orbit={id:'hf11r3-synthetic',semiMajorAxisAu:8,eccentricity:0,periodDays:4,rotationDegrees:32,inclinationDegrees:0,epochMeanAnomalyDegrees:73};
const pos=(motion,t)=>{const p=engine.positionAtSimulationDay(motion,t);return v(p.xAu,p.yAu,p.zAu);};
for(const epoch of [0,12.5,730])for(const clock of [epoch,epoch+6.3,epoch+45.7])for(const rate of [.01,.1,.4,1,2.5])for(const offset of [-.3,0,4]){
 const entry={clock,day:day(epoch,clock,rate,offset)};
 close(day(epoch,clock,rate,offset,entry),entry.day,'Entrada conserva fase');
 for(const delta of [0,.001,1,10,90]){
  const end=day(epoch,clock+delta,rate,offset,entry);close(end,entry.day+delta,'Incremento común');
  const restored=resume(epoch,clock+delta,rate,end);close(day(epoch,clock+delta,rate,restored),end,'Salida sin salto');
  close(day(epoch,clock+delta+1,rate,restored)-end,rate,'Recupera ritmo individual');
 }
}
for(const epoch of [0,2.4,14])for(const rotationDegrees of [0,32,175])for(const referenceSpin of [0,.8,4.1]){
 const motion={...orbit,rotationDegrees},reference=pos(motion,epoch);
 const facing=rotY(scale(unit(reference),-1),-referenceSpin);
 for(let i=0;i<=120;i++){
  const current=pos(motion,epoch+motion.periodDays*i/120);
  const currentSpin=spin(referenceSpin,reference,current,0);
  for(const side of [-1,1]){
   const normal=rotY(scale(facing,side),currentSpin);
   const g=geometry(current,normal,.2,1);check(g,'Geometría válida');
   const h=horizon(g.direction,normal,X,Z,g.angularRadiusRadians);check(h,'Horizonte válido');
   close(h.elevation,side*Math.PI/2,'Anfitrión fijo en hemisferio',1e-7);
   check(h.state===(side===1?'ABOVE':'BELOW'),'Visibilidad física');
   check(render(h.state)===(side===1),'No hacer visible planeta oculto');
   close(len(sub(g.observer,current)),.2,'Observador físico');
  }
 }
}
for(const eccentricity of [0,.1,.45])for(const inclinationDegrees of [0,14,35])for(const tilt of [0,.18,.4]){
 const motion={...orbit,eccentricity,inclinationDegrees};const reference=pos(motion,3.8),referenceSpin=1.2;
 const toLocal=(p,s)=>rotY(rotZ(p,-tilt),-s);
 const initial=toLocal(reference,referenceSpin),initialLongitude=Math.atan2(initial.z,initial.x);
 for(let i=0;i<=100;i++){
  const current=pos(motion,3.8+i*motion.periodDays/100),local=toLocal(current,spin(referenceSpin,reference,current,tilt));
  close(wrap(Math.atan2(local.z,local.x)-initialLongitude),0,'Sin deriva de longitud sincrónica');
 }
}
for(const [elev,state] of [[.5,'ABOVE'],[.05,'PARTIAL'],[-.05,'PARTIAL'],[-.1,'TANGENT'],[-.2,'BELOW']]){
 const h=horizon(v(0,Math.sin(elev),Math.cos(elev)),Y,X,Z,.1);check(h.state===state,'Clase de horizonte');close(h.elevation,elev,'Elevación');close(h.azimuth,0,'Azimut');
}
check(horizon(Y,Y,X,Z,.1).azimuth===null,'Cenit sin azimut inventado');check(horizon(v(0,0,0),Y,X,Z,.1)===null,'Datos inválidos');
const states=new Set();for(let i=0;i<=100;i++){
 const p=pos(orbit,orbit.periodDays*i/100),normal=rotY(scale(unit(pos(orbit,0)),-1),-4*Math.PI*i/100),g=geometry(p,normal,.2,1);states.add(horizon(g.direction,normal,X,Z,g.angularRadiusRadians).state);
}
check(states.has('ABOVE')&&states.has('BELOW')&&states.has('PARTIAL'),'Rotación independiente: salida y puesta');
for(const r of [.5,1,5,15])for(let rank=1;rank<=10;rank++)for(const d of [2,3,5,20,100,1000])for(const core of [1,1.04,1.15]){
 const a=angle(Math.asin(1/d),r,rank),p=projection(.001,10,a,core,core,[core*1.04,4]);check(p,'Disco sólido válido');close(Math.asin(p.scale*core/p.distance),a,'Magnificación de la envolvente');check(p.distance-p.scale*core>.001&&p.distance+p.scale*core<10,'Sin recorte del núcleo');check(a<=110*Math.PI/360,'Límite HF11R2');
}
check(sibling(.01)===.025,'Magnificación hermana intacta');
const preview=read('src/app/presentation/scientific-body-preview/scientific-body-preview.ts'),night=read(dir+'colsurf-n1-local-night.ts'),html=read('src/app/presentation/scientific-body-preview/scientific-body-preview.html');
check(preview.includes('binding.motion,this.lunarDayHF11R3(binding.moon)'),'Órbita visible usa reloj compartido');
check(preview.includes('localScientificMoonMotion(activeMoon,1),this.lunarDayHF11R3(activeMoon)'),'Anfitrión usa el mismo reloj');
check(preview.includes('geometry.observer.x,geometry.observer.y,geometry.observer.z'),'Anfitrión y hermanas comparten observador');
check(preview.includes('this.captureLunarPhasesHF11R3();')&&preview.includes('this.restoreLunarPhasesHF11R3();'),'Captura y restitución conectadas');
check(preview.includes('return hf11r3SynchronousSpin(')&&preview.includes('systemSceneBodyAxialTiltRadians(spin)'),'Rotación conectada a órbita');
check(preview.includes('nativeRadius:coreExtentRadius,coreExtentRadius'),'Escala sólida normalizada');
check(night.includes('hf11r3CanRender(moon.horizonHF11R3.state)'),'Visibilidad común con diagnóstico');
check(preview.includes('this.colonyProjectedMoonsN2.find(')&&preview.includes('const moons=this.colonyProjectedMoonsN2;'),'Centrado y dibujo comparten dirección');
check(night.includes('frustum.intersectsSphere(sphere)')&&night.includes('moonRenderStatesHF11R3.clear()'),'Diagnóstico de volumen y limpieza');
check(html.includes('DIAGNÓSTICO DEL PLANETA ANFITRIÓN')&&preview.includes('now-this.colonyHostDiagnosticTickHF11R3<250'),'Diagnóstico plegado y limitado');
for(const p of [dir+'colsurf-n2-hf11r3-astronomy.ts',dir+'colsurf-n2-hf11r3-astronomy.spec.ts',dir+'colsurf-n1-local-night.ts','src/app/presentation/scientific-body-preview/scientific-body-preview.ts']){
 const ast=ts.createSourceFile(p,read(p),ts.ScriptTarget.ES2022,true,ts.ScriptKind.TS);check(ast.parseDiagnostics.length===0,'Sintaxis '+p);
}
console.log(`GENESIS COLSURF.N2-HF11R3: ${n}/${n} comprobaciones numéricas y de integración estática correctas.`);
console.log('Casos sintéticos: reloj por luna, hemisferios, rotación, horizonte, magnificación, observador y contratos de integración. No certifica WebGL ni Shiaphor A-3 I.');
