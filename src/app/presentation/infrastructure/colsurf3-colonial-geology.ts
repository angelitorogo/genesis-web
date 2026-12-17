/** GENESIS COLSURF.3 — Geología local determinista de presentación.
 * No genera observaciones científicas, modifica VIDA ni asigna biomas.
 * Todos los números espaciales se expresan en huellas COLVIS.2.
 */
import type {EnvironmentWorld396} from '../environment/environment-world-396';
import type {SurfaceGeologyProfile39,SurfaceGeologySettlement39} from './surface-global-geology-39';
export type Colsurf3GeologyKind = 'REGOLITH' | 'ICE' | 'VOLCANIC' | 'ROCK' | 'MIXED';
export interface Colsurf3Environment {
  readonly moon:boolean;
  /** 39.2: world-only, independent of the selected locality. */
  readonly globalGeology39?:SurfaceGeologyProfile39;
  /** 39.6: bounded colour multiplier, no geometry or physical lighting. */
  readonly environmentTone396?:(x:number,y:number,z:number)=>number;
  readonly environmentSnowWorldHF5?:Pick<EnvironmentWorld396,'sample'>;
  readonly globalGeologySettlements39?:readonly SurfaceGeologySettlement39[];
  /** Presentation-only body-fixed urban relief mask (cities and roads). */
  readonly urbanReliefHF4R2?:(x:number,y:number,z:number)=>number;
  readonly surfaceStyle:string;
  readonly iceCoverage01:number;
  readonly baseColorHex:string;
  readonly pressurePascal:number|null;
  readonly temperatureKelvin:number|null;
  readonly function:string;
  /** Solo presentación: señal atmosférica existente, no presión inferida. */
  readonly atmospherePresent?:boolean|null;
  /** Color óptico atmosférico confirmado por el modelo, NO color del suelo. */
  readonly atmosphereTintHex?:string|null;
  /** Optional geographic class sampled from the very same atlas as the orbital view. */
  readonly localGeographyClassCOLSURF6?:'LIQUID'|'ICE'|'LAND'|'DESERT';
  readonly localMineralTintHexCOLSURF6?:string;

