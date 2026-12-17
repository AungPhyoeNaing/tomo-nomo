import React, { useEffect, useRef, useState } from 'react';
import TomoPortrait from './TomoPortrait';
import './ReadingLoading.css';

export const MAGIC_FRAMES = [
  '/mascots/magic/tomo-magic-1.webp',
  '/mascots/magic/tomo-magic-2.webp',
  '/mascots/magic/tomo-magic-3.webp',
  '/mascots/magic/tomo-magic-4.webp',
];

const MAGIC_PARTICLES = [
  { char: '✦', id: 'a' },
  { char: '✧', id: 'b' },
  { char: '★', id: 'c' },
  { char: '♥', id: 'd' },
  { char: '✦', id: 'e' },
  { char: '♥', id: 'f' },
];

export default function ReadingLoading({ onCancel, returnFocusRef, isBuiltIn = false }) {
  const panelRef = useRef(null);
  const cancelRef = useRef(null);
  const [longWait, setLongWait] = useState(false);

  useEffect(() => {
    const previousFocus = returnFocusRef?.current || document.activeElement;
    panelRef.current?.focus();
    const timer = setTimeout(() => setLongWait(true), 15000);
    return () => {
      clearTimeout(timer);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [returnFocusRef]);

  const handleKeyDown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onCancel();
    } else if (event.key === 'Tab') {
      // The cancel button is the dialog's only interactive control.
      event.preventDefault();
      cancelRef.current?.focus();
    }
  };

  return (
    <div className="tomo-loading" role="dialog" aria-modal="true" aria-labelledby="loading-title" aria-describedby="loading-description" onKeyDown={handleKeyDown}>
      <div ref={panelRef} tabIndex={-1} className="tomo-loading-panel tomo-letter-loading">
        <div className="tomo-loading-bar" aria-hidden="true">
          <span className="tomo-loading-bar-title"><i />TOMO · MAGIC GLOBE</span>
          <span className="tomo-loading-bar-tag">{isBuiltIn ? '✦ STORY CAST' : '✦ LIVE CAST'}</span>
        </div>
        <div className="tomo-loading-body">
          <div className="tomo-magic-wrap" aria-hidden="true">
            <div className="tomo-magic-halo" />
            <div className="tomo-magic-orbit" />
            <span className="tomo-magic-spark tomo-magic-spark-a">✦</span>
            <span className="tomo-magic-spark tomo-magic-spark-b">✧</span>
            <span className="tomo-magic-spark tomo-magic-spark-c">★</span>
            <span className="tomo-magic-spark tomo-magic-spark-d">✦</span>
            <div className="tomo-magic-stage">
              <span className="tomo-magic-fallback"><TomoPortrait pose="note" /></span>
              <div className="tomo-magic-cinema">
                {MAGIC_FRAMES.map((src, index) => (
                  <img
                    key={src}
                    src={src}
                    alt=""
                    className={`tomo-magic-frame tomo-magic-frame-${index + 1}`}
                    loading="eager"
                    decoding="sync"
                    draggable={false}
                  />
                ))}
                <div className="tomo-magic-orb-aura" />
                <div className="tomo-magic-ring" />
                <div className="tomo-magic-shock-rays" />
                <div className="tomo-magic-flash" />
                <div className="tomo-magic-particles">
                  {MAGIC_PARTICLES.map(particle => (
                    <span key={particle.id} className={`tomo-magic-particle tomo-magic-particle-${particle.id}`}>
                      {particle.char}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <h2 id="loading-title">
            Tomo is checking<br />
            <span className="tomo-loading-accent">the magic globe…</span>
          </h2>
          <div className="tomo-magic-meter" aria-hidden="true">
            <div className="tomo-magic-meter-fill" />
          </div>
          <p id="loading-description" className="tomo-loading-charm" lang="my">
            တိုမိုက မှော်ဖန်လုံးလေးထဲ နှစ်ယောက်လုံးရဲ့ ဖတ်ရှုချက်ကို ကြည့်ပေးနေပြီနော်။
          </p>
          <p className="tomo-loading-reassurance" role="status" aria-live="polite" aria-atomic="true">
            <span className="tomo-reassurance-star" aria-hidden="true">✦</span>
            {isBuiltIn
              ? 'Conjuring your duo’s story…'
              : longWait
                ? 'Still conjuring your story. You can keep waiting or cancel.'
                : 'Usually ready in a few seconds.'}
          </p>
          <button ref={cancelRef} type="button" className="tomo-outline-button tomo-cancel-reading" onClick={onCancel}>Cancel reading</button>
        </div>
      </div>
    </div>
  );
}
