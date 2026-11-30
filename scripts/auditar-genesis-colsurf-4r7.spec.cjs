const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
const read=f=>fs.readFileSync(path.resolve(f),'utf8');
const base='src/app/presentation/infrastructure/';
const geologyFile=`${base}colsurf3-colonial-geology.ts`;
const landscapeFile=`${base}colsurf3-colony-landscape.ts`;
const nativeFile=`${base}colvis3-native-terrain-t7i.ts`;
let count=0; const check=(v,d)=>{assert.ok(v,d);count++;};
for(const file of [geologyFile,landscapeFile,nativeFile]){
  const ast=ts.createSourceFile(file,read(file),ts.ScriptTarget.ES2022,true);
  check(ast.parseDiagnostics.length===0,`Sintaxis TypeScript ${file}`);
}
const geology=read(geologyFile),landscape=read(landscapeFile),native=read(nativeFile);
check(geology.includes('craterWarp=('),'La localidad de cráter se irregulariza con warping');
check(geology.includes('coastCurve=Math.sin(localV*.05+seed*.0011)*outerRadius*.030+') ,'La costa deja de ser una recta simple');
check(geology.includes('Math.max(.68,craterEllipse+craterWarp)'),'El borde del cráter deja de ser un círculo perfecto');
check(landscape.includes('rockCount=Math.min(148,Math.max(84,Math.round(outer*1.22)))'),'Mayor densidad potencial de rocas');
check(landscape.includes('spreadBias=Math.pow(colsurf3Hash(i,63,seed+97),.72)'),'Las rocas se distribuyen por casi todo el frame local');
check(landscape.includes('const sampledY=nativeSurface'),'Las rocas intentan apoyarse primero sobre la geometría real');
check(landscape.includes('const nativeY=sampledY??idealY;'),'Si falla el raycast se conserva un apoyo de reserva y no desaparecen todas');
check(landscape.includes('const burial=.22*scale.y;'),'La base de la roca se entierra ligeramente');
check(native.includes('colsurf4ShoreWarpT7l='),'El shader rompe la línea de costa perfectamente recta');
check(native.includes('colsurf4CraterWarpT7l=1.0+') ,'El shader rompe el cráter circular perfecto');
check(native.includes('COLSURF4R7-IRREGULAR-LOCALITY-ROCKS-v1'),'Nueva clave de caché del shader para forzar recompilación');
check(!native.includes('if(nativeY===null)continue'),'El comportamiento de eliminación total de rocas se elimina');
console.log(`GENESIS COLSURF.4R7: ${count}/${count} comprobaciones aisladas correctas.`);
console.log('Pendiente: ng test, build, arquitectura, worker, E2E y validación visual real.');
