# GENESIS 40.2 — Autoridad geométrica del cielo local

Base: FASE40-BASE, incrementales 40.1, HF1–HF5R5, HF6 ZIP CORREGIDO y HF6-HF1, en ese orden. Se contrastaron los 4.037 archivos de la base reconstruida con los contenidos de los ZIP. No aplicar el HF6 original con carpeta contenedora.

## Auditoría y cobertura

| Área | Decisión y cobertura de esta entrega |
|---|---|
| Motor orbital científico | Reutilizar SystemOrbitalMotionEngine, sin modificar órbitas ni períodos. |
| Marco geográfico | Núcleo puro compartido con SkyModel 40.1: ejes tangentes, norte/este, elevación, azimut singular no definido, observador sobre esfera de referencia. |
| Observador | Usar ojo libre o aéreo medido sobre terreno existente; actualización antes de proyectar cielo. Caché local por sitio, malla, contexto y posición. Si no se conoce el terreno bajo la cámara, conservar ancla; altura no resuelta. |
| Altitud | Altura estimada sobre superficie; no identificar la cota del relieve reconstruido con altitud física absoluta. |
| Planetas | Proyección HF14 reutilizada: geometría relativa, distancia, paralaje, diámetro; conservar orientación reconstruida existente. |
| Estrellas y compactos | Muestras orbitales cuando el marco está anclado, datos no resueltos cuando no existe referencia suficiente. No crear fuentes luminosas. El cielo estelar visual histórico se mantiene; 40.3 resolverá su evolución dinámica. |
| Lunas y anfitrión | Usar observador común y geometría relativa; conservar orientación orbital, magnificación y separación física/óptica HF6. |
| Anillos | Conservar RINGVIS/HOSTVIS y sus planos; exponer envolvente física de anillos naturales disponibles, no presentar esa envolvente como diámetro del disco ni como perfil exacto de anillo. Infraestructura artificial sin nueva geometría científica. |
| Horizonte | Reutilizar HF16; distinguir tangente, depresión estimada y perfil reconstruido, disco físico y óptico. No modificar recortes ni sombreadores. |
| Sombras | Contrato de dirección tangencial e incidencia por fuente, ganancia relativa y transmisiones existentes; no añadir mapas de sombra ni sustituir iluminación multiestelar. Pendiente certificar visualmente sombras por objeto e inclinación. |
| Planetshine | Conservar HF5R5 y sus presupuestos de intensidad, color y visibilidad proyectada; auditores de regresión. |
| Reloj | Conservar cadencias y controles, misma muestra local antes de proyectar. Sincronización global 40.7. |
| Panel | Reutilizar panel opcional 40.1; detalles plegables en español, magnitudes físicas/ópticas y limitaciones, sin horarios artificiales. |
| Fichas y escena 3D | Núcleo reutilizable; visor superficial compartido integrado. No cambiar SystemScene ni imponer escalados comunes. La integración completa entre consumidores independientes queda pendiente de certificación. |
| Persistencia | Sin cambios en generadores, VIDA, CT-0, IndexedDB, NAMEGEN o ARCHFAST. |

## Validación efectuada

Auditor 40.2: 11.006 comprobaciones numéricas, integración de proyección HF14, motor orbital, HF16, SkyModel 40.1 y método de observador del visor mediante dobles mínimos. No sustituye una ejecución Angular/WebGL.

Auditores aprobados: SkyModel 40.1 (53.545), HF6 (96.120), HF5R5 (18.470), HF5R4 (35.265), HF5R3 (67.070), HF5R2 (191.439), HF5R1 (12.059), HF5 (281.984), HF11R5 (399.524), HF12 (29.331), HF14 (9.653), HF15 (41.628), HF16 (3.189), HF11R3 (47.004), RINGVIS (8.842), retorno superficial (11.035), arquitectura (1.516 archivos TS). Tipado estricto aislado del núcleo y adaptadores puros aprobado.

Incidencia histórica: el auditor HF8 falla en «Cancelación ratón y teclado», porque espera dos llamadas y la base HF6-HF1 ya contiene tres. Se conserva la aserción; no se altera navegación para satisfacerla. No se contabiliza como superado.

Pendiente: Angular/Vitest, compilación integral, cobertura, Workers, E2E, WebGL, paridad visual y rendimiento real. El entorno no tiene instaladas las dependencias del proyecto. No se certifica el cierre de 40.2 todavía.

## Matriz de comprobación visual en GENESIS

- Etuvezisiat I IV: lunas interiores, limbo, anillos y tránsitos. Conservar HF6.
- Anfitriones rojizos/azules: fase iluminada sobre y bajo horizonte; giro de cámara, avance/retroceso. Conservar HF5R5.
- Planetas en sistemas simples, binarios y triples: comprobar direcciones, día/noche, sombras y panel, sin alterar cadencias.
- Lunas sincronizadas y no sincronizadas, atmósfera densa y sin atmósfera, sistemas compactos: no generar fuentes ficticias.
- Superficies naturales y coloniales: caminar, desplazamiento lateral, vuelo, cambio de región/LOD y vista aérea/360°; comprobar que el panel no confunde altura de vuelo con cota absoluta.
- Dos visores simultáneos: independencia de observador y reloj.
- Panel cerrado/abierto: medir tiempo de carga y fluidez en escritorio 1440×900, tablet 768×1024, móvil 390×844; sin objetivo de rendimiento certificado todavía.

## Alcance no adelantado

40.3: evolución dinámica completa del cielo multiestelar; 40.4: dispersión atmosférica; 40.5: libración; 40.7: reloj global; 40.10: brújula. Los datos no resueltos no se inventan. El presente parche entrega núcleo y reconciliación local; la aceptación integral depende de las comprobaciones pendientes.
