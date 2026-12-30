'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),base='src/app/';let count=0;
const ok=(x,m)=>{assert.ok(x,m);count++;},eq=(x,y)=>{assert.deepEqual(x,y);count++;};
function compile(f){const r=ts.transpileModule(fs.readFileSync(path.join(root,f),'utf8'),{fileName:f,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});eq(r.diagnostics?.length??0,0);return r.outputText;}
const mod={exports:{}};new Function('module','exports',compile(base+'simulation/astronomy/sky-phenomena-4013.ts'))(mod,mod.exports);const m=mod.exports;
const e={pressure:101325,temperature:270,molecular:true,column:1,oxygen:.2,nitrogen:.78,water:.01,cloud:.25,magnetic:{field:.7,wind:1},activity:.7,latitude:72,day:0,night:1,stellarElevation:0,stellarTransmission:1,irradiance:1};
const g={seed:'fixture',morphology:'SPIRAL',x:.5,y:.1,flattening:.8,concentration:.5,asymmetry:.2};
ok(m.atmosphericPhenomena4013(e).aurora>0);ok(m.atmosphericPhenomena4013(e).airglow>0);
for(const p of [{pressure:0},{pressure:null},{temperature:null},{molecular:false},{column:0}]){const r=m.atmosphericPhenomena4013({...e,...p});eq([r.aurora,r.halo,r.airglow],[0,0,0]);}
for(const p of [{magnetic:null},{activity:null},{latitude:null},{latitude:0},{night:0},{oxygen:0,nitrogen:0}])eq(m.atmosphericPhenomena4013({...e,...p}).aurora,0);
const d={...e,night:0,stellarElevation:.4};ok(m.atmosphericPhenomena4013(d).halo>0);for(const p of [{water:0},{cloud:0},{stellarElevation:-.1},{stellarTransmission:0},{temperature:500}])eq(m.atmosphericPhenomena4013({...d,...p}).halo,0);
for(const lat of [-90,-70,-45,0,45,70,90])for(const day of [-1000,-10,0,10,1000])for(const pressure of [0,1,1000,101325,300000]){const f={...e,latitude:lat,day,pressure},a=m.atmosphericPhenomena4013(f);eq(a,m.atmosphericPhenomena4013(f));for(const v of [a.aurora,a.halo,a.airglow])ok(Number.isFinite(v)&&v>=0&&v<=1);}
for(const pressure of [0,1000,101325,202650])for(let i=-20;i<=160;i++){const r=m.refraction4013(i/10*Math.PI/180,pressure,283,1);ok(Number.isFinite(r)&&r>=0&&r<=Math.PI/180);if(pressure===0||i< -10||i>150)eq(r,0);}
const earth=m.refraction4013(0,101325,283,1)*180/Math.PI;ok(Math.abs(earth-.483)<.01);eq(m.DEFAULT_PHENOMENA4013.refraction,false);
for(const morphology of ['SPIRAL','BARRED_SPIRAL','ELLIPTICAL','IRREGULAR','DWARF'])for(const x of [-.8,0,.8]){const f={...g,morphology,x},stars=m.galaxyStars4013(f);eq(stars.length,m.GALAXY_STAR_COUNT4013);eq(stars,m.galaxyStars4013({...f}));for(const star of stars){ok(Math.abs(Math.hypot(...star.direction)-1)<1e-10);ok(star.color.every(v=>v>=0&&v<=1));eq(Object.keys(star).sort(),['color','direction']);}}
eq(m.GALAXY_STAR_COUNT4013,1400);eq(m.galaxyDisplayGain4013(.5,0),0);ok(Math.abs(m.galaxyDisplayGain4013(.5,1)-.34)<1e-12);ok(m.galaxyDisplayGain4013(.5,.2)<m.galaxyDisplayGain4013(.5,1));
const pole=m.galaxyFrame4013(g).pole,band=f=>m.galaxyStars4013(f).filter(s=>Math.abs(s.direction.reduce((a,v,i)=>a+v*pole[i],0))<.25).length;ok(band(g)>band({...g,morphology:'ELLIPTICAL'}));ok(JSON.stringify(m.galaxyStars4013(g))!==JSON.stringify(m.galaxyStars4013({...g,x:-.5})));ok(m.unresolvedOptics4013().every(r=>r.value.includes('falta')));
for(const f of ['presentation/infrastructure/sky-phenomena-render-4013.ts','presentation/infrastructure/colsurf-n1-local-night.ts','presentation/scientific-body-preview/scientific-body-preview.ts','presentation/system/system-scene.ts','presentation/system/system-scene-snapshot.ts','simulation/astronomy/sky-phenomena-4013.spec.ts','presentation/infrastructure/sky-phenomena-render-4013.spec.ts'])compile(base+f);
const body={identity:'planet-A',radiusKm:6371,gravity:9.81,hydrogen:0};
const profile=m.auroraProfile4013(e,body);ok(profile!==null);
eq(profile,m.auroraProfile4013({...e,latitude:-80,day:-234,night:0},body));
for(const patch of [{pressure:0},{molecular:false},{temperature:null},{magnetic:null},{activity:null},{oxygen:0,nitrogen:0}])eq(m.auroraProfile4013({...e,...patch},body),null);
eq(m.auroraProfile4013(e,null),null);
eq(m.auroraProfile4013({...e,oxygen:1,nitrogen:0},body).spectrum,[1,0,0]);
eq(m.auroraProfile4013({...e,oxygen:0,nitrogen:1},body).spectrum,[0,1,0]);
eq(m.auroraProfile4013({...e,oxygen:0,nitrogen:.1},{...body,hydrogen:.9}).spectrum[2],1);
ok(m.auroraProfile4013({...e,magnetic:{field:.7,wind:40}},body).energy>profile.energy);
ok(m.auroraProfile4013({...e,magnetic:{field:.2,wind:1}},body).oval>profile.oval);
ok(m.auroraProfile4013(e,{...body,gravity:20}).upperKm<profile.upperKm);
eq(m.auroraProfile4013({...e,irradiance:100},body),profile);
ok(Math.abs(m.auroraActivity4013([{activity:.8,distanceAu:1},{activity:.2,distanceAu:2},{activity:null,distanceAu:.1}])-.68)<1e-12);
eq(m.auroraActivity4013([{activity:null,distanceAu:1}]),null);
const identities=new Set();
for(let i=0;i<64;i++)for(const radiusKm of [120,1000,6371,15000]){
  const b={...body,identity:'planet-'+i,radiusKm};const p=m.auroraProfile4013(e,b);
  ok(p.lowerKm>0&&p.upperKm>p.lowerKm&&p.upperKm<=radiusKm*.24+1e-8);
  ok(Math.abs(Math.hypot(...p.pole)-1)<1e-12&&Math.abs(Math.hypot(...p.east)-1)<1e-12);
  ok(Math.abs(p.pole.reduce((s,v,j)=>s+v*p.east[j],0))<1e-12);
  ok(p.spectrum.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
  ok(Number.isInteger(p.waves)&&Number.isInteger(p.filaments));
  if(radiusKm===6371)identities.add(JSON.stringify([p.pole,p.offset,p.fold]));
  for(const day of [-1e6,-10,0,10,1e6]){
    const input={...e,day};const gain=m.auroraDisplay4013(input,p,72);
    ok(Number.isFinite(gain)&&gain>0&&gain<=1);eq(gain,m.auroraDisplay4013(input,p,72));
    eq(m.auroraDisplay4013({...input,night:0},p,72),0);eq(m.auroraDisplay4013(input,p,0),0);
    const phase=m.auroraPhase4013(day,p.speed);ok(phase>=0&&phase<2*Math.PI);
  }
}
eq(identities.size,64);
const shader=fs.readFileSync(path.join(root,base+'presentation/infrastructure/sky-phenomena-render-4013.ts'),'utf8');
ok(!/\b(?:float|int|vec[234])\s+patch\b/.test(shader),'GLSL ES 3: patch es palabra reservada');
ok(shader.includes('auroraCurtainsHF4(d)'));ok(shader.includes('for(int i=0;i<24;i++)'));
ok(shader.includes('ribbonAverageHF4(prev.x,next.x,ribbonWidth)'));
ok(shader.includes('auroraSegmentHF4'));ok(shader.includes('circle*(auroraWaves.y*2.15)'));
// Everything outside the aurora implementation must remain byte-identical to HF3R1.
const start=shader.indexOf('    // HF4:'),end=shader.indexOf('    // Continuous noise',start);
ok(start>=0&&end>start);
const stable=(shader.slice(0,start)+shader.slice(end)).replace('auroraCurtainsHF4(d)','auroraCurtains(d)').replace(/\r\n/g,'\n');
eq(require('node:crypto').createHash('sha256').update(stable).digest('hex'),'4db38d86f0ecc28cc7582783caeec1c0066e7cdccb4c418b9ee503ac498505ff');
compile('e2e/sky-aurora-4013-hf4.spec.ts');
ok(shader.includes('exp(-x*x)'));ok(!shader.includes('smoothstep(0.78,0.2'));
console.log(`GENESIS 40.13: ${count} comprobaciones CPU y de sintaxis superadas`);
