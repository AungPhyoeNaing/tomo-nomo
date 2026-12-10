import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ArcadeGlyph from './ArcadeGlyph';
import TomoStage from './TomoStage';

function HeroSection({ jumpToPage }) {
  const [mode, setMode] = useState('tomo');
  const [boops, setBoops] = useState(0);
  const isTomo = mode === 'tomo';
  return (
    <section id="page-hero" className="page-section arcade-hero" aria-labelledby="tomo-heading">
      <div className="arcade-welcome"><span className="arcade-online" /> Two players. Endless plot twists.</div>
      <h1 id="tomo-heading">Good chemistry.<br />Great little adventures.</h1>
      <p className="arcade-intro">Your favourite human. A little curiosity. Let’s see what happens.</p>
      <div className="arcade-machine">
        <div className="arcade-machine-top"><span><i /> The connection arcade</span><span>✦ &nbsp; Made for two</span></div>
        <TomoStage isTomo={isTomo} boops={boops} onBoop={() => setBoops(count => count + 1)} />
        <div className="arcade-control-deck">
          <div className="arcade-mode-picker" role="group" aria-label="Choose your adventure">
            <button type="button" aria-pressed={isTomo} onClick={() => { setMode('tomo'); setBoops(0); }} className={`arcade-mode ${isTomo ? 'mode-active' : ''}`}><span className="mode-icon"><ArcadeGlyph name="heart" /></span><span><strong>Tomo</strong><small>Discover your chemistry</small></span><span className="mode-light" /></button>
            <button type="button" aria-pressed={!isTomo} onClick={() => { setMode('nomo'); setBoops(0); }} className={`arcade-mode nomo-mode ${!isTomo ? 'mode-active' : ''}`}><span className="mode-icon"><ArcadeGlyph name="bolt" /></span><span><strong>Nomo</strong><small>Coming soon</small></span><span className="mode-light" /></button>
          </div>
          <div className="arcade-start-row"><p><strong>{isTomo ? 'Meet your connection’s main characters.' : 'The bestie challenge is coming soon.'}</strong><span>{isTomo ? '2 names + 2 birthdays → your duo’s story' : 'We’re getting your next adventure ready.'}</span></p>{isTomo ? <button type="button" onClick={() => jumpToPage('page-inputs')} className="tomo-primary arcade-play"><span aria-hidden="true">▶</span> Let’s play</button> : <Link to="/nomo" className="tomo-primary arcade-play">Coming soon</Link>}</div>
        </div>
      </div>
      <div className="arcade-bottom-note"><span>✿ No right answers. Just your kind of weird.</span><span>Friends, crushes & favourite humans welcome.</span></div>
      <div className="arcade-next"><span /> Your next adventure starts below <span /></div>
    </section>
  );
}

export default HeroSection;
