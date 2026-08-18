// ai.js — the Chronicler. Underlore's narrator layer.
//
// Two providers:
//   echo  — deterministic offline lore generator (default). Same run + event
//           => same line. No network. Used by tests and offline play.
//   llm   — any OpenAI-compatible chat endpoint (OpenAI, Groq, OpenRouter,
//           LM Studio, llama.cpp server, ...). Activated by env:
//             UNDERLORE_AI=url            e.g. https://api.groq.com/openai/v1
//             UNDERLORE_MODEL=llama-3.3-70b-versatile
//             UNDERLORE_API_KEY=...       (or OPENAI_API_KEY)
//           There is also an automatic middle rung: if the env vars are set
//           the game uses llm mode even when code asks for auto.
//
// The Chronicler NEVER blocks or breaks the game: if the endpoint fails or
// answers slow, we fall back to echo lines for that event and keep playing.

import { ECHO_LINES } from './data.js';

export function templateLine(lines, vars, rng) {
  const arr = lines || [];
  if (!arr.length) return '';
  const fold = Object.entries(vars || {})
    .filter(([, v]) => Number.isFinite(v))
    .reduce((a, [, v]) => (a + Math.floor(v)) >>> 0, 1);
  const pickIdx = (fold + Math.floor(rng.float() * arr.length)) % arr.length;
  let line = arr[pickIdx];
  if (!line) return '';
  for (const [k, v] of Object.entries(vars || {})) {
    line = line.replaceAll(`{{${k}}}`, String(v));
  }
  return line;
}

export class Chronicler {
  constructor({ mode = 'auto', rng, runId, seed, baseUrl, apiKey, model, fetchImpl, timeoutMs = 6000 } = {}) {
    this.rng = rng;
    this.runId = runId;
    this.seed = seed;
    this.mode = mode;
    this.baseUrl = baseUrl || process.env.UNDERLORE_AI || '';
    this.apiKey = apiKey || process.env.UNDERLORE_API_KEY || process.env.OPENAI_API_KEY || '';
    this.model = model || process.env.UNDERLORE_MODEL || '';
    this.fetchImpl = fetchImpl || ((...a) => fetch(...a));
    this.timeoutMs = timeoutMs;
    this.llmActive = false;
    if (mode === 'llm') {
      if (!this.baseUrl) throw new Error('Chronicler: llm mode requires UNDERLORE_AI (base url)');
      this.llmActive = true;
    } else if (mode === 'auto') {
      this.llmActive = Boolean(this.baseUrl && this.model);
    }
  }

  get activeProvider() { return this.llmActive ? 'llm' : 'echo'; }

  // Synchronous deterministic line — always available, used as fallback.
  echo(type, vars = {}) {
    return templateLine(ECHO_LINES[type], vars, this.rng);
  }

  // Synchronous narration (echo) or async LLM narration.
  // Callers may call either way; narrateSync always works.
  narrateSync(type, vars = {}) {
    return this.echo(type, vars);
  }

  async narrate(type, vars = {}, context = {}) {
    if (!this.llmActive) return this.echo(type, vars);
    try {
      const line = await this._callLLM(type, vars, context);
      if (line && typeof line === 'string' && line.trim()) {
        return line.trim().slice(0, 400);
      }
    } catch { /* fall through to echo */ }
    return this.echo(type, vars);
  }

  async _callLLM(type, vars, context) {
    const system = [
      'You are the Chronicler of Underlore, a dark-wit narrator for a terminal roguelike.',
      'Reply with ONE line of atmospheric narration. No preamble, no quotes, no markdown.',
      'Max 30 words. Deadpan, literary, slightly menacing. Never break character, never mention being an AI.',
    ].join(' ');
    const user = JSON.stringify({ event: type, vars, context });
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), this.timeoutMs);
    try {
      const res = await this.fetchImpl(`${this.baseUrl.replace(/\/$/, '')}/chat/completions`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(this.apiKey ? { authorization: `Bearer ${this.apiKey}` } : {}),
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
          max_tokens: 90,
          temperature: 0.9,
        }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(`chronicler http ${res.status}`);
      const data = await res.json();
      return data?.choices?.[0]?.message?.content || '';
    } finally {
      clearTimeout(timer);
    }
  }
}
