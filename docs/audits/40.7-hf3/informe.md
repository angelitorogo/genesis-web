# GENESIS 40.7-HF3 — Conservación del encuadre en ambas vistas de ficha

Base: 40.7-HF2 (cuatro archivos del incremental comprobados byte a byte antes de modificar).

El zoom de rueda y teclado compartía `zoomOrbitalCamera407HF2`. HF2 preservaba la dirección de cámara únicamente al activar `surfacePickMode39`; en la vista normal de planetas y lunas llamaba todavía a `applyCameraDistance`, que vuelve a orientar hacia la iluminación T7s. HF3 extiende la condición de preservación a ambos tipos de cuerpo, también sin selección geográfica. Se conserva el quaternion, el vector up y la dirección de cámara; solo se escala la distancia respetando sus límites. No se alteran el ajuste inicial, Home/restablecer, los controles de superficie local, otros tipos de cuerpo fuera del selector ni los motores temporales.

Se amplían las pruebas HF2 existentes (mismos nombres de archivo para mantener los comandos). Cubren ambos modos, planetas/lunas, arrastre, rueda en ambas direcciones, teclas +/=/-/_, límites, dirección geográfica y ajuste diurno explícito. La auditoría CPU extrae y ejecuta los métodos reales con dobles de cámara, sin WebGL.

## Resultados ejecutados
- `node scripts/audit-fiche-zoom-407-hf2.cjs`: 26.514 comprobaciones.
- `node scripts/auditar-genesis-38bis-t7s-reparacion.spec.cjs`: 43 comprobaciones.
- `node scripts/audit-sky-407.cjs`: 32.636 comprobaciones, incluidos 64 controles HF1.
- `node scripts/verify-architecture.mjs`: 1.528 archivos TypeScript de producción; superada.

Angular/Vitest/Playwright y WebGL no ejecutados: dependencias de proyecto no instaladas en este entorno. Se requiere validación visual en la ficha normal y en el selector. No hay modificación de persistencia ni necesidad de reindexar.
