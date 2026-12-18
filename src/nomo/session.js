const sessions = new Map();
const key = roomId => `nomo_session_${roomId}`;

export function readSession(roomId) {
  if (sessions.has(roomId)) return sessions.get(roomId);
  try { return JSON.parse(sessionStorage.getItem(key(roomId)) || 'null'); }
  catch { return null; }
}

export function saveSession(roomId, session) {
  const previous = readSession(roomId);
  if (previous?.resumeToken === session.resumeToken && previous?.draft) {
    session = { ...session, draft: previous.draft };
  }
  storeSession(roomId, session);
}

function storeSession(roomId, session) {
  sessions.set(roomId, session);
  try { sessionStorage.setItem(key(roomId), JSON.stringify(session)); } catch { /* Memory fallback. */ }
}

// Only restore work belonging to this player, opponent pairing and phase.
export function readDraft(roomId, roundId, phase) {
  const draft = readSession(roomId)?.draft;
  return draft?.roundId === roundId && draft.phase === phase ? draft : null;
}

export function saveDraft(roomId, roundId, phase, entries, pending = false) {
  const session = readSession(roomId);
  if (session) storeSession(roomId, { ...session, draft: { roundId, phase, entries, pending } });
}

export function clearDraft(roomId) {
  const session = readSession(roomId);
  if (session?.draft) storeSession(roomId, { ...session, draft: undefined });
}

export function clearSession(roomId) {
  sessions.delete(roomId);
  try { sessionStorage.removeItem(key(roomId)); } catch { /* Storage may be disabled. */ }
}
