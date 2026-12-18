import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import NomoHeroSection from './HeroSection';
import GameTicketFrame from './GameTicketFrame';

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
      el.scrollIntoView({ behavior: 'smooth' });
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
        transition={{ duration: 0.5, ease: "easeOut" }}
        viewport={{ once: true, margin: "-40px" }}
        className="nomo-card nomo-ticket nomo-lobby-ticket p-6 sm:p-8 relative text-left"
      >
        <GameTicketFrame />
        <div className="flex items-center gap-3 border-b border-sky-100 dark:border-slate-800 pb-4 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-sky-400 to-cyan-400 flex items-center justify-center text-white shadow-md">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-sky-600 dark:text-sky-400 font-['Fredoka']">
              {mode === 'join' ? 'Join your friend’s room' : 'Start a Wi-Fi game'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">
              {mode === 'join' ? 'Enter your name and the code on your friend’s screen.' : 'Room တစ်ခု ဖန်တီးပြီး သူငယ်ချင်းကို Link ပို့ကာ အပြိုင်ကစားပါ'}
            </p>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="grid grid-cols-2 p-1.5 bg-sky-50 dark:bg-slate-800/90 rounded-2xl border-2 border-sky-200/80 dark:border-slate-700 gap-1.5 mb-6">
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button" 
            aria-pressed={mode === 'create'}
            onClick={() => { setMode('create'); setError(''); }}
            className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
              mode === 'create' 
                ? 'bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-md border-t border-white/50' 
                : 'text-slate-600 dark:text-slate-400 hover:text-sky-600'
            }`}
          >
            Create Room 
          </motion.button>
          
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button" 
            aria-pressed={mode === 'join'}
            onClick={() => { setMode('join'); setError(''); }}
            className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
              mode === 'join' 
                ? 'bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-md border-t border-white/50' 
                : 'text-slate-600 dark:text-slate-400 hover:text-sky-600'
            }`}
          >
            Join Room 
          </motion.button>
        </div>

        <form onSubmit={handleStartOrJoin} className="space-y-5">
          {error && (
            <motion.div 
              role="alert"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-3.5 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-300 rounded-2xl text-xs font-bold text-center"
            >
              ⚠️ {error}
            </motion.div>
          )}

          <div>
            <label htmlFor="nomo-player-name" className="block text-xs font-extrabold text-sky-900 dark:text-sky-200 mb-1.5 uppercase tracking-wider">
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
              className="w-full bg-white/70 dark:bg-slate-800/70 backdrop-blur-md border-2 border-sky-200/80 dark:border-slate-700/80 focus:border-sky-400 focus:ring-4 focus:ring-sky-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-white focus:outline-none shadow-sm transition-all"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="nomo-room-code" className="block text-xs font-extrabold text-sky-900 dark:text-sky-200 uppercase tracking-wider">
                {mode === 'create' ? 'Generated Room ID' : 'Enter Room ID'}
              </label>
              {mode === 'create' && (
                <button 
                  type="button" 
                  onClick={handleRandomize}
                  className="text-xs font-black text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 hover:underline flex items-center gap-1.5 cursor-pointer"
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
                className={`w-full border-2 focus:ring-4 focus:ring-sky-100 rounded-2xl px-4 py-3 text-sm font-black tracking-widest uppercase focus:outline-none shadow-sm transition-all backdrop-blur-md ${
                  mode === 'create' 
                    ? 'bg-sky-100/60 dark:bg-slate-800/60 border-sky-300/80 dark:border-slate-600 text-sky-800 dark:text-sky-300 cursor-not-allowed'
                    : 'bg-white/70 dark:bg-slate-800/70 border-sky-200/80 dark:border-slate-700/80 text-slate-800 dark:text-white focus:border-sky-400'
                }`}
              />
            </div>
            {mode === 'create' && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
                room ကိုဖွင့်ပြီးရင် သူငယ်ချင်းကို Room Code ပေးလိုက်ပါ
              </p>
            )}
          </div>

          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="nomo-button-3d-primary w-full py-4 text-white font-extrabold rounded-2xl text-sm sm:text-base tracking-wide flex items-center justify-center gap-2 cursor-pointer font-['Fredoka'] shadow-xl mt-4"
          >
            <span>{mode === 'create' ? 'Create Room' : 'Join Room'}</span>
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};

export default JoinGame;
