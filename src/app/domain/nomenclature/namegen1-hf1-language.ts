/** NAMEGEN.1-HF1 — deterministic, reversible phonotactic numeration.
 * No technical identifier is appended to a proper name. Each complete word
 * belongs to exactly one linguistic family, identified by its natural ending.
 * A bijective positional grammar and an invertible, position-dependent digit
 * permutation make this an injection over all nonnegative integer ranks.
 */
export const NAMEGEN1_FAMILIES = ['galaxy','system','galactic-object','species','civilization','colony','settlement'] as const;
export type Namegen1Family = typeof NAMEGEN1_FAMILIES[number];
const SINGLE = 'bdfghjklmnprstvz'.split('');
const RADIX = 120n;
const FAMILY_COUNT=12n;
interface PhoneticFamily {readonly label:string;readonly ending:string;readonly onsets:readonly string[];readonly vowels:string;readonly vowelFirst:boolean;}
function dialect(label:string,ending:string,clusters:string,vowels:string,vowelFirst=false):PhoneticFamily{
 const onsets=[...SINGLE,...clusters.split(' ')];
 if(onsets.length!==24||new Set(onsets).size!==24||vowels.length!==5||new Set(vowels).size!==5)throw new Error('Familia fonética inválida.');
 return Object.freeze({label,ending,onsets:Object.freeze(onsets),vowels,vowelFirst});
}
// Endings have distinct final two letters, absent from historical reserved roots.
// VC families begin with a vowel; their endings begin with a vowel too.
export const NAMEGEN1_PHONETIC_FAMILIES:readonly PhoneticFamily[]=Object.freeze([
 dialect('Clásica','rak','br dr gr kr pr tr ph th','aeiou'),
 dialect('Élfica','ael','fl gl lh rh sh th vl zl','eiaou',true),
 dialect('Rocosa','ram','br dr gr kr sk st tr vr','ouaei'),
 dialect('Exótica','ian','gh kh ph sh th zh xr zr','iaueo',true),
 dialect('Vocálica','iat','bl fl gl lh rh th vl vr','aeiou',true),
 dialect('Antigua','raz','br dr kr ph rh th tr vr','aoeiu'),
 dialect('Sintética','val','bl cl gl kr sl st tr vr','ieaou'),
 dialect('Suave','rem','bl fl gl lh rh sl th vl','eaoiu'),
 dialect('Gutural','ret','br dr gh gr kh kr sk tr','ouaie'),
 dialect('Celestial','ail','fl gl lh ph rh sh th vl','aeiou',true),
 dialect('Cristalina','rin','br kr ph sh sk th vr zh','ieoua'),
 dialect('Neutra','run','bl br dr fl gr pr tr vr','aeiou'),
]);
// Family 1 must not share final two letters with family 6, and every ending is
// precisely three letters. Keep this explicit contract auditable.
const tails=new Set<string>();
for(const f of NAMEGEN1_PHONETIC_FAMILIES){if(f.ending.length!==3||tails.has(f.ending.slice(-2)))throw new Error('Terminación fonética inválida.');tails.add(f.ending.slice(-2));}
export function namegen1IsGeneratedNamespace(name:string):boolean{return tails.has(name.toLowerCase().slice(-2));}
function positiveMod(n:number,m:number):number{return ((n%m)+m)%m;}
function familyCode(family:Namegen1Family):bigint{const n=NAMEGEN1_FAMILIES.indexOf(family);if(n<0)throw new RangeError('Familia de objeto no válida.');return BigInt(n);}
export function namegen1EncodeRank(rank:bigint,family:Namegen1Family):string{
 if(typeof rank!=='bigint'||rank<0n)throw new RangeError('Rango de nombre inválido.');
 const full=rank*BigInt(NAMEGEN1_FAMILIES.length)+familyCode(family);
 const style=Number(full%FAMILY_COUNT), dialect=NAMEGEN1_PHONETIC_FAMILIES[style]!;
 let n=full/FAMILY_COUNT+1n, position=0, carry=(style*23+11)%120;
 const tokens:string[]=[];
 while(n>0n){n--;const digit=Number(n%RADIX);n/=RADIX;
  const p=(37*digit+carry+17*(position%120))%120;
  const onset=dialect.onsets[Math.floor(p/5)]!, vowel=dialect.vowels[p%5]!;
  tokens.push(dialect.vowelFirst?vowel+onset:onset+vowel);
  carry=(carry*13+digit*7+19)%120;position++;
 }
 const word=tokens.reverse().join('')+dialect.ending;
 return word[0]!.toUpperCase()+word.slice(1);
}
export interface Namegen1DecodedName{readonly rank:bigint;readonly family:Namegen1Family;readonly phoneticFamily:number;}
/** Reverse the entire word, not a hash or a heuristic prefix. Invalid/legacy
 * names return null; the original spelling is not an identity key. */
export function namegen1DecodeIdentity(name:string):Namegen1DecodedName|null{
 if(!/^[a-z]+$/iu.test(name))return null;
 const lower=name.toLowerCase(),style=NAMEGEN1_PHONETIC_FAMILIES.findIndex(f=>lower.endsWith(f.ending));
 if(style<0)return null;
 const dialect=NAMEGEN1_PHONETIC_FAMILIES[style]!,stem=lower.slice(0,-3);
 const tokens=stem.match(dialect.vowelFirst?/[aeiou][^aeiou]+/gu:/[^aeiou]+[aeiou]/gu);
 if(!tokens?.length||tokens.join('')!==stem)return null;
 let n=0n, weight=1n,position=0,carry=(style*23+11)%120;
 for(const token of tokens.reverse()){
  const onset=dialect.vowelFirst?token.slice(1):token.slice(0,-1), vowel=dialect.vowelFirst?token[0]!:token.at(-1)!;
  const c=dialect.onsets.indexOf(onset),v=dialect.vowels.indexOf(vowel);if(c<0||v<0)return null;
  const p=c*5+v;
  const digit=positiveMod(13*(p-carry-17*(position%120)),120); // 37*13 = 1 mod 120
  n+=BigInt(digit+1)*weight;weight*=RADIX;carry=(carry*13+digit*7+19)%120;position++;
 }
 const full=(n-1n)*FAMILY_COUNT+BigInt(style),kind=Number(full%BigInt(NAMEGEN1_FAMILIES.length));
 return {rank:full/BigInt(NAMEGEN1_FAMILIES.length),family:NAMEGEN1_FAMILIES[kind]!,phoneticFamily:style};
}
export function namegen1DecodeRank(name:string,family:Namegen1Family):bigint{
 const decoded=namegen1DecodeIdentity(name);if(!decoded||decoded.family!==family)throw new RangeError('Nombre fonético no válido para esta familia.');return decoded.rank;
}
