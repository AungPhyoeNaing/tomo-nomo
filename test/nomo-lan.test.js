import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { io } from 'socket.io-client';
import { createServer } from 'vite';

async function startVite(t, mode) {
  const vite = await createServer({ mode, logLevel: 'silent', server: { host: '127.0.0.1', port: 0 } });
  t.after(() => vite.close());
  await vite.listen();
  return `http://127.0.0.1:${vite.httpServer.address().port}`;
}

test('Nomo LAN mode serves rooms and connects two players on the Vite port', { timeout: 15000 }, async t => {
  const origin = await startVite(t, 'nomo-lan');
  const roomId = 'LAN-123';
  const page = await fetch(`${origin}/nomo/game/${roomId}`);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /id="root"/);

  const alice = io(origin, { reconnection: false });
  const bob = io(origin, { reconnection: false });
  t.after(() => { alice.disconnect(); bob.disconnect(); });
  await Promise.all([once(alice, 'connect'), once(bob, 'connect')]);

  const aliceJoined = once(alice, 'room_session');
  alice.emit('join_room', { roomId, username: 'Alice' });
  assert.equal((await aliceJoined)[0].roomId, roomId);

  const aliceReady = once(alice, 'game_start_selection');
  const bobReady = once(bob, 'game_start_selection');
  bob.emit('join_room', { roomId, username: 'Bob' });
  const [[aliceRound], [bobRound]] = await Promise.all([aliceReady, bobReady]);
  assert.ok(aliceRound.questions.length > 0);
  assert.deepEqual(aliceRound.questions, bobRound.questions);
});

test('standard Vite development does not serve the Nomo multiplayer endpoint', async t => {
  const origin = await startVite(t, 'development');
  const response = await fetch(`${origin}/socket.io/?EIO=4&transport=polling`, { headers: { accept: 'application/json' } });
  assert.equal(response.status, 404);
  await response.text();
});
