import React, { Suspense, lazy, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import HeroSection from './components/HeroSection';
import InputSection from './components/InputSection';
import MatchResult from './components/MatchResult';
import TomoPortrait from './components/TomoPortrait';
import ReadingLoading, { MAGIC_FRAMES } from './components/ReadingLoading';
import NomoComingSoon from './components/NomoComingSoon';
import { calculateSecretMetrics, calculateAlgorithmicScore } from './utils/astrology';
import { generateDeepProceduralReading } from './utils/gemini';
import { requestTomoReading, getCachedTomoReading } from './utils/readingClient';
import { createReadingResult, isValidBirthDate, normalizePersonName } from './utils/reading';
import { readStorage, writeStorage, removeStorage } from './utils/storage';

import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import AudioController from './components/AudioController';
import { audioManager } from './utils/audioManager';
import './tomo.css';
import './arcade.css';
import './arcade-controls.css';
import './tomo-aura.css';
import './experience-controls.css';
import './tomo-illustrations.css';
import './tomo-setup.css';
import './tomo-motion.css';
import './tomo-light.css';
import './tomo-depth.css';

const LocalNomo = import.meta.env.DEV && import.meta.env.MODE === 'nomo-lan'
  ? lazy(() => import('./nomo/App.jsx'))
  : null;

function TomoApp() {
  const [theme, setTheme] = useState('light');
  const [activePage, setActivePage] = useState('page-hero');
  const [isScrolled, setIsScrolled] = useState(false);

  // App State
  const [relType, setRelType] = useState('Friends');
  const [mood, setMood] = useState('Sweet');
  const [loading, setLoading] = useState(false);
  const [isBuiltInLoading, setIsBuiltInLoading] = useState(false);
  const [inputError, setInputError] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [aiRetryUntil, setAiRetryUntil] = useState(0);
  const [aiRetrySeconds, setAiRetrySeconds] = useState(0);
  const requestIdRef = useRef(0);
  const demoTimerRef = useRef(null);
  const readingControllerRef = useRef(null);
  const readingTriggerRef = useRef(null);

  useEffect(() => {
    const update = () => setAiRetrySeconds(Math.max(0, Math.ceil((aiRetryUntil - Date.now()) / 1000)));
    update();
    if (aiRetryUntil <= Date.now()) return;
    const timer = setInterval(() => {
      update();
      if (aiRetryUntil <= Date.now()) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [aiRetryUntil]);

  // Person 1 State
  const [p1Name, setP1Name] = useState('သူရိန်');
  const [p1Dob, setP1Dob] = useState('1996-06-15');
  
  // Person 2 State
  const [p2Name, setP2Name] = useState('သီရိ');
  const [p2Dob, setP2Dob] = useState('1996-10-08');

  // Results State
  const [result, setResult] = useState(null);


  // Remove credentials left by the previous browser-key setup.
  useEffect(() => {
    ['tomo_gemini_keys', 'tomo_api_key', 'tomo_active_gemini_key', 'tomo_reading_model'].forEach(removeStorage);
  }, []);

  // Preload calculating theater frames during idle time so the loading modal opens without flicker.
  useEffect(() => {
    let cancelled = false;
    const warmFrames = () => {
      if (cancelled) return;
      MAGIC_FRAMES.forEach(src => {
        const img = new Image();
        img.src = src;
      });
    };
    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(warmFrames, { timeout: 1500 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(idleId);
      };
    }
    const timer = setTimeout(warmFrames, 900);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  // Theme Init
  useEffect(() => {
    const savedTheme = readStorage('tomo_theme');
    const isDark = savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setTheme(isDark ? 'dark' : 'light');
    document.body.classList.toggle('dark', isDark);
  }, []);

  useEffect(() => () => {
    requestIdRef.current += 1;
    readingControllerRef.current?.abort();
    if (demoTimerRef.current) clearTimeout(demoTimerRef.current);
    if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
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

  const mainRef = useRef(null);
  const progressBarRef = useRef(null);
  const scrollRafRef = useRef(0);

  const jumpToPage = (pageId) => {
    setActivePage(pageId);
    const element = document.getElementById(pageId);
    if (element) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      element.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' });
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

      const anchor = scrollTop + 120;
      const pages = ['page-hero', 'page-inputs', 'page-gauge', 'page-readings', 'page-synergy'];
      let closestPage = pages[0];
      let minDistance = Infinity;

      for (let i = 0; i < pages.length; i++) {
        const el = document.getElementById(pages[i]);
        if (el) {
          const dist = Math.abs(el.offsetTop - anchor);
          if (dist < minDistance) {
            minDistance = dist;
            closestPage = pages[i];
          }
        }
      }
      setActivePage((prev) => (prev !== closestPage ? closestPage : prev));
    });
  };

  const onCalculate = async (useDemo = false) => {
    if (loading) return;
    if (!useDemo && aiRetryUntil > Date.now()) return;

    const firstName = normalizePersonName(p1Name);
    const secondName = normalizePersonName(p2Name);
    const hasValidInputs = firstName && secondName && firstName.length <= 80 && secondName.length <= 80 && isValidBirthDate(p1Dob) && isValidBirthDate(p2Dob);
    if (!hasValidInputs) {
      setInputError('Please enter both names and valid birthdates before calculating.');
      jumpToPage('page-inputs');
      return;
    }
    setInputError('');
    void audioManager.primeEffects();

    const p1Secret = calculateSecretMetrics(firstName, p1Dob);
    const p2Secret = calculateSecretMetrics(secondName, p2Dob);
    const algorithmicScore = calculateAlgorithmicScore(p1Secret, p2Secret, relType);
    const inputs = { p1Name: firstName, p2Name: secondName, p1Dob, p2Dob, relType, mood };

    if (!useDemo) {
      const cached = getCachedTomoReading({ p1Name: firstName, p1Dob, p2Name: secondName, p2Dob, relType, mood });
      if (cached) {
        setAiRetryUntil(0);
        setResult(createReadingResult(cached, inputs, p1Secret, p2Secret));
        requestAnimationFrame(() => jumpToPage('page-gauge'));
        return;
      }
    }

    const requestId = ++requestIdRef.current;
    readingTriggerRef.current = document.activeElement;
    readingControllerRef.current = new AbortController();
    setIsBuiltInLoading(useDemo);
    setLoading(true);

    if (useDemo) {
      const delayMs = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 400 : 1200;
      demoTimerRef.current = setTimeout(() => {
        if (requestId !== requestIdRef.current) return;
        const tailoredReading = generateDeepProceduralReading(p1Name, p1Secret, p2Name, p2Secret, relType, mood, algorithmicScore);
        setResult(createReadingResult(tailoredReading, inputs, p1Secret, p2Secret));
        setLoading(false);
        requestAnimationFrame(() => jumpToPage('page-gauge'));
      }, delayMs);
      return;
    }

    try {
      const data = await requestTomoReading({ p1Name: firstName, p1Dob, p2Name: secondName, p2Dob, relType, mood }, { signal: readingControllerRef.current.signal });
      if (requestId !== requestIdRef.current) return;
      setAiRetryUntil(0);
      setResult(createReadingResult(data, inputs, p1Secret, p2Secret));
      setLoading(false);
      requestAnimationFrame(() => jumpToPage('page-gauge'));
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      if (err.name === 'AbortError') { setLoading(false); return; }
      if (err.retryAfterSeconds) setAiRetryUntil(Date.now() + err.retryAfterSeconds * 1000);
      setToastMessage(`AI reading unavailable: ${(err.message || 'Gemini error').replace(/[.\s]+$/, '')}. Showing the built-in story instead.`);
      setTimeout(() => setToastMessage(''), 5000);
      const tailoredReading = generateDeepProceduralReading(p1Name, p1Secret, p2Name, p2Secret, relType, mood, algorithmicScore);
      setResult(createReadingResult(tailoredReading, inputs, p1Secret, p2Secret, {
        fallback: true, reason: err.code || 'AI_UNAVAILABLE', failureMessage: err.message, reference: err.reference
      }));
      setLoading(false);
      requestAnimationFrame(() => jumpToPage('page-gauge'));
    }
  };

  const cancelReading = () => {
    requestIdRef.current += 1;
    readingControllerRef.current?.abort();
    if (demoTimerRef.current) clearTimeout(demoTimerRef.current);
    setLoading(false);
  };

  const sections = [
    ['page-hero', '⌂ Arcade'], ['page-inputs', '☺ Setup'],
    ...(result ? [['page-gauge', '✦ Score'], ['page-readings', 'Profiles'], ['page-synergy', 'Together']] : [])
  ];

  return (
    <div className="tomo-experience">
      <div ref={progressBarRef} className="tomo-scroll-progress" aria-hidden="true" />
      <a href="#page-inputs" className="tomo-skip-link" tabIndex={loading ? -1 : undefined}>Skip to your details</a>
      <header className="tomo-header" data-scrolled={isScrolled || undefined} inert={loading ? '' : undefined}>
        <button type="button" className="tomo-brand" onClick={() => jumpToPage('page-hero')} aria-label="Tomo home"><TomoPortrait pose="wave" /><strong>tomo + nomo</strong><small>A place to play & connect</small></button>
        <div className="tomo-header-actions">
          <Link to="/nomo" className="tomo-nomo-link">Nomo · {LocalNomo ? 'Play on Wi-Fi' : 'Coming soon'} <span aria-hidden="true">↗</span></Link>
          <AudioController track="tomo" />
          <button type="button" className="tomo-icon-button" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'} title={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}>
            <motion.span
              key={theme}
              className="tomo-theme-glyph"
              initial={{ rotate: -65, scale: 0.6, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 460, damping: 24 }}
            >
              {theme === 'dark' ? '☀' : '☾'}
            </motion.span>
          </button>
        </div>
      </header>
      <nav inert={loading ? '' : undefined} className={`tomo-section-nav ${result ? 'has-results' : ''}`} aria-label="Reading sections">
        {sections.map(([id, label]) => (
          <button type="button" key={id} onClick={() => jumpToPage(id)} aria-current={activePage === id ? 'location' : undefined}>
            {activePage === id && (
              <motion.span
                layoutId="tomo-nav-active-pill"
                className="tomo-nav-active-pill"
                aria-hidden="true"
                transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
              />
            )}
            <span className="tomo-nav-label">{label}</span>
          </button>
        ))}
      </nav>
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key="tomo-toast"
            className="tomo-toast"
            role="status"
            initial={{ opacity: 0, y: -14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          >
            <span>{toastMessage}</span>
            <button type="button" onClick={() => setToastMessage('')} aria-label="Dismiss notification">×</button>
          </motion.div>
        )}
      </AnimatePresence>
      {loading && <ReadingLoading onCancel={cancelReading} returnFocusRef={readingTriggerRef} isBuiltIn={isBuiltInLoading} />}
      <main ref={mainRef} inert={loading ? '' : undefined} className="scroll-container tomo-main" onScroll={handleScroll} aria-busy={loading}>
        <HeroSection nomoEnabled={Boolean(LocalNomo)} jumpToPage={jumpToPage} />
        <InputSection p1Name={p1Name} setP1Name={setP1Name} p1Dob={p1Dob} setP1Dob={setP1Dob} p2Name={p2Name} setP2Name={setP2Name} p2Dob={p2Dob} setP2Dob={setP2Dob} relType={relType} setRelType={setRelType} mood={mood} setMood={setMood} loading={loading} aiRetrySeconds={aiRetrySeconds} inputError={inputError} onCalculate={() => onCalculate(false)} onDemo={() => onCalculate(true)} />
        {result && <MatchResult result={result} p1Name={result.inputs.p1Name} p2Name={result.inputs.p2Name} relType={result.inputs.relType} mood={result.inputs.mood} jumpToPage={jumpToPage} />}
        {!result && <footer className="tomo-footer">Good company. Unexpected discoveries. <span>tomo + nomo · Made for your kind of two.</span></footer>}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TomoApp />} />
        <Route
          path="/nomo/*"
          element={LocalNomo ? <Suspense fallback={null}><LocalNomo /></Suspense> : <NomoComingSoon />}
        />
      </Routes>
    </BrowserRouter>
    </MotionConfig>
  );
}
