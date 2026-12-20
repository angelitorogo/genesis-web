'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/infrastructure/';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
require.extensions['.ts']=(m,p)=>{const out=ts.transpileModule(fs.readFileSync(p,'utf8'),{fileName:p,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});assert.equal(out.diagnostics.length,0);m._compile(out.outputText,p);};
const {hostIlluminatedTintHF5R1:tint,hostLightChromaHF5R1:lightChroma,hostTerrainChromaHF5R1:terrainChroma,hostLumaHF5R1:luma,sampleHostAtlasHF5R1:sample}=require('../'+dir+'host-reflection-chroma-hf5r1.ts');
const {hf11r4LinearHex:hex}=require('../'+dir+'colsurf-n2-hf11r4-optics.ts');
const {hf11r5Reflection:shine,hf11r5ReflectionLights:lights}=require('../'+dir+'colsurf-n2-hf11r5-optics.ts');
const {hostTerrainGainsHF5:gains,patchHostTerrainFillHF5:patch}=require('../'+dir+'host-night-fill-hf5.ts');
let count=0;const ok=(b,msg)=>{assert.ok(b,msg);count++;},close=(a,b,msg)=>ok(Math.abs(a-b)<1e-10,msg);
const z={x:0,y:0,z:1},north={x:0,y:1,z:0},south={x:0,y:-1,z:0};
const src=(direction=z,gain=1,colorHex='#ffffff')=>({direction,gain,colorHex});
const texture=rgb=>sample(Uint8Array.from({length:64*32*4},(_,i)=>rgb[i%4]??255),64,32,true);
const mult=(a,b)=>({r:a.r*b.r,g:a.g*b.g,b:a.b*b.b});
const palette=['#ff0000','#00ff00','#0000ff','#ffff00','#ff8327','#ae4738','#287ac6','#80aa65','#9a16d0','#ffffff','#999999','#000000'].map(hex);
for(const reference of palette)for(const incident of palette)for(const material of [...palette,{r:.03,g:.18,b:.075},{r:2,g:1,b:.1}]){
  const out=terrainChroma(material,incident,reference),lamp=lightChroma(incident,reference);
  ok([out.r,out.g,out.b,lamp.r,lamp.g,lamp.b].every(v=>Number.isFinite(v)&&v>=-1e-12),'RGB finito');
  if(luma(incident)>0)close(luma(out),luma(mult(material,reference)),'Luminancia de recuperación HF5');
  close(luma(lamp),luma(reference),'Luminancia neutra de luces originales');
  ok(Math.max(lamp.r,lamp.g,lamp.b)<=3+1e-12,'RGB HDR acotado');
}
const red=texture([175,65,46,255]),green=hex('#42945a'),material={r:.03,g:.18,b:.075};
const r=tint(red,z,[src()]);ok(r.r===1&&r.g<.2&&r.b<.1,'Atlas rojo en lugar de proxy verde');
const surface=terrainChroma(material,r,green);ok(surface.r>2*surface.g&&surface.r>2*surface.b,'Caso reportado: suelo verde recibe rojo');
for(const rgb of [[175,65,46],[40,122,198],[90,155,60],[200,170,45],[100,40,180],[220,220,220]]){
 const a=texture(rgb);ok(a.samples.length===288,'Muestreo acotado');
 const c=hex('#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('')),peak=Math.max(c.r,c.g,c.b);
 for(let k=0;k<80;k++){
   const theta=k*Math.PI/80,observer={x:Math.sin(theta),y:0,z:Math.cos(theta)};
   const q=tint(a,observer,[src(observer)]);
   for(const channel of ['r','g','b'])close(q[channel],c[channel]/peak,'Color estable al girar');
   ok(tint(a,observer,[src(observer,0)])===null,'Eclipse total sin cromática nueva');
   const physical=shine(.02,0,observer,.25,green,[src(observer)]),before=JSON.stringify(physical);
   const ql=lightChroma(q,physical.color);close(luma(ql),luma(physical.color),'Color no modifica energía');
   ok(JSON.stringify(physical)===before,'Estado científico no mutado');
   const g=gains(physical,1);ok(g.directional>=0&&g.hemisphere>=0&&lights(physical.visual01).hemisphere>=g.hemisphere,'Ganancias HF5 intactas');
 }
}
const dual=Uint8Array.from({length:64*32*4},(_,i)=>[i<64*16*4?220:12,20,i<64*16*4?12:220,255][i%4]);
const a=sample(dual,64,32,true),b=sample(dual,64,32,false);
const n=tint(a,north,[src(north)]),s=tint(a,south,[src(south)]);ok(n.r>3*n.b&&s.b>3*s.r,'Cara observable');
ok(tint(b,north,[src(north)]).b>.9,'Orientación UV flipY');
let previous=null;for(let i=0;i<=720;i++){
 const theta=i*Math.PI/360,eye={x:0,y:Math.cos(theta),z:Math.sin(theta)},c=tint(a,eye,[src(eye)]);
 if(previous)ok(Math.max(...['r','g','b'].map(k=>Math.abs(c[k]-previous[k])))<.06,'Transición angular continua');previous=c;
}
const white=texture([220,220,220]);const redStar=tint(white,z,[src(z,1,'#ff4400'),src(z,0,'#0000ff')]),blueStar=tint(white,z,[src(z,0,'#ff4400'),src(z,1,'#0000ff')]);
ok(redStar.r===1&&redStar.b===0&&blueStar.b===1&&blueStar.r===0,'Espectros y eclipses independientes');
ok(tint(white,z,[src({x:0,y:0,z:-1})])===null,'Fase nueva sin cromática');
ok(sample(new Uint8Array(4),64,32,true)===null,'Atlas inválido');
// Regression with actual GASVIS palettes, not a mock baseColorHex.
const {buildSystemSceneGiantAtmospherePresentationV1:atmosphere}=require('../src/app/presentation/system/system-scene-giant-atmosphere-presentation.ts');
const {buildSystemSceneGiantAtmosphereTextureV1:gas}=require('../src/app/presentation/system/system-scene-giant-atmosphere-texture.ts');
const giant=atmosphere({planetType:'GAS_GIANT',massEarth:220,radiusEarth:10.2,densityGramsPerCubicCentimeter:1.2,envelopeMassFraction01:.65,iceBearingFractionOfSolids01:.65,rotationPeriodHours:12,equilibriumTemperatureKelvin:120,referenceBondAlbedo01:.42,retainedMeanMolarMassGramsPerMole:2.4,retainedGasComposition:[{gas:'HYDROGEN',moleFraction01:.76},{gas:'HELIUM',moleFraction01:.18},{gas:'METHANE',moleFraction01:.06}]});
const seen=new Set();for(let i=0;i<32;i++){
 const t=gas({systemIdentity:'HF5R1',planetId:'G'+i,atmosphere:giant,visualSeedUint32:i*2654435761>>>0});
 const p=sample(t.albedoRgba,t.width,t.height,true),c=tint(p,z,[src()]);
 ok(c&&Math.max(c.r,c.g,c.b)===1,'Atlas GASVIS real');ok(JSON.stringify(c)===JSON.stringify(tint(p,z,[src()])),'Determinismo');
 seen.add(['r','g','b'].sort((a,b)=>c[b]-c[a])[0]);
}
ok(seen.size===3,'Paletas GASVIS con dominantes variadas');
const shader=patch('#include <common>\nvoid main(){\n#include <opaque_fragment>\n}');
ok(shader.includes('hostTargetYHF5R1/hostActualYHF5R1')&&shader.includes('min(0.045,')&&shader.includes('outgoingLight+=hostRecoveryHF5R1*hostEnergyHF5*hostLocalHF5'),'GLSL conserva presupuesto y luminancia');
const preview=read('src/app/presentation/scientific-body-preview/scientific-body-preview.ts'),night=read(dir+'colsurf-n1-local-night.ts'),terrain=read(dir+'colvis3-native-terrain-t7i.ts');
ok(preview.includes('sampleHostAtlasHF5R1(hostImageHF5R1.data')&&preview.includes('coreExtentRadius,hostAtlasHF5R1'),'Atlas de la malla anfitriona');
ok(night.includes('hostIlluminatedTintHF5R1(atlas,eye,lights)')&&night.includes('effectivePowerHF5R1=reflectedPower.map')&&night.includes('hostTerrainGainsHF5(localReflectionHF5R2,darkness)'),'Mismos eclipses, visibilidad y ganancia');
ok(night.includes('planetshine.intensity=reflectedGains.directional')&&night.includes('planetshineFill.intensity=reflectedGains.hemisphere'),'Potencias originales');
ok(terrain.includes('uHostTerrainReferenceColorHF5R1:{value:hostReferenceColorHF5R1}')&&terrain.includes('hostGainsHF5.set(0,0)'),'Uniforme cromático independiente y limpieza');
console.log(`GENESIS 40.1-HF5R1: ${count} comprobaciones numéricas y de integración estática superadas.`);
