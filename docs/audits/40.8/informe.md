# GENESIS 40.8 — Consolidación y reconciliación multiestelar de la iluminación artificial

Base: fase 40 reconstruida con los incrementales disponibles en orden hasta LUNARVIS.1-HF6, incluido HF11R1. Se comprobó igualdad byte a byte de los archivos TypeScript de HF6 frente a la base reconstruida. El alcance es únicamente de presentación; no hay migración ni reindexación.

## Cambios

- Presupuesto explícito de energía estelar restante para luces artificiales: `artificial-lighting-408.ts`. Los pesos de estrellas supervivientes no se renormalizan tras un eclipse. Los perfiles de incidencia y las curvas de opacidad de carreteras, fachadas e indicadores coloniales se conservan. Se distingue la transmisión regional del horizonte topográfico del observador; la atenuación atmosférica de la muestra local es una aproximación regional, no un cálculo atmosférico independiente por edificio.
- Carreteras y fachadas: el mismo perfil CPU de superficies y expresiones GLSL de HF4g. Se conserva R8 para eclipses por punto en la escena. No se toca la red, geometría, color, intensidad máxima ni LOD.
- Los indicadores coloniales utilizan el presupuesto original, no el superviviente. La ficha orbital conserva su ruta de iluminación anterior; en superficie los emisores del cuerpo inspeccionado reciben la muestra del cielo del fotograma actual, tras actualizarla, y los soportes coloniales remotos no heredan el horizonte del observador. El diagnóstico de actividad de servicio utiliza el mismo cálculo que las luminarias. HF7 conserva su contrato de luz natural por defecto; solo el modo artificial de servicio incorpora la atenuación atmosférica directa adicional, conservando el término difuso HF7.
- Atlas VISCIV: se conserva la curva de emisión aprobada y el shader R8, incluidos sus umbrales de penumbra y la regla de estrella anfitriona. El espejo CPU acepta transmisiones de eclipse independientes. Los niveles no reconocidos producen atlas negro sin ciudades ni conexiones. Los niveles válidos conservan el atlas original byte a byte. Los poblados primitivos conservan sus fuentes cálidas y las condiciones existentes de combustión, sin generar redes tecnológicas. No se alteran inventarios de colonias y estaciones.
- Luces orbitales VISCIV/HF2R4 permanecen independientes del balance de luz natural. Se mantienen anillos, estaciones, satélites, megaestaciones y las luces de las naves. No se modifica la reflexión natural, el reloj ni las órbitas. No se anticipa 40.11.
- Se actualiza la auditoría textual HF10 a la llamada actual y se exige orden cielo → luces → composición. Se incluye nuevo spec de Vitest y auditoría CPU.

## Validación efectuada

- `audit-artificial-lighting-408.cjs`: 7.405 comprobaciones CPU y de contratos. Muestras simples, binarias, triples; transmisión parcial/total, conservación de perfiles y composición del shader con dobles. No es una certificación gráfica.
- Comparación directa del atlas anterior y nuevo: igualdad en 24 combinaciones de nivel, semilla y capa vial.
- Compilación TypeScript estricta del módulo puro nuevo; auditoría de arquitectura: 1.533 archivos TS de producción.
- Auditorías anteriores superadas: 40.3 (3.546), 40.4 (83.988), 40.5 (62.018), 40.6 (116.600), 40.7 (32.636), LUNARVIS.1 (18.764), HF3R1 (6.781), HF4 (2.635), HF5 (2.905), HF6 (8.652), estabilidad lunar HF6 (62.996), naves HF9 (60.499), encuadre megaestaciones HF10 (1.664), animación de ficha HF11 (4.331), anillos 40.5-HF1 (90.589) y HF2 (39.709), ORBVIS.1R8 (757), HF2R4 (14.120), VISCIV.1c, COLSURF HF14, HF16 y HF10.
- Tres auditorías textuales históricas reproducen el mismo fallo antes y después en la reconstrucción: `audit-sky-404-hf1.cjs` (altura original y paralaje), `auditar-genesis-39-4-hf1.spec.cjs` (`contact(v.x,v.z)`), `auditar-genesis-visciv6d-hogar-orbital.spec.cjs` (firma textual de resolución de anfitriones). No se desactivan ni modifican. El test de integración textual HF10 sí se actualiza por estar directamente afectado y supera 15/15.

## Pendiente

No están instaladas las dependencias completas del proyecto en el entorno de reconstrucción; no se ha ejecutado Angular, Vitest real, Playwright, cobertura ni WebGL. Confirmar visualmente día, noche, eclipses parciales/totales, todos los niveles, carreteras continuas, luces orbitales y paridad. La ficha conserva por diseño su animación independiente: comparar el mismo estado de iluminación, no tiempos de reloj distintos. El rendimiento gráfico y la equivalencia aparente deben validarse en el entorno del usuario.
