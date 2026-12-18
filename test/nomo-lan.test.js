import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { io } from 'socket.io-client';
import { createServer } from 'vite';
import { inviteUrls } from '../server/dev-nomo-plugin.mjs';
import { clearDraft, clearSession, readDraft, saveDraft, saveSession } from '../src/nomo/session.js';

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
  const html = await page.text();
  assert.match(html, /src\/nomo\/main\.jsx/);
  assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic/);

  const alice = io(origin, { transports: ['websocket'], reconnection: false });
  const bob = io(origin, { transports: ['polling'], reconnection: false });
  t.after(() => { alice.disconnect(); bob.disconnect(); });
  await Promise.all([once(alice, 'connect'), once(bob, 'connect')]);

  const aliceJoined = once(alice, 'room_session');
  alice.emit('join_room', { roomId, username: 'Alice', mode: 'create' });
  assert.equal((await aliceJoined)[0].roomId, roomId);

  const aliceReady = once(alice, 'game_start_selection');
  const bobReady = once(bob, 'game_start_selection');
  bob.emit('join_room', { roomId, username: 'Bob', mode: 'join' });
  const [[aliceRound], [bobRound]] = await Promise.all([aliceReady, bobReady]);
  assert.ok(aliceRound.questions.length > 0);
  assert.deepEqual(aliceRound.questions, bobRound.questions);
  assert.ok(aliceRound.roundId);
  assert.equal(aliceRound.roundId, bobRound.roundId);
});

test('laptop invites prefer Wi-Fi to virtual adapters and ignore link-local addresses', () => {
  const urls = ['172.30.0.1', '169.254.2.1', '192.168.0.4'].map(ip => `http://${ip}:5180/`);
  assert.deepEqual(inviteUrls(urls, {
    'vEthernet (WSL)': [{ address: '172.30.0.1' }],
    'Wi-Fi': [{ address: '192.168.0.4' }]
  }), [urls[2], urls[0]]);
});

test('drafts survive a resumed session but never cross players, rounds or phases', t => {
  const roomId = 'DRAFT';
  t.after(() => clearSession(roomId));
  const session = { roomId, username: 'Alice', resumeToken: 'token' };
  saveSession(roomId, session);
  const entries = [{ id: 1, answer: 'A' }];
  saveDraft(roomId, 'one', 'selecting', entries, true);
  saveSession(roomId, { ...session });
  assert.deepEqual(readDraft(roomId, 'one', 'selecting').entries, entries);
  assert.equal(readDraft(roomId, 'one', 'selecting').pending, true);
  assert.equal(readDraft(roomId, 'two', 'selecting'), null);
  assert.equal(readDraft(roomId, 'one', 'playing'), null);
  saveSession(roomId, { ...session, resumeToken: 'replacement' });
  assert.equal(readDraft(roomId, 'one', 'selecting'), null);
  saveDraft(roomId, 'two', 'playing', []);
  clearDraft(roomId);
  assert.equal(readDraft(roomId, 'two', 'playing'), null);
});

test('standard Vite development does not serve the Nomo multiplayer endpoint', async t => {
  const origin = await startVite(t, 'development');
  const page = await fetch(`${origin}/nomo?room=TEST`);
  assert.doesNotMatch(await page.text(), /src\/nomo\/main\.jsx/);
  const response = await fetch(`${origin}/socket.io/?EIO=4&transport=polling`, { headers: { accept: 'application/json' } });
  assert.equal(response.status, 404);
  await response.text();
});
