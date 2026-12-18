import {STARVIS_DIFFRACTION_BEAMS,STARVIS_DIFFRACTION_TEXTURE_SIZE} from '../system/system-scene-stellar-diffraction-profile';
import type {StarvisFamily} from '../system/system-scene-star-visual-profile-starvis1';
import type {CompactPlanetaryHostType} from '../../domain/stellar/compact-planetary-host';
import {compactEnergeticTierSTARVIS2R4,stellarGlareFloorSTARVIS2R4} from '../system/system-scene-starvis2r4-contract';

export interface HF13OpticalIdentity {
  readonly weight01:number;
  readonly sourceStarvisFamily?:StarvisFamily;
  readonly sourceStarvisGlareScale?:number;
  readonly sourceCompactKind?:CompactPlanetaryHostType;
}
export interface HF13OpticalProfile {
  readonly innerDiameter:number; readonly outerDiameter:number; readonly glareDiameter:number;
  readonly innerOpacity:number; readonly outerOpacity:number; readonly glareOpacity:number;
  readonly transmission:number;
}
const clamp=(v:number,lo=0,hi=1)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):lo;
const smooth=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};

/** Optical-only gains. weight01 is the existing compressed apparent flux, not
 * the intrinsic luminosity. No input objects or irradiances are mutated. */
export function hf13StellarOptics(source:HF13OpticalIdentity,discDiameter:number,distance:number,
  worldPerPixel:number,viewportHeight:number,altitude:number,physicalRadius:number,
  atmosphericTransmission:number,eclipseTransmission:number,topographicOcclusionHF15R1=false):HF13OpticalProfile {
  const w=clamp(source.weight01);
  const brown=source.sourceStarvisFamily==='BROWN_DWARF';
  const giant=source.sourceStarvisFamily==='RGB'||source.sourceStarvisFamily==='AGB'||source.sourceStarvisFamily==='SUPERGIANT';
  const compact=source.sourceCompactKind?compactEnergeticTierSTARVIS2R4(source.sourceCompactKind):null;
  const blackHole=source.sourceCompactKind==='STELLAR_MASS_BLACK_HOLE';
  const floor=stellarGlareFloorSTARVIS2R4(source.sourceStarvisFamily);
  const identity=clamp(source.sourceStarvisGlareScale??1,.25,1.3);
  // STARVIS.SURF.1: a viewport cap alone can squeeze the useful alpha of
  // the radial glow and diffraction beam INSIDE a large stellar disc.
  // Retain the former budget for small stars, but reserve a bounded optical
  // skirt proportional to the *rendered* photosphere for each layer.
  const cap=Math.min(2*distance*Math.tan(.22),worldPerPixel*viewportHeight*.34);
  const apparent=Math.sqrt(w);
  const extent=(factor:number,minimum:number)=>Math.max(discDiameter*minimum,
    Math.min(cap,discDiameter*factor*(.65+.35*apparent)));
  // HF15R1: the actual topographic silhouette owns optical coverage. A
  // geometric fade would suppress the halo before the depressed horizon or
  // impose an artificial first/last contact. Keep it only for bindings with
  // no native terrain; atmospheric and eclipse transmissions are unchanged.
  const horizon=topographicOcclusionHF15R1?1:
    physicalRadius>0?smooth(-physicalRadius,physicalRadius,altitude):(altitude>=0?1:0);
  const transmission=clamp(atmosphericTransmission)*clamp(eclipseTransmission)*horizon;
  const strength=Math.pow(w,.45)*transmission*(blackHole?0:1);
  const compactBoost=compact&&compact.glareOpacity>0?compact.glareOpacity/.84:1;
  return {
    innerDiameter:extent(brown?2.7:giant?4.1:3.5,brown?1.8:giant?2.8:2.4),
    outerDiameter:extent(brown?5.0:giant?9.0:8.0,brown?2.8:giant?4.2:3.8),
    glareDiameter:extent(brown?5.5:compact&&compact.glareDiameter>0?Math.min(11,compact.glareDiameter*.45):giant?9.0:9.5,brown?3.2:4.8),
    innerOpacity:clamp(strength*(brown?.40:giant?.72:.69)),
    outerOpacity:clamp(strength*(brown?.20:giant?.46:.39)),
    glareOpacity:clamp(strength*identity*compactBoost*(brown?.40:Math.max(.70,floor.glareOpacity)),0,.95),
    transmission,
  };
}

/** Analytic adaptation of the STARVIS canvas diffraction profile, slightly
 * wider near its axis for small colonial discs. Straight alpha, white RGB;
 * tint and apparent intensity are supplied per star by the sprite material.
 * No canvas, browser clock, or WebGL readback is required. */
export function hf13DiffractionRGBA(size=STARVIS_DIFFRACTION_TEXTURE_SIZE):Uint8Array<ArrayBuffer> {
  if(!Number.isInteger(size)||size<16||size>1024)throw new RangeError('Resolución de difracción no válida');
  const data=new Uint8Array(size*size*4);
  const beams=STARVIS_DIFFRACTION_BEAMS.map(([a,l,w,o,b])=>({c:Math.cos(a),s:Math.sin(a),l,w,o,b}));
  const half=STARVIS_DIFFRACTION_TEXTURE_SIZE/2;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const dx=((x+.5)/size*2-1)*half,dy=((y+.5)/size*2-1)*half;
    const r=Math.hypot(dx,dy),edge=1-smooth(half*.88,half*.99,Math.max(Math.abs(dx),Math.abs(dy)));
    let alpha=.82*Math.exp(-r*r/(2*19*19))*(1-smooth(42,54,r));
    for(const beam of beams){
      const along=Math.abs(dx*beam.c+dy*beam.s),cross=Math.abs(-dx*beam.s+dy*beam.c);
      if(along>=beam.l)continue;
      const t=along/beam.l;
      const envelope=Math.pow(1-t,2.0)*(1-smooth(.78,1,t));
      const width=Math.max(2.2,beam.w*1.35);
      const beamAlpha=beam.o*envelope*(.83*Math.exp(-.5*(cross/width)**2)+.17*Math.exp(-.5*(cross/Math.max(3,beam.b))**2));
      alpha=1-(1-alpha)*(1-clamp(beamAlpha));
    }
    const i=(y*size+x)*4;
    data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(255*clamp(alpha*edge));
  }
  return data;
}
