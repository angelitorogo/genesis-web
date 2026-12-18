'use strict';
/** Compile and exercise the real optical module, not a duplicate formula. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),app=path.join(root,'src/app'),dir='presentation/infrastructure/';
const output=fs.mkdtempSync(path.join(os.tmpdir(),'genesis-hf13-'));
let checks=0;
const check=(condition,label)=>{assert.ok(condition,label);checks++;};
const close=(a,b,label,epsilon=1e-10)=>check(Math.abs(a-b)<=epsilon,label+`: ${a} / ${b}`);
try{
 const entry=path.join(app,dir+'colsurf-n2-hf13-stellar-optics.ts');
 const program=ts.createProgram([entry],{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,strict:true,skipLibCheck:true,types:[],rootDir:app,outDir:output,noEmitOnError:true});
 const result=program.emit();
 const diagnostics=ts.getPreEmitDiagnostics(program).concat(result.diagnostics);
 assert.equal(diagnostics.length,0,ts.formatDiagnosticsWithColorAndContext(diagnostics,{getCanonicalFileName:f=>f,getCurrentDirectory:()=>root,getNewLine:()=> '\n'}));
 const {hf13StellarOptics:optics,hf13DiffractionRGBA:texture}=require(path.join(output,dir+'colsurf-n2-hf13-stellar-optics.js'));
 const {STARVIS_DIFFRACTION_BEAMS:beams}=require(path.join(output,'presentation/system/system-scene-stellar-diffraction-profile.js'));
 assert.deepEqual(beams,[[0,158,5.4,.20,14],[Math.PI/2,226,5.8,.22,15],[0,172,1.15,.92,4.5],[Math.PI/2,232,1.15,.96,4.5],[Math.PI/4,105,.95,.48,3.2],[-Math.PI/4,105,.95,.48,3.2],[Math.PI/8,72,.72,.28,2.4],[Math.PI/8+Math.PI/2,72,.72,.28,2.4]]);checks++;
 const families=['O','B','A','F','G','K','M','RGB','AGB','SUPERGIANT','WHITE_DWARF','BROWN_DWARF',undefined];
 const compactKinds=['NEUTRON_STAR','PULSAR','MILLISECOND_PULSAR','MAGNETAR','STELLAR_MASS_BLACK_HOLE'];
 const variants=[...families.map(sourceStarvisFamily=>({sourceStarvisFamily})),...compactKinds.map(sourceCompactKind=>({sourceCompactKind}))];
 for(const identity of variants)for(const d of [.003,.01,.1,1,1.8])for(const w of [.00001,.001,.02,.1,.3,.7,1]){
  const input=Object.freeze({...identity,weight01:w});
  const evaluate=(alt=.4,atm=1,eclipse=1)=>optics(input,d,10,.012,840,alt,.005,atm,eclipse);
  const full=evaluate(),cap=Math.min(20*Math.tan(.22),.012*840*.34);
  const brown=identity.sourceStarvisFamily==='BROWN_DWARF',giant=['RGB','AGB','SUPERGIANT'].includes(identity.sourceStarvisFamily);
  for(const [key,min] of [['innerDiameter',brown?1.8:giant?2.8:2.4],['outerDiameter',brown?2.8:giant?4.2:3.8],['glareDiameter',brown?3.2:4.8]])
   check(full[key]>=d*min-1e-10&&full[key]<=Math.max(d*min,cap)+1e-10,'Envolvente óptica acotada con faldón exterior al disco');
  for(const key of ['innerOpacity','outerOpacity','glareOpacity']){
   check(full[key]>=0&&full[key]<=1,'Opacidad finita y acotada');
   close(evaluate(.4,.6,.4)[key],full[key]*.24,'Transmisiones ópticas independientes');
   close(evaluate(-.006)[key],0,'Ocultación física total');
   close(evaluate(.4,1,0)[key],0,'Eclipse total');
   if(identity.sourceCompactKind==='STELLAR_MASS_BLACK_HOLE')close(full[key],0,'Sin nuevo halo de agujero negro');
  }
  let previous=0;
  for(let i=0;i<=40;i++){
   const p=evaluate(-.005+.01*i/40,.7,.8);
   check(p.glareOpacity>=previous-1e-12,'Contacto progresivo');previous=p.glareOpacity;
  }
  check(input.weight01===w,'Datos de iluminación no mutados');
 }
 for(const identity of variants){
  let prior=0;
  for(let i=0;i<=100;i++){
   const p=optics({...identity,weight01:i/100},.1,10,.012,840,.5,.005,1,1);
   check(p.glareOpacity>=prior-1e-12,'Brillo aparente monótono');prior=p.glareOpacity;
  }
 }
 const size=256,a=texture(size),b=texture(size);assert.deepEqual(a,b);checks++;
 const alpha=(x,y)=>a[(y*size+x)*4+3];
 check(alpha(128,128)>220,'Núcleo óptico intenso');
 check(alpha(128,190)>alpha(150,185),'Destello axial');
 check(alpha(160,160)>alpha(164,150),'Destello diagonal');
 check(alpha(128,238)<alpha(128,190),'Difuminado radial');
 for(let i=0;i<size;i++)for(const [x,y] of [[i,0],[0,i],[i,size-1],[size-1,i]])check(alpha(x,y)===0,'Bordes transparentes');
 // STARVIS.SURF.1: sample real texture pixels outside the rendered core.
 // A bare sprite size alone is insufficient: the useful alpha must extend
 // beyond the disc even when the previous viewport budget was exhausted.
 const vm=require('node:vm');
 const nightSource=fs.readFileSync(path.join(app,dir+'colsurf-n1-local-night.ts'),'utf8');
 const sf=ts.createSourceFile('night.ts',nightSource,ts.ScriptTarget.Latest,true);
 const find=name=>{let result;function visit(n){if((ts.isVariableDeclaration(n)||ts.isFunctionDeclaration(n))&&n.name?.getText(sf)===name)result=n;ts.forEachChild(n,visit);}visit(sf);assert.ok(result,name);return result.getText(sf);};
 class DataTexture{constructor(data,width,height){this.image={data,width,height};}}
 const context={THREE:{DataTexture,RGBAFormat:1,SRGBColorSpace:'srgb',LinearFilter:1,LinearMipmapLinearFilter:2}};
 vm.runInNewContext(ts.transpileModule('const '+find('clamp')+';const '+find('smooth')+';'+find('sunTexture')+';globalThis.halo=sunTexture(true).image;globalThis.core=sunTexture(false).image;', {compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,context);
 const sample=(data,width,height,diameter,layer,radial,vertical=false)=>{
  const offset=radial*diameter/layer/2,x=Math.floor(width*(.5+(vertical?0:offset))),y=Math.floor(height*(.5+(vertical?offset:0)));
  return x>=0&&x<width&&y>=0&&y<height?data[(y*width+x)*4+3]/255:0;
 };
 const h=context.halo,c=context.core;
 for(const d of [1.8,2.4,4,8])for(const family of ['M','G','O','RGB','BROWN_DWARF']){
  const p=optics({weight01:1,sourceStarvisFamily:family},d,10,.012,836,.5,.09,1,1);
  close(sample(c.data,c.width,c.height,d,d,1.15),0,'Sin fotosfera exterior');
  const exterior=sample(h.data,h.width,h.height,d,p.innerDiameter,1.15)*p.innerOpacity+sample(h.data,h.width,h.height,d,p.outerDiameter,1.15)*p.outerOpacity;
  const beam=sample(a,size,size,d,p.glareDiameter,1.5,true)*p.glareOpacity;
  check(exterior>(family==='BROWN_DWARF'?.035:.10),'Halo visible fuera de la fotosfera');
  check(beam>(family==='BROWN_DWARF'?.025:.05),'Destello visible fuera de la fotosfera');
 }
 const d=1.8,p=optics({weight01:1,sourceStarvisFamily:'M'},d,10,.012,836,.5,.09,1,1);
 const oldCap=Math.max(d*1.35,Math.min(20*Math.tan(.22),.012*836*.34));
 const oldR=1.15*d/oldCap,oldHalo=(Math.exp(-oldR*oldR*6.8)*Math.max(0,1-oldR*oldR))*(.69+.39);
 const newHalo=sample(h.data,h.width,h.height,d,p.innerDiameter,1.15)*p.innerOpacity+sample(h.data,h.width,h.height,d,p.outerDiameter,1.15)*p.outerOpacity;
 check(newHalo>oldHalo*2,'Reproduce y corrige la compresión óptica anterior');
 console.log('STARVIS.SURF.1: contribución alfa exterior a 1.15 radios, antes='+oldHalo.toFixed(4)+' después='+newHalo.toFixed(4));
 const read=f=>fs.readFileSync(path.join(app,f),'utf8');
 const night=read(dir+'colsurf-n1-local-night.ts'),scene=read('presentation/system/system-scene.ts'),model=read('presentation/scientific/scientific-body-preview.ts');
 const artwork=read('presentation/system/system-scene-stellar-artwork-surf2.ts');
 check(artwork.includes('of STARVIS_DIFFRACTION_BEAMS')&&artwork.includes('drawDiffractionBeam(context, center, angle, length, width, opacity, blur)'),'Perfil compartido con STARVIS');
 check(model.includes('sourceCompactKind:star.compactHostKind')&&model.includes('sourceStarvisFamily:star.starvisFamily'),'Identidad óptica nativa');
 check(night.includes('sun.core.scale.set(presentation.renderedDiameter')&&night.includes('colsurfN2HF5OpticalFloorPixels(source.weight01)'),'Disco HF5 intacto');
 check(night.includes('sun.outerHalo.position.copy(sun.core.position)')&&night.includes('sun.glare.position.copy(sun.core.position)'),'Anclaje común sin reloj independiente');
 check(!night.includes('sun.opticalHorizon')&&!night.includes('sprite.material.clippingPlanes')&&!night.includes('hf11r4BindHorizon(core)')&&night.includes('eclipse,topographicOcclusionHF15R1)'),'HF15R1: disco y óptica sin planos artificiales; relieve en el compositor');
 check(night.includes('background.push(sun.outerHalo,sun.halo,sun.glare,sun.core)'),'Integración en compositor del fondo, no overlay global');
 check(night.includes('const eclipse=opticalStateHF4.haloTransmission')&&night.includes('sun.core.visible=opticalStateHF4.coreVisible'),'Eclipse existente');
 check(night.includes('sunGlareTexture.dispose()')&&night.includes('sun.outerHalo.material.dispose();sun.glare.material.dispose()'),'Liberación de recursos');
 console.log(`GENESIS COLSURF.N2-HF13: ${checks}/${checks} comprobaciones numéricas, de textura y de integración estática correctas.`);
 console.log('Pendiente: Vitest/Three.js real, Angular y WebGL.');
}finally{fs.rmSync(output,{recursive:true,force:true});}
