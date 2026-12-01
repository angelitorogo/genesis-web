const fs=require('node:fs');const assert=require('node:assert/strict');
const base='src/app/presentation/';const read=p=>fs.readFileSync(base+p,'utf8');
const preview=read('scientific-body-preview/scientific-body-preview.ts'),html=read('scientific-body-preview/scientific-body-preview.html'),night=read('infrastructure/colsurf-n1-local-night.ts'),cloud=read('infrastructure/colsurf6-local-clouds.ts');
const checks=[
['Contexto lunar',!night.includes('if(environment.moon||')],
['Reloj compartido',preview.includes('primaryModel.kind===ScientificBodyPreviewKind.MOON')],
['Planeta real',preview.includes("id:'host-planet'")&&preview.includes('this.model.hostPlanet')],
['Radio angular',preview.includes('hf11r1HostGeometry(')&&read('infrastructure/colsurf-n2-hf11r1-host-projection.ts').includes('Math.asin(1/distance)')],
['Atlas planetario',preview.includes('createColonyHostVisualHF11')&&preview.includes('appearance.overlays')],
['Seguimiento compartido',html.includes('CENTRAR EN PLANETA ANFITRIÓN')&&html.includes('SEGUIR PLANETA')],
['Nubosidad lunar',preview.includes('moon.presentationCloudCoverage01')&&!cloud.includes('if(!environment||environment.moon)')],
['Sin atmósfera',cloud.includes('if(environment.atmospherePresent===false)return null')],
['Fases independientes',night.includes('instance.lighting?.update(lunarLights')],
['HF10 conservado',preview.includes('attachColsurfN2HF10Lighting')],
['Liberación',night.includes('resource.dispose()')]
];for(const [name,ok] of checks){assert.ok(ok,name);console.log('OK '+name);}console.log(`${checks.length}/${checks.length}`);
