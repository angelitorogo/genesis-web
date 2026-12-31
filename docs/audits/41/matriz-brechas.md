# GENESIS 41.0 — Matriz de brechas

Estados: PARCIAL = existe motor o evidencia, quedan consumidores/familias por verificar; PENDIENTE_CASO = no hay caso positivo en la muestra; AMPLIACION_PROPUESTA = funcionalidad nueva, no defecto; PENDIENTE = aún no ejecutado. La ausencia de una etiqueta en esta muestra no equivale a una familia no materializada. No hay errores físicos verificados por las aserciones ejecutadas.

| Punto | Familia | Estado | Evidencia y límite | Próximo paso | Prioridad |
|---|---|---|---|---|---|
| 41.1 | Arquitecturas orbitales | PARCIAL | 15 planetas P-type; 94 S-type en múltiples; 9 binarios y 1 triple en muestra general. | La proyección P-type deja surfaceEnvironment y giantAtmosphere a null y no pasa giantMoonProfile. Hay 3 gigantes P-type materializados. Verificar ruta real, paridad de ficha/escena/superficie y estabilidad. No es fallo gráfico certificado. | Alta |
| 41.2 | Rotaciones y terminador | PARCIAL | 44 planetas y 492 lunas sincronizados; 1 planeta fuertemente retrógrado; 28 rotadores rápidos. | El adaptador existente resuelve una estrella dominante única; los múltiples bloqueados quedan sin resolver. Comprobar clima regional y conservación de VIDA; no rediseñar el motor. | Alta |
| 41.3 | Gigantes y envolturas | PARCIAL | 8 gigantes gaseosos, 10 helados y 97 minineptunos; 9 planetas de baja densidad. No se halló EXTREME_IRRADIATION. | Revalidar límites caliente/ultracaliente con casos dirigidos; no crear superficie sólida donde no existe; diferenciar régimen no resuelto. | Media |
| 41.4 | Composición y geología | PARCIAL | 30 ricos en metales, 126 ricos en volátiles, 23 albedos extremos. Sin ultradensos en esta muestra. | No se encontró taxón específico rico en carbono en PlanetType. La presencia de carbono o metano no demuestra mineralogía dominada por carbono; localizar fuentes antes de ampliar. | Media |
| 41.5 | Océanos, hielo y volcanismo | PARCIAL | 59 ICE, 23 VOLCANIC, 19 DESERT; 5 planetas con agua superficial persistente modelada; 21 lunas con océano interior modelado. | OCEAN no apareció en la muestra; no es prueba de ausencia. Separar fases de H2O, lava, hielo y escenarios profundos; verificar máscaras y materiales sin regeneración. | Alta |
| 41.6 | Anillos y satélites | PARCIAL | 504 lunas relevantes y 565 menores; 25 grandes de gigantes y 31 activas por marea; 17 salidas proxy de anillos con entrada estándar. | El contrato de anillos es óptico y presenceAuthoritative:false. Las lunas menores son identidades sin física individual. Revisar paridad y no promover proxies a cuerpos reales; sin duplicados detectados. | Alta |
| 41.7 | Errantes, capturados, compactos | PARCIAL | 1 compacto general sin cuerpos; 9 compactos en búsqueda dirigida, 7 planetas y 1 luna condicionales. | Los menores interestelares/capturados no prueban una población planetaria errante. No se ha encontrado generador público de planetas errantes en el inventario revisado. VIDA excluye la ruta compacta ordinaria por falta de contrato completo. | Alta |
| 41.8 | Estado físico actual de anfitriones y remanentes | PARCIAL | Se localizaron estrellas de neutrones, púlsares, magnetar y agujeros negros estelares en búsqueda dirigida; no todos poseen planetas. | Verificar masa, radio, edad y emisión ya generados, con su procedencia y resolución. Excluidos historia, progenitores reconstruidos, evolución, supernovas futuras y simulaciones temporales de sistemas. | Media |
| 41.9 | Atmósferas y magnetosferas | PARCIAL | 4 planetas con presión retenida >=10 bar; 115 envolturas profundas; sin presión independiente lunar en la muestra. | Probar espectros y fenómenos con fuentes reales. Espejismos y luz zodiacal conservan estado no resuelto si faltan gradiente térmico y polvo. No recalibrar HF4 sin evidencia. | Media |
| 41.10 | Habitabilidad y VIDA | PARCIAL | 767 cuerpos ordinarios evaluados (263 planetas con cadena VIDA2–7, 504 lunas con VIDA2–3); 9 con vida en el modelo; 66 plausibles sin vida; 443 indeterminados. | Evaluar nichos extremos y fuentes de energía sin convertir hipótesis en vida. No hay civilizaciones nativas en esta muestra. Ampliar muestras dirigidas antes de concluir ausencia. | Alta |
| 41.11 | Colonias hostiles | PENDIENTE_CASO | No hubo civilizaciones originarias en la muestra general. No se evaluaron colonias. | Auditar orígenes VIDA7 reales, hábitats y asentamientos. No convertir ausencia de caso en defecto. No modificar civilizaciones existentes. | Media |
| 41.12 | Representación y exploración | PARCIAL | Proyección científica real contrastada y proxy visual de anillos ejecutado. Escena completa bloqueada localmente por falta de @angular/core. | Comprobar paridad visual de casos dirigidos en Angular/WebGL; conservar 39/40, escalas LUNARVIS, cámara y auroras. No certificar GPU a partir de CPU. | Alta |
| 41.13 | Catálogo y laboratorio | AMPLIACION_PROPUESTA | Existe índice 38-bis y laboratorios. El inventario 41.0 se exporta sin escribir persistencia. | Diseñar filtros sobre datos ya revelados, sin exponer cuerpos no confirmados. Nueva funcionalidad solo tras concretar contrato; no reindexar por defecto. | Media |
| 41.14 | Certificación | PENDIENTE | 41.0 es línea base de muestreo y contratos; 40.14-HF1 se conserva. | Certificar al final resultados físicos, visuales, biológicos, accesos, rendimiento y memoria. No ejecutar ahora la batería completa. | Final |

