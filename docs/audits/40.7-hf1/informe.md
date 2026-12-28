# GENESIS 40.7-HF1 — Reconciliación de saltos con la geometría astronómica local

Base: 40.7 aprobada en tests por el usuario, con incidencia visual al seleccionar acontecimientos en una superficie lunar. Las capturas muestran el rechazo «orientación o rotación física insuficientes» y el éxito de las ápsides.

## Diagnóstico
El adaptador rechazaba todos los acontecimientos no estacionales y no apsidales si faltaba inclinación axial, sentido físico de rotación o resolución de giro. El snapshot de producción `MOON_21_4` tiene expresamente `axialTiltDegrees: null` e `isRetrograde: null`, incluso con un período de rotación disponible. El renderizador, en cambio, ya representa esa geometría con el pivote axial y `visualSkySpin407`; no debe exigirse una certificación científica adicional para navegar por la reconstrucción visual. La auditoría inicial usaba lunas con los campos completos. Periapsis y apoapsis salían antes de esa condición. Además, el primer contacto de eclipse no produce todavía solapamiento visible.

## Corrección
- El adaptador usa la orientación visual ya existente y admite metadatos lunares desconocidos, indicando explícitamente la reconstrucción. No se inventan ni persisten propiedades científicas. Si la rotación no está disponible, se puede buscar el movimiento orbital que efectivamente representa la escena; no se asigna un período ficticio.
- Se calculan períodos de búsqueda relevantes por acontecimiento, cancelando contribuciones baricéntricas comunes; fases y declinación no dependen de la cadencia diaria. Se amplía el límite de exploración a 8192 pasos, solo bajo demanda. No se toca el bucle de renderizado.
- Fases: máximo/mínimo/cuarto geométrico desde el centro del cuerpo observador (evita falsos extremos por pequeñas oscilaciones topocéntricas diarias). Puede diferir de la fase local por paralaje y no garantiza visibilidad sobre horizonte.
- Estaciones: preserva la autoridad 40.6 de una órbita planetaria simple; en lunas y referencias complejas permite buscar el cruce o extremo de declinación aparente de la estrella seleccionada en la geometría reconstruida. No se certifican estaciones físicas ni se inventan extremos en señales planas.
- Eclipse: tras localizar el contacto de entrada, refina un instante interior de solapamiento visible en lugar de pausar en el primer contacto matemático. No certifica el máximo fotométrico ni incorpora el relieve, anillos o tránsitos planetarios.
- Mensajes identifican el acontecimiento resuelto. Si no se encuentra, conserva el reloj, como 40.7. No se modifican velocidades, autoridad del reloj, controles, renderizador, CT-0, IndexedDB, terrenos, biomas, colonias ni generación.

## Pruebas
`node scripts/audit-sky-407.cjs`: 32636 comprobaciones CPU superadas; 64 controles específicos HF1, incluyendo campos lunares nulos, cruces de horizonte en ambos sentidos, extremos reales, fases, anfitrión, declinación plana/no plana, pausa y solapamiento interior de eclipse. Las comprobaciones de postcondición evalúan de nuevo la geometría del proyector orbital en el instante obtenido. Nuevo `sky-events-surface-407-hf1.spec.ts` para Vitest.

La búsqueda sigue siendo acotada; un evento puede no existir en el lugar observado (iluminación permanente, anfitrión siempre visible/oculto, órbita circular, falta de contraste estacional) o quedar fuera del intervalo. El horizonte es geométrico, no el relieve local. La compilación global de Angular/Vitest/Playwright y la validación visual requieren las dependencias de la instalación del usuario. No se certifica el rendimiento WebGL desde este entorno.
