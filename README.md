# NEXUS AI · Asistente empresarial

Asistente de conocimiento en español construido para el entregable T2.2 de IA de RIWI. Incluye la maqueta HTML/CSS de la semana 1, decisiones de IA responsable de la semana 2 y matriz de selección de proveedor de la semana 3.

## Qué incluye

- Interfaz navegable y responsive: chat, inicio, historial, preguntas frecuentes, servicios y centro de ayuda.
- Estados de conversación: bienvenida, carga, respuesta, error, fuente visible y salida a un asesor humano.
- Conexión segura con OpenRouter desde una función de servidor. La clave nunca llega al navegador.
- Modelo visible en el encabezado y en la fuente de cada respuesta.
- Minimización de datos personales antes de enviarlos al proveedor.
- Prompt de responsabilidad: no inventar información, reconocer incertidumbre y derivar decisiones de alto impacto a una persona.
- Evidencias documentales: [decisiones de uso responsable](docs/responsible-ai.md) y [matriz de proveedores](docs/provider-matrix.md).

## Ejecutar y publicar

La interfaz puede abrirse como HTML estático en modo demostración. Para activar la IA real, publica el repositorio en Vercel y configura estas variables en el panel del proyecto:

```text
OPENROUTER_API_KEY=tu_clave_configurada_en_Vercel
OPENROUTER_MODEL=openai/gpt-4o-mini
PUBLIC_APP_URL=https://tu-dominio.vercel.app
```

No pegues la clave en `index.html`, `js/app.js`, GitHub ni el ZIP. El archivo `.env.example` solo documenta los nombres de variables.

Después del despliegue, comprueba:

1. El encabezado muestra `OpenRouter conectado · <modelo>`.
2. Una pregunta recibe respuesta y muestra `Fuente: OpenRouter · <modelo>`.
3. Una pregunta desconocida recibe una respuesta honesta, sin datos inventados.
4. La página abre en una ventana privada sin pedir permisos.

## Entrega de RIWI

El ZIP debe contener el repositorio completo, excepto secretos y carpetas generadas. La entrega debe incluir:

1. Maquetado HTML: `index.html`, `css/styles.css` y `js/app.js`.
2. Resumen de funciones y decisiones: este README y `docs/responsible-ai.md`.
3. Conexión con OpenRouter: `api/chat.js`, visible solo cuando se configura `OPENROUTER_API_KEY` en el proveedor de despliegue.
4. Chatbot publicado: el enlace público del despliegue de Vercel.

## Matriz de evaluación aplicada

La decisión de usar OpenRouter está documentada y pondera calidad, costo, privacidad y latencia. Consulta `docs/provider-matrix.md` para la comparación y el plan de validación con cinco preguntas iguales.

## Seguridad

- No hay API keys, contraseñas ni tokens en el repositorio.
- El endpoint valida el método, limita mensajes y reduce el historial enviado.
- Los datos personales comunes se ocultan antes de enviarlos a OpenRouter.
- La respuesta visible siempre incluye una advertencia de verificación.
