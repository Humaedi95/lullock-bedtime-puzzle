// Lullock — screenshot staging for the maker and the judge.
// ?shot=start shows the bright opening, rings unaligned.
// ?shot=play shows one ring aligned, the scene a little dimmer.
// ?shot=mid shows all three aligned, the scene very dim.
// ?shot=breathe shows the closing breathing cue.
// ?seed=1 is accepted and ignored: the star field is deterministic.
// Once the stage is drawn, window.__shotReady is set to true.
import { CONFIG } from './config.js';

export function applyShotQuery(puzzle, state) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  if (shot === 'start') {
    state.dim = CONFIG.dimLevels[0];
    return true;
  }
  if (shot === 'play') {
    // Align the first ring and dim one step, as after a first chime.
    puzzle.rings[0].angle = puzzle.rings[0].target;
    puzzle.rings[0].aligned = true;
    state.dim = CONFIG.dimLevels[1];
    return true;
  }
  if (shot === 'mid') {
    // All three rings aligned, the scene very dim, before the breath.
    for (const ring of puzzle.rings) {
      ring.angle = ring.target;
      ring.aligned = true;
    }
    state.dim = CONFIG.dimLevels[3];
    return true;
  }
  if (shot === 'breathe') {
    for (const ring of puzzle.rings) {
      ring.angle = ring.target;
      ring.aligned = true;
    }
    state.mode = 'breathe';
    state.phase = 'in';
    state.progress = 0.55;
    state.breathNumber = 1;
    state.dim = CONFIG.dimLevels[4];
    return true;
  }
  return false;
}
