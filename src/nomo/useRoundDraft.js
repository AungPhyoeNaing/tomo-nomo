import { useEffect, useState } from 'react';
import { readDraft, saveDraft } from './session';
import socket from './socket';

export default function useRoundDraft(roomId, round, phase, ready) {
  const [draft, setDraft] = useState(() => readDraft(roomId, round.roundId, phase) || {
    entries: [], pending: false
  });
  const { entries, pending } = draft;
  const [slow, setSlow] = useState(false);

  function update(entries, pending = false) {
    saveDraft(roomId, round.roundId, phase, entries, pending);
    setDraft({ entries, pending });
  }

  // Each new prompt is confirmation that this round still needs our answers.
  // Never use Socket.IO's offline send buffer, which flushes before join_room.
  useEffect(() => {
    setSlow(false);
    if (!pending || !ready || !socket.connected) return;
    const payload = { roomId, roundId: round.roundId };
    if (phase === 'selecting') {
      socket.emit('submit_selection', { ...payload, selectedQuestions: entries });
    } else {
      socket.emit('submit_answers', { ...payload, answers: entries });
    }
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(timer);
  }, [roomId, round, phase, ready, pending, entries]);

  return { entries, pending, update, slow };
}
