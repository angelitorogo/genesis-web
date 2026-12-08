/** HF4: test real production topology and heightfield without WebGL/Three.js. */
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const dir='src/app/presentation/infrastructure/';
function load(name){const source=fs.readFileSync(dir+name,'utf8');const r=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});assert.equal(r.diagnostics.length,0);const ex={};new Function('exports',r.outputText)(ex);return ex;}
const {surfaceTerrainLayout39:layout,surfaceTerrainIndices39:indices,surfaceTerrainContactTriangles39:contact,surfaceTerrainDetailExtent39:extent,SURFACE_TERRAIN_MAX_VERTICES_39:budget}=load('surface-terrain-detail-39.ts');
const {colsurf6SampleTerrain:sample}=load('colsurf6-heightfield.ts');
let checks=0;
const ok=(b,msg)=>{assert.ok(b,msg);checks++;};
const eq=(a,b)=>{assert.deepEqual(a,b);checks++;};
const radii=(outer,aqua=false)=>{const near=Math.min(115,outer*.28);return Array.from({length:126},(_,i)=>i<52?(aqua&&near>5?(i<18?5*Math.pow((i+1)/18,1.45):5+(near-5)*Math.pow((i-17)/34,1.2)):near*Math.pow((i+1)/52,1.18)):near+(outer-near)*Math.pow((i-51)/74,1.24));};
function positions(plan){const p=new Float64Array(plan.vertexCount*2);for(const r of plan.rings)for(let j=0;j<r.sectors;j++){const a=j/r.sectors*Math.PI*2,i=2*(r.offset+j);p[i]=r.radius*Math.cos(a);p[i+1]=r.radius*Math.sin(a);}return p;}
function weights(p,a,b,c,x,z){const ax=p[2*a],az=p[2*a+1],bx=p[2*b],bz=p[2*b+1],cx=p[2*c],cz=p[2*c+1];const den=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/den,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/den;return [u,v,1-u-v];}
function sampleTriangle(plan,p,x,z){const ix=contact(plan,x,z);for(let i=0;i<ix.length;i+=3){const t=ix.slice(i,i+3),w=weights(p,...t,x,z);if(Math.min(...w)>=-1e-8)return {t,w};}return null;}
for(const aqua of [false,true])for(const outer of [32,128,400,850,1100,2000]){
 const rr=radii(outer,aqua),near=layout(rr.slice(0,52),52,168),full=layout(rr,52,168);
 eq(full.rings.slice(0,52),near.rings);eq(near.vertexCount,8737);
 ok(full.vertexCount<=budget,'budget');eq(full.rings.at(-1).radius,outer);
 eq(full,layout(rr,52,168));ok(rr.every(r=>full.rings.some(ring=>ring.radius===r)),'all previous ring radii retained');
 const p=positions(full),n=positions(near);eq(p.slice(0,n.length),n);
 const mesh=indices(full);eq(mesh.slice(0,indices(near).length),indices(near));
 ok(mesh.length/3<2*budget,'triangle cap');
 const edges=new Map();let area=0;
 for(let i=0;i<mesh.length;i+=3){const a=mesh[i],b=mesh[i+1],c=mesh[i+2];const ay=(p[2*b+1]-p[2*a+1])*(p[2*c]-p[2*a])-(p[2*b]-p[2*a])*(p[2*c+1]-p[2*a+1]);ok(ay>0,'positive winding');area+=ay/2;for(const [v,w] of [[a,b],[b,c],[c,a]]){ok(v>=0&&w>=0&&v<full.vertexCount&&w<full.vertexCount,'index bounds');const key=Math.min(v,w)*full.vertexCount+Math.max(v,w);edges.set(key,(edges.get(key)??0)+1);}}
 const last=full.rings.at(-1);let boundary=0;for(const [key,count] of edges){ok(count===1||count===2,'manifold edges');if(count===1){boundary++;ok(Math.floor(key/full.vertexCount)>=last.offset&&key%full.vertexCount>=last.offset,'only rim boundary');}}eq(boundary,last.sectors);
 ok(Math.abs(area-last.sectors*outer*outer*Math.sin(2*Math.PI/last.sectors)/2)<area*1e-9,'no missing or overlapping area');
 for(let i=1;i<full.rings.length;i++){const a=full.rings[i-1],b=full.rings[i];ok(b.sectors===a.sectors||b.sectors===2*a.sectors,'valid stitch');if(i>=52){ok(b.radius-a.radius<=full.targetSpacing+1e-9,'radial detail');ok(2*Math.PI*b.radius/b.sectors<=full.targetSpacing+1e-9,'angular detail');}}
 for(let i=0;i<1600;i++){const r=outer*.999*Math.sqrt((i+.5)/1600),a=i*2.399963229728653;const x=r*Math.cos(a),z=r*Math.sin(a);ok(sampleTriangle(full,p,x,z),'contact on real triangle');}
 for(let i=0;i<full.rings.length;i+=7){const ring=full.rings[i],a=2*Math.PI*(.5/ring.sectors);const r=ring.radius*Math.cos(Math.PI/ring.sectors)*.999999;ok(sampleTriangle(full,p,r*Math.cos(a),r*Math.sin(a)),'chord contact');}
 ok(contact(full,outer*1.01,0).length===0,'no invented contact beyond patch');
 ok(extent(175,outer)*.74+1e-9>=outer,'full material detail to rim');
 if(outer===850&&!aqua)console.log(`850 footprints: ${full.vertexCount} vertices, ${mesh.length/3} triangles, ${full.targetSpacing.toFixed(3)} maximum outer edge spacing; legacy 21169 vertices / 42168 triangles`);
}
eq(extent(175,undefined),175);
// Compare interpolation error with the old mesh using the identical heightfield.
const rr=radii(850),old=layout(rr,126,168),refined=layout(rr,52,168),p0=positions(old),p1=positions(refined);
const cfg={seed:987123,radius:850,landform:'HIGHLAND',surfaceClass:'LAND',naturalRegion39:true};
let e0=0,e1=0;
for(let i=0;i<3000;i++){const r=220+530*((i+.5)/3000),a=i*2.399963229728653,x=r*Math.cos(a),z=r*Math.sin(a),truth=sample(x,z,cfg).height;
 const estimate=(plan,p)=>{const t=sampleTriangle(plan,p,x,z);ok(t!==null,'interpolation coverage');return t.t.reduce((sum,id,j)=>sum+t.w[j]*sample(p[2*id],p[2*id+1],cfg).height,0);};
 e0+=(estimate(old,p0)-truth)**2;e1+=(estimate(refined,p1)-truth)**2;
}
ok(e1<e0*.65,'far field interpolation error decreases');console.log(`Far height interpolation RMS: ${(Math.sqrt(e0/3000)).toFixed(4)} -> ${(Math.sqrt(e1/3000)).toFixed(4)} footprints`);
const native=fs.readFileSync(dir+'colsurf6-native-patch.ts','utf8'),material=fs.readFileSync(dir+'colvis3-native-terrain-t7i.ts','utf8');
for(const token of ['surfaceTerrainLayout39(','surfaceTerrainIndices39(layout39)','surfaceTerrainContactTriangles39(layout39','supportOnly39?NEAR_RINGS:FULL_RINGS','aqua1Water(geometry','geometry.dispose()'])ok(native.includes(token),token);
ok(material.includes('surfaceTerrainDetailExtent39(VISIBLE_FOOTPRINT_RADIUS_T7L,planetPatch?.radiusFootprints)'),'real material integration');
console.log(`HF4: ${checks} checks passed (geometry/topology/contacts/field/material contract); WebGL pending.`);
