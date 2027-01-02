import type {MilestoneCandidate,MilestoneDefinition} from './scientific-milestones-4113-hf1.model';

const decimal=new Intl.NumberFormat('es-ES',{maximumFractionDigits:2});
const small=new Intl.NumberFormat('es-ES',{maximumSignificantDigits:4});
const precise=new Intl.NumberFormat('es-ES',{maximumSignificantDigits:17});
const integer=new Intl.NumberFormat('es-ES',{maximumFractionDigits:0});
const superscript:Readonly<Record<string,string>>={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
const counts=new Set(['stars','components','species','count','founder-colonies']);
const withUnit=(value:string,unit:string)=>unit?`${value} ${unit}`:value;
function scientific(value:number):string{
  const [mantissa,exponent]=value.toExponential(2).split('e');
  return `${decimal.format(Number(mantissa))} × 10${String(Number(exponent)).split('').map(c=>superscript[c]).join('')}`;
}

/** Presentation only. Never feed these rounded values back into comparisons or storage. */
export function milestoneDisplayHF2(candidate:MilestoneCandidate,definition:MilestoneDefinition):{value:string;fullValue:string;widthFactor:number}{
  // Only display units change: the persisted ranking remains in its original units.
  const n=definition.unit==='Ga'?candidate.value*1000:definition.unit==='K'?candidate.value-273.15:candidate.value;
  const unit=definition.unit==='Ga'?'Ma':definition.unit==='K'?'°C':definition.unit;
  // Preserve authoritative population intervals and integer stellar counts.
  const original=definition.unit==='Ga'||definition.unit==='K'?undefined:candidate.exactInteger!==undefined?withUnit(integer.format(BigInt(candidate.exactInteger)),unit):candidate.display;
  const fullValue=original??withUnit(precise.format(n),unit);
  let value:string;
  if(original!==undefined)value=original;
  else if(counts.has(definition.field)||definition.field.startsWith('count-'))value=withUnit(integer.format(n),unit);
  else if(Math.abs(n)>=1e9||(n!==0&&Math.abs(n)<.01))value=withUnit(scientific(n),unit);
  else value=withUnit((Math.abs(n)<1?small:decimal).format(n),unit);
  // Conservative em budget for tabular digits, punctuation, and unit glyphs.
  // The card's content width, not the viewport, determines the actual size.
  const widthFactor=Math.max(1,Array.from(value).reduce((sum,c)=>sum+(/[\d]/u.test(c)?.68:/[.,\s]/u.test(c)?.4:1),.6));
  return {value,fullValue,widthFactor};
}

/** Keep scientific caveats, without implementation vocabulary. */
export function milestoneNoteHF2(note:string|undefined):string{
  if(!note)return '';
  const labels:Readonly<Record<string,string>>={
    'Magnitud del conocimiento científico publicado.':'Valor de los objetos descubiertos.',
    'Máximo o mínimo de los valores públicos redondeados; no es una precisión física adicional.':'Comparación de valores aproximados.',
    'Cuenta los objetos autorizados y publicados, no los que todavía no se han confirmado.':'Cuenta únicamente los objetos confirmados.',
    'Índice de potencial del modelo; no equivale a cobertura ni confirma la presencia de agua.':'Potencial estimado; no equivale a cobertura ni confirma la presencia de agua.',
    'Temperatura superficial estimada por el modelo lunar.':'Temperatura superficial estimada.',
    'Presión física si está disponible; los valores públicos redondeados son aproximados. Se excluyen escenarios y límites censurados.':'Presión atmosférica estimada cuando se conoce. No se incluyen valores hipotéticos ni límites sin determinar.',
    'Índice adimensional del modelo, no flujo térmico en W/m².':'Indicador relativo del calentamiento, no flujo térmico en W/m².',
    'Sólo registros VIDA.9 persistidos, validados y autorizados.':'Solo especies nativas confirmadas.',
    'Estimación a partir del diámetro y densidad publicados; no es una masa observada.':'Masa estimada a partir del diámetro y la densidad.',
    'Componentes compactos confirmados del catálogo estelar.':'Solo objetos compactos confirmados.',
    'Sólo colonias cuya procedencia se ha verificado; no se atribuyen las no resueltas.':'Solo colonias de procedencia conocida.',
    'Ordenación por punto medio del intervalo registrado, no un censo exacto.':'Comparación mediante el punto medio del intervalo de población; no es un censo exacto.',
  };
  return labels[note]??note;
}
