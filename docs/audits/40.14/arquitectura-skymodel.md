# Arquitectura física compartida

| Capa | Autoridad | Consumidores |
|---|---|---|
| Científica | instantáneas y parámetros persistidos existentes | solo lectura |
| Temporal | `sky-clock-407`, `visualSkySpin407` | ficha, escena, superficie; animación decorativa separada |
| Posición | `SystemOrbitalMotionEngine`, `skyMotionFrame4014`, `skyComposePosition4014` | escena (motor orbital), HF14 y proyector local (motor y composición) |
| Observador | `sky-geometry-402`, `skyObserverHorizon4014`, `skyModel4014` | panel, calendario, trayectorias, geometría local |
| Referencia orbital | `skyReference401`, `skyRelativeCoefficients4014` | panel 40.1/40.6, calendario, trayectoria y estado climático |
| Fase/reflexión | `skyPhaseCosine4014`, `skyPhaseFraction4014`, `skyLambertPhase4014` | anfitrión, planetas/lunas, reflexión y etiquetas |
| Eclipse | `sky-eclipse-4014` (HF14) | iluminación HF14, reflexión 40.11 y cobertura de un par del calendario |
| Canales | `sky-stellar-403`, `sky-atmosphere-404`, `sky-season-406` | render y diagnóstico; `skyModel4014` agrega el diagnóstico en el instante común |
| Clima visual | `seasonal-climate-4012` | materiales y mapas derivados, conserva clima de referencia |
| Óptica atmosférica | `skyOpticalChannels4014`, `sky-phenomena-4013` | superficie: halos, resplandor y perfil auroral estimado; sin irradiancia adicional |
| Fondo galáctico | `galaxyFrame4013`, `galaxyStars4013` | escena y superficie, reconstrucción estadística no seleccionable |
| Presentación | adaptadores existentes | magnificación, FOV, horizonte topográfico, shaders, ganancias, tráfico, LOD |

La autoridad no es un singleton que almacene cámaras, escenas o materiales. Es una composición de contratos puros y un reloj con propiedad explícita. Los consumidores no calculan un nuevo modelo orbital ni almacenan resultados científicos. La proyección de la escena conserva su cadencia decorativa. Las muestras físicas comparables tienen que usar el mismo instante, observador y convenciones de coordenadas.

La fachada 4014 agrega el diagnóstico, no reemplaza todos los adaptadores: el presupuesto nocturno 40.11 conserva su canal y la óptica atmosférica conserva su cálculo especializado. En el render se distinguen dirección física y dirección óptica, y el modelo local puede seguir siendo reconstruido. El calendario usa el mismo motor y geometría para buscar acontecimientos bajo demanda, no un estado global mutable.

40.13-HF3/HF4 conserva sus alturas, espectro y shader, con orientación magnética específica por vista. La columna molecular de referencia auroral no se sustituye por la columna restante al ojo. La fachada no almacena uniformes ni recursos GPU. Los controles de ficha HF5 siguen independientes del estado astronómico.
