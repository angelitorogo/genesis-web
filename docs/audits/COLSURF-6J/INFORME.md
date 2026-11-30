# GENESIS COLSURF.6J — Informe

## Cambio aplicado

Se ha ajustado la inspección colonial para que la nubosidad local dependa de la capa real de nubes del planeta cuando esa información está disponible.

## Resultado funcional esperado

- Si la colonia está bajo nubes o con bancos cercanos, se renderizan nubes locales.
- Si las nubes del planeta están lejos de la colonia, no se renderizan nubes locales.
- Si no existe contexto local de nubes, se mantiene compatibilidad con el flujo previo de cobertura explícita.

## Pruebas añadidas

- Detección de nube local a partir del atlas orbital.
- Rechazo de nubosidad lejana cuando no afecta a la colonia.
