// 1.0.8 proof — phase 2: after a server restart, the new password still works
const BASE = 'http://127.0.0.1:8090/';
const login = async (u, p) => { const r = await fetch(BASE + 'api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: u, pass: p }) }); let b = null; try { b = await r.json(); } catch (e) {} return { status: r.status, body: b }; };
(async () => {
  const out = []; const R = (n, ok, x) => out.push((ok ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' :: ' + JSON.stringify(x) : ''));
  const g1 = await login('gama', 'G1-pass');
  const g2 = await login('gama', 'G2-pass');
  R('after restart: first password G1 still refused', g1.status === 401, { status: g1.status });
  R('after restart: new password G2 still works', g2.status === 200 && !!g2.body.token, { status: g2.status });
  if (g2.body && g2.body.token) {
    const r = await fetch(BASE + 'api/state', { headers: { 'Authorization': 'Bearer ' + g2.body.token } });
    const j = await r.json();
    const row = ((j.data && j.data.signup) || []).filter(x => String(x.user_name || '').toLowerCase() === 'gama')[0] || {};
    R('the gama row in central state carries a real hash, not the default', /^[0-9a-f]{64}$/.test(String(row.user_password || '')), { len: String(row.user_password || '').length });
    R('gama_default_pw flag cleared in central state', String(((j.data && j.data.app_data) || [{}])[0].gama_default_pw) === '0', {});
  }
  console.log(out.join('\n'));
})();
