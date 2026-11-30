# GENESIS COLSURF.4R1 — Informe de auditoría aislada

## Objetivo

Corregir tres regresiones/limitaciones detectadas tras COLSURF.4:

1. **Inestabilidad visual con rotación de cámara** en las manchas y variaciones del terreno planetario.
2. **Franja oscura en el horizonte lunar**, incompatible con una integración continua de la superficie.
3. **Ausencia de coherencia local explícita** entre la ubicación de la colonia y el paisaje representado.

## Medidas implementadas

- Reanclaje del detalle del terreno nativo a **espacio mundo/cuerpo** en lugar de espacio de vista.
- Reducción de la opacidad y del contraste de la malla local, con fundido más suave hacia el borde.
- Incremento moderado del relieve fino y del detalle multiescala.
- Nuevo soporte de **contexto local** (`CRATER_RIM`, `CRATER_INTERIOR`, `COAST`, `PLAIN`, etc.) cuando el modelo o la colonia lo aportan.
- Aplicación del contexto local al cálculo de relieve, depósitos y continuidad visual.
- Mantenimiento íntegro del encuadre restaurado en COLSURF.3R2.

## Comprobaciones aisladas

- Parseo TypeScript de todos los archivos modificados.
- Detección de contexto local desde metadatos y descripciones.
- Verificación de sesgo geológico por borde de cráter y costa.
- Confirmación de frame estable en espacio mundo en el shader del terreno nativo.
- Confirmación de mezcla del contexto local en `scientific-body-preview.ts`.

## Resultado

**Aislado correcto.**

Pendiente de validación final en el repositorio completo:

- `npx ng test` con includes agrupados.
- `npm run test:architecture`
- `npm run test:unit:coverage`
- `npm run test:worker`
- `npm run test:e2e:typecheck`
- `npx ng build`
- `npm run test:e2e`
- Revisión visual manual en colonias reales (planeta, luna, borde de cráter, llanura y costa).
