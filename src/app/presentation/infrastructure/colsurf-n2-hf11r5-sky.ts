import * as THREE from 'three';
import {hf11r4BindHorizon} from './colsurf-n2-hf11r4-sky-compositor';

/** One plane for the ENTIRE object, including transparent shells and rings. */
export function hf11r5BindHorizon(root:THREE.Object3D):THREE.Plane {
  return hf11r4BindHorizon(root);
}
export function hf11r5UpdateHorizon(plane:THREE.Plane,eye:THREE.Vector3,up:THREE.Vector3):void {
  plane.normal.copy(up).normalize();
  plane.constant=-plane.normal.dot(eye);
}

/** The large host can make the original interpolated shell normals visible as
 * facets. Evaluate the optical normal on the actual ellipsoid along the pixel
 * ray, using the existing optical shader and its existing light uniforms.
 * A slightly conservative proxy mesh covers the analytic silhouette. Only
 * the temporary colony host is affected; the orbital material stays intact. */
export function hf11r5StabilizeAtmosphere(mesh:THREE.Mesh,material:THREE.ShaderMaterial,radius:number):boolean {
  const vertexMarker='vec4 genesisViewPosition = modelViewMatrix * vec4(position, 1.0);';
  const fragmentMarker='vec3 genesisNormal = normalize(vGenesisAtmosphereNormalView);\n  vec3 genesisView = normalize(vGenesisAtmosphereViewDirection);';
  if(!Number.isFinite(radius)||radius<=0||!material.vertexShader.includes(vertexMarker)||!material.fragmentShader.includes(fragmentMarker))return false;
  const modelView=new THREE.Matrix4(),viewToLocal=new THREE.Matrix4(),normalToView=new THREE.Matrix3();
  material.uniforms['hf11r5ViewToLocal']={value:viewToLocal};
  material.uniforms['hf11r5NormalToView']={value:normalToView};
  material.uniforms['hf11r5ShellRadius']={value:radius};
  material.vertexShader='varying vec3 vHF11R5ViewPosition;\n'+material.vertexShader.replace(vertexMarker,vertexMarker+'\n vHF11R5ViewPosition=genesisViewPosition.xyz;');
  material.fragmentShader=`varying vec3 vHF11R5ViewPosition;
uniform mat4 hf11r5ViewToLocal;
uniform mat3 hf11r5NormalToView;
uniform float hf11r5ShellRadius;
`+material.fragmentShader.replace(fragmentMarker,`
  vec3 hf11r5Origin=(hf11r5ViewToLocal*vec4(0.0,0.0,0.0,1.0)).xyz;
  vec3 hf11r5Ray=normalize((hf11r5ViewToLocal*vec4(vHF11R5ViewPosition,0.0)).xyz);
  float hf11r5B=dot(hf11r5Origin,hf11r5Ray);
  float hf11r5C=dot(hf11r5Origin,hf11r5Origin)-hf11r5ShellRadius*hf11r5ShellRadius;
  float hf11r5D=hf11r5B*hf11r5B-hf11r5C;
  if(hf11r5D<=0.0)discard;
  float hf11r5T=-hf11r5B-sqrt(hf11r5D);
  if(hf11r5T<=0.0)discard;
  vec3 genesisNormal=normalize(hf11r5NormalToView*(hf11r5Origin+hf11r5Ray*hf11r5T));
  vec3 genesisView=normalize(-vHF11R5ViewPosition);
`);
  const previous=mesh.onBeforeRender;
  mesh.onBeforeRender=function(renderer,scene,camera,geometry,drawMaterial,group){
    previous.call(this,renderer,scene,camera,geometry,drawMaterial,group);
    modelView.multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld);
    viewToLocal.copy(modelView).invert();
    normalToView.getNormalMatrix(modelView);
    material.uniformsNeedUpdate=true;
  };
  // A single front face integrates the optical chord; the shell does not
  // write depth. The stable bias avoids quantized coplanar depth at the limb.
  material.side=THREE.FrontSide;
  material.depthTest=true;material.depthWrite=false;
  material.polygonOffset=true;material.polygonOffsetFactor=-1;material.polygonOffsetUnits=-1;
  material.needsUpdate=true;
  return true;
}
