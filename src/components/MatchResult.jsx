import React, { useEffect, useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { analyzePair, getScoreResonanceTier } from '../utils/astrology';
import confetti from 'canvas-confetti';
import PlayerAvatar from './PlayerAvatar';
import TomoPortrait from './TomoPortrait';
import { chartPlacementLabel } from '../utils/chartNotes';
import { createTomoCard } from '../utils/destinyCard';
import CardPreview from './CardPreview';
import { audioManager } from '../utils/audioManager';

const EXPO_OUT = [0.16, 1, 0.3, 1];
const REVEAL_VIEWPORT = { once: true, amount: 'some' };

function ReadingText({ text }) {
  return <div className="tomo-reading-text" lang="my">{String(text || '').split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => {
    const headed = paragraph.match(/^\s*\[([^\]]+)\]\s*\n([\s\S]+)$/);
    return headed ? <section key={index}><h3>{headed[1]}</h3><p>{headed[2]}</p></section> : <p key={index}>{paragraph}</p>;
  })}</div>;
}

function MatchResult({ result, p1Name, p2Name, relType, mood, jumpToPage }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const [revealedResult, setRevealedResult] = useState(null);
  const scoreRing = useRef(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportedCard, setExportedCard] = useState(null);
  const [exportError, setExportError] = useState('');
  const [isCardOpen, setIsCardOpen] = useState(false);
  const exportRequest = useRef(0);
  useEffect(() => () => { exportRequest.current++; }, []);
  useEffect(() => () => { if (exportedCard?.url) URL.revokeObjectURL(exportedCard.url); }, [exportedCard]);
  const navigate = useNavigate();
  const [profileIndex, setProfileIndex] = useState(0);
  const [profileDir, setProfileDir] = useState(1);
  const profileTabs = useRef([]);

  const selectProfile = next => {
    if (next === profileIndex) return;
    setProfileDir(next > profileIndex ? 1 : -1);
    setProfileIndex(next);
  };

  useEffect(() => {
    exportRequest.current++;
    setIsExporting(false);
    setIsCardOpen(false);
    setExportedCard(null);
    setExportError('');
    const numericScore = Number(result.chemistry_score);
    const targetScore = Math.min(100, Math.max(0, Number.isFinite(numericScore) ? Math.round(numericScore) : 50));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    setAnimatedScore(reducedMotion.matches ? targetScore : 0);
    const ring = scoreRing.current;
    let animId = 0;
    let observer;
    let finished = false;

    const finishReveal = () => {
      if (finished) return;
      finished = true;
      setAnimatedScore(targetScore);
      const bounds = ring.getBoundingClientRect();
      const x = (bounds.left + bounds.width / 2) / window.innerWidth;
      const y = (bounds.top + bounds.height / 2) / window.innerHeight;
      const onScreen = x > 0 && x < 1 && y > 0 && y < 1;
      if (onScreen) void audioManager.playEffect('score');
      if (reducedMotion.matches) return;
      setRevealedResult(result);
      if (onScreen) {
        confetti({ particleCount: 38, spread: 70, startVelocity: 24, gravity: 0.85, scalar: 0.75, origin: { x, y }, colors: ['#ffcb83', '#ff9769', '#e5b3ff'], disableForReducedMotion: true });
      }
    };

    const startReveal = () => {
      observer?.disconnect();
      if (reducedMotion.matches) {
        finishReveal();
        return;
      }
      const startTime = performance.now();
      const animate = now => {
        if (reducedMotion.matches) {
          finishReveal();
          return;
        }
        const progress = Math.min(1, (now - startTime) / 900);
        setAnimatedScore(Math.round((1 - (1 - progress) ** 3) * targetScore));

        if (progress < 1) {
          animId = requestAnimationFrame(animate);
          return;
        }

        finishReveal();
      };
      animId = requestAnimationFrame(animate);
    };

    if (typeof IntersectionObserver === 'undefined') {
      startReveal();
    } else {
      observer = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio >= 0.45) startReveal();
      }, { threshold: 0.45 });
      observer.observe(ring);
    }
    const finishWithoutMotion = () => {
      if (!reducedMotion.matches) return;
      setAnimatedScore(targetScore);
      if (animId) {
        cancelAnimationFrame(animId);
        finishReveal();
      }
    };
    reducedMotion.addEventListener('change', finishWithoutMotion);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(animId);
      reducedMotion.removeEventListener('change', finishWithoutMotion);
    };
  }, [result]);

  const analysis = useMemo(() => result.p1Secret && result.p2Secret ? analyzePair(result.p1Secret, result.p2Secret, relType) : null, [result, relType]);
  const breakdown = analysis?.components || [];
  const p1 = result.p1Secret || {};
  const p2 = result.p2Secret || {};
  const resonanceTier = getScoreResonanceTier(Number(result.chemistry_score));

  const handleDownloadCard = async () => {
    if (isExporting) return;
    if (exportedCard) { setIsCardOpen(true); return; }
    const request = ++exportRequest.current;
    setIsExporting(true);
    setExportError('');
    try {
      const card = await createTomoCard({ result, p1Name, p2Name, relType, mood, breakdown });
      if (request !== exportRequest.current) return;
      setExportedCard({ ...card, url: URL.createObjectURL(card.blob) });
      setIsCardOpen(true);
    } catch {
      if (request === exportRequest.current) setExportError('Your card could not be created. Please try again.');
    } finally {
      if (request === exportRequest.current) setIsExporting(false);
    }
  };

  const profile = profileIndex === 0 ? p1 : p2;
  const names = [p1Name, p2Name];
  const metricNames = ['Western astrology', 'Myanmar Mahabote', 'Chinese zodiac', 'Five elements', 'Numerology'];

  return (
    <>
      {isCardOpen && exportedCard && <CardPreview card={exportedCard} onClose={() => setIsCardOpen(false)} />}
      <section id="page-gauge" className="page-section tomo-result" aria-labelledby="match-heading">
        <div className="tomo-section-heading"><div><p className="tomo-section-kicker">✦ Duo story unlocked!</p><h2 id="match-heading">{p1Name} <span className="tomo-name-amp">&</span> {p2Name}</h2></div><div className="tomo-reading-tags"><span>{relType === 'Couple' ? '♡ Couple' : '✳ Friends'}</span><span>{mood} voice</span></div></div>
        <div className="tomo-reading-origin"><span>{result.readingInfo?.source === 'gemini' ? `Gemini AI · ${result.readingInfo.model}${result.readingInfo.cached ? ' · cached' : ''}` : result.readingInfo?.fallback ? 'Built-in fallback · AI did not complete' : 'Built-in story · no AI used'}</span><p>Astrology-inspired entertainment, not a measured personality or relationship probability. Birth time is not supplied; chart details are approximate.</p></div>
        {result.readingInfo?.fallback && result.readingInfo.failureMessage && <div className="tomo-reading-origin" role="status"><p>{result.readingInfo.failureMessage}{result.readingInfo.reference && <> Support reference: {result.readingInfo.reference}.</>}</p></div>}
        <motion.div
          className="tomo-match-summary"
          data-score-revealed={revealedResult === result || undefined}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.55, ease: EXPO_OUT }}
        >
          <div ref={scoreRing} className="tomo-score-ring" role="img" aria-label={String(result.chemistry_score) + ' out of 100 compatibility points'}>
            <svg className="tomo-score-dial" viewBox="0 0 100 100" fill="none" aria-hidden="true">
              <circle className="score-ticks" cx="50" cy="50" r="45" pathLength="40" strokeDasharray=".18 .82" strokeWidth="2.2" transform="rotate(-90 50 50)" />
              <circle className="score-track" cx="50" cy="50" r="39" strokeWidth="3" />
              {animatedScore > 0 && <circle className="score-value" cx="50" cy="50" r="39" pathLength="100" strokeWidth="3" strokeDasharray="100" strokeDashoffset={100 - animatedScore} strokeLinecap="round" transform="rotate(-90 50 50)" />}
              <path className="score-star" d="M50 23q.5 3.5 4 4-3.5.5-4 4-.5-3.5-4-4 3.5-.5 4-4Z" fill="#ffcb83" />
            </svg>
            <div><strong>{animatedScore}<small>/100</small></strong><span lang="my">လိုက်ဖက်မှု ရမှတ်</span></div>
          </div>
          <div className="tomo-match-story"><p className="tomo-section-kicker" lang="my">{resonanceTier.levelMm}</p><h3 lang="my">{result.relationship_title}</h3><p>A little insight into your shared rhythm, your differences, and the ways you can grow together.</p><button type="button" onClick={() => jumpToPage('page-readings')} className="tomo-text-button">Read your profiles <span aria-hidden="true">↓</span></button></div>
        </motion.div>
        <details className="tomo-metrics"><summary>What shapes your reading?<span>Explore the five influences</span></summary><p className="tomo-score-explanation" lang="my">ကဏ္ဍတိုင်းကို {analysis?.baseline ?? 65} မှ စတွက်ပြီး အောက်ပါစည်းမျဉ်းများအရ တိုး/လျော့ပါတယ်။ နောက်ဆုံးအမှတ်မှာ ကဏ္ဍအလေးချိန်များနဲ့ ပေါင်းတွက်ပြီး အနီးဆုံးကိန်းပြည့်သို့ ဝိုင်းထားပါတယ်။ {analysis?.baseline ?? 65} သည် ဂိမ်းအခြေခံအမှတ်ပါ။</p><div className="tomo-metric-grid">{breakdown.map((metric, index) => <div key={metricNames[index]}><p><span>{metricNames[index]}</span><strong>{Number(metric.score.toFixed(1))}/100</strong></p><div className="tomo-metric-track"><div style={{ width: metric.score + '%', '--bar-delay': `${index * 65}ms` }} /></div><p className="tomo-metric-weight" lang="my">အလေးချိန် {Math.round(metric.weight * 100)}/100 · နောက်ဆုံးအမှတ်သို့ {metric.weightedDelta >= 0 ? '+' : ''}{Number(metric.weightedDelta.toFixed(3))}</p><ul className="tomo-metric-reasons" lang="my">{metric.rules.map((rule, ruleIndex) => <li key={ruleIndex}><strong>{rule.delta > 0 ? '+' : ''}{Number(rule.delta.toFixed(1))}</strong> {rule.reason}</li>)}</ul></div>)}</div>{analysis && <p className="tomo-score-explanation">{analysis.baseline} {breakdown.map(metric => `${metric.weightedDelta >= 0 ? '+' : '−'} ${Math.abs(metric.weightedDelta).toFixed(3)}`).join(' ')} = {analysis.rawScore.toFixed(3)} → {analysis.score}/100</p>}</details>
        <div className="tomo-result-actions"><button type="button" disabled={isExporting} onClick={handleDownloadCard} className="tomo-outline-button">{isExporting ? 'Preparing your card…' : 'Save our card'} <span aria-hidden="true">↧</span></button><button type="button" onClick={() => jumpToPage('page-inputs')} className="tomo-text-button">Edit your details</button></div>
        {exportedCard && <p className="tomo-export-status" role="status">Your card is ready. <a href={exportedCard.url} download={exportedCard.filename}>Download PNG</a></p>}
        {exportError && <p className="tomo-form-error" role="alert">{exportError}</p>}
      </section>
      <section id="page-readings" className="page-section" aria-labelledby="profiles-heading">
        <div className="tomo-section-heading"><div><p className="tomo-section-kicker">Behind the connection</p><h2 id="profiles-heading">Uncovering your duo dynamics</h2></div><p lang="my">နှစ်ယောက်လုံးရဲ့ စိတ်နေစိတ်ထားကို တစ်ယောက်ချင်း ဖတ်ကြည့်ရအောင်။</p></div>
        <motion.div
          className="tomo-profiles"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.55, ease: EXPO_OUT }}
        >
          <div className="tomo-profile-tabs" role="tablist" aria-label="Choose a person's profile">{names.map((name, index) => <button type="button" key={index} ref={element => { profileTabs.current[index] = element; }} id={'profile-tab-' + index} role="tab" aria-selected={profileIndex === index} aria-controls="profile-panel" tabIndex={profileIndex === index ? 0 : -1} onClick={() => selectProfile(index)} onKeyDown={event => {
            let next;
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') next = 1 - index;
            else if (event.key === 'Home') next = 0;
            else if (event.key === 'End') next = 1;
            else return;
            event.preventDefault(); selectProfile(next); profileTabs.current[next]?.focus();
          }}><PlayerAvatar number={index + 1} /><span>{name}<small>{index === 0 ? 'First person' : 'Second person'}</small></span><span className="tomo-profile-tab-mark" aria-hidden="true">{profileIndex === index ? '✦' : '↗'}</span>{profileIndex === index && <motion.span layoutId="tomo-profile-tab-bar" className="tomo-profile-tab-bar" aria-hidden="true" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}</button>)}</div>
          <article id="profile-panel" role="tabpanel" aria-labelledby={'profile-tab-' + profileIndex} tabIndex={0} className="tomo-profile-panel">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={profileIndex}
                className="tomo-profile-page"
                data-profile={profileIndex}
                initial={{ opacity: 0, x: profileDir * 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: profileDir * -20 }}
                transition={{ duration: 0.24, ease: EXPO_OUT }}
              >
                <ReadingText text={profileIndex === 0 ? result.tomo_deep_reading_p1 : result.tomo_deep_reading_p2} />
              </motion.div>
            </AnimatePresence>
            <details className="tomo-chart-notes"><summary>Birth chart notes</summary><p>Birth time and time zone were not supplied. Planet signs use noon UTC estimates; alternatives shown may apply at other birth times or time zones.</p><div>{[['Sun', chartPlacementLabel(profile, 'sun')], ['Moon', chartPlacementLabel(profile, 'moon')], ['Venus', chartPlacementLabel(profile, 'venus')], ['Mars', chartPlacementLabel(profile, 'mars')], ['Life path', profile.lifePathNumber]].filter(([, value]) => value).map(([label, value]) => <span key={label}>{label}<strong>{value}</strong></span>)}</div><p>Chinese year uses an approximate February 4 solar-year boundary. Mahabote houses use a simplified Myanmar-year calculation.</p></details>
          </article>
        </motion.div>
      </section>
      <section id="page-synergy" className="page-section" aria-labelledby="together-heading">
        <div className="tomo-section-heading"><div><p className="tomo-section-kicker">Where distance disappears</p><h2 id="together-heading">Better, together.</h2></div><p>What feels easy. What takes a little care.</p></div>
        <article className="tomo-dynamic"><ReadingText text={result.tomo_dynamic_insight} /></article>
        <div className="tomo-growth-grid">
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.55, delay: 0, ease: EXPO_OUT }}
          >
            <h3><span aria-hidden="true">✳</span> Where you shine</h3>
            <ul lang="my">{result.tomo_strengths.map((text, index) => <li key={index}>{text}</li>)}</ul>
          </motion.section>
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.55, delay: 0.08, ease: EXPO_OUT }}
          >
            <h3><span aria-hidden="true">✧</span> Room to grow</h3>
            <ul lang="my">{result.tomo_challenges.map((text, index) => <li key={index}>{text}</li>)}</ul>
          </motion.section>
        </div>
        <motion.article
          className="tomo-letter"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.55, ease: EXPO_OUT }}
        >
          <div className="tomo-letter-heading"><TomoPortrait pose="note" /><div><p>A note from Tomo</p><small>A little something to take with you.</small></div><span aria-hidden="true">♡</span></div>
          <ReadingText text={result.tomo_secret_advice} />
          <p className="tomo-letter-signature">with love, Tomo ✳</p>
        </motion.article>
        <div className="tomo-ending"><div><h3>Keep a little piece of this.</h3><p>Save your card, share it, and start a conversation.</p></div><button type="button" disabled={isExporting} onClick={handleDownloadCard} className="tomo-primary">{isExporting ? 'Preparing…' : 'Save our card'} <span aria-hidden="true">↧</span></button></div>
        <footer className="tomo-footer"><button type="button" className="tomo-text-button" onClick={() => navigate('/nomo')}>How well do you know each other? Play Nomo ↗</button><button type="button" className="tomo-text-button" onClick={() => jumpToPage('page-inputs')}>Start another reading</button></footer>
      </section>
    </>
  );
}

export default MatchResult;
