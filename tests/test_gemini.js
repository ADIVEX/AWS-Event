const { loadEnv } = require('../lib/env');
loadEnv();
const key = (process.env.GEMINI_API_KEY || '').trim();

console.log('Testing gemini-flash-latest...');

fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodeURIComponent(key)}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    systemInstruction: { parts: [{ text: 'You are a campus event assistant. Always reply in JSON: {"reply":"string","links":[]}' }] },
    contents: [{ role: 'user', parts: [{ text: 'What events are happening at Rungta University?' }] }],
    generationConfig: { temperature: 0.4, maxOutputTokens: 256, responseMimeType: 'application/json' }
  })
})
  .then(r => r.json())
  .then(d => {
    const text = d?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (text) {
      console.log('SUCCESS - Reply:', text.slice(0, 300));
    } else {
      console.log('FAIL - Response:', JSON.stringify(d).slice(0, 400));
    }
  })
  .catch(e => console.error('Network error:', e.message));
