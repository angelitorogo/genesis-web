/** Local analytic glow in one batched draw: no render target, full-screen blur,
 * texture, light source or terrain sampling. Depth-tested in the surface scene. */
import * as THREE from 'three';
export const HF6F_R7_GLOW_LIMIT=96;
export const HF6F_R7_HAZE_LIMIT=4;
export interface MetroGlowHF6fR7 {
 readonly centre:THREE.Vector3; readonly width:number; readonly height:number;
 readonly color:readonly [number,number,number]; readonly strength:number;
 readonly haze:boolean; readonly night:()=>number;
}
export const HF6F_R7_GLOW_VERTEX=`
 attribute vec3 hfGlowCentre; attribute vec2 hfGlowSize; attribute vec3 hfGlowColor;
 attribute float hfGlowNight; attribute float hfGlowStrength; attribute float hfGlowHaze;
 varying vec2 vGlowUV; varying vec3 vGlowColor; varying float vGlowAlpha; varying float vGlowHaze;
 void main(){
  vec4 c=modelViewMatrix*vec4(hfGlowCentre,1.0);
  float scale=length(modelViewMatrix[0].xyz);
  vec2 size=hfGlowSize*scale;
  float z=max(-c.z,0.000001);
  // Cap projected size near the camera to avoid large additive overdraw.
  float screen=max(size.x*projectionMatrix[0][0],size.y*projectionMatrix[1][1])/z;
  float limit=mix(0.20,0.75,hfGlowHaze);
  float shrink=min(1.0,limit/max(screen,0.000001));
  c.xy+=position.xy*size*shrink;
  gl_Position=projectionMatrix*c;
  vGlowUV=position.xy*2.0;vGlowColor=hfGlowColor;vGlowHaze=hfGlowHaze;
  vGlowAlpha=hfGlowStrength*clamp(hfGlowNight,0.0,1.0)*step(0.000001,-c.z)*smoothstep(0.08,0.40,shrink);
 }`;
export const HF6F_R7_GLOW_FRAGMENT=`
 varying vec2 vGlowUV; varying vec3 vGlowColor; varying float vGlowAlpha; varying float vGlowHaze;
 void main(){
  float r2=dot(vGlowUV,vGlowUV);
  float halo=exp(-r2*mix(5.5,3.8,vGlowHaze))*(1.0-smoothstep(0.48,1.0,r2));
  gl_FragColor=vec4(vGlowColor,clamp(halo*vGlowAlpha,0.0,1.0));
  #include <colorspace_fragment>
 }`;
export function attachMetroGlowHF6fR7(layer:THREE.Group,entries:readonly MetroGlowHF6fR7[]){
 // The caller supplies real, successfully placed metropolitan structures only.
 const selected=[...entries.filter(e=>!e.haze).slice(0,HF6F_R7_GLOW_LIMIT),...entries.filter(e=>e.haze).slice(0,HF6F_R7_HAZE_LIMIT)];
 if(!selected.length)return null;
 const geometry=new THREE.InstancedBufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,-.5,0,.5,.5,0,-.5,.5,0],3));
 geometry.setAttribute('hfGlowCentre',new THREE.InstancedBufferAttribute(new Float32Array(selected.flatMap(e=>e.centre.toArray())),3));
 geometry.setAttribute('hfGlowSize',new THREE.InstancedBufferAttribute(new Float32Array(selected.flatMap(e=>[e.width,e.height])),2));
 geometry.setAttribute('hfGlowColor',new THREE.InstancedBufferAttribute(new Float32Array(selected.flatMap(e=>[...e.color])),3));
 geometry.setAttribute('hfGlowStrength',new THREE.InstancedBufferAttribute(new Float32Array(selected.map(e=>e.strength)),1));
 geometry.setAttribute('hfGlowHaze',new THREE.InstancedBufferAttribute(new Float32Array(selected.map(e=>e.haze?1:0)),1));
 const night=new THREE.InstancedBufferAttribute(new Float32Array(selected.length),1);night.setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('hfGlowNight',night);
 geometry.instanceCount=selected.length;
 const material=new THREE.ShaderMaterial({vertexShader:HF6F_R7_GLOW_VERTEX,fragmentShader:HF6F_R7_GLOW_FRAGMENT,
  transparent:true,depthTest:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
 const mesh=new THREE.Mesh(geometry,material);mesh.name='HF6f-R7 metropolitan selective glow';mesh.frustumCulled=false;mesh.visible=false;layer.add(mesh);
 return {update(){let changed=false,visible=false;selected.forEach((entry,i)=>{const value=Math.fround(Math.max(0,Math.min(1,entry.night())));visible=visible||value>0.001;if(night.getX(i)!==value){night.setX(i,value);changed=true;}});if(changed)night.needsUpdate=true;mesh.visible=visible;},
 dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();}};
}
