# Matriz de certificación

Estados: **CPU** = ensayo ejecutado de módulos físicos/contratos, algunos consumidores con dobles; **pendiente** = no se ha ejecutado en el navegador real.

| Caso | Evidencia CPU | Visual/Angular |
|---|---|---|
| Simple, binario, triple | 4014 compara posiciones HF14 y escena en AU, con varios instantes y alturas; 403/406 | Pendiente |
| Posición geográfica, polos, antimeridiano | 4014, 402, 4010 | Pendiente |
| Altitud y paralaje | 4014, 402 y calendario 409; salida antes y puesta después | Pendiente |
| Fase y eclipses | 403, 405, 409, 4014; kernel común y cobertura de pares | Pendiente |
| Luna síncrona, órbita excéntrica y rotación retrógrada | 401, 405, 406, 407 | Pendiente |
| Atmósfera y vacío | 404 y 404-HF1 | Pendiente |
| Habitados/deshabitados e infraestructuras | 408, 4011 y LUNARVIS-HF6 | Pendiente |
| Noche extrema, reflexión y anillos | 4011, 403, 405 | Pendiente |
| Estaciones extremas y reversibilidad | 406, 4012 | Pendiente |
| Reloj de dos vistas, 1000 sistemas | 4014: identidad, propietarios, liberación y límite de inactivos | Pendiente |
| Ficha, escena, vista aérea, libre 360°, colonia | 402, 407-HF4/HF5/HF11, 409-HF1 y contratos comunes | Pendiente |
| Auroras, halos, refracción, fondo galáctico y vacío | 4013, 4014: paridad de entradas y salidas; shader HF4 intacto y enlace GLSL ES aislado | Pendiente |
| Rotación libre de ficha y acceso polar | 40.13-HF5: cinco inclinaciones y zoom | Validada por usuario en base; repetir |
| Shaders/recursos de dos vistas estelares | Nueva prueba Playwright controlada preparada | Pendiente |
| Estabilidad real del visor completo, Workers, memoria y FPS | Sin medición en la aplicación completa | Pendiente |
| Arquitectura y persistencia | Verificador de arquitectura, sin cambios de persistencia | Pruebas IndexedDB de regresión pendientes |

## Escenarios manuales reproducibles

1. Hionen d, Phazenyria: latitud -55°, longitud +140°, comparar fases fría/cálida, reloj físico en pausa y calendario. Capturar valores y paisaje, desactivar/reactivar estaciones.
2. Xephus A-3 y sus lunas: comparar fases del anfitrión, iluminación reflejada, infraestructura y centrado. Cerrar una vista y mantener otra.
3. Yamum A-4: comparar superficie, vista aérea y 360° en la misma región; usar 0, 100 y 306 km de altitud y registrar elevación/tiempo de salida y puesta.
4. Elegir del archivo confirmado casos binarios/triples, luna síncrona, planeta retrógrado y mundo sin atmósfera. No inventar nombres de candidatos. Comparar a instante físico compartido; si un dato no está resuelto, comprobar que no se fabrica.
5. Repetir a 1440×900, 768×1024, 390×844; registrar capturas y cualquier fallo por escenario.

6. Repetir los tres planetas con auroras ya comprobados en HF4. Comparar forma, color y visibilidad, con el mismo lugar, instante y orientación. Apagar auroras y comprobar banda galáctica. Repetir polos y zoom de ficha en modo normal y de exploración (HF5).
