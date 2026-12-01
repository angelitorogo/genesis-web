import type * as THREE from 'three';

/** Hide the orbital preview's presentation helpers and other bodies while
 * on a lunar surface. The actual host is rendered once, by the local sky.
 * In combined context the cyan selection torus is enormous at ground scale.
 * Do not change any original geometry, camera or persisted data. */
export function hf11r1HideOrbitalContext(root:THREE.Object3D,site:THREE.Object3D,
  previous:Map<THREE.Object3D,boolean>):void{
  let bodyRoot=site;
  while(bodyRoot.parent&&bodyRoot.parent!==root)bodyRoot=bodyRoot.parent;
  if(bodyRoot.parent!==root)return;
  const hide=(object:THREE.Object3D):void=>{
    if(!previous.has(object))previous.set(object,object.visible);
    object.visible=false;
  };
  for(const object of root.children)if(object!==bodyRoot)hide(object);
  bodyRoot.traverse(object=>{
    if(object.name==='GENESIS selected moon scientific context halo')hide(object);
  });
}
