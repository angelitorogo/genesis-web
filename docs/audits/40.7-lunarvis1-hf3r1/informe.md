# GENESIS 40.7-LUNARVIS.1-HF3R1 — Restauración del motor superficial

HF3 utilizó por error `colsurf-n1-local-night.ts` de FASE40-BASE, anterior a 40.1–40.7 y LUNARVIS.1. Este paquete sustituye dicho archivo por el del ZIP LUNARVIS.1, con cuatro modificaciones ópticas acotadas: importación, cálculo de la óptica compartida, proyección del disco y suelo de halo canónico. Las interfaces y firmas de LUNARVIS.1 permanecen íntegras.

La reducción se aplica en el motor común de superficies planetarias y lunares, a fuentes dinámicas no compactas con geometría topocéntrica 403 resuelta, más allá de 2,5 veces la distancia de la fuente más próxima. Es progresiva; a 20 veces la distancia, el suelo de píxeles y el mínimo de halo son el 42 % de los anteriores (con suelo de 2,75 píxeles en el disco). El radio angular óptico converge hacia el físico si era menor. La proyección de Dyson mantiene su relación con el disco aparente; no cambia el modelo de la estructura. Los datos físicos, direcciones, pesos de irradiancia, algoritmos de eclipses físicos y escena científica no se modifican. Las fuentes sin geometría dinámica completa conservan el tratamiento previo. Los umbrales son criterios de presentación, no constantes astronómicas.

## Validación
- 6.778 comprobaciones CPU y de contratos HF3R1.
- Compilación TypeScript estricta del módulo óptico aislado.
- Auditorías 40.2, 40.3, 40.4 y HF1, 40.5, 40.6, 40.7, anillos 40.5-HF1/HF2, LUNARVIS.1 y óptica local HF2 superadas en reconstrucción parcial. La última revisión se verificó de nuevo con 40.3, LUNARVIS.1 y óptica local HF2.
- No se ejecutó el build Angular completo ni las pruebas Vitest/Playwright ni se validó WebGL en Xephus. Los contratos restaurados corresponden a los miembros y las firmas señalados en el registro de compilación.

Instalar sobre HF3 (no es necesario desinstalarlo). Conserva HF1 y HF2. No requiere reindexación.
