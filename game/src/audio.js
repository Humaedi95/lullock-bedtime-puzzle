// Lullock — sound, made only with WebAudio.
// A soft two-note pad hums underneath the whole session, and each
// completed alignment rings one quiet chime. No audio files, no network.
// The pad's volume follows the dimming: quieter as the night deepens.
import { CONFIG } from './config.js';

export function createLullockAudio() {
  let context = null;
  let padGain = null;
  let muted = false;
  let started = false;

  function ensureContext() {
    if (context) return context;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
    // Two low oscillators, slightly detuned, through one slow gain.
    padGain = context.createGain();
    padGain.gain.value = 0;
    padGain.connect(context.destination);
    const frequencies = [110.0, 164.81, 220.0];
    for (const frequency of frequencies) {
      const voice = context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = frequency;
      const voiceGain = context.createGain();
      voiceGain.gain.value = frequency === 220.0 ? 0.10 : 0.16;
      voice.connect(voiceGain);
      voiceGain.connect(padGain);
      voice.start();
    }
    return context;
  }

  // Start the pad the first time the player touches the game, so the
  // browser's autoplay rules are respected. Fades in over four seconds.
  function startPad() {
    const ctx = ensureContext();
    if (!ctx || started) return;
    started = true;
    if (ctx.state === 'suspended') void ctx.resume();
    const target = muted ? 0 : CONFIG.volumeLevels[0];
    padGain.gain.linearRampToValueAtTime(target, ctx.currentTime + 4);
  }

  // Ease the pad toward the volume of the current dim stage.
  function setStage(stage) {
    if (!context || !padGain || !started) return;
    const level = CONFIG.volumeLevels[Math.min(stage, CONFIG.volumeLevels.length - 1)];
    padGain.gain.linearRampToValueAtTime(muted ? 0 : level, context.currentTime + 2.5);
  }

  // One soft chime: a high sine with a slow decay, never loud.
  function playChime() {
    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime;
    for (const [frequency, delay] of [[523.25, 0], [783.99, 0.35]]) {
      const note = ctx.createOscillator();
      note.type = 'sine';
      note.frequency.value = frequency;
      const noteGain = ctx.createGain();
      noteGain.gain.setValueAtTime(0, now + delay);
      noteGain.gain.linearRampToValueAtTime(muted ? 0 : 0.12, now + delay + 0.08);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 2.2);
      note.connect(noteGain);
      noteGain.connect(ctx.destination);
      note.start(now + delay);
      note.stop(now + delay + 2.4);
    }
  }

  function toggleMute() {
    muted = !muted;
    if (context && padGain && started) {
      const stage = window.__lullockStage ?? 0;
      const level = CONFIG.volumeLevels[Math.min(stage, CONFIG.volumeLevels.length - 1)];
      padGain.gain.linearRampToValueAtTime(muted ? 0 : level, context.currentTime + 0.6);
    }
    return muted;
  }

  return { startPad, setStage, playChime, toggleMute, isMuted: () => muted };
}
