import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { localTodayISO, isValidBirthDate } from '../utils/reading';
import PlayerAvatar from './PlayerAvatar';
import ArcadeGlyph from './ArcadeGlyph';
import VibeSticker from './VibeSticker';
import { audioManager } from '../utils/audioManager';

const EXPO_OUT = [0.16, 1, 0.3, 1];

function PersonFields({ number, name, setName, dob, setDob, loading, swapPhase }) {
  const title = number === 1 ? 'Player one' : 'Player two';
  const hasName = Boolean(name.trim());
  const hasDob = isValidBirthDate(dob);
  const readyCount = Number(hasName) + Number(hasDob);
  const isReady = readyCount === 2;
  return (
    <fieldset
      className="tomo-player-card"
      data-player={number}
      data-ready={isReady || undefined}
      data-swap={swapPhase || undefined}
      disabled={loading}
    >
      <legend className="sr-only">{title}</legend>
      <div className="tomo-player-identity" aria-hidden="true">
        <span className="tomo-player-avatar-ring"><PlayerAvatar number={number} /></span>
        <div><strong>{title}</strong><small>{number === 1 ? 'Your details' : 'Their details'}</small></div>
        <span className={`tomo-player-status ${isReady ? 'is-ready' : ''}`}>{isReady ? `P${number} · Ready ✓` : `P${number} · ${readyCount}/2`}</span>
      </div>
      <div className="tomo-player-fields">
        <div className="tomo-player-field">
          <label htmlFor={`person-${number}-name`}><ArcadeGlyph name="person" />Name <span lang="my">အမည်</span></label>
          <input id={`person-${number}-name`} name={`person${number}Name`} autoComplete="off" maxLength={80} required value={name} onChange={event => setName(event.target.value)} placeholder={number === 1 ? 'Your name' : 'Their name'} />
        </div>
        <div className="tomo-player-field">
          <label htmlFor={`person-${number}-dob`}><ArcadeGlyph name="calendar" />Birthday <span lang="my">မွေးနေ့</span></label>
          <input id={`person-${number}-dob`} name={`person${number}Birthday`} type="date" min="0100-01-01" max={localTodayISO()} required value={dob} onChange={event => setDob(event.target.value)} />
        </div>
      </div>
    </fieldset>
  );
}

