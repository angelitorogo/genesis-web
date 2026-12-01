# HF11 — integración astronómica lunar
Base: ZIP HF10 actualizado aportado por el usuario. Instalar desde raíz con Expand-Archive -LiteralPath ".\genesis-COLSURF-N2-HF11-paridad-lunar-INCREMENTAL.zip" -DestinationPath "." -Force.

Se abre el contexto celeste existente para la luna, se conecta su máscara nubosa y se proyecta el planeta anfitrión real con su atlas, anillos y materiales HF9. Se reutilizan los controles HF8 y las luces HF10. El giro sincronizado usa la dirección de giro compatible con la órbita de presentación. No se modifican los datos persistidos.

Alcance pendiente: se conserva la geometría local lunar anterior, no se migra el heightfield planetario a lunas irregulares. No se calcula la ocultación de estrellas por el planeta desde la superficie lunar ni la sombra de la luna sobre el planeta; la iluminación de fases del anfitrión es una aproximación. La rotación síncrona no incluye una solución completa de libración ni oblicuidad. Las capas atmosféricas/anillos del anfitrión necesitan comprobación gráfica. El período de 30 s depende de disponer de un período físico válido. Se conserva la cámara aprobada.

Validación: auditores N1/N2, auditores nubosos HF1/2/3/4R1, arquitectura y sintaxis TS. Angular/Vitest y WebGL pendientes (no hay node_modules). Ejecutar todos los tests orientados y batería general en el repositorio local.
