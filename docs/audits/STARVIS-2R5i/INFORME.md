# Auditoría GENESIS STARVIS.2R5i

## Diagnóstico

La reducción de la geometría de profundidad aplicada en R5h no resolvía el problema, porque la fotosfera visible continuaba interpolando el alfa hasta cero en el limbo. En estrellas muy luminosas, esa mezcla con el fondo oscuro se percibe como un anillo gris o negro.

## Cambio de contrato

| Propiedad | R5h | R5i |
|---|---:|---:|
| Opacidad mínima en el limbo | 0,000 | 0,985 |
| Radio de profundidad relativo | 0,988 | 1,000 |
| Escritura de color del oclusor | false | false |
| Escritura de profundidad del oclusor | true | true |
| Halo y destellos aditivos | existentes | conservados |

## Verificaciones locales

- Nuevo auditor R5i: 9/9 superadas.
- Auditor de oclusión R5g: 11/11 superadas.
- Auditor STARVIS.2R4: 31/31 superadas.
- Auditor STARVIS.2R3: 44/44 superadas.
- Parseo TypeScript de los 3 archivos modificados mediante transpileModule: sin errores de sintaxis.

## Pendiente

- `npx ng test`, builds y E2E en el proyecto con dependencias instaladas.
- Validación real de Vaesion en navegador WebGL2.

**Esta auditoría comprueba el código y los contratos, no garantiza por sí sola la ausencia visual del borde oscuro en todos los controladores GPU.**
