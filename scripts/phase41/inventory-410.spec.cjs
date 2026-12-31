'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {options,run}=require('../audit-exotic-worlds-410.cjs');
test('41.0: parámetros acotados, sin cambiar versión ni semilla de un universo',()=>{
 const o=options([]);assert.equal(o.seeds.length,3);assert.deepEqual(o.galaxies,[0,1]);
 for(const a of ['--systems=0','--systems=201','--galaxies=-1','--seeds=abc','--compact-scan=3001','--version=2'])assert.throws(()=>options([a]));
 assert.deepEqual(options(['--galaxies=0,0,1']).galaxies,[0,1]);
});
test('41.0: muestra V3 real, separación de identidades y estados no resueltos',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'genesis-410-'));
 try {
  const result=run(['--seeds=7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5','--galaxies=0','--systems=2','--compact-scan=0',`--out=${dir}`]);
  assert.equal(result.generatorVersion,3);assert.equal(result.errors.length,0);assert.equal(result.counts.generalSystems,2);assert.equal(result.counts.deterministicRepetitions,1);
  const doc=JSON.parse(fs.readFileSync(path.join(dir,'inventario-v3.json'),'utf8'));
  assert.ok(doc.rows.some(r=>r.kind==='PLANET'));assert.equal(new Set(doc.rows.map(r=>`${r.seed}/${r.id}`)).size,doc.rows.length);
  for(const r of doc.rows.filter(x=>x.kind==='MINOR_MOON')){assert.equal(r.mass,null);assert.equal(r.radius,null);assert.equal(r.life,'NO_EVALUADO');assert.equal(r.resolution,'SOLO_IDENTIDAD');}
  for(const r of doc.rows.filter(x=>x.kind.startsWith('COMPACT_'))){assert.equal(r.life,'NO_EVALUADO');assert.equal(r.resolution,'ESCENARIO_CONDICIONAL_COMPACTO');}
  assert.equal(fs.readFileSync(path.join(dir,'inventario-v3.csv'),'utf8').trimEnd().split('\n').length,doc.rows.length+1);
 } finally {fs.rmSync(dir,{recursive:true,force:true});}
});
