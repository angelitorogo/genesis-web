'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const base='src/app/presentation/infrastructure/';
const night=read(base+'colsurf-n1-local-night.ts');
const gate=read(base+'colsurf-n2-stellar-horizon-occlusion.ts');
const cloud=read(base+'colsurf-n2-hf6-cloud-light.ts');
const spec=read(base+'colsurf-n2-hf7-sky-light.spec.ts');
const checks=[
 ['Exposición compartida',night.includes('colsurfN2HF7Exposure(normal,sources)')&&gate.includes('colsurfN2HF7Exposure(localUp,active)')&&gate.includes('const active=localSources??sources')],
 ['Ganancia común',cloud.includes('const gain=colsurfN2HF7SourceGain(source)')&&gate.includes('sum+=colsurfN2HF7SourceGain(')],
 ['Sin renormalizar',gate.includes('return valid?clamp01(sum):null')],
 ['Sin fuentes ficticias',gate.includes('source.physicallyResolved===false')],
 ['Noche profunda cielo',night.includes('sky.hasAtmosphere ? .00035 : .0001')&&!night.includes('0.105')],
 ['Noche profunda niebla',night.includes('sky.hasAtmosphere ? .0005 : .0001')],
 ['Firmamento contraste',night.includes('Math.pow(night01,3)')&&night.includes('starMaterial.opacity=state.starVisibility01;')],
 ['Nubes conservan opacidad',!night.includes('c.material.opacity=c.opacity*')],
 ['Restauración ambiente',gate.includes('light.intensity=localUp===null?saved:')],
 ['Pruebas integradas',spec.includes('integra cielo, niebla, firmamento y sprite nuboso')],
 ['Pruebas de sistemas múltiples',spec.includes('binario y triple:')],
 ['Prueba cámara',spec.includes('expect(update(partial)).toEqual(mid)')],
];
for(const [name,ok] of checks)assert.ok(ok,name);
console.log(`GENESIS COLSURF.N2-HF7: ${checks.length}/${checks.length} comprobaciones estáticas correctas.`);
