const assert = require('node:assert/strict');
const {test} = require('node:test');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const net = require('node:net');

test('access code admits 50 logins and rejects the 51st', async () => {
  const probe = net.createServer();
  probe.listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const port = probe.address().port;
  probe.close();
  await once(probe, 'close');
  const password = 'test-only-access-code-32-characters';
  const server = spawn(process.execPath, ['northstar-server.js'], {
    cwd: __dirname,
    env: {...process.env, NODE_ENV:'production', NORTHSTAR_PORT:String(port), DEMO_ACCESS_PASSWORD:password, DEMO_ACCESS_LIMIT:'50', DATABASE_URL:''},
    stdio:'ignore'
  });
  try {
    let ready = false;
    for (let i = 0; i < 50; i++) {
      try {
        const response = await fetch(`http://127.0.0.1:${port}/health`);
        if (response.ok) { ready = true; break; }
      } catch {}
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    assert.equal(ready, true, 'server did not start');
    for (let i = 0; i < 50; i++) {
      const response = await fetch(`http://127.0.0.1:${port}/access`, {
        method:'POST',
        headers:{'content-type':'application/x-www-form-urlencoded'},
        body:new URLSearchParams({password}),
        redirect:'manual'
      });
      assert.equal(response.status, 303, `login ${i + 1}`);
    }
    const last = await fetch(`http://127.0.0.1:${port}/access`, {
      method:'POST', headers:{'content-type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams({password}), redirect:'manual'
    });
    assert.equal(last.status, 403);
    assert.match((await last.json()).error, /50 lượt/);
  } finally {
    server.kill();
  }
});
