// Lullock — session loop: puzzle, dimming, quieting, breathing, rest.
// The whole session is one slow arc. Each alignment dims the scene one
// step and quiets the pad one step; when the third ring settles, the
// dial gives way to a short breathing cue — three slow breaths — and
// then a dim moon and "Good night". No score, no timer, no fail state.
import { CONFIG } from './config.js';
import { createLullockAudio } from './audio.js';
import { createPuzzle } from './puzzle.js';
import { createRenderer } from './render.js';
import { bindInput } from './input.js';
import { applyShotQuery } from './shots.js';

const canvas = document.getElementById('dial');
const puzzle = createPuzzle();
const renderer = createRenderer(canvas);
const audio = createLullockAudio();

const state = {
  mode: 'puzzle',
  dim: CONFIG.dimLevels[0],
  dimTarget: CONFIG.dimLevels[0],
  message: '',
  messageUntil: 0,
  phase: 'in',
  progress: 0,
  breathNumber: 1,
  breathElapsed: 0,
  puzzle,
};
window.__lullockStage = 0;

const input = bindInput({
  canvas,
  puzzle,
  onFirstTouch: () => audio.startPad(),
  onTurn: (deltaDegrees) => {
    if (state.mode !== 'puzzle') return;
    const aligned = puzzle.turn(deltaDegrees);
    if (aligned) onRingAligned();
    input.updateRingButtons();
  },
  onSelect: (index) => {
    puzzle.selectRing(index);
    input.updateRingButtons();
  },
  onMute: () => {
    const muted = audio.toggleMute();
    const button = document.getElementById('mute');
    if (button) button.textContent = muted ? 'Sound: off' : 'Sound: on';
  },
});
input.updateRingButtons();

function onRingAligned() {
  audio.playChime();
  const stage = puzzle.stage();
  window.__lullockStage = stage;
  state.dimTarget = CONFIG.dimLevels[stage];
  audio.setStage(stage);
  state.message = stage >= 3 ? 'The constellation is whole.' : 'A ring settles. The night deepens.';
  state.messageUntil = performance.now() + 4000;
  if (puzzle.isComplete()) {
    // Let the last chime ring out, then drift into the breathing cue.
    window.setTimeout(() => {
      state.mode = 'breathe';
      state.phase = 'in';
      state.progress = 0;
      state.breathNumber = 1;
      state.breathElapsed = 0;
      state.dimTarget = CONFIG.dimLevels[4];
      audio.setStage(4);
    }, 2600);
  } else {
    puzzle.nextUnaligned();
  }
  input.updateRingButtons();
}

function updateBreathing(deltaSeconds) {
  state.breathElapsed += deltaSeconds;
  const phaseLength = state.phase === 'in' ? CONFIG.breathInSeconds : CONFIG.breathOutSeconds;
  state.progress = Math.min(1, state.breathElapsed / phaseLength);
  if (state.progress >= 1) {
    if (state.phase === 'in') {
      state.phase = 'out';
      state.breathElapsed = 0;
      state.progress = 0;
    } else if (state.breathNumber < CONFIG.breathCount) {
      state.breathNumber += 1;
      state.phase = 'in';
      state.breathElapsed = 0;
      state.progress = 0;
    } else {
      state.mode = 'goodnight';
    }
  }
}

// Staging for screenshots: ?shot= sets a deterministic stage, then the
// first frame marks the page ready for capture.
const staged = applyShotQuery(puzzle, state);
if (staged) {
  state.dimTarget = state.dim;
  window.__lullockStage = puzzle.stage();
  input.updateRingButtons();
}

let lastTime = performance.now();
let shotReadySet = false;
function frame(now) {
  const deltaSeconds = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  // The dimming eases toward its target, never jumps: a slow 0.35
  // approach rate, so the fall in light takes several seconds and the
  // player never feels a cut. The breathing cue dims the same way.
  state.dim += (state.dimTarget - state.dim) * Math.min(1, deltaSeconds * 0.35);
  if (state.message && now > state.messageUntil) state.message = '';
  if (state.mode === 'breathe') updateBreathing(deltaSeconds);
  renderer.render(state);
  if (!shotReadySet) {
    window.__shotReady = true;
    shotReadySet = true;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
