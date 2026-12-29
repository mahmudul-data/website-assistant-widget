import fs from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';
import { createApp } from './app.mjs';

const faq = JSON.parse(fs.readFileSync(new URL('../widget/faq.json', import.meta.url), 'utf8'));
const client = new Anthropic({ timeout: 20_000, maxRetries: 1 }); // reads ANTHROPIC_API_KEY from the environment
const port = Number(process.env.PORT ?? 8787);
createApp({ client, faq, model: process.env.MODEL ?? 'claude-opus-5-6', origin: process.env.ALLOWED_ORIGIN ?? 'http://localhost:8000' })
  .listen(port, () => console.log(`Listening on http://localhost:${port}/api/ask`));
