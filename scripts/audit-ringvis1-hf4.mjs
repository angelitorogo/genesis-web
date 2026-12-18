import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import {performance} from 'node:perf_hooks';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>{
 const result=ts.transpileModule(fs.readFileSync(f,'utf8'),{fileName:f,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
 assert.equal((result.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);m._compile(result.outputText,f);
};
const root='../src/app/presentation/infrastructure/';
const {hf4RingRay:ray,hf4RingDisc:disc,hf4RingTau:tau,hf4RingBands:bands,hf4ProjectedSolidAngle:angle,hf4PhysicalRaySurvives:survives,hf4LocalIllumination:light,hf4OpticalStarState:optics,hf4HostReflectionTransmission:reflect}=require(root+'colsurf-ringvis1-hf4-optics.ts');
const {hf14Snapshot:snapshot,hf14Eclipse:eclipse}=require(root+'colsurf-n2-hf14-eclipses.ts');
const {hostSkyProjectionHF1:project}=require(root+'colsurf-hostvis-hf1-optics.ts');
const {hf11r5Reflection:reflection,hf11r5ReflectionLights:reflectionGains}=require(root+'colsurf-n2-hf11r5-optics.ts');
const {buildSystemSceneRingBandSpecsV1:specs}=require('../src/app/presentation/system/system-scene-ring-bands-ringvis1-hf2.ts');
const {acquireRingProfileRINGVIS1:profile,ringTransmissionRINGVIS1:transmit}=require('../src/app/presentation/system/system-scene-ring-profile-ringvis1.ts');
let n=0;const ok=(v,msg)=>{assert.ok(v,msg);n++};const eq=(a,b)=>{assert.deepEqual(a,b);n++};const close=(a,b,t=1e-10)=>ok(Math.abs(a-b)<=t,`${a} != ${b}`);
const v=(x,y,z)=>({x,y,z}),up=v(0,1,0),dir=a=>v(Math.sin(a),Math.cos(a),0),toward=r=>v(r,10,0);
const fixture={source:'GIANT_RING_PRESENTATION_PROXY_25_9',presenceAuthoritative:false,sourceMoonCount:6,sourceSatelliteCapacityIndex01:.7,sourceMoonRichnessIndex01:.6,sourceMoonArchitectureRegime:'SCIENTIFIC_PREVIEW',sourceIceBearingFractionOfSolids01:.6,sourceReferenceBondAlbedo01:.3,innerRadiusPlanetRadii:1.4,outerRadiusPlanetRadii:5,opticalDepth01:.55,iceFraction01:.65,dustFraction01:.15,bandCount:7,gapCount:2,presentationSeedUint32:73,presentationBaseColorHex:'#bbaa99',presentationAccentColorHex:'#aabbcc'};
const bs=specs(fixture),packed=bands(fixture,bs),plane={centre:v(0,10,0),normal:up,bands:packed};
for(let i=0;i<bs.length;i++){const b=bs[i],p=packed[i];eq(p.profile,profile({seed:fixture.presentationSeedUint32,ordinal:i,opacity:b.opacity01,ice:fixture.iceFraction01,dust:fixture.dustFraction01,inner:p.inner,outer:p.outer}));
 for(let j=0;j<=200;j++){const r=p.inner+(p.outer-p.inner)*(j+.5)/201,h=ray(plane,toward(r));eq(h.region,'band');close(h.radius,r);close(h.tau,tau(p,r));close(h.transmission,transmit(h.tau,10/Math.hypot(r,10)));ok(h.transmission>=0&&h.transmission<=1);}
 if(i){const r=(packed[i-1].outer+p.inner)/2;eq(ray(plane,toward(r)).region,'gap');eq(ray(plane,toward(r)).transmission,1);}}
eq(ray(plane,toward(0)).transmission,1);eq(ray(plane,toward(8)).transmission,1);eq(ray(plane,v(0,-1,0)).transmission,1);eq(ray(plane,toward(2),1).transmission,1);eq(ray(plane,v(1,0,0)).region,'parallel');eq(ray(plane,v(0,0,0)).transmission,1);eq(ray({...plane,normal:v(0,0,0)},toward(2)).transmission,1);
const dense={inner:2,outer:3,profile:Uint8Array.from([0,0,0,180,0,0,0,180])};const thin={inner:3.5,outer:4,profile:Uint8Array.from([0,0,0,20,0,0,0,20])};const simple={...plane,bands:[dense,thin]};
ok(ray(simple,toward(2.5)).transmission<ray(simple,toward(3.75)).transmission);eq(ray(simple,toward(3.25)).transmission,1);
// Rotate both the ring plane and ray, preserving transmission.
const rot=p=>v(p.x, -p.z,p.y);for(let r=1;r<5;r+=.025){close(ray(simple,toward(r)).transmission,ray({...simple,centre:rot(simple.centre),normal:rot(simple.normal)},rot(toward(r))).transmission);}
const star=(a,r=.005)=>({id:'star:0',direction:dir(a),angularRadius:r,distance:1e5});
const wide=disc(simple,star(Math.atan(.3),.06),1e5);ok(wide.transmission>0&&wide.transmission<1);ok(wide.bandFraction>0&&wide.bandFraction<1);eq(wide.sampleCount,48);
const seq=[1,2.5,3.25,3.75,4.5].map(r=>Math.atan(r/10));const history=seq.map(a=>disc(simple,star(a),1e5));eq(history[0].transmission,1);ok(history[1].transmission<1);eq(history[2].transmission,1);ok(history[3].transmission<1);eq(history[4].transmission,1);
seq.slice().reverse().forEach((a,i)=>eq(disc(simple,star(a),1e5),history[history.length-1-i]));
// Regression: requested angle is large, but ring volume forces actual solid angle down.
const proj=project(.001,50,.7,1,1,[{extentRadius:5,stableRingHF1:true,enabled:true}]);ok(proj!==null);const actual=angle(proj,1);ok(actual<.2);ok(angle(proj,.9)<actual);eq(angle(null,1),0);
const src=a=>({...dir(a),sourceStarId:'A',weight01:1,angularRadiusRadians:.002,distanceAuHF14:1});
const body={id:'host',direction:up,distance:100,physicalAngle:.01,visualAngle:.7};
const before=snapshot([src(.35)],[body],up,[.01])[0];eq(before.optical.transmission,0);
const after=snapshot([src(.35)],[{...body,visualAngle:actual}],up,[.01],undefined,undefined,true)[0];eq(after.optical.transmission,1);eq(optics(after,true,true).coreVisible,true);eq(light(after,undefined,.4,.3).directTransmissionHF14,.3);eq(optics(after,true,true).haloTransmission,1);
// Physical diagnostic remains distinct; the reconciled apparent eclipse limits local lighting.
const onlyVisual=snapshot([src(.1)],[{...body,visualAngle:actual}],up,[.01],undefined,undefined,true)[0];eq(onlyVisual.optical.transmission,0);eq(onlyVisual.physical.transmission,1);eq(light(onlyVisual,undefined).directTransmissionHF14,0);eq(light(onlyVisual,undefined).transmission01,0);eq(light(onlyVisual,undefined).diffuseTransmissionHF16,0);eq(reflect(onlyVisual,src(.1),{...body,visualAngle:actual}),0);eq(optics(onlyVisual,true,true).coreVisible,false);
const both=snapshot([src(0)],[{...body,visualAngle:actual}],up,[.01],undefined,undefined,true)[0];eq(light(both,undefined).directTransmissionHF14,0);eq(optics(both,true,true).coreVisible,false);eq(optics(after,true,true).coreVisible,true);eq(optics(after,false,false).coreVisible,false);eq(optics(after,false,true).coreVisible,true);
const noPhysical=snapshot([src(.1)],[{...body,visualAngle:actual}],up,[.01])[0];eq(light(noPhysical,undefined).directTransmissionHF14,0);
const three=[src(.35),{...src(0),sourceStarId:'B',distanceAuHF14:2},{...src(.8),sourceStarId:'C',distanceAuHF14:3}];const states=snapshot(three,[{...body,visualAngle:actual}],up,[.01,.01,.01],undefined,undefined,true);eq(states.map(s=>optics(s,true,true).coreVisible),[true,false,true]);eq(states.map(s=>light(s,undefined).directTransmissionHF14),[1,0,1]);
const pstar=star(0);eq(survives(up,pstar,[{id:'m',direction:up,angularRadius:.1,distance:2}]),false);eq(survives(up,pstar,[{id:'m',direction:up,angularRadius:.1,distance:2e5}]),true);
// Independent horizon and annular factors; no ring applied to sprite opacity.
const h=snapshot([src(.35)],[{...body,visualAngle:actual}],up,[.01],undefined,()=>({available:.5,conditional:.8}),true)[0];close(light(h,.6,.4,.25,true).directTransmissionHF14,.15);eq(light(h,.6,.4,.25,true).horizonTransmissionHF16,.5);eq(optics(h,true,true).haloTransmission,1);
// External zero is an independent legacy upper bound, not a physical ring gain.
for(const external of [0,.5,1]){
 const s=snapshot([{...src(.35),transmission01:external}],[],up,[.01])[0];
 eq(optics(s,true,true),{coreVisible:external>0,haloTransmission:external});
 eq(light(s,external).directTransmissionHF14,external);
}
const actualHost={...body,visualAngle:actual};
eq(reflect(after,src(.35),actualHost),1);
const sibling={...actualHost,id:'sibling'};
const siblingOnly=snapshot([src(.1)],[sibling],up,[.01],undefined,undefined,true)[0];
eq(reflect(siblingOnly,src(.1),actualHost),1);
// Both directions of time, all phases, same projected geometry and independent lights.
const angles=Array.from({length:241},(_,i)=>-.36+i*.003);
const frame=a=>{const s=snapshot([src(a)],[actualHost],up,[.01],undefined,undefined,true)[0];return {physical:s.physical.transmission,visual:s.optical.transmission,light:light(s,undefined),core:optics(s,true,true).coreVisible,reflection:reflect(s,src(a),actualHost)};};
const cycle=angles.map(frame);
for(let i=0;i<cycle.length;i++){
 const f=cycle[i];ok(f.light.transmission01<=f.physical+1e-12);ok(f.light.transmission01<=f.visual+1e-12);
 close(f.reflection,f.visual);eq(f.core,f.visual>0);
 if(f.visual===0){eq(f.light.directTransmissionHF14,0);eq(f.light.diffuseTransmissionHF16,0);eq(f.reflection,0);}
 eq(frame(angles[cycle.length-1-i]),cycle[cycle.length-1-i]);
}
// Exercise the real reflection law, including its non-linear visual lift.
const reflected=(a,b)=>{const s=snapshot([src(a)],[actualHost],up,[.01],undefined,undefined,true)[0];
 const l={direction:dir(a),gain:1,colorHex:'#ffffff'};
 const args=[.01,Math.PI/2,v(0,-1,0),.2,{r:.2,g:.2,b:.2}];
 return reflection(...args,[{...l,gain:b?reflect(s,src(a),actualHost):1}]);};
ok(reflected(.1,false).visual01>0);eq(reflectionGains(reflected(.1,true).visual01),{directional:0,hemisphere:0});
eq(reflected(.35,true),reflected(.35,false));ok(reflected(.35,true).visual01>0);
const other=src(.8),stars=[src(.1),{...other,sourceStarId:'B'}];
const pair=snapshot(stars,[actualHost],up,[.01,.01],undefined,undefined,true);
const powers=stars.map((s,i)=>({direction:s,gain:.5*reflect(pair[i],s,actualHost),colorHex:i?'#3355ff':'#ff5533'}));
eq(powers.map(p=>p.gain),[0,.5]);
const reflectedPair=reflection(.01,Math.PI/2,v(0,-1,0),.2,{r:.2,g:.2,b:.2},powers);
ok(reflectedPair.visual01>0);ok(reflectedPair.color.b>reflectedPair.color.r);
const start=performance.now();for(let i=0;i<1000;i++)disc(plane,star(Math.atan((1.2+3.9*i/999)/10)),1e5);const ms=performance.now()-start;
console.log(`RINGVIS.1-HF4 / HF4R1: ${n} comprobaciones CPU superadas. 1000 consultas de disco: ${ms.toFixed(1)} ms (sin renderizador).`);
