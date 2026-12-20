# GENESIS 40.1-HF2 — Simplificación del panel astronómico

Base: GENESIS 40.1-HF1 aplicado sobre FASE40-BASE. Cambio exclusivamente de presentación, adaptación de datos y pruebas. No se modifica SkyModel, el reloj, las efemérides, la persistencia ni los renderizadores.

## Contrato de presentación

- Estado del cielo local con aviso breve de geometría estimada.
- Distinguir «No resuelto» (faltan datos), «Sin ciclo simple determinado» (geometría compleja o periodicidad no determinada), «Sin ciclo finito» (solo si el modelo certifica estado estacionario) y una duración solar válida. No se afirma que un sistema binario sea necesariamente aperiódico.
- Mostrar duración de iluminación y oscuridad solo si ambas existen; en caso contrario, ofrecer una explicación común. Conservar barra de iluminación cuando el valor esté resuelto. Nunca sumar períodos de estrellas.
- Conservar rotación, período orbital (incluidos anfitriones lunares), coordenadas, altura y referencia cuando esté disponible. La clasificación de rotación procede del modelo existente.
- Mostrar por estrella elevación, estado, declinación y transmisión directa del visor; omitir la duración solar individual si no está determinada. Escala individual de elevación entre −90° y +90°, sin inventar azimut ni separación angular.
- «Luz directa» no equivale a visibilidad óptica ni irradiación; la aclaración está en «Sobre estos datos», cerrado inicialmente. La dominante corresponde al visor.
- Ritmo temporal ×n (avance/retroceso) o pausa. Sin horas locales convencionales.
- Estilos localizados y disposición adaptable, sin modificar el bucle de actualización del panel ni añadir consultas de datos.

## Validación ejecutada

- `node scripts/audit-sky-401.cjs`: 53.446 comprobaciones (26 adicionales respecto a 40.1).
- `node scripts/verify-architecture.mjs`: 1.506 archivos de producción.
- Tipado TypeScript estricto aislado del adaptador, correcto.
- HF12: 29.331; HF14: 9.653; HF15: 41.628; retorno 39.1-HF2: 11.035 comprobaciones correctas.
- Cuatro pruebas nuevas del adaptador y extensión de la prueba de integración existente, conservando el arreglo HF1. Pendiente ejecución Angular/Vitest y comprobación gráfica real: la base no incluye node_modules.

No se resuelven nuevas efemérides ni se cambian condiciones de iluminación, rotación, eclipses o períodos científicos. Las aproximaciones siguen pendientes de 40.2 y 40.3.
