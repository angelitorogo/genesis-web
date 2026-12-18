# GENESIS CRYOSURF.1-HF1 — Reconciliación criogénica de rocas, bloques y elementos superficiales bajo estrellas frías

## Alcance
- Extensión de la óptica CRYOSURF.1 a materiales sólidos sin mapa UV.
- Aplicación a rocas instanciadas COLSURF.6I en superficies rocosas heladas.
- Conservación de la iluminación astronómica existente: no se altera el cálculo de eclipses, horizonte ni visibilidad parcial; solo se reconcilia la respuesta cromática del material.

## Cambios principales
1. **Nuevo modo sólido de CRYOSURF.1**
   - `patchCryosurf1SolidFragment()` y `bindCryosurf1SolidMaterial()`.
   - Misma neutralización óptica que el suelo helado, pero sin depender de `vMapUv` ni de una máscara orbital.
2. **Rocas locales COLSURF.6I**
   - En mundos criogénicos (`surfaceStyle` helado / `iceCoverage01` alto / `localGeographyClassCOLSURF6 === 'ICE'` y temperatura muy baja), las rocas reciben:
     - base color más frío,
     - menor metalicidad,
     - mayor rugosidad,
     - neutralización del tinte estelar cálido heredado.
3. **Paridad visual**
   - El suelo puede seguir recibiendo iluminación cálida de una enana marrón, pero las rocas ya no adquieren una apariencia desértica o rojiza impropia.

## No regresión
- No se toca STARVIS, eclipses ni visibilidad parcial del disco estelar.
- No se modifica VOLSURF ni la emisión volcánica.
- No se altera la geometría, distribución o soporte físico de COLSURF.6I.

## Validación añadida
- Pruebas unitarias de inyección shader para materiales sólidos.
- Prueba de integración ligera sobre el parche nativo, verificando que las rocas heladas usen la nueva ruta criogénica.
