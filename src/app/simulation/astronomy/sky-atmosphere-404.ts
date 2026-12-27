/** SkyModel 40.4: read-only optical column and ray state. The Rayleigh
 * coefficients and continuum are supplied by ATM-VIS, not recomputed here.
 * The three bands are diagnostic wavelengths, not measured display primaries.
 * No horizon/eclipse, cloud opacity, artificial light or planetshine is folded
 * into the optical column. All visual gains are explicitly approximate. */
export interface SkyBands404 {readonly at450Nm:number;readonly at550Nm:number;readonly at650Nm:number}
export type SkyRGB404=readonly [number,number,number];
export interface SkyAerosols404 {
  readonly opticalDepth550:number;
  /** Angstrom exponent: only an explicit input, never inferred from pressure. */
  readonly exponent:number;
  readonly scaleHeightMeters:number|null;
  readonly singleScatteringAlbedo01:number|null;
  readonly asymmetry:number|null;
}
export interface SkyAtmosphere404 {
  readonly status:'VACUUM'|'MOLECULAR'|'UNRESOLVED';
  readonly pressurePascal:number|null;
  readonly radiusMeters:number|null;
  readonly scaleHeightMeters:number|null;
  readonly densityKgM3:number|null;
  readonly rayleigh:SkyBands404|null;
  readonly aerosols:SkyAerosols404|null;
}
export interface SkyAtmosphereFrame404 {
  readonly column:SkyAtmosphere404;
  readonly heightMeters:number|null;
  readonly molecularFraction:number|null;
  readonly aerosolFraction:number|null;
  readonly visualColumn:number;
  readonly skyFraction:number;
  readonly density01:number;
}
export interface SkyAtmosphereRay404 {
  /** Molecular + explicit aerosol extinction only, no absorption inventory. */
  readonly bandTransmission:SkyBands404|null;
  readonly estimatedTransmission01:number|null;
  readonly opticalTransmission01:number;
  readonly directGain01:number;
  readonly colorFilter:SkyRGB404;
  readonly scatter:SkyRGB404|null;
  readonly legacyWarmth:number;
}
const valid=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const unit=(v:number)=>valid(v)?Math.max(0,Math.min(1,v)):0;
const pos=(v:unknown):v is number=>valid(v)&&v>0;
const boundedDepth=(v:number)=>Math.max(0,Math.min(1e12,v));
const ONE:SkyBands404=Object.freeze({at450Nm:1,at550Nm:1,at650Nm:1});
const WHITE:SkyRGB404=Object.freeze([1,1,1]);
const vacuumRay:SkyAtmosphereRay404=Object.freeze({bandTransmission:ONE,estimatedTransmission01:1,
  opticalTransmission01:1,directGain01:1,colorFilter:WHITE,scatter:null,legacyWarmth:0});
const bandsValid=(b:SkyBands404|null):b is SkyBands404=>!!b&&[b.at450Nm,b.at550Nm,b.at650Nm].every(v=>valid(v)&&v>=0);
const fraction=(height:number|null,scale:number|null)=>height!==null&&valid(height)&&pos(scale)?Math.exp(-Math.max(0,height)/scale):null;
const scatterFraction=(tau:number,f:number)=>tau>1e-8?-Math.expm1(-Math.min(700,tau*f))/-Math.expm1(-Math.min(700,tau)):f;
/** Spherical exponential-column approximation for outward rays. The rational
 * slant factor is normalized at zenith and finite at tangency. Not an exact
 * Chapman integral and not a refraction or below-tangent ray solver. */
export function skyAirMass404(elevationRadians:number,radiusMeters:number|null,scaleHeightMeters:number|null):number {
  const sine=unit(Math.sin(valid(elevationRadians)?elevationRadians:0));
  if(!pos(radiusMeters)||!pos(scaleHeightMeters))return 1/Math.max(.05,sine);
  const curvature=Math.max(1e-12,Math.min(1e12,2*(scaleHeightMeters/radiusMeters)));
  return Math.max(1,(1+Math.sqrt(1+curvature))/(sine+Math.sqrt(sine*sine+curvature)));
}
/** An idealized local height above reference surface. If the terrain elevation
 * is not calibrated, the caller may pass estimated height above local ground;
 * it must not be reported as a measured absolute altitude. */
