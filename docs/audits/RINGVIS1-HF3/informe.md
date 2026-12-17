# RINGVIS.1-HF3 — Contraluz natural en modo nocturno de la ficha

## Diagnóstico
La vinculación de luz independiente de anillos naturales descartaba las fuentes al activar `nightPreview`. La esfera y los anillos quedaban a oscuras. El modo nocturno es una inspección visual, no un cambio de efemérides.

## Cambio
La ficha continúa oscureciendo la esfera mediante su mecanismo actual. Solo el binding de anillos naturales conserva una fuente de inspección: la dominante de las fuentes válidas, con peso, color y geometría estelar conservados; si no existen fuentes válidas y la ficha admite luz de inspección, se utiliza la referencia blanca existente de peso 1. La posición aparente se alinea desde la cámara a través del centro del planeta en cada actualización de matrices. La dirección del shader y la fuente finita de eclipses R8 coinciden. El anfitrión y las lunas conservan sus oclusores. Al desactivar el modo nocturno se restauran las direcciones normales y todas las fuentes válidas. Las superficies reales y la escena científica no activan esta contraluz de inspección.

No cambia el renderizador de bandas de HF2, material de HF1, perfiles radiales, transparencia, geometría, infraestructuras artificiales, terreno, HOSTVIS ni datos científicos.

## Validación
- Auditor HF3: 9.724 comprobaciones CPU, 1.080 configuraciones de escala, posición y ángulo; eclipse R8 en lado próximo, lejano y lateral; casos inválidos.
- Auditor HF2: 222.236 comprobaciones.
- Auditor RINGVIS.1: 690.085 comprobaciones.
- Arquitectura: correcta (1.467 archivos TS de producción).
- TypeScript estricto del núcleo matemático y sintaxis de los tres archivos TS: correctos.
- Test de integración del binding Three.js añadido (giro, sombra, restauración y fallback), no ejecutado por ausencia de dependencias locales de Angular y Three.js.
- WebGL, build y batería Angular completa: pendientes. La intensidad percibida de la contraluz requiere comprobación visual.
