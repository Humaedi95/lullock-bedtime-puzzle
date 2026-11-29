// Lullock — input: keyboard, on-screen buttons, and dragging a ring.
// Everything moves slowly by design. Arrow keys turn the selected ring
// one gentle step; Tab (or keys 1/2/3) picks a ring; M mutes the pad.
// Dragging a ring follows the pointer around the dial, so mouse players
// turn the same slow way keyboard players do.
import { CONFIG } from './config.js';

export function bindInput({ canvas, puzzle, onTurn, onSelect, onMute, onFirstTouch }) {
  let dragging = false;
  let lastPointerAngle = 0;

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - (rect.height / 2 + 10);
    return (Math.atan2(y, x) * 180) / Math.PI + 90;
  }

  function ringRadiusAt(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - (rect.height / 2 + 10);
    return Math.hypot(x, y);
  }

  function pickRingByRadius(radiusPx) {
    const base = Math.min(canvas.width, canvas.height) * 0.5;
    const radii = CONFIG.rings.map((ring) => base * ring.radius * 2 * 0.52);
    let best = 0;
    let bestDistance = Infinity;
    for (let i = 0; i < radii.length; i += 1) {
      const distance = Math.abs(radiusPx - radii[i]);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    }
    return best;
  }

  function handleKey(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      onFirstTouch();
      const delta = event.key === 'ArrowLeft' ? -CONFIG.stepDegrees : CONFIG.stepDegrees;
      onTurn(delta);
    } else if (event.key === 'Tab') {
      event.preventDefault();
      onFirstTouch();
      onSelect((puzzle.selected + 1) % 3);
    } else if (event.key === '1' || event.key === '2' || event.key === '3') {
      onFirstTouch();
      onSelect(Number(event.key) - 1);
    } else if (event.key === 'm' || event.key === 'M') {
      onMute();
    }
  }

  function handlePointerDown(event) {
    onFirstTouch();
    const radius = ringRadiusAt(event);
    const picked = pickRingByRadius(radius);
    if (picked !== puzzle.selected) onSelect(picked);
    dragging = true;
    lastPointerAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    if (!dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - lastPointerAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    // Clamp each drag step so a fast flick still turns the ring slowly.
    delta = Math.max(-CONFIG.stepDegrees, Math.min(CONFIG.stepDegrees, delta));
    lastPointerAngle = angle;
    if (Math.abs(delta) > 0.5) onTurn(delta);
  }

  function handlePointerUp() {
    dragging = false;
  }

  window.addEventListener('keydown', handleKey);
  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', handlePointerUp);
  canvas.addEventListener('pointercancel', handlePointerUp);

  // On-screen controls, wired from index.html by id.
  const leftButton = document.getElementById('turn-left');
  const rightButton = document.getElementById('turn-right');
  const muteButton = document.getElementById('mute');
  const ringButtons = [1, 2, 3].map((n) => document.getElementById(`ring-${n}`));
  if (leftButton) {
    leftButton.addEventListener('click', () => {
      onFirstTouch();
      onTurn(-CONFIG.stepDegrees);
    });
  }
  if (rightButton) {
    rightButton.addEventListener('click', () => {
      onFirstTouch();
      onTurn(CONFIG.stepDegrees);
    });
  }
  if (muteButton) {
    muteButton.addEventListener('click', () => {
      onMute();
    });
  }
  ringButtons.forEach((button, index) => {
    if (button) {
      button.addEventListener('click', () => {
        onFirstTouch();
        onSelect(index);
      });
    }
  });

  function updateRingButtons() {
    ringButtons.forEach((button, index) => {
      if (!button) return;
      button.classList.toggle('selected', index === puzzle.selected);
      button.classList.toggle('done', puzzle.rings[index].aligned);
    });
    if (muteButton) muteButton.textContent = 'Sound: on';
  }

  return { updateRingButtons };
}
