import { type RefObject, useEffect, useRef } from 'react';

/** One full turn about every 1.1 seconds while thinking. */
const SPIN_DEG_PER_S = 330;
/** One bounce every 0.9 seconds. */
const BOUNCE_PERIOD_S = 0.9;
/** How high each bounce lifts the element, in CSS pixels. */
const BOUNCE_PX = 5;
/** Time constant, in seconds, of the fade in and out: starting and stopping never jump. */
const EASE_S = 0.3;
/** Below this level and this distance to upright, the motion has settled and the loop stops. */
const REST_LEVEL = 0.002;
const REST_DEG = 0.5;

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(REDUCED_MOTION).matches;
}

/**
 * Spins and bounces the element in `ref` while `thinking` is true. Each frame writes the
 * element's transform from an eased `level` (0 at rest, 1 while thinking), so the motion fades
 * in and out; when the spin winds down, the element settles on the nearest upright turn.
 * Reduced motion keeps it still. The frame loop only runs while there is motion to draw.
 */
export function useThinkingMotion(ref: RefObject<HTMLElement | null>, thinking: boolean): void {
  const wanted = useRef(thinking);
  const motion = useRef({ level: 0, angle: 0, phase: 0, frame: 0 });

  useEffect(() => {
    wanted.current = thinking;
    const el = ref.current;
    const state = motion.current;
    if (!el || state.frame !== 0 || !thinking || prefersReducedMotion()) return;

    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const target = wanted.current && !prefersReducedMotion() ? 1 : 0;
      state.level += (target - state.level) * (1 - Math.exp(-dt / EASE_S));
      state.phase += (2 * Math.PI * dt) / BOUNCE_PERIOD_S;
      state.angle += SPIN_DEG_PER_S * state.level * dt;
      // As the spin fades, ease the angle onto the nearest upright turn, so it rests upright.
      const upright = Math.round(state.angle / 360) * 360;
      state.angle += (upright - state.angle) * (1 - state.level) * Math.min(1, dt * 4);
      state.angle = ((state.angle % 360) + 360) % 360;

      const offUpright = Math.min(state.angle, 360 - state.angle);
      if (target === 0 && state.level < REST_LEVEL && offUpright < REST_DEG) {
        state.level = 0;
        state.angle = 0;
        state.frame = 0;
        el.style.transform = '';
        return;
      }

      const lift = -BOUNCE_PX * state.level * Math.abs(Math.sin(state.phase));
      el.style.transform = `translateY(${lift.toFixed(2)}px) rotate(${state.angle.toFixed(2)}deg)`;
      state.frame = requestAnimationFrame(loop);
    };
    state.frame = requestAnimationFrame(loop);
  }, [ref, thinking]);

  useEffect(() => {
    const state = motion.current;
    const el = ref.current;
    return () => {
      cancelAnimationFrame(state.frame);
      state.frame = 0;
      if (el) el.style.transform = '';
    };
  }, [ref]);
}
