# GENESIS 40.7-LUNARVIS.1-HF2

## Alcance

Solo la escena científica en seguimiento de una luna natural de anfitrión sólido (rocoso, oceánico, helado o volcánico). No se cambia la ficha ni la exploración superficial de HF1.

La fotosfera convencional y sus cuatro capas ópticas se reducen si la estrella está físicamente lejos en relación con la distancia entre la luna y su anfitrión. La referencia de radio angular se calcula con el radio solar físico y las contribuciones orbitales en UA existentes. Si faltan los datos necesarios, se conserva la presentación anterior. Las estrellas cercanas y los objetos compactos conservan su tratamiento. Los límites de la transición local se expresan respecto a la distancia luna-anfitrión en escena: efecto completo hasta 0,75 veces esa distancia y nulo a partir de 2,5 veces. La selección de estrellas lejanas se interpola entre 6 y 20 veces la distancia lunar física y se protege también contra aproximaciones a la propia estrella.

El disco nunca aumenta de tamaño; el mínimo óptico de las texturas puede reducirse hasta el 50 %. La escala y la opacidad original se recuperan al abandonar el contexto o volver a la vista amplia. La escala se deriva de la referencia inmutable, no se acumula por fotograma. El tamaño de cada capa se limita a su extensión original en la misma cámara. No se crean geometrías, materiales o fuentes luminosas adicionales.

No se modifica el grupo padre de la estrella, su radio del snapshot, la geometría Dyson ni las luces. Las entradas a los cálculos de eclipses e irradiación se conservan; el contorno visible de la fotosfera sí cambia, como corresponde al ajuste óptico solicitado. La máscara exterior existente sigue el radio visual de su malla. No se cambia el reloj, las órbitas, el seguimiento ni los cielos superficiales. No se necesita reindexación.

## Validación efectuada

- Auditoría específica: 8.375 comprobaciones CPU ejecutando funciones y métodos reales con dobles de escena y cámara.
- 3.600 combinaciones adicionales comparadas contra el módulo óptico original: salida global idéntica (tamaño y opacidad).
- Compilación TypeScript estricta de los dos módulos ópticos aislados.
- Arquitectura: 1.529 archivos TS de producción en reconstrucción a partir de los ZIP disponibles (se restauró el directorio vacío observation del ZIP base).
- Regresiones: HF10 1.664; HF9 60.499; HF8 126; HF7 1.473; HF6 62.996; HF5 3.258; HF4 47.972; HF2/HF3 26.514; reloj 40.7 32.636; eclipses ORBVIS.1R8 757; STARVIS.2R5k 13/13.
- LUNARVIS.1: 18.764 comprobaciones. Se ha actualizado únicamente la auditoría anterior para comprobar la magnificación óptica aprobada en HF1 y mantener verificaciones independientes del ángulo físico. No se modifica la implementación de HF1.

Una auditoría textual antigua STARVIS.2R3 falla en `edgeAlpha` porque busca la fotosfera en `system-scene.ts` en vez del módulo de arte estelar actual. Se reprodujo el mismo fallo con el archivo de escena anterior a HF2. No se altera ni se oculta esa auditoría.

No se han ejecutado Angular, Vitest ni Playwright completos ni el renderizado WebGL real; la inspección visual de Xephus y las medidas de sus datos de IndexedDB siguen pendientes. Los conteos de CPU no equivalen a tests de navegador.
