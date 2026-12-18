import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {basename,dirname,join} from 'node:path';
import * as ts from 'typescript';
import type {BufferGeometry,Scene,ShaderMaterial,WebGLRenderer,Camera} from 'three';

// Real GPU coverage of production radial indices and alternating chunk LODs.
// This controlled fixture deliberately has no physical shadows or atmosphere.
// It tests the new normal fragment, not the entire terrain material pipeline.
test('39.9: continuidad gráfica de LOD y dos contextos independientes',async({page})=>{
 const require=createRequire(join(process.cwd(),'package.json'));
 const threeBuild=dirname(require.resolve('three'));
 const prefix='http://localhost:4200/__surface399__/';
 const names=['surface-terrain-detail-39','surface-chunks-398','surface-terrain-normal-399'];
 const modules=new Map(names.map(name=>[name,ts.transpileModule(readFileSync(join(process.cwd(),'src/app/presentation/infrastructure',name+'.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText]));
 await page.route(`${prefix}**`,async route=>{
  const name=basename(new URL(route.request().url()).pathname);
  if(name==='index.html')await route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="es"><body></body></html>'});
  else if(modules.has(name))await route.fulfill({contentType:'application/javascript',body:modules.get(name)!});
  else if(/^three(?:\.[a-zA-Z0-9_-]+)+\.js$/.test(name))await route.fulfill({contentType:'application/javascript',body:readFileSync(join(threeBuild,name),'utf8')});
  else await route.abort();
 });
 await page.goto(`${prefix}index.html`);
 const result=await page.evaluate(async base=>{
  const THREE:typeof import('three')=await import(base+'three.module.js');
  const {surfaceTerrainLayout39,surfaceTerrainIndices39}:typeof import('../src/app/presentation/infrastructure/surface-terrain-detail-39')=await import(base+'surface-terrain-detail-39');
  const {terrainPlan398}:typeof import('../src/app/presentation/infrastructure/surface-chunks-398')=await import(base+'surface-chunks-398');
  const {SURFACE_TERRAIN_NORMAL_399_GLSL}:typeof import('../src/app/presentation/infrastructure/surface-terrain-normal-399')=await import(base+'surface-terrain-normal-399');
  const layout=surfaceTerrainLayout39(Array.from({length:90},(_,i)=>(i+1)*2),52,168),positions=new Float32Array(layout.vertexCount*3);
  for(const ring of layout.rings)for(let j=0;j<ring.sectors;j++){const a=j*Math.PI*2/ring.sectors,k=(ring.offset+j)*3;positions[k]=ring.radius*Math.cos(a)/180;positions[k+2]=ring.radius*Math.sin(a)/180;}
  const indices=Uint32Array.from(surfaceTerrainIndices39(layout)),plan=terrainPlan398({positions,indices,layout,coarseAllowed:true,attributes:[]});
  const errors:string[]=[];const size=160;
  const renderer=()=>{const r=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(size,size,false);r.setClearColor(0xff00ff,1);r.debug.checkShaderErrors=true;r.debug.onShaderError=(gl,p,v,f)=>errors.push([gl.getProgramInfoLog(p),gl.getShaderInfoLog(v),gl.getShaderInfoLog(f)].join('\n'));return r;};
  const camera=()=>{const c=new THREE.OrthographicCamera(-1.1,1.1,1.1,-1.1,.1,10);c.position.set(0,3,0);c.up.set(0,0,-1);c.lookAt(0,0,0);return c;};
  const material=()=>new THREE.ShaderMaterial({vertexShader:'varying vec3 vSite;void main(){vSite=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:`varying vec3 vSite;void main(){vec3 normal=vec3(0.,1.,0.);vec3 colsurf4DpxT7l=dFdx(vSite);vec3 colsurf4DpyT7l=dFdy(vSite);float colsurf4HeightT7l=.04*vSite.x+.08*vSite.z;float colsurf4GrazingT7l=1.;${SURFACE_TERRAIN_NORMAL_399_GLSL}gl_FragColor=vec4(normal*.5+.5,1.);}`});
  const r1=renderer(),r2=renderer(),c1=camera(),c2=camera(),s1=new THREE.Scene(),s2=new THREE.Scene(),m1=material(),m2=material();
  const geometries:BufferGeometry[]=[];const attr=new THREE.BufferAttribute(positions,3);
  const add=(scene:Scene,mat:ShaderMaterial,index:Uint32Array)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',attr);g.setIndex(new THREE.BufferAttribute(index,1));geometries.push(g);scene.add(new THREE.Mesh(g,mat));};
  add(s1,m1,indices);let coarse=0;for(let i=0;i<plan.bands.length;i++){const b=plan.bands[i]!;if(b.coarse&&i%2===1){add(s2,m2,b.coarse.indices);coarse++;}else for(const chunk of b.fine)add(s2,m2,chunk.indices);}
  const read=(r:WebGLRenderer,s:Scene,c:Camera)=>{r.render(s,c);const gl=r.getContext(),pixels=new Uint8Array(size*size*4);gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,pixels);if(gl.getError()!==0)errors.push('Error WebGL');return pixels;};
  try{
   const a=read(r1,s1,c1),b=read(r2,s2,c2);let holes=0,interior=0,maxDelta=0;
   for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(Math.hypot((x+.5)/size*2.2-1.1,(y+.5)/size*2.2-1.1)<.9){const i=(y*size+x)*4;interior++;if(a[i+1]! ===0||b[i+1]! ===0)holes++;for(let k=0;k<3;k++)maxDelta=Math.max(maxDelta,Math.abs(a[i+k]!-b[i+k]!));}
   c1.zoom=1.5;c1.updateProjectionMatrix();read(r1,s1,c1);const unchanged=read(r2,s2,c2).every((v,i)=>v===b[i]);
   r1.dispose();const afterClose=read(r2,s2,c2).every((v,i)=>v===b[i]);
   return {errors,interior,holes,maxDelta,coarse,unchanged,afterClose};
  }finally{for(const g of geometries)g.dispose();m1.dispose();m2.dispose();r1.dispose();r2.dispose();}
 },prefix);
 expect(result.errors).toEqual([]);expect(result.interior).toBeGreaterThan(10_000);expect(result.coarse).toBeGreaterThan(0);expect(result.holes).toBe(0);expect(result.maxDelta).toBeLessThanOrEqual(1);expect(result.unchanged).toBe(true);expect(result.afterClose).toBe(true);
});
