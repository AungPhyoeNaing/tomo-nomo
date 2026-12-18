import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import NomoHeroSection from './HeroSection';
import GameTicketFrame from './GameTicketFrame';

const EXPO_OUT = [0.16, 1, 0.3, 1];

const generateFriendlyRoomId = () => {
  const prefixes = ['NOMO', 'SOUL', 'DESTINY', 'BOND', 'STAR'];
  const values = crypto.getRandomValues(new Uint32Array(2));
  const prefix = prefixes[values[0] % prefixes.length];
  const num = 100000 + values[1] % 900000;
  return `${prefix}-${num}`;
};

const JoinGame = () => {
  const [searchParams] = useSearchParams();
  const roomParam = searchParams.get('room') || '';

  const { state } = useLocation();
  const [mode, setMode] = useState(state?.mode || (roomParam ? 'join' : 'create'));
  const [username, setUsername] = useState(state?.username || '');
  const [createdCode, setCreatedCode] = useState(generateFriendlyRoomId);
  const [joinCode, setJoinCode] = useState(roomParam.toUpperCase());
  const roomId = mode === 'create' ? createdCode : joinCode;
  const [error, setError] = useState(state?.error || '');
  const navigate = useNavigate();

  useEffect(() => {
    document.querySelector('.nomo-scroll-wrapper')?.scrollTo({ top: 0, behavior: 'instant' });
    if (roomParam) setJoinCode(roomParam.toUpperCase());
  }, [roomParam]);

  const handleRandomize = () => {
    setCreatedCode(generateFriendlyRoomId());
    setError('');
  };

  const handleScrollToForm = () => {
    const el = document.getElementById('nomo-room-form');
    if (el) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' });
    }
  };

  const handleStartOrJoin = (e) => {
    e.preventDefault();
    setError('');

    const cleanName = username.trim();
    const cleanRoom = roomId.trim().toUpperCase();

    if (!cleanName || cleanName.length > 30) {
      setError('ကျေးဇူးပြု၍ သင့်နာမည်လေး အရင်ရိုက်ထည့်ပါ (Please enter your name)');
      return;
    }

    if (!/^[A-Z0-9-]{1,32}$/.test(cleanRoom)) {
      setError('Room codes must contain 1–32 letters, numbers or hyphens.');
      return;
    }

    navigate(`/nomo/game/${cleanRoom}`, { state: { username: cleanName, mode } });
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8">
      {/* Grand Hero Section Matching Tomo */}
      {!roomParam && !state?.error && <NomoHeroSection onScrollToForm={handleScrollToForm} />}

      {/* Main Room Selection & Creation Form Card */}
      <motion.div
        id="nomo-room-form"
        data-arcade-panel="lobby"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EXPO_OUT }}
        viewport={{ once: true, amount: 'some' }}
        className="nomo-card nomo-ticket nomo-lobby-ticket relative text-left"
      >
        <GameTicketFrame />

        <div className="nomo-form-bar">
          <span><b aria-hidden="true">⚡</b> Wi-Fi Lobby</span>
          <small>{mode === 'join' ? 'Join a friend' : 'Host a 2-player round'}</small>
        </div>

        <div className="nomo-lobby-body">
          <div className="nomo-lobby-head">
            <div className="nomo-lobby-badge">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
              </svg>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: EXPO_OUT }}
              >
                <h2 className="text-xl font-extrabold font-['Fredoka']">
                  {mode === 'join' ? 'Join your friend’s room' : 'Start a Wi-Fi game'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-300 font-bold">
                  {mode === 'join' ? 'Enter your name and the code on your friend’s screen.' : 'Room တစ်ခု ဖန်တီးပြီး သူငယ်ချင်းကို Link ပို့ကာ အပြိုင်ကစားပါ'}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Mode Selector Tabs */}
          <div className="nomo-lobby-tabs grid grid-cols-2 gap-1.5 mb-6">
            <button
              type="button"
              aria-pressed={mode === 'create'}
              onClick={() => { setMode('create'); setError(''); }}
              className="nomo-tab-btn py-3 px-4 text-xs sm:text-sm font-black cursor-pointer"
            >
              {mode === 'create' && (
                <motion.span
                  layoutId="nomo-lobby-tab-pill"
                  className="nomo-tab-active-pill"
                  aria-hidden="true"
                  transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
                />
              )}
              <span className="nomo-tab-label">Create Room</span>
            </button>

            <button
              type="button"
              aria-pressed={mode === 'join'}
              onClick={() => { setMode('join'); setError(''); }}
              className="nomo-tab-btn py-3 px-4 text-xs sm:text-sm font-black cursor-pointer"
            >
              {mode === 'join' && (
                <motion.span
                  layoutId="nomo-lobby-tab-pill"
                  className="nomo-tab-active-pill"
                  aria-hidden="true"
                  transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
                />
              )}
              <span className="nomo-tab-label">Join Room</span>
            </button>
          </div>

          <form onSubmit={handleStartOrJoin} className="space-y-5">
            <AnimatePresence>
              {error && (
                <motion.div
                  key="nomo-lobby-error"
                  role="alert"
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  className="p-3.5 text-xs font-bold text-center"
                >
                  ⚠️ {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label htmlFor="nomo-player-name" className="block text-xs font-extrabold mb-1.5 uppercase tracking-wider">
                Your Name (သင့်နာမည်)
              </label>
              <input
                id="nomo-player-name"
                maxLength={30}
                required
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Alex / ဇင်မင်း"
                className="w-full px-4 py-3 text-sm font-bold"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="nomo-room-code" className="block text-xs font-extrabold uppercase tracking-wider">
                  {mode === 'create' ? 'Generated Room ID' : 'Enter Room ID'}
                </label>
                {mode === 'create' && (
                  <button
                    type="button"
                    onClick={handleRandomize}
                    className="nomo-mini-btn px-3 py-1.5 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span>Generate New ID</span>
                  </button>
                )}
              </div>

              <div className="relative">
                <input
                  id="nomo-room-code"
                  maxLength={32}
                  required
                  type="text"
                  value={roomId}
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  readOnly={mode === 'create'}
                  placeholder="e.g. BOND-123456"
                  className={`w-full px-4 py-3 text-sm font-black tracking-widest uppercase ${
                    mode === 'create' ? 'cursor-not-allowed' : ''
                  }`}
                />
              </div>
              {mode === 'create' && (
                <p className="text-[11px] text-slate-500 dark:text-slate-300 mt-1.5 font-medium">
                  room ကိုဖွင့်ပြီးရင် သူငယ်ချင်းကို Room Code ပေးလိုက်ပါ
                </p>
              )}
            </div>

            <button
              type="submit"
              className="nomo-button-3d-primary w-full py-4 text-white font-extrabold text-sm sm:text-base tracking-wide flex items-center justify-center gap-2 cursor-pointer font-['Fredoka'] mt-4"
            >
              <span>{mode === 'create' ? 'Create Room' : 'Join Room'} <span aria-hidden="true">✦</span></span>
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default JoinGame;
