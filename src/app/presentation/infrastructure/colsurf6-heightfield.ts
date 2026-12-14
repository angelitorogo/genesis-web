/** GENESIS COLSURF.6G — campo geológico local continuo, determinista y sin cámara.
 * Unidades: x/z/height expresadas en la huella física de la colonia.
 * NO es un patrón UV repetido: hay deformación de dominio, colinas, crestas,
 * erosión y distribución mineral asociada a la posición del enclave.
 */
export interface Colsurf6TerrainFieldInput {
  readonly seed:number;
  readonly radius:number;
  readonly landform?:'PLAIN'|'COAST'|'CRATER_RIM'|'CRATER_INTERIOR'|'HIGHLAND'|'BASIN'|'GENERAL';
  readonly surfaceClass?:'LIQUID'|'ICE'|'LAND'|'DESERT';
  readonly surfaceStyle?:string;
  readonly iceFraction01?:number;
  readonly lunar?:boolean;
  /** 39.1: natural region, no settlement clearing or access roads. */
  readonly naturalRegion39?:boolean;
  /** HF6e: pavement comes from realized infrastructure, not an imaginary axis. */
  readonly suppressSyntheticRoadHF6e?:boolean;
}
export interface Colsurf6TerrainFieldSample {
  readonly height:number;
  readonly rock:number;
  readonly sediment:number;
  readonly road:number;
  readonly ridge:number;
  readonly slope:number;
}
const clamp=(n:number,a=0,b=1)=>Math.min(b,Math.max(a,n));
const smooth=(a:number,b:number,n:number)=>{const x=clamp((n-a)/(b-a));return x*x*(3-2*x);};
function hash(x:number,z:number,seed:number):number{
  let n=(Math.imul(x,374761393)+Math.imul(z,668265263)+Math.imul(seed,1442695041))>>>0;
  n=Math.imul(n^(n>>>13),1274126177)>>>0;
  return ((n^(n>>>16))>>>0)/4294967295;
}
function valueNoise(x:number,z:number,seed:number):number{
  const ix=Math.floor(x),iz=Math.floor(z),fx=x-ix,fz=z-iz;
  const a=fx*fx*(3-2*fx),b=fz*fz*(3-2*fz);
  const p=hash(ix,iz,seed)*(1-a)+hash(ix+1,iz,seed)*a;
  const q=hash(ix,iz+1,seed)*(1-a)+hash(ix+1,iz+1,seed)*a;
  return p*(1-b)+q*b;
}
function fbm(x:number,z:number,seed:number):number{
  let n=0,a=.54,total=0;
  for(let i=0;i<5;i++){
    n+=valueNoise(x,z,seed+i*997)*a;total+=a;
    x=x*2.07+3.73;z=z*2.03-5.19;a*=.51;
  }
  return n/total;
}
/** Sample the same site at any camera zoom/angle => same exact data. */
export function colsurf6SampleTerrain(
  x:number,z:number,config:Colsurf6TerrainFieldInput,
):Colsurf6TerrainFieldSample{
  const {seed,radius}=config;
  const kind=config.landform??'GENERAL';
  const r=Math.hypot(x,z);
  const theta=(hash(17,31,seed)-.5)*Math.PI*2;
  const u=x*Math.cos(theta)+z*Math.sin(theta);
  const v=-x*Math.sin(theta)+z*Math.cos(theta);
  const warpX=(fbm(u/35+9,v/35-7,seed+151)-.5)*22;
  const warpZ=(fbm(u/40-6,v/40+15,seed+283)-.5)*22;
  const wx=u+warpX,wz=v+warpZ;
  const continental=fbm(wx/165,wz/165,seed+307);
  const macro=fbm(wx/60,wz/60,seed+397);
  const middle=fbm(wx/21,wz/21,seed+509);
  const small=fbm(wx/5.5,wz/5.5,seed+631);
  const fine=fbm(wx/1.2,wz/1.2,seed+743);
  const longRidge=Math.pow(1-Math.abs(2*fbm(wx/47,wz/28,seed+857)-1),3.3);
  const ridgeNoise=fbm(wx/28,wz/28,seed+947);
  const ridges=smooth(.50,.80,longRidge)*(.45+.55*ridgeNoise);
  const plains=kind==='PLAIN';
  const coast=kind==='COAST';
  const volcanic=config.surfaceStyle?.toLowerCase()==='volcanic';
  const ice=(config.iceFraction01??0)>.60||config.surfaceClass==='ICE';
  const regional=plains?.48:coast?.62:kind==='HIGHLAND'?1.40:volcanic?1.26:1;
  const surfaceScale=config.surfaceClass==='LIQUID'?.38:
    config.surfaceClass==='ICE'?.72:config.surfaceClass==='DESERT'?.86:1;
  const geomScale=regional*surfaceScale;
  const localShape=Math.max(0,(continental-.40)*7.2+(macro-.36)*6.6+
    (middle-.43)*3.5+ridges*4.1+(small-.5)*1.35+(fine-.5)*.28);
  // COLSURF.6H: proteger TODA la colonia, no solo su centro. Las lomas
  // comienzan después de un amplio corredor de implantación (20..54 huellas).
  // El mismo campo continúa hasta la región lejana y sólo se atenúa
  // suavemente en el borde exterior, fuera de la zona de observación.
  const entry=config.naturalRegion39?1:config.lunar
    ?smooth(Math.min(20,Math.max(3,radius*.25)),Math.min(54,Math.max(6,radius*.60)),r)
    :smooth(20,54,r);
  const exit=1-smooth(radius*.86,radius*.995,r);
  const feature=entry*exit*geomScale;
  let road=0;
  if(!config.naturalRegion39&&!config.suppressSyntheticRoadHF6e){
    const roadAngle=(hash(71,13,seed)-.5)*2.2;
    const roadX=x*Math.cos(roadAngle)+z*Math.sin(roadAngle);
    const roadZ=-x*Math.sin(roadAngle)+z*Math.cos(roadAngle);
    const roadAxis=roadZ-1.65*Math.sin(roadX*.044+seed*.00019)-
      (fbm(roadX/17,roadZ/17,seed+1211)-.5)*3.2;
    road=(1-smooth(.60,2.6,Math.abs(roadAxis)))*smooth(4,13,roadX)*
      (1-smooth(radius*.66,radius*.88,roadX));
  }
  let height=Math.max(0,localShape-1.0)*feature;
  // Un enclave con localidad de cráter conocida conserva un borde irregular
  // y una región interior baja, sin excavar ni modificar la corteza original.
  if(config.lunar&&(kind==='CRATER_RIM'||kind==='CRATER_INTERIOR')){
    const craterRadius=Math.min(28,radius*.31);
    const centreX=kind==='CRATER_INTERIOR'?0:Math.min(34,radius*.39);
    const d=Math.hypot(u-centreX,v)/Math.max(1,craterRadius);
    const rim=Math.exp(-Math.pow((d-1)*5.4,2));
    const bowl=1-smooth(.36,.9,d);
    height=Math.max(0,height*(1-.65*bowl)+rim*3.4*feature);
  }
  // Roads are compacted into the same heightfield, never a floating ribbon.
  height=Math.max(0,height-road*.23*feature);
  const rock=clamp((middle-.28)*.94+ridges*.38+(fine-.5)*.19,0,1);
  const sediment=clamp((1-rock)*.69+(small-.5)*.25+.13,0,1);
  const slope=clamp((ridges*.55+Math.abs(middle-.5)*.65)*geomScale,0,1);
  if(ice)height*=.65;
  return Object.freeze({height,rock,sediment,road,ridge:ridges,slope});
}
