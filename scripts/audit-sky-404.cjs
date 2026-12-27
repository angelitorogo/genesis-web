'use strict';
// Actual production optical, atmosphere adapter, lighting gate and cloud code.
// Three.js light objects are small CPU doubles; no WebGL claim.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),cache=new Map();
class Vector3{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}lengthSq(){return this.x**2+this.y**2+this.z**2;}normalize(){const n=Math.sqrt(this.lengthSq());this.x/=n;this.y/=n;this.z/=n;return this;}}
class Color{constructor(r=1,g=1,b=1){if(typeof r==='string')this.set(r);else this.setRGB(r,g,b);}set(h){const n=parseInt(h.slice(1),16),lin=x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;};return this.setRGB(lin(n>>16&255),lin(n>>8&255),lin(n&255));}setRGB(r,g,b){Object.assign(this,{r,g,b});return this;}clone(){return new Color(this.r,this.g,this.b);}copy(c){return this.setRGB(c.r,c.g,c.b);}multiplyScalar(x){return this.setRGB(this.r*x,this.g*x,this.b*x);}multiply(c){return this.setRGB(this.r*c.r,this.g*c.g,this.b*c.b);}add(c){return this.setRGB(this.r+c.r,this.g+c.g,this.b+c.b);}}
class DirectionalLight{constructor(intensity){this.intensity=intensity;this.color=new Color();}}
class HemisphereLight extends DirectionalLight{constructor(intensity){super(intensity);this.groundColor=new Color(.2,.2,.2);}}
function load(relative){const file=path.resolve(root,relative);if(cache.has(file))return cache.get(file);const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(out.diagnostics?.length??0,0,file);const module={exports:{}};cache.set(file,module.exports);new Function('module','exports','require',out.outputText)(module,module.exports,id=>{if(id==='three')return {Vector3,Color,DirectionalLight,HemisphereLight,MathUtils:{degToRad:x=>x*Math.PI/180}};assert.ok(id.startsWith('.'),id);return load(path.relative(root,path.resolve(path.dirname(file),id+'.ts')));});return module.exports;}
const S=load('src/app/simulation/astronomy/sky-atmosphere-404.ts'),A=load('src/app/presentation/infrastructure/colsurf-atmosphere-404.ts'),M=load('src/app/presentation/system/system-scene-atmosphere-optical-science.ts'),G=load('src/app/presentation/infrastructure/colsurf-n2-stellar-horizon-occlusion.ts'),C=load('src/app/presentation/infrastructure/colsurf-n2-hf6-cloud-light.ts'),P=load('src/app/presentation/infrastructure/colsurf4-colonial-atmosphere.ts'),gas=load('src/app/domain/planetary/atmosphere-gas.ts').AtmosphereGas;
let n=0;const check=(x,m)=>{assert.ok(x,m);n++;},close=(a,b,tol=1e-10)=>check(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),`${a} != ${b}`),range=x=>check(Number.isFinite(x)&&x>=0&&x<=1,`fuera de rango ${x}`);
const env={moon:false,surfaceStyle:'rocky',iceCoverage01:.2,baseColorHex:'#999999',temperatureKelvin:288,atmospherePresent:true,atmosphereTintHex:'#7aa4d0',function:'RECONSTRUCTION',cloudCoverageFraction01:.8};
const earth=[{gas:gas.NITROGEN,moleFraction01:.79},{gas:gas.OXYGEN,moleFraction01:.21}],co2=[{gas:gas.CARBON_DIOXIDE,moleFraction01:1}],hydrogen=[{gas:gas.HYDROGEN,moleFraction01:1}];
const white={at450Nm:1,at550Nm:1,at650Nm:1};
for(const composition of [earth,co2,hydrogen])for(const pressure of [.001,1,20,600,101325,9e6,1e9])for(const gravity of [1.6,9.80665,25]){
  const surface={solidSurfaceAvailable:true,retainedSurfacePressurePascal:pressure,meanSurfaceTemperatureKelvin:288,retainedGasComposition:composition};
  const optical=A.colsurfAtmosphere404({...env,pressurePascal:pressure},6371000,surface,gravity,1,5772),column=optical.column;
  const science=M.buildAtmosphereOpticalScienceV1({columnKind:'SOLID_SURFACE',retainedGasComposition:composition,retainedSurfacePressurePascal:pressure,meanSurfaceTemperatureKelvin:288,surfaceGravityMetersPerSecondSquared:gravity,referenceBolometricFluxEarth:1,stellarEffectiveTemperatureKelvin:5772});
  check(column.status==='MOLECULAR','columna resuelta');check(JSON.stringify(column.rayleigh)===JSON.stringify(science.estimatedRayleighOpticalDepth),'paridad ATM-VIS');
  close(column.scaleHeightMeters,science.approximateScaleHeightKilometers*1000);check(column.densityKgM3>0,'densidad ideal');check(column.aerosols===null,'no aerosoles ficticios');
  const profile=P.colsurf4SkyProfile({...env,pressurePascal:pressure},optical.molecularTintHex);check(profile.hasAtmosphere,'presión positiva');
  const f=S.skyAtmosphereFrame404(column,0,profile.opticalDensity01),zen=S.skyAtmosphereRay404(f,Math.PI/2,white);
  close(zen.bandTransmission.at550Nm,Math.exp(-Math.min(745,column.rayleigh.at550Nm)));close(S.skyAirMass404(Math.PI/2,6371000,column.scaleHeightMeters),1);
  let last=0;
  for(const a of [0,.001,.02,.1,.4,1,Math.PI/2]){const r=S.skyAtmosphereRay404(f,a,white);range(r.estimatedTransmission01);check(r.estimatedTransmission01>=last-1e-12,'monotonía elevación');last=r.estimatedTransmission01;check(r.bandTransmission.at450Nm<=r.bandTransmission.at650Nm+1e-12,'Rayleigh');}
  for(const t of [2400,3500,5772,10000,30000])for(const h of [0,column.scaleHeightMeters,column.scaleHeightMeters*10,1e8])for(const a of [-.2,0,.03,.5,Math.PI/2]){
    const frame=S.skyAtmosphereFrame404(column,h,profile.opticalDensity01),r=S.skyAtmosphereRay404(frame,a,M.atmosphereStellarContinuumV1(t));
    close(frame.molecularFraction,Math.exp(-h/column.scaleHeightMeters));for(const x of [frame.skyFraction,frame.density01,r.directGain01,r.opticalTransmission01,...r.colorFilter,...r.scatter])range(x);
    check(a>=0?r.bandTransmission!==null:r.bandTransmission===null,'no inventar trayecto bajo horizonte');
    check(JSON.stringify(r)===JSON.stringify(S.skyAtmosphereRay404(frame,a,M.atmosphereStellarContinuumV1(t))),'determinismo');
  }
}
const base=A.colsurfAtmosphere404({...env,pressurePascal:101325},6371000,{solidSurfaceAvailable:true,retainedSurfacePressurePascal:101325,meanSurfaceTemperatureKelvin:288,retainedGasComposition:earth},9.80665,1,5772).column;
const vacuum=A.colsurfAtmosphere404({...env,pressurePascal:0},6371000).column,unknown=A.colsurfAtmosphere404({...env,moon:true,pressurePascal:null},6371000).column;
check(vacuum.status==='VACUUM');check(unknown.status==='UNRESOLVED');close(S.skyAtmosphereRay404(S.skyAtmosphereFrame404(vacuum,0,1),.1,null).directGain01,1);check(S.skyAtmosphereRay404(S.skyAtmosphereFrame404(unknown,0,1),.1,null).estimatedTransmission01===null);
check(S.skyAtmosphereRay404(S.skyAtmosphereFrame404(base,0,1),.1,null).scatter===null);check(S.skyAtmosphereFrame404(base,null,1).molecularFraction===null);
const aerosol={opticalDepth550:.4,exponent:1,scaleHeightMeters:1200,singleScatteringAlbedo01:.9,asymmetry:.7},haze={...base,aerosols:aerosol};
close(S.skyAtmosphereRay404(S.skyAtmosphereFrame404(haze,0,1),Math.PI/2,white).bandTransmission.at550Nm,Math.exp(-base.rayleigh.at550Nm-.4));check(S.skyMiePhase404(1,.7)>S.skyMiePhase404(-1,.7));check(S.skyMiePhase404(1,null)===null);
const up=new Vector3(0,1,0),weights=[.7,.2,.1],lights=weights.map(w=>new DirectionalLight(w));
for(const height of [0,8000,80000])for(const angles of [[.02,.5,Math.PI/2],[Math.PI/2,.2,.01]])for(const transmissions of [[0,1,.5],[1,1,1],[.5,0,1]]){
 const frame=S.skyAtmosphereFrame404(base,height,1),rays=angles.map((a,i)=>S.skyAtmosphereRay404(frame,a,M.atmosphereStellarContinuumV1([3500,5772,12000][i]))),sources=weights.map((w,i)=>({x:Math.cos(angles[i]),y:Math.sin(angles[i]),z:0,weight01:w,physicallyResolved:true,horizonTransmissionHF16:1,horizonDiffuseHF16:1,directTransmissionHF14:transmissions[i],diffuseTransmissionHF16:transmissions[i],atmosphereDirect404:rays[i].directGain01,atmosphereColor404:rays[i].colorFilter}));
 const gate=G.colsurfN2CreateStellarHorizonGate(lights,sources);gate.update(up,sources);
 for(let i=0;i<3;i++){close(lights[i].intensity,weights[i]*transmissions[i]*rays[i].directGain01);close(lights[i].color.b,rays[i].colorFilter[2]);}
 close(G.colsurfN2HF7Exposure(up,sources),weights.reduce((sum,w,i)=>sum+w*transmissions[i],0));
 const clouds=C.colsurfN2HF6CloudLightRGB(sources.map((s,i)=>({...s,r:1,g:1,b:1,direct01:transmissions[i],diffuse01:transmissions[i]})));
 close(clouds.b,.0025+.9975*weights.reduce((sum,w,i)=>sum+w*transmissions[i]*(.82*rays[i].directGain01*rays[i].colorFilter[2]+.18),0));
 gate.update(null);for(let i=0;i<3;i++){close(lights[i].intensity,weights[i]);close(lights[i].color.b,1);}
}
console.log(`GENESIS 40.4: ${n} comprobaciones numéricas superadas (ATM-VIS, columna, espectros, alturas, aerosoles explícitos, luces y nubes con dobles CPU).`);
