const DEFAULT_MODEL = 'openai/gpt-4o-mini';

const KNOWLEDGE_BASE = `
NEXUS AI es una demostración de asistente empresarial. Su catálogo incluye:
- Servicios tecnológicos: desarrollo, integración y soporte de soluciones digitales.
- Consultoría empresarial: estrategia y mejora de procesos.
- Atención personalizada: acompañamiento de un asesor.
- Seguridad de la información: auditorías y buenas prácticas.
- Analítica de datos: tableros e indicadores.
- Capacitación: formación para equipos.
Horario: el asistente está disponible 24/7; los asesores humanos atienden de lunes a viernes,
de 8:00 a. m. a 6:00 p. m.
`;

function json(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function cleanMessages(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter((message) => message && ['user', 'assistant'].includes(message.role))
    .map((message) => ({
      role: message.role,
      content: String(message.content || '').slice(0, 4000),
    }))
    .slice(-12);
}

module.exports = async function handler(req, res) {
  const model = process.env.OPENROUTER_MODEL || DEFAULT_MODEL;

  if (req.method === 'GET') {
    return json(res, 200, {
      configured: Boolean(process.env.OPENROUTER_API_KEY),
      model,
      provider: 'OpenRouter',
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return json(res, 405, { error: 'Método no permitido.' });
  }

  if (!process.env.OPENROUTER_API_KEY) {
    return json(res, 503, {
      error: 'OpenRouter no está configurado en este despliegue.',
      code: 'MISSING_OPENROUTER_KEY',
      model,
    });
  }

  const messages = cleanMessages(req.body?.messages);
  if (!messages.length) return json(res, 400, { error: 'Debes enviar al menos un mensaje.' });

  const system = `Eres Nexus AI, un asistente empresarial responsable.
Responde siempre en español, con claridad y sin afirmar como hechos datos que no estén en la base de conocimiento o en el mensaje del usuario.
Si no sabes algo, dilo explícitamente y sugiere hablar con un asesor. No inventes precios, políticas, nombres, enlaces ni resultados.
Antes de enviar datos a otro servicio se deben minimizar los datos personales. Nunca solicites contraseñas, claves, números completos de tarjetas o documentos de identidad.
Si la consulta implica salud, educación, empleo, permanencia, dinero, decisiones públicas u otro asunto de alto impacto, informa de manera general y deriva la decisión a una persona.
Incluye al final una línea breve con 'Fuente: base de conocimiento de NEXUS AI + modelo OpenRouter' solo cuando la respuesta use la base de conocimiento.

BASE DE CONOCIMIENTO:
${KNOWLEDGE_BASE}`;

  try {
    const upstream = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.PUBLIC_APP_URL || 'https://nexus-ai.vercel.app',
        'X-Title': 'NEXUS AI - RIWI T2.2',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: system }, ...messages],
        temperature: 0.2,
        max_tokens: 500,
      }),
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      return json(res, upstream.status, {
        error: data.error?.message || 'OpenRouter no pudo responder.',
        code: 'OPENROUTER_ERROR',
        model,
      });
    }

    return json(res, 200, {
      reply: data.choices?.[0]?.message?.content || 'No recibí una respuesta utilizable.',
      model,
      provider: 'OpenRouter',
      source: `OpenRouter · ${model}`,
    });
  } catch (error) {
    return json(res, 502, { error: 'No fue posible contactar a OpenRouter.', code: 'UPSTREAM_ERROR', model });
  }
}
