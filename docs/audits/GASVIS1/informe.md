# GENESIS GASVIS.1 — Diversificación morfológica y cromática de atmósferas no rocosas

## Alcance

Se ha reforzado la representación de gigantes gaseosos, gigantes helados y mini-neptunos sin introducir un salto brusco de coste:

- atlas canónico elevado de **256x128** a **320x160**;
- familias morfológicas deterministas por semilla y régimen;
- paletas más variadas por régimen con acoplamiento color+morfología;
- aumento de detalle útil de escala media;
- soporte mantenido para refinado multirresolución.

## Cambios funcionales

### 1. Familias morfológicas

Cada planeta no rocoso cae de forma determinista en una familia visual distinta.

- **Gas giants**: joviano intenso, saturniano suave, bicolor estratificado, monocromático veteado, tormentoso, celular nuboso, gradiente cálido, bandas anchas, velo blanquecino.
- **Ice giants**: neptuniano liso, uraniano suave, bicolor helado, tormenta oscura, veladura helada, bandas tenues.
- **Mini-neptunes**: mini liso, mini bicolor, mini nuboso, mini bandeado, mini tormentoso, mini monocromático.

### 2. Morfología visual

Se mezclan varias capas:

- bandas latitudinales amplias y finas,
- gradientes hemisféricos,
- condensados filamentosos,
- nubosidad celular,
- remolinos/eddies,
- tormentas gaussianas con espiral,
- y velo superior compatible con la lógica previa.

### 3. Diversidad cromática

Se amplían las paletas para permitir combinaciones más ricas:

- azules, turquesas y cianes,
- verdes y amarillo-verdosos,
- ocres, marrones y dorados,
- grises cálidos,
- rosados y rojizos,
- violetas y púrpuras.

La paleta sigue siendo estable por semilla y compatible con el régimen físico.

## Restricciones preservadas

- determinismo por semilla;
- continuidad longitudinal del atlas;
- compatibilidad con refinado multirresolución;
- sin tocar anillos, iluminación, navegación ni lógica orbital.

## Ficheros modificados

- `src/app/presentation/system/system-scene-giant-atmosphere-texture.ts`
- `src/app/presentation/system/system-scene-giant-atmosphere-texture-gasvis1.spec.ts`
- `scripts/audit-gasvis1.mjs`

## Validación prevista

Añadir a la batería habitual:

```powershell
npx ng test --watch=false --include="src/**/system-scene-giant-atmosphere-texture-gasvis1.spec.ts"
node .\scripts\audit-gasvis1.mjs
```

Además del bloque general ya acordado por el proyecto.
