/** 39.2-HF3 — real indexed shoreline and native visibility maths, not WebGL. */
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const dir='src/app/presentation/infrastructure/';
function load(n){const r=ts.transpileModule(fs.readFileSync(dir+n,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});assert.equal(r.diagnostics.length,0);const e={};new Function('exports',r.outputText)(e);return e;}
const {surfaceWaterTopology39:clip,surfaceNativeCutRadius39:cut,surfaceVisibleNativeEdges39:visible}=load('surface-water-topology-39.ts');
const {surfaceTerrainLayout39:layout,surfaceTerrainIndices39:indices}=load('surface-terrain-detail-39.ts');
let checks=0;const ok=(v,m)=>{assert.ok(v,m);checks++;},eq=(a,b)=>{assert.deepEqual(a,b);checks++;},close=(a,b,t=1e-10)=>ok(Math.abs(a-b)<=t,`${a} != ${b}`);
const area=(p,a,b,c)=>((p[b*3+2]-p[a*3+2])*(p[c*3]-p[a*3])-(p[b*3]-p[a*3])*(p[c*3+2]-p[a*3+2]))*.5;
const wetFraction=d=>{const positive=d.filter(v=>v>0),negative=d.filter(v=>v<=0);if(!positive.length)return 0;if(!negative.length)return 1;if(positive.length===1)return negative.reduce((p,n)=>p*positive[0]/(positive[0]-n),1);const n=negative[0];return 1-positive.reduce((p,v)=>p*(-n)/(v-n),1);};
for(const a of [-5,-1,0,1,5])for(const b of [-5,-1,0,1,5])for(const c of [-5,-1,0,1,5]){
 const p=[0,.1,0,0,.2,1,1,.4,0],d=[a,b,c],src=[0,1,2],out=clip([...p],[...d],src);let total=0;
 eq(out.positions.slice(0,9),p);eq(out.depths.slice(0,3),d);eq(out,clip([...p],[...d],src));
 for(let j=0;j<out.indices.length;j+=3){const t=out.indices.slice(j,j+3);ok(t.every(i=>out.depths[i]>=0),'dry water index');ok(area(out.positions,...t)>0,'water winding');total+=area(out.positions,...t);}
 close(total,.5*wetFraction(d));for(let j=3;j<out.depths.length;j++)eq(out.depths[j],0);
}
const plan=layout(Array.from({length:126},(_,i)=>850*((i+1)/126)**1.4),52,168),src=indices(plan),p=[0,0,0];
for(const ring of plan.rings)for(let j=0;j<ring.sectors;j++){const a=j/ring.sectors*Math.PI*2;const x=ring.radius*Math.cos(a),z=ring.radius*Math.sin(a);p.push(x,-(x*x+z*z)*.0001,z);}
for(const kind of ['dry','wet','coastal']){
 const depths=Array.from({length:p.length/3},(_,i)=>kind==='dry'?-1:kind==='wet'?1:Math.sin(p[3*i]*.012)+.5*Math.cos(p[3*i+2]*.019));
 const result=clip([...p],[...depths],src);eq(result.positions.slice(0,p.length),p);let expected=0,actual=0;
 for(let i=0;i<src.length;i+=3){const t=src.slice(i,i+3);expected+=area(p,...t)*wetFraction(t.map(j=>depths[j]));}
 const edges=new Map();
 for(let i=0;i<result.indices.length;i+=3){const t=result.indices.slice(i,i+3);ok(t.every(j=>result.depths[j]>=0),'wet triangles only');const a=area(result.positions,...t);ok(a>0,'nondegenerate winding');actual+=a;for(let j=0;j<3;j++){const u=t[j],v=t[(j+1)%3],key=Math.min(u,v)+':'+Math.max(u,v);edges.set(key,(edges.get(key)??0)+1);}}
 close(actual,expected,Math.max(1e-8,expected*1e-10));
 for(const [key,n] of edges){ok(n===1||n===2,'manifold wet topology');if(n===1){const [a,b]=key.split(':').map(Number);const rim=plan.rings.at(-1),onRim=i=>Math.hypot(result.positions[3*i],result.positions[3*i+2])>=rim.radius*Math.cos(Math.PI/rim.sectors)-1e-7;ok(result.depths[a]===0&&result.depths[b]===0||onRim(a)&&onRim(b),'only physical shoreline or outer rim, no internal cracks');}}
 if(kind==='dry')eq(result.indices,[]);if(kind==='wet')eq(result.indices,src);
 console.log(`${kind}: ${result.indices.length/3} water triangles; ${result.depths.length-depths.length} shared shoreline vertices`);
}
for(const n of [168,336,672,1344])for(let i=0;i<360;i++){const radius=850,angle=i*Math.PI/180,step=2*Math.PI/n,chord=radius*Math.cos(step*.5)/Math.cos(angle-(Math.floor(angle/step)+.5)*step);ok(cut(radius,n)<chord,'native mask strictly inside patch');}
const a=visible([-2,1,0,2,1,0,0,-1,0],[0,1,2],1,0);ok(a.indices.length>0,'visible native outside segments');for(let i=0;i<a.indices.length;i+=3){const u=a.indices[i]*3,v=a.indices[i+1]*3,x=(a.positions[u]+a.positions[v])*.5,y=(a.positions[u+1]+a.positions[v+1])*.5,z=(a.positions[u+2]+a.positions[v+2])*.5;ok(y<=0||Math.hypot(x,z)>=1-1e-10,'no hidden native edge in horizon');}
const mesh=fs.readFileSync(dir+'colsurf6-native-patch.ts','utf8'),native=fs.readFileSync(dir+'colvis3-native-terrain-t7i.ts','utf8'),water=fs.readFileSync(dir+'colsurf-aqua1-water.ts','utf8');
for(const s of ['surfaceWaterTopology39(positions,depths,source)','smoothstep(0.0,.012,aDepth)','Math.fround(level)'])ok(water.includes(s),s);
for(const s of ['uSurfaceToSite39','vSurfaceNativePoint39.y>uSurfaceNativeCentreY39','surfaceVisibleNativeEdges39(positions,indices','planetPatch?.sampleWaterAt39?.(x,z)','alignedMaterial.polygonOffset=false'])ok(native.includes(s),s);
for(const s of ['surfaceTerrainIndices39(layout39)','aqua?aqua.level(x*footprint,z*footprint):y','sampleWaterAt39','*visualReliefGain39/(footprint*radialCos)'])ok(mesh.includes(s),s);
console.log(`39.2-HF3: ${checks} geometric/numeric/static checks passed. Three.js/GLSL/WebGL pending.`);
