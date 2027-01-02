import type {MilestoneCandidate,MilestoneDefinition} from './scientific-milestones-4113-hf1.model';
import {milestoneNoteHF2} from './scientific-milestones-4113-hf2.display';

// Fixed astronomical references for presentation only. See docs/audits/41/41.13-HF3-referencias.md.
// A reference is never a candidate for a GENESIS record.
const units:Readonly<Record<string,string>>={
  'Ga':'Ma = millones de años (1 Ma = 1.000.000 de años).',
  'K':'°C = grados Celsius. Cero absoluto: −273,15 °C.',
  'Z☉':'Z☉ = metalicidad solar: proporción de elementos más pesados que el helio, relativa al Sol (1 Z☉).',
  'M☉':'M☉ = masa del Sol, aproximadamente 1,9885 × 10³⁰ kg.',
  'R☉':'R☉ = radio del Sol, aproximadamente 695.700 km.',
  'L☉':'L☉ = luminosidad del Sol, aproximadamente 3,828 × 10²⁶ W.',
  'M☉/año':'M☉/año = masas solares por año; 1 M☉ equivale a unos 1,9885 × 10³⁰ kg.',
  'M⊕':'M⊕ = masa de la Tierra, aproximadamente 5,9722 × 10²⁴ kg.',
  'R⊕':'R⊕ = radio medio de la Tierra, aproximadamente 6.371 km.',
  'g⊕':'g⊕ = gravedad terrestre de referencia, aproximadamente 9,81 m/s².',
  'UA':'UA = unidad astronómica, aproximadamente 149,6 millones de km; distancia media entre la Tierra y el Sol.',
  'años luz':'Un año luz es una distancia de unos 9,461 × 10¹² km.',
  'kg':'kg = kilogramos, unidad de masa.', 'km':'km = kilómetros.', '%':'% = porcentaje; 100 % equivale al total.', 'días':'Un día equivale a 24 horas.', 'años':'Años terrestres.', 'km/s':'Kilómetros por segundo.',
  'bar':'1 bar = 100.000 pascales.', 'T':'T = tesla, unidad de campo magnético.',
  'cm⁻³':'cm⁻³ = número de partículas por centímetro cúbico.',
  'g/cm³':'Gramos por centímetro cúbico; expresa densidad.',
  'h':'h = horas.', '°':'° = grados angulares.', 's':'s = segundos.',
};
const galaxy:Readonly<Record<string,string>>={
  diameter:'Vía Láctea: disco estelar de unos 100.000 años luz de diámetro (NASA).',
  mass:'Vía Láctea: unos 1,5 × 10¹² M☉, incluida materia oscura, dentro de un radio de 129.000 años luz (NASA/ESA, 2019).',
  age:'Vía Láctea: unos 12.000 Ma como referencia histórica de NASA; su formación fue progresiva y sus estrellas más antiguas superan esa edad.',
  stars:'Vía Láctea: unos 200.000 millones de estrellas (estimación NASA/ESA, 2019).',
  metallicity:'Vía Láctea: metalicidad variable según la población estelar y la región; no existe un único valor comparable. El Sol tiene 1 Z☉ por definición.',
  formation:'Vía Láctea: 1,65 ± 0,19 M☉/año de formación estelar (Licquia y Newman, 2015).',
  smbh:'Sagitario A*, centro de la Vía Láctea: aproximadamente 4,3 millones de M☉ (NASA, 2024).',
};
const system:Readonly<Record<string,string>>={
  components:'Sistema Solar: 1 estrella, el Sol.', 'count-stars':'Sistema Solar: 1 estrella, el Sol.',
  'count-planets':'Sistema Solar: 8 planetas; los planetas enanos se cuentan aparte.',
  'count-moons':'Sistema Solar: 461 lunas oficialmente reconocidas de planetas y planetas enanos según NASA (octubre de 2026); el censo cambia.',
  'count-asteroids':'Sistema Solar: se conocen numerosos asteroides, con un censo que cambia continuamente (NASA/JPL); no equivale a su población total.',
  'count-comets':'Sistema Solar: miles de cometas conocidos; su censo cambia y no representa toda su población.',
  'count-tno':'Sistema Solar: se conocen numerosos transneptunianos, como Plutón; no hay un censo completo.',
  'count-captured':'Sistema Solar: Tritón es un ejemplo de luna probablemente capturada; no existe un recuento equivalente de cuerpos capturados.',
  'count-civilizations':'Sistema Solar: la humanidad es la única civilización conocida.',
  'count-colonies':'Sistema Solar: no hay asentamientos humanos permanentes habitados fuera de la Tierra; las estaciones orbitales son otra categoría.',
};
const stars:Readonly<Record<string,string>>={mass:'Sol: 1 M☉.',radius:'Sol: 1 R☉.',luminosity:'Sol: 1 L☉.',temperature:'Sol: temperatura efectiva de unos 5.499 °C (valor nominal).',age:'Sol: unos 4.600 Ma (NASA).'};
const planets:Readonly<Record<string,string>>={
  mass:'Tierra: 1 M⊕. Júpiter: aproximadamente 318 M⊕.', radius:'Tierra: 1 R⊕. Júpiter: aproximadamente 11 R⊕ (radio medio).',
  density:'Tierra: 5,514 g/cm³. Saturno: 0,687 g/cm³.',gravity:'Tierra: 1 g⊕. Marte: aproximadamente 0,38 g⊕.',
  temperature:'Tierra: temperatura media de unos 15 °C. Venus: unos 464 °C. En gigantes gaseosos la referencia corresponde a una capa atmosférica, no a una superficie sólida.',
  pressure:'Tierra: unos 1,01 bar al nivel del mar. Venus: unos 92 bar.',period:'Tierra: 365,26 días.',rotation:'Tierra: 23,93 h (rotación sideral). Júpiter: unas 9,9 h.',eccentricity:'Tierra: 0,0167; Mercurio: aproximadamente 0,206.',orbit:'Tierra: 1 UA; Neptuno: unas 30 UA.',
  water:'Tierra: aproximadamente el 71 % de su superficie cubierta por océanos (NASA).',ice:'Tierra: el hielo glaciar cubre cerca del 10 % de las tierras emergidas (NSIDC), aproximadamente el 3 % de toda la superficie; no incluye toda la nieve ni el hielo marino.',
  tilt:'Tierra: 23,44° de oblicuidad.',metal:'Tierra: núcleo metálico de alrededor de un tercio de su masa; la composición exacta depende de la definición del núcleo.',
  'count-moons':'Tierra: 1 luna natural.',tidal:'Sistema Solar: Ío es un ejemplo de calentamiento mareal intenso; no existe un índice porcentual real equivalente.',species:'Tierra: se han estimado 8,7 ± 1,3 millones de especies eucariotas (Mora y colaboradores, 2011); no es un recuento confirmado de todas las especies.',
};
const moons:Readonly<Record<string,string>>={
  mass:'Luna terrestre: aproximadamente 0,0123 M⊕; Ganímedes: 0,0248 M⊕.',radius:'Luna terrestre: aproximadamente 0,273 R⊕.',density:'Luna terrestre: 3,34 g/cm³.',gravity:'Luna terrestre: aproximadamente 0,165 g⊕.',
  temperature:'Luna terrestre: aproximadamente −20 °C de media en la tabla de referencia NASA; varía mucho entre el día y la noche.',pressure:'Luna terrestre: exosfera extremadamente tenue; unos 3 × 10⁻¹⁵ bar de noche, no una atmósfera densa.',period:'Luna terrestre: 27,32 días (período sideral).',rotation:'Luna terrestre: 655,7 h (rotación sideral sincronizada).',eccentricity:'Luna terrestre: aproximadamente 0,055.',
  tidal:'Ío: intenso calentamiento mareal; no existe un índice porcentual real equivalente.',ice:'Europa y Encélado: superficies ricas en hielo; no existe un índice porcentual real equivalente.',
  'surface-water':'Luna terrestre: sin mares de agua líquida en superficie. No existe un índice de potencial directamente equivalente.',
  'subsurface-ocean':'Europa y Encélado: evidencias de océanos interiores; no existe un porcentaje de potencial equivalente.',species:'No se han confirmado especies nativas en ninguna luna del Sistema Solar.',
};
const asteroids:Readonly<Record<string,string>>={diameter:'Vesta: unos 530 km de diámetro medio (NASA).','mass-estimated':'Vesta: masa del orden de 2,6 × 10²⁰ kg; se compara una masa real con una estimación esférica.', 'semi-major-axis':'Vesta: unas 2,36 UA.',eccentricity:'Vesta: aproximadamente 0,09.',inclination:'Vesta: unos 7° respecto a la eclíptica.',density:'Vesta: aproximadamente 3,5 g/cm³.',albedo:'Los asteroides tienen albedos diversos; el porcentaje depende de si se mide albedo geométrico o de Bond.'};
const comets:Readonly<Record<string,string>>={diameter:'Halley: núcleo irregular de unos 15 × 8 km (NASA); no es un diámetro esférico.', 'mass-estimated':'Cometa 67P: unos 10¹³ kg de masa medida por Rosetta (ESA); no es una estimación esférica.', 'semi-major-axis':'Halley: aproximadamente 17,8 UA (elementos JPL).',eccentricity:'Halley: aproximadamente 0,967 (JPL).',inclination:'Halley: aproximadamente 162,26° respecto a la eclíptica (JPL).',period:'Halley: unos 76 años de período orbital.',volatile:'Halley: mezcla de hielos y polvo; no hay una fracción volátil única directamente comparable.'};
const tno:Readonly<Record<string,string>>={diameter:'Plutón: 2.376 km de diámetro (planeta enano transneptuniano).','mass-estimated':'Plutón: aproximadamente 1,303 × 10²² kg (masa real).','semi-major-axis':'Plutón: aproximadamente 39,24 UA (valor medio NASA).',eccentricity:'Plutón: 0,2444 (valor de referencia NASA).',inclination:'Plutón: aproximadamente 17,16° respecto a la eclíptica.',period:'Plutón: aproximadamente 248 años.',ice:'Plutón: rico en hielos; la fracción depende del material y de si se considera superficie o interior.'};
const captured:Readonly<Record<string,string>>={diameter:'Tritón, probable objeto capturado por Neptuno: unos 2.706 km de diámetro. Es una luna, no un cuerpo menor independiente.', 'mass-estimated':'Tritón: aproximadamente 2,15 × 10²² kg (masa real de una luna probablemente capturada).',period:'Tritón: unos 5,88 días alrededor de Neptuno; no equivale a un período heliocéntrico.',eccentricity:'Tritón: órbita prácticamente circular alrededor de Neptuno; no equivale a una órbita heliocéntrica.',inclination:'Tritón: órbita retrógrada respecto a Neptuno; no es directamente comparable con inclinaciones heliocéntricas.', 'semi-major-axis':'Tritón: órbita alrededor de Neptuno; no existe una comparación heliocéntrica directa.', 'incoming-velocity':'No se conoce la velocidad original de captura de Tritón; no hay referencia fiable.',volatile:'Tritón: superficie rica en hielos volátiles; la fracción global no está determinada.'};
const clusters:Readonly<Record<string,string>>={radius:'M13 (Vía Láctea): radio aproximado de 75 años luz, unos 7,1 × 10¹⁴ km, a partir de su diámetro observado.',stars:'M13 (Vía Láctea): más de 100.000 estrellas (NASA).',age:'M13 (Vía Láctea): más de 12.000 Ma (NASA).',mass:'Omega Centauri (Vía Láctea): cúmulo muy masivo, con unos 10 millones de estrellas; el número de estrellas no equivale a una masa en M☉.'};
const nebulae:Readonly<Record<string,string>>={radius:'Nebulosa de Orión (Vía Láctea): unos 40 años luz de extensión (NASA), equivalentes a un radio orientativo de 1,89 × 10¹⁴ km; depende del contorno observado.',mass:'Complejo de nubes moleculares de Orión: masa de hasta 100.000 M☉; incluye una región mucho más extensa que la nebulosa visible.',temperature:'Nebulosa de Orión: temperaturas electrónicas locales de unos 7.940–8.220 °C en zonas de HH 202; no equivalen a una media de todo el gas.',density:'Nebulosa de Orión: densidades electrónicas de unos 3.000–5.000 cm⁻³ en la Barra Brillante; no equivalen a la densidad media total.'};
const extremes:Readonly<Record<string,string>>={'black-hole-mass':'Cygnus X-1 (Vía Láctea): unas 21 M☉ (NASA).','neutron-mass':'Púlsar del Cangrejo (Vía Láctea): masa del orden de 1 M☉ (NASA).','intermediate-black-hole':'Omega Centauri: existe evidencia de un posible agujero negro de masa intermedia; no se trata como una detección definitiva.', 'pulsar-period':'Púlsar del Cangrejo: aproximadamente 0,033 s por vuelta (NASA).','magnetar-field':'Magnétares: campos del orden de 10¹¹ T (ESA); Tierra: aproximadamente 0,00005 T en superficie. Son referencias de orden de magnitud.', 'central-black-hole':galaxy['smbh']!};
const refs:Readonly<Record<string,Readonly<Record<string,string>>>>={galaxies:galaxy,systems:system,stars,planets,moons,asteroids,comets,tno,captured,clusters,nebulae,extremes};
function reference(d:MilestoneDefinition):string{
  const exact=refs[d.category]?.[d.field];if(exact)return exact;
  if(d.category==='galaxies'&&d.field.startsWith('count-')){
    if(d.field==='count-civilizations')return 'Vía Láctea: la humanidad es la única civilización conocida.';
    if(d.field==='count-colonies')return 'Vía Láctea: no se conocen colonias extraterrestres habitadas.';
    if(d.field==='count-planets')return 'Vía Láctea: al menos 100.000 millones de planetas estimados (NASA, 2012); no es un recuento de planetas confirmados.';
    if(d.field==='count-stars')return 'Vía Láctea: unos 200.000 millones de estrellas estimadas; no es un censo de estrellas individuales confirmadas.';
    if(d.field==='count-clusters')return 'Vía Láctea: alrededor de 150 cúmulos globulares conocidos (NASA); no incluye todos los tipos de cúmulos.';
    return 'Vía Láctea: el censo de estos objetos es incompleto y no es directamente equiparable al recuento de objetos confirmados.';
  }
  if(d.category==='civilizations')return 'Humanidad: no dispone de colonias permanentes habitadas en otros mundos.';
  if(['colonies','colonized-planets','colonized-moons'].includes(d.category))return 'Sistema Solar: no existen colonias humanas permanentes habitadas en otros planetas o lunas; no hay población colonial comparable.';
  return 'No se dispone de una referencia astronómica directamente comparable.';
}
export function milestoneComparisonHF3(d:MilestoneDefinition,winner:MilestoneCandidate|null,fullValue:string):string{
  return [winner?`Valor del récord: ${fullValue}.`:'Valor del récord: no determinado.',
    `Referencia real: ${reference(d)}`,units[d.unit],milestoneNoteHF2(d.note)].filter(Boolean).join(' ');
}
