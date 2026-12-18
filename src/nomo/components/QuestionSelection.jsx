import React, { useState, useMemo, useEffect } from 'react';
import useRoundDraft from '../useRoundDraft';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import GameTicketFrame from './GameTicketFrame';

const EXPO_OUT = [0.16, 1, 0.3, 1];

const CATEGORIES = [
  { id: 'all', label: 'All Topics', icon: '✨', range: null },
  { id: 'favs', label: 'Food & Life (စားသောက်/ဘဝ)', icon: '🍜', range: [1, 45] },
  { id: 'dating', label: 'Crush & Dating (အချစ်ရေး)', icon: '💌', range: [46, 90] },
  { id: 'social', label: 'Memes & Viral (အခွီများ)', icon: '🔥', range: [91, 135] },
  { id: 'deep', label: 'Roasts & Secrets (ချောက်တွန်း)', icon: '🎭', range: [136, 180] }
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

// Helper to determine question category by ID
const getQuestionCategory = (id) => {
  if (id >= 1 && id <= 45) return { label: 'Food & Life', icon: '🍜' };
  if (id >= 46 && id <= 90) return { label: 'Dating & Love', icon: '💌' };
  if (id >= 91 && id <= 135) return { label: 'Memes & Viral', icon: '🔥' };
  if (id >= 136 && id <= 180) return { label: 'Roasts & Secrets', icon: '🎭' };
  return { label: 'General', icon: '✨' };
};

const QuestionSelection = ({ roomId, data, ready }) => {
  const safeQuestions = data.questions;
  const { entries, pending, update, slow } = useRoundDraft(roomId, data, 'selecting', ready);
  const selections = useMemo(() => {
    const answers = new Map(entries.map(entry => [entry.id, entry.answer]));
    return Object.fromEntries(safeQuestions.filter(q => answers.has(q.id))
      .map(q => [q.id, { ...q, answer: answers.get(q.id) }]));
  }, [entries, safeQuestions]);

  const setSelections = values => update(Object.values(values).map(({ id, answer }) => ({ id, answer })));
  const [activeModalQuestion, setActiveModalQuestion] = useState(null);
  const [quickPick, setQuickPick] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [filterView, setFilterView] = useState('all'); // 'all' | 'unselected' | 'selected'
  const [searchQuery, setSearchQuery] = useState('');

  const selectedCount = Object.keys(selections).length;
  const isComplete = selectedCount === 10;

  // Mini celebratory confetti when 10/10 is completed
  useEffect(() => {
    if (selectedCount === 10 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.85 },
        colors: ['#38bdf8', '#27cbd1', '#c9f263', '#bae6fd', '#ffffff']
      });
    }
  }, [selectedCount]);

  const closeModal = () => {
    setActiveModalQuestion(null);
    setQuickPick(false);
  };

  // Keyboard Escape listener for modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && activeModalQuestion) {
        closeModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModalQuestion]);

  const handleSelectAnswer = (question, option) => {
    const newSelections = { ...selections };

    if (selectedCount >= 10 && !newSelections[question.id]) {
      alert("မေးခွန်း ၁၀ ခု ပြည့်သွားပါပြီ။ အသစ်ရွေးလိုပါက တစ်ခုကို ပြန်ဖြုတ်ပေးပါ။");
      return;
    }

    newSelections[question.id] = { ...question, answer: option };
    setSelections(newSelections);

    if (quickPick && selectedCount < 9) {
      setActiveModalQuestion(nextUnanswered(question, newSelections));
    } else {
      closeModal();
    }
  };

  const handleDeselect = (e, questionId) => {
    e.stopPropagation();
    const newSelections = { ...selections };
    delete newSelections[questionId];
    setSelections(newSelections);
  };

  // The room pool is already shuffled. Skip without overwriting earlier answers.
  const nextUnanswered = (current, chosen) => {
    const index = safeQuestions.findIndex(q => q.id === current.id);
    return [...safeQuestions.slice(index + 1), ...safeQuestions.slice(0, index)]
      .find(q => !chosen[q.id]);
  };

  const handleQuickPick = () => {
    const available = safeQuestions.filter(q => !selections[q.id]);
    if (!available.length) return;
    setQuickPick(true);
    setActiveModalQuestion(available[Math.floor(Math.random() * available.length)]);
  };

  const handleClearAll = () => {
    if (window.confirm("ရွေးထားသော မေးခွန်းအားလုံးကို ရှင်းထုတ်မှာ သေချာပါသလား?")) {
      setSelections({});
      setActiveModalQuestion(null);
    }
  };

  const handleSubmit = () => {
    if (isComplete && !pending) update(entries, true);
  };

  const filteredQuestions = useMemo(() => {
    let list = safeQuestions;
    if (activeCategory !== 'all') {
      const cat = CATEGORIES.find(c => c.id === activeCategory);
      if (cat && cat.range) {
        list = list.filter(q => q.id >= cat.range[0] && q.id <= cat.range[1]);
      }
    }
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      list = list.filter(q => q.text.toLowerCase().includes(query) || (q.options || []).some(o => o.toLowerCase().includes(query)));
    }
    if (filterView === 'unselected') {
      list = list.filter(q => !selections[q.id]);
    } else if (filterView === 'selected') {
      list = list.filter(q => !!selections[q.id]);
    }
    return list;
  }, [safeQuestions, activeCategory, filterView, searchQuery, selections]);

  const selectedList = Object.values(selections);

  // Modal Next / Prev Helpers
  const currentModalIndex = activeModalQuestion
    ? safeQuestions.findIndex(q => q.id === activeModalQuestion.id)
    : -1;

  const handleModalNext = (e) => {
    e.stopPropagation();
    if (currentModalIndex >= 0 && currentModalIndex < safeQuestions.length - 1) {
      setActiveModalQuestion(safeQuestions[currentModalIndex + 1]);
    }
  };

  const handleModalPrev = (e) => {
    e.stopPropagation();
    if (currentModalIndex > 0) {
      setActiveModalQuestion(safeQuestions[currentModalIndex - 1]);
    }
  };

  if (pending) {
    return (
      <div className="nomo-card p-6 text-center space-y-4">
        <p role="status">{ready ? 'Sending your 10 truths…' : 'Your picks will send when you reconnect.'}</p>
        {slow && <button className="nomo-mini-btn px-4 py-3 font-bold" onClick={() => update(entries)}>Review picks</button>}
      </div>
    );
  }

  return (
    <div className="w-full space-y-5 pb-36 text-left">
      {/* Fun Header & Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EXPO_OUT }}
        className="nomo-card p-6 sm:p-7 relative overflow-hidden text-center space-y-3.5"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-100/90 dark:bg-sky-950/80 border border-sky-300 dark:border-sky-700 text-sky-800 dark:text-sky-200 text-xs font-black shadow-sm">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
          <span>Step 1 • Pick Your 10 Truths (မေးခွန်း ၁၀ ခု ရွေးချယ်ပါ)</span>
        </div>

        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-['Fredoka'] tracking-tight">
          မင်းရဲ့ အမှန်တရား ၁၀ ခုကို ရွေးချယ်ပါ 🎯
        </h2>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium max-w-lg mx-auto leading-relaxed">
          မေးခွန်းတစ်ခုစီကို နှိပ်ပြီး <strong>Pop-up Modal</strong> တွင် သင့်အဖြေအမှန်ကို ရွေးချယ်ပါ။ သင့်သူငယ်ချင်းက မင်းဘာရွေးခဲ့လဲဆိုတာကို လိုက်ခန့်မှန်းရမှာဖြစ်ပါတယ်!
        </p>

        {/* Quick Action Chips (Quick Pick Random & Clear) */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            disabled={isComplete}
            onClick={handleQuickPick}
            className="nomo-chip-3d px-4 py-2 text-xs font-extrabold flex items-center gap-2 cursor-pointer"
          >
            <span>🎲 {selectedCount ? 'Quick pick' : 'Quick pick 10'}</span>
          </button>

          {selectedCount > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="nomo-reset-btn px-3.5 py-2 text-xs font-bold cursor-pointer"
            >
              ↺ Reset ({selectedCount})
            </button>
          )}
        </div>
      </motion.div>

      {/* Sticky Interactive Progress Hub & Filter Strip */}
      <div className="nomo-pick-tools z-30 nomo-card p-4 sm:p-5 space-y-4">
        {/* Top Hub Bar: Counter & Filter Switchers */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                Progress:
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-black transition-all shadow-sm flex items-center gap-1.5 ${
                isComplete
                  ? 'bg-gradient-to-r from-cyan-400 to-sky-500 text-white ring-2 ring-sky-300'
                  : 'bg-sky-100 text-sky-800 dark:bg-sky-950/80 dark:text-sky-300 border border-sky-200 dark:border-sky-800'
              }`}>
                <span>{selectedCount} / 10</span>
                <span>{isComplete ? '🎉 Ready!' : 'Chosen'}</span>
              </span>
            </div>
          </div>

          {/* Quick Filter View Segment (All vs Chosen) */}
          <div className="nomo-filter-tray flex items-center gap-1 text-xs">
            <button
              type="button"
              aria-pressed={filterView === 'all'}
              onClick={() => setFilterView('all')}
              className="nomo-tab-btn px-3 py-1.5 font-bold cursor-pointer"
            >
              {filterView === 'all' && (
                <motion.span
                  layoutId="nomo-filter-pill"
                  className="nomo-tab-active-pill"
                  aria-hidden="true"
                  transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
                />
              )}
              <span className="nomo-tab-label">All ({safeQuestions.length})</span>
            </button>
            <button
              type="button"
              aria-pressed={filterView === 'selected'}
              onClick={() => { setFilterView('selected'); setActiveCategory('all'); }}
              className="nomo-tab-btn px-3 py-1.5 font-bold cursor-pointer flex items-center gap-1"
            >
              {filterView === 'selected' && (
                <motion.span
                  layoutId="nomo-filter-pill"
                  className="nomo-tab-active-pill"
                  aria-hidden="true"
                  transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
                />
              )}
              <span className="nomo-tab-label">
                <span>Chosen</span>
                <span className="bg-sky-200/80 dark:bg-sky-900/90 text-sky-900 dark:text-sky-200 px-1.5 py-0.2 rounded-full text-[10px] font-black">{selectedCount}</span>
              </span>
            </button>
          </div>
        </div>

        {/* 10 Interactive Crystal Slot Deck (Clicking pops out modal) */}
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 pt-0.5">
          {Array.from({ length: 10 }).map((_, slotIdx) => {
            const item = selectedList[slotIdx];
            const isSlotFilled = !!item;
            const isCurrentTarget = slotIdx === selectedCount;

            return (
              <button
                key={slotIdx}
                data-filled={isSlotFilled}
                type="button"
                onClick={() => {
                  if (item) {
                    setActiveModalQuestion(item);
                  } else {
                    const nextUnselected = safeQuestions.find(q => !selections[q.id]);
                    if (nextUnselected) setActiveModalQuestion(nextUnselected);
                  }
                }}
                className={`h-11 flex flex-col items-center justify-center cursor-pointer relative overflow-hidden ${
                  isCurrentTarget && !isSlotFilled ? 'ring-2 ring-sky-400/70' : ''
                }`}
                title={item ? `Slot ${slotIdx + 1}: ${item.text} (Click to open modal)` : `Slot ${slotIdx + 1} (Empty - Click to pick)`}
              >
                <span className="text-[10px] font-black leading-none">
                  {isSlotFilled ? '✓' : slotIdx + 1}
                </span>
                <span className="text-[9px] font-extrabold opacity-90 truncate max-w-[90%] leading-tight mt-0.5">
                  {isSlotFilled ? `Q${slotIdx + 1}` : 'slot'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Category Filter Pills Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-1 no-scrollbar text-xs">
          {CATEGORIES.map(cat => {
            const isActive = activeCategory === cat.id && filterView === 'all';
            return (
              <button
                key={cat.id}
                aria-pressed={isActive}
                type="button"
                onClick={() => { setActiveCategory(cat.id); setFilterView('all'); }}
                className="nomo-cat-pill px-3.5 py-2 font-extrabold whitespace-nowrap cursor-pointer flex items-center gap-1.5"
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {filteredQuestions.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12 nomo-card p-6 space-y-3"
        >
          <div className="text-3xl">🔍</div>
          <p className="font-extrabold text-slate-600 dark:text-slate-300 text-sm">No questions found in this category.</p>
          <button
            type="button"
            onClick={() => { setActiveCategory('all'); setFilterView('all'); setSearchQuery(''); }}
            className="nomo-chip-3d px-5 py-2 text-xs font-bold cursor-pointer"
          >
            Show All Questions (အားလုံးပြန်ကြည့်မည်)
          </button>
        </motion.div>
      )}

      {/* Questions Grid Cards (Clicking opens popped-out modal) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredQuestions.map((q, idx) => {
          const isSelected = !!selections[q.id];
          const currentAnswer = selections[q.id]?.answer;
          const category = getQuestionCategory(q.id);

          return (
            <div
              key={q.id}
              id={`q-card-${q.id}`}
              data-chosen={isSelected}
              onClick={() => setActiveModalQuestion(q)}
              className="nomo-ticket p-6 cursor-pointer flex flex-col justify-between gap-3 text-left relative"
            >
              <GameTicketFrame />
              <div className="space-y-2.5">
                {/* Header Meta Pill */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shadow-sm ${
                      isSelected
                        ? 'bg-gradient-to-br from-lime-500 to-emerald-600 text-white'
                        : 'bg-sky-100 dark:bg-slate-700 text-sky-700 dark:text-sky-300'
                    }`}>
                      {idx + 1}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-sky-700 dark:text-sky-300 bg-white/70 dark:bg-sky-950/70 px-2.5 py-0.5 rounded-lg border border-sky-200/80 dark:border-sky-800/60">
                      <span>{category.icon}</span>
                      <span>{category.label}</span>
                    </span>
                  </div>

                  {isSelected ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-black text-lime-800 dark:text-lime-200 bg-lime-100/90 dark:bg-lime-950/80 px-2.5 py-0.5 rounded-lg border border-lime-400/70 dark:border-lime-700">
                      ✓ Chosen
                    </span>
                  ) : (
                    <span className="text-[11px] font-extrabold text-sky-700 dark:text-sky-300 bg-sky-50/90 dark:bg-sky-900/40 px-2.5 py-0.5 rounded-lg border border-sky-200/70 dark:border-sky-800/50">
                      + Pick Answer
                    </span>
                  )}
                </div>

                {/* Question Text */}
                <h3 className="font-extrabold text-sm sm:text-base leading-snug">
                  {q.text}
                </h3>
              </div>

              {/* Answer Footer or Call to Action */}
              <div className="pt-2.5 border-t border-sky-200/60 dark:border-slate-700/80">
                {isSelected ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-start gap-2 min-w-0">
                      <span className="text-[10px] font-black text-lime-800 dark:text-lime-200 uppercase tracking-wider shrink-0 bg-lime-100/90 dark:bg-lime-950/90 px-2 py-0.5 rounded-md border border-lime-400/70 dark:border-lime-800/80 mt-0.5">
                        Your Truth:
                      </span>
                      <span className="text-xs font-bold leading-snug whitespace-normal break-words flex-1">
                        {currentAnswer}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setActiveModalQuestion(q); }}
                        className="nomo-mini-btn px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                      >
                        Change ✏️
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeselect(e, q.id)}
                        className="nomo-mini-btn px-2.5 py-1 text-[11px] font-bold text-rose-600 dark:text-rose-300 cursor-pointer"
                      >
                        Remove ✕
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between w-full text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span>{q.options?.length || 4} choices</span>
                    <span className="text-sky-600 dark:text-cyan-300 font-extrabold flex items-center gap-1">
                      Choose Answer ➔
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* POPPED-OUT ANSWER SELECTION MODAL */}
      <AnimatePresence>
        {activeModalQuestion && (
          <div role="dialog" aria-modal="true" aria-label="Pick your answer" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
            {/* Frosted Dark Glass Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="fixed inset-0 bg-slate-950/65 backdrop-blur-xl"
            />

            {/* Popped Out Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ duration: 0.28, ease: EXPO_OUT }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl max-h-[92vh] nomo-card-ice p-5 sm:p-7 overflow-hidden text-left flex flex-col justify-between gap-5 z-10 my-auto"
            >
              {/* Modal Top Nav Bar */}
              <div className="flex items-center justify-between border-b border-sky-200/80 dark:border-slate-700/80 pb-3.5 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-sky-400 to-cyan-500 flex items-center justify-center text-white font-black text-sm shadow-md shrink-0">
                    #{currentModalIndex + 1}
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-sky-700 dark:text-sky-300">
                      <span>{getQuestionCategory(activeModalQuestion.id).icon}</span>
                      <span>{getQuestionCategory(activeModalQuestion.id).label}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">
                      {currentModalIndex + 1} of {safeQuestions.length} Questions
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {selections[activeModalQuestion.id] && (
                    <button
                      type="button"
                      onClick={(e) => handleDeselect(e, activeModalQuestion.id)}
                      className="nomo-mini-btn px-3 py-1 text-xs font-bold text-rose-600 dark:text-rose-300 cursor-pointer"
                    >
                      Remove Pick
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={closeModal}
                    className="nomo-mini-btn w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm cursor-pointer"
                    title="Close (Esc)"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Scrollable Question and Options Area */}
              <div key={activeModalQuestion.id} className="overflow-y-auto overscroll-contain max-h-[60vh] pr-1.5 space-y-4">
                {/* Question Heading */}
                <div className="space-y-1.5">
                  <span className="text-xs font-black uppercase tracking-wider text-sky-700 dark:text-cyan-300">
                    Select your true answer (မင်းရဲ့ အဖြေအမှန်ကို ရွေးပေးပါ):
                  </span>
                  <h2 className="text-lg sm:text-2xl font-extrabold font-['Fredoka'] leading-snug whitespace-normal break-words">
                    {activeModalQuestion.text}
                  </h2>
                </div>

                {/* Options List (Full Text Visible & Multi-line Friendly) */}
                <div className="space-y-2.5">
                  {activeModalQuestion.options.map((opt, optIdx) => {
                    const letter = OPTION_LETTERS[optIdx] || '•';
                    const isSelected = selections[activeModalQuestion.id]?.answer === opt;

                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectAnswer(activeModalQuestion, opt)}
                        className="nomo-option-btn w-full p-4 font-extrabold text-xs sm:text-sm text-left flex items-start justify-between gap-3.5 cursor-pointer"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <span className="nomo-option-letter flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                            {letter}
                          </span>
                          <span className="whitespace-normal break-words leading-relaxed flex-1 text-left pt-0.5 font-bold">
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
              </div>

              {/* Modal Bottom Stepper Nav */}
              <div className="pt-3 border-t border-sky-100/80 dark:border-slate-700/80 flex items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  disabled={!quickPick && currentModalIndex <= 0}
                  onClick={quickPick ? closeModal : handleModalPrev}
                  className="nomo-mini-btn px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{quickPick ? 'Done' : 'Previous'}</span>
                </button>

                <div className="text-xs font-black text-sky-700 dark:text-cyan-300">
                  {selectedCount} / 10 Chosen
                </div>

                <button
                  type="button"
                  disabled={!quickPick && currentModalIndex >= safeQuestions.length - 1}
                  onClick={quickPick ? () => setActiveModalQuestion(nextUnanswered(activeModalQuestion, selections)) : handleModalNext}
                  className="nomo-mini-btn px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{quickPick ? 'Skip' : 'Next'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Bottom Action Dock */}
      <div className="fixed bottom-0 left-0 right-0 z-40 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            aria-label={`Review ${selectedCount} of 10 picks`}
            className="nomo-mini-btn sm:hidden px-3 py-2 font-bold text-xs shrink-0"
            onClick={() => document.querySelector('.nomo-pick-tools')?.scrollIntoView({ block: 'start' })}
          >
            ↑ {selectedCount} / 10
          </button>
          <div className="text-left hidden sm:block space-y-0.5">
            <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
              {isComplete ? '🎉 မေးခွန်း ၁၀ ခု ရွေးပြီးပါပြီ (Ready to Lock Answers)' : `မေးခွန်း ${10 - selectedCount} ခု ထပ်ရွေးပေးပါ`}
            </div>
            <div className="text-base font-black font-['Fredoka']">
              {selectedCount} / 10 ရွေးချယ်ပြီး (Chosen)
            </div>
          </div>

          <button
            type="button"
            disabled={!isComplete}
            onClick={handleSubmit}
            className="nomo-button-3d-primary w-full sm:w-auto sm:min-w-[320px] py-4 px-8 font-black text-sm sm:text-base tracking-wide flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>
              {isComplete
                ? 'အဖြေ ၁၀ ခု အတည်ပြုမည် ➔'
                : `မေးခွန်း ${10 - selectedCount} ခု ထပ်ရွေးပေးပါ`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuestionSelection;
