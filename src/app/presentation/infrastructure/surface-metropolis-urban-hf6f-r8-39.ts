/** R8 surface-only urban fabric. Cell edges are shared streets, never new
 * planetary graph edges. A single batched pavement carries its own emission. */
import type {MetroBuildingHF6f} from './surface-metropolis-hf6f-r1-39';
import type {Vida38DayUrbanCluster386a} from './vida38-day-urban-38-6a';
import type {UrbanDirectionHF5} from './surface-urban-network-hf5-39';
export interface MetroParcelR8 {readonly i:number;readonly j:number;readonly id:string}
export const METRO_R8_ROAD_HALF=.115;
/** Atlas categories are ranked hotspots, not measured population. Keep weak
 * secondary nuclei on R7; a bright secondary can be a genuine visual city. */
export function metroEligibleR8(cluster:Pick<Vida38DayUrbanCluster386a,'kind'|'brightness'>,strongestCore:number):boolean {
 return cluster.kind==='CORE'||(cluster.kind==='SECONDARY'&&cluster.brightness>=Math.max(180,strongestCore*.70));
}
/** Fit the entire rotated footprint inside the parcel, including its jitter.
 * Outer districts are lower; central towers remain the architectural landmarks. */
export function metroBuildingR8(b:MetroBuildingHF6f,spacing:number,limit:number,very=false):MetroBuildingHF6f {
 const c=metroParcelR8(b,spacing),margin=Math.min(b.x-c.i*spacing,(c.i+1)*spacing-b.x,b.y-c.j*spacing,(c.j+1)*spacing-b.y)-spacing*(METRO_R8_ROAD_HALF+.035);
 const factor=Math.min(1,Math.max(0,margin)/Math.max(1e-12,Math.hypot(b.width,b.depth)*.5));
 const core=Math.max(0,1-Math.hypot(b.x,b.y)/limit),low=b.shape==='PORT'||b.shape==='PAVILION'||b.shape==='TERRACE';
 const landmark=!low&&core>.40&&(b.shape==='CROWN'||b.shape==='NEEDLE')&&b.id%7===0;
 const height=Math.min(very?.00205:.00135,b.height*(low?.78+.22*core:.56+.52*Math.pow(core,.5))*(landmark?1.18:1));
 return {...b,width:b.width*factor,depth:b.depth*factor,height,heightFactor:height/spacing};
}
export const METRO_R8_SUBDIVISIONS=4;
export function metroParcelR8(b:Pick<MetroBuildingHF6f,'x'|'y'>,spacing:number):MetroParcelR8 {
 const i=Math.floor(b.x/spacing),j=Math.floor(b.y/spacing);return {i,j,id:`${i}/${j}`};
}
/** Fill gaps only along shortest Manhattan links between occupied parcels.
 * No new centres: empty connecting cells are streets/plazas, not buildings.
 * A fixed canonical order makes the fabric independent of insertion order. */
export function metroFabricR8(buildings:readonly MetroBuildingHF6f[],spacing:number):MetroParcelR8[]{
 const cells=new Map<string,MetroParcelR8>();
 const add=(i:number,j:number)=>{const id=`${i}/${j}`;cells.set(id,{i,j,id});};
 const occupied=buildings.map(b=>metroParcelR8(b,spacing)).sort((a,b)=>a.i-b.i||a.j-b.j);
 if(!occupied.length)return [];
 // A central cross joins each parcel along the nearer axis. The bounding
 // city footprint remains the same as the existing metropolitan plan.
 for(const c of occupied){add(c.i,c.j);if(Math.abs(c.i)<=Math.abs(c.j)){
  const target=c.i<0?-1:0;for(let i=Math.min(c.i,target);i<=Math.max(c.i,target);i++)add(i,c.j);
  for(let j=Math.min(c.j,0);j<=Math.max(c.j,0);j++)add(target,j);
 }else{const target=c.j<0?-1:0;for(let j=Math.min(c.j,target);j<=Math.max(c.j,target);j++)add(c.i,j);
  for(let i=Math.min(c.i,0);i<=Math.max(c.i,0);i++)add(i,target);}}
 add(0,0);return [...cells.values()].sort((a,b)=>a.i-b.i||a.j-b.j);
}
export interface MetroUrbanLayoutR8 {readonly spacing:number;readonly at:(x:number,y:number)=>UrbanDirectionHF5}
export interface MetroUrbanVertexR8 {readonly direction:UrbanDirectionHF5;readonly u:number;readonly v:number}
/** Same lattice for parcel edges and buildings. Coordinates are integral
 * multiples of 1/subdivisions; neighboring cells share exact vertices. */
