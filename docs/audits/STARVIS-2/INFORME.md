# Auditoría GENESIS STARVIS.2

**Objetivo:** una escena científica del sistema en español y con fotosferas volumétricas, brillo para todas las clases convencionales y modelos compactos originales del laboratorio.

## Archivos modificados
- `system-scene.ts`: `MeshBasicMaterial` plano sustituido por material de fotosfera en GLSL de gradación angular y microestructura estática. Mantiene `SphereGeometry` del pool LOD y sus materiales en `frameDisposables`. Sprites con opacidad mínima positiva; radio óptico ya limitado por STARVIS.1.
- `system-scene-star-visual-profile-starvis1.ts`: más halo y destello en clases débiles sin cambiar factor de tamaño físico/presentación de fotosfera.
- `system-scene-snapshot.ts`: tipo compacto calculado a partir de estado evolutivo cuando está definido; evita recrear un modelo esférico cuando corresponde el canónico compacto del laboratorio.
- `system-multihost-stellar-card.ts`: etiquetas públicas traducidas sin tocar modelos persistidos.
- `system-scene.html`: marcador de estado técnico y etiquetas en español.
- `system-scene-starvis2-contract.ts`: etiquetas evolutivas/circumbinarias y decisión compacta centralizadas.
- Pruebas STARVIS.1 y STARVIS.2 y regresiones de ficha / HUD.

## Precisión científica
Los efectos volumétricos y halo no representan magnitudes medidas; se mantienen `sourceLuminositySolar`, `sourceRadiusSolar`, `sourceEffectiveTemperatureKelvin`, geometría orbital y estados de descubrimiento. Los tipos de púlsares/magnetares ya especializados siguen su ruta propia, sin inferirse nuevas subclases en un remanente genérico.

## Resultados ejecutados
- Auditor Node STARVIS.2: **39/39 PASS** (comprobaciones estructurales y evaluación real del contrato de etiquetas/compactos mediante TS transpiled).
- `node scripts/verify-architecture.mjs`: **PASS** (6 capas; 1.298 archivos TypeScript productivos).
- Parsing TS modificado: **PASS**.
- Angular/Three.js/WebGL/Playwright/build: **NO CERTIFICADOS**. Sin instalación de dependencias en la copia de trabajo; deben validarse en proyecto original.

## Riesgos pendientes
1. Comprobar render real en GPU WebGL2, especialmente color y gradiente en el shader.
2. Confirmar que el brillo de enanas marrones es tenue y que el halo de enanas blancas no oculta su tamaño.
3. Verificar limitación orbital en binarias/triples con órbitas interiores estrechas.
4. Confirmar paridad de objetos compactos y estabilidad de memoria/LOD tras navegar entre varios sistemas.
