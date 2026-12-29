import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.mjs';

const faq = { shop: 'Test shop', contact: 'Write to us.', items: [{ q: 'Open?', a: 'Yes.' }] };
async function run(client, fn) {
  const app = createApp({ client, faq, model: 'test-model', origin: 'https://shop.example' }).listen(0);
  await new Promise(r => app.once('listening', r));
  const url = `http://127.0.0.1:${app.address().port}/api/ask`;
  try { await fn(body => fetch(url, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) }), url); } finally { app.close(); app.closeAllConnections(); }
}
const fake = reply => { const seen = []; return { seen, beta: { messages: { create: async p => { seen.push(p); if (reply instanceof Error) throw reply; return reply; } } } }; };
const ok = { stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: 'We are open.' }] };

test('answers with the FAQ in the system prompt', async () => {
  const c = fake(ok);
  await run(c, async ask => {
    const res = await ask({ question: ' Are you open? ' });
    assert.deepEqual(await res.json(), { answer: 'We are open.' });
    assert.equal(res.headers.get('access-control-allow-origin'), 'https://shop.example');
    assert.match(c.seen[0].system, /Q: Open\?\nA: Yes\./);
    assert.equal(c.seen[0].messages[0].content, 'Are you open?');
  });
});
test('refuses bad input without calling the AI', async () => {
  const c = fake(ok);
  await run(c, async (ask, url) => {
    for (const b of ['no json', {}, { question: '' }, { question: 5 }, { question: 'x'.repeat(301) }]) assert.equal((await ask(b)).status, 400);
    assert.equal((await fetch(url)).status, 404);
    assert.equal(c.seen.length, 0);
  });
});
test('limits questions per minute', async () => {
  await run(fake(ok), async ask => { let last; for (let i = 0; i < 11; i++) last = await ask({ question: 'Open?' }); assert.equal(last.status, 429); });
});
test('hides errors and refusals from the visitor', async () => {
  for (const r of [Object.assign(new Error('secret detail'), { status: 500 }), { stop_reason: 'refusal', content: [] }, { ...ok, stop_reason: 'max_tokens' }])
    await run(fake(r), async ask => { const res = await ask({ question: 'Open?' }); assert.equal(res.status, 502); assert.doesNotMatch(await res.text(), /secret/); });
});
