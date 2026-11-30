# Informe COLSURF.6J-HF1

## Diagnóstico

- **Falso negativo geográfico:** COLSURF.6J tomaba muestras en radios de hasta 0,20 radianes aproximadamente y podía dejar fuera una nubosidad próxima a la colonia en el atlas planetario.
- **Falso negativo visual:** aun cuando se creaban sprites, no se garantizaba que estuvieran dentro del cielo observable con el encuadre aprobado.

## Solución

1. Muestreo regional de anillos de 0,045 a 0,72 radianes, con clasificación por cobertura y distancia a la nube significativa más cercana.
2. Mapa de nubes orbital transformado a coordenadas de la colonia, utilizando el giro del overlay y muestreo bilineal con `flipY`.
3. Tres grados de aparición: cobertura sobre la colonia, proximidad inmediata, banco regional cercano. Ausencia cuando las nubes están lejos.
4. Representación en el área superior/horizonte del encuadre real a la entrada, manteniendo los sprites anclados espacialmente tras esa primera colocación.
5. Transparencia suave y profundidad correcta sin escribir al Z-buffer.
6. Sin modificación de cámara ni terreno.

## Auditorías

- `auditar-genesis-colsurf-6j-hf1.spec.cjs`: clasificación geográfica con ejecución real del módulo TypeScript en un pequeño sustituto vectorial de Three.js, más contratos y parsing TypeScript.
- `colsurf6j-hf1-cloud-visibility.spec.ts`: casos de cobertura local, nube próxima, nube lejana, exclusión de luna/vacío y visibilidad inicial de sprites dentro de la proyección.
- Auditor 6R1 actualizado para verificar el contrato moderno de nubosidad sin inferencias por presión, manteniendo sus comprobaciones.

## Límites conocidos

- No se puede probar aquí el renderer WebGL sin dependencias instaladas. La apariencia de las nubes aún debe verificarse visualmente.
- La ubicación precisa 3D de la nube sigue siendo reconstrucción local para asegurar visibilidad en el ángulo permitido, no localización meteorológica volumétrica exacta.
