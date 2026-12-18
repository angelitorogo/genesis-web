# GENESIS VOLSURF.1 — Reconstrucción volcánica local

Base: 39.8 con los incrementales GASVIS.1-HF3-HF1, ORBVIS.2-HF1-HF1 y RINGVIS.1-HF4R1-HF2 incorporados. Los archivos existentes modificados se contrastaron con los ZIP anteriores de 39.8 y 39.6-HF4. No se modifican los generadores orbitales ni los contratos de iluminación, anillos y cuerpos celestes.

## Diagnóstico

El atlas D.4c selecciona provincias volcánicas con clase 6 y un índice de emisión que comienza a partir de volcanismo 0,58. El muestreador geográfico 39.2 ya expone esa máscara al parche COLSURF.6G, pero antes la representación local únicamente mezclaba un tinte gris en las regiones volcánicas. El mapa ambiental empleaba además un índice geotérmico distinto. El nuevo material usa la misma máscara y separa explícitamente el potencial de incandescencia de la cobertura visual, sin deducir volcanismo del RGB.

## Implementación

- Campo corporal determinista en kilómetros, con dos escalas de centros volcánicos compactos, formas de escudo/conos y depresiones de caldera. Elevación añadida limitada por el relieve y la cota visual existente. Se integra en los vértices reales, con las consultas de contacto/navegación existentes, no mediante mallas flotantes.
- Material local con basalto, roca oxidada, depósitos de ceniza, coladas enfriadas, estrías, costras, canales y fisuras calientes, además de lava en depresiones eruptivas. El índice de volcanismo limita la actividad visible; bajo el umbral 0,58 no se añade emisión. La emisión es térmica localizada y se añade después del enmascaramiento por iluminación estelar. No añade luces puntuales ni simula transferencia térmica. La rugosidad se adapta localmente; se conservan las normales reales y el sistema de microdetalle existente.
- Coordenadas corporales independientes de la cámara y de la semilla del enclave. Las máscaras se desvanecen en el perímetro y en las transiciones hacia regiones no volcánicas. Se excluyen hielo, agua, cauces y áreas construidas. Se conserva el datum de altura de todos los mundos con agua o red fluvial: en esos mundos el nuevo enriquecimiento es material, no geométrico. Esto es deliberadamente conservador para no cambiar cuencas o niveles fluviales.
- Los atributos `volsurfKm` y `volsurfContext` pasan al material final de COLVIS, sellado HF9 y sectores 39.8. Se conservan las tolerancias existentes y se añaden límites de 0,12 km y 0,012 para las nuevas interpolaciones LOD. Se reutilizan las mismas mallas y el pool de Workers; las texturas orbitales y las máscaras no se modifican.
- En mapas ambientales se añade una capa «Provincias volcánicas (índice %)» y dos campos de consulta puntual. La escala mide pertenencia óptica reconstruida a una provincia, no porcentaje de lava activa. Los datos no resueltos se indican como tales. Se conserva la geotermia, temperatura, biomas, hidrología y nieve previas. La capa se genera con el Worker existente a 256 × 128.

## Validación efectuada

- `audit-volsurf1.mjs`: 94.118 comprobaciones de producción, incluyendo determinismo, cotas, exclusiones, provincia/actividad, paridad de 2.048 muestras del mapa, composición del callback del shader y paridad byte a byte del nuevo mapa 256 × 128 con Worker real de Node. En una muestra sintética de 18.000 direcciones: 3.095 elevaciones eruptivas superiores a 20 m, 140 zonas de caldera (peso > 0,25), máximo 977,3 m. Las 54.000 evaluaciones del núcleo y sus aserciones tardaron 131 ms en la última ejecución; no es una medición de apertura/renderizado de GENESIS.
- `audit-environment-396.mjs`: 232.055 comprobaciones finales.
- `audit-surface-rim-hf9.mjs`: 123.470 comprobaciones geométricas.
- `audit-surface-398.mjs`: 20 comprobaciones, 25.600 triángulos, Worker real de Node.
- `audit-ringvis1-hf4.mjs`: 8.842 comprobaciones.
- `npm run test:architecture`: superado.
- TypeScript estricto del núcleo puro: superado; transpilación aislada de los módulos TS modificados: superada.
- Nuevos tests Vitest de integración real con THREE (malla, atributos, material final, contacto y exclusión del suelo no volcánico): incluidos, pendientes de ejecución con las dependencias completas.

## Límites / pendientes

No se ha podido ejecutar Angular/Vitest completo, compilar el shader con el pipeline WebGL real, medir FPS ni reproducir Gliaroria b con la partida del usuario. La calidad visual debe comprobarse en el navegador; los auditores matemáticos no prueban una apariencia espectacular. Los canales de lava son reconstrucciones procedurales con preferencia por pendientes suaves, no una simulación dinámica de flujo gravitatorio; los conos y calderas son formas reconstruidas, no observaciones. No se han introducido fumarolas/humo o distorsión atmosférica para evitar añadir pases y efectos no validados. El mapa conserva las elevaciones científicas estimadas de 39.6; las nuevas formas volcánicas son detalle local de presentación. La escena científica conserva su atlas orbital original, sin alterar pigmentos o cobertura; la paridad es regional, no identidad píxel a píxel del detalle local. Las lunas quedan fuera del alcance de este cambio. Las costuras preexistentes y pruebas simultáneas son objeto de 39.9, no se declara que estén corregidas por este incremento.
