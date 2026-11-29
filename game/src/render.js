// Lullock — drawing the night: the moon dial, the fading stars, and
// the closing breathing circle. One canvas, one calm low-contrast
// palette, drawn fresh every frame so the dimming is a smooth fall,
// never a jump. Text is drawn in the canvas so every screenshot reads
// the session's stage at a glance.
import { CONFIG } from './config.js';

const SKY_TOP = '#2a3352';
const SKY_BOTTOM = '#171c30';
const RING_LINE = '#8b93b8';
const MARK_FILL = '#e8e4d2';
const TARGET_FILL = '#f4d98a';
const TEXT_SOFT = '#c9cddf';
const TEXT_FAINT = '#8f96b5';

function starPoints(cx, cy, outer, inner, points = 5) {
  const path = [];
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    path.push([cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]);
  }
  return path;
}

function drawStar(ctx, x, y, size, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = MARK_FILL;
  ctx.beginPath();
  const points = starPoints(x, y, size, size * 0.45);
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [px, py] of points.slice(1)) ctx.lineTo(px, py);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCrescent(ctx, x, y, size, alpha) {
  // A crescent as one even-odd path (outer circle minus an offset
  // inner circle), so it never erases the sky or the ring beneath it.
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = MARK_FILL;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.arc(x + size * 0.45, y - size * 0.18, size * 0.85, 0, Math.PI * 2);
  ctx.fill('evenodd');
  ctx.restore();
}

