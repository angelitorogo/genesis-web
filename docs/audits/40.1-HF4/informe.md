# GENESIS 40.1-HF4 — Diagnóstico legible y maquetación superficial

Base: FASE40-BASE + 40.1 + HF1 + HF2 + HF3, en ese orden. No incluye modificaciones del motor de física, órbitas, eclipses, reloj, materiales, renderizadores de cielo, geometrías, persistencia, VIDA, CT-0, NAMEGEN ni ARCHFAST.

## Cambios

- `surface-readable-hf4.ts`: adaptador puro de presentación. Selección explícita de seis filas globales y datos por fuente pertinente (incluye eclipsadas o con luz/disco disponible). Usa el diagnóstico óptico existente; no altera su cálculo. Nombres de estrellas y ocultadores obtenidos de los datos del sistema; si no existe nombre válido, etiqueta genérica sin mostrar el identificador interno. Se preserva el diagnóstico bruto para uso interno. La luz porcentual es relativa a la referencia visual y el color es el de referencia de la fuente, no fotometría física ni color tras la atmósfera. La nota de la interfaz explica esta limitación.
- `scientific-body-preview.{ts,html,scss}`: resumen de iluminación; depuración de las etiquetas y de la lista del anfitrión; cabecera independiente del contenido desplazable (grid con dos filas, no sticky); se mantiene el área WebGL. Se eliminan versiones de coordenadas, generador geológico, referencias de desarrollo en las cabeceras de superficie y cartografía. La opción de diagnóstico orbital explícita sigue existiendo, con etiquetas comprensibles.
- `surface-scene.{ts,html,scss}`: mismo formato de presión, supresión de las versiones visibles y estructura cabecera/desplazamiento en el visor anterior.
- Presión: 0 Pa para cero; Pa por debajo de 1.000 Pa (notación científica para valores positivos inferiores a 0,001 Pa); kPa entre 1.000 y 9.999 Pa; bar entre 10.000 y menos de 10 millones Pa; MPa desde 10 millones Pa. Redondeo con coma decimal, dos decimales en bar y hasta dos en las demás unidades (tres para valores sub-Pa). El dato físico no se modifica. Valores no finitos, negativos o ausentes: No disponible.
- `surface-readable-hf4.spec.ts`: cuatro pruebas unitarias nuevas; se amplía la prueba Angular del panel en `scientific-body-preview.spec.ts` para verificar la estructura y el resumen desplegable. `scripts/audit-surface-readable-hf4.cjs`: comprobaciones independientes ejecutables.

## Validación efectuada

- Auditor de presentación: 1.248 comprobaciones superadas (incluye magnitudes de presión, filtrado, nombres y contratos HTML/CSS).
- SkyModel: 53.545 comprobaciones superadas.
- HF12: 29.331; HF14: 9.653; HF15: 41.628; retorno 39.1-HF2: 11.035; N2.P1: 19. Todos superados.
- Arquitectura: 1.507 archivos TS de producción; superada.
- Tipado estricto aislado del adaptador y transpilación de los cinco archivos TS modificados/creados, sin errores.
- Chromium: seis comprobaciones aisladas con CSS real y una maqueta de ambos paneles, a 1440×900, 768×1024 y 390×844: cabecera inmóvil y fuera del área desplazable; último control accesible; sin superposición de rectángulos cabecera/contenido. No constituye una prueba del componente Angular real ni de WebGL.

Pendiente: Angular/Vitest, cobertura, Worker typecheck, E2E typecheck, build y Playwright del proyecto completo (dependencias ausentes en el entorno), comprobación visual en GENESIS real y rendimiento. No se afirma que estas pruebas estén superadas.

Instalar el ZIP desde la raíz de genesis-web, sobre HF3. No se incluyen cambios en package.json ni scripts PowerShell.
