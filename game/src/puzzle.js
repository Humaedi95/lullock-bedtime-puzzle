// Lullock — the puzzle itself: three concentric rings on a moon dial.
// Each ring carries crescent and star marks. Turn a ring slowly with the
// arrow keys (or the on-screen buttons, or by dragging it) until its marks
// line up with the fixed constellation at the top of the dial. When a
// ring settles within tolerance it locks with a soft chime, the scene
// dims one step, and the next ring wakes. No score, no timer, no fail.
import { CONFIG } from './config.js';

function wrapDegrees(degrees) {
  let value = degrees % 360;
  if (value < 0) value += 360;
  return value;
}

function angleDistance(a, b) {
  const diff = Math.abs(wrapDegrees(a) - wrapDegrees(b));
  return Math.min(diff, 360 - diff);
}

export function createPuzzle() {
  const rings = CONFIG.rings.map((ring) => ({
    ...ring,
    angle: ring.start,
    aligned: false,
    // Marks on this ring, as offsets in degrees from the ring's own zero.
    // A crescent at 0 and stars spread around, so the dial reads as a
    // little sky even before anything lines up.
    marks: [
      { kind: 'crescent', at: 0 },
      { kind: 'star', at: 72 },
      { kind: 'star', at: 150 },
      { kind: 'star', at: 216 },
      { kind: 'star', at: 300 },
    ],
  }));
  let selected = 0;

  // The aligned count is derived from the rings themselves, never kept
  // in a separate counter: staging code (shots.js) and the live game
  // both mark rings aligned the same way, so stage() and isComplete()
  // always agree with what is drawn.
  function alignedCount() {
    return rings.filter((ring) => ring.aligned).length;
  }

  function selectedRing() {
    return rings[selected];
  }

  // Turn the selected ring by a gentle step. Locked rings do not move.
  function turn(deltaDegrees) {
    const ring = rings[selected];
    if (ring.aligned) return false;
    ring.angle = wrapDegrees(ring.angle + deltaDegrees);
    return checkAlignment();
  }

  // Snap a ring to an exact angle (used by dragging). Returns true when
  // this drag settled a ring into alignment.
  function setAngle(angleDegrees) {
    const ring = rings[selected];
    if (ring.aligned) return false;
    ring.angle = wrapDegrees(angleDegrees);
    return checkAlignment();
  }

  function checkAlignment() {
    const ring = rings[selected];
    if (ring.aligned) return false;
    if (angleDistance(ring.angle, ring.target) <= CONFIG.alignToleranceDegrees) {
      ring.angle = ring.target;
      ring.aligned = true;
      return true;
    }
    return false;
  }

  function selectRing(index) {
    selected = Math.max(0, Math.min(rings.length - 1, index));
    return selected;
  }

  function nextUnaligned() {
    const next = rings.findIndex((ring) => !ring.aligned);
    if (next !== -1) selected = next;
    return selected;
  }

  function isComplete() {
    return alignedCount() >= rings.length;
  }

  function stage() {
    // Stage 0 is the bright start; each alignment adds one dim step.
    return alignedCount();
  }

  return {
    rings,
    turn,
    setAngle,
    selectRing,
    nextUnaligned,
    isComplete,
    stage,
    get selected() {
      return selected;
    },
    get alignedCount() {
      return alignedCount();
    },
  };
}
