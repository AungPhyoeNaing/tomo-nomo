import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import ArcadeGlyph from '../../components/ArcadeGlyph';
import { audioManager } from '../../utils/audioManager';

const EXPO_OUT = [0.16, 1, 0.3, 1];
const NOMO_REACTIONS = [
  'Challenge accepted!',
  'Think you know me?',
  'No peeking at answers!',
  'Bestie check incoming!'
];

function NomoStageSky() {
  return (
    <svg className="nomo-stage-sky" viewBox="0 0 820 310" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
      <g className="nomo-stage-chart">
        <path d="M-30 320Q410 217 850 320M-30 342Q410 231 850 342M-30 366Q410 250 850 366M-30 389Q410 271 850 389" />
        <path d="M102 152l45-42 67 25 34-48m311 109 47-38 49 21 55-60" />
        <ellipse cx="410" cy="154" rx="254" ry="65" transform="rotate(-10 410 154)" />
        <ellipse cx="410" cy="154" rx="219" ry="100" transform="rotate(15 410 154)" strokeDasharray="2 6" />
      </g>
      <g className="nomo-stage-stars">
        <path d="M248 75c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12Zm462 34c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10ZM555 55c1 5 3 7 8 8-5 1-7 3-8 8-1-5-3-7-8-8 5-1 7-3 8-8Z" />
        <circle cx="102" cy="152" r="2" /><circle cx="147" cy="110" r="3" /><circle cx="214" cy="135" r="2" />
        <circle cx="559" cy="196" r="2" /><circle cx="606" cy="158" r="3" /><circle cx="655" cy="179" r="2" />
        <circle cx="91" cy="66" r="1.5" /><circle cx="302" cy="201" r="2" /><circle cx="533" cy="226" r="2.5" /><circle cx="736" cy="200" r="1.5" />
      </g>
    </svg>
  );
}

function NomoHeroSection({ onScrollToForm }) {
  const [boops, setBoops] = useState(0);
  const stageRef = useRef(null);
  const pointerRafRef = useRef(0);

  useEffect(() => () => {
    if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current);
  }, []);

  const handlePointerMove = (event) => {
    if (event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const node = stageRef.current;
    if (!node) return;
    const clientX = event.clientX;
    const clientY = event.clientY;
    if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current);
    pointerRafRef.current = requestAnimationFrame(() => {
      pointerRafRef.current = 0;
      const rect = node.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const mx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
      const my = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));
      node.style.setProperty('--mx', mx.toFixed(3));
      node.style.setProperty('--my', my.toFixed(3));
    });
  };

  const handlePointerLeave = () => {
    if (pointerRafRef.current) {
      cancelAnimationFrame(pointerRafRef.current);
      pointerRafRef.current = 0;
    }
    const node = stageRef.current;
    if (node) {
      node.style.setProperty('--mx', '0');
      node.style.setProperty('--my', '0');
    }
  };

  return (
    <section className="nomo-arcade-hero" aria-labelledby="nomo-hero-heading">
      <motion.p
        className="arcade-welcome"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, delay: 0.04, ease: EXPO_OUT }}
      >
        <span className="arcade-online" /> Nomo · The two-player challenge
      </motion.p>

      <motion.h1
        id="nomo-hero-heading"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.56, delay: 0.1, ease: EXPO_OUT }}
      >
        Best friends?<br />Prove it.
      </motion.h1>

      <motion.p
        className="arcade-intro"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.52, delay: 0.18, ease: EXPO_OUT }}
      >
        Pick your questions. Guess their answers.<br />Find out who really knows who.
      </motion.p>

      <motion.div
        className="nomo-arcade-machine"
        initial={{ opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, delay: 0.24, ease: EXPO_OUT }}
      >
        <div className="nomo-machine-top">
          <span><i /> The bestie challenge</span>
          <span>⚡ &nbsp; Made for two</span>
        </div>

        <div
          ref={stageRef}
          className="nomo-stage"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <NomoStageSky />
          <div className="nomo-stage-scan" aria-hidden="true" />
          <div className="nomo-stage-ticket">
            <ArcadeGlyph name="bolt" /> Two-player Wi-Fi quiz
          </div>

          <button
            type="button"
            className="nomo-stage-boop"
            onClick={() => { void audioManager.playEffect('boop'); setBoops((count) => count + 1); }}
            aria-label="Say hello to Nomo"
          >
            <span className="nomo-stage-halo" aria-hidden="true" />
            <span className="nomo-stage-mascot" aria-hidden="true">
              <video
                src="/nomo-main.mp4"
                autoPlay
                loop
                muted
                playsInline
                tabIndex={-1}
              />
            </span>
            {boops > 0 && (
              <span key={boops} className="nomo-boop-burst" aria-hidden="true">
                <i /><i /><i /><i /><i /><i />
              </span>
            )}
          </button>

          <div className="nomo-stage-speech" role="status">
            <span key={boops}>
              {NOMO_REACTIONS[boops % NOMO_REACTIONS.length]}
            </span>
          </div>

          <span className="nomo-stage-name">
            <strong>Nomo</strong>Your challenge host
          </span>
        </div>

        <div className="nomo-control-deck">
          <div className="nomo-game-rules">
            <span><b>1</b> Invite your person</span>
            <span><b>2</b> Make your guesses</span>
            <span><b>3</b> Reveal your score</span>
          </div>

          <div className="nomo-start-row">
            <div>
              <strong>Ready for a two-player round?</strong>
              <p lang="my" className="nomo-burmese-intro">သူငယ်ချင်းအကြောင်း ဘယ်လောက်သိလဲ စမ်းကြည့်ရအောင်။</p>
            </div>
            <button
              type="button"
              onClick={onScrollToForm}
              className="nomo-button-3d-primary nomo-enter font-['Fredoka']"
            >
              <span><span aria-hidden="true">▶</span> Enter the lobby</span>
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export default NomoHeroSection;
