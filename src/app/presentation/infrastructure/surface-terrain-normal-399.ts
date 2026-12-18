/** Dry planetary ground: evaluate the existing body-fixed height detail in a
 * relative tangent frame. The determinant is dimensionless, so no scene-unit
 * epsilon or unbounded perturbation on grazing/sliver triangles is required.
 * Nothing changes the mesh, albedo, illumination, water or emission. */
export const SURFACE_TERRAIN_NORMAL_399_GLSL=`
float groundDx399=length(colsurf4DpxT7l);
float groundDy399=length(colsurf4DpyT7l);
float groundHx399=dFdx(colsurf4HeightT7l);
float groundHy399=dFdy(colsurf4HeightT7l);
if(groundDx399>1e-20 && groundDy399>1e-20){
 vec3 groundTx399=colsurf4DpxT7l/groundDx399;
 vec3 groundTy399=colsurf4DpyT7l/groundDy399;
 vec3 groundRx399=cross(groundTy399,normal);
 vec3 groundRy399=cross(normal,groundTx399);
 float groundDet399=dot(groundTx399,groundRx399);
 float groundQuality399=smoothstep(.04,.25,abs(groundDet399));
 if(abs(groundDet399)>.04){
  vec3 groundPerturb399=(groundHx399/groundDx399*groundRx399+groundHy399/groundDy399*groundRy399)/groundDet399;
  groundPerturb399*=min(1.0,.24/max(length(groundPerturb399),1e-8));
  normal=normalize(normal-groundPerturb399*groundQuality399*colsurf4GrazingT7l);
 }
}
`;
