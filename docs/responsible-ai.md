# Decisiones de uso responsable

Estas decisiones corresponden a la evidencia de la semana 2 y están implementadas en la interfaz y en el servidor.

## Uso por varios usuarios

- La aplicación no guarda conversaciones ni credenciales en el repositorio.
- Cada navegador mantiene su conversación en memoria y el endpoint recibe solo los últimos mensajes necesarios.
- El servidor limita el tamaño y el número de mensajes enviados al proveedor.
- Los botones de ayuda y asesoría ofrecen una salida humana cuando la respuesta automática no basta.

## Aviso de que se usa IA

- El pie de página comunica: “Nexus AI puede cometer errores. Verifica la información importante”.
- El estado del encabezado identifica al proveedor y el modelo cuando OpenRouter está configurado.
- La ventana “Acerca de Nexus AI” explica que es un asistente generado por IA.

## Evitar datos inventados como hechos

- El prompt del servidor obliga a reconocer incertidumbre, no inventar precios, políticas, enlaces o resultados y derivar a un asesor.
- Se entrega una base de conocimiento explícita y acotada; el modelo debe distinguirla de una suposición.
- La respuesta muestra una fuente/proveedor visible.
- Las consultas de alto impacto se informan de forma general y se derivan a una persona.
- El endpoint usa temperatura baja para favorecer respuestas consistentes.