// Deterministic star field: the same sixty stars every load, so the
// screenshots are stable. They fade in a few at a time per alignment.
function makeStarField(width, height) {
  let seed = 20261129;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < 60; i += 1) {
    stars.push({ x: next() * width, y: next() * height * 0.85, size: 1 + next() * 2.2, twinkle: next() * Math.PI * 2 });
  }
  return stars;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const starField = makeStarField(canvas.width, canvas.height);
  let time = 0;

  function drawDial(puzzle, dim, message) {
    const { width, height } = canvas;
    const cx = width / 2;
    const cy = height / 2 + 10;
    const base = Math.min(width, height) * 0.5;

    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, SKY_TOP);
    sky.addColorStop(1, SKY_BOTTOM);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Stars: more of them visible as the night deepens.
    const visibleStars = 6 + puzzle.alignedCount * CONFIG.starsPerAlignment;
    for (let i = 0; i < Math.min(visibleStars, starField.length); i += 1) {
      const star = starField[i];
      const alpha = dim * (0.45 + 0.35 * Math.sin(time * 0.4 + star.twinkle));
      drawStar(ctx, star.x, star.y, star.size, Math.max(0.08, alpha));
    }

    // Title and the quiet instruction line.
    ctx.textAlign = 'center';
    ctx.fillStyle = TEXT_SOFT;
    ctx.globalAlpha = dim;
    ctx.font = '300 44px Georgia, serif';
    ctx.fillText('Lullock', cx, 74);
    ctx.font = 'italic 300 19px Georgia, serif';
    ctx.fillStyle = TEXT_FAINT;
    ctx.fillText('a bedtime puzzle — turn the rings, line up the stars, drift off', cx, 106);
    ctx.globalAlpha = 1;

    // The fixed constellation the rings must meet, at the top of the dial.
    ctx.save();
    ctx.globalAlpha = dim;
    drawCrescent(ctx, cx, cy - base * 0.46, 15, 0.95);
    ctx.fillStyle = TARGET_FILL;
    ctx.font = '16px Georgia, serif';
    ctx.fillText('✦', cx, cy - base * 0.46 - 34);
    ctx.restore();

    // The three rings.
    for (let i = 0; i < puzzle.rings.length; i += 1) {
      const ring = puzzle.rings[i];
      const radius = base * ring.radius * 2 * 0.52;
      ctx.save();
      ctx.globalAlpha = dim;
      ctx.strokeStyle = i === puzzle.selected ? '#d8d2b8' : RING_LINE;
      ctx.lineWidth = i === puzzle.selected ? 3 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
      if (ring.aligned) {
        ctx.strokeStyle = TARGET_FILL;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, radius + 7, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Marks ride on the ring at its current angle.
      for (const mark of ring.marks) {
        const angle = ((ring.angle + mark.at) * Math.PI) / 180 - Math.PI / 2;
        const x = cx + radius * Math.cos(angle);
        const y = cy + radius * Math.sin(angle);
        if (mark.kind === 'crescent') drawCrescent(ctx, x, y, 11, 0.95);
        else drawStar(ctx, x, y, 8, 0.9);
      }
      ctx.restore();
    }

    // The moon at the dial's heart, dimming with the scene.
    ctx.save();
    ctx.globalAlpha = dim;
    ctx.fillStyle = '#efe9d4';
    ctx.beginPath();
    ctx.arc(cx, cy, base * 0.085, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(42, 51, 82, 0.55)';
    ctx.beginPath();
    ctx.arc(cx - 6, cy - 4, base * 0.02, 0, Math.PI * 2);
    ctx.arc(cx + 8, cy + 6, base * 0.014, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Status line under the dial.
    ctx.save();
    ctx.globalAlpha = dim;
    ctx.fillStyle = TEXT_SOFT;
    ctx.font = '19px Georgia, serif';
    const ringName = puzzle.rings[puzzle.selected].label;
    const status = puzzle.isComplete()
      ? 'The constellation is whole. Rest now.'
      : `${ringName} — ${puzzle.alignedCount} of 3 aligned · ← → to turn · Tab to choose a ring`;
    ctx.fillText(status, cx, height - 108);
    if (message) {
      ctx.fillStyle = TARGET_FILL;
      ctx.font = 'italic 21px Georgia, serif';
      ctx.fillText(message, cx, height - 74);
    }
    ctx.restore();

    // The dimming veil: a translucent night wash laid over everything,
    // so the fall in light is one smooth gradient, never a cut.
    const darkness = 1 - dim;
    if (darkness > 0.01) {
      ctx.fillStyle = `rgba(8, 10, 24, ${darkness * 0.62})`;
      ctx.fillRect(0, 0, width, height);
    }
  }

  function drawBreathing(phase, progress, breathNumber, dim) {
    const { width, height } = canvas;
    const cx = width / 2;
    const cy = height / 2;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, SKY_TOP);
    sky.addColorStop(1, SKY_BOTTOM);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 34; i += 1) {
      const star = starField[i];
      drawStar(ctx, star.x, star.y, star.size, 0.35 + 0.3 * Math.sin(time * 0.4 + star.twinkle));
    }

    // The breathing circle grows on the inhale, shrinks on the exhale.
    const total = phase === 'in' ? CONFIG.breathInSeconds : CONFIG.breathOutSeconds;
    const eased = phase === 'in' ? progress : 1 - progress;
    const radius = 46 + eased * 92;
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 228, 210, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(239, 233, 212, 0.10)';
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#efe9d4';
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = TEXT_SOFT;
    ctx.font = '300 34px Georgia, serif';
    const label = phase === 'in' ? 'Breathe in…' : 'Breathe out…';
    ctx.fillText(label, cx, cy + radius + 62);
    ctx.fillStyle = TEXT_FAINT;
    ctx.font = '18px Georgia, serif';
    ctx.fillText(`Slow breath ${breathNumber} of ${CONFIG.breathCount} — nothing to do but breathe`, cx, cy + radius + 94);

    const darkness = 1 - dim;
    if (darkness > 0.01) {
      ctx.fillStyle = `rgba(8, 10, 24, ${darkness * 0.62})`;
      ctx.fillRect(0, 0, width, height);
    }
    void total;
  }

  function drawGoodNight(dim) {
    const { width, height } = canvas;
    const cx = width / 2;
    const cy = height / 2;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, SKY_TOP);
    sky.addColorStop(1, SKY_BOTTOM);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 48; i += 1) {
      const star = starField[i];
      drawStar(ctx, star.x, star.y, star.size, 0.5);
    }
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#efe9d4';
    ctx.beginPath();
    ctx.arc(cx, cy - 30, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.fillStyle = TEXT_SOFT;
    ctx.font = '300 46px Georgia, serif';
    ctx.fillText('Good night', cx, cy + 90);
    ctx.fillStyle = TEXT_FAINT;
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText('The stars are lined up. Sleep well.', cx, cy + 124);
    ctx.fillStyle = `rgba(8, 10, 24, ${(1 - dim) * 0.62})`;
    ctx.fillRect(0, 0, width, height);
  }

  function render(state) {
    time += 1 / 60;
    if (state.mode === 'breathe') {
      drawBreathing(state.phase, state.progress, state.breathNumber, state.dim);
    } else if (state.mode === 'goodnight') {
      drawGoodNight(state.dim);
    } else {
      drawDial(state.puzzle, state.dim, state.message);
    }
  }

  return { render };
}
