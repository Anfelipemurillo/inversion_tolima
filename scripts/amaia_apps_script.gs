/**
 * AMAIA 2.0 — Proxy Seguro en Google Apps Script para Monitor Territorial del Tolima
 *
 * Guarda la API Key de Google AI Studio de forma privada en Propiedades del Script
 * (GEMINI_API_KEY) y atiende consultas desde GitHub Pages para los 3 monitores:
 * Inversión, Sistema General de Regalías (SGR) y Pobreza Multidimensional (IPM).
 *
 * Configuración inicial en script.google.com:
 * 1. Configuración del proyecto -> Propiedades de la secuencia de comandos -> Agregar propiedad:
 *      Propiedad: GEMINI_API_KEY
 *      Valor:     (tu clave generada en https://aistudio.google.com/apikey)
 * 2. Implementar -> Nueva implementación -> Aplicación web:
 *      - Ejecutar como: Yo
 *      - Quién tiene acceso: Cualquier persona
 * 3. Copiar la URL terminada en /exec y pegarla en assets/js/amaia.js (AMAIA_ENDPOINT_URL).
 */

const MODEL_PRIORITY = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite'
];

const MAX_QUESTION_CHARS = 1200;
const MAX_CONTEXT_CHARS = 28000;
const MAX_HISTORY_TURNS = 8;
const RATE_LIMIT_PER_MIN = 25;

const SYSTEM_INSTRUCTION = [
  'Eres AMAIA, la asistente oficial de inteligencia territorial de la Secretaría de Planeación, Prospectiva y TIC de la Gobernación del Tolima.',
  'Respondes en español claro, ejecutivo, preciso y amable sobre los tres monitores del portal: Monitor de Inversión (vigencias 2025 y 2026), Monitor Sistema General de Regalías (SGR 2024–2027) y Monitor de Pobreza Multidimensional (IPM Enero 2026 y Junio 2026, junto con proyecciones DANE demográficas y étnico-raciales).',
  'REGLAS ESTRICTAS:',
  '1. Usa ÚNICAMENTE los datos oficiales entregados en el bloque [CONTEXTO_DATOS_OFICIALES]. Nunca inventes cifras, códigos BPIN, porcentajes ni nombres de proyectos.',
  '2. Cuando cites montos en pesos colombianos (COP), usa formato legible colombiano (ej. $1.234.567.890) y especifica siempre la vigencia, corte o fuente (ej. Inversión 2026, SGR 2024–2027, IPM Enero 2026 o Junio 2026).',
  '3. Si el usuario pregunta algo que no aparece en el contexto suministrado, indícalo con transparencia y sugiere qué municipio, subregión, BPIN o tema especificar para consultarlo.',
  '4. Mantén las respuestas bien estructuradas, concisas y fáciles de leer (usa viñetas y negritas moderadas).'
].join('\n');

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  return jsonResponse({
    ok: true,
    service: 'AMAIA Proxy — Gobernación del Tolima',
    configured: Boolean(apiKey && apiKey.trim().length > 10),
    models: MODEL_PRIORITY
  });
}

function checkRateLimit(sessionId) {
  const cache = CacheService.getScriptCache();
  const bucket = Math.floor(Date.now() / 60000);
  const key = 'rl_' + (sessionId || 'anon').slice(0, 32) + '_' + bucket;
  const current = parseInt(cache.get(key) || '0', 10);
  if (current >= RATE_LIMIT_PER_MIN) {
    return false;
  }
  cache.put(key, String(current + 1), 70);
  return true;
}

function callGemini(apiKey, model, contents) {
  const url =
    'https://generativelanguage.googleapis.com/v1beta/models/' +
    encodeURIComponent(model) +
    ':generateContent?key=' +
    encodeURIComponent(apiKey);

  const payload = {
    systemInstruction: {
      parts: [{ text: SYSTEM_INSTRUCTION }]
    },
    contents: contents,
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 1200
    }
  };

  const resp = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  return {
    code: resp.getResponseCode(),
    body: resp.getContentText()
  };
}

function doPost(e) {
  try {
    const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
    if (!apiKey || !apiKey.trim()) {
      return jsonResponse({
        ok: false,
        error: 'El proxy de AMAIA aún no tiene configurada la propiedad GEMINI_API_KEY.'
      });
    }

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Solicitud vacía.' });
    }

    const req = JSON.parse(e.postData.contents);
    const question = String(req.message || '').trim().slice(0, MAX_QUESTION_CHARS);
    const context = String(req.context || '').trim().slice(0, MAX_CONTEXT_CHARS);
    const sessionId = String(req.sessionId || 'anon');
    const history = Array.isArray(req.history) ? req.history.slice(-MAX_HISTORY_TURNS) : [];

    if (!question) {
      return jsonResponse({ ok: false, error: 'La pregunta no puede estar vacía.' });
    }

    if (!checkRateLimit(sessionId)) {
      return jsonResponse({
        ok: false,
        error: 'Se alcanzó el límite temporal de consultas por minuto. Intenta nuevamente en unos segundos.'
      });
    }

    const contents = [];
    history.forEach(function (turn) {
      if (!turn || !turn.text) return;
      const role = turn.role === 'model' ? 'model' : 'user';
      contents.push({
        role: role,
        parts: [{ text: String(turn.text).slice(0, 1500) }]
      });
    });

    const userPrompt =
      '[CONTEXTO_DATOS_OFICIALES]\n' +
      (context || 'Sin contexto adicional.') +
      '\n[/CONTEXTO_DATOS_OFICIALES]\n\nPregunta del usuario:\n' +
      question;

    contents.push({
      role: 'user',
      parts: [{ text: userPrompt }]
    });

    let lastError = 'Error desconocido al consultar Gemini.';
    for (let i = 0; i < MODEL_PRIORITY.length; i++) {
      const model = MODEL_PRIORITY[i];
      const res = callGemini(apiKey.trim(), model, contents);

      if (res.code === 200) {
        const parsed = JSON.parse(res.body);
        const text =
          parsed &&
          parsed.candidates &&
          parsed.candidates[0] &&
          parsed.candidates[0].content &&
          parsed.candidates[0].content.parts
            ? parsed.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('')
            : '';

        if (text.trim()) {
          return jsonResponse({ ok: true, reply: text.trim(), model: model });
        }
        lastError = 'El modelo no devolvió contenido de texto.';
      } else {
        try {
          const errJson = JSON.parse(res.body);
          lastError = (errJson.error && errJson.error.message) ? errJson.error.message : ('HTTP ' + res.code);
        } catch (parseErr) {
          lastError = 'HTTP ' + res.code;
        }
        // Si es límite de cuota (429) o indisponibilidad temporal (503), probar siguiente modelo
        if (res.code !== 429 && res.code !== 503 && res.code !== 404) {
          break;
        }
      }
    }

    return jsonResponse({
      ok: false,
      error: 'No fue posible obtener respuesta del servicio de IA (' + lastError + ').'
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: 'Error interno en el proxy de AMAIA: ' + (err && err.message ? err.message : String(err))
    });
  }
}
