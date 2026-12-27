/** GENESIS COLSURF.4 — Cielo óptico de reconstrucción, sin alterar física.
 * Nunca utiliza baseColorHex (albedo del suelo) como color de la atmósfera.
 * El tinte explícito del modelo tiene prioridad; si falta se usa una
 * aproximación cromática neutra, no una composición química inventada.
 */
import type { Colsurf3Environment } from './colsurf3-colonial-geology';

export interface Colsurf4SkyProfile {
  readonly hasAtmosphere:boolean;
  readonly skyHex:string;
  readonly horizonHex:string;
  readonly hazeNearFootprints:number;
  readonly hazeFarFootprints:number;
  readonly opticalDensity01:number;
}
const clamp=(n:number,a=0,b=1)=>Math.min(b,Math.max(a,n));
const lerp=(a:number,b:number,t:number)=>a+(b-a)*clamp(t);
const color=(hex:string):readonly [number,number,number]=>{
  const raw=hex.startsWith('#')?hex.slice(1):hex;
  const s=raw.length===3?raw.split('').map(c=>c+c).join(''):raw;
  return [0,2,4].map(n=>parseInt(s.slice(n,n+2),16)) as unknown as readonly [number,number,number];
};
const blend=(a:readonly number[],b:readonly number[],t:number):number[]=>a.map((v,i)=>lerp(v,b[i]!,t));
const hex=(rgb:readonly number[])=>'#'+rgb.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
const mixHex=(a:string,b:string,t:number)=>hex(blend(color(a),color(b),t));
const smoothCloud=(n:number)=>{const x=clamp((n-.18)/.72);return x*x*(3-2*x);};
const DEFAULT_SKY='#7aa4d0';
const namedColors:readonly (readonly [string,string])[]=[
  ['turques','#4abac1'],['cian','#4abac1'],['cyan','#4abac1'],
  ['amarill','#d9bc60'],['yellow','#d9bc60'],['dorado','#d9bc60'],
  ['naranj','#cd8b58'],['orange','#cd8b58'],
  ['roj','#b66d62'],['red','#b66d62'],
  ['verd','#84b19b'],['green','#84b19b'],
  ['blanc','#c8d4df'],['blanq','#c8d4df'],['white','#c8d4df'],['lechoso','#c8d4df'],['lechosa','#c8d4df'],['gris','#a6abb2'],
  ['azul','#769fcf'],['blue','#769fcf'],
];
export function colsurf4NormalizeAtmosphereTint(value:unknown):string|null{
  if(typeof value!=='string')return null;
  const input=value.trim().toLowerCase();
  const raw=input.startsWith('#')?input.slice(1):input;
  if(/^[0-9a-f]{6}$/.test(raw))return '#'+raw;
  if(/^[0-9a-f]{3}$/.test(raw))return '#'+raw.split('').map(c=>c+c).join('');
  for(const [word,tint] of namedColors)if(input.normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(word))return tint;
  return null;
}
/** Lee únicamente campos ópticos explícitos; jamás infiere el cielo del terreno. */
export function colsurf4AtmosphereTintFromModel(...sources:readonly unknown[]):string|null{
  const fields=['presentationAtmosphereColorHex','skyColorHex','atmosphereSkyColorHex','atmosphericSkyColorHex',
    'atmosphereTintHex','atmosphereColorHex','atmosphericColorHex',
    'atmosphereVisualColorHex','atmosphereOpticalColorHex','scatteringColorHex',
    'skyColor','atmosphereColor','atmosphericColor','atmosphereTint',
    'opticalAtmosphereColor','atmosphereColorName'];
  const nested=['atmosphere','atmosphericAppearance','opticalAtmosphere',
    'atmosphereVisual','surfaceEnvironment','surface','presentationAtmosphere'];
  const visited=new Set<unknown>();
  const find=(source:unknown,depth:number):string|null=>{
    if(!source||typeof source!=='object'||visited.has(source))return null;
    visited.add(source);
    const data=source as Record<string,unknown>;
    for(const field of fields){const tint=colsurf4NormalizeAtmosphereTint(data[field]);if(tint)return tint;}
    if(depth<2)for(const field of nested){const tint=find(data[field],depth+1);if(tint)return tint;}
    return null;
  };
  for(const source of sources){const result=find(source,0);if(result)return result;}
  return null;
}
/** Una presión conocida nula significa cielo negro. Para una luna cuya
 * atmósfera se conoce solo cualitativamente se usa densidad visual moderada,
 * SIN registrar ni inferir una presión atmosférica científica. */
