import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ArcadeGlyph from './ArcadeGlyph';
import TomoStage from './TomoStage';

const EXPO_OUT = [0.16, 1, 0.3, 1];

function HeroSection({ jumpToPage, nomoEnabled }) {
  const [mode, setMode] = useState('tomo');
  const [boops, setBoops] = useState(0);
  const isTomo = mode === 'tomo';

  return (
    <section id="page-hero" className="page-section arcade-hero" aria-labelledby="tomo-heading">
      <motion.div
        className="arcade-welcome"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, delay: 0.04, ease: EXPO_OUT }}
      >
        <span className="arcade-online" /> Two players. Endless plot twists.
      </motion.div>
      <motion.h1
        id="tomo-heading"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.56, delay: 0.1, ease: EXPO_OUT }}
      >
        Good chemistry.<br />Great little adventures.
      </motion.h1>
      <motion.p
        className="arcade-intro"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.52, delay: 0.18, ease: EXPO_OUT }}
      >
        Your favourite human. A little curiosity. Let’s see what happens.
      </motion.p>
      <motion.div
        className="arcade-machine"
        initial={{ opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, delay: 0.24, ease: EXPO_OUT }}
      >
        <div className="arcade-machine-top"><span><i /> The connection arcade</span><span>✦ &nbsp; Made for two</span></div>
        <TomoStage isTomo={isTomo} boops={boops} onBoop={() => setBoops(count => count + 1)} />
        <div className="arcade-control-deck">
          <div className="arcade-mode-picker" role="group" aria-label="Choose your adventure">
            <button type="button" aria-pressed={isTomo} onClick={() => { setMode('tomo'); setBoops(0); }} className={`arcade-mode ${isTomo ? 'mode-active' : ''}`}><span className="mode-icon"><ArcadeGlyph name="heart" /></span><span><strong>Tomo</strong><small>Discover your chemistry</small></span><span className="mode-light" /></button>
            <button type="button" aria-pressed={!isTomo} onClick={() => { setMode('nomo'); setBoops(0); }} className={`arcade-mode nomo-mode ${!isTomo ? 'mode-active' : ''}`}><span className="mode-icon"><ArcadeGlyph name="bolt" /></span><span><strong>Nomo</strong><small>{nomoEnabled ? 'Play on Wi-Fi' : 'Coming soon'}</small></span><span className="mode-light" /></button>
          </div>
          <div className="arcade-start-row">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={mode}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: EXPO_OUT }}
              >
                <strong>{isTomo ? 'Meet your connection’s main characters.' : nomoEnabled ? 'Take the bestie challenge.' : 'The bestie challenge is coming soon.'}</strong>
                <span>{isTomo ? '2 names + 2 birthdays → your duo’s story' : nomoEnabled ? 'Two players on the same Wi-Fi' : 'We’re getting your next adventure ready.'}</span>
              </motion.p>
            </AnimatePresence>
            {isTomo
              ? <button type="button" onClick={() => jumpToPage('page-inputs')} className="tomo-primary arcade-play"><span aria-hidden="true">▶</span> Let’s play</button>
              : <Link to="/nomo" className="tomo-primary arcade-play">{nomoEnabled ? 'Play Nomo' : 'Coming soon'}</Link>}
          </div>
        </div>
      </motion.div>
      <motion.div
        className="arcade-bottom-note"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, delay: 0.36, ease: EXPO_OUT }}
      >
        <span>✿ No right answers. Just your kind of weird.</span><span>Friends, crushes & favourite humans welcome.</span>
      </motion.div>
      <motion.div
        className="arcade-next"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, delay: 0.4, ease: EXPO_OUT }}
      >
        <span /> Your next adventure starts below <span />
      </motion.div>
    </section>
  );
}

export default HeroSection;
