import React from 'react';

const glyphs = {
  heart: <path d="M12 20.5 4.9 14a4.7 4.7 0 0 1 6.7-6.6l.4.4.4-.4a4.7 4.7 0 0 1 6.7 6.6Z" />,
  bolt: <path d="m13 2-8 12h6l-1 8 9-12h-6l1-8Z" />,
  friends: <><circle cx="8" cy="8" r="2.5" /><circle cx="17" cy="9" r="2" /><path d="M3 19v-2a5 5 0 0 1 10 0v2M16 14a4 4 0 0 1 5 4v1" /></>,
  flower: <><path d="M12 8c-5-7-10 1-4 4-6 3-1 11 4 4 5 7 10-1 4-4 6-3 1-11-4-4Z" /><circle cx="12" cy="12" r="1" fill="currentColor" /></>,
  smile: <><circle cx="12" cy="12" r="8.5" /><path d="M8.5 10v.5m7-0.5v.5M8.5 14a4 4 0 0 0 7 0" /></>,
  moon: <><path d="M13.5 3.5a8.5 8.5 0 1 0 7 11.4 7.1 7.1 0 0 1-7-11.4Z" /><path d="M18 4v5m-2.5-2.5h5" /></>,
};

export default function ArcadeGlyph({ name }) {
  return (
    <svg className="arcade-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {glyphs[name]}
    </svg>
  );
}
