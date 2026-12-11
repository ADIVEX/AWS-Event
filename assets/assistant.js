(function () {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const path = window.location.pathname || '/';
  if (path.startsWith('/admin') || path.includes('admin')) return;
  if (document.getElementById('ru-assist-root')) return;

  /* ── styles ── */
  const S = document.createElement('style');
  S.textContent = `
    :root {
      --ra-void:     #0A0D14;
      --ra-panel:    #0F1420;
      --ra-panel2:   #131A29;
      --ra-border:   rgba(148,178,222,0.14);
      --ra-blue:     #1E88E5;
      --ra-cyan:     #38BDF8;
      --ra-cyan2:    #22D3EE;
      --ra-ice:      #EAF1FB;
      --ra-slate:    #93A1B8;
      --ra-slate-d:  #5C6B82;
      --ra-success:  #34D399;
      --ra-ease:     cubic-bezier(.16,.8,.24,1);
    }

    /* FAB */
    #ru-assist-fab {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 1200;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 11px 18px 11px 14px;
      border-radius: 100px;
      border: 1px solid rgba(56,189,248,0.3);
      background: linear-gradient(145deg, rgba(15,20,32,0.95), rgba(10,13,20,0.98));
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      color: var(--ra-ice);
      font-family: 'IBM Plex Mono', monospace;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(56,189,248,0.1);
      transition: transform 0.22s var(--ra-ease), border-color 0.22s, box-shadow 0.22s;
      letter-spacing: 0.02em;
    }
    #ru-assist-fab:hover {
      transform: translateY(-2px);
      border-color: rgba(56,189,248,0.6);
      box-shadow: 0 12px 36px rgba(0,0,0,0.6), 0 0 20px rgba(56,189,248,0.15);
    }
    #ru-assist-fab.hidden { opacity: 0; pointer-events: none; transform: translateY(10px); }
    .ra-fab-pulse {
      width: 8px; height: 8px; border-radius: 50%;
      background: var(--ra-success);
      box-shadow: 0 0 0 0 rgba(52,211,153,0.6);
      animation: ra-pulse 2.4s ease-in-out infinite;
      flex-shrink: 0;
    }
    @keyframes ra-pulse {
      0%,100% { box-shadow: 0 0 0 0 rgba(52,211,153,0.5); }
      50% { box-shadow: 0 0 0 5px rgba(52,211,153,0); }
    }
    .ra-fab-icon {
      width: 18px; height: 18px; flex-shrink: 0;
      background: linear-gradient(135deg, var(--ra-blue), var(--ra-cyan2));
      border-radius: 6px;
      display: flex; align-items: center; justify-content: center;
    }
    .ra-fab-icon svg { width: 11px; height: 11px; }

    /* Overlay */
    #ru-assist-overlay {
      position: fixed; inset: 0; z-index: 1290;
      background: rgba(5,7,11,0.6);
      backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);
      opacity: 0; pointer-events: none;
      transition: opacity 0.28s var(--ra-ease);
    }
    #ru-assist-overlay.open { opacity: 1; pointer-events: auto; }

    /* Drawer */
    #ru-assist-drawer {
      position: fixed;
      top: 0; right: 0; bottom: 0;
      width: 400px; max-width: 100vw;
      z-index: 1300;
      display: flex; flex-direction: column;
      background: var(--ra-void);
      border-left: 1px solid var(--ra-border);
      box-shadow: -16px 0 48px rgba(0,0,0,0.65);
      transform: translateX(110%);
      transition: transform 0.3s var(--ra-ease);
      font-family: 'IBM Plex Mono', monospace;
    }
    #ru-assist-drawer.open { transform: translateX(0); }

    /* Header */
    .ra-head {
      flex-shrink: 0;
      padding: 16px 18px;
      background: linear-gradient(160deg, rgba(255,255,255,0.055), rgba(255,255,255,0.01));
      border-bottom: 1px solid var(--ra-border);
      display: flex; align-items: center; gap: 12px;
    }
    .ra-head-icon {
      width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
      background: linear-gradient(150deg, var(--ra-blue), var(--ra-cyan2));
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 0 18px rgba(56,189,248,0.3);
    }
    .ra-head-icon svg { width: 18px; height: 18px; }
    .ra-head-text { flex: 1; min-width: 0; }
    .ra-head-text strong {
      display: block; font-size: 13px; font-weight: 600; color: var(--ra-ice);
      letter-spacing: -0.01em;
    }
    .ra-head-text span {
      font-size: 10.5px; color: var(--ra-slate-d); letter-spacing: 0.04em;
    }
    .ra-head-status {
      display: flex; align-items: center; gap: 5px;
      font-size: 10px; color: var(--ra-success); letter-spacing: 0.06em;
    }
    .ra-head-status .dot {
      width: 6px; height: 6px; border-radius: 50%; background: var(--ra-success);
      animation: ra-pulse 2.4s ease-in-out infinite;
    }
    .ra-close-btn {
      width: 30px; height: 30px; border-radius: 8px; flex-shrink: 0;
      border: 1px solid var(--ra-border);
      background: rgba(255,255,255,0.03);
      color: var(--ra-slate); font-size: 16px;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; transition: color 0.15s, border-color 0.15s;
    }
    .ra-close-btn:hover { color: var(--ra-ice); border-color: rgba(56,189,248,0.4); }

    /* Navstrip */
    .ra-navstrip {
      flex-shrink: 0;
      padding: 8px 14px;
      border-bottom: 1px solid rgba(148,178,222,0.08);
      display: flex; gap: 5px; overflow-x: auto;
      background: rgba(5,7,11,0.4);
      scrollbar-width: none;
    }
    .ra-navstrip::-webkit-scrollbar { display: none; }
    .ra-navstrip a {
      flex-shrink: 0; font-size: 10.5px; color: var(--ra-slate-d);
      text-decoration: none; padding: 4px 10px; border-radius: 100px;
      border: 1px solid rgba(148,178,222,0.1);
      background: rgba(255,255,255,0.025);
      transition: color 0.15s, border-color 0.15s, background 0.15s;
      white-space: nowrap; letter-spacing: 0.02em;
    }
    .ra-navstrip a:hover {
      color: var(--ra-cyan); border-color: rgba(56,189,248,0.3);
      background: rgba(56,189,248,0.06);
    }

    /* Messages */
    .ra-msgs {
      flex: 1; overflow-y: auto; padding: 16px 14px;
      display: flex; flex-direction: column; gap: 10px;
      scrollbar-width: thin; scrollbar-color: rgba(148,178,222,0.15) transparent;
    }
    .ra-msgs::-webkit-scrollbar { width: 4px; }
    .ra-msgs::-webkit-scrollbar-track { background: transparent; }
    .ra-msgs::-webkit-scrollbar-thumb { background: rgba(148,178,222,0.18); border-radius: 4px; }

    .ra-msg {
      max-width: 88%;
      padding: 11px 13px;
      border-radius: 14px;
      font-size: 12.5px;
      line-height: 1.6;
      word-break: break-word;
      animation: ra-fadein 0.25s var(--ra-ease);
    }
    @keyframes ra-fadein {
      from { opacity: 0; transform: translateY(6px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .ra-msg.user {
      align-self: flex-end;
      background: linear-gradient(140deg, rgba(30,136,229,0.22), rgba(34,211,238,0.14));
      border: 1px solid rgba(56,189,248,0.28);
      color: var(--ra-ice);
      border-bottom-right-radius: 4px;
    }
    .ra-msg.bot {
      align-self: flex-start;
      background: linear-gradient(160deg, rgba(255,255,255,0.055), rgba(255,255,255,0.015));
      border: 1px solid var(--ra-border);
      color: var(--ra-ice);
      border-bottom-left-radius: 4px;
    }
    .ra-msg.bot.thinking {
      color: var(--ra-slate-d);
      display: flex; align-items: center; gap: 8px;
    }
    .ra-thinking-dots {
      display: flex; gap: 4px; align-items: center;
    }
    .ra-thinking-dots span {
      width: 5px; height: 5px; border-radius: 50%;
      background: var(--ra-cyan);
      opacity: 0.4;
      animation: ra-bounce 1.2s ease-in-out infinite;
    }
    .ra-thinking-dots span:nth-child(2) { animation-delay: 0.2s; }
    .ra-thinking-dots span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes ra-bounce {
      0%,80%,100% { transform: scale(0.7); opacity: 0.3; }
      40% { transform: scale(1); opacity: 1; }
    }

    /* Links inside bot messages */
    .ra-links {
      display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px;
    }
    .ra-link-btn {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 5px 11px; border-radius: 100px;
      background: rgba(30,136,229,0.12);
      border: 1px solid rgba(56,189,248,0.3);
      color: var(--ra-cyan); font-size: 10.5px; font-weight: 600;
      text-decoration: none; letter-spacing: 0.02em;
      transition: background 0.15s, border-color 0.15s, color 0.15s;
    }
    .ra-link-btn:hover {
      background: rgba(56,189,248,0.18); border-color: var(--ra-cyan); color: #fff;
    }
    .ra-link-btn svg { width: 10px; height: 10px; flex-shrink: 0; }

    /* Chips */
    .ra-chips {
      flex-shrink: 0;
      padding: 8px 12px 6px;
      border-top: 1px solid rgba(148,178,222,0.08);
      display: flex; flex-wrap: wrap; gap: 6px;
      background: rgba(5,7,11,0.3);
    }
    .ra-chip {
      font-size: 10.5px; color: var(--ra-slate); letter-spacing: 0.01em;
      padding: 5px 11px; border-radius: 100px; cursor: pointer;
      border: 1px solid rgba(148,178,222,0.12);
      background: rgba(255,255,255,0.025);
      transition: color 0.15s, border-color 0.15s, background 0.15s;
      font-family: 'IBM Plex Mono', monospace;
    }
    .ra-chip:hover {
      color: var(--ra-cyan); border-color: rgba(56,189,248,0.3);
      background: rgba(56,189,248,0.06);
    }

    /* Input form */
    .ra-form {
      flex-shrink: 0;
      padding: 10px 12px 14px;
      display: flex; gap: 8px;
      background: rgba(5,7,11,0.5);
      border-top: 1px solid var(--ra-border);
    }
    .ra-input {
      flex: 1; min-width: 0;
      background: rgba(255,255,255,0.03);
      border: 1px solid var(--ra-border);
      border-radius: 10px;
      color: var(--ra-ice);
      padding: 10px 13px;
      font-size: 12.5px;
      font-family: 'IBM Plex Mono', monospace;
      outline: none;
      transition: border-color 0.2s;
    }
    .ra-input::placeholder { color: var(--ra-slate-d); }
    .ra-input:focus { border-color: rgba(56,189,248,0.45); }
    .ra-send {
      width: 40px; height: 40px; border-radius: 10px; flex-shrink: 0;
      background: linear-gradient(135deg, var(--ra-blue), var(--ra-cyan2));
      border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: opacity 0.2s, transform 0.2s;
      box-shadow: 0 4px 12px rgba(30,136,229,0.4);
    }
    .ra-send:hover { transform: scale(1.05); }
    .ra-send:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }
    .ra-send svg { width: 15px; height: 15px; }

    /* Mobile */
    @media (max-width: 480px) {
      #ru-assist-drawer { width: 100vw; }
      #ru-assist-fab { bottom: 16px; right: 16px; }
    }
  `;
  document.head.appendChild(S);

  /* ── FAB ── */
  const fab = document.createElement('button');
  fab.id = 'ru-assist-fab';
  fab.type = 'button';
  fab.setAttribute('aria-label', 'Open AI Assistant');
  fab.innerHTML = `
    <div class="ra-fab-icon">
      <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 2L12.09 7.26L17.66 7.64L13.6 11.1L14.9 16.5L10 13.5L5.1 16.5L6.4 11.1L2.34 7.64L7.91 7.26L10 2Z"
          fill="white" opacity="0.9"/>
      </svg>
    </div>
    <div class="ra-fab-pulse"></div>
    <span>Ask AI</span>
  `;

  /* ── Overlay ── */
  const overlay = document.createElement('div');
  overlay.id = 'ru-assist-overlay';

  /* ── Drawer ── */
  const drawer = document.createElement('aside');
  drawer.id = 'ru-assist-drawer';
  drawer.setAttribute('aria-hidden', 'true');
  drawer.innerHTML = `
    <div class="ra-head">
      <div class="ra-head-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z"/>
          <path d="M2 17l10 5 10-5"/>
          <path d="M2 12l10 5 10-5"/>
        </svg>
      </div>
      <div class="ra-head-text">
        <strong>Rungta Event AI</strong>
        <span>Events · Registration · Venues · Schedule</span>
      </div>
      <div class="ra-head-status"><span class="dot"></span>ONLINE</div>
      <button type="button" class="ra-close-btn" id="ra-close" aria-label="Close">&#10005;</button>
    </div>
    <nav class="ra-navstrip" aria-label="Site navigation">
      <a href="/index.html">Home</a>
      <a href="/events.html">Events</a>
      <a href="/tracks.html">Tracks</a>
      <a href="/agenda.html">Agenda</a>
      <a href="/speakers.html">Speakers</a>
      <a href="/venue.html">Venues</a>
      <a href="/register.html">Register</a>
      <a href="/about.html">About</a>
    </nav>
    <div class="ra-msgs" id="ra-msgs" role="log" aria-live="polite" aria-label="Conversation"></div>
    <div class="ra-chips" id="ra-chips">
      <button class="ra-chip" type="button" data-q="What events are happening at Rungta University?">📅 Upcoming events</button>
      <button class="ra-chip" type="button" data-q="How do I register and get my digital pass?">🎟 Registration</button>
      <button class="ra-chip" type="button" data-q="Where are the event venues on campus?">📍 Campus venues</button>
      <button class="ra-chip" type="button" data-q="Show me the event schedule and tracks">📋 Schedule</button>
    </div>
    <form class="ra-form" id="ra-form" autocomplete="off">
      <input
        class="ra-input" id="ra-input" type="text"
        placeholder="Ask about events, venues, schedule…"
        maxlength="500" autocomplete="off" spellcheck="false"
      >
      <button class="ra-send" type="submit" id="ra-send" aria-label="Send" disabled>
        <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
      </button>
    </form>
  `;

  /* ── Root wrapper (keeps DOM clean) ── */
  const root = document.createElement('div');
  root.id = 'ru-assist-root';
  root.appendChild(fab);
  root.appendChild(overlay);
  root.appendChild(drawer);
  document.body.appendChild(root);

  /* ── Refs ── */
  const msgsEl  = document.getElementById('ra-msgs');
  const formEl  = document.getElementById('ra-form');
  const inputEl = document.getElementById('ra-input');
  const sendEl  = document.getElementById('ra-send');
  const closeEl = document.getElementById('ra-close');
  const chipsEl = document.getElementById('ra-chips');
  const history = [];

  /* ── Enable send when input has text ── */
  inputEl.addEventListener('input', () => {
    sendEl.disabled = !inputEl.value.trim();
  });

  /* ── Open / Close ── */
  function setOpen(open) {
    drawer.classList.toggle('open', open);
    overlay.classList.toggle('open', open);
    fab.classList.toggle('hidden', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) setTimeout(() => inputEl.focus(), 160);
  }
  fab.addEventListener('click', () => setOpen(true));
  closeEl.addEventListener('click', () => setOpen(false));
  overlay.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) setOpen(false);
  });

  /* ── Append message ── */
  function addMsg(role, text, links) {
    const el = document.createElement('div');
    el.className = 'ra-msg ' + role;

    if (role === 'bot' && text === '__thinking__') {
      el.classList.add('thinking');
      el.innerHTML = `
        <div class="ra-thinking-dots">
          <span></span><span></span><span></span>
        </div>
      `;
      msgsEl.appendChild(el);
      msgsEl.scrollTop = msgsEl.scrollHeight;
      return el;
    }

    /* Render text — convert simple markdown bullets */
    const escaped = text
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const lines = escaped.split('\n').map(line => {
      if (/^[\-\*•]\s/.test(line.trim())) {
        return `<span style="display:block;padding-left:8px;color:var(--ra-slate);">▸ ${line.trim().slice(2)}</span>`;
      }
      return `<span style="display:block;">${line}</span>`;
    });
    el.innerHTML = lines.join('');

    if (Array.isArray(links) && links.length) {
      const row = document.createElement('div');
      row.className = 'ra-links';
      links.forEach(item => {
        if (!item || !item.href) return;
        const a = document.createElement('a');
        a.className = 'ra-link-btn';
        a.href = item.href;
        a.innerHTML = `${String(item.label || 'Open').slice(0, 28)}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
          </svg>`;
        row.appendChild(a);
      });
      el.appendChild(row);
    }

    msgsEl.appendChild(el);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return el;
  }

  /* ── Welcome message ── */
  addMsg('bot',
    'Hi! I\'m the Rungta Event AI. Ask me anything about upcoming events, registration, tracks, speakers, venues, or schedules.',
    [
      { label: 'Explore Events', href: '/events.html' },
      { label: 'Register Free', href: '/register.html' }
    ]
  );

  /* ── Ask ── */
  async function ask(question) {
    const q = String(question || '').trim();
    if (!q) return;

    addMsg('user', q);
    history.push({ role: 'user', text: q });
    inputEl.value = '';
    sendEl.disabled = true;
    chipsEl.style.display = 'none';

    const thinkingEl = addMsg('bot', '__thinking__');

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: q,
          history: history.slice(-8),
          currentPage: window.location.pathname
        }),
        signal: AbortSignal.timeout ? AbortSignal.timeout(25000) : undefined
      });

      const data = await res.json();
      thinkingEl.remove();

      const reply = (data.reply || data.error || '').trim();
      if (!reply) {
        addMsg('bot',
          'Something went wrong on my end. Use the navigation links above to browse the portal.',
          [{ label: 'Events', href: '/events.html' }, { label: 'Register', href: '/register.html' }]
        );
      } else {
        addMsg('bot', reply, data.links || []);
        history.push({ role: 'model', text: reply });
      }
    } catch {
      thinkingEl.remove();
      addMsg('bot',
        'Can\'t reach the server right now. Try the navigation bar or the links below.',
        [{ label: 'Events', href: '/events.html' }, { label: 'Register', href: '/register.html' }]
      );
    } finally {
      sendEl.disabled = !inputEl.value.trim();
      inputEl.focus();
    }
  }

  formEl.addEventListener('submit', e => {
    e.preventDefault();
    ask(inputEl.value);
  });

  chipsEl.addEventListener('click', e => {
    const btn = e.target.closest('.ra-chip');
    if (btn) ask(btn.getAttribute('data-q'));
  });

})();
