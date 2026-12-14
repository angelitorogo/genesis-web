/** HF6g: surface-only architectural shells for the existing LOCAL and atlas
 * detail buildings. The canonical placement, dimensions, access and terrain
 * support are owned by HF5/HF6e. No city or geographic data is generated here. */
import type {UrbanBuildingHF5,UrbanCivilizationProfileHF6} from './surface-urban-network-hf5-39';
export type SettlementShapeHF6g='RESIDENCE'|'TERRACES'|'HUB'|'TOWER'|'SPIRE'|'HIVE';
export interface SettlementTemplateHF6g {
 readonly positions:number[];readonly colors:number[];readonly emissionUV:number[];
}
export function settlementShapeHF6g(style:UrbanBuildingHF5['style'],seed=0):SettlementShapeHF6g|null{
 const variant=settlementSeedHF6g(seed^0x6ab7f123);
 switch(style){
  case 'PORT':case 'PLATFORM':return null; // operational decks keep their original contract
  case 'LOWRISE':return 'TERRACES';case 'CIVIC':return 'HUB';
  case 'TOWER':return variant>.76?'SPIRE':'TOWER';case 'SPIRE':return 'SPIRE';case 'HIVE':return 'HIVE';
  case 'MIDRISE':return variant>.67?'HUB':'RESIDENCE';
 }
}
/** Independent bounded seed; no random calls or camera/time dependence. */
export function settlementSeedHF6g(seed:number):number{
 let x=seed>>>0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
 return ((x^(x>>>16))>>>0)/4294967296;
}
type V3=readonly [number,number,number];
// y, extent of the polygon, material tone. Horizontal seams use distinct
// material bands. All parts stay inside the OLD unit box, including footings.
type Ring=readonly [number,number,number];
export function settlementTemplateHF6g(shape:SettlementShapeHF6g,profile:UrbanCivilizationProfileHF6):SettlementTemplateHF6g{
 const very=profile.startsWith('VERY_'),reptile=profile.endsWith('REPTILIAN'),insect=profile.endsWith('INSECTOID');
 const out: SettlementTemplateHF6g={positions:[],colors:[],emissionUV:[]};
 // A chamfered rectangle is more technological than another plain cylinder.
 const square:readonly (readonly [number,number])[]=[[-.70,-1],[.70,-1],[1,-.70],[1,.70],[.70,1],[-.70,1],[-1,.70],[-1,-.70]];
 const polygon=(sides:number)=>Array.from({length:sides},(_,i)=>[Math.cos(i*Math.PI*2/sides),Math.sin(i*Math.PI*2/sides)] as const);
 const contour=insect?polygon(10):reptile?polygon(6):square;
 const tint:V3=insect?[.82,.94,.86]:reptile?[1,.90,.76]:[.82,.91,1];
 function triangle(a:V3,b:V3,c:V3,tone:number,uv:readonly number[]):void{
  out.positions.push(...a,...b,...c);out.emissionUV.push(...uv);
  for(let i=0;i<3;i++)out.colors.push(tint[0]*tone,tint[1]*tone,tint[2]*tone);
 }
 function loft(rings:readonly Ring[],section=contour,sx=1,sz=1,ox=0,oz=0):void{
  const n=section.length;
  const at=(j:number,i:number):V3=>{const [y,r]=rings[j]!,[x,z]=section[i%n]!;return [ox+x*r*.5*sx,y,oz+z*r*.5*sz];};
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
   const a=at(j,i),b=at(j,i+1),c=at(j+1,i),d=at(j+1,i+1);
   const [lo,r0,tone]=rings[j]!,[hi,r1]=rings[j+1]!;
   // Only near-vertical faces carry windows. Shelves/roofs use their own
   // small perimeter accents rather than a stretched window texture.
   const face=Math.abs(hi-lo)<Math.abs(r1-r0)*.20?2:0;
   const l=lo+.5,h=hi+.5;
   triangle(a,c,b,tone,[0,l,face,0,h,face,1,l,face]);
   triangle(b,c,d,tone,[1,l,face,0,h,face,1,h,face]);
  }
  const last=rings.length-1;
  for(let i=0;i<n;i++){
   const bottom=rings[0]![0],top=rings[last]![0];
   triangle([ox,bottom,oz],at(0,i),at(0,i+1),.43,[0,0,-1,0,0,-1,0,0,-1]);
   triangle([ox,top,oz],at(last,i+1),at(last,i),.67,[.5,top+.5,1,1,top+.5,1,1,top+.5,1]);
  }
 }
 switch(shape){
  case 'RESIDENCE':
   // Broad entry plinth, chamfered habitable body, mechanical rooftop.
   loft([[-.5,.92,.57],[-.39,1,.65],[-.34,.83,.80],[.22,.83,.68],[.27,.95,.90],[.32,.95,.52],[.35,.48,.72],[.5,.48,.76]],contour,1,.95);break;
  case 'TERRACES':
   loft([[-.5,1,.58],[-.29,1,.68],[-.25,.84,.83],[-.05,.84,.67],[0,.66,.85],[.21,.66,.65],[.25,.43,.84],[.43,.43,.65],[.5,.32,.78]],contour,1,1);break;
  case 'HUB':
   // A central service building with two low technological wings. Shared
   // plinth visually connects them without exceeding the existing parcel.
   loft([[-.5,.98,.54],[-.35,.98,.76],[-.30,.92,.60]],contour);
   loft([[-.30,.92,.66],[.12,.92,.69],[.20,1,.85],[.27,1,.54],[.31,.72,.82],[.50,.56,.73]],contour,.48,.78);
   for(const side of [-1,1])loft([[-.30,.92,.64],[-.08,1,.70],[.02,.76,.85],[.07,.62,.65]],contour,.22,.75,side*.35,0);
   break;
  case 'TOWER':
   loft([[-.5,1,.55],[-.37,1,.74],[-.33,.68,.85],[.14,.68,.64],[.18,.88,.86],[.27,.88,.66],[.31,.63,.89],[.43,.63,.59],[.47,very?.30:.46,.85],[.5,very?.18:.46,.79]],contour,1,.90);break;
  case 'SPIRE':
   loft([[-.5,.98,.56],[-.36,.98,.76],[-.31,.60,.83],[.13,.53,.69],[.18,.70,.85],[.25,.70,.57],[.31,.30,.81],[.43,.22,.72],[.5,.05,.91]],reptile?polygon(6):insect?polygon(8):square,.94,.94);break;
  case 'HIVE':
   loft([[-.5,.76,.56],[-.39,1,.74],[-.17,1,.69],[-.12,.90,.85],[.12,.88,.67],[.29,.70,.80],[.42,.43,.72],[.5,.19,.88]],polygon(10));break;
 }
 return out;
}
const rows:Record<SettlementShapeHF6g,number>={RESIDENCE:5,TERRACES:4,HUB:4,TOWER:9,SPIRE:7,HIVE:5};
export function patchSettlementVertexHF6g(source:string):string{
 return 'attribute vec3 hfSettlementUV; attribute float hfSettlementSeed; attribute float hfSettlementNight; varying vec3 vHfSettlementUV; varying float vHfSettlementSeed; varying float vHfSettlementNight;\n'+source.replace('#include <begin_vertex>','#include <begin_vertex>\nvHfSettlementUV=hfSettlementUV; vHfSettlementSeed=hfSettlementSeed; vHfSettlementNight=hfSettlementNight;');
}
/** Warm/cool functional windows and a rare luminous crown/vertical accent.
 * Separate caps: small settlements must not become R8-like neon skylines.
 * Analytic filtering preserves energy on distant, subpixel windows. */
