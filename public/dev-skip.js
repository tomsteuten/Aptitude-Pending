// Dev skip for the prototype builds (/Aptitude-Pending/pNN/) and the current game.
// Only active when the page was opened with ?dev (remembered for this tab).
// "Skip ▸" answers the current screen with any valid answer, then presses its continue button.
(() => {
  const flag = 'aptitude-pending-dev-skip';
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('nodev')) sessionStorage.removeItem(flag);
    if (q.has('dev')) sessionStorage.setItem(flag, '1');
    if (sessionStorage.getItem(flag) !== '1') return;
  } catch { if (!new URLSearchParams(location.search).has('dev')) return; }

  const chrome = /^(bell|details|sound|record-toggle|menu|withdraw|reset|restart|new-application|toggle|close-toast|dismiss|notifications|attachment|photo|play|listen|replay)/i;
  const avoid = /withdraw|undo|return to|start a new|new application|restart|reset|sound|notification|details|your record|skip to|cancel|back\b|◂|close|replay|undo|remove|clear|delete|log out|attachment|listen|play/i;
  const prefer = /submit|continue|next|confirm|accept|sign|send|begin|proceed|done|acknowledge|approve|board|finish|open (the|it)\b|→|▸/i;
  const weak = /start|save|agree|apply|reply|answer|go\b|ok\b/i;

  const visible = el => !!(el.offsetParent || el.getClientRects().length) && getComputedStyle(el).visibility !== 'hidden';
  const usable = el => visible(el) && !el.disabled && !el.closest('#dev-skip-box') && el.getAttribute('aria-disabled') !== 'true';
  const set = (el, v) => {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const scope = () => document.querySelector('dialog[open], [role=dialog]:not([hidden])') || document.querySelector('main') || document.body;

  function fill(root) {
    const groups = new Set();
    for (const r of root.querySelectorAll('input[type=radio]')) if (usable(r)) groups.add(r.name);
    for (const name of groups) {
      const radios = [...root.querySelectorAll(`input[type=radio][name="${CSS.escape(name)}"]`)].filter(usable);
      if (radios.length && !radios.some(r => r.checked)) radios[0].click();
    }
    for (const c of root.querySelectorAll('input[type=checkbox]')) if (usable(c) && !c.checked && (c.required || /agree|confirm|declare|understand|certify/i.test(c.closest('label')?.innerText || ''))) c.click();
    for (const el of root.querySelectorAll('input:not([type]), input[type=text], input[type=email], input[type=tel], input[type=search], textarea')) {
      if (!usable(el) || el.value.trim()) continue;
      const hint = `${el.name} ${el.id} ${el.getAttribute('autocomplete') || ''} ${el.closest('label')?.innerText || ''}`.toLowerCase();
      set(el, /mail/.test(hint) ? 'test@example.com' : /phone|tel|mobile/.test(hint) ? '0400000000' : /init/.test(hint) ? 'TT' : 'Test');
    }
    for (const el of root.querySelectorAll('input[type=number]')) if (usable(el) && !el.value) set(el, el.min || '1');
    for (const s of root.querySelectorAll('select')) if (usable(s) && (!s.value || s.value === '-1' || s.selectedOptions[0]?.disabled || /^(choose|select)/i.test(s.selectedOptions[0]?.text || ''))) {
      const o = [...s.options].find(o => o.value && o.value !== '-1' && !o.disabled && !/^(choose|select)/i.test(o.text));
      if (o) { s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); }
    }
  }

  function pick(root) {
    // A board that can't be submitted yet: let the page allocate it.
    const submit = root.querySelector('[data-action=submit]');
    const auto = root.querySelector('[data-action=auto], [data-action=auto-allocate]');
    if (submit && submit.disabled && auto && usable(auto)) return auto;
    const buttons = [...root.querySelectorAll('button, [role=button], input[type=submit]')].filter(usable)
      .filter(b => !chrome.test(b.dataset.action || '') && !avoid.test((b.innerText || b.value || b.getAttribute('aria-label') || '').trim()));
    const text = b => (b.innerText || b.value || '').trim();
    return buttons.find(b => b.type === 'submit' && prefer.test(text(b)))
      || buttons.find(b => prefer.test(text(b)))
      || buttons.find(b => weak.test(text(b)))
      || buttons.find(b => b.type === 'submit')
      || buttons[buttons.length - 1];
  }

  function skip() {
    const root = scope();
    // A typed signature, where the page offers one.
    const typeSig = [...root.querySelectorAll('button, [role=tab], input[type=radio]')].find(b => usable(b) && /typ(e|ing) (it|your|instead)|^type$/i.test((b.innerText || b.closest('label')?.innerText || '').trim()));
    if (typeSig && !typeSig.checked && !typeSig.getAttribute('aria-selected')?.match('true')) typeSig.click();
    fill(root);
    // Initial every face where the page asks for initials.
    for (const b of root.querySelectorAll('[data-action=initial]')) if (usable(b)) b.click();
    setTimeout(() => {
      const b = pick(scope());
      const dlg = document.querySelector('dialog[open]');
      const close = dlg && [...dlg.querySelectorAll('button')].find(x => usable(x) && /close|done|ok|back/i.test(x.innerText || x.getAttribute('aria-label') || ''));
      const target = b || close;
      if (target) { target.scrollIntoView({ block: 'center' }); target.click(); }
      else flash('Nothing to press here');
    }, 60);
  }

  let box;
  function flash(msg) {
    if (!box) return;
    const small = box.querySelector('small');
    small.textContent = msg; small.hidden = false;
    setTimeout(() => { small.textContent = ''; small.hidden = true; }, 1500);
  }
  function mount() {
    box = document.createElement('div');
    box.id = 'dev-skip-box';
    box.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:2147483647;display:flex;flex-direction:column;align-items:flex-end;gap:4px;font:600 14px system-ui,sans-serif';
    box.innerHTML = '<small hidden style="background:#000c;color:#fff;padding:2px 6px;border-radius:4px;font-weight:400"></small><button id="dev-skip" type="button" style="font:inherit;padding:12px 16px;border-radius:24px;border:0;background:#c2185b;color:#fff;box-shadow:0 2px 8px #0005">Skip ▸</button>';
    box.querySelector('button').addEventListener('click', skip);
    document.body.append(box);
  }
  // A modal <dialog> makes the rest of the page inert, so the button follows it inside.
  const follow = () => {
    if (!box) return;
    const dlg = [...document.querySelectorAll('dialog[open]')].pop();
    const home = dlg || document.body;
    if (box.parentElement !== home) home.append(box);
  };
  const start = () => { mount(); new MutationObserver(follow).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] }); };
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
})();