## Fuentes de código inspeccionadas

- **41.1:** `stellar-multihost-formation.ts; stellar-multihost-scientific-target-resolver.ts; system-scene-multihost-circumbinary-projection.ts; sky-model-4014.ts`.
- **41.2:** `planet-rotation-properties-generator.ts; regional-environment-396.ts; environment-facts-396.ts; seasonal-climate-4012.ts`.
- **41.3:** `planet-type-generator.ts; gas-envelope-budget-allocation.ts; atmosphere-generator.ts; system-scene-planet-special-presentation.ts`.
- **41.4:** `planet-rarity-assessment.ts; planet-internal-composition.ts; planet-type-physical-coherence-generator.ts`.
- **41.5:** `planet-water-engine.ts; moon-ocean-reality-32-f-2c.ts; geochemistry-world-pre33-07.ts; regional-environment-396.ts`.
- **41.6:** `moon-system.ts; giant-moon-architecture-engine.ts; system-scene-planet-special-presentation.ts; system-scene-ring-profile-ringvis1.ts`.
- **41.7:** `compact-host-planetary-system-generator.ts; compact-host-environment-engine.ts; vida9-v3-confirmed-physical-targets.ts; captured-extrasolar-object-generator.ts; interstellar-object-generator.ts`.
- **41.8:** `compact-planetary-host.ts; stellar-v3-physical-epoch.ts; stellar-physical-properties.ts`.
- **41.9:** `atmosphere-causal-closure-engine-pre33-06.ts; radiation-transport-engine-pre33-08.ts; sky-phenomena-4013.ts; sky-model-4014.ts`.
- **41.10:** `life-plausibility-physical-adapter-vida2.ts; procedural-microbial-life-vida3.ts; vida5c-advanced-biospheres.ts; vida7-intelligence-civilizations.ts`.
- **41.11:** `vida8-technological-colonization.ts; genesis-universal-archive-38-bis-colonization-stats.ts`.
- **41.12:** `scientific-body-preview.ts; system-scene.ts; colsurf-n1-local-night.ts; sky-model-4014.ts`.
- **41.13:** `genesis-universal-archive-38-bis.index.ts; genesis-universal-archive-38-bis.facade.ts`.
- **41.14:** `audit-skymodel-4014.cjs; audit-exotic-worlds-410.cjs`.
