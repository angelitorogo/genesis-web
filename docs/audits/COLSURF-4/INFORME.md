# GENESIS COLSURF.4 — Informe de implementación incremental

## Alcance y arquitectura

Este parche se aplica sobre COLSURF.3R2. NO cambia la lógica de `initialColonyInspectionZoomCOLSURF3`, `chooseColonyInspectionViewCOLSURF3` ni `updateColonyInspectionCameraCOLVIS2`. Sus cuerpos son idénticos byte a byte a la versión 3R2 suministrada.

### Terreno
- Se conserva la malla local de COLSURF.3 sobre la superficie anfitriona (NO se crea otro visor, otro cuerpo astronómico ni cambios en los datos científicos).
- Se modifica la forma del relieve para evitar terrazas por recorte geométrico brusco y hacer que su elevación, albedo y transparencia converjan suavemente hacia la malla anfitriona.
- Se atenúan de forma deliberada el oscurecimiento y la extensión del microrrelieve local; la malla transparente deja de escribir profundidad (`depthWrite:false`) y ya no debe formar una placa opaca u ocluir píxeles de la superficie base.
- La aportación cromática de tres escalas y la rugosidad mineral quedan integradas en el material de la superficie nativa, mediante el sistema de UV local y semilla existente en T7i. El color propio del planeta o luna sigue siendo dominante.
- El suelo local, las rocas instanciadas y los accesos siguen siendo deterministas, se regeneran al abrir la colonia y se liberan al salir de la inspección.
- Las características de hielo/regolito/volcanismo/roca y los depósitos siguen el entorno geológico disponible, sin añadir condiciones físicas inventadas.

### Cielo atmosférico
- Nuevo adaptador `colsurf4-colonial-atmosphere.ts` con perfil óptico puro y determinista.
- El tinte se extrae de campos ópticos explícitos presentes en el modelo (color del cielo, color de atmósfera, dispersión) y nunca del `baseColorHex` del suelo.
- A falta de un campo óptico utilizable se usa un azul tenue predeterminado **solo como aproximación visual**. No se infiere composición ni se reescriben datos atmosféricos.
- Cuando la presión indica ausencia de atmósfera (o el modelo la marca como ausente), cielo casi negro y sin bruma.
- Si se conoce atmósfera pero no presión en una luna, el perfil renderizado es provisional y NO establece una presión física ficticia.
- Presión baja: cielo más oscuro, bruma más lejana. Presión alta: dispersión más lavada, bruma más cercana.
- Se armonizan `scene.background` y `scene.fog` para evitar la banda cromática antigua del horizonte; ambos estados se restauran al cerrar la colonia.

### Límites de comprobación
No se dispone de la instalación completa `genesis-web` ni de las dependencias Three.js/Angular del proyecto en este contenedor. Aquí se han ejecutado los auditores Node aislados, el análisis sintáctico y el typecheck de los módulos puros; **no** el build Angular, Vitest ni la comprobación visual WebGL. Los tests específicos se incluyen para ejecutarlos en el repositorio del usuario.

### Riesgos a comprobar visualmente
- Esfera anfitriona irregular / mallas lunares deformadas: verificar que el relieve local no atraviesa materiales nativos.
- Cuerpo con color atmosférico no expuesto en el modelo: verificar el cielo predeterminado; si la ficha dispone de un color óptico con otro nombre de campo, ampliar la lista de alias del adaptador.
- Cuerpos sin atmósfera: confirmar horizonte negro y ausencia de bruma.
- Rango zoom COLONY/PANORAMA: comprobar que la cámara coincide con 3R2 en ambos modos.
