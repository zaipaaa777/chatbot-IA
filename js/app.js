/* ==========================================================
   NEXUS AI – Interfaz y conexión segura con OpenRouter
   ========================================================== */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const views = $$('[data-view]');
  const chatView = $('[data-view="chat"]');
  const composer = $('#composer');
  const conversation = $('#conversation');
  const welcome = $('#welcome');
  const input = $('#messageInput');
  const fileInput = $('#fileInput');
  const attachment = $('#attachment');
  const connectionStatus = $('#connectionStatus');
  const connectionLabel = $('#connectionLabel');
  let currentView = 'chat';
  let backend = { configured: false, model: 'openai/gpt-4o-mini' };
  let chatHistory = [];

  /* ---------- Utilidades ---------- */
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const now = () => new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
  const scrollDown = () => { chatView.scrollTop = chatView.scrollHeight; };
  const redactSensitiveData = (text) => text
    .replace(/\b\d{7,12}\b/g, '[dato personal oculto]')
    .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '[correo oculto]')
    .replace(/(?:\+?57\s*)?\b3\d{9}\b/g, '[teléfono oculto]');

  async function detectBackend() {
    try {
      const response = await fetch('api/chat', { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('backend unavailable');
      backend = await response.json();
      if (backend.configured) {
        connectionStatus.textContent = 'OpenRouter conectado';
        connectionLabel.textContent = `· ${backend.model}`;
      } else {
        connectionStatus.textContent = 'Modo demostración';
        connectionLabel.textContent = '· Falta configurar OpenRouter';
      }
    } catch (error) {
      connectionStatus.textContent = 'Modo demostración';
      connectionLabel.textContent = '· Ejecuta el despliegue para conectar IA';
    }
  }

  /* ---------- Navegación entre secciones ---------- */
  function showView(name) {
    currentView = name;
    views.forEach((v) => { v.hidden = v.dataset.view !== name; });
    composer.hidden = name !== 'chat';
    $$('.nav-item-link').forEach((a) => {
      const active = a.dataset.nav === name;
      a.classList.toggle('is-active', active);
      active ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
    const menu = bootstrap.Offcanvas.getInstance($('#sidebarMenu'));
    if (menu) menu.hide();
    if (name === 'chat') scrollDown();
  }

  /* ---------- Mensajes ---------- */
  const userHtml = (text) => `
    <article class="message message--user">
      <div class="message__content">
        <div class="message__bubble">${esc(text)}</div>
        <time class="message__time">${now()}</time>
      </div>
      <span class="avatar avatar--user">LM</span>
    </article>`;

  const typingHtml = `
    <article class="message message--bot" data-typing>
      <span class="avatar avatar--bot"><i class="bi bi-diagram-3-fill"></i></span>
      <div class="message__content">
        <div class="message__bubble typing" role="status" aria-label="Nexus AI está escribiendo">
          <span class="typing__dot"></span><span class="typing__dot"></span><span class="typing__dot"></span>
        </div>
      </div>
    </article>`;

  const botHtml = (paragraphs, options = [], source = 'Demostración local') => `
    <article class="message message--bot">
      <span class="avatar avatar--bot"><i class="bi bi-diagram-3-fill"></i></span>
      <div class="message__content">
        <div class="message__bubble">${paragraphs.map((p, i) => `<p${i === paragraphs.length - 1 ? ' class="mb-0"' : ''}>${esc(p)}</p>`).join('')}</div>
        ${options.length ? `<div class="message__options">${options.map((o) => `<button type="button" class="btn option-btn" data-prompt="${esc(o)}">${esc(o)}</button>`).join('')}</div>` : ''}
        <div class="message__meta">
          <div>
            <time class="message__time">${now()}</time>
            <span class="message__source"><i class="bi bi-link-45deg"></i> Fuente: ${esc(source)}</span>
          </div>
          <div class="message__actions">
            <button type="button" class="icon-btn icon-btn--sm" data-action="copy" aria-label="Copiar respuesta"><i class="bi bi-clipboard"></i></button>
            <button type="button" class="icon-btn icon-btn--sm" data-action="like" aria-label="Respuesta útil"><i class="bi bi-hand-thumbs-up"></i></button>
            <button type="button" class="icon-btn icon-btn--sm" data-action="dislike" aria-label="Respuesta no útil"><i class="bi bi-hand-thumbs-down"></i></button>
          </div>
        </div>
      </div>
    </article>`;

  /* Respuestas de demostración según palabras clave */
  function demoReply(text) {
    const t = text.toLowerCase();
    if (/tecnol/.test(t)) return [['Nuestros servicios tecnológicos incluyen desarrollo, integración y soporte de soluciones digitales.', '¿Quieres solicitar una cotización?'], ['Solicitar cotización', 'Hablar con un asesor']];
    if (/consultor/.test(t)) return [['La consultoría empresarial te ayuda a mejorar procesos y definir una estrategia clara.', '¿Cómo te gustaría continuar?'], ['Solicitar cotización', 'Hablar con un asesor']];
    if (/cotiz|asesor|comercial|personalizada/.test(t)) return [['Perfecto. Un asesor comercial se pondrá en contacto contigo en menos de 24 horas.', 'Mientras tanto, ¿deseas conocer otro servicio?'], ['Servicios tecnológicos', 'Consultoría empresarial']];
    if (/horario/.test(t)) return [['Yo estoy disponible las 24 horas. Los asesores humanos atienden de lunes a viernes, de 8:00 a. m. a 6:00 p. m.'], []];
    if (/soporte|ayuda/.test(t)) return [['Con gusto te ayudo. Cuéntame qué problema tienes y te guiaré paso a paso.'], ['Hablar con un asesor']];
    return [['Gracias por tu consulta. Esta es una demostración visual, pero así se mostraría una respuesta de Nexus AI.', '¿Sobre cuál de estos temas deseas más información?'], ['Servicios tecnológicos', 'Consultoría empresarial', 'Atención personalizada']];
  }

  async function requestAssistant(text) {
    const safeText = redactSensitiveData(text);
    chatHistory.push({ role: 'user', content: safeText });
    const response = await fetch('api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ messages: chatHistory }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'No fue posible conectar con OpenRouter.');
    chatHistory.push({ role: 'assistant', content: data.reply });
    return data;
  }

  async function send(text) {
    const file = fileInput.files[0];
    text = (text ?? input.value).trim();
    if (!text && !file) return;
    const label = file ? `${text} 📎 ${file.name}`.trim() : text;
    welcome.hidden = true;
    $$('[data-typing]', conversation).forEach((n) => n.remove());
    conversation.insertAdjacentHTML('beforeend', userHtml(label));
    input.value = '';
    input.style.height = 'auto';
    clearFile();
    conversation.insertAdjacentHTML('beforeend', typingHtml);
    scrollDown();
    if (backend.configured) {
      try {
        const data = await requestAssistant(text);
        $$('[data-typing]', conversation).forEach((n) => n.remove());
        conversation.insertAdjacentHTML('beforeend', botHtml([data.reply], [], data.source || `OpenRouter · ${data.model}`));
        scrollDown();
        return;
      } catch (error) {
        chatHistory.pop();
        $$('[data-typing]', conversation).forEach((n) => n.remove());
        conversation.insertAdjacentHTML('beforeend', botHtml([
          'No pude consultar el modelo en este momento.',
          'Puedes intentarlo de nuevo o hablar con un asesor humano.',
        ], ['Hablar con un asesor'], 'Error de conexión; no se generó una respuesta'));
        scrollDown();
        return;
      }
    }
    setTimeout(() => {
      $$('[data-typing]', conversation).forEach((n) => n.remove());
      const [paragraphs, options] = demoReply(text);
      conversation.insertAdjacentHTML('beforeend', botHtml(paragraphs, options, 'Demostración local'));
      scrollDown();
    }, 1200);
  }

  function newChat() {
    conversation.innerHTML = '';
    chatHistory = [];
    welcome.hidden = false;
    input.value = '';
    clearFile();
    showView('chat');
    chatView.scrollTop = 0;
    input.focus();
  }

  /* ---------- Archivos adjuntos ---------- */
  function clearFile() { fileInput.value = ''; attachment.hidden = true; }
  fileInput.addEventListener('change', () => {
    if (!fileInput.files[0]) return;
    $('#attachmentName').textContent = fileInput.files[0].name;
    attachment.hidden = false;
  });

  /* ---------- Acciones (delegación de eventos) ---------- */
  const actions = {
    'new-chat': newChat,
    send: () => send(),
    attach: () => { fileInput.accept = ''; fileInput.click(); },
    image: () => { fileInput.accept = 'image/*'; fileInput.click(); },
    'remove-file': clearFile,
    mic: (btn) => {
      const on = btn.classList.toggle('is-recording');
      btn.firstElementChild.className = on ? 'bi bi-mic-fill' : 'bi bi-mic';
      input.placeholder = on ? 'Escuchando...' : 'Escribe tu consulta aquí...';
    },
    copy: (btn) => {
      const text = btn.closest('.message__content').querySelector('.message__bubble').innerText;
      if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
      const icon = btn.firstElementChild;
      icon.className = 'bi bi-check2';
      setTimeout(() => { icon.className = 'bi bi-clipboard'; }, 1500);
    },
    like: (btn) => rate(btn, 'up'),
    dislike: (btn) => rate(btn, 'down'),
    'delete-history': (btn) => { btn.closest('.history-item').remove(); filterHistory(); },
  };

  function rate(btn, kind) {
    const group = btn.parentElement;
    const up = group.querySelector('[data-action="like"]');
    const down = group.querySelector('[data-action="dislike"]');
    const set = (b, k, on) => { b.firstElementChild.className = `bi bi-hand-thumbs-${k}${on ? '-fill' : ''}`; b.classList.toggle('is-rated', on); };
    const turnOn = !btn.classList.contains('is-rated');
    set(up, 'up', kind === 'up' && turnOn);
    set(down, 'down', kind === 'down' && turnOn);
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-nav], [data-action], [data-prompt]');
    if (!el) return;
    if (el.tagName === 'A') e.preventDefault();
    const { nav, action, prompt } = el.dataset;
    if (action && actions[action]) { actions[action](el); return; }
    if (prompt) {
      if (currentView !== 'chat') newChat();
      send(prompt);
      return;
    }
    if (nav) showView(nav);
  });

  /* ---------- Campo de escritura ---------- */
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  });
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
  });

  /* ---------- Historial: buscador ---------- */
  function filterHistory() {
    const q = $('#historyFilter').value.trim().toLowerCase();
    const items = $$('.history-item');
    let visible = 0;
    items.forEach((li) => {
      const show = li.textContent.toLowerCase().includes(q);
      li.hidden = !show;
      if (show) visible++;
    });
    $('#historyEmpty').hidden = visible > 0;
  }
  $('#historyFilter').addEventListener('input', filterHistory);

  /* ---------- Centro de ayuda: formulario ---------- */
  $('#helpForm').addEventListener('submit', (e) => {
    e.preventDefault();
    e.target.reset();
    $('#helpOk').hidden = false;
    setTimeout(() => { $('#helpOk').hidden = true; }, 4000);
  });

  showView('chat');
  detectBackend();
})();
