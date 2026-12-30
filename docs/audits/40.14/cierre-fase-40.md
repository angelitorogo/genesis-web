# Cierre de fase 40: acta de certificación

**Estado: consolidación entregada; certificación integral pendiente.**

Las 21 auditorías CPU y la arquitectura han pasado sobre la base reconstruida de 40.13-HF5. No se han ejecutado Angular, Vitest ni Playwright en este entorno. El núcleo físico puro pasó la compilación estricta; no se ha completado el análisis semántico global. El shader de HF4 ha pasado un nuevo enlace aislado GLSL ES 3.00, no la integración con Three.js. No se ha medido el rendimiento real. Por tanto no procede declarar cerrada la fase 40 hasta que se completen las siguientes comprobaciones.

```powershell
node scripts/audit-skymodel-4014.cjs --integral
npm run test:architecture
npm run test:unit:coverage
npm run test:worker
npm run test:e2e:typecheck
npx ng build
npm run test:e2e
```

La ejecución completa es la excepción acordada para el cierre, no el protocolo habitual de hotfixes. La cobertura ejecuta las pruebas unitarias; no hace falta volver a lanzarlas todas con otro comando. Ejecutar también la matriz visual y el protocolo de recursos/rendimiento de este directorio.

| Bloque | Estado |
|---|---|
| Auditorías CPU y arquitectura | Superado en entorno de preparación |
| Unitarias y cobertura completas | Pendiente |
| Compilación y Workers | Pendiente |
| Playwright y shaders reales | Pendiente |
| Paridad visual multidispositivo | Pendiente |
| Memoria y rendimiento comparados | Pendiente |

No se modifica la generación ni el archivo científico y no se requiere reindexación. No hay scripts nuevos en package.json ni instaladores PowerShell.
