import React, { useEffect, useRef, useState } from 'react';
import ArcadeGlyph from './ArcadeGlyph';
import { audioManager } from '../utils/audioManager';

function NomoIllustration() {
  return (
    <svg viewBox="0 0 220 220" fill="none" aria-hidden="true">
      <path d="M80 155q-15 8-13 23m73-23q15 8 13 23" stroke="#68abac" strokeWidth="16" strokeLinecap="round" />
      <path d="M80 177v24q10 14 23 1l7-8 7 8q13 13 23-1v-24" fill="#70b4b6" stroke="#244452" strokeWidth="4" />
      <path d="M77 146h66v32q-2 18-33 18t-33-18Z" fill="#a4ded5" stroke="#244452" strokeWidth="4" />
      <path d="M111 160c-3 6-8 10-8 15a8 8 0 0 0 16 0c0-5-5-9-8-15Z" fill="#447f8a" />
      <path d="M41 109V95a69 69 0 0 1 138 0v14" stroke="#244452" strokeWidth="12" />
      <path d="M41 105V95a69 69 0 0 1 138 0v10" stroke="#8bcac7" strokeWidth="5" />
      <path d="M106 15q4-7 9 0c10 20 26 34 40 53 14 18 20 34 18 50-3 28-26 44-63 44s-60-16-63-44c-2-16 4-33 18-50 14-19 30-33 41-53Z" fill="#a1d9de" stroke="#244452" strokeWidth="4" />
      <path d="M104 34c-11 18-30 32-39 50m-5 12-2 7" stroke="#e3fff7" strokeWidth="5" strokeLinecap="round" />
      <path d="M51 124c17 37 101 37 118 0-3 25-25 38-59 38s-56-13-59-38Z" fill="#66abae" />
      <rect x="32" y="95" width="21" height="42" rx="9" fill="#78b8d0" stroke="#244452" strokeWidth="4" />
      <rect x="167" y="95" width="21" height="42" rx="9" fill="#78b8d0" stroke="#244452" strokeWidth="4" />
      <path d="M99 108q11-7 22 0" stroke="#397776" strokeWidth="5" />
      <rect x="58" y="94" width="43" height="33" rx="13" fill="#e1f9d2" stroke="#397776" strokeWidth="4" />
      <rect x="119" y="94" width="43" height="33" rx="13" fill="#e1f9d2" stroke="#397776" strokeWidth="4" />
      <path d="M80 108v5m60-5v5" stroke="#244452" strokeWidth="7" strokeLinecap="round" />
      <path d="M103 133q7 8 14 0" stroke="#244452" strokeWidth="3" strokeLinecap="round" />
      <path d="M49 129q1 18 20 18h11" stroke="#244452" strokeWidth="4" strokeLinecap="round" />
      <rect x="72" y="143" width="15" height="8" rx="4" fill="#76b9cd" stroke="#244452" strokeWidth="2" />
    </svg>
  );
}

function StageSky() {
  return (
    <svg className="tomo-stage-sky" viewBox="0 0 820 310" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
      <g className="tomo-stage-chart">
        <path d="M-30 320Q410 217 850 320M-30 342Q410 231 850 342M-30 366Q410 250 850 366M-30 389Q410 271 850 389" />
        <path d="M102 152l45-42 67 25 34-48m311 109 47-38 49 21 55-60" />
        <ellipse cx="410" cy="154" rx="254" ry="65" transform="rotate(-10 410 154)" />
        <ellipse cx="410" cy="154" rx="219" ry="100" transform="rotate(15 410 154)" strokeDasharray="2 6" />
      </g>
      <g className="tomo-stage-stars">
        <path d="M248 75c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12Zm462 34c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10ZM555 55c1 5 3 7 8 8-5 1-7 3-8 8-1-5-3-7-8-8 5-1 7-3 8-8Z" />
        <circle cx="102" cy="152" r="2" /><circle cx="147" cy="110" r="3" /><circle cx="214" cy="135" r="2" />
        <circle cx="559" cy="196" r="2" /><circle cx="606" cy="158" r="3" /><circle cx="655" cy="179" r="2" />
        <circle cx="91" cy="66" r="1.5" /><circle cx="302" cy="201" r="2" /><circle cx="533" cy="226" r="2.5" /><circle cx="736" cy="200" r="1.5" />
      </g>
    </svg>
  );
}

function StageMascot({ character }) {
  const video = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const clip = video.current;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => {
      if (preference.matches) {
        clip.pause();
      } else {
        clip.play().catch(() => {});
      }
    };
    updateMotion();
    preference.addEventListener('change', updateMotion);
    return () => preference.removeEventListener('change', updateMotion);
  }, []);

  return (
    <span className="tomo-stage-mascot" aria-hidden="true">
      {character === 'tomo'
        ? <img src="/mascots/tomo-wave.webp" width="256" height="256" alt="" draggable={false} />
        : <NomoIllustration />}
      <video
        ref={video}
        className={playing ? 'is-playing' : undefined}
        src={`/${character}-main.mp4`}
        muted
        loop
        playsInline
        preload="none"
        tabIndex={-1}
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setPlaying(false)}
      />
    </span>
  );
}

export default function TomoStage({ isTomo, boops, onBoop }) {
  const reactions = ['Hey, that tickles!', 'Bestie energy detected.', 'Okay, we like you!', 'One more adventure?'];
  const character = isTomo ? 'tomo' : 'nomo';
  const stageRef = useRef(null);
  const pointerRafRef = useRef(0);

  useEffect(() => () => {
    if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current);
  }, []);

  const handlePointerMove = event => {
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
    <div
      ref={stageRef}
      className="tomo-stage"
      data-world={isTomo ? 'solar' : 'ice'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <StageSky />
      <div key={character} className="tomo-stage-scan" aria-hidden="true" />
      <div key={`ticket-${character}`} className="tomo-stage-ticket"><ArcadeGlyph name={isTomo ? 'heart' : 'bolt'} />{isTomo ? 'A little cosmic chemistry' : 'Bestie knowledge: put to the test'}</div>
      <button type="button" className="tomo-stage-boop" onClick={() => { void audioManager.playEffect('boop'); onBoop(); }} aria-label={`Say hello to ${isTomo ? 'Tomo' : 'Nomo'}`}>
        <span className="tomo-stage-halo" aria-hidden="true" />
        <StageMascot key={character} character={character} />
        {boops > 0 && <span key={boops} className="tomo-boop-burst" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>}
      </button>
      <div className="tomo-stage-speech" role="status">
        <span key={`${character}-${boops}`}>{boops ? reactions[(boops - 1) % reactions.length] : isTomo ? 'You + me = ?' : 'Think you know me?'}</span>
      </div>
      <span key={`name-${character}`} className="tomo-stage-name"><strong>{isTomo ? 'Tomo' : 'Nomo'}</strong>{isTomo ? 'Your connection guide' : 'Your challenge host'}</span>
    </div>
  );
}
