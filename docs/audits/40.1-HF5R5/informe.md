# GENESIS 40.1-HF5R5 — Reflexión coherente con la fase proyectada

Base: 40.1-HF5R4. Se corrige una discrepancia de presentación: la intersección de las máscaras física y óptica puede anular la reflexión de un limbo ampliado que el visor todavía muestra iluminado. No se convierte la magnificación en irradiancia científica.

## Contrato

- El visor nativo compartido (superficies naturales y coloniales) calcula la cobertura y la fase luminosa del disco que representa. Usa el perfil topográfico del observador, los ocultadores proyectados próximos y las direcciones de las fuentes ya atenuadas. Conserva el veto de ocultación física total por otro cuerpo.
- La referencia física HF11R4/HF11R5 sigue intacta. La exposición del disco proyectado usa el radio físico, albedo, potencia de las fuentes, curva HF5R2 y límite visual .16 como presupuesto; no usa su área ampliada como fuente de potencia. Se admite explícitamente relleno de **presentación** cuando el limbo ampliado es visible aunque el disco físico esté bajo el horizonte. No es irradiancia física.
- La fracción luminosa no se confunde con la cobertura geométrica; la zona oscura visible no aporta energía. Al ocultarse toda la zona luminosa, la contribución llega a cero. No depende del frustum, de la dirección de cámara ni de una memoria de fotogramas.
- Se preservan las ganancias HF5, la corrección cromática HF5R1, el tratamiento de eclipses existente y los contratos físicos de visores aislados sin terreno nativo. Las rutas de luces y relleno del terreno real reciben el mismo resultado del fotograma. No se añaden luces, texturas, persistencia ni pases gráficos.
- Se conserva la ganancia con el disco expuesto y una fase visible; se recupera exclusivamente exposición perdida en los casos parciales. La envolvente sólida sigue siendo la aproximación esférica inscrita del renderizador, no una medición de píxeles ni un modelo de dispersión atmosférica. El límite de cuadratura y el perfil topográfico son aproximaciones; la coincidencia visual exacta requiere validación WebGL. Se evita crear representaciones de ocultadores distantes: solo se consultan candidatos cercanos al disco y delante del anfitrión.

## Validación efectuada

- `audit-host-projected-reflection-hf5r5.cjs`: 18.470 comprobaciones CPU y de integración estática. Caso de limbo visible ampliado con irradiancia física cero, mitad oscura visible, contactos, relieve, fases, color por fuente, ocultadores, reversibilidad y límites de ganancias.
- HF5R4: 35.265; HF5R3: 67.070; HF5R2: 191.439; HF5R1: 12.059; HF5: 281.984; HF11R5: 399.524; HF14: 9.653; HF15: 41.628; SkyModel: 53.545. Auditores ejecutados y superados. Conservan sus comprobaciones históricas, que corresponden al contrato físico/legado.
- Arquitectura: 1.513 archivos de producción, superada. Tipado estricto aislado del nuevo núcleo y de las ganancias del terreno: superado. Transpilación TS de los cinco archivos afectados: superada en el auditor.
- Cinco casos Vitest del núcleo y un caso de integración con el visor nativo añadidos. No se han ejecutado Angular/Vitest, build o Playwright por falta de dependencias del proyecto; tampoco se ha certificado WebGL ni el rendimiento real. El ejemplo de regresión es sintético, no la partida del usuario.

## Instalación

Aplicar el incremental sobre HF5R4. Probar la misma posición y cuerpo, con el reloj pausado y después avanzando/retrocediendo a baja velocidad. Si aún falla, identificar el cuerpo y las coordenadas del observador para reproducir el caso real y comparar el estado del render con el cálculo CPU. No modificar la intensidad general ni regenerar el universo.
