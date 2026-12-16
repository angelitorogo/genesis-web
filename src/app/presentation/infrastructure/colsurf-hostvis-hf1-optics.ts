import {hf11r1HostSkyProjection} from './colsurf-n2-hf11r1-host-projection';

const unit=(v:number)=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
/** Local observer's optical veil, not the host planet's own atmosphere.
 * Bounded extinction, stronger at low elevation and in daylight. Vacuum is
 * exactly neutral. The same coefficient is used by all layers of the host. */
export function hostAtmosphericVeilHF1(density:number,night:number,elevation:number):number {
  const d=unit(density),n=unit(night);
  if(d===0||!Number.isFinite(elevation))return 0;
  const airMass=1/(.42+.58*unit(Math.sin(elevation)));
  const daylight=1-n*n*(3-2*n);
  // HF2: the old .12–.44 optical depth left distant metal and terrain
  // too contrasty even through a substantial local atmosphere. Keep the
  // extinction continuous and retain a small night-time column contribution.
  const opticalDepth=d*airMass*(.55+1.85*daylight);
  // HF2-HF1: retain the calibrated extinction up to 75%, then approach
  // the 88% ceiling smoothly. Match both value and slope at the knee;
  // a hard clamp flattened the horizon/zenith difference in dense air.
  const kneeDepth=-Math.log(.25);
  if(opticalDepth<=kneeDepth)return -Math.expm1(-opticalDepth);
  return .88-.13*Math.exp(-(opticalDepth-kneeDepth)*(.25/.13));
}

export interface HostSkyLayerExtentHF1 {readonly extentRadius:number;readonly stableRingHF1?:boolean;readonly enabled:boolean}
/** Reserve all ring volumes before any optional layers. If the legacy optical
 * magnification would enclose the eye, continuously cap the PRESENTATION
 * angle instead of switching the rings off. Physical angles remain untouched.
 * Reserve the ring volume even when the user explicitly hides infrastructure,
 * so toggling it does not change the size/placement of the globe. */
export function hostSkyProjectionHF1(near:number,skyDistance:number,angle:number,nativeRadius:number,coreExtent:number,layers:readonly HostSkyLayerExtentHF1[]){
  const required=layers.filter(l=>l.stableRingHF1&&Number.isFinite(l.extentRadius)&&l.extentRadius>0);
  if(!required.length)return hf11r1HostSkyProjection(near,skyDistance,angle,nativeRadius,coreExtent,layers.map(l=>l.enabled?l.extentRadius:0));
  if(![near,skyDistance,angle,nativeRadius,coreExtent].every(Number.isFinite)||near<=0||skyDistance<=near||angle<=0||angle>=Math.PI/2||nativeRadius<=0||coreExtent<=0)return null;
  const extent=Math.max(coreExtent,...required.map(l=>l.extentRadius));
  const room=.97*skyDistance,front=1.1*near;
  if(room<=front)return null;
  // Margin from both the camera and the sky sphere, including large rings.
  const ratioLimit=Math.min(.94,.96*(room-front)/(room+front));
  const stableAngle=Math.asin(Math.min(Math.sin(angle),ratioLimit*nativeRadius/extent));
  const projection=hf11r1HostSkyProjection(near,skyDistance,stableAngle,nativeRadius,extent,layers.map(l=>l.stableRingHF1||l.enabled?l.extentRadius:0));
  return projection;
}
