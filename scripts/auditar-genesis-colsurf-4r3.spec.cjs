/** COLSURF.4R3, contrato histórico reemplazado por el R4 tras video real.
 * El auditor no debe exigir la presencia de la geometría que causó el bug. */
const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const read=f=>fs.readFileSync(path.resolve(process.cwd(),f),'utf8');
const landscape=read('src/app/presentation/infrastructure/colsurf3-colony-landscape.ts');
const preview=read('src/app/presentation/scientific-body-preview/scientific-body-preview.ts');
let checks=0;const check=(c,m)=>{assert.ok(c,m);checks++;};
check(!landscape.includes('const horizonInner='),'No regenerar anillo de horizonte de R3');
check(!landscape.includes('const horizonOuter='),'No regenerar faldón de R3');
check(!landscape.includes('horizonMesh'),'Sin geometría duplicada de horizonte');
check(landscape.includes('const rockCount=Math.min(180')||landscape.includes('const rockCount=Math.min(112'),'Rocas contenidas en campo próximo');
check(landscape.includes('Math.min(outer*.20,20)'),'No diseminar rocas al horizonte');
check(!preview.includes('buildColsurf4SkyBackgroundTexture'),'No recuperar textura de fondo R3');
check(!preview.includes('CanvasTexture'),'No recuperar fondo con banda artificial');
check(preview.includes('this.scene.background=new THREE.Color(atmosphere.skyHex)'),'Fondo óptico uniforme y estable');
console.log(`GENESIS COLSURF.4R3 (sustituido por R4): ${checks}/${checks} contratos de no-regresión correctos.`);
