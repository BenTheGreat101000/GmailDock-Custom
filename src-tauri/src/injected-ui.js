(() => {
  if (window !== window.top || location.hostname !== 'mail.google.com') return;
  if (window.__GMAILDOCK_GLASS_UI_V1__) return;

  window.__GMAILDOCK_GLASS_UI_V1__ = true;

  const theme = `
    html.gmaildock-glass body {
      background:
        radial-gradient(ellipse at 18% 0%, rgba(66, 108, 181, .17), transparent 42%),
        radial-gradient(ellipse at 90% 100%, rgba(67, 93, 151, .10), transparent 42%),
        #080d17 !important;
    }

    html.gmaildock-glass [role="banner"] {
      background: rgba(9, 15, 26, .80) !important;
      -webkit-backdrop-filter: blur(22px) saturate(135%);
      backdrop-filter: blur(22px) saturate(135%);
      border-bottom: 1px solid rgba(190, 210, 245, .12) !important;
    }

    html.gmaildock-glass [role="navigation"] {
      background: rgba(10, 17, 29, .68) !important;
      -webkit-backdrop-filter: blur(20px) saturate(130%);
      backdrop-filter: blur(20px) saturate(130%);
      border: 1px solid rgba(190, 210, 245, .11) !important;
      border-radius: 20px !important;
      box-shadow: 0 12px 36px rgba(0, 0, 0, .14);
    }

    html.gmaildock-glass [role="main"] {
      background: rgba(12, 19, 31, .43) !important;
      border: 1px solid rgba(190, 210, 245, .11) !important;
      border-radius: 22px !important;
      box-shadow:
        inset 0 1px rgba(255,255,255,.035),
        0 16px 42px rgba(0,0,0,.12);
    }

    html.gmaildock-glass [role="toolbar"] {
      background: rgba(12, 19, 31, .20) !important;
      border-bottom: 1px solid rgba(190, 210, 245, .09) !important;
    }

    html.gmaildock-glass tr.zA {
      transition:
        background-color .18s ease,
        box-shadow .18s ease,
        transform .18s ease;
    }

    html.gmaildock-glass tr.zA:hover {
      background: rgba(105, 145, 210, .105) !important;
      box-shadow: inset 2px 0 rgba(126, 172, 247, .62);
    }

    html.gmaildock-glass tr.zE {
      box-shadow: inset 2px 0 rgba(116, 166, 255, .75);
    }

    html.gmaildock-compact tr.zA {
      height: 39px !important;
    }

    html.gmaildock-compact tr.zA td {
      padding-top: 2px !important;
      padding-bottom: 2px !important;
    }

    html.gmaildock-focus [role="navigation"] {
      opacity: .58;
      transition: opacity .22s ease;
    }

    html.gmaildock-focus [role="navigation"]:hover,
    html.gmaildock-focus [role="navigation"]:focus-within {
      opacity: 1;
    }

    html.gmaildock-glass [role="dialog"]:has(input[name="subjectbox"]) {
      position: fixed !important;
      top: auto !important;
      left: auto !important;
      right: 20px !important;
      bottom: 18px !important;
      width: min(560px, calc(100vw - 40px)) !important;
      max-height: calc(100vh - 36px) !important;
      border: 1px solid rgba(190, 210, 245, .20) !important;
      border-radius: 20px !important;
      overflow: hidden !important;
      background: rgba(13, 20, 32, .94) !important;
      -webkit-backdrop-filter: blur(28px) saturate(135%);
      backdrop-filter: blur(28px) saturate(135%);
      box-shadow:
        0 24px 80px rgba(0, 0, 0, .48),
        inset 0 1px rgba(255,255,255,.07) !important;
      z-index: 99999 !important;
    }

    @media (prefers-reduced-motion: reduce) {
      html.gmaildock-glass *,
      html.gmaildock-focus * {
        scroll-behavior: auto !important;
        transition-duration: .01ms !important;
        animation-duration: .01ms !important;
        animation-iteration-count: 1 !important;
      }
    }
  `;

  const mount = () => {
    if (!document.body || !document.documentElement) return;
    if (document.getElementById('gmaildock-glass-host')) return;

    document.documentElement.classList.add('gmaildock-glass');

    if (!document.getElementById('gmaildock-glass-theme')) {
      const style = document.createElement('style');
      style.id = 'gmaildock-glass-theme';
      style.textContent = theme;
      document.head.appendChild(style);
    }

    const host = document.createElement('div');
    host.id = 'gmaildock-glass-host';

    const shadow = host.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          position: fixed;
          inset: 0;
          z-index: 2147483000;
          pointer-events: none;
          font-family: "Segoe UI", Inter, system-ui, sans-serif;
          color: #f2f6ff;
          --gd-border: rgba(197, 216, 249, .17);
          --gd-muted: #9eacc4;
          --gd-accent: #79aaff;
        }

        * { box-sizing: border-box; }

        button, input { font: inherit; }

        button {
          color: inherit;
          cursor: pointer;
        }

        button:focus-visible,
        input:focus-visible {
          outline: 2px solid #8bb7ff;
          outline-offset: 3px;
        }

        .orb {
          position: fixed;
          right: 22px;
          bottom: 22px;
          width: 52px;
          height: 52px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(199, 220, 255, .30);
          border-radius: 18px;
          background:
            linear-gradient(145deg, rgba(72, 112, 184, .92), rgba(27, 49, 84, .94));
          box-shadow:
            0 12px 34px rgba(0, 0, 0, .34),
            inset 0 1px rgba(255,255,255,.22);
          pointer-events: auto;
          transition: transform .20s ease, box-shadow .20s ease;
        }

        .orb:hover {
          transform: translateY(-3px) scale(1.035);
          box-shadow: 0 16px 38px rgba(0,0,0,.4);
        }

        .orb svg {
          width: 23px;
          height: 23px;
        }

        .panel[hidden] { display: none !important; }

        .panel {
          position: fixed;
          top: 82px;
          left: 50%;
          width: min(650px, calc(100vw - 28px));
          padding: 17px;
          border: 1px solid var(--gd-border);
          border-radius: 22px;
          background:
            linear-gradient(145deg, rgba(24, 35, 54, .96), rgba(9, 16, 28, .97));
          box-shadow:
            0 28px 90px rgba(0,0,0,.50),
            inset 0 1px rgba(255,255,255,.075);
          -webkit-backdrop-filter: blur(30px) saturate(145%);
          backdrop-filter: blur(30px) saturate(145%);
          opacity: 0;
          transform: translate(-50%, -9px) scale(.985);
          visibility: hidden;
          pointer-events: none;
          transition:
            opacity .17s ease,
            transform .20s cubic-bezier(.2,.8,.2,1),
            visibility .20s;
        }

        .panel[data-open="true"] {
          opacity: 1;
          transform: translate(-50%, 0) scale(1);
          visibility: visible;
          pointer-events: auto;
        }

        .panel-head,
        .identity,
        .search-line,
        .panel-foot {
          display: flex;
          align-items: center;
        }

        .panel-head {
          justify-content: space-between;
          margin-bottom: 15px;
        }

        .identity { gap: 11px; }

        .mark {
          display: grid;
          width: 37px;
          height: 37px;
          place-items: center;
          border: 1px solid rgba(255,255,255,.19);
          border-radius: 12px;
          background: linear-gradient(145deg, #5f91e3, #254b86);
          font-weight: 800;
          font-size: 17px;
          box-shadow: 0 6px 20px rgba(35,86,166,.35);
        }

        .brand-title {
          font-size: 13px;
          font-weight: 750;
          letter-spacing: .2px;
        }

        .brand-subtitle {
          margin-top: 3px;
          color: var(--gd-muted);
          font-size: 9px;
          letter-spacing: 1.15px;
        }

        .close {
          width: 32px;
          height: 32px;
          border: 1px solid transparent;
          border-radius: 10px;
          background: transparent;
          color: #aebbd0;
          font-size: 21px;
        }

        .close:hover {
          border-color: var(--gd-border);
          background: rgba(255,255,255,.07);
          color: white;
        }

        .search-line {
          gap: 11px;
          padding: 13px 14px;
          border: 1px solid rgba(154, 190, 245, .25);
          border-radius: 15px;
          background: rgba(4, 10, 19, .55);
          box-shadow: inset 0 1px 5px rgba(0,0,0,.15);
        }

        .search-symbol {
          color: #8fb8fb;
          font-size: 22px;
          line-height: 1;
        }

        .query {
          flex: 1;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #f5f8ff;
          font-size: 15px;
        }

        .query::placeholder { color: #8797b1; }

        kbd {
          padding: 4px 7px;
          border: 1px solid rgba(190,210,245,.17);
          border-radius: 6px;
          background: rgba(255,255,255,.055);
          color: #aebbd0;
          font-size: 10px;
        }

        .section-label {
          margin: 17px 2px 9px;
          color: #8597b4;
          font-size: 9px;
          font-weight: 750;
          letter-spacing: 1.2px;
        }

        .chips,
        .actions,
        .modes {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .chip,
        .action,
        .mode {
          min-height: 34px;
          padding: 7px 12px;
          border: 1px solid rgba(194, 215, 247, .13);
          border-radius: 10px;
          background: rgba(255,255,255,.045);
          color: #dce6f7;
          font-size: 11px;
          transition:
            transform .16s ease,
            border-color .16s ease,
            background .16s ease;
        }

        .chip:hover,
        .action:hover,
        .mode:hover {
          transform: translateY(-2px);
          border-color: rgba(129, 177, 255, .48);
          background: rgba(91, 135, 203, .16);
        }

        .action.primary {
          border-color: rgba(125, 172, 250, .35);
          background: rgba(73, 119, 192, .22);
        }

        .mode[aria-pressed="true"] {
          border-color: rgba(121, 170, 255, .55);
          background: rgba(92, 139, 215, .25);
          color: #fff;
        }

        .panel-foot {
          justify-content: space-between;
          gap: 12px;
          margin-top: 16px;
          padding-top: 12px;
          border-top: 1px solid rgba(190, 210, 245, .10);
          color: var(--gd-muted);
          font-size: 10px;
        }

        .ready {
          display: inline-flex;
          align-items: center;
          gap: 7px;
        }

        .dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #70c9a1;
          box-shadow: 0 0 10px rgba(112,201,161,.7);
        }

        .toast {
          position: fixed;
          right: 22px;
          bottom: 86px;
          max-width: min(340px, calc(100vw - 40px));
          padding: 11px 14px;
          border: 1px solid var(--gd-border);
          border-radius: 12px;
          background: rgba(14, 23, 38, .96);
          box-shadow: 0 12px 36px rgba(0,0,0,.35);
          color: #e8effc;
          font-size: 11px;
          opacity: 0;
          transform: translateY(8px);
          pointer-events: none;
          transition: opacity .18s ease, transform .18s ease;
        }

        .toast[data-visible="true"] {
          opacity: 1;
          transform: translateY(0);
        }

        @media (max-width: 600px) {
          .panel {
            top: 12px;
            padding: 13px;
          }
          .panel-foot { flex-wrap: wrap; }
          .orb { right: 14px; bottom: 14px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .orb, .panel, .chip, .action, .mode, .toast {
            transition: none !important;
          }
        }
      </style>

      <button class="orb" id="orb" type="button"
        aria-label="Open GmailDock command bar" title="GmailDock commands (Ctrl+K)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
          aria-hidden="true">
          <circle cx="10.8" cy="10.8" r="6.7"></circle>
          <path d="m16 16 4.1 4.1M8.3 10.8h5M10.8 8.3v5"></path>
        </svg>
      </button>

      <section class="panel" id="panel" role="dialog"
        aria-label="GmailDock command bar" aria-modal="false" hidden>
        <div class="panel-head">
          <div class="identity">
            <span class="mark">G</span>
            <div>
              <div class="brand-title">GmailDock</div>
              <div class="brand-subtitle">COMMAND SURFACE · LOCAL UI</div>
            </div>
          </div>
          <button class="close" id="close" type="button"
            aria-label="Close command bar">×</button>
        </div>

        <form id="search-form" autocomplete="off">
          <div class="search-line">
            <span class="search-symbol" aria-hidden="true">⌕</span>
            <input class="query" id="query" type="text"
              aria-label="Search Gmail"
              placeholder="Search Gmail or enter a Gmail search operator">
            <kbd>ENTER</kbd>
          </div>
        </form>

        <div class="section-label">QUICK FILTERS</div>
        <div class="chips">
          <button class="chip" type="button" data-query="is:unread in:inbox">Unread</button>
          <button class="chip" type="button" data-query="has:attachment in:inbox">Attachments</button>
          <button class="chip" type="button" data-query="newer_than:1d in:inbox">Today</button>
          <button class="chip" type="button" data-query="is:starred in:inbox">Starred</button>
          <button class="chip" type="button" data-query="is:snoozed">Snoozed</button>
        </div>

        <div class="section-label">QUICK ACTIONS</div>
        <div class="actions">
          <button class="action primary" type="button" data-action="compose">Compose</button>
          <button class="action" type="button" data-action="archive">Archive selected</button>
          <button class="action" type="button" data-action="snooze">Snooze selected</button>
          <button class="action" type="button" data-action="contacts">Contacts panel</button>
        </div>

        <div class="section-label">WORKSPACE</div>
        <div class="modes">
          <button class="mode" type="button" data-toggle="focus" aria-pressed="false">Focus view</button>
          <button class="mode" type="button" data-toggle="compact" aria-pressed="false">Compact rows</button>
          <button class="mode" type="button" data-toggle="glass" aria-pressed="true">Glass enabled</button>
        </div>

        <footer class="panel-foot">
          <span class="ready"><i class="dot"></i> Local interface ready</span>
          <span id="shortcut-label">Ctrl + K</span>
        </footer>
      </section>

      <div class="toast" id="toast" role="status" aria-live="polite"></div>
    `;

    document.body.appendChild(host);

    const root = shadow;
    const orb = root.getElementById('orb');
    const panel = root.getElementById('panel');
    const query = root.getElementById('query');
    const toast = root.getElementById('toast');
    const shortcutLabel = root.getElementById('shortcut-label');

    let closeTimer = 0;
    let toastTimer = 0;

    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');
    shortcutLabel.textContent = isMac ? '⌘ + K' : 'Ctrl + K';
    orb.title = isMac ? 'GmailDock commands (⌘K)' : 'GmailDock commands (Ctrl+K)';

    function visible(element) {
      if (!element || !element.getClientRects().length) return false;
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    }

    function showToast(message) {
      toast.textContent = message;
      toast.dataset.visible = 'true';
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => {
        toast.dataset.visible = 'false';
      }, 2600);
    }

    function openPanel() {
      window.clearTimeout(closeTimer);
      panel.hidden = false;
      requestAnimationFrame(() => {
        panel.dataset.open = 'true';
        query.focus();
      });
    }

    function closePanel(returnFocus = true) {
      panel.dataset.open = 'false';
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        panel.hidden = true;
        if (returnFocus) orb.focus();
      }, 210);
    }

    function findGmailSearch() {
      const candidates = Array.from(document.querySelectorAll('input'));
      return candidates.find((element) => {
        if (!visible(element)) return false;
        const label = (
          (element.getAttribute('aria-label') || '') + ' ' +
          (element.getAttribute('placeholder') || '')
        ).toLowerCase();
        return label.includes('search');
      });
    }

    function runSearch(value) {
      const text = String(value || '').trim();
      if (!text) {
        query.focus();
        return;
      }

      const search = findGmailSearch();
      if (!search) {
        showToast('Gmail search is not available yet.');
        return;
      }

      search.focus();

      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      );

      if (setter && setter.set) {
        setter.set.call(search, text);
      } else {
        search.value = text;
      }

      search.dispatchEvent(new Event('input', { bubbles: true }));
      search.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true
      }));
      search.dispatchEvent(new KeyboardEvent('keyup', {
        key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true
      }));

      closePanel(false);
    }

    function findToolbarAction(actionName) {
      const candidates = Array.from(document.querySelectorAll(
        '[role="toolbar"] [aria-label], [role="toolbar"] [data-tooltip], ' +
        '[role="toolbar"] button, [role="toolbar"] [role="button"]'
      ));

      return candidates.find((element) => {
        if (!visible(element)) return false;
        if (element.getAttribute('aria-disabled') === 'true') return false;
        if (element.disabled) return false;

        const label = [
          element.getAttribute('aria-label'),
          element.getAttribute('data-tooltip'),
          element.getAttribute('title')
        ].filter(Boolean).join(' ').toLowerCase();

        return label.includes(actionName);
      });
    }

    function runNativeAction(action) {
      if (action === 'compose') {
        const compose = document.querySelector(
          '[gh="cm"], [role="button"][aria-label^="Compose"], button[aria-label^="Compose"]'
        );

        if (compose && visible(compose)) {
          compose.click();
          closePanel(false);
        } else {
          showToast('Gmail Compose is not available yet.');
        }
        return;
      }

      if (action === 'contacts') {
        const contacts = Array.from(document.querySelectorAll(
          '[aria-label], [data-tooltip], [title]'
        )).find((element) => {
          if (!visible(element)) return false;
          const label = [
            element.getAttribute('aria-label'),
            element.getAttribute('data-tooltip'),
            element.getAttribute('title')
          ].filter(Boolean).join(' ').toLowerCase();
          return label.includes('contacts');
        });

        if (contacts) {
          contacts.click();
          closePanel(false);
        } else {
          showToast('The Gmail Contacts panel is not available.');
        }
        return;
      }

      const nativeButton = findToolbarAction(action);
      if (!nativeButton) {
        showToast('Select one or more messages first.');
        return;
      }

      nativeButton.click();

      if (action === 'snooze') {
        showToast("Opened Gmail's native Snooze menu.");
      } else {
        showToast('Archive action sent to Gmail.');
      }

      closePanel(false);
    }

    function updateModes() {
      const states = {
        focus: document.documentElement.classList.contains('gmaildock-focus'),
        compact: document.documentElement.classList.contains('gmaildock-compact'),
        glass: document.documentElement.classList.contains('gmaildock-glass')
      };

      root.querySelectorAll('[data-toggle]').forEach((button) => {
        const key = button.dataset.toggle;
        button.setAttribute('aria-pressed', String(Boolean(states[key])));

        if (key === 'glass') {
          button.textContent = states.glass ? 'Glass enabled' : 'Glass disabled';
        }
      });
    }

    orb.addEventListener('click', openPanel);
    root.getElementById('close').addEventListener('click', () => closePanel());

    root.getElementById('search-form').addEventListener('submit', (event) => {
      event.preventDefault();
      runSearch(query.value);
    });

    root.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;

      if (button.dataset.query) {
        runSearch(button.dataset.query);
        return;
      }

      if (button.dataset.action) {
        runNativeAction(button.dataset.action);
        return;
      }

      if (button.dataset.toggle) {
        const key = button.dataset.toggle;
        const classes = {
          focus: 'gmaildock-focus',
          compact: 'gmaildock-compact',
          glass: 'gmaildock-glass'
        };

        const className = classes[key];
        if (!className) return;

        const enabled = document.documentElement.classList.toggle(className);
        updateModes();
        showToast(key === 'glass'
          ? (enabled ? 'Glass styling enabled.' : 'Glass styling disabled.')
          : `${key === 'focus' ? 'Focus view' : 'Compact rows'} ${enabled ? 'enabled' : 'disabled'}.`);
      }
    });

    document.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        const origin = typeof event.composedPath === 'function'
          ? event.composedPath()[0]
          : event.target;
        const typingTarget = origin instanceof Element && (
          origin.matches('input, textarea, select, [role="textbox"]') ||
          origin.isContentEditable ||
          Boolean(origin.closest('[contenteditable="true"], [contenteditable=""]'))
        );

        if (typingTarget) return;

        event.preventDefault();
        event.stopPropagation();

        if (panel.hidden) openPanel();
        else closePanel();
        return;
      }

      if (event.key === 'Escape' && !panel.hidden) {
        event.preventDefault();
        closePanel();
      }
    }, true);

    updateModes();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else if (document.body) {
    mount();
  } else {
    window.addEventListener('load', mount, { once: true });
  }
})();