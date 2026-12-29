import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createMatcher, oneTypo } from '../widget/matcher.js';

const faq = JSON.parse(fs.readFileSync(new URL('../widget/faq.json', import.meta.url), 'utf8'));
const match = createMatcher(faq.items);

test('every FAQ question finds its own answer', () => faq.items.forEach(i => assert.equal(match(i.q).item?.id, i.id, i.q)));

const ASKED = {
  'when will my lamp ship': 'delivery-time', 'is shipping free?': 'delivery-cost', 'do you ship overseas': 'delivery-abroad', 'my parcel is late': 'track', 'I want a refund': 'returns',
  'the glass is cracked': 'damaged', 'what light bulb do I need': 'bulb', 'is it dimmable': 'dim', 'can I put it in the bathroom': 'outside', 'how to wash the shade': 'clean',
  'do you have a garantee': 'warranty', 'can i pay by credit card': 'pay', 'is the balcony ok': 'outside'
};
for (const [q, id] of Object.entries(ASKED)) test(`"${q}" -> ${id}`, () => assert.equal(match(q).item?.id, id));

test('does not guess when the question is about something else', () => {
  for (const q of ['do you sell bicycles', 'who is the president', 'asdf', '???', '', 'tell me a joke']) assert.equal(match(q).item, null, q);
});
test('typing mistakes', () => {
  assert.ok(oneTypo('delivery', 'delivrey')); assert.ok(oneTypo('bulb', 'bulbb')); assert.ok(!oneTypo('lamp', 'desk'));
});
