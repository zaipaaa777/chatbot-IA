# Matriz de selección de proveedor

Escala: 1 = bajo/desfavorable, 5 = alto/favorable. Los pesos suman 1.

| Opción | Calidad (0.35) | Costo (0.20) | Privacidad (0.25) | Latencia (0.20) | Total | Decisión |
|---|---:|---:|---:|---:|---:|---|
| OpenRouter + modelo comercial | 4 | 4 | 3 | 4 | **3.75** | Elegida para el prototipo por variedad, integración simple y cambio de modelo |
| API directa de un proveedor | 4 | 3 | 3 | 4 | **3.55** | Alternativa si se necesita contrato o soporte directo |
| Modelo abierto autoalojado | 3 | 5 | 5 | 2 | **3.85** | Mejor privacidad, pero requiere infraestructura y operación |
| Modelo local | 2 | 5 | 5 | 2 | **3.55** | Útil para datos sensibles con hardware disponible |

## Por qué OpenRouter

Para esta entrega se prioriza calidad suficiente, costo controlado, latencia razonable y la posibilidad de cambiar de modelo sin reescribir la interfaz. La API se consume únicamente desde el endpoint del servidor; la clave nunca se expone en HTML, JavaScript del navegador, GitHub ni el ZIP.

## Cómo validar la elección

Probar las mismas cinco preguntas en cada opción y registrar calidad, costo, privacidad y latencia. La matriz es una decisión revisable: si cambia el peso de privacidad o se dispone de infraestructura propia, puede ganar el modelo abierto autoalojado.
