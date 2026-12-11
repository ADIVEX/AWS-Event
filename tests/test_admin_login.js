async function testLogin(email, password, label) {
  const r = await fetch('http://localhost:3000/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await r.json();
  if (r.ok) {
    console.log(`✅ ${label}: login OK — role: ${data.admin?.role}`);
  } else {
    console.log(`❌ ${label}: ${data.error}`);
  }
}

(async () => {
  await testLogin('admin@rungta.ac.in',       'change-this-strong-password',       'Super Admin');
  await testLogin('coordinator@rungta.ac.in', 'change-this-coordinator-password',  'Coordinator');
  await testLogin('admin@rungta.ac.in',       'wrongpassword',                     'Bad password');
})();
