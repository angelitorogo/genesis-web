/** CT-0 optical presentation only. The physical stellar directions, radii,
 * illumination and eclipses are not inputs that this adapter can mutate. */
import {refractionDisc419} from '../../simulation/astronomy/sky-phenomena-4013';

export interface RefractionDisplay4112 {
  readonly eligible:boolean;
  readonly elevation:number;
  readonly physicalRadius:number;
  readonly visualRadius:number;
  readonly pressure:number|null;
  readonly temperature:number|null;
  readonly column:number;
  readonly shift:number;
  readonly transmission:number;
  readonly horizonTransmission:number;
  readonly ringPresent:boolean;
  /** Minimum clearance from the edge of any other physical/visual disc. */
  readonly clearance:number;
}

/** Full, isolated, resolved discs only. Leave existing horizon/eclipses alone
 * in ambiguous contacts. No numerical or atmospheric defaults are invented. */
export function refractionDisplayScale4112(input:RefractionDisplay4112):number {
  const {eligible,elevation,physicalRadius,visualRadius,pressure,temperature,column,
    shift,transmission,horizonTransmission,ringPresent,clearance}=input;
  if(!eligible||ringPresent||![elevation,physicalRadius,visualRadius,column,shift,transmission,horizonTransmission].every(Number.isFinite)||
    physicalRadius<=0||visualRadius<=0||visualRadius>.10||shift<=0||
    transmission<1-1e-8||horizonTransmission<1-1e-8||
    elevation<=Math.max(physicalRadius,visualRadius)||
    !(clearance>Math.max(physicalRadius,visualRadius)+shift+.004))return 1;
  const scale=refractionDisc419(elevation,physicalRadius,pressure,temperature,column)??1;
  const smooth=(x:number)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
  // Fade into the full-disc domain so approaching the geometric horizon or a
  // neighbouring disc cannot abruptly switch between round and compressed.
  const margin=elevation-Math.max(physicalRadius,visualRadius);
  const isolation=clearance-Math.max(physicalRadius,visualRadius)-shift-.004;
  const blend=smooth(margin/Math.max(.002,visualRadius*.5))*smooth(isolation/.004);
  return 1-(1-scale)*blend;
}

export interface Axis4112 {readonly x:number;readonly y:number;readonly z:number}
/** Local vertical projected into the stellar tangent plane (not screen Y). */
export function tangentVertical4112(direction:Axis4112,up:Axis4112):Axis4112|null {
  const d=Math.hypot(direction.x,direction.y,direction.z),u=Math.hypot(up.x,up.y,up.z);
  if(!(d>0&&u>0&&Number.isFinite(d)&&Number.isFinite(u)))return null;
  const x=direction.x/d,y=direction.y/d,z=direction.z/d;
  const projection=(up.x*x+up.y*y+up.z*z)/u;
  const a=up.x/u-x*projection,b=up.y/u-y*projection,c=up.z/u-z*projection;
  const n=Math.hypot(a,b,c);
  return n>1e-8?{x:a/n,y:b/n,z:c/n}:null;
}

/** Reference affine map, also used to certify the inverse-ray mask. */
export function compressAxis4112(v:Axis4112,axis:Axis4112,ratio:number):Axis4112 {
  const k=(v.x*axis.x+v.y*axis.y+v.z*axis.z)*(ratio-1);
  return {x:v.x+axis.x*k,y:v.y+axis.y*k,z:v.z+axis.z*k};
}

/** Preserve the original material's colour, granulation and normals. Only
 * the projected vertex position changes. The sphere geometry stays shared. */
export function refractedVertex4112(vertex:string):string {
  const marker='gl_Position = projectionMatrix * viewMatrix * worldPosition;';
  if(!vertex.includes(marker))throw new Error('41.12: shader fotosférico incompatible');
  return 'uniform vec4 uSurfaceRefraction4112;\n'+vertex.replace(marker,`
    if (uSurfaceRefraction4112.w < 1.0) {
      vec3 axis4112 = uSurfaceRefraction4112.xyz;
      worldPosition.xyz += axis4112 * dot(worldPosition.xyz - modelMatrix[3].xyz, axis4112) * (uSurfaceRefraction4112.w - 1.0);
    }
    ${marker}`);
}

/** Inverse-transform the ray AND the centre before the validated HF3 mask.
 * Merely shrinking the mesh would leave a dark ring where the halo is cut.
 * This variant is only installed on canonical surface stars. */
export function refractedMask4112(fragment:string):string {
  const marker='vec3 ray = normalize(vStarOpticalViewSURF2HF1);';
  if(!fragment.includes(marker)||!fragment.includes('vec3 c = uStarSphereViewSURF2HF1.xyz;'))throw new Error('41.12: máscara óptica incompatible');
  return 'uniform vec4 uSurfaceRefractionView4112;\n'+fragment.replace(marker,`${marker}
    if (uSurfaceRefractionView4112.w < 1.0) {
      vec3 axis4112 = uSurfaceRefractionView4112.xyz;
      float inverse4112 = 1.0 / uSurfaceRefractionView4112.w - 1.0;
      ray = normalize(ray + axis4112 * dot(ray, axis4112) * inverse4112);
      c += axis4112 * dot(c, axis4112) * inverse4112;
    }`);
}
