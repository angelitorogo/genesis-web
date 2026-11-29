# Auditoría GENESIS STARVIS.2R4

## Diagnóstico verificable

- Los cuerpos con `giantAtmosphere` utilizan `MeshStandardMaterial` para bandas y para la cubierta superior de nubes, ambos con la inyección de luz cromática de STARVIS.2R3. La intensidad de mezcla previa era 0,55 para ambos y la atmósfera gigante poseía un tinte independiente de 0,35: aumento explícito únicamente para esos canales.
- La fotosfera de STARVIS.2R3 mezclaba `uBaseColor * 0.58` en su limbo y mantenía el extremo transparente escribiendo profundidad: podía producir un borde oscuro. La nueva mezcla conserva la tonalidad de la fotosfera y no escribe en el búfer de profundidad.
- La velocidad visual compacta depende ahora del período `visualRotationSeconds` del modelo real usado en el laboratorio; la familia determina vueltas/segundo, no una simple aceleración de simulación. No se cambia la geometría ni el shader original.
- Las órbitas compactas de R3 ampliaban corrientes elípticas sucesivas de forma superlineal. R4 da más separación a las órbitas interiores con un crecimiento aditivo, conservando la coherencia entre la trayectoria dibujada y el muestreo animado.

## Verificaciones locales

- Auditor STARVIS.2R4: 31/31 (contratos puros ejecutados, integraciones y sintaxis TypeScript).
- Auditor STARVIS.2R3: 44/44 (ajustada la aserción estática de depthWrite).
- Auditor STARVIS.2R2: 56/56 (ajustada referencia al nuevo reloj).
- Auditor STARVIS.2R1: 68/68 (acepta el reloj R4), STARVIS.2: 39/39 (acepta los mínimos ópticos R4), STARVIS.1: 23/23.
- Tipado estricto aislado del contrato R4: correcto.
- Angular/Vitest/E2E, build completo y WebGL2 **no ejecutados**: dependencias no disponibles. Verificación de arquitectura de la copia falla por ausencia de la carpeta `observation`; repetir en repositorio original.

## Precaución

Los cambios son exclusivamente de material y coordenadas de presentación; no hay escrituras de datos ni modificaciones de semilla/estado científico. Los sistemas con grandes cantidades de lunas requieren revisión visual local. No dar por cerrada la mejora sin comprobar las capturas con la GPU real.
