import type { SystemSceneSnapshot } from './system-scene-snapshot';
import {systemScenePlanetNavigationGroupsORBVIS1R6} from './system-scene-planet-navigator-orbvis1r6';
export type Orbvis2ObjectKind='star'|'planet'|'moon'|'minor-body'|'artificial';
export interface Orbvis2Destination {
 readonly id:string; readonly title:string; readonly label:string; readonly kind:Orbvis2ObjectKind;
 readonly colorHex:string; readonly category:string; readonly host:string;
}
export interface Orbvis2DestinationGroup {readonly id:string;readonly title:string;readonly items:readonly Orbvis2Destination[];}
export interface Orbvis2Category {readonly title:string;readonly groups:readonly Orbvis2DestinationGroup[];readonly count:number;}
const minorCategories:Readonly<Record<string,string>>={ASTEROID:'Asteroides',COMET:'Cometas',TRANS_NEPTUNIAN_OBJECT:'Objetos transneptunianos',CAPTURED_EXTRASOLAR_OBJECT:'Objetos capturados',INTERSTELLAR_OBJECT:'Objetos interestelares'};
export function orbvis2Destinations(snapshot:SystemSceneSnapshot,artificial:readonly Orbvis2Destination[]=[]):readonly Orbvis2Destination[]{
 const result:Orbvis2Destination[]=[];const seen=new Set<string>();
 const add=(body:Pick<Orbvis2Destination,'id'|'title'|'label'|'kind'|'colorHex'>,category:string,host:string)=>{
  if(seen.has(body.id))return;seen.add(body.id);result.push({...body,category,host});
 };
 for(const star of snapshot.stars)add(star,'Estrellas','Componentes estelares');
 const hosts=new Map<string,string>();
 const planets=new Map([...snapshot.planets,...(snapshot.pulsarPlanetVisuals??[])].map(p=>[p.id,p]));
 for(const group of systemScenePlanetNavigationGroupsORBVIS1R6(snapshot))for(const p of group.planets){hosts.set(p.id,group.title);add(p,'Planetas',group.title);}
 for(const moon of snapshot.moons)add(moon,'Lunas',`${hosts.get(moon.hostPlanetId)??'Anfitrión no resuelto'} · ${planets.get(moon.hostPlanetId)?.title??moon.hostPlanetId}`);
 // Reuse the orbital anchor identity, not parsed object names.
 const orbits=new Map(snapshot.orbits.map(o=>[o.id,o]));
 for(const b of snapshot.minorBodies){
  const anchor=orbits.get(b.orbitId)?.anchorMotionContributions??[];
  const matches=snapshot.stars.filter(s=>s.motionContributions.length===anchor.length&&s.motionContributions.every((c,i)=>c.motionId===anchor[i]?.motionId&&c.scale===anchor[i]?.scale));
  add(b,minorCategories[b.minorBodyKind.name]??'Otros cuerpos',matches.length===1?matches[0]!.title:'Órbitas del sistema');
 }
 for(const a of artificial)add(a,a.category,a.host);
 return result;
}
export function orbvis2DestinationGroups(entries:readonly Orbvis2Destination[],query:string):readonly Orbvis2Category[]{
 const q=query.trim().toLocaleLowerCase('es');
 const categories=new Map<string,Map<string,Orbvis2Destination[]>>();
 for(const e of entries){if(q&&![e.title,e.id,e.label,e.host,e.category].some(s=>s.toLocaleLowerCase('es').includes(q)))continue;
  let groups=categories.get(e.category);if(!groups){groups=new Map();categories.set(e.category,groups);}
  let items=groups.get(e.host);if(!items){items=[];groups.set(e.host,items);}items.push(e);
 }
 return [...categories].map(([title,groups])=>({title,count:[...groups.values()].reduce((s,a)=>s+a.length,0),groups:[...groups].map(([host,items])=>({id:`${title}:${host}`,title:host,items}))}));
}
