const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=relative=>fs.readFileSync(path.join(root,relative),'utf8');
const scene=read('src/app/presentation/scientific-body-preview/scientific-body-preview.ts');
const nightModule=read('src/app/presentation/infrastructure/colsurf-n1-local-night.ts');
const tests=read('src/app/presentation/infrastructure/colsurf-n1-local-night.spec.ts');
let count=0;
const check=(name,test)=>{assert.ok(test(),name);count++;};
check('Contexto nocturno ligado a una inspección',()=>scene.includes('attachColsurfN1LocalNight('));
check('Se detiene al cerrar',()=>scene.includes('this.colonyNightN1?.dispose()'));
check('Reloj físico separado del giro automático',()=>scene.includes('this.autoRotate() || colonyTimeN1'));
check('Se actualiza después de cámara',()=>scene.indexOf('this.updateColonyNightSceneN1();')>scene.indexOf('this.updateColonyInspectionCameraCOLVIS2();',scene.indexOf('const colonyTimeN1')));
check('Se emplean fuentes estelares actuales',()=>
  scene.includes('this.previewStellarSources()??[]') &&
  scene.includes('this.colonyStellarSourcesN1=colsurfN1CalibrateStellarSources(') &&
  scene.includes('night.update(camera,this.colonyStellarSourcesN1,moons,'));
check('Lunas del simulador',()=>scene.includes('SystemOrbitalMotionEngine.positionAtSimulationDay(')&&scene.includes('motion,this.localSpinSimulationDay'));
check('No inventar lunas',()=>scene.includes('this.model.moons'));
check('Iluminación noche modulada',()=>nightModule.includes('lamp.intensity=.0015*darkness') && nightModule.includes('colonyFill.intensity=0'));
check('Estrellas ocultas de día',()=>nightModule.includes('starVisibility01:0'));
check('Atenuación global moderada por nubes (HF7)',()=>nightModule.includes('(1-clamp(cloud01)*.45)'));
check('Misma bruma y horizonte',()=>nightModule.includes('colsurf4SkyProfile(environment)'));
check('Sin cambio de encuadre N1',()=>!nightModule.includes('camera.position.copy(')&&!nightModule.includes('camera.lookAt('));
check('Horizon lunar',()=>nightModule.includes('colsurfN1MoonAboveHorizon(normal,moon)'));
check('Fase por PBR de estrellas',()=>nightModule.includes('new THREE.MeshStandardMaterial({color:moon.colorHex'));
check('Limpieza estrellas, lunas y luces',()=>nightModule.includes('starGeometry.dispose();starMaterial.dispose()')&&nightModule.includes('moons.clear()'));
check('Pruebas N1 incluyen transiciones',()=>tests.includes("state).toBe('CIVIL_TWILIGHT')"));
check('Pruebas N1 incluyen luna oculta',()=>tests.includes('expect(skyMoon.visible).toBe(false)'));
console.log(`GENESIS COLSURF.N1: ${count}/${count} comprobaciones estáticas correctas. Angular, Vitest y WebGL requieren validación adicional.`);
