import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import GameTicketFrame from './GameTicketFrame';

const EXPO_OUT = [0.16, 1, 0.3, 1];

const Results = ({ players, selections }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('p1'); // 'p1' | 'p2'
  const [tabDir, setTabDir] = useState(1);
  const [animatedScore, setAnimatedScore] = useState(0);
  const [scoreRevealed, setScoreRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const safePlayers = Array.isArray(players) ? players : [];
  const p1 = safePlayers[0] || { username: 'Player 1', score: 0, answers: [] };
  const p2 = safePlayers[1] || { username: 'Player 2', score: 0, answers: [] };

  const totalScore = (p1.score || 0) + (p2.score || 0);
  const resonanceScore = Math.min(100, Math.max(0, Math.round((totalScore / 20) * 100)));

  const maxScore = Math.max(p1.score || 0, p2.score || 0);
  const isDraw = (p1.score || 0) === (p2.score || 0);

  const selectTab = (next) => {
    if (next === activeTab) return;
    setTabDir(next === 'p2' ? 1 : -1);
    setActiveTab(next);
  };

  // Animate compatibility score
  useEffect(() => {
    setScoreRevealed(false);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAnimatedScore(resonanceScore);
      setScoreRevealed(true);
      return;
    }
    const startTime = performance.now();
    const duration = 900;
    let animId = 0;

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(easeProgress * resonanceScore));

      if (progress < 1) {
        animId = requestAnimationFrame(animate);
      } else {
        setScoreRevealed(true);
      }
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [resonanceScore]);

  // Confetti effect with cool ice blue & citrus tones
  useEffect(() => {
    if (!safePlayers.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 }
    });

    let frameId = 0;
    let isCancelled = false;
    const end = Date.now() + 2500;
    const colors = ['#38bdf8', '#27cbd1', '#c9f263', '#60a5fa', '#bae6fd'];

    function frame() {
      if (isCancelled) return;
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors
      });
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors
      });

      if (Date.now() < end) {
        frameId = requestAnimationFrame(frame);
      }
    }

    frame();
    return () => {
      isCancelled = true;
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [safePlayers.length]);

  const getChemistryData = () => {
    if (resonanceScore >= 85) {
      return {
        title: "Twin Souls (အသည်းချင်း တထပ်တည်း)",
        roast: "တစ်ယောက်အကြောင်း တစ်ယောက် အကုန်သိနေကြတယ်! မာလာရှမ်းကော အဝ သွားစားဖို့ပဲ လိုတော့တယ်!",
        badge: "100% Perfect Sync"
      };
    }
    if (resonanceScore >= 65) {
      return {
        title: "True Besties (သဲသဲလှုပ် အချစ်ဆုံးသူငယ်ချင်းများ)",
        roast: "အချင်းချင်း လျှို့ဝှက်ချက်တွေ အတော်များများ သိနေကြပြီ! မုန့်လိုက်ကျွေးဖို့ အဆင်သင့်ပြင်ထား!",
        badge: "High Chemistry"
      };
    }
    if (resonanceScore >= 45) {
      return {
        title: "Gossip Buddies (အတင်းတူတူပြောတဲ့ အတွဲ)",
        roast: "အတင်းပဲ အတူတူပြောပြီး အချင်းချင်းကျ သိပ်မသိကြသေးဘူးနော်! ညှိယူစရာလေးတွေ ရှိသေးတယ်!",
        badge: "Fun Duo"
      };
    }
    if (resonanceScore >= 25) {
      return {
        title: "Casual Buddies (မျက်မှန်းတန်းမိရုံ)",
        roast: "စကားတွေ အများကြီး ထပ်ပြောဖို့ လိုသေးတယ်! မုန့်ခဏခဏ အတူတူ သွားစားကြဦး!",
        badge: "Developing Chemistry"
      };
    }
    return {
      title: "Total Strangers (သူစိမ်းနှစ်ယောက်)",
      roast: "တစ်ယောက်အကြောင်း တစ်ယောက် ဘာမှန်းမသိဘဲ ခန့်မှန်းသွားတာလား! နောက်တစ်ခေါက် ချက်ချင်း ပြန်ဆော့ကြ!",
      badge: "Chaos Level"
    };
  };

  const chemData = getChemistryData();

  const handleCopySummary = async () => {
    const summaryText = `Nomo Friendship Chemistry Match\n${p1.username} (${p1.score}/10) vs ${p2.username} (${p2.score}/10)\nSync Rate: ${resonanceScore}%\n${chemData.title}\n"${chemData.roast}"`;
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt('Select and copy your match summary', summaryText);
    }
  };

  const circumference = 283;
  const offset = circumference - (animatedScore / 100) * circumference;

  // Build Answer Comparison Lists
  const buildBreakdown = (guesser, truthOwner) => {
    const truthList = (selections && truthOwner && selections[truthOwner.username]) || [];
    const guessList = (guesser && Array.isArray(guesser.answers)) ? guesser.answers : [];

    return truthList.map((truthQ) => {
      const matchedGuess = guessList.find(g => g && (String(g.questionId) === String(truthQ.id) || g.questionId === truthQ.id));
      const isCorrect = !!(matchedGuess && matchedGuess.selectedOption === truthQ.answer);

      return {
        id: truthQ.id,
        text: truthQ.text,
        truth: truthQ.answer,
        guess: matchedGuess ? matchedGuess.selectedOption : 'No answer',
        isCorrect
      };
    });
  };

  const p1GuessesOnP2 = buildBreakdown(p1, p2);
  const p2GuessesOnP1 = buildBreakdown(p2, p1);

  if (!safePlayers.length) {
    return <p role="status" className="text-center py-12">Loading Results...</p>;
  }

  return (
    <div data-arcade-panel="results" className="w-full max-w-2xl mx-auto space-y-6 text-center pb-12">
      {/* Soul Resonance Gauge Card */}
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EXPO_OUT }}
        data-score-revealed={scoreRevealed || undefined}
        className="nomo-card-ice nomo-ticket nomo-reward-ticket p-7 sm:p-10 relative flex flex-col items-center gap-4"
      >
        <GameTicketFrame />
        <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full text-sky-900 dark:text-sky-200 bg-sky-100/90 dark:bg-sky-900/60 border border-sky-300 dark:border-sky-700 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
          <span>Friendship Chemistry Results</span>
        </div>

        {/* Sculpted Circular Gauge Medallion */}
        <div className="nomo-score-ring relative w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center my-1">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="nomoScoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#49e4d1" />
                <stop offset="50%" stopColor="#27cbd1" />
                <stop offset="100%" stopColor="#2456c6" />
              </linearGradient>
            </defs>
            <circle
              cx="50" cy="50" r="45"
              stroke="currentColor"
              strokeWidth="8"
              className="text-sky-200/60 dark:text-slate-800/80"
              fill="transparent"
            />
            <circle
              cx="50" cy="50" r="45"
              stroke="url(#nomoScoreGradient)"
              strokeWidth="8"
              className="transition-all duration-300 ease-out"
              strokeDasharray="283"
              strokeDashoffset={offset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          <div className="nomo-score-value-wrap absolute flex flex-col items-center">
            <span className="text-4xl sm:text-5xl font-black text-sky-700 dark:text-cyan-300 font-['Fredoka'] tracking-tight">
              {animatedScore}%
            </span>
            <span className="text-[11px] text-sky-800 dark:text-lime-300 font-extrabold uppercase tracking-wider">
              {chemData.badge}
            </span>
          </div>
        </div>

        <div className="space-y-2 max-w-lg">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold font-['Fredoka'] leading-tight">
            {chemData.title}
          </h2>

          <p className="text-xs sm:text-sm text-sky-900 dark:text-sky-100 font-semibold bg-sky-50/80 dark:bg-sky-950/60 p-3 rounded-2xl border border-sky-200/80 dark:border-sky-800">
            "{chemData.roast}"
          </p>

          <p className="text-xs text-slate-600 dark:text-slate-300 font-bold pt-1">
            Combined Score: <strong className="text-sky-700 dark:text-cyan-300">{totalScore} / 20 Truths Guessed Correctly</strong>
          </p>
        </div>
      </motion.div>

      {/* Dual Player Scores Grid */}
      <div className="grid grid-cols-2 gap-4">
        {[p1, p2].map((p, i) => {
          const isWinner = (p.score || 0) === maxScore && !isDraw;

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: i * 0.08, ease: EXPO_OUT }}
              className={`nomo-player-score-card relative p-5 sm:p-6 flex flex-col items-center gap-3 ${
                isWinner ? 'is-winner' : ''
              }`}
            >
              {isWinner && (
                <span className="absolute -top-3.5 bg-gradient-to-r from-sky-500 to-cyan-500 text-white text-[11px] font-black px-3.5 py-1 rounded-full shadow-md uppercase tracking-wider">
                  🏆 Top Score
                </span>
              )}
              {isDraw && (
                <span className="absolute -top-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-[11px] font-black px-3.5 py-1 rounded-full shadow-md uppercase tracking-wider">
                  🤝 Tie Match
                </span>
              )}

              <div className="nomo-player-score-avatar w-14 h-14 text-sky-700 dark:text-cyan-300 font-black text-2xl flex items-center justify-center mt-1 uppercase">
                {p.username.charAt(0) || String(i + 1)}
              </div>

              <div className="font-extrabold text-sm sm:text-base truncate max-w-[140px]">
                {p.username}
              </div>

              <div className="text-3xl sm:text-4xl font-black text-sky-700 dark:text-cyan-300 font-['Fredoka']">
                {p.score || 0} <span className="text-xs font-bold text-slate-500 dark:text-slate-400">/ 10</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Answer Comparison Breakdown Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.14, ease: EXPO_OUT }}
        className="nomo-card p-5 sm:p-7 text-left space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-sky-200/80 dark:border-slate-700 pb-4">
          <div>
            <h3 className="font-extrabold text-base sm:text-lg font-['Fredoka']">
              Truth vs Guess Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-300">
              ဘယ်မေးခွန်းတွေကို မှန်အောင် ခန့်မှန်းနိုင်ခဲ့ကြလဲ ကြည့်မယ်
            </p>
          </div>

          <div className="nomo-results-tabs flex gap-1.5 text-xs font-black">
            <button
              type="button"
              aria-pressed={activeTab === 'p1'}
              onClick={() => selectTab('p1')}
              className="nomo-tab-btn px-3.5 py-1.5 cursor-pointer"
            >
              {activeTab === 'p1' && (
                <motion.span
                  layoutId="nomo-results-tab-pill"
                  className="nomo-tab-active-pill"
                  aria-hidden="true"
                  transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
                />
              )}
              <span className="nomo-tab-label">{p1.username}'s Guesses</span>
            </button>
            <button
              type="button"
              aria-pressed={activeTab === 'p2'}
              onClick={() => selectTab('p2')}
              className="nomo-tab-btn px-3.5 py-1.5 cursor-pointer"
            >
              {activeTab === 'p2' && (
                <motion.span
                  layoutId="nomo-results-tab-pill"
                  className="nomo-tab-active-pill"
                  aria-hidden="true"
                  transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
                />
              )}
              <span className="nomo-tab-label">{p2.username}'s Guesses</span>
            </button>
          </div>
        </div>

        {/* Question Review List */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: tabDir * 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: tabDir * -18 }}
            transition={{ duration: 0.22, ease: EXPO_OUT }}
            className="space-y-3 max-h-[420px] overflow-y-auto pr-1"
          >
            {((activeTab === 'p2') ? p2GuessesOnP1 : p1GuessesOnP2).map((item, idx) => (
              <div
                key={idx}
                className={`nomo-breakdown-item p-4 text-xs sm:text-sm ${
                  item.isCorrect
                    ? 'bg-cyan-50/80 dark:bg-cyan-950/35 border-cyan-300/80 dark:border-cyan-800'
                    : 'bg-rose-50/80 dark:bg-rose-950/35 border-rose-200/80 dark:border-rose-900/60'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-extrabold leading-snug">
                    {idx + 1}. {item.text}
                  </span>
                  <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black shrink-0 shadow-sm ${
                    item.isCorrect ? 'bg-cyan-500 text-white' : 'bg-rose-500 text-white'
                  }`}>
                    {item.isCorrect ? '✓ Match' : '✗ Missed'}
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-300">
                    Guessed: <strong className={item.isCorrect ? 'text-cyan-700 dark:text-cyan-300 font-extrabold' : 'text-rose-600 dark:text-rose-400 font-extrabold'}>{item.guess}</strong>
                  </span>
                  {!item.isCorrect && (
                    <span className="text-slate-600 dark:text-slate-300">
                      Real Truth: <strong className="text-cyan-700 dark:text-cyan-300 font-extrabold">{item.truth}</strong>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Action Footer Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="button"
          onClick={handleCopySummary}
          className="flex-1 nomo-button-3d-secondary py-4 px-6 font-black text-xs sm:text-sm cursor-pointer"
        >
          {copied ? '✓ Summary Copied!' : 'Copy Match Summary'}
        </button>

        <button
          type="button"
          onClick={() => navigate('/nomo')}
          className="flex-1 nomo-button-3d-primary py-4 px-6 text-white font-black text-xs sm:text-sm tracking-wide uppercase cursor-pointer"
        >
          <span>Play Another Round ➔</span>
        </button>
      </div>

      {/* Link to Tomo Destiny Matcher */}
      <div className="pt-2">
        <Link
          reloadDocument
          to="/"
          className="inline-flex items-center gap-2 text-xs font-extrabold px-4 py-2"
        >
          <span>Try Tomo Destiny Matcher ➔</span>
        </Link>
      </div>
    </div>
  );
};

export default Results;
