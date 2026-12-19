import { memo, useEffect, useRef } from 'react';

// Decorative, canvas-based dot field (same system as before, retuned).
//   area     px² of viewport per particle (bigger = sparser) – density is NOT raised, dots are just more present
//   max      hard cap on particle count
//   alpha    visibility multiplier per page type
//   interact whether the cursor can influence particles
const PRESETS = {
  auth: { area: 11000, max: 150, alpha: 1, interact: true },
  subtle: { area: 17000, max: 100, alpha: 0.9, interact: true },
  faint: { area: 24000, max: 70, alpha: 0.75, interact: true },
  dense: { area: 48000, max: 32, alpha: 0.45, interact: false },
};

// White / near-white points; a brighter neutral appears near the cursor.
const TONES = [[255, 255, 255], [238, 242, 250], [214, 220, 232]];
const BLUE = [236, 238, 244]; // kept as a neutral highlight tone (monochrome palette)
const RADIUS = 200;

// Size tiers (radius in px) – a few tiny, most mid-sized, some larger, a handful with a soft glow.
function makeParticle(w, h, speed) {
  const roll = Math.random();
  let r;
  let a;
  let glow = false;
  if (roll < 0.15) { r = 0.9 + Math.random() * 0.3; a = 0.45 + Math.random() * 0.2; }
  else if (roll < 0.7) { r = 1.55 + Math.random() * 0.35; a = 0.6 + Math.random() * 0.25; }
  else if (roll < 0.9) { r = 1.85 + Math.random() * 0.35; a = 0.75 + Math.random() * 0.2; }
  else { r = 2.3 + Math.random() * 0.5; a = 0.9 + Math.random() * 0.1; glow = true; }
  return {
    hx: Math.random() * w, // "home" position, drifts slowly
    hy: Math.random() * h,
    bx: (Math.random() - 0.5) * speed * 2,
    by: (Math.random() - 0.5) * speed * 2,
    dx: 0, // displacement caused by the cursor (springs back to 0)
    dy: 0,
    vx: 0,
    vy: 0,
    r,
    a,
    glow,
    tone: TONES[Math.floor(Math.random() * TONES.length)],
    phase: Math.random() * Math.PI * 2,
  };
}

function ParticleBackground({ intensity = 'subtle' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const preset = PRESETS[intensity];
    const canvas = canvasRef.current;
    if (!preset || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const smallScreen = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
    const interactive = preset.interact && !reduceMotion && !smallScreen;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let width = 0;
    let height = 0;
    let particles = [];
    let raf = 0;
    let last = 0;
    const mouse = { x: -9999, y: -9999, active: false };

    const build = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      let count = Math.min(preset.max, Math.round((width * height) / preset.area));
      if (smallScreen) count = Math.round(count * 0.5);
      const speed = smallScreen ? 0.05 : 0.09;
      particles = Array.from({ length: count }, () => makeParticle(width, height, speed));
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);
      const near = [];

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (!reduceMotion) {
          p.hx += p.bx;
          p.hy += p.by;
          if (p.hx < -10) p.hx = width + 10;
          else if (p.hx > width + 10) p.hx = -10;
          if (p.hy < -10) p.hy = height + 10;
          else if (p.hy > height + 10) p.hy = -10;

          // spring back towards home + damping -> particles ease back once the cursor leaves
          p.vx += -p.dx * 0.035;
          p.vy += -p.dy * 0.035;
          p.vx *= 0.88;
          p.vy *= 0.88;
        }

        const x0 = p.hx + p.dx;
        const y0 = p.hy + p.dy;

        let t = 0;
        if (interactive && mouse.active) {
          const ex = x0 - mouse.x;
          const ey = y0 - mouse.y;
          const dist2 = ex * ex + ey * ey;
          if (dist2 < RADIUS * RADIUS) {
            const dist = Math.sqrt(dist2) || 1;
            t = 1 - dist / RADIUS;
            // soft repulsion with a slight swirl
            const push = t * 0.9;
            p.vx += (ex / dist) * push + (-ey / dist) * push * 0.4;
            p.vy += (ey / dist) * push + (ex / dist) * push * 0.4;
            near.push(p, t);
          }
        }

        if (!reduceMotion) {
          p.dx = Math.max(-70, Math.min(70, p.dx + p.vx));
          p.dy = Math.max(-70, Math.min(70, p.dy + p.vy));
        }

        const x = p.hx + p.dx;
        const y = p.hy + p.dy;
        const twinkle = reduceMotion ? 1 : 0.92 + 0.08 * Math.sin(time * 0.0006 + p.phase);
        const alpha = Math.min(preset.alpha * p.a * twinkle + t * 0.4, 1);
        const mix = t * 0.55; // restrained blue only near the cursor
        const cr = Math.round(p.tone[0] + (BLUE[0] - p.tone[0]) * mix);
        const cg = Math.round(p.tone[1] + (BLUE[1] - p.tone[1]) * mix);
        const cb = Math.round(p.tone[2] + (BLUE[2] - p.tone[2]) * mix);
        const radius = p.r + t * 1.4;

        // faint luminosity for the larger points, and for any point the cursor is stirring
        if (p.glow || t > 0.3) {
          const haloAlpha = (p.glow ? 0.1 : 0.12 * t) * preset.alpha;
          ctx.fillStyle = `rgba(${cr},${cg},${cb},${haloAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, radius * 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${cr},${cg},${cb},${(haloAlpha * 1.6).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, radius * 1.9, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // secondary, very faint links only between particles the cursor is stirring
      if (near.length > 2) {
        ctx.lineWidth = 0.6;
        for (let i = 0; i < near.length; i += 2) {
          for (let j = i + 2; j < near.length; j += 2) {
            const a = near[i];
            const b = near[j];
            const ax = a.hx + a.dx;
            const ay = a.hy + a.dy;
            const bx = b.hx + b.dx;
            const by = b.hy + b.dy;
            const d2 = (ax - bx) ** 2 + (ay - by) ** 2;
            if (d2 < 110 * 110) {
              const strength = (1 - Math.sqrt(d2) / 110) * Math.min(near[i + 1], near[j + 1]);
              ctx.strokeStyle = `rgba(147,197,253,${(strength * 0.22).toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(bx, by);
              ctx.stroke();
            }
          }
        }
      }
    };

    const loop = (time) => {
      if (time - last >= 24) {
        last = time;
        draw(time);
      }
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reduceMotion) {
        draw(0);
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
    };
    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else start();
    };
    let resizeTimer;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        build();
        start();
      }, 150);
    };

    build();
    start();

    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    if (interactive) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('mouseleave', onLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    };
  }, [intensity]);

  if (!PRESETS[intensity]) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      role="presentation"
      className="pointer-events-none fixed inset-0 z-0 select-none"
    />
  );
}

export default memo(ParticleBackground);