  /** Nubosidad acreditada por el modelo: no inferir nubes por presión. */
  readonly cloudCoverageFraction01?:number|null;
  /** Nubosidad visible justo sobre la colonia o en su vecindad inmediata. */
  readonly localCloudCoverageFraction01?:number|null;
  /** Nubosidad próxima al enclave: útil para ver si aparecen bancos cerca. */
  readonly nearbyCloudCoverageFraction01?:number|null;
  readonly regionalCloudCoverageFraction01?:number|null;
  readonly nearestCloudAngularDistanceRadians?:number|null;
  readonly localCloudClassCOLSURF6JHF1?:'CLEAR'|'NEAR_CLOUDS'|'CLOUD_ADJACENT'|'UNDER_CLOUDS';
  readonly cloudBearingRadiansCOLSURF6JHF1?:number|null;
  /** Contexto local explícito cuando el modelo lo aporta. */
  readonly localityKind?:string|null;
  readonly localityDescriptor?:string|null;
  readonly coastProximity01?:number|null;
  readonly craterProximity01?:number|null;
  readonly waterPresence01?:number|null;
  readonly plainness01?:number|null;
}
export interface Colsurf3Crater {
  readonly x:number;readonly z:number;readonly radius:number;
  readonly depth:number;readonly age01:number;
}
const clamp=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export function colsurf3Hash(x:number,z:number,seed:number):number{
  let n=Math.imul(x|0,0x6c50b47c)^Math.imul(z|0,0x1b873593)^(seed|0);
  n=Math.imul(n^(n>>>15),0x85ebca6b);
  n=Math.imul(n^(n>>>13),0xc2b2ae35);
  return ((n^(n>>>16))>>>0)/4294967295;
}
export function colsurf3Noise(x:number,z:number,seed:number):number{
  const ix=Math.floor(x),iz=Math.floor(z),fx=x-ix,fz=z-iz;
  const ax=fx*fx*(3-2*fx),az=fz*fz*(3-2*fz);
  const a=colsurf3Hash(ix,iz,seed),b=colsurf3Hash(ix+1,iz,seed);
  const c=colsurf3Hash(ix,iz+1,seed),d=colsurf3Hash(ix+1,iz+1,seed);
  return (a+(b-a)*ax)*(1-az)+(c+(d-c)*ax)*az;
}
export function colsurf3GeologyKind(env:Colsurf3Environment):Colsurf3GeologyKind{
  const style=env.surfaceStyle.toUpperCase();
  if(style.includes('VOLCAN'))return 'VOLCANIC';
  if(style.includes('ICY')||style.includes('ICE')||env.iceCoverage01>=.65)return 'ICE';
  if(env.moon)return 'REGOLITH';
  if(style.includes('MIXED')||style.includes('OCEAN'))return 'MIXED';
  return 'ROCK';
}
/** Cráteres con depresión y rim tridimensional, evitando la base colonial. */
export function colsurf3Craters(seed:number,kind:Colsurf3GeologyKind,environment?:Colsurf3Environment|null):readonly Colsurf3Crater[]{
  const locality=colsurf3LocalityProfile(environment);
  const n=(kind==='REGOLITH'?58:kind==='ICE'?30:kind==='VOLCANIC'?10:18)+(locality.crater01>.45?8:0);
  const craters:Colsurf3Crater[]=[];
  for(let i=0;i<n;i++){
    const radius=(kind==='REGOLITH'?.85:1.28)+Math.pow(colsurf3Hash(i,8,seed),2)*
      (kind==='REGOLITH'?12:8.4);
    const angle=colsurf3Hash(i,43,seed)*Math.PI*2;
    const distance=(locality.crater01>.45?10:6)+Math.sqrt(colsurf3Hash(i,87,seed))*112;
    const x=Math.cos(angle)*distance,z=Math.sin(angle)*distance;
    if(distance-radius<4.4)continue;
    craters.push(Object.freeze({x,z,radius,depth:radius*(.10+.16*colsurf3Hash(i,31,seed)),
      age01:colsurf3Hash(i,73,seed)}));
  }
  return Object.freeze(craters);
}

export type Colsurf3LocalityKind='GENERAL'|'PLAIN'|'CRATER_RIM'|'CRATER_INTERIOR'|'COAST'|'HIGHLAND'|'BASIN';
export interface Colsurf3LocalityProfile {
  readonly kind:Colsurf3LocalityKind;
  readonly coast01:number;
  readonly crater01:number;
  readonly plain01:number;
  readonly water01:number;
}
const colsurf3Text=(value:string|null|undefined)=>value?.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()??'';
export function colsurf3LocalityProfile(env?:Colsurf3Environment|null):Colsurf3LocalityProfile{
  const text=`${env?.localityKind??''} ${env?.localityDescriptor??''}`.trim();
  const normalized=colsurf3Text(text);
  const coast01=clamp(env?.coastProximity01??(normalized.includes('costa')||normalized.includes('coast')||normalized.includes('shore')?0.9:0));
  const crater01=clamp(env?.craterProximity01??(normalized.includes('crater')||normalized.includes('cuenca')?0.82:0));
  const water01=clamp(env?.waterPresence01??(normalized.includes('mar')||normalized.includes('ocean')||normalized.includes('shore')?0.75:0));
  const plain01=clamp(env?.plainness01??(normalized.includes('llanura')||normalized.includes('plain')?0.86:0));
  return Object.freeze({kind: (
    normalized.includes('crater') && (normalized.includes('rim')||normalized.includes('borde')) ? 'CRATER_RIM' :
    normalized.includes('crater') || normalized.includes('cuenca') ? 'CRATER_INTERIOR' :
    normalized.includes('coast') || normalized.includes('costa') || normalized.includes('shore') ? 'COAST' :
    normalized.includes('plain') || normalized.includes('llanura') || normalized.includes('planicie') ? 'PLAIN' :
    normalized.includes('highland') || normalized.includes('meseta') || normalized.includes('altiplano') ? 'HIGHLAND' :
    normalized.includes('basin') || normalized.includes('depresion') ? 'BASIN' : 'GENERAL'
  ) as Colsurf3LocalityKind,coast01,crater01,plain01,water01});
}

