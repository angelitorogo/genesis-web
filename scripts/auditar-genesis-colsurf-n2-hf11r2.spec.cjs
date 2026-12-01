const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const dir='src/app/presentation/infrastructure/';
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
function load(n){const exports={};vm.runInNewContext(ts.transpileModule(read(dir+n),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports});return exports;}
const {hf11r2HostAngle:angle,hf11r2Rank:rank,hf11r2SiblingAngle:sibling}=load('colsurf-n2-hf11r2-magnification.ts');
const {hf11r1HostSkyProjection:project}=load('colsurf-n2-hf11r1-host-projection.ts');
let n=0;function check(v){assert.ok(v);n++;}
for(const r of [.5,1,5,15])for(let i=1;i<=12;i++)for(const d of [2,3,5,10,20,50,100,1000]){
 const physical=Math.asin(1/d),a=angle(physical,r,i);check(a>0&&a<=110*Math.PI/360);check(a>=angle(physical,r,i+1));
 const p=project(.00001,10,a,1,1,[1.05,2.7]);check(p);check(Math.abs(Math.asin(p.scale/p.distance)-a)<1e-10);check(p.distance+p.scale<10);check(p.distance-p.scale>.00001);
}
check(sibling(.01)===.025);check(rank({moonOrdinal:3,orbit:{semiMajorAxisPlanetRadii:9}},[{moonOrdinal:8,orbit:{semiMajorAxisPlanetRadii:2}}])===2);
const preview=read('src/app/presentation/scientific-body-preview/scientific-body-preview.ts'),night=read(dir+'colsurf-n1-local-night.ts'),html=read('src/app/presentation/scientific-body-preview/scientific-body-preview.html');
check(preview.includes('siblingCentre.clone().sub(observer)'));check(preview.includes('moon.moonOrdinal!==this.colonyInspectedMoonHF11R1?.moonOrdinal'));check(night.includes('moon.visualAngularRadiusRadians??moon.angularRadiusRadians'));check(html.includes('CENTRAR EN OTRAS LUNAS'));check(html.includes('colonyHasSiblingTargetsHF11R2()'));
console.log(`HF11R2: ${n} comprobaciones numéricas y estáticas correctas`);