export function colsurf4SkyProfile(env:Colsurf3Environment,molecularTintHex?:string|null):Colsurf4SkyProfile{
  const pa=env.pressurePascal;
  const present=env.atmospherePresent===false?false:
    (pa!==null&&Number.isFinite(pa)?pa>0:env.atmospherePresent===true);
  if(!present)return Object.freeze({hasAtmosphere:false,skyHex:'#02040a',
    horizonHex:'#02040a',hazeNearFootprints:0,hazeFarFootprints:0,opticalDensity01:0});
  const pressurePa=pa!==null&&Number.isFinite(pa)?Math.max(0,pa):42000;
  const density=clamp(Math.log1p(pressurePa/400)/Math.log1p(101325/400));
  const thin=1-clamp((density-.24)/.64);
  const thick=clamp((density-.78)/.65);
  const tint=color(colsurf4NormalizeAtmosphereTint(env.atmosphereTintHex)??colsurf4NormalizeAtmosphereTint(molecularTintHex)??(env.moon?'#a4a4a4':DEFAULT_SKY));
  // En gases muy tenues domina la oscuridad; en densos la dispersión lava el color.
  const luminous=blend(tint,env.moon?[12,12,12]:[7,13,24],thin*.88);
  const milky=blend(luminous,env.moon?[209,209,209]:[204,209,213],thick*.58);
  // El atlas local puede mostrar una capa nubosa densa: la bóveda vista
  // bajo esa capa se vuelve lechosa aunque el gas sea azul. No usar albedo.
  const localCloud=clamp(env.cloudCoverageFraction01??0);
  const overcast=smoothCloud(localCloud)*.80;
  const thinPresence=clamp(pressurePa/20);
  const skyHex=mixHex('#02040a',hex(blend(milky,env.moon?[225,225,225]:[222,225,226],overcast)),thinPresence);
  // El horizonte no debe teñir el terreno del mismo azul que el cielo.
  // Se permite una ligera mezcla con el albedo superficial SOLO en la bruma,
  // nunca en el color del cielo, para que la transición lea como superficie.
  const baseSurface=colsurf4NormalizeAtmosphereTint(env.baseColorHex) ?? '#b8ad9a';
  const horizonWarm=blend(color(baseSurface),[214,211,203],.34);
  // Lunar haze is scattered atmospheric light, not the mineral colour of
  // the ground. Keep the same hue family, with a neutral brighter horizon.
  const lunarHorizon=blend(color(skyHex),[205,205,205],.16+.20*density);
  const horizonMix=hex(env.moon?lunarHorizon:blend(color(skyHex),horizonWarm,clamp(.58+.18*density)));
  // La antigua bruma terminaba a ~170 huellas y BORRABA todo el relieve
  // medio/lejos, devolviendo una llanura lisa en el horizonte. 6H mantiene
  // atenuación gradual sin teñir de beige el paisaje a corta distancia.
  const near=lerp(300,175,clamp((density-.2)/.9));
  const far=lerp(1850,1000,clamp((density-.2)/.9));
  return Object.freeze({hasAtmosphere:true,skyHex,horizonHex:mixHex('#02040a',horizonMix,thinPresence),
    hazeNearFootprints:near/Math.max(.0001,thinPresence),hazeFarFootprints:far/Math.max(.0001,thinPresence),opticalDensity01:density});
}

/** Change only the chromaticity of the existing diffuse hemisphere. Preserve
 * its linear luminance exactly and keep the original intensity/night gate.
 * This is a presentation approximation, not an atmospheric transfer solver. */
export function colsurf4AmbientChroma39(profile:Colsurf4SkyProfile,original:readonly [number,number,number]):readonly [number,number,number]{
  if(!profile.hasAtmosphere)return original;
  const linear=(v:number)=>{const s=v/255;return s<=.04045?s/12.92:Math.pow((s+.055)/1.055,2.4);};
  const rgb=color(profile.skyHex).map(linear);
  const luma=(v:readonly number[])=>v[0]!*.2126+v[1]!*.7152+v[2]!*.0722;
  const oldY=luma(original),skyY=luma(rgb);
  if(!Number.isFinite(oldY)||oldY<0||oldY>1||skyY<=1e-8)return original;
  const target=rgb.map(v=>v*oldY/skyY);
  // Mix towards a neutral colour of the same luminance if a channel would
  // exceed the display-linear gamut. This does not add a light source.
  let t=1;
  for(const v of target)if(v>1)t=Math.min(t,(1-oldY)/(v-oldY));
  return [oldY+(target[0]!-oldY)*t,oldY+(target[1]!-oldY)*t,oldY+(target[2]!-oldY)*t];
}
