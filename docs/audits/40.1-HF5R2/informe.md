# GENESIS 40.1-HF5R2 — Continuidad del relleno reflejado local

Base: FASE40-BASE + 40.1 y HF1–HF5R1. No modifica persistencia, generadores, reloj, materiales de terreno, shaders ni paleta GASVIS. Las dos rutas de terreno conservan el mismo adaptador de HF5/HF5R1.

## Hallazgo

HF11R4/HF11R5 ya utilizaban una fracción continua del disco físico, pero la reflexión se evaluaba primero respecto al plano tangente de la colonia. Solo si ese resultado era positivo se consultaba el perfil del horizonte real para el refuerzo HF5; este multiplicaba otra vez por la pérdida de visibilidad. Una depresión del horizonte podía mostrar físicamente parte del disco sin permitir calcular el relleno, y el umbral inicial impedía recuperar esa contribución. La amplificación óptica del anfitrión no es una medida de su tamaño angular físico.

## Corrección

- `hostVisibleFractionHF5R2` obtiene cobertura del disco físico en el marco local, usando HF16 (perfil del observador, relieve) y HF14 (cuerpos más próximos con distancias físicas comparables). Sin perfil se conserva la aproximación de horizonte geométrico. No entra diámetro óptico ni orientación de cámara.
- `hostLocalReflectionHF5R2` aplica esa fracción al cálculo local de energía y a la curva de exposición. Se evita repetir la atenuación geométrica del disco dentro de la curva y al conectar HF5. En depresiones, la contribución rasante a pendientes es una aproximación visual acotada, no irradiancia calibrada.
- Cero fase iluminada, potencia estelar, albedo o cobertura física produce cero relleno. Se conserva la atenuación de eclipses por fuente de HF4/HF5R1, aplicada también si la referencia inicial era cero.
- Los discos completos sobre el plano tangente conservan exactamente HF11R5. Límites .16 del gain visual y .045 del shader HF5, coeficientes HF5 y cromática HF5R1 sin cambios. Algunos casos parcialmente visibles recuperan intensidad antes perdida; no se sube el presupuesto general.
- El estado de referencia HF11R4/HF11R5 permanece disponible con los campos físicos de referencia intactos. Se deriva un resultado local separado para las luces, el refuerzo HF5 y su cromática. No se modifican eclipses estelares, geometría, fases, reloj, ni las fuentes de iluminación artificial.

## Validación efectuada

- Auditor nuevo: 191.439 comprobaciones CPU y de integración estática.
- HF5: 281.984; HF5R1: 12.059; HF11R5: 399.524; HF14: 9.653; HF15: 41.628; HF12: 29.331; RINGVIS: 8.842; SkyModel: 53.545.
- Arquitectura: 1.510 archivos TS de producción. Tipado estricto aislado del núcleo y sus dependencias correcto.
- Cuatro pruebas Vitest nuevas del núcleo y una prueba de integración añadida al visor. Los dos auditores históricos de HF5/HF5R1 conservan sus aserciones numéricas y actualizan los contratos estáticos de conexión al cálculo local.

## Limitaciones

No se han ejecutado Angular/Vitest, build ni WebGL en este entorno (sin dependencias completas del proyecto). La escena del usuario no aporta radio angular físico, perfil del horizonte, fase ni albedo exactos; por tanto, no es posible certificar que las capturas correspondan a discos físicamente visibles. Si un disco solo aparece por su ampliación óptica, seguirá sin generar iluminación ficticia. La geometría física del observador sigue siendo la reconstrucción existente (reconciliación integral pendiente en 40.2/40.3). Verificar en GENESIS las cuatro escenas y una transición lenta con el reloj existente.
