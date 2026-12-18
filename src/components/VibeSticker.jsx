import React, { useId } from 'react';

export default function VibeSticker({ vibe }) {
  const id = useId().replace(/:/g, '');

  if (vibe === 'Sweet') {
    const aura = `${id}-sw-aura`;
    const env = `${id}-sw-env`;
    const heart = `${id}-sw-heart`;
    const gold = `${id}-sw-gold`;

    return (
      <svg className="tomo-vibe-art" viewBox="0 0 80 72" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id={aura} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff8fb5" stopOpacity="0.55" />
            <stop offset="68%" stopColor="#ff8fb5" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#ff8fb5" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={env} x1="15%" y1="10%" x2="88%" y2="90%">
            <stop offset="0%" stopColor="#fffaf4" />
            <stop offset="62%" stopColor="#fce8dd" />
            <stop offset="100%" stopColor="#f0d7cb" />
          </linearGradient>
          <radialGradient id={heart} cx="34%" cy="28%" r="74%">
            <stop offset="0%" stopColor="#ffd6e3" />
            <stop offset="32%" stopColor="#ff8cb3" />
            <stop offset="72%" stopColor="#ff6e9c" />
            <stop offset="100%" stopColor="#c22457" />
          </radialGradient>
          <linearGradient id={gold} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff6cf" />
            <stop offset="55%" stopColor="#ffe087" />
            <stop offset="100%" stopColor="#e5a673" />
          </linearGradient>
        </defs>

        <circle cx="40" cy="38" r="30" fill={`url(#${aura})`} opacity="0.45" />

        {/* Tilted folded mini love-envelope behind upper-right */}
        <g transform="rotate(11 50 28)">
          <rect x="31" y="13" width="35" height="24" rx="5.5" fill={`url(#${env})`} stroke="#5c2c44" strokeWidth="1.7" />
          <path d="M32.5 16.5 48.5 27.5 64.5 16.5" fill="none" stroke="#e5a673" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M33 34.5 43.5 25.5M64 34.5 53.5 25.5" fill="none" stroke="#e5a673" strokeWidth="1.35" strokeLinecap="round" opacity="0.7" />
        </g>

        {/* Plush 3D heart wax-seal gem */}
        <path
          d="M35.5 59.5c-1.4.8-3.1.8-4.5 0C19.2 52.8 11.5 41.2 13.5 29.8c1.5-8.5 9.2-13.4 16.8-11 2.2.7 3.9 2.1 5.2 4 1.3-1.9 3-3.3 5.2-4 7.6-2.4 15.3 2.5 16.8 11 2 11.4-5.7 23-17.5 29.7Z"
          fill={`url(#${heart})`}
          stroke="#571e39"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        {/* Upper-left glossy specular crescent */}
        <path
          d="M19.2 31.5c-.6-4.8 2.1-8.8 6.4-9.6 2-.4 4.1.2 5.4 1.6"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity="0.72"
        />
        <circle cx="21.5" cy="36.5" r="1.4" fill="#ffffff" opacity="0.6" />
        {/* Lower-right bounce-light rim */}
        <path
          d="M52.5 34.5c-.8 7.4-5.5 14.5-12.5 19.2"
          fill="none"
          stroke="#ffc2d6"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.55"
        />
        {/* Center inlaid gold heart-spark glint */}
        <path
          d="M35.5 32.8c.9 3.1 2 4.2 5.1 5.1-3.1.9-4.2 2-5.1 5.1-.9-3.1-2-4.2-5.1-5.1 3.1-.9 4.2-2 5.1-5.1Z"
          fill={`url(#${gold})`}
          stroke="#7d3b4d"
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* Animated micro-accents */}
        <g className="vibe-spark">
          <path
            d="M14.5 11.5c.8 2.8 1.7 3.7 4.5 4.5-2.8.8-3.7 1.7-4.5 4.5-.8-2.8-1.7-3.7-4.5-4.5 2.8-.8 3.7-1.7 4.5-4.5Z"
            fill="#ffe9a6"
            stroke="#5c2c44"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle cx="63.5" cy="51.5" r="2.6" fill="#fff3e0" stroke="#5c2c44" strokeWidth="1.3" />
        </g>
      </svg>
    );
  }

  if (vibe === 'Playful') {
    const aura = `${id}-pl-aura`;
    const ribbon = `${id}-pl-ribbon`;
    const star = `${id}-pl-star`;

    return (
      <svg className="tomo-vibe-art" viewBox="0 0 80 72" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id={aura} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd15c" stopOpacity="0.56" />
            <stop offset="70%" stopColor="#ffae42" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#ffae42" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={ribbon} x1="8%" y1="88%" x2="88%" y2="18%">
            <stop offset="0%" stopColor="#ff7d4d" />
            <stop offset="52%" stopColor="#ffc752" />
            <stop offset="100%" stopColor="#fff1b8" />
          </linearGradient>
          <radialGradient id={star} cx="36%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#fff8c9" />
            <stop offset="42%" stopColor="#ffc947" />
            <stop offset="82%" stopColor="#f39829" />
            <stop offset="100%" stopColor="#df791b" />
          </radialGradient>
        </defs>

        <circle cx="42" cy="36" r="30" fill={`url(#${aura})`} opacity="0.42" />

        {/* Sweeping candy-swirl comet ribbon arcing from lower-left */}
        <path
          d="M11.5 55.5c4.8-12 14.5-20.5 29.5-24.8 4.2-1.2 8.2-4 11.2-7.5 1.8 4.8.4 10.6-5.2 14.4-11.2 7.5-21.5 11.8-31.8 21.8-2.2 2.1-4.8-.9-3.7-3.9Z"
          fill={`url(#${ribbon})`}
          stroke="#6b3119"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M16.5 51.5c5.8-8.2 13.8-13.4 24.5-16.4"
          fill="none"
          stroke="#fff7d6"
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* Chubby rounded 5-point sculpted star body */}
        <path
          d="M42.8 11.2c1.2-2.6 4.8-2.6 6 0l5.3 11.1c.5 1 1.4 1.7 2.5 1.9l12.2 1.6c2.8.4 3.9 3.8 1.9 5.8l-8.9 8.5c-.8.8-1.2 1.9-1 3l2.2 12.1c.5 2.8-2.4 4.9-4.9 3.6l-10.8-5.8c-1-.5-2.2-.5-3.2 0l-10.8 5.8c-2.5 1.3-5.4-.8-4.9-3.6l2.2-12.1c.2-1.1-.2-2.2-1-3l-8.9-8.5c-2-2-.9-5.4 1.9-5.8l12.2-1.6c1.1-.2 2-.9 2.5-1.9l5.3-11.1Z"
          fill={`url(#${star})`}
          stroke="#5c2c18"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        {/* Upper-left glossy star highlight */}
        <path
          d="M43.8 15.8l-3.4 7.1M26.8 29.8l7.2-.9"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.65"
        />

        {/* Expressive cheeky kawaii face */}
        <circle cx="38.2" cy="34.5" r="2.6" fill="#431d28" />
        <circle cx="37.4" cy="33.6" r="0.9" fill="#ffffff" />
        <path d="M49.5 35.2c1.6-2.4 4-2.4 5.6 0" fill="none" stroke="#431d28" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="34.2" cy="39.2" rx="3.1" ry="1.8" fill="#ff8573" opacity="0.75" />
        <ellipse cx="55.8" cy="39.2" rx="3.1" ry="1.8" fill="#ff8573" opacity="0.75" />
        <path d="M42.8 39.2q3 3.4 6 0" fill="none" stroke="#431d28" strokeWidth="2.1" strokeLinecap="round" />

        {/* Animated pop accents */}
        <g className="vibe-spark">
          <path
            d="M65.5 11.5c.8 2.9 1.7 3.8 4.6 4.6-2.9.8-3.8 1.7-4.6 4.6-.8-2.9-1.7-3.8-4.6-4.6 2.9-.8 3.8-1.7 4.6-4.6Z"
            fill="#7ef2d4"
            stroke="#364a46"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle cx="24.5" cy="56.5" r="2.9" fill="#ff8450" stroke="#5c2c18" strokeWidth="1.3" />
        </g>
      </svg>
    );
  }

  // Mystic ("Thoughtful & poetic") — Astrolabe Crescent & Opalescent Crystal Orb
  const aura = `${id}-my-aura`;
  const moon = `${id}-my-moon`;
  const orb = `${id}-my-orb`;
  const ring = `${id}-my-ring`;

  return (
    <svg className="tomo-vibe-art" viewBox="0 0 80 72" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={aura} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#b88cff" stopOpacity="0.54" />
          <stop offset="68%" stopColor="#8858dc" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#8858dc" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={moon} cx="28%" cy="24%" r="78%">
          <stop offset="0%" stopColor="#f8f0ff" />
          <stop offset="46%" stopColor="#c79cff" />
          <stop offset="100%" stopColor="#6a3ab5" />
        </radialGradient>
        <radialGradient id={orb} cx="34%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="28%" stopColor="#ffeeb8" />
          <stop offset="68%" stopColor="#b88cff" />
          <stop offset="100%" stopColor="#5b31a8" />
        </radialGradient>
        <linearGradient id={ring} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffe7a8" />
          <stop offset="50%" stopColor="#d9b8ff" />
          <stop offset="100%" stopColor="#f2c478" />
        </linearGradient>
      </defs>

      <circle cx="40" cy="36" r="30" fill={`url(#${aura})`} opacity="0.44" />

      {/* Back half of tilted astrolabe orbit ring */}
      <g transform="rotate(-22 40 36)">
        <path
          d="M11 36a29 11 0 0 1 58 0"
          fill="none"
          stroke={`url(#${ring})`}
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.72"
        />
      </g>

      {/* Plush 3D sculpted crescent moon */}
      <path
        d="M44.5 11.5a24.5 24.5 0 1 0 16.5 41.2 19.6 19.6 0 0 1-16.5-41.2Z"
        fill={`url(#${moon})`}
        stroke="#341d5c"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Upper-left crescent specular ridge */}
      <path
        d="M27.8 20.8c-4.8 4.9-7 11.6-6 18.4"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.65"
      />

      {/* Luminous opalescent crystal orb cradled inside crescent hollow */}
      <circle cx="49" cy="36" r="10.2" fill={`url(#${orb})`} stroke="#341d5c" strokeWidth="1.7" />
      <circle cx="45.6" cy="32.4" r="2.2" fill="#ffffff" opacity="0.85" />
      <path
        d="M50.5 32.8c.5 1.8 1.1 2.4 2.9 2.9-1.8.5-2.4 1.1-2.9 2.9-.5-1.8-1.1-2.4-2.9-2.9 1.8-.5 2.4-1.1 2.9-2.9Z"
        fill="#ffe89c"
      />

      {/* Front half of tilted astrolabe orbit ring + gold planet bead */}
      <g transform="rotate(-22 40 36)">
        <path
          d="M69 36a29 11 0 0 1-58 0"
          fill="none"
          stroke={`url(#${ring})`}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <circle cx="64.5" cy="40.2" r="3" fill="#ffe082" stroke="#341d5c" strokeWidth="1.3" />
      </g>

      {/* Dangling star charm & upper twinkle */}
      <g className="vibe-spark">
        <path d="M58.5 52.5v4.5" stroke="#ffe082" strokeWidth="1.4" strokeLinecap="round" />
        <path
          d="M58.5 56.2c.6 2.1 1.3 2.8 3.4 3.4-2.1.6-2.8 1.3-3.4 3.4-.6-2.1-1.3-2.8-3.4-3.4 2.1-.6 2.8-1.3 3.4-3.4Z"
          fill="#ffe492"
          stroke="#341d5c"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="62.5" cy="14.5" r="2.1" fill="#fff0c4" stroke="#341d5c" strokeWidth="1.1" />
      </g>
    </svg>
  );
}
