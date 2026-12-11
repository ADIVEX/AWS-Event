const { loadEnv } = require('../lib/env');
loadEnv();
const key = (process.env.GEMINI_API_KEY || '').trim();

const models = [
  'gemini-flash-latest',
  'gemini-flash-lite-latest',
  'gemini-pro-latest',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-pro',
  'gemma-4-26b-a4b-it',
  'gemma-4-31b-it',
];

async function tryModel(name) {
  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${name}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'Reply with one word: hello' }] }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 10 }
        })
      }
    );
    const d = await r.json();
    const text = d?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (text) {
      console.log(`✅ ${name}: "${text.trim()}"`);
    } else {
      const code = d?.error?.code;
      const msg  = d?.error?.message || JSON.stringify(d).slice(0, 80);
      console.log(`❌ ${name}: [${code}] ${msg}`);
    }
  } catch (e) {
    console.log(`💥 ${name}: ${e.message}`);
  }
}

(async () => {
  for (const m of models) await tryModel(m);
})();
