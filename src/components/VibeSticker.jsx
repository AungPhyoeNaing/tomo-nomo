import React from 'react';

const illustrations = {
  Sweet: (
    <>
      <path d="M18 20c5-6 12-4 18 0 6-4 13-6 18 0 11 12-4 35-16 38-2 1-4 1-6 0C20 55 7 32 18 20Z" fill="#ff8ba9" />
      <path d="M36 21c-2-8 2-13 6-15m-6 14c-5-9-13-13-19-7 2 6 7 9 14 10-5 1-8 3-8 7 6 2 10 0 13-4 4 4 9 6 14 3-1-4-4-6-8-7 6-1 10-4 11-9-7-4-13-1-17 7Z" fill="#c9ed98" />
      <path d="m22 34 1 2m26-2-1 2m-13 14 1 2m-10-8 1 2m17-2-1 2" stroke="#fff0ba" strokeWidth="2" />
      <path d="M30 35v1m12-1v1m-8 4q2 3 4 0" />
    </>
  ),
  Playful: (
    <>
      <path d="M34 8q2-4 4 0l7 15 17 2q4 1 1 4L51 41l3 17q1 4-3 2l-15-8-15 8q-4 2-3-2l3-17L9 29q-3-3 1-4l17-2Z" fill="#ffd677" />
      <path d="M28 34q3-4 6 0m7 1v2m-9 4q4 6 9 0" />
      <path d="M24 39h3m17 1h3" stroke="#ed906e" strokeWidth="3" />
      <path d="m53 10 1 5 5 1-5 1-1 5-1-5-5-1 5-1Z" fill="#fff2be" strokeWidth="1.3" />
    </>
  ),
  Mystic: (
    <>
      <path d="M44 9a23 23 0 1 0 18 31A20 20 0 0 1 44 9Z" fill="#dbc0ff" />
      <path d="M28 34q3 4 7 1m5 6q3 3 6 0" />
      <path d="M28 57H12a6 6 0 0 1-1-12 9 9 0 0 1 17 0 6 6 0 0 1 0 12Z" fill="#fff0e8" />
      <path d="m58 13 1.5 5.5L65 20l-5.5 1.5L58 27l-1.5-5.5L51 20l5.5-1.5Z" fill="#ffdd97" strokeWidth="1.3" />
    </>
  ),
};

export default function VibeSticker({ vibe }) {
  return (
    <svg className="tomo-vibe-art" viewBox="0 0 72 66" aria-hidden="true" fill="none" stroke="#3b2639" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {illustrations[vibe]}
    </svg>
  );
}
