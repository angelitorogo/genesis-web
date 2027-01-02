import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
const require=createRequire(import.meta.url),ts=require('typescript');
const system=resolve('src/app/presentation/system');
const out=mkdtempSync(join(tmpdir(),'starvis-surf2-hf1-'));
let checks=0,interior=0,legacyLeaks=0,exterior=0;
try {
  const entry=join(system,'system-scene-stellar-exterior-mask-surf2-hf1.ts');
  const program=ts.createProgram([entry],{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,strict:true,skipLibCheck:true,types:[],outDir:out,noEmitOnError:true});
  const emit=program.emit();
  const diagnostics=ts.getPreEmitDiagnostics(program).concat(emit.diagnostics);
  assert.equal(diagnostics.length,0,ts.formatDiagnosticsWithColorAndContext(diagnostics,{getCanonicalFileName:f=>f,getCurrentDirectory:()=>system,getNewLine:()=> '\n'}));
  const {stellarRayHitsPhotosphereSURF2HF1:hit,stellarExteriorShaderSourcesSURF2HF1:inject}=require(join(out,'system-scene-stellar-exterior-mask-surf2-hf1.js'));
  // Independent ray-sphere quadratic in double precision. An optical plane
  // at z = center.z passes depth wherever its ray distance is less than the
  // entry distance of the sphere. That region is the observed crescent.
  for(const distance of [.5,3,2000])for(const fraction of [.001,.05,.22])for(const offAxis of [0,.25,.6,-.6])for(const tilt of [0,.35]){
    const c={x:offAxis*distance,y:tilt*distance,z:-distance},r=distance*fraction;
    for(let i=0;i<80;i++)for(let j=0;j<80;j++){
      const p={x:c.x+((i+.37)/80*2-1)*r*1.6,y:c.y+((j+.29)/80*2-1)*r*1.6,z:c.z};
      const d=Math.hypot(p.x,p.y,p.z),b=(p.x*c.x+p.y*c.y+p.z*c.z)/d;
      const discriminant=b*b-(c.x*c.x+c.y*c.y+c.z*c.z-r*r);
      if(Math.abs(discriminant)<r*r*1e-8)continue;
      const expected=discriminant>0&&b>0,actual=hit(p,c,r);
      assert.equal(actual,expected);checks++;
      if(expected){interior++;if(d<b-Math.sqrt(discriminant))legacyLeaks++;}
      else exterior++;
    }
  }
  assert.ok(legacyLeaks>0&&interior>0&&exterior>0);
  for(const x of [-2,-.4,0,.4,2])for(const y of [-2,-.4,0,.4,2]){
    assert.equal(hit({x,y,z:-3},{x:0,y:0,z:-3},.5,true),x*x+y*y<.25);checks++;
  }
  assert.equal(hit({x:0,y:0,z:-3},{x:0,y:0,z:-3},0),false);checks++;
  assert.equal(hit({x:0,y:0,z:-3},{x:0,y:0,z:3},.5),false);checks++;
  const shader=inject('void main(){ vec4 mvPosition=vec4(0.0);\n#include <logdepthbuf_vertex>\n}', 'void main(){\n#include <clipping_planes_fragment>\n}');
  assert.ok(shader.vertexShader.includes('mvPosition.xyz')&&shader.fragmentShader.includes('starInsideOwnPhotosphereSURF2HF1()) discard;'));checks++;
  assert.throws(()=>inject('',''));checks++;
  const scene=readFileSync(join(system,'system-scene.ts'),'utf8');
  const adapter=readFileSync(resolve('src/app/presentation/infrastructure/colsurf-starvis-surf2.ts'),'utf8');
  // 41.8-HF3: the approved mask receives the raster inset for each family.
  assert.ok(scene.includes('bindStellarExteriorOpticsSURF2HF1(layer, photosphere, 1, true, stellarLimbInset)')&&adapter.includes('bindStellarExteriorOpticsSURF2HF1(layer.sprite,core,.5,true,stellarLimbInset)'));checks++;
  console.log(`STARVIS.SURF.2-HF1: ${checks} comprobaciones. ${interior} rayos interiores, ${exterior} exteriores. ${legacyLeaks} rayos interiores podían recibir brillo del plano anterior (casos sintéticos); máscara corregida: 0.`);
}finally{rmSync(out,{recursive:true,force:true});}
