/** Nominal projection of previously certified Archive rows. No physical or
 * biological generator is invoked. Never infer a new route or discovery. */
import type {UniverseGenerationKey} from '../../../domain/generation/universe-generation-key';
import {SystemLocator,GalacticObjectLocator} from '../../../domain/generation/procedural-locator';
import {frozenPhysicalSourceKey} from '../../../domain/generation/frozen-physical-source-key';
import {StellarDesignationGenerator} from '../../../simulation/stellar/stellar-designation-generator';
import {GalacticObjectDesignationGenerator} from '../../../simulation/galactic-object/galactic-object-designation-generator';
import {namegen1HistoricalPublicAlias} from '../../../simulation/nomenclature/namegen1-hf1-alias';
import {universalArchiveSearchKey38Bis,type UniversalArchiveRow38Bis} from './genesis-universal-archive-38-bis.model';

const BIOLOGY=new Set(['civilizations','colonies','colonized-planets','colonized-moons']);
const OBJECTS=new Set(['clusters','nebulae','extremes']);
const HOSTED=new Set(['stars','planets','moons','asteroids','comets','tno','captured']);
const ROOT=/^[A-Za-z]+(?:-[A-Za-z]+)?$/u;
const INTEGER=/^-?(?:0|[1-9]\d*)$/u;

/** A bounded lifetime cache per fragment, keyed by the exact canonical route. */
export function archiveNamegen1ProjectorHF3(key:UniverseGenerationKey):
  (row:UniversalArchiveRow38Bis)=>UniversalArchiveRow38Bis|null {
  const roots=new Map<string,string>();
  const physical=frozenPhysicalSourceKey(key);
  return row=>{
    if(row.category==='sectors')return row;
    // Founder species/colony ordinals are not present in every old read-model.
    // Their authoritative projection must resolve them, not invent new names.
    if(BIOLOGY.has(row.category))return null;
    const object=OBJECTS.has(row.category);
    if(!object && row.category!=='systems' && !HOSTED.has(row.category))return null;
    const route=row.actions.find(a=>object?a.route[0]==='/archive/galactic-object':
      a.route[0]==='/system'||a.route[0]==='/archive/system')?.route;
    if(!route||route.length<4||route[1]!==row.galaxyIndex||route.slice(1,4).some(v=>!INTEGER.test(v)))return null;
    try{
      const address=route.slice(1,4).join('/');
      const cacheKey=(object?'object|':'system|')+address;
      let root=roots.get(cacheKey);
      if(root===undefined){
        const [g,s,o]=route.slice(1,4).map(BigInt) as [bigint,bigint,bigint];
        root=object?GalacticObjectDesignationGenerator.generate(key,new GalacticObjectLocator(g,s,o)):
          StellarDesignationGenerator.generate(physical,new SystemLocator(g,s,o)).name;
        roots.set(cacheKey,root);
      }
      let title:string,subtitle=row.subtitle;
      const cells={...row.cells};
      if(object){
        // v2 titles were classification labels; v3 prepended the old name.
        const separator=row.title.indexOf(' · ');
        const label=row.scope.startsWith('GENESIS/38.bis/scientific-confirmed/v3-namegen1|')
          ?(separator>=0?row.title.slice(separator+3):null):row.title;
        if(!label?.trim())return null;
        title=`${root} · ${label}`;
      }else if(row.category==='systems'){
        if(!ROOT.test(row.title))return null;
        title=root;
      }else{
        const oldRoot=cells['system'];
        if(!oldRoot||!ROOT.test(oldRoot))return null;
        const rename=(value:string):string|null=>value===oldRoot?root!:
          value.startsWith(oldRoot+' ')?root+value.slice(oldRoot.length):null;
        const renamed=rename(row.title);
        if(renamed===null)return null;
        title=renamed;
        cells['system']=root;
        if(row.category==='moons'){
          const planet=cells['planet'];
          if(!planet)return null;
          const updated=rename(planet);if(updated===null)return null;
          cells['planet']=updated;
        }
        if(row.category==='stars')subtitle=rename(subtitle)??subtitle;
      }
      const alias=namegen1HistoricalPublicAlias(key,title);
      const historic=row.historicalTitle??universalArchiveSearchKey38Bis(alias!==title?alias:row.title);
      // All non-nominal payloads, physical values, routes, subtype and ID are
      // unchanged. The caller rewrites the scope-specific cache ID atomically.
      return {...row,title,subtitle,cells,
        ...(historic!==universalArchiveSearchKey38Bis(title)?{historicalTitle:historic}:{historicalTitle:undefined})};
    }catch{return null;}
  };
}
