/** CPU-only validation for HF6 architecture profiles and urban road continuity. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve('src/app/presentation');const cache=new Map();let count=0;
const ok=(v,m)=>{assert.ok(v,m);count++},eq=(a,b)=>{assert.deepEqual(a,b);count++};
function load(file){const p=path.resolve(root,file);if(cache.has(p))return cache.get(p);const e={};cache.set(p,e);const r=ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true,fileName:p});eq(r.diagnostics.length,0);new Function('exports','require',r.outputText)(e,n=>load(path.resolve(path.dirname(p),n+'.ts')));return e;}
const {buildUrbanNetworkHF5,urbanRoadsHF5,urbanArcHF5,urbanAngleHF5,urbanVisibleArcsHF5,urbanDetailsHF5,urbanDetailRoadsHF5,urbanBuildingsHF5,resolveUrbanCivilizationProfileHF6}=load('infrastructure/surface-urban-network-hf5-39.ts');
const {surfaceLightCatalog39,surfaceLightDirection39}=load('infrastructure/surface-settlement-catalog-39.ts');
const {buildUrbanReliefHF4R2,urbanReliefHeightHF4R2}=load('infrastructure/surface-urban-relief-hf4r2-39.ts');
const {buildVida38DayUrbanPlan386a:plan}=load('infrastructure/vida38-day-urban-38-6a.ts');
const {buildSystemScenePlanetNightLightsV1:atlas}=load('system/system-scene-planet-night-lights-visciv1.ts');
function connected(g){const adj=g.nodes.map(()=>[]);for(const e of g.edges){ok(e.from!==e.to);ok(!!g.nodes[e.from]&&!!g.nodes[e.to]);adj[e.from].push(e.to);adj[e.to].push(e.from);}const visited=new Set(),pending=g.nodes.length?[0]:[];while(pending.length){const i=pending.pop();if(visited.has(i))continue;visited.add(i);for(const j of adj[i])if(!visited.has(j))pending.push(j);}eq(visited.size,g.nodes.length);}
for(const tier of ['ADVANCED','VERY_ADVANCED'])for(const seedUint32 of [7,27,9374]){
 const input={width:1024,height:512,maskWidth:129,maskHeight:64,landMask:new Uint8Array(129*64).fill(1),tier,seedUint32};
 for(let y=15;y<35;y++)for(let x=23;x<51;x++)input.landMask[y*129+x]=0;
 const a=atlas(input),before=a.rgba.slice(),p=plan([{revision:'VIDA.38.6/physical-infrastructure/v1',id:'native',bodyStorageKey:'0:1:2:3:PLANET:-',tier,provenance:'VIDA7_NATIVE_SETTLEMENT',locationStatus:'RECONSTRUCTED_NOT_OBSERVED'}],a);ok(p);const old=JSON.stringify(p),extra=[[0,1,0],[0,-1,0]],g=buildUrbanNetworkHF5(p,a,extra);connected(g);eq(g,buildUrbanNetworkHF5(p,a,extra));eq(JSON.stringify(p),old);eq(a.rgba,before);
 eq(g.nodes.length,p.clusters.length+p.lightAnchors39.length+extra.length);ok(g.edges.length<g.nodes.length*3);for(const link of p.links)ok(g.edges.some(e=>e.from===link.from&&e.to===link.to&&e.original));
 for(const c of p.lightAnchors39.slice(0,12)){const d=urbanDetailsHF5(c,a.width,a.height);eq(d.length,49);eq(d,urbanDetailsHF5(c,a.width,a.height));for(const q of d){ok(Math.abs(q.latitude-c.latitude)<=Math.PI/(a.height-1)/2+1e-12);ok(Math.abs(q.longitude-c.longitude)<=Math.PI/(a.width-1)+1e-12);}const roads=urbanDetailRoadsHF5(c,a.width,a.height);ok(roads.length>=49);const dirs=d.map(q=>surfaceLightDirection39(q.latitude,q.longitude)),n=[surfaceLightDirection39(c.latitude,c.longitude),...dirs];const graph={nodes:n,edges:roads.map(e=>({from:n.findIndex(v=>urbanAngleHF5(v,e.a)<1e-7),to:n.findIndex(v=>urbanAngleHF5(v,e.b)<1e-7)})).filter(e=>e.from!==e.to)};connected(graph);}
 for(const profile of ['ADVANCED_HUMANOID','VERY_ADVANCED_HUMANOID','ADVANCED_REPTILIAN','VERY_ADVANCED_REPTILIAN','ADVANCED_INSECTOID','VERY_ADVANCED_INSECTOID']){
  eq(resolveUrbanCivilizationProfileHF6(profile.startsWith('VERY')?'VERY_ADVANCED':'ADVANCED',profile.split('_').slice(1).join('_')),profile);
  const c=p.clusters[0],d=surfaceLightDirection39(c.latitudeRadians,c.longitudeRadians),size=.0011,b=urbanBuildingsHF5(d,c.seedUint32,size,9,profile);
  eq(b.length,9);eq(b,urbanBuildingsHF5(d,c.seedUint32,size,9,profile));ok(b.some(x=>x.style==='PORT'||x.style==='PLATFORM'));ok(new Set(b.map(x=>x.style)).size>2);
  ok(Math.max(...b.map(x=>x.heightFactor))>Math.min(...b.map(x=>x.heightFactor))*1.5);if(profile.endsWith('INSECTOID'))ok(b.some(x=>x.style==='HIVE'));if(profile.endsWith('REPTILIAN'))ok(b.some(x=>x.style==='LOWRISE'||x.style==='CIVIC'));
  for(const x of b){ok(urbanAngleHF5(d,x.direction)<size*3);ok(urbanAngleHF5(d,x.direction)>urbanAngleHF5(d,x.access));ok(urbanAngleHF5(x.access,x.direction)>x.width*.5);ok(Math.abs(Math.hypot(...x.direction)-1)<1e-12);ok(x.depth>0);}
 }
 const keep=buildUrbanReliefHF4R2(p,a,[],extra);for(const r of urbanRoadsHF5(g).filter(e=>!e.original).slice(-20))for(let i=0;i<=10;i++)ok(keep(...urbanArcHF5(r.a,r.b,i/10))<1e-10,'road relief continuity');
 eq(urbanReliefHeightHF4R2(42,0,.1),42);console.log(`${tier} ${seedUint32}: ${g.nodes.length} nodes, ${g.edges.length} connected links.`);
}
const lunar=buildUrbanNetworkHF5(null,null,[[1,0,0],[-1,0,0],[0,1,0]]);connected(lunar);eq(lunar.edges.length,2);
for(let i=0;i<=100;i++){const d=urbanArcHF5([1,0,0],[-1,0,0],i/100);ok(d.every(Number.isFinite));ok(Math.abs(Math.hypot(...d)-1)<1e-12);}
const arcA=surfaceLightDirection39(0,-1),arcB=surfaceLightDirection39(0,1),observer=[1,0,0];
const ranges=urbanVisibleArcsHF5(arcA,arcB,observer);eq(ranges.length,1);ok(ranges[0][0]>0);ok(ranges[0][1]<1);for(let i=0;i<=100;i++){const t=i/100,d=urbanArcHF5(arcA,arcB,t),inRange=ranges.some(([lo,hi])=>t>=lo&&t<=hi);eq(inRange,d[0]>.78);}eq(urbanVisibleArcsHF5(arcA,arcB,[-1,0,0]),[]);
for(const file of ['infrastructure/surface-settlement-render-39.ts','infrastructure/surface-urban-network-hf5-39.ts','scientific-body-preview/scientific-body-preview.ts','infrastructure/surface-urban-network-hf5-39.spec.ts']){const r=ts.transpileModule(fs.readFileSync(path.join(root,file),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022,experimentalDecorators:true},reportDiagnostics:true,fileName:file});eq(r.diagnostics.length,0);}
console.log(`HF6: ${count} checks passed. CPU and TS syntax only; Angular, Three.js and visual validation not executed.`);
