# 41.1 — Reconciliación de la proyección circumbinaria

Base: 41.0 / 40.14-HF1. Snapshot CT-0; sin evolución ni regeneración.

Brecha confirmada: el adaptador P-type omitía el entorno atmosférico, el perfil de envoltura gigante y la información ambiental que el generador ya había materializado. La representación especial recibía un perfil lunar nulo. Se reutilizan las proyecciones de la escena ordinaria (incluida la identidad procedural de sus anillos visuales), los datos de nieve/hielo y magnetosfera y la separación visual lunar STARVIS existente. Las reconstrucciones de anillos siguen sin ser inventarios físicos confirmados. Al reconciliar su identidad/profil lunar, la presencia y apariencia del proxy de anillos P-type puede variar respecto al antiguo adaptador. No se modifican los generadores, semiejes científicos, períodos, excentricidades ni identificadores públicos.

Verificación aislada: tres casos V3 con la semilla 7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5, 36 planetas, 95 lunas relevantes y 10 planetas P-type; 352 aserciones del nuevo spec ejecutadas con Node/TypeScript y un adaptador local de SHA-256 (no incluido). Arquitectura: 1549 archivos de producción. TypeScript 5.8.3 no emitió diagnósticos directos en los dos módulos modificados, pero la comprobación global queda bloqueada por dependencias ausentes (Angular, Dexie, etc.). No equivale a Vitest ni build de Angular. Pendientes: pruebas Angular y validación visual real, además de auditoría transversal de las demás arquitecturas extremas.

Casos Elixisis: Riakis AB-5, AB-6, AB-7 y AB-6 I (sector 42949672974, objeto 0), Baetia AB-2 (sector -30064771048, objeto 0), Zatis AB-1 (sector -30064771061, objeto 0). Control S-type: Riakis B-5.
