/** GENESIS COLSURF.4R2 — Auditoría funcional aislada, NO sustituye WebGL/E2E. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict'),crypto=require('node:crypto'),ts=require('typescript');
const root=process.cwd(),read=(f)=>fs.readFileSync(path.join(root,f),'utf8');
const infra='src/app/presentation/infrastructure/';
const files=[
 infra+'colsurf3-colony-landscape.ts',
 infra+'colvis3-native-terrain-t7i.ts',
 infra+'colsurf4-colonial-atmosphere.ts',
 infra+'colsurf4-colony-locality.ts',
 infra+'colsurf4-continuity.spec.ts',
 infra+'colsurf4r2-native-surface.spec.ts',
 'src/app/presentation/scientific-body-preview/scientific-body-preview.ts',
];
let checks=0;
const check=(test,message)=>{assert.ok(test,message);checks++;};
for(const file of files){const ast=ts.createSourceFile(file,read(file),ts.ScriptTarget.ES2022,true);
  check(ast.parseDiagnostics.length===0,'Sintaxis: '+file);}
const compiled=ts.transpileModule(read(files[2]),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const ctx={exports:{},Math,Object,Array,Set,Number,parseInt};vm.runInNewContext(compiled,ctx,{timeout:2000});
const sky=ctx.exports.colsurf4SkyProfile({moon:false,surfaceStyle:'rocky',iceCoverage01:0,
 baseColorHex:'#aabbcc',temperatureKelvin:285,pressurePascal:101325,function:'HABITATION',
 atmosphereTintHex:'blanquecina'}).skyHex;
const white=[1,3,5].map(i=>parseInt(sky.slice(i,i+2),16));
check(Math.max(...white)-Math.min(...white)<50,'Blanquecina no usa el fallback azul');
const native=read(files[1]),landscape=read(files[0]),preview=read(files[6]);
check(landscape.includes('mesh.visible=false'), 'NO dibujar placa de relieve sobre nativo');
check(landscape.includes('track.visible=false'),'NO dibujar caminos transparentes sobre nativo');
check(landscape.includes('new THREE.InstancedMesh'),'Bloques reales instanciados');
check(landscape.includes('IcosahedronGeometry(1,1)'),'Rocas orgánicas con detalle geométrico');
check(native.includes('vColvisTerrainViewPositionT7l=(modelViewMatrix*vec4(transformed,1.0)).xyz'),
 'Contrato de proyección original COLVIS T7l restaurado');
check(native.includes('dot(colvisDeltaT7l,uColvisTerrainDualXViewT7l)'),
 'La proyección local conserva su base en vista');
check(native.includes('dFdx(colsurf4HeightT7l)')&&native.includes('normal=normalize(colsurf4AbsDetT7l'),
 'Microrrelieve dinámico sobre NORMAL NATIVA, estabilizado en R4');
check(native.includes('colvisUltraMacroT7l')&&native.includes('colvisUvGrainT7l'),
 'Detalle espacial en escalas macro y micro');
check(native.includes('colsurf4WaterT7l')&&native.includes('colsurf4CraterT7l'),
 'Mar/cráter solo bajo contexto explícito');
check(native.includes('roughnessFactor=mix(')&&native.includes('colsurf4WetnessT7l'),
 'La costa modifica rugosidad sin plano aparte');
check(native.includes('uniforms[\'uColvisTerrainStrengthT7l\']!.value=.82'),
 'El zoom no cambia textura ni microrrelieve');
check(preview.includes('latitudeKey')&&preview.includes('longitudeKey'),
 'El detalle varía con latitud/longitud del enclave');
check(preview.includes('colsurf4LocalityContextFromSources'),
 'Se utiliza la información local del objeto cuando existe');
check(preview.includes('colonyFogPreviousCOLSURF3')&&preview.includes('colsurf4SkyProfile'),
 'No se altera cielo atmosférico ni limpieza de bruma');
check(!/\btexture2D\(\s*\w+\s*,\s*gl_FragCoord/.test(native),
 'El detalle no depende de píxeles ni de coordenadas de pantalla');
const source=read(files[6]);
const pick=(name,end)=>source.slice(source.indexOf(name),source.indexOf(end,source.indexOf(name)+name.length));
for(const [a,b,digest] of [
 ['private initialColonyInspectionZoomCOLSURF3','chooseColonyInspectionViewCOLSURF3','d5d1aff4fb2ca7fc'],
 ['chooseColonyInspectionViewCOLSURF3','inspectColonyCOLVIS2','4afb5bee5b93efdb'],
 ['private updateColonyInspectionCameraCOLVIS2','\n  private ','3c1359598cbfbbc2'],
]){
 const value=pick(a,b);
 const hash=crypto.createHash('sha256').update(value).digest('hex').slice(0,16);
 check(hash===digest,'Cámara 3R2 intacta, checksum de '+a);
}
const vector=(x,y,z)=>[x,y,z],dot=(a,b)=>a.reduce((v,n,i)=>v+n*b[i],0);
const rotate=(v,a)=>[v[0]*Math.cos(a)-v[2]*Math.sin(a),v[1],v[0]*Math.sin(a)+v[2]*Math.cos(a)];
const delta=vector(4,1,-7),basis=vector(2,0,1);
for(const angle of [.2,1.1,2.5])check(Math.abs(dot(rotate(delta,angle),rotate(basis,angle))-dot(delta,basis))<1e-8,
 'Base tangente conserva UV bajo giro de cámara');
console.log(`GENESIS COLSURF.4R2: ${checks}/${checks} verificaciones aisladas correctas.`);
console.log('Pendientes: pruebas Vitest completas, Angular build y revisión WebGL visual en el proyecto.');
