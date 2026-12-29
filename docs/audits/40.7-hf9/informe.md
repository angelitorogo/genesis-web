# GENESIS 40.7-HF9 — Estabilidad visual del tráfico y corrección de la prueba del reloj

Base: HF8. No migraciones ni reindexación.

## Hallazgos
- El vídeo muestra una nave en primer plano con variaciones perceptibles entre fotogramas. No permite aislar con certeza el origen gráfico (movimiento de cámara, geometría, iluminación o precisión).
- En el flujo de seguimiento, la flota calculaba la escala dependiente de la cámara antes de que esta siguiera la nueva posición. La distancia usada para la escala no era la distancia del render final. Una prueba CPU reproduce la diferencia entre cámara anterior y definitiva.
- Las matrices de instancia Float32 redondeaban posiciones globales mientras el marcador y la cámara conservaban coordenadas de doble precisión. El error puede hacerse visible con acercamientos extremos.
- La prueba COLSURF.N2-HF12 conservaba un texto que ya no existe tras HF7/HF8. Se comprueba el significado del texto actual sin retirar las comprobaciones de pausa, retroceso y velocidades.

## Cambios
- El avance del cursor de vuelo se calcula una vez. Si se sigue una nave, primero se guarda su pose, después se actualiza la cámara y por último se publican las matrices de renderizado con su distancia definitiva.
- Los lotes de naves usan un origen de presentación próximo a la cámara: se resta antes de escribir las matrices Float32. La posición científica/visual de la trayectoria, sus marcadores, la identidad y los acoplamientos mantienen el mismo marco de referencia del grupo raíz. Las actualizaciones parciales no desplazan los lotes no actualizados. Se reutilizan las mismas geometrías, materiales y lotes; no se añaden draw calls.
- Se mantiene la fórmula de escala, límites de origen y atraque, orientación, propulsión, velocidad y planificador de corredores. No se toca el reloj ni VISCORB local.
- Prueba de integración Three.js añadida y pruebas antiguas adaptadas a matrices locales al lote, comparando el resultado en coordenadas del grupo raíz.

## Validación efectivamente ejecutada
- Auditoría HF9: 60.499 comprobaciones CPU con dobles de presentación, almacenamiento Float32, precisión relativa, coherencia del marcador, escala con cámara definitiva, ocultación, actualizaciones parciales y texto de ayuda.
- HF5: 3.258 comprobaciones del flujo real extraído con dobles, incluyendo publicación tras seguimiento y una sola actualización de vuelo.
- HF4: 47.972; HF6: 62.996; HF7: 1.473; HF8: 126; HF2/HF3: 26.514; 40.7: 32.636 y 64 controles HF1.
- Arquitectura: 1.516 archivos TS, seis capas. Transpilación sintáctica de los archivos TS modificados.

## Pendiente
La reconstrucción del proyecto no contiene node_modules. No se han ejecutado Vitest/Angular, el build completo, Playwright ni el render WebGL real. Las comprobaciones CPU no equivalen a esos tests; el vídeo no demuestra por sí solo que la corrección elimine todo el temblor. Verificar seguimiento cercano y sin seguimiento, ambos modos, pausa, avance/retroceso, naves Dyson y coloniales, atraques y marcadores. Las pruebas de integración nuevas deben ejecutarse en el entorno completo del usuario.
