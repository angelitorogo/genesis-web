# GENESIS 40.1-HF5R3 — Sincronización del planetshine con el horizonte local

Base: 40.1-HF5R2. Parche incremental, sin cambios de persistencia.

## Hallazgos y cambio

- El horizonte de la iluminación local en modo aéreo utilizaba el observador fijo del enclave, mientras la proyección del anfitrión se dibujaba desde la cámara aérea. En modo libre ya se usaba el ojo local. El planetshine utiliza ahora, también en modo aéreo, el perfil HF16 del ojo local de la pose real. Se reutiliza el índice BVH ya existente; los otros consumidores del horizonte conservan su contrato.
- La fracción física de HF5R2 no imponía un límite de cobertura de la envolvente sólida proyectada. HF5R3 calcula ambas con el mismo perfil del ojo y toma su mínimo (no vuelve a multiplicar la atenuación). Se usa el radio sólido inscrito de la proyección que ya se resuelve en el visor; no incluye anillos ni halos. En el visor antiguo con recorte plano se respeta además ese plano. Sin proyección válida no se aplica el refuerzo. El cálculo no depende del frustum ni de la dirección de la mirada.
- Se conserva el cálculo canónico de reflexión HF11R4/HF11R5, las ganancias de HF5, la fase y las transmisiones de eclipse de HF5R2, el color HF5R1, el tamaño, la orientación y la posición del anfitrión. La fracción efectiva se calcula antes de actualizar la luz direccional, hemisférica, terreno y nubes del mismo fotograma. No hay interpolación temporal ni histéresis añadida.
- El parche no crea irradiancia a partir del tamaño óptico magnificado. Si solo aparece un limbo magnificado físicamente oculto, no recibe una contribución adicional. No se promete coincidencia exacta de cada píxel o de ambos contactos cuando las geometrías física y óptica difieren; el radio inscrito es conservador para cuerpos achatados y el horizonte HF16 es una estimación angular del terreno canónico. La comprobación gráfica en la partida es necesaria. La ampliación óptica y los eclipses no se alteran para forzar esa coincidencia.
- Los perfiles HF16 se reutilizan y no se añaden mallas, luces, texturas, pases gráficos ni consultas a IndexedDB. El coste real del perfil del observador aéreo y la segunda consulta angular debe medirse en navegador.

## Validación realmente ejecutada

- `node scripts/audit-host-horizon-sync-hf5r3.cjs`: 67.070 comprobaciones numéricas y contratos de integración estática.
- `tsc --strict --skipLibCheck --noEmit --target ES2022 --module commonjs src/app/presentation/infrastructure/host-horizon-sync-hf5r3.ts`: correcto.
- Auditores HF5R2: 191.439; HF5: 281.984; HF5R1: 12.059; HF11R5: 399.524; HF12: 29.331; HF14: 9.653; HF15: 41.628; RINGVIS: 8.842; SkyModel: 53.545. Todos superados.
- Arquitectura: 1.511 archivos de producción. Correcto.
- Se añadieron cuatro casos Vitest de núcleo y un caso del visor compartido. Se actualizaron exclusivamente dos comprobaciones estáticas de los auditores previos que referenciaban la llamada de HF5R2 sustituida; no se modificaron sus comprobaciones numéricas.
- Angular/Vitest, build, Playwright, GLSL/WebGL y medición real de rendimiento no se ejecutaron por falta de dependencias locales del proyecto. No se ha reproducido la escena exacta de la partida.
