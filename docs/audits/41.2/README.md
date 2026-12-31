# GENESIS 41.2 — Rotaciones exóticas, sincronización y terminador (CT-0)

Base: 41.1 validada. Alcance: reconstrucción ambiental regional y diagnóstico de solo lectura. No se altera la generación, la física orbital, las propiedades de rotación, la climatología global, los inventarios VIDA, la persistencia, la geometría, los shaders ni el reloj de fase 40. No se simula evolución.

## Matriz de brechas y decisiones

| Familia | Evidencia previa | Resolución |
|---|---|---|
| Planeta sincronizado SINGLE | El motor 39.6 ya modela exposición fija reconstruida y contraste térmico con redistribución, pero reutiliza la amplitud diurna global como un rango temporal local. | Mantener el contraste y quitar los extremos temporales locales no acreditados. Diagnóstico de elevación/hemisferio/terminador geométrico en CT-0. |
| S-type sincronizado en binaria/triple | No se resuelve exposición total con múltiples fuentes. La identidad y dirección del anfitrión único sí están en la escena. | Exponer geometría del anfitrión como parcial, sin rellenar irradiación total ni temperatura por insolación desconocida. Compartir la misma dirección reconstruida de escena y ficha. |
| P-type sincronizado hipotético | Dos anfitriones no constituyen una única estrella. | No inventar terminador fijo ni flujo total; mantener no resuelto. |
| Lunas sincronizadas con planeta | 39.6 y SkyModel distinguen la referencia lunar de la estelar. | Sin cambios en la reconstrucción lunar; pruebas de protección. |
| Rotación rápida, retrógrada, oblicuidad extrema | Dominio 19.3, exposición anual 39.6 y SkyModel 40.14 existentes. | Verificar períodos, signo, extremos de oblicuidad y paridad; no sustituir motores. |
| Biomas fotosintéticos en sincronizados | Se podía presentar un análogo de bosque incluso si no había flujo directo reconstruido, aunque los nichos fotosintéticos ya lo rechazaban. | No etiquetar como bioma fotosintético compatible si la irradiación es nula o no resuelta. No modifica vegetación, biosfera ni máscaras VIDA; no implica ausencia de luz difusa ni esterilidad. |
| Variabilidad / nieve | La amplitud original también alimenta un proxy óptico de persistencia nival. | Se conserva su entrada original a snowCoverHF4 deliberadamente; no se presenta como rango térmico temporal. |

La exposición geométrica utiliza el marco corporal reconstruido de época de la representación. No equivale al horizonte local con relieve, dispersión, eclipses o refracción, ni a oscuridad permanente en órbitas excéntricas o inclinadas. La geometría del anfitrión no resuelve la climatología multiestelar. No se fija una franja habitable ni se introduce un umbral biológico nuevo. El campo térmico existente no se recalibra.

## Casos reales V3 de la semilla del usuario

Semilla `7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5`. Coordenadas del anfitrión (latitud/longitud) reconstruidas en la época inicial de la escena, redondeadas. Se comprueba el panel regional y no se confunde con el cielo dinámico del reloj.

| Galaxia | Cuerpo | Localizador público | Caso |
|---|---|---|---|
| Elixisis | Janurun d | 0/98784247832/0/planet/2 | SINGLE sincronizado, 1223,041 h. Subestelar −0,2102°/27,0438°; opuesto +0,2102°/−152,9562°; terminador ecuatorial ≈0°/117,0438°. |
| Elixisis | Baetia A-1 | 0/-30064771048/0/planet/0 | S-type binario sincronizado, 237,970 h. Anfitrión −1,2552°/129,2639°; opuesto +1,2552°/−50,7361°. Total no resuelto. |
| Elixisis | Riakis B-1 | 0/42949672974/0/planet/0 | S-type triple sincronizado, 1394,599 h. Anfitrión −0,8165°/−56,6343°; opuesto +0,8165°/123,3657°. Total no resuelto. |
| Elixisis | Riakis AB-6 I | 0/42949672974/0/planet/14/moon/0 | Luna sincronizada respecto al planeta; no sincronización solar. Oblicuidad lunar no resuelta. |
| Phaquium | Karum f | 618136846955087647/-214748364826/0/planet/4 | Minineptuno retrógrado, oblicuidad 169,3112°, rotación 4,492719 h y día 4,492451 h. Sin superficie sólida habilitada. |

Los localizadores se han contrastado con el generador y el ensamblador de fichas; no se dispone de IndexedDB del usuario para comprobar que cada cuerpo esté confirmado. Las coordenadas no son observaciones absolutas ni puntos de cámara guardados.

## Validación efectuada

- 23 casos de seis archivos de prueba, 494 aserciones ejecutadas en Node mediante transpileModule, un doble local de Vitest y adaptador SHA-256 equivalente. Los dobles no se entregan. No equivale a ejecutar Vitest/Angular/WebGL.
- Comparación directa con la copia 41.1: 2048 puntos geográficos, 31232 comprobaciones. Identidad completa de muestras libres y lunares; en sincronizados, igualdad de temperatura, geografía, nieve, humedad, irradiación y demás campos no afectados en la cuadratura. Las diferencias previstas son los extremos locales, la etiqueta de bioma y el diagnóstico; la tolerancia de horizonte elimina residuos numéricos de orden 1e-12.
- Arquitectura: 1549 archivos de producción. Sin diagnósticos TypeScript 5.8.3 en los tres archivos de producción modificados ni en la nueva spec (declaración Vitest aislada). No se certifica el typecheck global; faltan Angular/Dexie y dependencias del proyecto.
- Pendiente: ejecutar las seis specs con Angular/Vitest y comprobar visualmente mapas y superficies en el navegador.

No se requiere reindexación. No se cambian datos persistidos, generación V3 ni semillas. Los identificadores de los casos están exclusivamente en la prueba/documentación, nunca en lógica de producción.