export function skyAtmosphereFrame404(column:SkyAtmosphere404,heightMeters:number|null,legacyDensity01:number):SkyAtmosphereFrame404 {
  const h=valid(heightMeters)?Math.max(0,heightMeters):null;
  if(column.status==='VACUUM')return {column,heightMeters:h,molecularFraction:0,aerosolFraction:0,visualColumn:0,skyFraction:0,density01:0};
  const molecularFraction=fraction(h,column.scaleHeightMeters);
  const aerosolFraction=column.aerosols?fraction(h,column.aerosols.scaleHeightMeters):null;
  const visualColumn=molecularFraction??1;
  const tau=bandsValid(column.rayleigh)?boundedDepth(column.rayleigh.at550Nm):0;
  const aerosol=boundedDepth(column.aerosols?.opticalDepth550??0);
  const aerosolHeight=aerosolFraction??1;
  const opticalColumn=tau+aerosol;
  const weightedColumn=opticalColumn>0?(tau*visualColumn+aerosol*aerosolHeight)/opticalColumn:visualColumn;
  const skyFraction=unit(scatterFraction(opticalColumn,weightedColumn));
  // Preserve the approved HOSTVIS veil near the surface. Only the column
  // variation and a bounded molecular/compositional correction are supplied.
  const molecularAdjustment=column.status==='MOLECULAR'&&pos(column.pressurePascal)
    ?Math.max(.65,Math.min(1.35,Math.sqrt((tau+.000001)/(.0987*column.pressurePascal/101325+.000001)))):1;
  return {column,heightMeters:h,molecularFraction,aerosolFraction,visualColumn:weightedColumn,skyFraction,
    density01:unit(legacyDensity01*weightedColumn*molecularAdjustment)};
}
export function skyAtmosphereRay404(frame:SkyAtmosphereFrame404,elevation:number,continuum:SkyBands404|null):SkyAtmosphereRay404 {
  const c=frame.column;
  if(c.status==='VACUUM')return vacuumRay;
  const legacyHaze=1-(()=>{const t=unit((elevation+.025)/.185);return t*t*(3-2*t);})();
  // Keep old uncalibrated visual atmosphere (including unknown lunar pressure),
  // but make known sub-20-Pa atmospheres continuous towards vacuum.
  const thin=frame.density01<=0?0:valid(c.pressurePascal)?unit(c.pressurePascal/20):1;
  const legacyOptical=1-(.12+.22*legacyHaze)*thin*frame.visualColumn;
  if(c.status!=='MOLECULAR'||!bandsValid(c.rayleigh))return {bandTransmission:null,estimatedTransmission01:null,
    opticalTransmission01:legacyOptical,directGain01:1,colorFilter:WHITE,scatter:null,legacyWarmth:legacyHaze*thin*frame.visualColumn};
  const radius=c.radiusMeters===null?null:c.radiusMeters+(frame.heightMeters??0);
  const mass=skyAirMass404(elevation,radius,c.scaleHeightMeters);
  const molecular=frame.molecularFraction??1;
  const aerosol=c.aerosols;
  const aerosolMass=aerosol?skyAirMass404(elevation,radius,aerosol.scaleHeightMeters):0;
  const aerosolColumn=aerosol?boundedDepth(aerosol.opticalDepth550*(frame.aerosolFraction??1)*aerosolMass):0;
  const molecularTau=[c.rayleigh.at650Nm,c.rayleigh.at550Nm,c.rayleigh.at450Nm];
  const wavelengths=[650,550,450];
  const tau=molecularTau.map((t,i)=>boundedDepth(t*molecular*mass)+boundedDepth(aerosolColumn*Math.pow(550/wavelengths[i]!,aerosol?.exponent??0)));
  const transmission=tau.map(t=>Math.exp(-Math.min(745,Math.max(0,t))));
  const incident=bandsValid(continuum)?[continuum.at650Nm,continuum.at550Nm,continuum.at450Nm]:WHITE;
  const peak=Math.max(...incident,1e-12);
  const weights=incident.map(x=>x/peak);
  const weightSum=weights.reduce((a,b)=>a+b,0);
  const estimated=unit(weightSum>0?transmission.reduce((sum,t,i)=>sum+t*weights[i]!,0)/weightSum:transmission[1]!);
  // The below-tangent optical continuation is only for the existing twilight
  // renderer: no claim to a physical outward slant path there.
  const physical=elevation>=0?{at450Nm:transmission[2]!,at550Nm:transmission[1]!,at650Nm:transmission[0]!}:null;
  const maxT=Math.max(...transmission);
  const spectralFilter=transmission.map(t=>maxT>1e-10? .65+.35*t/maxT:1) as unknown as SkyRGB404;
  const depth=boundedDepth(c.rayleigh.at550Nm*molecular)+boundedDepth((aerosol?.opticalDepth550??0)*(frame.aerosolFraction??1));
  const strength=.28+.42*unit(depth/(depth+2));
  // Bounded presentation adapter, not radiometric calibration: avoid destroying
  // approved terrain/STARVIS intensity, while preserving the original budget.
  const directGain01=unit(1-strength*(1-estimated));
  const opticalTransmission01=unit(.55*legacyOptical+.45*estimated);
  // Single-scattering spectral tendency; only explicitly known aerosol
  // albedo participates. No invented Mie phase or dust pigment.
  const scatter=bandsValid(continuum)?molecularTau.map((t,i)=>{
    const ray=boundedDepth(t*molecular*mass);
    const mie=boundedDepth(aerosolColumn*Math.pow(550/wavelengths[i]!,aerosol?.exponent??0));
    const total=ray+mie;
    return total>0?weights[i]!*(-Math.expm1(-Math.min(700,total)))*(ray+mie*(aerosol?.singleScatteringAlbedo01??0))/total:0;
  }) as unknown as SkyRGB404:null;
  return {bandTransmission:physical,estimatedTransmission01:physical?estimated:null,opticalTransmission01,directGain01,
    colorFilter:spectralFilter,scatter,legacyWarmth:0};
}
/** Daytime contrast is a bounded presentation proxy, not a photometric
 * detection threshold. No new stars/planets are generated. */