function InputSection({ p1Name, setP1Name, p1Dob, setP1Dob, p2Name, setP2Name, p2Dob, setP2Dob, relType, setRelType, mood, setMood, loading, aiRetrySeconds = 0, inputError, onCalculate, onDemo }) {
  const [swapPulse, setSwapPulse] = useState(0);
  const readyFields = [Boolean(p1Name.trim()), isValidBirthDate(p1Dob), Boolean(p2Name.trim()), isValidBirthDate(p2Dob)];
  const swapPhase = swapPulse ? (swapPulse % 2 ? 'a' : 'b') : undefined;
  const swapPlayers = () => {
    setP1Name(p2Name);
    setP2Name(p1Name);
    setP1Dob(p2Dob);
    setP2Dob(p1Dob);
    setSwapPulse(count => count + 1);
  };
  return (
    <section id="page-inputs" className="page-section tomo-details" aria-labelledby="details-heading">
      <div className="tomo-section-heading"><div><p className="tomo-section-kicker">Tomo · Connection quest</p><h2 id="details-heading">Assemble your duo.</h2></div><p lang="my">နာမည်နဲ့ မွေးနေ့လေးတွေပဲ လိုပါတယ်နော်။</p></div>
      <motion.form
        className="tomo-reading-form"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.55, ease: EXPO_OUT }}
        onSubmit={event => { event.preventDefault(); onCalculate(); }}
      >
        <div className="arcade-form-bar"><span><b aria-hidden="true">☺</b> Duo setup</span><div role="status" aria-label={`${readyFields.filter(Boolean).length} of 4 player details ready`}><span>{readyFields.filter(Boolean).length === 4 ? 'Ready to play' : 'Add your player details'}</span><span className="arcade-ready-meter" aria-hidden="true">{readyFields.map((ready, index) => <i key={index} className={ready ? 'is-ready' : ''} />)}</span></div></div>
        <div className="tomo-people">
          <PersonFields number={1} name={p1Name} setName={setP1Name} dob={p1Dob} setDob={setP1Dob} loading={loading} swapPhase={swapPhase} />
          <div className="tomo-duo-bridge">
            <span className="tomo-duo-line" aria-hidden="true" />
            <button
              type="button"
              className="tomo-duo-swap"
              style={{ '--swap-turn': `${swapPulse * 180}deg` }}
              disabled={loading}
              onClick={swapPlayers}
              aria-label="Swap Player one and Player two details"
              title="Swap Player one and Player two"
            >
              <span className="tomo-duo-symbol" aria-hidden="true">{relType === 'Couple' ? '♡' : '✦'}</span>
              <span className="tomo-duo-swap-icon" aria-hidden="true">⇄</span>
            </button>
            <span className="tomo-duo-line" aria-hidden="true" />
          </div>
          <PersonFields number={2} name={p2Name} setName={setP2Name} dob={p2Dob} setDob={setP2Dob} loading={loading} swapPhase={swapPhase} />
        </div>
        <div className="tomo-personalise">
          <fieldset disabled={loading}><legend>Choose your duo type</legend><div className="tomo-choice-group">
            {[['Friends', 'friends', 'Your favourite teammate.'], ['Couple', 'heart', 'A little love, a little magic.']].map(([value, icon, detail]) => (
              <button type="button" key={value} data-connection={value.toLowerCase()} aria-pressed={relType === value} onClick={() => setRelType(value)} className={`tomo-choice ${relType === value ? 'is-selected' : ''}`}><span className="tomo-choice-icon"><ArcadeGlyph name={icon} /></span><span>{value}<small>{detail}</small></span><span className="tomo-choice-check" aria-hidden="true">{relType === value ? '✓' : ''}</span></button>
            ))}
          </div></fieldset>
          <fieldset disabled={loading}><legend>Choose your story’s vibe</legend><div className="tomo-vibe-deck">
            {[['Sweet', 'Warm & caring'], ['Playful', 'A little teasing'], ['Mystic', 'Thoughtful & poetic']].map(([value, detail]) => (
              <button type="button" key={value} data-vibe={value.toLowerCase()} aria-pressed={mood === value} onClick={() => { setMood(value); void audioManager.playEffect(value); }} className="tomo-vibe-card">
                <span className="tomo-vibe-check"><ArcadeGlyph name="check" /></span>
                <VibeSticker vibe={value} />
                <strong>{value}</strong><small>{detail}</small>
              </button>
            ))}
          </div></fieldset>
        </div>
        {aiRetrySeconds > 0 && <p role="status" className="tomo-model-help">AI requests can resume in {aiRetrySeconds} seconds. You can read the built-in story while you wait.</p>}
        {inputError && <p role="alert" className="tomo-form-error">{inputError}</p>}
        <div className="tomo-form-footer"><div><p>Your duo is ready. Are you?</p><small>Unlock your chemistry score, character profiles & duo card.</small></div><div className="tomo-form-actions"><button type="submit" disabled={loading || aiRetrySeconds > 0} className="tomo-primary">{loading ? 'Unlocking your story…' : aiRetrySeconds > 0 ? `AI ready in ${aiRetrySeconds}s` : 'Reveal our AI reading'} <span aria-hidden="true">✦</span></button><button type="button" disabled={loading} onClick={onDemo} className="tomo-text-button">Read the built-in story</button></div></div>
        <div className="tomo-form-tools"><span>Play instantly with the built-in reading. AI uses your names and chart details with Google. Birthdates are processed by our server.</span><button type="button" disabled={loading} onClick={() => { setP1Name(''); setP1Dob(''); setP2Name(''); setP2Dob(''); }} className="tomo-text-button">Clear details</button></div>
      </motion.form>
    </section>
  );
}

export default InputSection;
