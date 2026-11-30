/** GENESIS COLSURF.4R4 — regresión vídeo 2026-11-29 (no simula GPU). */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),ts=require('typescript'),crypto=require('node:crypto');
const root=process.cwd(),read=f=>fs.readFileSync(path.resolve(root,f),'utf8');
const infra='src/app/presentation/infrastructure/';
const files=[
 `${infra}colsurf3-colony-landscape.ts`,
 `${infra}colvis3-native-terrain-t7i.ts`,
 `${infra}colsurf4r2-native-surface.spec.ts`,
 `${infra}colsurf4r4-horizon-stability.spec.ts`,
 'src/app/presentation/scientific-body-preview/scientific-body-preview.ts',
];
let checks=0;
const check=(condition,message)=>{assert.ok(condition,message);checks++;};
for(const f of files){
 const source=read(f),ast=ts.createSourceFile(f,source,ts.ScriptTarget.ES2022,true);
 check(ast.parseDiagnostics.length===0,'TS parse '+f);
}
const [landscape,native,,spec,preview]=files.map(read);
check(landscape.includes('mesh.visible=false'),'Malla histórica no dibujada');
check(!landscape.includes('horizonMesh'),'Anillo opaco del horizonte eliminado');
check(!landscape.includes('const horizonInner='),'Ninguna nueva corteza geométrica');
check(!landscape.includes('new THREE.CanvasTexture'),'Ningún fondo artificial en el terreno');
check(landscape.includes('Math.min(outer*.20,20)'),'Rocas limitadas a proximidad');
check(landscape.includes('site.remove(mesh,rocks,...accessTracks)'),'Limpieza reversible');
check(native.includes('uColsurf4MoonT7l'),'Parámetro para reducir relieve óptico lunar');
check(native.includes('colsurf4GrazingT7l'),'Microrrelieve amortiguado en rasante');
check(native.includes('colsurf4MaxSlopeT7l'),'Pendiente óptica acotada');
check(native.includes('normal=normalize(colsurf4AbsDetT7l'),'Normal segura');
check(native.includes('vColvisTerrainViewPositionT7l=(modelViewMatrix*vec4(transformed,1.0)).xyz'),
 'Proyección T7l anterior conservada');
check(native.includes('dot(colvisDeltaT7l,uColvisTerrainDualXViewT7l)'),
 'Base tangente T7l original conservada');
check(!preview.includes('CanvasTexture'),'Fondo equirectangular de R3 eliminado');
check(!preview.includes('buildColsurf4SkyBackgroundTexture'),'No hay gradiente que gira');
check(preview.includes('this.scene.background=new THREE.Color(atmosphere.skyHex)'),
 'Color de cielo óptico uniforme');
check(preview.includes('this.scene.background=this.colonySkyPreviousCOLSURF4'),
 'Cielo original restituido al cerrar');
check(preview.includes('this.scene.fog=this.colonyFogPreviousCOLSURF3'),
 'Niebla original restituida al cerrar');
check(spec.includes('colsurf4MaxSlopeT7l')&&spec.includes('colsurf4GrazingT7l'),
 'Test del antialiasing dinámico presente');
const pick=(name,end)=>preview.slice(preview.indexOf(name),preview.indexOf(end,preview.indexOf(name)+name.length));
for(const [a,b,digest] of [
 ['private initialColonyInspectionZoomCOLSURF3','chooseColonyInspectionViewCOLSURF3','d5d1aff4fb2ca7fc'],
 ['chooseColonyInspectionViewCOLSURF3','inspectColonyCOLVIS2','4afb5bee5b93efdb'],
 ['private updateColonyInspectionCameraCOLVIS2','\n  private ','3c1359598cbfbbc2'],
]){
 const value=pick(a,b),hash=crypto.createHash('sha256').update(value).digest('hex').slice(0,16);
 check(hash===digest,'Cámara 3R2 no modificada: '+a);
}
console.log(`GENESIS COLSURF.4R4: ${checks}/${checks} verificaciones aisladas correctas.`);
console.log('No se ha renderizado WebGL ni ejecutado ng test, build o E2E: pendientes en proyecto completo.');
