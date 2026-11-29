# GENESIS STARVIS.2R5l — Informe técnico

## Incidencia

En sistemas binarios/múltiples, un planeta ligado a una estrella compacta emisiva puede quedar iluminado principalmente desde la compañera. La escena ya registra `orbitalHomeStarIds`, pero el ranking de la máscara día/noche utilizaba únicamente el flujo entre estrellas. El canal visual de estrellas de neutrones tampoco tenía una referencia mínima en los casos sin luminosidad óptica físicamente resuelta.

## Corrección de presentación

1. `orbitalHomeLightingIndexSTARVIS2R5l` prepara, una vez por escena, el mapa de anfitriones visibles: planetas por identidad orbital explícita y lunas por su planeta público.
2. En `updateBodyLightDirections`, se introducen primero las estrellas anfitrionas. Las demás son luces secundarias: se limita su contribución al 0,36 % del flujo presentado de la anfitriona principal antes de la compresión de raíz cuadrada. El peso resultante de una única compañera es como máximo aproximadamente el 5,7 %.
3. Se añade una referencia **exclusivamente visual** a estrellas de neutrones, púlsares, púlsares de milisegundos y magnetares con planetas. No se registra como luminosidad científica. Agujeros negros inactivos no adquieren emisión por esta ruta.
4. Se utiliza esta misma referencia para el `PointLight` visual del compacto y se conserva el material GLSL compartido que orienta el terminador por las direcciones estelares clasificadas.
5. Se preserva la ruta del flujo físico `v2TripleBodyLightFluxes`, el modelo de irradiación y el cálculo orbital.
6. Los parámetros estáticos por estrella se guardan una vez en el mapa de iluminadores 38.9 para evitar trabajo repetido en cada frame.

## Alcance de los tests

- Fuente compacta principal en binarios y la estrella compañera subordinada.
- Orientación principal del lado diurno del planeta ligado al compacto.
- Reutilización de la identidad orbital en lunas; referencias huérfanas fail-closed.
- Estrellas de neutrones, púlsares, púlsares de milisegundos y magnetares.
- Agujero negro inactivo sin luz inventada.
- Integración del ranking con la escena mediante auditor estructural.

## Restricciones

No se editan datos de generación, IndexedDB, Archivo GENESIS, períodos físicos, parámetros científicos, materiales del cuerpo estelar, halos ni el prepaso de profundidad corregido en R5k.

## Validación

Se ha comprobado con TypeScript estricto el contrato puro y se han ejecutado sus comprobaciones aisladas. Se ha revisado sintácticamente `system-scene.ts`. La batería completa de Angular y la validación WebGL2 deben ejecutarse en el repositorio del usuario, porque esta copia de fuentes no dispone de `node_modules`.