export interface Colsurf3Sample {
  readonly elevation:number;
  readonly rock01:number;
  readonly deposit01:number;
  readonly edgeBlend01:number;
  readonly relief01:number;
}
/** Superficie conectada al cuerpo nativo: la explanación local es suave y
 * toda la geografía desaparece gradualmente antes de llegar al borde. */
export function colsurf3Sample(
  x:number,z:number,seed:number,kind:Colsurf3GeologyKind,
  craters:readonly Colsurf3Crater[],outerRadius:number,environment?:Colsurf3Environment|null,
):Colsurf3Sample{
  const r=Math.hypot(x,z);
  const safe=smooth(2.2,8.4,r);
  // La pendiente vuelve a cero antes del borde físico y la variación del
  // material comparte ese mismo fundido: no se crean polígonos-isla.
  const edge=1-smooth(outerRadius*.58,outerRadius*.94,r);
  const locality=colsurf3LocalityProfile(environment);
  const axis=colsurf3Hash(11,29,seed)*Math.PI*2;
  const dirX=Math.cos(axis),dirZ=Math.sin(axis);
  const localU=x*dirX+z*dirZ;
  const localV=-x*dirZ+z*dirX;
  const warpX=(colsurf3Noise(x*.016,z*.016,seed+801)-.5)*8;
  const warpZ=(colsurf3Noise(x*.016+19,z*.016-6,seed+823)-.5)*8;
  const wx=x+warpX,wz=z+warpZ;
  const macro=colsurf3Noise(wx*.018,wz*.018,seed+41)-.5;
  const hills=colsurf3Noise(wx*.058,wz*.058,seed+89)-.5;
  const fine=colsurf3Noise(wx*.42,wz*.42,seed+137)-.5;
  const grain=colsurf3Noise(x*.93,z*.93,seed+463)-.5;
  const ridge=1-Math.abs(colsurf3Noise(wx*.095,wz*.095,seed+307)*2-1);
  const channels=1-Math.abs(colsurf3Noise(wx*.034+21,wz*.034-12,seed+587)*2-1);
  const reliefBias=locality.kind==='PLAIN'?.78:locality.kind==='COAST'?.84:locality.kind==='CRATER_INTERIOR'?1.08:locality.kind==='CRATER_RIM'?1.16:1;
  const strength=(kind==='VOLCANIC'?1.34:kind==='ICE'?.78:kind==='REGOLITH'?.94:1.05)*reliefBias;
  const macroHeight=(2.7*macro+1.25*hills+.28*fine+.16*grain+.48*ridge+.28*channels)*strength;
  let localityHeight=0;
  let localityDeposit=0;
  let localityReliefBoost=0;
  if(locality.kind==='CRATER_RIM' || locality.kind==='CRATER_INTERIOR'){
    const craterCentreU=outerRadius*(locality.kind==='CRATER_RIM'?0.60:0.34);
    const craterCentreV=(colsurf3Hash(5,17,seed)-.5)*outerRadius*.24;
    const craterRadius=outerRadius*(locality.kind==='CRATER_RIM'?0.80:0.54);
    const craterDx=localU-craterCentreU,craterDz=localV-craterCentreV;
    const craterAngle=Math.atan2(craterDz,craterDx);
    const craterWarp=(colsurf3Noise(craterDx*.045+17,craterDz*.045-11,seed+941)-.5)*.28+
      Math.sin(craterAngle*3.0+seed*.0017)*.09;
    const craterEllipse=1.0+.12*Math.sin(craterAngle*2.0+seed*.0009);
    const d=Math.hypot(craterDx,craterDz)/(craterRadius*Math.max(.68,craterEllipse+craterWarp));
    const bowl=Math.pow(Math.max(0,1-d*d),1.85);
    const rimWidth=.20+.05*(colsurf3Noise(craterDx*.03-9,craterDz*.03+7,seed+953)-.5);
    const rim=Math.pow(Math.max(0,1-Math.abs(d-1)/rimWidth),1.75);
    localityHeight+= craterRadius*(rim*.018-bowl*(locality.kind==='CRATER_RIM'?.008:.015));
    localityDeposit+= clamp((1-d)*.28 + rim*.20);
    localityReliefBoost=Math.max(localityReliefBoost,clamp(rim*.86+bowl*.48));
  }
  if(locality.kind==='COAST'){
    const coastOffset=(colsurf3Hash(7,23,seed)-.5)*outerRadius*.16;
    const coastCurve=Math.sin(localV*.05+seed*.0011)*outerRadius*.030+
      Math.sin(localV*.015-seed*.0007)*outerRadius*.055+
      (colsurf3Noise(localU*.012+31,localV*.022-17,seed+967)-.5)*outerRadius*.16;
    const shoreSigned=localU-(coastOffset+coastCurve);
    const shoreBand=1-smooth(4.5,17.5,Math.abs(shoreSigned));
    const basinSide=1-smooth(-outerRadius*.17,outerRadius*.12,shoreSigned);
    localityHeight+=(-.16*basinSide + .07*shoreBand)*strength;
    localityDeposit+=shoreBand*.38 + basinSide*.14;
    localityReliefBoost=Math.max(localityReliefBoost,shoreBand*.42);
  }
  if(locality.kind==='PLAIN'){
    localityHeight-=Math.abs(macro)*.34;
    localityDeposit+=.08;
  }
  let height=macroHeight+localityHeight;
  let ejecta=0;
  let craterRelief=0;
  if(kind!=='VOLCANIC')for(const crater of craters){
    const d=Math.hypot(x-crater.x,z-crater.z)/crater.radius;
    if(d>1.65)continue;
    const bowl=Math.pow(Math.max(0,1-d*d),2.2);
    const rim=Math.pow(Math.max(0,1-Math.abs(d-1)/.19),2.1);
    const terrace=Math.pow(Math.max(0,1-Math.abs(d-.58)/.28),1.7)*.24;
    const splash=Math.max(0,1-(d-1)/.58);
    const craterContribution=crater.depth*(rim*.92+terrace-bowl*1.05);
    height+=craterContribution;
    craterRelief=Math.max(craterRelief,clamp(rim+bowl*.82+terrace));
    ejecta=Math.max(ejecta,splash*.42*(1-crater.age01*.72));
  }
  const relief01=clamp(.24+Math.abs(macro)*.28+Math.abs(hills)*.18+craterRelief*.4+ridge*.18+localityReliefBoost*.32);
  // La esfera original no se perfora: negativo representa depresiones con
  // respecto al relieve vecino y el mínimo queda sobre la malla anfitriona.
  // Aproximación suavizada a max(0,h): evita las terrazas planas producidas
  // por el antiguo max y permite depresiones suaves sin perforar el anfitrión.
  const organicHeight=(height+Math.sqrt(height*height+.72))*.5+.30;
  const elevation=.004+organicHeight*safe*edge;
  const rock01=clamp(.25+ridge*.24+channels*.15+Math.abs(hills)*.36+fine*.12);
  return Object.freeze({
    elevation,rock01,
    deposit01:clamp(.24+ejecta*.58-fine*.07+grain*.06+localityDeposit*.55),
    edgeBlend01:clamp(edge),
    relief01,
  });
}
export function colsurf3TerrainRingRadii(outer:number):readonly number[]{
  if(!Number.isFinite(outer)||outer<=0)return Object.freeze([]);
  const radii=[0];
  const add=(end:number,step:number)=>{
    const begin=radii[radii.length-1]!;
    const count=Math.max(1,Math.ceil((end-begin)/step));
    for(let i=1;i<=count;i++)radii.push(begin+(end-begin)*i/count);
  };
  // COLSURF.4R1-HF: preservar el contrato del auditor (<100 anillos
  // para radio 120) y el presupuesto <22k triángulos con ANGULAR=104.
  // Más detalle local que COLSURF.3, sin sobrepasar el límite de rendimiento.
  add(Math.min(18,outer),.38);
  if(outer>18)add(Math.min(72,outer),1.35);
  if(outer>72)add(outer,5.2);
  return Object.freeze(radii);
}
