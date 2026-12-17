const assert = require('node:assert/strict');
const { page } = require('./test.cjs');
const tick = () => new Promise(resolve => setImmediate(resolve));
const invalid = () => new Error('Extension context invalidated.');
(async () => {
  const errors = [];
  const logger = { error: (...args) => errors.push(args) };
  for (const options of [
    { sendMessage: () => { throw invalid(); } },
    { get: async () => { throw invalid(); } },
    { get: (() => { let count = 0; return async () => { if (++count === 2) throw invalid(); return {}; }; })() }
  ]) {
    const p = await page({}, 'https://dtf.ru', { ...options, console: logger });
    assert.ok(p.observerHandles.every(o => o.disconnected));
    assert.equal(p.documentHandlers.has('load'), false);
    const result = await p.send('get');
    assert.equal(result.ok, false);
    assert.match(result.error, /Обнови страницу/);
  }
  let expired = false, reads = 0;
  const active = await page({}, 'https://vc.ru', { console: logger, get: async () => {
    reads++;
    if (expired) throw invalid();
    return {};
  } });
  assert.equal((await active.send('get')).ok, true);
  expired = true;
  active.root.setAttribute('data-theme', 'classic');
  active.observers[0]();
  await tick();
  assert.ok(active.observerHandles.every(o => o.disconnected));
  const stoppedAt = reads;
  active.root.setAttribute('data-theme', 'gta');
  active.observers[0]();
  await tick();
  assert.equal(reads, stoppedAt, 'stale observers never call storage again');
  assert.equal((await active.send('get')).ok, false);
  assert.deepEqual(errors, [], 'expected reload lifecycle is not logged as an error');

  const reply = await page({}, 'https://dtf.ru', { console: logger });
  reply.listeners[0]({ target: 'osnova-tokens', type: 'get' }, {}, () => { throw invalid(); });
  await tick();
  assert.ok(reply.observerHandles.every(o => o.disconnected));

  const unrelated = await page({}, 'https://dtf.ru', { console: logger, get: async () => { throw new Error('Storage read failed'); } });
  const result = await unrelated.send('get');
  assert.equal(result.ok, false);
  assert.equal(result.error, 'Storage read failed', 'unrelated failures remain visible');
  assert.equal(errors.length, 1);
  console.log('Passed: reload during startup/read/theme changes/reply; stale observers stop, no unhandled rejection, other failures remain visible.');
})().catch(error => { console.error(error); process.exitCode = 1; });
