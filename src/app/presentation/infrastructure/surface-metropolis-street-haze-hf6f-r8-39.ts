import * as THREE from 'three';

// A shallow, terrain-conforming approximation to illuminated fog. The
// accepted pavement triangles are the only support: no global fog changes,
// no new lights, no extra terrain queries or render targets.
export const METRO_R8_HAZE_CITY_LIMIT=4;
export const METRO_R8_HAZE_HEIGHTS=[.022,.065,.125] as const;
export const METRO_R8_HAZE_NAME='HF6f-R8 metropolitan street haze';
export const METRO_R8_HAZE_VERTEX=`
 attribute vec2 hfMetroR8Grid;
 attribute vec2 hfStreetHazeLayer;
 varying vec2 vStreetGrid;
 varying float vStreetDensity;
 uniform float uStreetSpacing;
 void main(){
  vec3 p=position+vec3(0.0,hfStreetHazeLayer.x*uStreetSpacing,0.0);
  vec4 mv=modelViewMatrix*vec4(p,1.0);
  vStreetGrid=hfMetroR8Grid;
  vStreetDensity=hfStreetHazeLayer.y;
  gl_Position=projectionMatrix*mv;
 }`;
export const METRO_R8_HAZE_FRAGMENT=`
 varying vec2 vStreetGrid;
 varying float vStreetDensity;
 uniform vec4 uMetroR8Night;
 uniform vec4 uMetroR8Bounds;
 void main(){
  vec2 uv=vStreetGrid;
  vec2 f=clamp((uv-uMetroR8Bounds.xy)/max(vec2(0.0001),uMetroR8Bounds.zw-uMetroR8Bounds.xy),0.0,1.0);
  float night=clamp(mix(mix(uMetroR8Night.x,uMetroR8Night.y,f.x),mix(uMetroR8Night.z,uMetroR8Night.w,f.x),f.y),0.0,1.0);
  vec2 q=abs(fract(uv+0.5)-0.5);
  vec2 major=1.0-step(vec2(0.5),mod(abs(floor(uv+0.5)),4.0));
  vec2 width=mix(vec2(0.14),vec2(0.24),major);
  vec2 mask=(1.0-smoothstep(width*0.25,width,q))*mix(vec2(0.53),vec2(1.0),major);
  float street=max(mask.x,mask.y);
  // Stable, broad variations instead of bright uniform sheets or moving noise.
  float cloud=0.76+0.15*sin(uv.x*2.7+uv.y*1.6)+0.09*sin(uv.y*4.1-uv.x*1.9);
  vec2 border=min(uv-uMetroR8Bounds.xy,uMetroR8Bounds.zw-uv);
  float edge=smoothstep(0.0,0.30,min(border.x,border.y));
  float warm=clamp(max(mask.x*major.x,mask.y*major.y),0.0,1.0);
  vec3 tint=mix(vec3(0.56,0.20,0.055),vec3(0.72,0.105,0.022),warm);
  // Normal alpha blending gently veils objects behind the local haze.
  // Keep the density bounded even where multiple streets cross.
  float alpha=clamp(street*night*cloud*edge*vStreetDensity,0.0,0.16);
  if(alpha<0.002) discard;
  gl_FragColor=vec4(tint,alpha);
  #include <colorspace_fragment>
 }`;

export function attachMetroStreetHazeR8(layer:THREE.Group,pavement:THREE.BufferGeometry,spacing:number,
 gain:{value:THREE.Vector4},bounds:{value:THREE.Vector4},atmosphere:boolean){
 if(!atmosphere||!Number.isFinite(spacing)||spacing<=0)return null;
 const index=pavement.getIndex(),position=pavement.getAttribute('position'),grid=pavement.getAttribute('hfMetroR8Grid');
 if(!index||index.count===0||!position||!grid)return null;
 const geometry=new THREE.InstancedBufferGeometry();
 // Own the buffers so disposal cannot invalidate the opaque pavement.
 geometry.setAttribute('position',position.clone());geometry.setAttribute('hfMetroR8Grid',grid.clone());geometry.setIndex(index.clone());
 geometry.setAttribute('hfStreetHazeLayer',new THREE.InstancedBufferAttribute(new Float32Array(METRO_R8_HAZE_HEIGHTS.flatMap((h,i)=>[h,[.16,.11,.065][i]!])),2));
 geometry.instanceCount=METRO_R8_HAZE_HEIGHTS.length;
 geometry.computeBoundingBox();if(geometry.boundingBox)geometry.boundingBox.max.y+=spacing*METRO_R8_HAZE_HEIGHTS[2];
 geometry.boundingSphere=geometry.boundingBox?.getBoundingSphere(new THREE.Sphere())??null;
 const material=new THREE.ShaderMaterial({vertexShader:METRO_R8_HAZE_VERTEX,fragmentShader:METRO_R8_HAZE_FRAGMENT,
  uniforms:{uStreetSpacing:{value:spacing},uMetroR8Night:gain,uMetroR8Bounds:bounds},transparent:true,depthTest:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false});
 const mesh=new THREE.Mesh(geometry,material);mesh.name=METRO_R8_HAZE_NAME;mesh.visible=false;layer.add(mesh);
 return {mesh,update(){mesh.visible=Math.max(gain.value.x,gain.value.y,gain.value.z,gain.value.w)>.012;},dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();}};
}
