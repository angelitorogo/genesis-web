# GENESIS 40.1-HF5R4 — Intersección de la fase iluminada del anfitrión con el horizonte

Base: FASE40 + 40.1 + HF1/HF2/HF3/HF4/HF5/HF5R1/HF5R2/HF5R3, aplicados por orden. Este ZIP es incremental sobre HF5R3.

## Diagnóstico

HF5R3 limitaba la exposición por la fracción de disco físico y proyectado sobre el horizonte. Sin embargo, HF5R2 calculaba la fase de Lambert de toda la cara observable y la combinaba con esa fracción geométrica. Ambas regiones pueden ser disjuntas: un semidisco visible oscuro y un semidisco iluminado oculto pueden dar un producto positivo. La corrección no consiste en cambiar el reloj ni retrasar/adelantar el horizonte.

## Corrección

- `host-lit-horizon-hf5r4.ts`: interseca el horizonte topográfico HF16 con el disco sólido físico/proyectado y calcula la potencia Lambert expuesta por cada fuente estelar. Utiliza intersección perspectiva rayo/esfera y normales de la superficie, cuadratura acotada (48 columnas y 12 nodos de Gauss-Legendre por intervalo), recorte de intervalos de elevación antes de integrar, y unión de oclusores físicos cercanos. Si el disco iluminado expuesto no aporta potencia, el factor es cero. El límite geométrico HF5R3 permanece: la magnificación óptica no crea potencia.
- `colsurf-n1-local-night.ts`: la pérdida adicional por fase oculta se aplica antes de publicar las dos luces originales, el refuerzo del material de terreno, cielo y nubes. Se aplica después de la curva de exposición para que una zona luminosa mínima no adquiera una ganancia desproporcionada. Se mantiene la ponderación espectral por fuente y la cromática HF5R1. No se toca la referencia diagnóstica canónica, las fases del renderizador, el reloj ni los eclipses de estrellas.
- Fast path: no se calcula la integración adicional cuando la contribución anterior es nula o la cobertura es completa. El resultado previo con disco completamente expuesto se conserva exactamente. La pérdida se limita a [0,1] y nunca aumenta la intensidad anterior. Sin memoria temporal, dirección de cámara ni nuevas consultas de persistencia.

## Pruebas

Nuevo auditor `scripts/audit-host-lit-horizon-hf5r4.cjs`: 35.265 comprobaciones CPU y de integración estática. Caso analítico: centro en el horizonte, fuente perpendicular desde abajo, semidisco visible oscuro. HF5R3 da potencia positiva y HF5R4 exactamente cero. Se prueban radios y proyecciones diferentes, fuentes múltiples, crestas y depresiones, fases, colores, ocultaciones y reversibilidad. Se incluyen cinco casos unitarios y un caso de integración del visor compartido (pendientes de ejecutar en Angular/Vitest).

Auditores ejecutados: HF5R3 67.070; HF5R2 191.439; HF5R1 12.059; HF5 281.984; HF11R5 399.524; HF12 29.331; HF14 9.653; HF15 41.628; RINGVIS 8.842; SkyModel 53.545. Arquitectura: 1.512 archivos de producción. Tipado estricto aislado del nuevo módulo superado; transpilación de los cuatro archivos TS incluida en el nuevo auditor.

## Limitaciones

El disco sólido se aproxima por la esfera inscrita ya utilizada en HF5R3; no se lee el framebuffer ni se resuelve radiometría por píxel del atlas, atmósfera o relieve del anfitrión. La integración angular es numérica y acotada, de modo que un limbo extremadamente fino puede quedar por debajo de su resolución. No se garantiza coincidencia exacta con todos los píxeles de la proyección óptica. Se mantiene el caso deliberado de limbo visible solo por magnificación sin potencia física. No se garantiza ausencia de regresiones de rendimiento antes de medir en el navegador.

No se han ejecutado Angular/Vitest, build ni Playwright: faltan las dependencias completas del proyecto en el entorno. Validar visualmente el caso del usuario en la misma ubicación y con el reloj en ambos sentidos, y comprobar que el terreno queda oscuro cuando solo se ve la región no iluminada. No se modifica la apariencia ni el tamaño del planeta anfitrión, el color HF5R1, el máximo de intensidad HF5, la iluminación artificial, VIDA, CT-0, NAMEGEN, ARCHFAST ni IndexedDB.
