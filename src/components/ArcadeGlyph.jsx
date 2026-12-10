import React from 'react';

const glyphs = {
  heart: <path d="M12 20.5 4.9 14a4.7 4.7 0 0 1 6.7-6.6l.4.4.4-.4a4.7 4.7 0 0 1 6.7 6.6Z" />,
  bolt: <path d="m13 2-8 12h6l-1 8 9-12h-6l1-8Z" />,
  friends: <><circle cx="8" cy="8" r="2.5" /><circle cx="17" cy="9" r="2" /><path d="M3 19v-2a5 5 0 0 1 10 0v2M16 14a4 4 0 0 1 5 4v1" /></>,
  person: <><circle cx="12" cy="8" r="3" /><path d="M5 20v-2a7 7 0 0 1 14 0v2" /></>,
  calendar: <><rect x="3.5" y="5.5" width="17" height="15" rx="2" /><path d="M3.5 10.5h17M8 3v5m8-5v5m-6 7h4" /></>,
  check: <path d="m5 12 5 5L19 8" />,
};

export default function ArcadeGlyph({ name }) {
  return (
    <svg className="arcade-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {glyphs[name]}
    </svg>
  );
}
