import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import JoinGame from './components/JoinGame';
import GameRoom from './components/GameRoom';
import AudioController from '../components/AudioController';
import { readStorage, writeStorage } from '../utils/storage';
import './index.css';
import '../arcade.css';
import '../arcade-controls.css';
import './nomo-arcade.css';
import './nomo-motion.css';
import './nomo-depth.css';

const nomoWavingVideo = '/nomo-main.mp4';

function NomoApp() {
  const [theme, setTheme] = useState('light');
  const [isScrolled, setIsScrolled] = useState(false);
  const progressBarRef = useRef(null);
  const scrollRafRef = useRef(0);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const savedTheme = readStorage('tomo_theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setTheme('dark');
      document.body.classList.add('dark');
    }
    return () => {
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    };
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    writeStorage('tomo_theme', newTheme);
    if (newTheme === 'dark') {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  };

  const handleScroll = (e) => {
    const target = e.target;
    if (scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = 0;
      const scrollTop = target.scrollTop;
      const maxScroll = target.scrollHeight - target.clientHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }
      target.style.setProperty('--scroll-y', `${Math.round(scrollTop)}px`);
      const nextScrolled = scrollTop > 18;
      setIsScrolled((prev) => (prev !== nextScrolled ? nextScrolled : prev));
    });
  };

  return (
    <div
      className="nomo-scroll-wrapper w-full text-slate-800 dark:text-slate-100 font-['Quicksand',sans-serif] relative"
      onScroll={handleScroll}
    >
      <div ref={progressBarRef} className="nomo-scroll-progress" aria-hidden="true" />

      {/* Top Glass Navigation with Clean Nomo Styling */}
      <nav
        className="glass-nav fixed top-0 left-0 right-0 z-40 px-4 sm:px-6 py-3 flex items-center justify-between"
        data-scrolled={isScrolled || undefined}
      >
        <Link to="/nomo" className="nomo-brand flex items-center gap-2.5 cursor-pointer">
          <div className="nomo-brand-ring relative">
            <video
              src={nomoWavingVideo}
              autoPlay
              loop
              muted
              playsInline
              className="w-9 h-9 rounded-full object-cover"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-cyan-400 border-2 border-white dark:border-slate-800 rounded-full animate-pulse"></span>
          </div>
          <div className="flex flex-col text-left">
            <span className="nomo-brand-title font-extrabold text-base sm:text-lg font-['Fredoka'] tracking-tight leading-tight">
              Nomo
            </span>
            <span className="nomo-brand-sub text-[10px] font-bold uppercase tracking-wider hidden sm:block">
              The bestie challenge
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <AudioController track="nomo" />

          <button
            type="button"
            onClick={toggleTheme}
            className="nomo-theme-btn px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            title={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
            aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
          >
            <motion.span
              key={theme}
              className="nomo-theme-glyph"
              initial={{ rotate: -65, scale: 0.6, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 460, damping: 24 }}
            >
              {theme === 'dark' ? (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </motion.span>
            <span className="hidden md:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          <Link
            reloadDocument
            to="/"
            className="nomo-back-link px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5"
          >
            <span className="hidden sm:inline">Back to arcade</span>
            <span className="sm:hidden">Arcade</span>
            <span className="text-[10px] opacity-80" aria-hidden="true">↗</span>
          </Link>
        </div>
      </nav>

      {/* Main Content Area: padding-top ensures nav clearance, pb-28 ensures sticky bars never overlap */}
      <main className="w-full max-w-4xl mx-auto px-4 pt-20 pb-28 min-h-[calc(100vh-80px)] flex flex-col items-center relative">
        <Routes>
          <Route path="/" element={<JoinGame />} />
          <Route path="/game/:roomId" element={<GameRoom />} />
          <Route path="*" element={<JoinGame />} />
        </Routes>
      </main>
    </div>
  );
}

export default NomoApp;
