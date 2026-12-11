async function test() {
  console.log('Hitting /api/assistant ...');
  try {
    const r = await fetch('http://localhost:3000/api/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'What events are happening at Rungta University?', history: [], currentPage: '/' }),
      signal: AbortSignal.timeout(40000)
    });
    const data = await r.json();
    console.log('HTTP status:', r.status);
    console.log('poweredBy:', data.poweredBy);
    console.log('reply:', data.reply);
    console.log('links:', JSON.stringify(data.links));
    if (data.error) console.log('error field:', data.error);
  } catch (e) {
    console.error('FAILED:', e.message);
  }
}
test();
