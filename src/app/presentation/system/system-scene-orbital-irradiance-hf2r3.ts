/** HF2R3 irradiance curve retained in HF2R4 only for bounded metal shadow fill.
 * Architectural emitters no longer depend on this curve. */
export const HF2R3_LAMP_MARKER='genesisOrbitalLampHF2R3';
export const HF2R3_DARK=0.12;
export const HF2R3_SUFFICIENT=0.55;
export const HF2R3_ABSOLUTE_SUFFICIENT=0.45;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export function orbitalArtificialActivationHF2R3(weights:readonly number[],transmissions:readonly number[]):number {
  let total=0,effective=0;
  for(let i=0;i<Math.min(3,weights.length);i++){
    const w=weights[i]??0,t=transmissions[i]??1;
    if(!Number.isFinite(w)||w<=0)continue;
    total+=w;effective+=w*clamp(Number.isFinite(t)?t:1);
  }
  // No valid source information: do not infer an eclipse.
  if(total<=1e-8)return 0;
  const available=Math.max(effective/total,HF2R3_SUFFICIENT*effective/HF2R3_ABSOLUTE_SUFFICIENT);
  const x=clamp((available-HF2R3_DARK)/(HF2R3_SUFFICIENT-HF2R3_DARK));
  return 1-x*x*(3-2*x);
}
export const HF2R3_ACTIVATION_GLSL=`
float genesisHF2R3Activation(vec3 weights,vec3 transmissions){
  vec3 w=max(weights,vec3(0.0));
  float total=dot(w,vec3(1.0));
  if(total<=1e-8)return 0.0;
  float effective=dot(w,clamp(transmissions,0.0,1.0));
  float available=max(effective/total,${HF2R3_SUFFICIENT.toFixed(2)}*effective/${HF2R3_ABSOLUTE_SUFFICIENT.toFixed(2)});
  return 1.0-smoothstep(${HF2R3_DARK.toFixed(2)},${HF2R3_SUFFICIENT.toFixed(2)},available);
}`;
