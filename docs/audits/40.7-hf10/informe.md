# GENESIS 40.7-HF10 — Centrado y órbita de cámara en megaestaciones

Base: HF9. No cambios de trayectorias, geometría, tamaño, iluminación, flujo temporal, fichas de cuerpos ni tráfico.

## Diagnóstico
La ficha modal de la megaestación ejecuta `followSelectedBody(); closeSelectedBodyCard()`. El cierre invocaba `holdTrackingFramingORBVIS1R9HF2()` incluso cuando acababa de iniciarse el centrado de esa estación, lo que congelaba el pivote anterior. También podía ocurrir al volver de la ficha abierta por el navegador de objetos. La auditoría nueva ejecutada sobre los dos archivos originales de HF9 falla con `closing the station modal must not cancel explicit centering` (1 llamada, esperadas 0).

El encuadre anterior utilizaba el suelo de distancia de cuerpos planetarios y el plano próximo general. Además, el zoom libre y el zoom al cursor podían cambiar el pivote. La rama de megaestaciones ahora utiliza el centro mundial del grupo registrado, su radio envolvente, un encuadre inicial de 4,5 radios, un límite nativo de 1,6 radios y un plano próximo de hasta 0,2 radios, reutilizando la lógica probada de encuadre compacto de naves. El zoom nativo se centra sobre el pivote de la estación. El usuario sigue pudiendo activar zoom libre o hacer pan explícitamente. Al abandonar el seguimiento o seguir otro cuerpo se recupera el plano próximo y el zoom al cursor previos de la escena. El cierre de fichas de los demás cuerpos conserva la política de HF2. No se toca la transición ni el render de la flota de HF9.

## Validación ejecutada
- Auditoría HF10: 1.664 comprobaciones CPU con métodos reales y dobles de DOM/Three/OrbitControls. Dos vías de entrada, cuatro radios, cuatro cadencias, cierre modal, orientación relativa, traslación de la estación, recuperación de proyección/zoom. Baseline HF9 falla; HF10 pasa.
- HF9 60.499; HF8 126; HF7 1.473; HF6 62.996; HF5 3.258; HF4 47.972; HF2/HF3 26.514; 40.7 32.636.
- ORBVIS.1R4-HF2 62; ORBVIS.1R6 166.
- Arquitectura: 1.516 archivos TS de producción. Sintaxis TS de los cuatro archivos modificados comprobada mediante transpileModule (no es comprobación de tipos completa).
- Se amplían pruebas Angular/Vitest de la ficha modal y del controlador real.

## Pendiente
No hay dependencias Angular/Three completas en esta reconstrucción; no se ha ejecutado Vitest real, build Angular, Playwright ni WebGL. La auditoría CPU reorienta la cámara con dobles, no simula eventos reales de ratón. Validar visualmente Xephus A-3 · Megaestación 12: seleccionar, centrar y volver, arrastrar, acercar con zoom nativo, seguir en movimiento y volver a un planeta/nave. También comprobar el navegador Ir a objeto. No requiere reindexación.
