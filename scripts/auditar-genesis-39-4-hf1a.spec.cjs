/** CPU-only regression: historical celestial API + HF1 optional orbital layer. */
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const root='src/app/presentation/';let checks=0;
const ok=(x,m)=>{assert.ok(x,m);checks++;};
const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++;};
const read=p=>fs.readFileSync(root+p,'utf8');
const ast=(p)=>ts.createSourceFile(p,read(p),ts.ScriptTarget.Latest,true);
const nightPath='infrastructure/colsurf-n1-local-night.ts',moonPath='moon-detail/moon-detail.ts';
const night=ast(nightPath),moon=ast(moonPath);
const iface=night.statements.find(s=>ts.isInterfaceDeclaration(s)&&s.name.text==='ColsurfN1NightBinding');ok(iface,'binding');
const update=iface.members.find(s=>s.name?.getText(night)==='update');ok(update,'update');
eq(update.parameters.map(p=>p.name.getText(night)),['camera','sources','moons','viewportHeightPx','dysonSky','planets','observerHorizonHF15']);
eq(update.parameters.filter(p=>!p.questionToken&&!p.initializer).length,3);
ok(iface.members.some(s=>s.name?.getText(night)==='planetVisibleHF14'),'visible planet API');
const clazz=moon.statements.find(s=>ts.isClassDeclaration(s)&&s.name?.text==='MoonDetailPage');ok(clazz,'moon page');
for(const name of ['dysonColonySky','colonyPlanetSkyHF14','hostBiologySource39','hostBiologyLoad39','moonPreview38BisA4'])ok(clazz.members.some(s=>s.name?.getText(moon)===name),name);
const src=read(nightPath);
for(const token of ['observerHorizonHF15??horizonHF16','planetPointsHF14.get(id)?.visible??false','dysonSky.get(source.sourceStarId)','bindColsurfDysonAtmosphereHF18','colsurfDysonAtmosphereHF18(true','if(source.compactFieldORBVIS3)','layers.map(layer=>layer.enabled?.()===false?0:layer.extentRadius)','layer.object.visible=projection.included[i]===true&&layer.enabled?.()!==false','for(const key of dysonDiscs.keys())removeDyson(key)','...planetPointsHF14.values()'])ok(src.includes(token),token);
for(const p of [nightPath,moonPath,'infrastructure/surface-orbital-contract-hf1a-39.spec.ts']){
 const result=ts.transpileModule(read(p),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true},reportDiagnostics:true});eq(result.diagnostics.length,0,p);
}
const file='infrastructure/colsurf-n2-hf11r1-host-projection.ts',exportsObj={};
const out=ts.transpileModule(read(file),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
new Function('exports',out)(exportsObj);
for(let i=1;i<=200;i++){
 const a=i/400;const visible=exportsObj.hf11r1HostSkyProjection(.001,20,a,1,1,[1.04,3]);
 const hidden=exportsObj.hf11r1HostSkyProjection(.001,20,a,1,1,[1.04,0]);
 ok(visible&&hidden,'projection');eq(hidden.included,[true,false]);eq(visible.included[0],true);
 ok(Math.abs(Math.asin(visible.scale/visible.distance)-a)<1e-12);ok(Math.abs(Math.asin(hidden.scale/hidden.distance)-a)<1e-12);
 ok(hidden.distance>=visible.distance);
}
console.log(`39.4-HF1a: ${checks} comprobaciones estáticas y geométricas correctas; 3 TS transpilados. Angular/Vitest no ejecutados.`);