export function patchSettlementFragmentHF6g(source:string,shape:SettlementShapeHF6g,very:boolean):string{
 const count=rows[shape]+(very?1:0),columns=shape==='HUB'||shape==='TERRACES'?3:2;
 return `varying vec3 vHfSettlementUV;
 varying float vHfSettlementSeed;
 varying float vHfSettlementNight;
 uniform vec3 uHfSettlementCool;
 uniform vec3 uHfSettlementWarm;
 uniform vec3 uHfSettlementAccent;
 uniform vec3 uHfSettlementAccent2;
 float hfSetIntegral(float x,float duty){return floor(x)*duty+min(fract(x),duty);}
 float hfSetPulse(float x,float duty){
  float w=max(fwidth(x),0.0001);
  return clamp((hfSetIntegral(x+w*0.5,duty)-hfSetIntegral(x-w*0.5,duty))/w,0.0,1.0);
 }
 float hfSetHash(vec3 v){v=fract(v*vec3(0.1031,0.1030,0.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
 vec3 hfSettlementEmission(){
  vec3 p=vHfSettlementUV;float seed=vHfSettlementSeed;
  float night=clamp(vHfSettlementNight,0.0,1.0);
  float y=clamp(p.y,0.0,1.0);
  vec2 grid=vec2(p.x*${columns}.0,y*${count}.0);
  vec2 cell=floor(grid);
  float detail=1.0-smoothstep(0.40,1.40,max(fwidth(grid.x),fwidth(grid.y)));
  float lit=step(0.27,hfSetHash(vec3(cell,seed*97.0+1.0)));
  float power=mix(0.48,1.0,hfSetHash(vec3(cell+vec2(13.0,7.0),seed*97.0+2.0)));
  float warm=step(0.73,hfSetHash(vec3(cell+vec2(5.0,19.0),seed*97.0+3.0)));
  vec3 neutral=mix(uHfSettlementCool,uHfSettlementWarm,mix(0.25,warm,detail));
  float facade=1.0-step(0.5,abs(p.z));
  float mask=hfSetPulse(grid.x+0.29,0.55)*hfSetPulse(grid.y+0.18,0.36)*smoothstep(0.10,0.20,y)*(1.0-smoothstep(0.82,0.94,y))*facade;
  vec3 windows=neutral*mask*mix(0.54,lit*power,detail)*${very?'0.92':'0.76'};
  // Small technical crown and narrow vertical accents on a minority of
  // buildings; never colour the whole facade or light its underside.
  float feature=step(${very?'0.65':'0.79'},seed);
  float crown=hfSetPulse(y*4.0+0.12,0.095)*smoothstep(0.72,0.91,y)*facade;
  float rib=hfSetPulse(p.x+0.04,0.045)*smoothstep(0.22,0.34,y)*(1.0-smoothstep(0.73,0.90,y))*facade;
  float entrance=hfSetPulse(p.x+0.07,0.19)*smoothstep(0.05,0.12,y)*(1.0-smoothstep(0.21,0.29,y))*facade;
  float roof=step(0.5,p.z)*(1.0-step(1.5,p.z))*smoothstep(0.75,0.95,y)*hfSetPulse(p.x+0.06,0.14);
  vec3 neon=mix(uHfSettlementAccent,uHfSettlementAccent2,step(0.82,hfSetHash(vec3(seed*97.0,12.0,45.0))));
  vec3 accent=neon*(max(crown,roof)*0.90+rib*0.54)*feature;
  vec3 entry=uHfSettlementWarm*entrance*0.36;
  return (windows+accent+entry)*night*step(-0.5,p.z);
 }
 `+source.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += hfSettlementEmission();');
}
