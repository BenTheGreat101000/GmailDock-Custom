// Mounts injected.js against a Gmail-shaped DOM to catch errors that only appear at runtime.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { JSDOM } from 'jsdom';

const source = readFileSync(
  fileURLToPath(new URL('../src-tauri/src/injected.js', import.meta.url)),
  'utf8',
);
const html = `<!doctype html>
<html>
  <body>
    <div role="navigation">
      <a href="https://mail.google.com/mail/u/0/#inbox" aria-label="Inbox 42 unread">Inbox</a>
    </div>
    <a href="https://myaccount.google.com/" aria-label="Manage your Google Account">Account</a>
    <a href="https://www.google.com/intl/en/about/products" aria-label="Google apps">Apps</a>
  </body>
</html>`;

const dom = new JSDOM(html, {
  url: 'https://mail.google.com/mail/u/0/#inbox',
  runScripts: 'outside-only',
  pretendToBeVisual: true,
});
const { window } = dom;
const invokes = [];

window.__TAURI__ = {
  core: {
    invoke: async (command, args) => {
      invokes.push({ command, args });
      return undefined;
    },
  },
};

window.eval(source);
await new Promise((resolve) => setTimeout(resolve, 100));

const unread = invokes.find((call) => call.command === 'set_unread_count');
assert(unread, 'injected.js did not report the unread count');
assert.equal(unread.args.count, 42);

const account = window.document.querySelector('a[href*="myaccount.google.com"]');
assert.equal(account.style.display, 'none', 'account link was not hidden');

const apps = window.document.querySelector('a[href*="about/products"]');
assert.equal(apps.style.display, 'none', 'Google apps link was not hidden');

assert.equal(window.document.querySelector('#gmaildock-controls'), null, 'no page UI should be injected');
assert.equal(window.__gmaildockOpenSettings, undefined, 'settings no longer live in the page');

window.close();

// The command surface must mount only on Gmail and must not steal shortcuts from text fields.
const uiSource = readFileSync(
  fileURLToPath(new URL('../src-tauri/src/injected-ui.js', import.meta.url)),
  'utf8',
);
const uiDom = new JSDOM('<!doctype html><html><head></head><body><input id="gmail-search" aria-label="Search mail"></body></html>', {
  url: 'https://mail.google.com/mail/u/0/#inbox',
  runScripts: 'outside-only',
  pretendToBeVisual: true,
});
const uiWindow = uiDom.window;
uiWindow.eval(uiSource);
const host = uiWindow.document.querySelector('#gmaildock-glass-host');
assert(host, 'GmailDock command surface did not mount');
assert(uiWindow.document.documentElement.classList.contains('gmaildock-glass'));
const shadow = host.shadowRoot;
assert(shadow, 'command surface Shadow DOM is missing');
const panel = shadow.getElementById('panel');
const orb = shadow.getElementById('orb');
assert(panel && orb, 'command bar controls are missing');
orb.click();
await new Promise((resolve) => uiWindow.requestAnimationFrame(resolve));
assert.equal(panel.dataset.open, 'true', 'command bar did not open from its launcher');
shadow.querySelector('[data-toggle="focus"]').click();
assert(uiWindow.document.documentElement.classList.contains('gmaildock-focus'));
assert.equal(shadow.querySelector('[data-toggle="focus"]').getAttribute('aria-pressed'), 'true');

// Close the panel, focus Gmail's search field, and ensure Ctrl+K is not intercepted while typing.
panel.dataset.open = 'false';
panel.hidden = true;
const gmailInput = uiWindow.document.querySelector('#gmail-search');
gmailInput.focus();
const typingShortcut = new uiWindow.KeyboardEvent('keydown', {
  key: 'k', ctrlKey: true, bubbles: true, cancelable: true, composed: true,
});
gmailInput.dispatchEvent(typingShortcut);
assert.equal(typingShortcut.defaultPrevented, false, 'Ctrl+K was intercepted while typing in Gmail');
assert.equal(panel.hidden, true, 'command bar opened while typing in Gmail');

// From a non-editable target, the same shortcut should open the command bar.
uiWindow.document.body.focus();
const globalShortcut = new uiWindow.KeyboardEvent('keydown', {
  key: 'k', ctrlKey: true, bubbles: true, cancelable: true, composed: true,
});
uiWindow.document.body.dispatchEvent(globalShortcut);
await new Promise((resolve) => uiWindow.requestAnimationFrame(resolve));
assert.equal(globalShortcut.defaultPrevented, true, 'global Ctrl+K was not handled');
assert.equal(panel.dataset.open, 'true', 'global Ctrl+K did not open the command bar');
uiWindow.close();
console.log('ui checks passed');
