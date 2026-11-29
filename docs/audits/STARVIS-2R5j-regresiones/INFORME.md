# GENESIS STARVIS.2R5j — Reconciliación de seis regresiones y diagnóstico de tránsito estelar

## Alcance
Se modifican exclusivamente pruebas cuyo supuesto ya no coincide con los contratos de producción actuales. **No se modifica el renderizador, la física ni la persistencia**.

## Fallos revisados

1. **VIDA.38 reptilianos**: el test monolítico de 24 modelos SDF agotaba 60 s. Se conserva el muestreo 24/24, generando/disponiendo cada modelo en 24 casos individuales con timeout independiente de 15 s. No se omite ningún ejemplar ni se rebaja el contrato de vestimenta.
2. **Multihost triple**: si `circumbinary.habitability` es `null`, `Validez radiativa` está correctamente ausente; el test ahora lo exige ausente. Si hay habitabilidad evaluada, sigue exigiendo etiqueta traducida.
3. **Archivo STARCAT**: el campo `Tipo compacto` es parte de la presentación canónica y se incorpora a los campos esperados.
4. **Archivo STARCAT migración**: `publish` exige `rows.length === section.count`. El fixture de migración escribía `count: 1` con cero filas. Se usan secciones legítimas vacías (`count: 0`) sin debilitar `publish`.
5. **Laboratorio A-H**: un planeta gigante puede ser visualmente mayor que la fotosfera de una enana blanca; la aserción absoluta `planet.radiusScene < smallestStarRadius` era falsa. Se verifica radio positivo finito y se conserva intacta la comprobación fuerte de despeje de periastro respecto a la envolvente óptica.
6. **Laboratorio lunar**: `presentationTimeScale` es un factor relativo al reloj general y puede ser superior a 1 si el reloj del sistema es lento. Se comprueba positividad y finitud, y se sustituye la antigua comprobación MOONCAD.1 (grupo de 90 segundos) por la paridad numérica con MOONCAD.3: semieje relativo, excentricidad y límites de velocidad tangencial.

## Figura geométrica oscura sobre estrellas

La imagen muestra una silueta angular localizada en el disco, compatible con un cuerpo menor o planeta opaco que cruza la línea de visión por delante de la fotosfera. En el código, `SystemScene.addMinorBody` todavía incluye una malla de reserva `THREE.IcosahedronGeometry(radiusScene, 1)` y varios renderizadores de núcleos cometarios/asteroides irregulares: son candidatos concretos a la silueta poligonal. No parece una variación suave del shader estelar, y la máscara de profundidad de STARVIS.2R5i declara `colorWrite: false`. **Esto es una hipótesis, no un diagnóstico confirmado sin escena reproducible**.

Prueba de aislamiento sin modificar datos:

1. En el mismo sistema y encuadre, desactiva temporalmente la representación de **asteroides** y **cometas** y observa si desaparece la figura.
2. Si persiste, alterna la visibilidad de **planetas**. Si desaparece, puede ser un tránsito frontal genuino o una escala/LOD erróneos de ese cuerpo.
3. Si persiste con las capas de cuerpos desactivadas, inspeccionaremos el prepaso estelar, el orden de renderización y el LOD, con una captura de consola del objeto seleccionado.

No se suprimen tránsitos legítimos ni se introducen cambios experimentales en el renderizador para evitar esta posible figura.

## Validación

- Auditor estático específico: `node scripts/auditar-genesis-starvis2r5j.spec.cjs`.
- Pruebas orientadas Angular/Vitest y build: pendientes de ejecución en el repositorio del usuario.
- La reconstrucción de fuentes usada para el parche es una composición de la última copia disponible y los ZIPs incrementales hasta VISCIV6n-STARVIS-R1; puede diferir de cambios locales no compartidos.
