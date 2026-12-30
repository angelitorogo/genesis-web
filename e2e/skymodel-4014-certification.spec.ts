import {test,expect} from '@playwright/test';
import {readFileSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname,join,resolve,sep} from 'node:path';
import * as ts from 'typescript';

// Controlled WebGL fixture with the actual GENESIS stellar materials and
// physical eclipse/clock authorities. It is not a full Angular lifecycle test.
test('40.14: dos vistas, eclipse reversible y liberación de recursos estelares',async({page},testInfo)=>{
 test.setTimeout(120000);
 const require=createRequire(join(process.cwd(),'package.json'));
 const threeBuild=dirname(require.resolve('three'));
 const prefix='http://localhost:4200/__skymodel4014__/';const app=resolve('src/app');
 await page.route(`${prefix}**`,async route=>{
  const relative=decodeURIComponent(new URL(route.request().url()).pathname.split('/__skymodel4014__/')[1]??'');
  if(relative==='index.html')return route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="es"><head><script type="importmap">{"imports":{"three":"${prefix}lib/three.module.js"}}</script></head><body></body></html>`});
  if(/^lib\/three(?:\.[a-zA-Z0-9_-]+)+\.js$/.test(relative))return route.fulfill({contentType:'application/javascript',body:readFileSync(join(threeBuild,relative.slice(4)),'utf8')});
  const file=resolve(app,relative+(relative.endsWith('.ts')?'':'.ts'));if(!file.startsWith(app+sep)||!existsSync(file))return route.abort();
  return route.fulfill({contentType:'application/javascript',body:ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText});
 });
 await page.goto(`${prefix}index.html`);
 const result=await page.evaluate(async({prefix})=>{
  const THREE:typeof import('three')=await import(`${prefix}lib/three.module.js`);
  const {createSurfaceStarResourcesSURF2,createSurfaceStarVisualSURF2}:typeof import('../src/app/presentation/infrastructure/colsurf-starvis-surf2')=await import(`${prefix}presentation/infrastructure/colsurf-starvis-surf2`);
  const {hf14Eclipse}:typeof import('../src/app/simulation/astronomy/sky-eclipse-4014')=await import(`${prefix}simulation/astronomy/sky-eclipse-4014`);
  const {bindVisualSkyClock407,releaseVisualSkyClock407,visualSkyClockStats4014}:typeof import('../src/app/simulation/astronomy/sky-clock-407')=await import(`${prefix}simulation/astronomy/sky-clock-407`);
  const renderer=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});renderer.setSize(256,256,false);renderer.toneMapping=THREE.NoToneMapping;renderer.setClearColor(0,1);
  const errors:string[]=[];renderer.debug.checkShaderErrors=true;renderer.debug.onShaderError=(gl,p,v,f)=>errors.push([gl.getProgramInfoLog(p),gl.getShaderInfoLog(v),gl.getShaderInfoLog(f)].join('\n'));
  const camera=new THREE.PerspectiveCamera(60,1,.1,20);camera.position.z=3;camera.updateMatrixWorld(true);
  const empty=new THREE.Scene();const read=()=>{const gl=renderer.getContext(),p=new Uint8Array(256*256*4);gl.readPixels(0,0,256,256,gl.RGBA,gl.UNSIGNED_BYTE,p);return p;};
  const equal=(a:Uint8Array,b:Uint8Array)=>a.every((n,i)=>n===b[i]);
  const energy=(a:Uint8Array)=>a.reduce((n,x,i)=>n+(i%4===3?0:x),0);
  const snapshot={universeSeed:'4014-webgl',generatorVersionCode:3,proceduralIdentity:'sistema',simulation:{epochSimulationDay:0,playbackDaysPerRealSecond:1}};
  const star={id:'A',label:'Estrella A',radiusScene:.35,opticalRadiusScene:.35,lightIntensity:2,sourceEffectiveTemperatureKelvin:4400,starvisFamily:'K' as const,colorHex:'#df946a'};
  const eclipse=hf14Eclipse({id:'s',direction:{x:0,y:0,z:1},angularRadius:.01,distance:2},[{id:'b',direction:{x:0,y:0,z:1},angularRadius:.02,distance:1}]);
  const counts=()=>({geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,programs:renderer.info.programs?.length??0});
  const samples:{geometries:number;textures:number;programs:number}[]=[],checks:{sameClock:boolean;stableOther:boolean;restored:boolean;dark:boolean;lit:boolean;released:boolean}[]=[],times:number[]=[];
  try{
   for(let i=0;i<13;i++){
    const start=performance.now();const a=bindVisualSkyClock407(null,snapshot)!,b=bindVisualSkyClock407(null,snapshot)!;
    const ar=createSurfaceStarResourcesSURF2(),br=createSurfaceStarResourcesSURF2(),av=createSurfaceStarVisualSURF2(star,ar),bv=createSurfaceStarVisualSURF2(star,br);
    const sa=new THREE.Scene(),sb=new THREE.Scene();sa.add(...av.objects);sb.add(...bv.objects);
    const update=(v:typeof av,visible:boolean,transmission:number)=>v.update(.7,80,.008,visible,transmission,transmission,0,0);
    try{
     a.jump(123,performance.now());update(av,true,1);update(bv,true,1);
     renderer.render(sa,camera);const initial=read();renderer.render(sb,camera);const other=read();
     update(av,eclipse.transmission>0,eclipse.transmission);renderer.render(sa,camera);const dark=energy(read())===0;
     renderer.render(sb,camera);const stableOther=equal(other,read());
     update(av,true,1);renderer.render(sa,camera);const restored=equal(initial,read());
     checks.push({sameClock:a===b&&b.read(performance.now())===123,stableOther,restored,dark,lit:energy(initial)>0,released:false});
    }finally{sa.clear();sb.clear();av.dispose();bv.dispose();ar.dispose();br.dispose();releaseVisualSkyClock407(a);releaseVisualSkyClock407(b);}
    renderer.render(empty,camera);renderer.renderLists.dispose();samples.push(counts());checks[checks.length-1]!.released=visualSkyClockStats4014().owners===0;times.push(performance.now()-start);
   }
   return {errors,samples,checks,times};
  }finally{renderer.dispose();renderer.forceContextLoss();}
 },{prefix});
 expect(result.errors).toEqual([]);
 for(const c of result.checks)expect(Object.values(c).every(Boolean)).toBe(true);
 // First pass warms the internal shared sprite geometry. Subsequent passes
 // must not accumulate geometry, textures or shader programs.
 for(const sample of result.samples.slice(1))expect(sample).toEqual(result.samples[0]);
 await testInfo.attach('40.14-recursos-y-tiempos-webgl',{body:JSON.stringify(result,null,2),contentType:'application/json'});
});
