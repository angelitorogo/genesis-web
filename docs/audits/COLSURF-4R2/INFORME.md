# GENESIS COLSURF.4R2 — Auditoría y límites de alcance

## Diagnóstico confirmado por capturas y código

El relieve radial semiopaco de COLSURF.3/4R1 se dibujaba como una segunda capa por encima de la esfera nativa, produciendo sectores grises, siluetas cortadas y bandas oscuras que variaban con el ángulo. No era aceptable seguir ajustando su opacidad.

## Corrección implementada

- La malla radial y sus caminos quedan desactivados en renderizado; se conservan únicamente como muestras estructurales para compatibilidad de tests y auditorías anteriores.
- El detalle de color y microrelieve se integra con el shader del `MeshStandardMaterial` **nativo** del cuerpo, en espacio de sitio con conversión al marco de cámara mediante dual-basis. Deja de depender del zoom y de la dirección de pantalla.
- Micronormales con derivadas de altura procedural, ruido macro/fino/granular, variación de rugosidad y rocas instanciadas con color más acorde al suelo.
- Semilla derivada de ID **más latitud/longitud** de la colonia en las coordenadas locales del anfitrión. El mismo enclave mantiene textura coherente al reabrir y orbitar.
- Costa y borde de cráter se renderizan a nivel óptico solo cuando el contexto local explícito del modelo lo documenta; no se inventa geografía a partir del albedo.
- Se corrige el alias **blanquecina** para respetar la prueba de cielo blanco.
- Se restaura la proyección estable original de COLVIS.3 T7l, compatible con los tres tests que requerían `modelViewMatrix`, sin volver a dibujar placas.
- No se modifican los métodos de cámara restaurados en COLSURF.3R2.

## Limitación científica/visual pendiente

El modelo de malla planetaria nativa accesible en el incremental no aporta una fuente compartida de alturas y clasificación geográfica para el punto de colonia. Por tanto el parche no constituye una solución completa de cráter 3D excavado / costa 3D con océano físicamente simulado ni garantiza correspondencia 1:1 con una ubicación orbital observada. La normal y el color cambian visualmente, pero la malla principal no se esculpe de forma geométrica. Para un cierre completo, debe exponerse desde el generador geográfico del cuerpo el muestreador global de altura, agua y geología por coordenadas y usarlo tanto en órbita como en vista colonial.

## Pruebas a ejecutar en el repositorio completo

Las auditorías Node aisladas no sustituyen `ng test`, `ng build`, worker ni E2E. Incluir el spec nuevo `colsurf4r2-native-surface.spec.ts` y repetir los tres casos de escala lunar del spec T7l anterior, además de las capturas en planeta/luna con cámara orbitando 360º.
