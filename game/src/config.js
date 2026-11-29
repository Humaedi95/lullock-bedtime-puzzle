// Lullock — shared tuning for the whole session.
// One slow puzzle, three rings, three alignments, then breathing.
// Nothing here is a score, a timer, or a fail state: the numbers only
// make the light fall and the sound soften, one gentle step at a time.
export const CONFIG = {
  // How far a ring turns per key press, in degrees. Small on purpose:
  // the piece should feel like it is settling, never snapping.
  stepDegrees: 6,
  // Degrees a ring may sit from its target and still count as aligned.
  alignToleranceDegrees: 6,
  // Brightness of the scene at each stage: start, after ring 1, after
  // ring 2, after ring 3, and the breathing close. Falls slowly.
  dimLevels: [1.0, 0.82, 0.64, 0.46, 0.30],
  // Matching volume for the ambient pad, 1.0 down to a whisper.
  volumeLevels: [0.5, 0.38, 0.26, 0.15, 0.08],
  // Stars that fade in after each alignment, out of 60 drawn.
  starsPerAlignment: 14,
  // Breathing cue: seconds for one slow inhale, one slow exhale.
  breathInSeconds: 5,
  breathOutSeconds: 6,
  breathCount: 3,
  // Ring targets, in degrees. Each ring starts offset from its target.
  rings: [
    { radius: 0.46, target: 0, start: -54, label: 'Outer ring' },
    { radius: 0.33, target: 120, start: 66, label: 'Middle ring' },
    { radius: 0.20, target: 240, start: 288, label: 'Inner ring' },
  ],
};
