'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const base='src/app/presentation/infrastructure/';
const night=read(base+'colsurf-n1-local-night.ts');
const helper=read(base+'colsurf-n2-hf6-cloud-light.ts');
const clouds=read(base+'colsurf6-local-clouds.ts');
const preview=read('src/app/presentation/scientific-body-preview/scientific-body-preview.ts');
const spec=read(base+'colsurf-n2-hf6-cloud-light.spec.ts');
const checks=[
 ['SpriteMaterial real',clouds.includes('new THREE.SpriteMaterial(')],
 ['Bancos existentes',night.includes("obj.parent?.name.includes('bancos nubosos')")],
 ['Sin brillo fijo nocturno',!night.includes('1-.50*darkness')],
 ['Sin reducción de opacidad por noche',!night.includes('1-.30*darkness')],
 ['Filtro fuentes físicas',night.includes('source.physicallyResolved!==false &&')],
 ['Peso positivo finito',night.includes('Number.isFinite(source.weight01)&&source.weight01>0 &&')],
 ['Horizonte compartido',night.includes('direct01:colsurfN2DirectStarTransmission(normal,source)')],
 ['Difusa por estrella',night.includes('diffuse01:colsurfN2TwilightDiffuseTransmission(normal,[source])')],
 ['Color estelar',night.includes('r:tint.r,g:tint.g,b:tint.b')],
 ['Suma ponderada',helper.includes('r+=gain*clamp(source.r)')],
 ['Fondo nocturno mínimo',helper.includes('CLOUD_NIGHT_FLOOR=.0025')],
 ['No acumula color',night.includes('c.material.color.setRGB(c.color.r*cloudLight.r')],
 ['Restauración',night.includes('c.material.opacity=c.opacity;c.material.color.copy(c.color)')],
 ['Mismo reloj',preview.includes('night.update(camera,this.colonyStellarSourcesN1,moons,')],
 ['Pruebas de integración',spec.includes('binario:')&&spec.includes('triple:')&&spec.includes('simple:')],
 ['Sin nubes inventadas',spec.includes('sin nubosidad local no crea bancos')],
];
for(const [name,ok] of checks)assert.ok(ok,name);
console.log(`GENESIS COLSURF.N2-HF6: ${checks.length}/${checks.length} comprobaciones estáticas correctas.`);