export function skyDayContrast404(frame:SkyAtmosphereFrame404,legacyContrast:number,cloudCover:number,hasLuminousSource:boolean):number {
  if(!hasLuminousSource)return unit(legacyContrast);
  if(frame.column.status==='VACUUM')return Math.max(.85,unit(legacyContrast));
  if(frame.column.status==='UNRESOLVED'&&(frame.column.pressurePascal===null||frame.column.pressurePascal>=20))return unit(legacyContrast);
  const opacity=unit(frame.density01*2.2);
  const clear=1-unit(cloudCover)*.45;
  const thinContrast=.85*(1-opacity)**3*clear;
  const depth=frame.column.status==='MOLECULAR'&&bandsValid(frame.column.rayleigh)
    ?boundedDepth(frame.column.rayleigh.at550Nm*(frame.molecularFraction??1))+boundedDepth((frame.column.aerosols?.opticalDepth550??0)*(frame.aerosolFraction??1)):0;
  // Use only a bounded molecular/explicit aerosol contrast correction; no
  // photometric detection claim and no effect on geometric visibility.
  return unit(Math.max(legacyContrast*Math.exp(-.28*depth),thinContrast));
}
/** Optional forward Mie-like Henyey-Greenstein phase for supplied aerosol
 * asymmetry. Returns null when no resolved particle phase is available. */
export function skyMiePhase404(cosAngle:number,asymmetry:number|null):number|null {
  if(!valid(cosAngle)||!valid(asymmetry)||Math.abs(asymmetry)>=1)return null;
  const mu=Math.max(-1,Math.min(1,cosAngle)),g=asymmetry;
  return (1-g*g)/(4*Math.PI*Math.pow(Math.max(1e-12,1+g*g-2*g*mu),1.5));
}
