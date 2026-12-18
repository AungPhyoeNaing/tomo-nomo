import React, { useState, useEffect, useRef } from 'react';
import useRoundDraft from '../useRoundDraft';
import { motion, AnimatePresence } from 'framer-motion';
import GameTicketFrame from './GameTicketFrame';

const EXPO_OUT = [0.16, 1, 0.3, 1];
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

const Quiz = ({ roomId, data, ready }) => {
  const { entries, pending, update, slow } = useRoundDraft(roomId, data, 'playing', ready);
  const [currentIndex, setCurrentIndex] = useState(entries.length);
  const [selectedOption, setSelectedOption] = useState(null);
  const advanceTimer = useRef(null);
  const { opponentName, questionsToAnswer } = data;
  const totalQuestions = questionsToAnswer.length;
  const currentQ = questionsToAnswer[currentIndex];

  useEffect(() => () => clearTimeout(advanceTimer.current), []);
  useEffect(() => {
    const quiz = document.querySelector('[data-arcade-panel="quiz"]');
    quiz?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [currentIndex]);

  const handleSelectOption = option => {
    if (selectedOption !== null || !currentQ || pending || currentIndex !== entries.length) return;
    setSelectedOption(option);
    const answers = [...entries, { questionId: currentQ.id, selectedOption: option }];
    update(answers, answers.length === totalQuestions);
    advanceTimer.current = setTimeout(() => {
      setSelectedOption(null);
      setCurrentIndex(answers.length);
    }, 200);
  };

  if (pending) {
    return (
      <div className="nomo-card p-8 text-center space-y-4 max-w-md mx-auto">
        <p role="status">{ready ? 'Sending your answers…' : 'Your answers will send when you reconnect.'}</p>
        {slow && (
          <button
            type="button"
            className="nomo-button-3d-primary px-5 py-3"
            onClick={() => update([...entries], true)}
          >
            <span>Retry submission</span>
          </button>
        )}
      </div>
    );
  }

  if (!currentQ) {
    return (
      <div className="nomo-card p-8 text-center space-y-4 max-w-md mx-auto">
        <div className="w-8 h-8 border-3 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <div className="font-extrabold text-slate-600 dark:text-slate-300">Loading questions...</div>
      </div>
    );
  }

  const options = Array.isArray(currentQ.options) ? currentQ.options : [];

  return (
    <div data-arcade-panel="quiz" className="scroll-mt-20 w-full max-w-xl mx-auto space-y-6">
      {/* Top Opponent Header */}
      <div className="flex flex-col items-center gap-2.5 text-center">
        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: EXPO_OUT }}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/80 dark:bg-slate-800/80 border border-sky-300/80 dark:border-sky-700/80 shadow-sm"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
          <span className="text-xs sm:text-sm font-extrabold">
            Guess what <strong className="text-sky-700 dark:text-cyan-300 font-black">{opponentName}</strong> answered:
          </span>
        </motion.div>

        {/* Segmented Dots Indicator with Active Glow */}
        <div className="flex items-center gap-1.5 pt-1">
          {Array.from({ length: totalQuestions }).map((_, idx) => (
            <motion.div
              key={idx}
              initial={false}
              animate={{
                scale: idx === currentIndex ? [1, 1.25, 1] : 1,
                width: idx === currentIndex ? 28 : 8
              }}
              transition={{ duration: 0.25 }}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                idx === currentIndex
                  ? 'bg-gradient-to-r from-sky-500 to-cyan-400 shadow-md shadow-sky-300/50'
                  : idx < currentIndex
                  ? 'bg-cyan-400/80'
                  : 'bg-slate-300/80 dark:bg-slate-700'
              }`}
            />
          ))}
        </div>

        <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
          Question {currentIndex + 1} of {totalQuestions}
        </span>
      </div>

      {/* Main Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 0.97, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: -14, pointerEvents: 'none' }}
          transition={{ duration: 0.22, ease: EXPO_OUT }}
          className="nomo-card nomo-ticket p-6 sm:p-8 relative text-left space-y-6"
        >
          <GameTicketFrame />
          {/* Question Header */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-sky-100/90 dark:bg-sky-950/80 text-sky-700 dark:text-cyan-300 text-[11px] font-black tracking-wider uppercase border border-sky-200 dark:border-sky-800">
              <span>Question #{currentIndex + 1}</span>
            </div>

            <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold font-['Fredoka'] leading-snug">
              {currentQ.text || 'မေးခွန်း'}
            </h2>
          </div>

          {/* Options List */}
          <div className="space-y-3">
            {options.map((opt, optIdx) => {
              const letter = OPTION_LETTERS[optIdx] || '•';
              const isSelected = selectedOption === opt;

              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={selectedOption !== null}
                  onClick={() => handleSelectOption(opt)}
                  className="nomo-option-btn w-full p-4 font-extrabold text-sm sm:text-base text-left flex items-start justify-between gap-3.5 cursor-pointer"
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <span className="nomo-option-letter flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                      {letter}
                    </span>
                    <span className="whitespace-normal break-words leading-relaxed flex-1 text-left pt-0.5">
                      {opt}
                    </span>
                  </div>

                  {isSelected && (
                    <span className="nomo-option-check text-base font-black shrink-0 mt-0.5">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default Quiz;
