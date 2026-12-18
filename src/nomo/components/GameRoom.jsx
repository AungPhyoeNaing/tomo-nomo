import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import socket from '../socket';
import QuestionSelection from './QuestionSelection';
import Quiz from './Quiz';
import Results from './Results';
import RoomInvite from './RoomInvite';
import { clearDraft, readSession, saveSession, clearSession } from '../session';

const STAGES = [
  { id: 'waiting', label: '1. Lobby' },
  { id: 'selecting', label: '2. Pick Truths' },
  { id: 'playing', label: '3. Guess Quiz' },
  { id: 'results', label: '4. Results' }
];

const GameRoom = () => {
  const { roomId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const normalizedRoomId = String(roomId || '').toUpperCase().trim();
  const username = (location.state?.username || readSession(normalizedRoomId)?.username || '').trim();
  const [players, setPlayers] = useState([]);
  const [gameState, setGameState] = useState('waiting');
  const [selection, setSelection] = useState(null);
  const [quizData, setQuizData] = useState(null);
  const [gameOverData, setGameOverData] = useState(null);
  const [networkUrls, setNetworkUrls] = useState([]);
  const [connectionError, setConnectionError] = useState('');
  const [actionError, setActionError] = useState('');
  const [ready, setReady] = useState(false);
  const mode = location.state?.mode || 'join';

  useEffect(() => {
    document.querySelector('.nomo-scroll-wrapper')?.scrollTo({ top: 0, behavior: 'instant' });
  }, [gameState, normalizedRoomId]);

  useEffect(() => {
    const lobby = normalizedRoomId ? `/nomo?room=${encodeURIComponent(normalizedRoomId)}` : '/nomo';
    if (!username) {
      navigate(lobby, { replace: true });
      return;
    }

    const handleSocketError = error => {
      const session = readSession(normalizedRoomId);
      const resuming = session?.username === username;
      if (resuming) clearSession(normalizedRoomId);
      navigate(lobby, { replace: true, state: { username, error, mode: resuming ? 'join' : mode } });
    };

    const handleConnect = () => {
      const session = readSession(normalizedRoomId);
      const resumeToken = session?.username === username ? session.resumeToken : undefined;
      socket.emit('join_room', {
        username, roomId: normalizedRoomId, resumeToken, mode: resumeToken ? 'resume' : mode
      });
    };

    const handleDisconnect = () => {
      setReady(false);
      setConnectionError('Reconnecting… Your place is held for two minutes.');
    };
    const handleConnectError = () => {
      setReady(false);
      setConnectionError(`Retrying ${window.location.host}. Check that both phones and the laptop are on the same Wi-Fi.`);
    };
    const retry = () => {
      if (!document.hidden && !socket.connected) socket.connect();
    };
    const showPhase = phase => {
      setReady(true);
      setConnectionError('');
      setActionError('');
      setGameState(phase);
      if (phase !== 'selecting' && phase !== 'playing') clearDraft(normalizedRoomId);
    };

    window.addEventListener('online', retry);
    document.addEventListener('visibilitychange', retry);
    socket.on('error', handleSocketError);
    socket.on('connect_error', handleConnectError);
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('lan_urls', setNetworkUrls);
    socket.on('room_session', session => saveSession(normalizedRoomId, session));
    socket.on('action_error', setActionError);

    socket.on('room_data', data => {
      setPlayers(data.players);
      if (data.gameState === 'waiting') {
        showPhase('waiting');
        setSelection(null);
        setQuizData(null);
        setGameOverData(null);
      }
    });

    // Only the server's phase event permits sending a pending submission.
    socket.on('game_start_selection', data => {
      setSelection(data);
      showPhase('selecting');
    });
    socket.on('waiting_for_opponent', () => showPhase('waiting_others'));
    socket.on('start_quiz', data => {
      setQuizData(data);
      showPhase('playing');
    });
    socket.on('waiting_results', () => showPhase('waiting_results'));
    socket.on('game_over', data => {
      setGameOverData(data);
      setPlayers(data.players);
      showPhase('results');
    });

    if (socket.connected) handleConnect();
    else socket.connect();

    return () => {
      window.removeEventListener('online', retry);
      document.removeEventListener('visibilitychange', retry);
      socket.off('error', handleSocketError);
      socket.off('connect_error', handleConnectError);
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('lan_urls', setNetworkUrls);
      socket.off('room_session');
      socket.off('action_error', setActionError);
      socket.off('room_data');
      socket.off('game_start_selection');
      socket.off('waiting_for_opponent');
      socket.off('start_quiz');
      socket.off('waiting_results');
      socket.off('game_over');
      socket.disconnect();
    };
  }, [username, normalizedRoomId, mode, navigate]);

  const handleLeave = () => {
    const finish = () => {
      clearSession(normalizedRoomId);
      navigate('/nomo', { replace: true });
    };
    if (ready && socket.connected) socket.timeout(1500).emit('leave_room', { roomId: normalizedRoomId }, finish);
    else finish();
  };

  const opponent = players.find(p => p.username !== username);

  const notice = connectionError || actionError || (opponent?.connected === false && gameState !== 'results'
    ? `Waiting for ${opponent.username} to reconnect. Their place is held for two minutes.`
    : '');

  // Active step calculation
  const getActiveStep = () => {
    if (gameState === 'waiting') return 0;
    if (gameState === 'selecting' || gameState === 'waiting_others') return 1;
    if (gameState === 'playing' || gameState === 'waiting_results') return 2;
    if (gameState === 'results') return 3;
    return 0;
  };

  return (
    <div data-arcade-panel="room" className="w-full max-w-4xl mx-auto space-y-6">
      {notice && (
        <div role="alert" className="fixed top-1 inset-x-2 mx-auto max-w-md z-50 break-words rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-2 text-center text-sm font-bold text-amber-800 shadow-sm">
          {notice}
        </div>
      )}

      {/* Top Game Header Bar */}
      <motion.div
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="nomo-room-header flex flex-wrap items-center justify-between gap-2 p-3 border-2 shadow-lg"
      >
        <div className="min-w-0 px-2 font-mono font-black text-sky-800 dark:text-sky-300 text-sm tracking-wider select-all">
          {normalizedRoomId}
        </div>

        {/* Game Stage Stepper */}
        <div className="hidden md:flex items-center gap-1.5 text-xs font-black">
          {STAGES.map((s, idx) => {
            const isActive = idx === getActiveStep();
            const isDone = idx < getActiveStep();
            return (
              <div
                key={s.id}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-sm'
                    : isDone
                    ? 'bg-sky-100/80 text-sky-700 dark:bg-slate-800/80 dark:text-sky-300'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {s.label}
              </div>
            );
          })}
        </div>

        <button
          onClick={handleLeave}
          className="text-xs font-black px-3 min-h-11"
        >
          Leave Room
        </button>
      </motion.div>

      {/* Main Content View Switcher */}
      <div className="w-full">
        {/* WAITING FOR PLAYER 2 LOBBY */}
        {gameState === 'waiting' && (players.length === 0
          ? <p role="status" className="text-center py-8">Connecting to the game…</p>
          : <RoomInvite roomId={normalizedRoomId} username={username} networkUrls={networkUrls} />
        )}

        {/* SELECTING QUESTIONS */}
        {gameState === 'selecting' && (
          <QuestionSelection
            roomId={normalizedRoomId}
            key={selection.roundId}
            data={selection}
            ready={ready}
          />
        )}

        {/* WAITING FOR OPPONENT TO FINISH SELECTING */}
        {gameState === 'waiting_others' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="nomo-card rounded-[36px] p-8 sm:p-12 text-center space-y-6 max-w-lg mx-auto shadow-2xl"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-100 to-sky-200 dark:from-cyan-950/40 dark:to-sky-900/40 border-2 border-cyan-300 dark:border-cyan-700 flex items-center justify-center mx-auto text-sky-600 dark:text-sky-300 shadow-inner">
              <span className="text-2xl font-black">✓</span>
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100 font-['Fredoka']">
                10 Truths Locked In!
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-semibold max-w-sm mx-auto">
                Waiting for <strong className="text-sky-600 dark:text-sky-400 font-black">{opponent?.username || 'your friend'}</strong> to finish selecting...
              </p>
            </div>
            <div className="p-3.5 bg-sky-50 dark:bg-slate-800 rounded-2xl border border-sky-200 dark:border-slate-700 text-xs text-sky-800 dark:text-sky-300 font-bold">
              Next up: Guess what your friend chose about themselves.
            </div>
          </motion.div>
        )}

        {/* QUIZ ANSWERING PHASE */}
        {gameState === 'playing' && quizData && (
          <Quiz
            roomId={normalizedRoomId}
            key={quizData.roundId}
            data={quizData}
            ready={ready}
          />
        )}

        {/* WAITING FOR OPPONENT TO FINISH QUIZ */}
        {gameState === 'waiting_results' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="nomo-card rounded-[36px] p-8 sm:p-12 text-center space-y-6 max-w-lg mx-auto shadow-2xl"
          >
            <div className="w-16 h-16 rounded-2xl bg-sky-100 dark:bg-sky-950/40 border-2 border-sky-300 dark:border-sky-700 flex items-center justify-center mx-auto shadow-inner">
              <div className="w-8 h-8 border-3 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100 font-['Fredoka']">
                Quiz Submitted!
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-semibold max-w-sm mx-auto">
                Calculating results... Waiting for <strong className="text-sky-600 dark:text-sky-400 font-black">{opponent?.username || 'your friend'}</strong> to complete their quiz.
              </p>
            </div>
          </motion.div>
        )}

        {/* RESULTS SCREEN */}
        {gameState === 'results' && gameOverData && (
          <Results
            players={gameOverData.players}
            selections={gameOverData.selections}
            myUsername={username}
            roomId={normalizedRoomId}
          />
        )}
      </div>
    </div>
  );
};

export default GameRoom;
