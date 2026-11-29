# GENESIS STARVIS.2R2 — Informe técnico

## Causa y solución del fallo de cometas

El error `V2 comet stellar clearance cannot fit inside this host visual envelope` procedía del acoplamiento entre el radio óptico (glow), el radio sólido de la fotosfera y una excentricidad visual mínima fija (`e >= 0,62`) en `buildV2CometVisualOrbit`. En anfitriones grandes, una órbita válida científicamente no cabía en el límite de apoapsis ilustrativo y **se lanzaba una excepción durante la materialización**.

Ahora la geometría visual de cometas recibe explícitamente el radio sólido de la fotosfera; el halo artístico no se utiliza como superficie de colisión. La excentricidad visual mínima se conserva como preferencia, pero se reduce si es necesario para respetar el periapsis de seguridad. Si ni siquiera puede caber una órbita circular, se expande únicamente el recorrido de presentación lo imprescindible. No se cambian la excentricidad científica, el período, el semieje físico ni las cantidades de irradiación.

En composición binaria/triple se ha sincronizado el radio usado por el proyector de cometas con el radio **realmente utilizado por la malla estelar**; antes había un recorte auxiliar distinto para el cálculo de cometas que ignoraba el tamaño STARVIS de RGB/AGB.

## Brillos y perfiles convencionales

- Se conserva STARVIS.2R1 (paletas ocre y roja) y se añaden mínimos ópticos propios STARVIS.2R2 para enanas marrones, blancas y gigantes.
- Los efectos luminosos translucidos nunca pasan a formar parte de la geometría sólida. Si el presupuesto del corredor es menor que la fotosfera, permanece un faldón óptico mínimo de 2,65 radios de diámetro, en vez de recortar el halo hasta volverlo invisible dentro de la estrella.
- El color físico, los datos de temperatura y la luminosidad científica no se alteran.

## Compactos y agujeros negros

- Animación con cuatro niveles explícitos: estrella de neutrones < púlsar < púlsar de milisegundo = magnetar en velocidad; magnetar destaca más en brillo. El reloj se normaliza por la velocidad de simulación para mantener su cadencia visual entre sistemas.
- Se añade corona/glare de presentación sobre el **grafo original** de laboratorio, sin sustituir geometrías ni shaders.
- Agujeros negros sin planetas visibles: modelo alternativo `quiescentMode` del laboratorio, con silueta reducida al 38 % del tamaño anterior y sin disco **activo** de acreción. La variante de laboratorio puede conservar una estructura residual muy tenue; no es un disco emisor acreditado.
- Agujeros negros con planetas revelados: conservan la representación con disco ilustrativo existente. Si el estado científico tiene acreción positiva acreditada, aumenta el relleno y punto luminoso visual de inspección. Para accreción no determinada, no se convierte el disco artístico en una luminosidad física confirmada.
- También se propaga el contexto de planetas a los remanentes estelares normales presentados a través de `SystemSceneSnapshotBuilder`.

## Compatibilidad, privacidad del conocimiento y regresiones

No se modifican motores de generación, datos físicos, semillas, fichas persistidas, tablas Dexie, Archivo, ARCHFAST, confirmaciones, órbitas científicas ni el laboratorio. La condición de presencia de planetas para el aspecto del compacto utiliza exclusivamente cuerpos revelados en la escena.

Se actualizaron tests del anterior contrato de cometas que asumían que toda elipse visual debía mantenerse por encima de `e = 0,62`: esa aserción no es válida si viola el despeje sólido. Se preservan aserciones fuertes para distancias, valores finitos, geometría elíptica, reloj físico y no intersección con fotosferas.

## Verificaciones realizadas en entorno de trabajo

- Auditor propio `node scripts/auditar-genesis-starvis2r2.spec.cjs`: **56/56** verificaciones ejecutables.
- Auditor STARVIS.2R1 adaptado a la sustitución legítima del reloj visual: **68/68**. Auditor STARVIS.2 adaptado a los mínimos de brillo de STARVIS.2R2: **39/39**. STARVIS.1: **23/23**.
- Compilación TypeScript estricta aislada de los dos contratos puros (cometa y parámetros visuales), con `tsc`: **superada**.
- Análisis sintáctico TypeScript de los 11 archivos TS modificados/añadidos: **superado**.
- **No ejecutados**: Angular/Vitest integrado, `ng build`, worker, E2E o comprobación visual WebGL2. La fuente reconstruida a partir de la copia previa carece de `node_modules` y de la carpeta `src/app/observation`; por eso el auditor de arquitectura completa no puede darse por superado en este entorno.

## Riesgos y validación en el repositorio del usuario

Inspeccionar una RGB y una AGB con cometas y planetas, otra sin planetas; contrastar cuánta corona se ve en cada una. Revisar la selección de un agujero negro con y sin planetas, además de un sistema compacto con acreción científica resuelta. Verificar VRAM, FPS y ejecución de `npx ng build` y tests orientados/globales del bloque entregado. No afirmar cierre hasta recibir esos resultados.
