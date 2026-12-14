const test = require('node:test');
const assert = require('node:assert');
const app = require('../src/app');

let server, base;
test.before(() => new Promise((r) => { server = app.listen(0, () => { base = `http://127.0.0.1:${server.address().port}`; r(); }); }));
test.after(() => server.close());

test('health endpoint is ok', async () => {
  const body = await (await fetch(`${base}/health`)).json();
  assert.strictEqual(body.status, 'ok');
});

test('home page is served', async () => {
  const res = await fetch(base);
  assert.strictEqual(res.status, 200);
  assert.match(await res.text(), /Little Joys Jar/);
});

test('can add, list and delete a joy', async () => {
  const post = await fetch(`${base}/api/joys`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: 'warm chai', color: 'pink' }) });
  assert.strictEqual(post.status, 201);
  const joy = await post.json();
  const list = await (await fetch(`${base}/api/joys`)).json();
  assert.ok(list.find((j) => j.id === joy.id));
  const del = await fetch(`${base}/api/joys/${joy.id}`, { method: 'DELETE' });
  assert.strictEqual(del.status, 204);
});

test('empty joy is rejected', async () => {
  const res = await fetch(`${base}/api/joys`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: '  ' }) });
  assert.strictEqual(res.status, 400);
});
