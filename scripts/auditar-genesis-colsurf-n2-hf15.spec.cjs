'use strict';
// Executable signed-time contracts, with production orbit and eclipse engines.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/infrastructure/';
function load(p){const exports={};const out=ts.transpileModule(fs.readFileSync(path.join(root,p),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});assert.equal(out.diagnostics.length,0);vm.runInNewContext(out.outputText,{exports});return exports;}
const {HF12_SPEEDS,HF12_MAX_SPEED_INDEX,hf12AdvanceClock:advance,hf12RelativeSpeed:rate}=load(dir+'colsurf-n2-hf12-clock.ts');
const cadence=load(dir+'colsurf-n1r3-sky-cadence.ts'),astro=load(dir+'colsurf-n2-hf11r3-astronomy.ts'),{SystemOrbitalMotionEngine:orbit}=load('src/app/simulation/orbital/system-orbital-motion-engine.ts');
const {hf14Eclipse:eclipse}=load(dir+'colsurf-n2-hf14-eclipses.ts');
let count=0;const check=(x,m)=>{assert.ok(x,m);count++;};const close=(a,b,m,t=1e-9)=>check(Math.abs(a-b)<=t,`${m}: ${a} / ${b}`);
check(HF12_SPEEDS.map(x=>x.factor).join(',')==='1,12,60,240,720,2880','Seis niveles');check(HF12_MAX_SPEED_INDEX===5,'Límite máximo');check(HF12_SPEEDS[4].cycle==='2 minutos','×720');
const motion={id:'HF15',semiMajorAxisAu:8,eccentricity:.12,periodDays:4,rotationDegrees:32,inclinationDegrees:17,epochMeanAnomalyDegrees:73};
const pos=(m,d)=>{const p=orbit.positionAtSimulationDay(m,d);return {x:p.xAu,y:p.yAu,z:p.zAu};};
const sample=(t,c)=>{const d=cadence.colsurfN1R5SimulationDayAtElapsed(c,t),a=astro.hf11r3OrbitalDay(90,d,.3,0,{clock:100,day:11}),b=astro.hf11r3OrbitalDay(90,d,1.3,0,{clock:100,day:28});const p=pos(motion,a),q=pos({...motion,id:'sister',periodDays:15,semiMajorAxisAu:19},b);return [d,cadence.colsurfN1R3SkySpinRadians(c,d),a,b,p.x,p.y,p.z,q.x,q.y,q.z,astro.hf11r3SynchronousSpin(.3,pos(motion,11),p,.12)];};
for(const period of [4,24,318.913,2400]){
 const c=cadence.colsurfN1R3CreateSkyCadence({rotationPeriodHours:period},100,.6);
 for(let i=0;i<6;i++)for(const fps of [30,60,120,144])for(const direction of [-1,1]){
  let t=0;for(let f=0;f<3*fps;f++)t=advance(t,1/fps,i,false,direction).astronomicalSeconds;
  close(t,direction*3*rate(i),'Factor firmado independiente de FPS',1e-10);
  const expected=sample(direction*3*rate(i),c);sample(t,c).forEach((v,j)=>close(v,expected[j],'Estado orbital firmado',1e-9));
  for(let f=0;f<3*fps;f++)t=advance(t,1/fps,i,false,-direction).astronomicalSeconds;
  close(t,0,'Ida y vuelta',1e-10);const initial=sample(0,c);sample(t,c).forEach((v,j)=>close(v,initial[j],'Restauración geométrica',1e-9));
 }
 for(let k=0;k<100;k++){
  let t=-k*.123;const start=t,steps=[];
  for(let j=0;j<20;j++){
   const dt=(j+1)*.031,index=(j+k)%6,dir=(j+k)%3===0?-1:1,paused=(j+k)%7===0;
   steps.push({dt,index,dir,paused});const next=advance(t,dt,index,paused,dir);
   close(next.astronomicalSeconds,t+(paused?0:dt*rate(index)*dir),'Continuidad por tramos',1e-12);
   close(next.realDeltaSeconds,dt,'Tiempo de interacción no firmado',0);t=next.astronomicalSeconds;
   close(advance(t,0,index,false,-dir).astronomicalSeconds,t,'Inversión sin salto',0);
   close(advance(t,30,index,false,dir).astronomicalSeconds,t,'Suspensión descartada',0);
  }
  for(const s of steps.reverse())t=advance(t,s.dt,s.index,s.paused,-s.dir).astronomicalSeconds;
  close(t,start,'Secuencia inversa recupera tiempo',1e-10);const expected=sample(start,c);sample(t,c).forEach((v,j)=>close(v,expected[j],'Secuencia inversa recupera geometría',1e-9));
 }
 const d=cadence.colsurfN1R5SimulationDayAtElapsed(c,-100000);
 check(d<0,'Se permite un día simulado anterior a cero');
 check(sample(-100000,c).every(Number.isFinite),'Órbitas y giro finitos en día negativo');
 for(const [initial,r] of [[11,.3],[28,1.3],[47,.06]]){
  const day=astro.hf11r3OrbitalDay(90,d,r,0,{clock:100,day:initial});
  const offset=astro.hf11r3ResumeOffset(90,d,r,day);
  close(astro.hf11r3OrbitalDay(90,d,r,offset),day,'Fase al salir desde el pasado',1e-8);
 }
}
const vec=a=>({x:Math.sin(a),y:0,z:Math.cos(a)}),stars=[{id:'A',direction:vec(-.02),angularRadius:.01,distance:1000},{id:'B',direction:vec(.02),angularRadius:.01,distance:1000}];
const light=t=>{const host={id:'host',direction:vec(t*.01),angularRadius:.04,distance:10};const a=eclipse(stars[0],[host]).transmission,b=eclipse(stars[1],[host]).transmission;return [a,b,.8*a+.2*b];};
let t=-8;const history=[light(t)];for(let j=0;j<64;j++){t=advance(t,.25,5,false,1).astronomicalSeconds;history.push(light(t));}
check(history.some(s=>s[2]===0),'Totalidad doble');check(history.some(s=>s[0]>0&&s[0]<1),'Parcial A');check(history.some(s=>s[1]>0&&s[1]<1),'Parcial B');
for(let j=63;j>=0;j--){t=advance(t,.25,5,false,-1).astronomicalSeconds;light(t).forEach((v,k)=>close(v,history[j][k],'Secuencia HF14 en sentido inverso',1e-12));}
close(t,-8,'Retorno exacto eclipse',0);
const preview=fs.readFileSync(path.join(root,'src/app/presentation/scientific-body-preview/scientific-body-preview.ts'),'utf8');
check((preview.match(/this\.colonyTimeDirectionHF15\.set\(1\)/g)||[]).length===3,'Reinicio de dirección en entrada, salida y reconstrucción');
console.log(`GENESIS COLSURF.N2-HF15: ${count}/${count} comprobaciones correctas (reloj, órbitas, giro, eclipse y contrato de reinicio).`);
