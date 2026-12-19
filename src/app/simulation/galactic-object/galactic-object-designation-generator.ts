import { type GalacticObjectLocator } from '../../domain/generation/procedural-locator';
import { type UniverseGenerationKey } from '../../domain/generation/universe-generation-key';
import { namegen1GalacticObjectName } from '../../domain/nomenclature/namegen1';
import { ProceduralTargetResolver } from '../regeneration/procedural-target-resolver';

// Historical classification-independent stem, retained as a search alias.
// The whole new linguistic word encodes the address, never a discovery key.
const PREFIX = ['Ae','Al','Ar','Bel','Cael','Da','Eli','Ery','Fa','Gal','Hel','Ily','Ka','Kel','Lyr','Mer',
  'Nae','Ori','Pha','Rhe','Syl','Tae','Thal','Va','Vel','Xan','Zer','Kry','Sol','Nex','Astra','Zha'] as const;
const MIDDLE = ['la','re','ni','va','so','the','ri','mon','ca','len','dra','phi','ser','tal','mir','zen',
  'or','vel','qui','nar','eth','ion','ura','xis','mor','lir','sal','vor','rai','neth','syl','kal'] as const;
const END = ['a','ae','ar','as','ea','en','ia','ion','is','or','os','um','us','ara','eria','oria',
  'elis','aris','eron','yria','une','eth','ix','on','anis','ath','eus','yr','alis','eon','orun','ethia'] as const;

export class GalacticObjectDesignationGenerator {
  private constructor() {}
  static historicalName(key: UniverseGenerationKey, locator: GalacticObjectLocator): string {
    const hex=ProceduralTargetResolver.resolveTargetSeed(key,locator).normalizedValue;
    const pick=(at:number)=>Number.parseInt(hex.slice(at,at+8),16)%32;
    const root=PREFIX[pick(0)]!+MIDDLE[pick(8)]!+END[pick(16)]!;
    return root;
  }
  static generate(key: UniverseGenerationKey, locator: GalacticObjectLocator): string {
    return namegen1GalacticObjectName(this.historicalName(key,locator),locator);
  }
}