export function metroTileVertexR8(layout:MetroUrbanLayoutR8,cell:MetroParcelR8,i:number,j:number,n=METRO_R8_SUBDIVISIONS):MetroUrbanVertexR8 {
 const u=(cell.i*n+i)/n,v=(cell.j*n+j)/n;
 return {direction:layout.at(u*layout.spacing,v*layout.spacing),u,v};
}
export const METRO_R8_STREET_GLSL=`
 varying vec2 vMetroR8Grid;
 uniform vec4 uMetroR8Night;
 uniform vec4 uMetroR8Bounds;
 float metroR8NightAt(vec2 uv){
  vec2 f=clamp((uv-uMetroR8Bounds.xy)/max(vec2(0.0001),uMetroR8Bounds.zw-uMetroR8Bounds.xy),0.0,1.0);
  return clamp(mix(mix(uMetroR8Night.x,uMetroR8Night.y,f.x),mix(uMetroR8Night.z,uMetroR8Night.w,f.x),f.y),0.0,1.0);
 }
 struct MetroR8Surface { vec3 albedo; vec3 radiance; };
 float metroR8Integral(float x,float duty){return floor(x)*duty+min(fract(x),duty);}
 // Analytic box filtering: even a subpixel strip keeps its actual area.
 float metroR8Band(float x,float centre,float halfWidth){
  float w=max(fwidth(x),0.0001),p=x-centre+halfWidth,duty=2.0*halfWidth;
  return clamp((metroR8Integral(p+w*0.5,duty)-metroR8Integral(p-w*0.5,duty))/w,0.0,1.0);
 }
 float metroR8Edges(float x,float offset,float width){return max(metroR8Band(x,offset,width),metroR8Band(x,-offset,width));}
 MetroR8Surface metroR8Surface(){
  vec2 uv=vMetroR8Grid;
  vec2 q=abs(fract(uv+0.5)-0.5);
  vec2 axis=floor(uv+0.5);
  // Every fourth collector and the central cross are major avenues.
  vec2 major=1.0-step(vec2(0.5),mod(abs(axis),4.0));
  vec2 w=mix(vec2(0.080),vec2(0.115),major);
  float roadX=metroR8Band(uv.x,0.0,w.x),roadY=metroR8Band(uv.y,0.0,w.y);
  float road=max(roadX,roadY);
  float pavement=max(metroR8Band(uv.x,0.0,w.x+0.045),metroR8Band(uv.y,0.0,w.y+0.045));
  float edgeX=metroR8Edges(uv.x,w.x*0.72,0.010+major.x*0.008);
  float edgeY=metroR8Edges(uv.y,w.y*0.72,0.010+major.y*0.008);
  float lane=max(metroR8Band(uv.x,0.0,0.006)*major.x,metroR8Band(uv.y,0.0,0.006)*major.y);
  vec3 warmX=mix(vec3(1.0,0.34,0.025),vec3(1.0,0.085,0.010),major.x);
  vec3 warmY=mix(vec3(1.0,0.26,0.018),vec3(1.0,0.13,0.013),major.y);
  float gainX=mix(0.90,2.25,major.x),gainY=mix(0.90,2.25,major.y);
  vec3 strips=max(warmX*edgeX*gainX,warmY*edgeY*gainY);
  strips=max(strips,vec3(1.0,0.42,0.055)*lane*0.90);
  // Warm pools on sidewalks and asphalt, not a fully emissive road surface.
  float haloX=exp(-abs(q.x-w.x*0.72)*27.0),haloY=exp(-abs(q.y-w.y*0.72)*27.0);
  vec3 pool=max(warmX*haloX*0.16,warmY*haloY*0.16);
  float seam=max(metroR8Band(uv.x*4.0,0.0,0.018),metroR8Band(uv.y*4.0,0.0,0.018));
  float blockTone=0.90+0.12*mod(abs(floor(uv.x)+floor(uv.y)),2.0);
  vec3 dark=mix(vec3(0.065,0.073,0.085)*blockTone*(1.0-0.18*seam),vec3(0.092,0.095,0.104),pavement);
  dark=mix(dark,vec3(0.018,0.021,0.029),road);
  MetroR8Surface result;
  result.albedo=dark;
  result.radiance=(strips+pool)*metroR8NightAt(uv);
  return result;
 }
`;
