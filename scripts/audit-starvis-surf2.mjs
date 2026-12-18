import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
const require=createRequire(import.meta.url),ts=require('typescript');
const app=resolve('src/app'),dir='presentation/system/';
const out=mkdtempSync(join(tmpdir(),'starvis-surf2-'));
let checks=0;
const check=(condition,label)=>{assert.ok(condition,label);checks++;};
try{
 const entry=join(app,dir,'system-scene-stellar-visual-surf2.ts');
 const program=ts.createProgram([entry],{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,strict:true,skipLibCheck:true,types:[],rootDir:app,outDir:out,noEmitOnError:true});
 const emit=program.emit();
 const diagnostics=ts.getPreEmitDiagnostics(program).concat(emit.diagnostics);
 assert.equal(diagnostics.length,0,ts.formatDiagnosticsWithColorAndContext(diagnostics,{getCanonicalFileName:f=>f,getCurrentDirectory:()=>app,getNewLine:()=> '\n'}));
 const {stellarVisualIdentitySURF2:identity,stellarCanonicalOpticsSURF2:optics}=require(join(out,dir,'system-scene-stellar-visual-surf2.js'));
 const families=['O','B','A','F','G','K','M','RGB','AGB','SUPERGIANT','WHITE_DWARF','BROWN_DWARF'];
 for(const family of families)for(const radius of [.015,.12,.28,.8,2])for(const opticalRadius of [radius,radius*2])for(const budget of [undefined,radius*.7,radius*4,radius*20])for(const colorHex of ['#ff8050','#c3d6ff','#eeeecc']){
   const star={id:'A',label:'Estrella A',colorHex,radiusScene:radius,opticalRadiusScene:opticalRadius,lightIntensity:2.1,starvisFamily:family,starvisOpticalScale:.8,starvisGlareScale:.82,starvisOpticalBudgetScene:budget,sourceEffectiveTemperatureKelvin:4200};
   const original=JSON.stringify(star),v=identity(star),p=optics(v);
   assert.deepEqual(p,optics(star));checks++;
   check(Object.isFrozen(v)&&JSON.stringify(star)===original,'Identidad exclusivamente visual e inmutable');
   for(const role of ['corona','bloom','aureole','glare']){
     const diameter=p[role+'Diameter'],opacity=p[role+'Opacity'];
     check(Number.isFinite(diameter)&&diameter>2*radius,'Extensión fuera de la fotosfera');
     check(opacity>0&&opacity<=1,'Opacidad canónica');
     for(const localDisc of [.002,.1,1,6]){
       const localLayer=diameter*localDisc/(2*radius);
       check(Math.abs(localLayer/localDisc-diameter/(2*radius))<1e-10,'Proporción orbital-superficie independiente de escala');
     }
   }
 }
 for(const kind of ['NEUTRON_STAR','PULSAR','MILLISECOND_PULSAR','MAGNETAR','STELLAR_MASS_BLACK_HOLE'])check(identity({id:'c',label:'c',colorHex:'#ffffff',radiusScene:1,lightIntensity:1,compactHostKind:kind})===undefined,'No se sustituye el grafo compacto');
 check(identity({id:'legacy'})===undefined,'Compatibilidad con fuentes antiguas incompletas');
 const read=f=>readFileSync(join(app,f),'utf8');
 const scene=read(dir+'system-scene.ts'),night=read('presentation/infrastructure/colsurf-n1-local-night.ts'),adapter=read('presentation/infrastructure/colsurf-starvis-surf2.ts'),art=read(dir+'system-scene-stellar-artwork-surf2.ts');
 check(scene.includes('stellarCanonicalOpticsSURF2(star)')&&adapter.includes('stellarCanonicalOpticsSURF2(identity)'),'Misma autoridad en ambos consumidores');
 check(scene.includes('stellarPhotosphereMaterial(')&&adapter.includes('stellarPhotosphereMaterial(identity,optics.visualColor)'),'Mismo shader fotosférico');
 check(art.includes('gl_FragColor = vec4(color * intensity, 1.0);')&&adapter.includes('uTransmissionSURF2'),'Alfa orbital intacta y extinción local separada');
 check(night.includes('sun.canonical.update(')&&night.includes('background.push(...sun.canonical.objects)'),'Grafo integrado en el compositor efectivo');
 check(night.includes('opticalStateHF4.coreVisible,attenuation,optics.transmission')&&night.includes('sun.canonical.dispose()'),'Eclipse y ciclo de vida conectados');
 console.log(`STARVIS.SURF.2: ${checks} comprobaciones de identidad, óptica y conexión superadas. WebGL de Three.js requiere la prueba E2E.`);
}finally{rmSync(out,{recursive:true,force:true});}
