// <faq-assistant faq="widget/faq.json"></faq-assistant>
// Answers from the FAQ in the browser. With endpoint="https://..." it asks your own server when the FAQ has no safe answer.
import { createMatcher } from './matcher.js';

const CSS = `
:host{--accent:#FFC66B;--ink:#1B1830;--paper:#fff;--soft:#EFEDF6;position:fixed;right:1.25rem;bottom:1.25rem;z-index:1000;font:400 1rem/1.5 Figtree,system-ui,sans-serif;color:var(--ink)}
*{box-sizing:border-box}button,input{font:inherit;color:inherit}:focus-visible{outline:3px solid #6C5CE0;outline-offset:2px}
.open{display:flex;align-items:center;gap:.6rem;border:0;background:var(--accent);font-weight:700;padding:.85rem 1.25rem;border-radius:999px;cursor:pointer;box-shadow:0 8px 28px rgba(0,0,0,.35)}
.panel{width:min(380px,calc(100vw - 2.5rem));height:min(580px,calc(100dvh - 2.5rem));background:var(--paper);border-radius:18px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 18px 60px rgba(0,0,0,.45)}
[hidden]{display:none!important}
header{background:var(--ink);color:#fff;padding:.9rem 1rem;display:flex;justify-content:space-between;align-items:center}header b{display:block}header small{color:#CFCAE6}
.close{background:none;border:0;color:#fff;width:44px;height:44px;border-radius:10px;cursor:pointer;font-size:1.5rem;line-height:1}
.log{flex:1;overflow:auto;padding:1rem;display:flex;flex-direction:column;gap:.6rem;margin:0}
.msg{max-width:86%;padding:.65rem .9rem;border-radius:14px;margin:0;white-space:pre-line;overflow-wrap:anywhere}.bot{background:var(--soft);border-bottom-left-radius:4px;align-self:start}.me{background:var(--ink);color:#fff;border-bottom-right-radius:4px;align-self:end}
.picks{display:flex;flex-wrap:wrap;gap:.45rem}.picks button{background:#fff;border:1.5px solid #6B6590;border-radius:999px;padding:.4rem .8rem;cursor:pointer;text-align:left;font-size:.95rem}.picks button:hover{background:var(--soft)}
form{display:flex;gap:.5rem;padding:.8rem;border-top:1px solid #DDD9EB}input{flex:1;min-width:0;border:1.5px solid #6B6590;border-radius:10px;padding:.6rem .8rem}form button{border:0;background:var(--accent);font-weight:700;border-radius:10px;padding:0 1.1rem;cursor:pointer}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;

class FaqAssistant extends HTMLElement {
  async connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style>
      <button class="open" aria-expanded="false"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 3h16v11H9l-4 4v-4H2z" fill="currentColor"/></svg>Ask a question</button>
      <section class="panel" role="dialog" aria-label="Questions and answers" hidden>
        <header><span><b class="name"></b><small>Automatic answers from our FAQ</small></span><button class="close" aria-label="Close">&times;</button></header>
        <div class="log" role="log" aria-live="polite" tabindex="0"></div>
        <form><label class="sr" for="q">Your question</label><input id="q" maxlength="300" autocomplete="off" placeholder="Write your question"><button>Send</button></form>
      </section>`;
    this.$ = s => root.querySelector(s);
    this.$('.open').onclick = () => this.toggle(true);
    this.$('.close').onclick = () => this.toggle(false);
    root.addEventListener('keydown', e => { if (e.key === 'Escape') this.toggle(false); });
    this.$('form').onsubmit = e => { e.preventDefault(); const q = this.$('input').value.trim(); if (q && !this.busy) { this.$('input').value = ''; this.ask(q); } };
    try {
      const res = await fetch(this.getAttribute('faq'));
      if (!res.ok) throw new Error(res.status);
      this.faq = await res.json();
    } catch { this.hidden = true; console.error('faq-assistant: the FAQ file could not be loaded'); return; }
    this.match = createMatcher(this.faq.items);
    this.$('.name').textContent = this.faq.shop;
    this.say(this.faq.greeting);
    this.picks(['delivery-time', 'returns', 'bulb'].map(id => this.faq.items.find(i => i.id === id)).filter(Boolean));
  }
  toggle(open) {
    this.$('.panel').hidden = !open; this.$('.open').hidden = open; this.$('.open').setAttribute('aria-expanded', open);
    (open ? this.$('input') : this.$('.open')).focus();
  }
  say(text, who = 'bot') {
    const p = Object.assign(document.createElement('p'), { className: `msg ${who}`, textContent: text }); // textContent, so input can never become HTML
    this.$('.log').append(p); this.scroll(p); return p;
  }
  picks(items) {
    if (!items.length) return;
    const box = Object.assign(document.createElement('div'), { className: 'picks' });
    box.append(...items.map(i => Object.assign(document.createElement('button'), { type: 'button', textContent: i.q, onclick: () => { if (!this.busy) this.ask(i.q); } })));
    this.$('.log').append(box); this.scroll(box);
  }
  scroll(el) { this.$('.log').scrollTop = el.offsetTop; }
  async ask(question) {
    this.busy = true;
    this.say(question, 'me');
    const hit = this.match(question);
    if (hit.item) { this.say(hit.item.a); this.busy = false; return; }
    const endpoint = this.getAttribute('endpoint');
    if (endpoint) {
      const wait = this.say('One moment...');
      try {
        const res = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question }), signal: AbortSignal.timeout(25000) });
        if (!res.ok) throw new Error(res.status);
        const { answer } = await res.json();
        if (!answer) throw new Error('empty');
        wait.textContent = answer; this.busy = false; return;
      } catch { wait.remove(); } // server down: go on without it
    }
    this.say(hit.others.length ? 'I am not sure what you mean. Is it one of these?' : `I do not have an answer to that. ${this.faq.contact}`);
    this.picks(hit.others);
    this.busy = false;
  }
}
customElements.define('faq-assistant', FaqAssistant);
